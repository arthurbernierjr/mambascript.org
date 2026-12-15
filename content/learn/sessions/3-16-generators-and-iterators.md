---
title: Generators and Iterators
subtitle: Request one round at a time with yield, yield from and asynchronous iteration
hook: "You pressed Preview once. Why did all three gates light up?"
read: 55
artifact: "round-stream.mamba: lazy rounds, delegation and early cleanup"
docs:
  - /docs/hard-parts/iterators-and-generators/
  - /docs/fancy/yield-expressions/
say:
  - "Calling a generator creates an iterator. Each next call advances that run until it pauses or finishes."
  - "A from loop asks the generator to close on bail. When I stop a run by hand, I call return myself."
---

## The hook

Your arena has a new **Preview** button. A player can try one round before deciding whether to enter the tournament. You press it once. All three gates light up. The player sees Round 1 and the judges get a bill for three rounds of practice.

Reproduce the bill in `scratch.mamba`. Every time a gate lights up, `prepare` writes its number in the events list. Cover the last two lines and decide what should appear on the player’s screen and on the bill. Run `npx mamba --strict scratch.mamba`.

```mamba
events = []
prepare = (number :: Int) ->
  events.push number
  "Round #{number}"

menu = _.map [1, 2, 3], prepare
present _.first menu
present events
```

The player sees `Round 1`. The bill reads `[ 1, 2, 3 ]`. Put a finger on the line that calls `prepare` three times. Now remove the line that shows the player their round. Does the bill change?

You could prepare just the first round. Then the player presses **Continue**. Who remembers which round comes next? By the end of this session you’ll have a single schedule that can handle a preview, a full tournament and a player walking out halfway through.

## The idea

`_.map` finishes the whole menu before `_.first` sees it. That’s useful when you need every label for a scoreboard. For a preview we want to delay each call to `prepare` until someone asks for that particular round. We call that **lazy** evaluation.

Imagine a judge reading the schedule aloud. You ask for the next round, the judge reads one line and stops with a finger on the page. Walk away for a minute. When you come back, the judge can pick up exactly where you left off. A **generator function** can do that in code. Put `yield` in its body wherever you want it to hand over a value and pause.

Calling the function gives you an **iterator**. Think of it as a ticket for this particular reading. Call its `next()` method whenever you want to advance. Each call gives you a record with two fields. Check `done` first. If it’s false, `value` holds the item you asked for. If it’s true, the reading has ended and `value` can hold a final report. The terminal prints MambaScript’s `yes`, `no` and `missing` as `true`, `false` and `undefined`.

The code asking for rounds is the **consumer**. The code making them is the **producer**. When you read a program today, point out both roles. In particular, look for the line in the consumer that gives the producer permission to work again.

## The demonstration

Run each example in a fresh `scratch.mamba`. Keep a column for what the player receives and another for what the arena actually prepares. The two columns tell different stories when a player skips a round or leaves early.

<span id="reading-laboratory-iterators-and-generators"></span><span id="syntax"></span><span id="examples"></span><span id="generators"></span>

### Follow one ticket

Let’s shorten the tournament to two rounds and use numbers on the display. How many calls will it take to see the word `complete`? Write your guess before you run this.

```mamba
events = []
rounds = ->
  forEvery number in [1, 2]
    events.push number
    yield number
  'complete'

ticket = rounds()
present events
present ticket.next(), events
present ticket.next(), events
present ticket.next(), events
present ticket.next(), events
```

![](trace:nextGate)

Calling `rounds()` creates the ticket. The body hasn’t even reached the loop yet. The first `next()` runs the body through `yield number`. Leave your finger there. The second call resumes the loop, changes `number` to two and pauses at the same line on a different pass.

Here’s the easy place to lose a call. The player has seen both rounds, but the judge is still paused at the second `yield`. It takes the third call to leave the loop and reach the last expression. That’s the usual implied return. The report travels with `done` set to true. Ask again and the report is gone.

Move `events.push number` just below `yield number`, keeping it inside the loop. Which line now prints a round while the bill is still empty? That line below the pause will only run if you resume normally. Put the charge back where the actual preparation happens.

<span id="the-protocol"></span>

### Give the judge a second ticket

The scoreboard wants every round in order. The preview has already used one. Predict the three lists below, paying close attention to the parentheses in the last call.

```mamba
rounds = ->
  yield 1
  yield 2
  yield 3
  'complete'

ticket = rounds()
preview = ticket.next()
present preview.value
present Array.from ticket
present Array.from ticket
present Array.from rounds()
```

The preview prints one. `Array.from` keeps asking for items until it sees a completed record. It collects `[ 2, 3 ]` from the ticket you handed it. The second trip gives `[]`. We call that ticket **spent**. The last line calls the function again and gets `[ 1, 2, 3 ]` from a fresh run. Where did the report go? The collector only keeps values from records with `done` false.

An **iterable** is something that knows how to supply an iterator. The agreement about how to ask for one and how to read its records is called a **protocol**. A `forEvery item from source` loop asks `source[Symbol.iterator]()` for an iterator and handles the `next()` calls for you. An array supplies a fresh iterator each time. A generator object is itself iterable and hands back **itself**. That’s why another loop over the same ticket keeps its place.

Try adding `other = ticket` immediately before the preview and collecting from `other` on the first `Array.from` line. Which list changes? To get independent previews for two players, change just that new line to `other = rounds()`. Now the first collection starts at one and the second still has two rounds left.

### Can the player skip a gate?

The player has already beaten Round 2. The announcer agrees to stay quiet for that round. Will the arena still charge for it?

```mamba
events = []
rounds = ->
  forEvery number in [1, 2, 3]
    events.push number
    yield number
  return

announce = (number :: Int) -> present "Round #{number}"
announce number forEvery number from rounds() when number isnt 2
present events
```

You hear rounds one and three. The bill includes two. To test the condition, the loop had to ask for a number first. Move `when number isnt 2` to the end of the loop header **inside** `rounds` and run it again. Same announcements, smaller bill. You now have a good question to ask whenever a filter looks expensive. Can you make the decision before you do the work?

Notice the bare `return` after the loop, indented level with `forEvery`. We have no final report here. A loop ending in `yield number` can collect an array as the function’s implied result. That would give us a growing list inside a function we wrote to avoid building a list. We’ll look inside that result shortly.

### Who turns off the lights?

The judge can keep a gate open during a pause. When a player quits, the judge must switch the lights off. We’ll record that action as `'closed'`. Read the two ways of leaving below. Which line first puts that word on each bill?

```mamba
events = []
rounds = ->
  attempt
    forEvery number in [1, 2, 3]
      events.push number
      yield number
  regardless
    events.push 'closed'
  'complete'

ticket = rounds()
present ticket.next()
present events
present ticket.return()
present events

events = []
forEvery number from rounds()
  bail if number is 2
present events
```

![](trace:closeGate)

The first bill reads `[ 1 ]`. The ticket is waiting for you. Simply putting it down leaves it paused inside `attempt`. Calling `ticket.return()` asks it to finish early. It runs `regardless` on the way out, so the next bill reads `[ 1, 'closed' ]`. Look at the record from `return()`. It says `done: true` with `value: undefined`. We never reached the word `complete`.

The loop also leaves early. When you `bail` from a `from` loop it calls the iterator’s `return` method if there is one. The second bill reads `[ 1, 2, 'closed' ]`. Change the test to `number is 8` and predict the last bill. Finishing normally runs the same cleanup.

One more boundary matters for a preview that nobody opens. Delete the first `present ticket.next()` and run again. Both manual bills stay empty. Closing a ticket before it starts never enters the body. Open the gate inside the generator. That way a player who never starts won’t leave a light burning.

For a manual preview, decide who holds the ticket between button presses. A Continue button needs the same ticket, so closing it as soon as you display a round would spoil the next press. A Leave button can call `return()` and discard the ticket. If a player can start a second preview while the first is still open, close the old one before replacing it. Try explaining why a new ticket alone can’t turn the first light off.

<span id="reading-laboratory-yield-expressions"></span><span id="syntax-2"></span><span id="readable-alternative"></span><span id="examples-2"></span>

### Ask the player a question

A preview needs a decision. Should the gate open for practice or for a scored round? Start with the call that prints the question. Track the string `'practice'` back to the line that receives it.

```mamba
chooseMode = ->
  mode = yield 'Practice or ranked?'
  if mode is 'practice' then 'Free entry' otherwise 'Use a ticket'

desk = chooseMode()
present desk.next()
present desk.next 'practice'
```

The first record holds the question with `done: false`. The assignment to `mode` is still waiting. When the second call resumes the function, the expression `yield 'Practice or ranked?'` takes on the value `'practice'`. Now the assignment can finish. The answer `'Free entry'` comes back with `done: true`.

Try sending `'practice'` on the **first** call instead and leaving the second call empty. There’s no waiting question to receive that first argument. When you finally resume the question, `mode` gets `missing` and this tiny example charges a ticket. In a real menu, check the answer before you charge anyone. For ordinary rounds that need no reply, stick to the simpler `from` loop.

### Put a warmup in front

The coach wants one free warmup before the numbered rounds. Keep the round maker in charge of its own order. Have a second generator handle the introduction and pass the rest of the work along.

```mamba
rounds = ->
  yield 1
  yield 2
  'two played'

schedule = ->
  yield 'warmup'
  report = yield from rounds()
  "Coach heard #{report}"

ticket = schedule()
present ticket.next()
present ticket.next()
present ticket.next()
present ticket.next()
present Array.from schedule()
```

Read `yield from` as “let this other iterable answer for me.” That’s **delegation**. After the warmup, the next two calls reach the generator inside. On the fourth call it finishes. Its return value lands in `report`, and the outer function finishes with `'Coach heard two played'` in that same call. The list at the bottom contains just `'warmup'`, `1` and `2`.

Replace the last line of the function with `yield report`. Which list now includes the report? This is a design choice for the arena. Giving the report its own turn in the list means every client that counts rounds must learn to recognize a report. We’ll keep it in the completion record for the quest.

<span id="asynchronous-iteration"></span>

### Wait for a round

A second arena sends its rounds one at a time. Rehearse with local promises so you can check the order without a network connection. Find the three uses of `waitForIt`. Which one waits for the label and which two wait for the generator?

```mamba
loadRound = (number :: Int) -> Promise.resolve "Away #{number}"

away = ->
  forEvery number in [2, 5]
    yield waitForIt loadRound number
  return

ticket = away()
first = waitForIt ticket.next()
present first
seen = []
forEvery waitForIt label from ticket
  seen.push label
present seen
```

The producer waits for a round label before yielding it. With both `yield` and `waitForIt` in its body, `away` is an **async generator**. Its `next()` returns a promise for a record. The manual consumer waits for that promise to get the record containing `'Away 2'`. The loop waits for each remaining step and collects just `[ 'Away 5' ]`. Change the loop source to `away()` for a full replay. That prepares the first round twice. Restore `ticket` as the loop source and start `seen` with `[first.value]`. You should get both labels with a single run.

### Checkpoint: round-stream

Before pressing Run, write down the production events for a manual preview, a loop that leaves after Round 2 and a fresh full schedule. The warmup has no gate to light. Watch for the instant the outer generator starts delegating. Closing the schedule while it’s delegating asks the inner generator to close too.

```mamba run=round-stream
events = []
rounds = ->
  attempt
    forEvery number in [1, 2, 3]
      events.push number
      yield number
  regardless
    events.push 'closed'
  'complete'

schedule = ->
  yield 'warmup'
  yield from rounds()

stream = schedule()
panic 'started early' unless events.length is 0
panic 'missing warmup' if stream.next().value isnt 'warmup'
panic 'too soon' unless events.length is 0
first = stream.next()
panic 'wrong round' unless first.value is 1 and first.done is no
panic 'looked ahead' unless events.join(',') is '1'
stream.return()
manual = events.join ','
panic 'manual close' unless manual is '1,closed'

events = []
forEvery item from schedule()
  bail if item is 2
early = events.join ','
panic 'loop close' unless early is '1,2,closed'

events = []
fresh = schedule()
allRounds = Array.from fresh
full = allRounds.join ','
panic 'wrong schedule' unless full is 'warmup,1,2,3'
panic 'finish' unless events.join(',') is '1,2,3,closed'
left = Array.from fresh
panic 'spent' unless left.length is 0

present "Manual | #{manual}"
present "Bail | #{early}"
present "Fresh | #{full}"
present "Remaining | #{left.length}"
present 'ok: round-stream'
```

![](checkpoint:round-stream)

Save the checkpoint in `scratch.mamba` and remove `stream.return()`. The check for `manual close` should fail. Restore that line and change the loop to leave on `'warmup'`. Add `present events` just above the check for `loop close`. What does the bill say now? The numbered rounds haven’t started. If your warmup ever needs a light of its own, where would you put its cleanup?

## Where it breaks

<span id="where-it-breaks-2"></span><span id="where-it-breaks-3"></span>

**The report has an unexpected list.** A judge wants to record the player’s reply after each round. Look for the final expression of the function, then the final expression of each loop pass.

```mamba
review = ->
  forEvery number in [1, 2]
    yield number

ticket = review()
present ticket.next()
present ticket.next 'easy'
present ticket.next 'tough'
```

The player sees one and two. The judge gets `[ 'easy', 'tough' ]` with `done: true` because the loop collects what the two pauses receive. Try empty calls for both replies. The list still has two slots. Add a bare `return` after the loop and watch the list disappear. To see the cost, run `npx mamba --strict -p scratch.mamba` on both versions and find the call to `push` that collected the replies.

**A check skipped a round.** Look for two uses of `ticket.next()` in the same test. Each one advances the run. Save one record in `step` and check both `step.done` and `step.value`. A round numbered zero is still a round. Let the flag decide when to stop.

**The scoreboard is empty.** Check whether you handed it a spent ticket or used `in` to walk a generator. An array loop expects positions and a length. Use `from` with a fresh generator object. For a plain record of scores, use `forEvery team, points of scores` or walk `Object.entries scores` with `from`.

## Your turn

Start `round-stream.mamba` from a blank file. Bring back `prepare`, but have it produce a short record like `{number: 2, label: 'Round 2'}`. Give `rounds` the numbers `[2, 5, 9]` as input. Write a production event for each preparation. Read the first record by hand and check its label. Read the next one and check its number. What should the events list contain right now?

Add cleanup under `regardless`. Close the ticket and check for `2,5,closed`. Take a new ticket, clear the old events and use a `from` loop to collect all three labels. Try again with a `bail` after the first round. Check the actual events with `panic` and `unless`. Seeing only one label on screen would still let the original overcharge slip through.

Finally, make `schedule` yield a warmup record numbered zero and delegate to `rounds`. Run `npx mamba --strict round-stream.mamba`. Try an empty list of numbered rounds. You should still get a warmup. Walk the whole schedule and check whether the cleanup runs once the empty round generator has had a chance to start.

## The quest

### Settle the arena bill

Give each run its own events list. Have the main generator return a summary with the number of rounds completed on a normal finish. Pass that summary through the schedule using `yield from`. Count only numbered rounds in the summary. A player can take a free warmup without playing any of them.

Build two consumers. The first collects everything and saves the summary. Which kind of loop lets you see the final record yourself? The second takes a limit, counts numbered rounds and leaves using `bail` as soon as it has enough. A limit of zero buys just the warmup. Check the limit **before** you ask for another round.

| Rehearsal | Numbers shown | Preparation and cleanup | Summary seen |
|---|---|---|---|
| Full run | 0, 2, 5, 9 | 2, 5, 9, closed | 3 |
| Stop after two | 0, 2, 5 | 2, 5, closed | None |
| Warmup only | 0 | Empty | None |
| Full run with empty input | 0 | closed | 0 |

Now let two players share the same schedule **function**. Give each a separate ticket. Advance the first to Round 5, then start the second. Check that the second still gets a warmup. Close the first and show that the second can play Round 2. Save both event lists along with a spent ticket and a fresh run. Explain how the same function kept two different places.

In a separate experiment, make an async generator load records for rounds two, five and nine using fixed promises. Collect them with `forEvery waitForIt` and use `_.map` on the finished list to check the number order. Repeat with an early exit after five. Which calls to the loader can you rule out from the events? Keep this experiment local and add only the synchronous schedule to the arena. Try Preview, Continue and Leave in that order. Check the bill after each action.

### Let a click ask for the next round

Build **Round notes** in [Kofu’s Framework internals guide](https://kofu.codecomeup.com/docs/internals/). Click **Next** twice. Type Bron beside B and ask for one more round. Now click **Move last first**.

Pause before you touch Next again. Which round owns the note? How many times has the program asked the iterator for a value? A move changes the screen without asking for another round. Press Next once more to see whether the schedule has anything left.

![](checkpoint:rows)

Find the only call to `next()` in the component. It belongs to the button handler. Imagine putting it inside `present` instead. A redraw for something as innocent as moving a row could now advance the schedule. How would you show a teammate that bug?

## Side quests

- In [Iterators and generators](/docs/hard-parts/iterators-and-generators/), give the endless source a limit of three. Can you prove nobody asked for a fourth value? Try zero with the same test.
- In [Yield expressions](/docs/fancy/yield-expressions/), send a different answer through the outer generator. Which pause receives it? Make the answer visible to a collector by yielding the report once.

## Before next session

Commit `round-stream.mamba`, the two bills and your predictions to your learning repository. Keep one failed check next to its repair. Show a teammate the line that opens a gate, the line that asks for another round and the line that switches off the lights when a player leaves.

Next time you’ll split the arena across files. If the scoreboard and the preview both need the schedule, which would you share from a module, the function or a ticket you’ve already used?
