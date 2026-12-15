---
title: waitForIt
subtitle: Joining promises with waitForAll and handling asynchronous errors
hook: "Aria’s score comes back before her name. Can you put both on the board even if one request fails the first time?"
read: 55
artifact: "async-board.mamba: controlled promise flow, ordered results and explicit failures"
docs:
  - /docs/basics/waitforit/
  - /docs/hard-parts/asynchrony/
say:
  - "A function containing waitForIt becomes asynchronous and returns a promise."
  - "Awaiting each operation in sequence and awaiting a collection together have different ordering and failure consequences."
---

## The hook

Aria just finished with twelve points. The announcer adds a point for beating the clock and reads the total straight off the board.

“Congratulations, Aria, you scored **[object Promise]1**.”

Try it in a scratch file. Run `npx mamba --strict scratch.mamba`. The score desk has the right number. Can you find the line where we lose it?

```mamba
loadScore = -> Promise.resolve 12
score = loadScore()
present score + 1
present score areYouA Promise
present waitForIt score
```

You’ll see that strange payout, then `true`, then `12`. The last line uses the very same `score` as the first. We can still get the twelve. Where would you put `waitForIt` to pay out thirteen? Try your edit before you scroll.

Today you’re wiring up the **Refresh** button for the arena. One desk supplies the player’s profile and another supplies the score. Either reply could arrive first. There’s a badge for ten points or more, and if the score desk goes offline, Aria would quite like a chance to try again.

## The idea

A **promise** is an object you can ask about the outcome of a job. While you’re waiting for the outcome the promise is *pending*. If the job succeeds, the promise is *fulfilled* with a value. If the job fails, it’s *rejected* with a reason. Either way, the promise has *settled*. That particular outcome is final.

`Promise.resolve 12` gives us a promise that’s already fulfilled. It’s a handy stand-in for the score desk because we control the entire experiment. We can even unplug the network. The surprise in the opening example is that the number was ready the whole time. We tried to add one to the object carrying the score. JavaScript turned the object into text and stuck the one on the end.

Try `points = waitForIt score` followed by `present points + 1`. The first line says “continue here when this succeeds and call the result `points`.” You can keep both names. `score` still holds a promise and `points` holds twelve. If the job fails, the wait raises the reason right there instead of assigning a number.

### Plan the calls before you plan the waits

Draw three boxes on paper. Write **Read profile**, **Read score** and **Award badge** in them. Draw an arrow from a box to any box that needs its answer. The game already knows which player you’re looking up. Does the score desk need the profile desk’s reply to get started? Could you decide the badge before the score comes back?

Now add **Show summary**. For this version the judges require a name, a score and a badge decision before the new board can go up. Circle the jobs you could start the moment somebody presses Refresh. Draw a cross through the score box. Which other boxes could still finish? Which results could you safely put on screen?

Keep that drawing handy. The order of lines in your file tells you which jobs you *ask for* first. The arrows tell you where you need an *answer* before you can move on.

## The demonstration

Use a fresh scratch file for each block. You’ll get more out of the experiments if you write the output you expect first. When a line lands in the wrong place, underline the call that let something else run.

### Reading laboratory: waitForIt

#### Syntax

Meet the bonus calculator. Read the body of `withBonus` as if you were the calculator. Then cover the body with your hand and read the bottom four lines as the caller. What kind of thing does the caller get back on the first line?

```mamba
withBonus = (points :: Number) ->
  present 'At the desk'
  earned = waitForIt Promise.resolve points
  present 'Adding one'
  earned + 1

ticket = withBonus 12
present 'Back in the arena'
present ticket areYouA Promise
present waitForIt ticket
```

![](trace:bonus)

The calculator starts immediately. The first wait pauses **this call to the calculator**. Control goes back to the arena, which prints its message and `true`. The arena reaches its own wait. Only then do you see `Adding one` and `13`.

Putting `waitForIt` in the function body makes the function asynchronous. Its final expression still does the addition. The caller receives a promise for the result. That explains why there are two waits here. The calculator needs the earned points. The arena needs the bonus total.

#### Examples

Move the last line just above `present 'Back in the arena'`. Predict which message moves past `Adding one`. Run it, then put the line back. Did the calculator change at all? The caller gets to choose how much work to do before it needs the answer.

Now ask both desks for help. This time the desk functions write down when they start and when their answers are ready. The list of messages is a **trace**. It gives us a way to compare two plans without trying to time a very fast computer.

```mamba
events = []
readDesk = (desk :: String, answer) ->
  events.push "start #{desk}"
  value = waitForIt Promise.resolve answer
  events.push "ready #{desk}"
  value

name = waitForIt readDesk 'profile', 'Aria'
points = waitForIt readDesk 'score', 12
present events.join ' -> '
present name, points

events = []
profile = readDesk 'profile', 'Aria'
score = readDesk 'score', 12
[player, total] = waitForAll [profile, score]
present events.join ' -> '
present player, total
```

Both plans print `Aria 12`. Cover that line and compare the first two events in each trace.

| Plan | First event | Second event | Third event | Fourth event |
|---|---|---|---|---|
| Wait after each call | start profile | ready profile | start score | ready score |
| Start both, then join | start profile | start score | ready profile | ready score |

In the second plan the two calls start the jobs. `waitForAll` **joins** their promises, meaning it waits for both successes and puts the answers in a list. The square brackets on the left unpack that list. The first answer goes to `player` and the second goes to `total`.

Swap just the names inside the brackets on the **right**. You should now see `12 Aria`. Check the trace again. Did the score desk start any earlier? Restore the original order. You’ll use the same trick to check the scoreboard when the faster answer comes back second in the list.

#### Where it breaks

The player’s score of zero from last session deserves a place on the board. An offline desk deserves an error message. We can tell the cases apart even if both would miss out on Gold.

```mamba
scoreFor = (online :: Boolean) ->
  attempt
    panic 'Score offline' unless online
    points = waitForIt Promise.resolve 0
    {ok: yes, points}
  onFail error
    {ok: no, reason: error.message}

forEvery online in [yes, no]
  result = waitForIt scoreFor online
  if result.ok
    present "Points earned: #{result.points}"
  otherwise
    present result.reason
```

You get `Points earned: 0` and `Score offline`. The `ok` field tells the display which fields it can read. Inspect the failure branch carefully, though. We raised the error ourselves **inside** the `attempt`. Have we proved that we could catch a job that failed later? Let’s make the desk do the failing.

### Reading laboratory: asynchrony

#### Syntax

```mamba
readScore = ->
  present 'Checking'
  waitForIt Promise.resolve 'connected'
  panic 'Score offline'

ticket = readScore()
present 'Loading'
attempt
  points = waitForIt ticket
  present "Points earned: #{points}"
onFail error
  present error.message
regardless
  present 'Refresh enabled'
```

Expect `Checking`, `Loading`, `Score offline` and `Refresh enabled`. Notice where the call sits. It’s outside the `attempt`. We got a promise back just fine. Later, `panic` inside the asynchronous function rejects that promise. The wait **inside** the `attempt` raises the error there, so we skip the points message and enter `onFail`. The `regardless` block gives us one place to restore the button.

Replace `panic 'Score offline'` with `0`. Which two lines of output stay at the top, and which line still comes last? In your notes, mark where you would exchange a failed ticket for a new one. Waiting a second time on the first ticket would give you exactly the same failure.

#### Examples

Try this tiny race. One desk has to wait for a timer. The other desk has a score ready to go. Put your finger on the line where the name gets requested, then on the line where the name becomes available.

```mamba
profile = make Promise (resolve) ->
  present 'Profile requested'
  setTimeout (->
    present 'Profile ready'
    resolve 'Aria'
  ), 0

score = Promise.resolve 12
present 'Score requested'
present waitForIt score
[name, points] = waitForAll [profile, score]
present name, points
```

`make Promise` runs the indented function immediately. It supplies a function named `resolve`. We keep it for the timer to call when the name is ready. `setTimeout` takes a function and a delay in milliseconds. A delay of zero still gives the current code a chance to finish first.

#### The event loop and the two queues

Read the output from the race in three groups. First you see `Profile requested` and `Score requested`. Next comes `12`. The rest of the code after a wait on an already fulfilled promise runs in a small scheduled job called a **microtask**. The event loop lets those jobs run before it takes up the timer callback. That’s why `Profile ready` comes after the twelve even though we scheduled the timer first.

The last line is `Aria 12`. You already saw the score once. It’s still available to the join. For real network replies, either desk could finish first. You can depend on the position of each result in the joined list in both cases.

![](trace:photoFinish)

#### Promises

Suppose the score desk rejects its promise before the profile is ready. The join can already tell that it won’t get two successes, so it rejects. The timer is still scheduled. In our checkpoint we’ll keep the profile promise and wait for it in the error handler so you can see the late reply arrive. That extra wait serves the experiment. You can report a failed score to a player as soon as you know about it.

#### waitForIt, and what it compiles to

Run `npx mamba --strict --cjs -p scratch.mamba` on the race. Find `await score` and `await Promise.all` in the JavaScript. Each is a point where the current function can pause. Try the same command on the bonus calculator and look for `async function`. Which line in your source made the compiler put `async` there?

### Checkpoint: async-board

Read the two calls to `summary` near the bottom. On the first attempt the score desk is offline. Will `caught` or `profile ready` come first? On the retry, predict the order of both ready messages and the exact line the announcer will read. Then press **Run**.

```mamba run=async-board
loadProfile = (events) ->
  events.push 'start profile'
  waitForIt make Promise (resolve) -> setTimeout resolve, 0
  events.push 'profile ready'
  'Aria'

loadScore = (events, online :: Boolean) ->
  events.push 'start score'
  points = waitForIt Promise.resolve 12
  panic 'Score offline' unless online
  events.push 'score ready'
  points

summary = (online :: Boolean) ->
  events = []
  profile = loadProfile events
  score = loadScore events, online
  attempt
    [name, points] = waitForAll [profile, score]
    events.push 'joined'
    {ok: yes, line: "#{name}: #{points}", events}
  onFail error
    events.push 'caught'
    waitForIt profile
    {ok: no, reason: error.message, events}

first = waitForIt summary no
panic 'missed failure' if first.ok
panic 'wrong reason' if first.reason isnt 'Score offline'
failedTrace = first.events.join ' -> '
panic 'wrong failure order' if failedTrace isnt 'start profile -> start score -> caught -> profile ready'
present first.reason
present failedTrace

retry = summary yes
panic 'expected a promise' unless retry areYouA Promise
board = waitForIt retry
panic 'retry failed' unless board.ok
panic 'wrong slots' if board.line isnt 'Aria: 12'
trace = board.events.join ' -> '
expected = 'start profile -> start score -> score ready -> profile ready -> joined'
panic 'wrong order' if trace isnt expected
present trace
present board.line
present 'ok: async-board'
```

![](checkpoint:async-board)

The first trace ends with `caught -> profile ready`. The only job that can fail in this simulation is the score read. That’s why it’s safe to wait for the profile in the handler. The second trace ends with `score ready -> profile ready -> joined`. A new call to `summary` created two new jobs and its own empty list of events. The successful board should read `Aria: 12` before `ok: async-board` appears.

In a copy, change `[profile, score]` to `[score, profile]`. Find the first check that complains. Repair the code, then move the wait for the profile to just before the score call by writing `waitForIt profile` on a line of its own. Can you explain why the failure test catches that edit even though the score desk is still offline?

## Where it breaks

**The button displays a function.** Try `present (waitForIt loadScore) is loadScore` in the opening example. You’ll see `true`. Waiting can’t supply the missing call. Use `loadScore()` to ask for the points. The empty parentheses matter when there are no arguments.

**A good name disappears.** Imagine the profile desk returns a record. In `waitForIt profile.name` the program looks for `name` on the promise first. Write `player = waitForIt profile` and then use `player.name`. The shorter spelling is `(waitForIt profile).name`.

**The error handler never runs.** A plain call inside `attempt` can return a promise and leave the block before anything goes wrong. Put the wait where you want the error handled. If you pass the promise up to another function, check where that caller waits. A rejection left without a handler can end a Node program.

## Your turn

Start `async-board.mamba` with the demonstration closed. Give your two desks a new player and score. Add a third function that always rejects after a wait. Keep all three jobs local. Run `npx mamba --strict async-board.mamba` after each change.

1. Call each in turn, waiting after each call. Put the deliberate failure last. Have the surrounding asynchronous function return a failure record with `ok: no` and a reason. Wait for that result at the top of the file and print the reason. Save the trace.
2. Change just the first two jobs to start together. Join them in profile, score order. Make the profile wait for a timer so the score wins. Underline the first place where your two traces differ. Add a `panic` check that would catch a swapped pair of results.
3. Make the third job fail first in the sequential version. Predict which desks will open if one `attempt` covers all three waits. Run it, then move the failed job back. What would have to change if the judges wanted a report from every desk?

## The quest

### The badge ceremony

Give the arena a working **Refresh** button on a copy of your game screen. Begin with a good result already showing. The next player is Aria. Use the same in-memory jobs as in your practice file so a teammate can reproduce every case offline.

**Decide what counts as a complete result.** The judges need a name and a valid score. Keep the validation rules from last session. For this game, `awardBadge` takes the validated score and returns a promise for `Gold` at ten or more points and `Entered` below ten. Call it after the join. Record when it starts. Your trace should prove that the score was available first.

**Choose how to handle failure.** Either leave the last complete board in place or show a clearly labelled partial result with the player’s name and `Score unavailable`. Write down your choice before implementing it. The partial version needs a way to recover the profile if the join fails. Try keeping the original promises and using `waitForIt Promise.allSettled [profile, score]` to inspect both outcomes. Look at each `status` before reading a `value` or a `reason`.

**Wire up the screen.** When a refresh starts, set a busy flag, disable the button and show `Loading…`. Ignore a second request while busy. Wait inside `attempt`, handle the failure and use `regardless` to clear the flag and enable the button. If your helper returns a record with `ok: no`, inspect that field yourself. Returning the record successfully won’t trigger `onFail`.

Compile the browser source into the JavaScript file your copied page loads. Give the profile timer a delay of about a second while testing the screen so you have time to try the button twice. Check your trace for a second pair of requests.

| Test | Evidence to save |
|---|---|
| Score desk offline | A reason, no badge call and a usable retry button |
| Restore the desk and retry with 12 | Two new reads, the ordered pair, then `Aria: 12` and `Gold` |
| Return 0 | A successful score of zero and `Entered` |
| Return 9, then 10 | The badge changes exactly at ten |
| Return the text `'12'` | Validation catches the bad value before the badge call |

Have a teammate call out one case at random. Show them the trace, the final value and the screen. Can they tell a successful zero from a failed request without opening your source?

### Take the greeting desk offline

Try the two buttons in [Kofu’s Server functions guide](https://kofu.codecomeup.com/docs/actions/). A blank name reaches the server, which asks you to enter a name. Now go offline in the browser’s Network panel with the page still open. Click **Send Ari**. Does the server get to judge the name this time?

![](checkpoint:retry)

Go back online and try again. You should see “Welcome, Ari”. Find the line in the helper that makes a fresh request. The same button can run that line again because the first attempt let go of the busy flag. On a fast connection you may barely see the waiting message. Slow the connection in the Network panel to catch it, then restore your usual settings.

## Side quests

- In [waitForIt](/docs/basics/waitforit/), find the café’s order book. Why does the second order have to wait for the first write? Read the saved orders with a second book and check the total.
- In [Asynchrony](/docs/hard-parts/asynchrony/), find the order deadline. Predict which job can still finish after a timeout and check the evidence. What would you need from the job itself to cancel it?
- Preview [scope and closures](/docs/hard-parts/scope-and-closures/). Sketch what would happen if every call to `summary` shared a single list of events. Which check in the checkpoint would notice?

## Before next session

Save your source, predictions, traces and screen tests together in your learning repository. Commit the working version with a sentence explaining your failure policy. Keep any generated JavaScript you inspected clearly labelled.

Walk somebody through a retry in under a minute. Point to the promise the caller receives, the line where the two independent jobs meet and the first line that needs a real score. Explain how waiting for every outcome differs from cancelling unfinished work.

Here’s a question to carry into the next session. When the first profile’s timer finally runs, how does it know which list of events belongs to that particular attempt?
