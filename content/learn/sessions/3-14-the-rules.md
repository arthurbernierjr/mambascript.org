---
title: The @ Rules
subtitle: Four rules for @, detached methods and bound callbacks
hook: "The replay gets the winner right and the arena wrong. Which object did the announcer hear from?"
read: 55
artifact: "receiver-lab.mamba: detached methods, explicit receivers and bound callbacks"
docs:
  - /docs/hard-parts/this/
  - /docs/fancy/blueprint-bodies/
  - /docs/basics/functions-and-defaults/
say:
  - "For an ordinary function, inspect the call expression."
  - "A bound arrow keeps its captured receiver; an ordinary detached call depends on its invocation and strict-mode context."
---

## The hook

Aria wins the final at North. The announcer gets her name right. So does the replay button. Listen closely to where the replay says she won.

```mamba
north =
  label: 'North'
  announce: (winner) -> "#{@label} | #{winner} wins"

button =
  label: 'Replay'
  play: north.announce

present north.announce 'Aria'
present button.play 'Aria'
present north.announce is button.play
```

You get `North | Aria wins`, `Replay | Aria wins` and, a little suspiciously, `true`. One function, one winner, two different announcements. There’s no typo in the text. How did the button get its own label into the sentence?

Change just the button’s label to `'Watch again'`. Predict which line will change. Leave the button free to say whatever you like on its face. Our job is to make it announce the right arena every time.

<span id="reading-laboratory-this"></span><span id="what-is-not"></span>

## The idea

Put a finger on `winner` inside the sentence. Follow it back to the parameter and then to `'Aria'` in each call. Both times, you took the same path.

Now put a finger on `@label`. Read it as “the label on the object I’m working with.” We call that object the **receiver**. For an ordinary `->` method, go to the line that actually runs it. In `north.announce 'Aria'`, the object before the dot is `north`. In `button.play 'Aria'`, it’s `button`. The function reads the right field on the wrong object.

Last session you followed a name back to a [variable in an enclosing scope](/docs/hard-parts/scope-and-closures/). Here’s a way to see both lookups happen inside a single sentence.

```mamba
makeCall = (round) ->
  (winner) -> "#{round} at #{@label} goes to #{winner}"

final = makeCall 'Final'
north = {label: 'North', announce: final}
south = {label: 'South', announce: final}
present north.announce 'Aria'
present south.announce 'Bron'
```

Explain all three pieces of `Final at South goes to Bron`. Which came from a call we finished earlier? Which came from the object? Which arrived as an argument just now?

Before you continue, give yourself three rows in your notes. Predict the venue if South borrows North’s method, if North lends the button a callback that keeps North, and if North changes its name before the replay. Keep your first guesses. We’ll test them in that order.

## The demonstration

Run each block in a fresh `scratch.mamba` with `npx mamba --strict scratch.mamba`. The examples use plain records for the buttons, so you can control the exact call a button makes without opening a browser.

<span id="syntax"></span><span id="examples"></span>

### The four rules

When you see an ordinary `->` function, find the call that runs its body. These four questions cover the calls we’ll use.

| Question | Call | Receiver |
|---|---|---|
| Are we constructing something? | `make Arena 'North'` | The new instance inside the constructor |
| Did we specify an object? | `announce.call south, 'Aria'` | `south` for this call |
| Did we call a method? | `desk.button.play 'Aria'` | `desk.button`, just before the last dot |
| Did we call a function by itself? | `loose()` | Depends on the JavaScript mode of the function |

Two ways to keep a receiver for later are `bind` and `=>`. Watch for those before trusting the dot on a replay. We’ll use both after seeing what an ordinary function does.

### 1. Build two arenas

```mamba
blueprint Arena
  constructor: (@label) ->
  announce: (winner) -> "#{@label} | #{winner} wins"

north = make Arena 'North'
south = make Arena 'South'
present north is south
present north.announce is south.announce
present south.announce 'Aria'
```

The first `make` gives the constructor a new object. The `@label` parameter stores `'North'` on it. The second `make` gives the same constructor another object. Hence `false` on the first line.

The ordinary method lives on a shared [prototype](/docs/hard-parts/prototypes/), so the second line prints `true`. The third prints `South | Aria wins`. The place where we found the function and the object it works on can be different.

### 2. Lend the voice for one call

![](trace:borrowed)

A guest arena has a label and no announcer. Can it still host a final?

```mamba
north =
  label: 'North'
  announce: (winner) -> "#{@label} | #{winner} wins"
south = {label: 'South'}

announce = north.announce
present announce.call south, 'Aria'
results = ['Bron']
present announce.apply south, results
present north.announce 'Cy'
```

You’ll hear South for Aria, South for Bron and North for Cy. `announce = north.announce` takes the function off the object for use elsewhere. That’s **detaching** a method. North still has its own `announce` property.

Read `call` as “use South, then pass Aria.” Read `apply` as “use South, then unpack this list of arguments.” The first value after either verb supplies `@`. Only the winner reaches the `winner` parameter. Try `north.announce.call south, 'Cy'` on the last line. Which rule wins?

### 3. Find out what a bare call receives

A replay service could store the function in a variable and later call it by itself. We could guess what `@label` would give us. Better yet, ask the function to hand back `@` before we touch any property.

```mamba
north =
  label: 'North'
  receiver: -> @

loose = north.receiver
present north.receiver() is north
present loose() is north
present loose() is globalThis, loose() is missing
```

The first two lines give `true` and `false`. The last line tells you what took North’s place. Save this example alone as `probe.mamba`. To see both outcomes on the same computer, run these commands in a terminal with Node installed.

```sh
npx mamba --strict --cjs -p probe.mamba > probe.cjs
node probe.cjs
npx mamba --strict --esm -p probe.mamba > probe.mjs
node probe.mjs
```

| Where the function was defined | Last line | What a bare read of `@label` would do |
|---|---|---|
| Ordinary CommonJS output here | `true false` | Read a property of the global object, which may have an unrelated value |
| ES module | `false true` | Throw a `TypeError` because `@` is `missing` |

Both commands used `--strict`. That flag asks MambaScript to fail on type errors. **JavaScript strict mode** decides what an ordinary function gets on a bare call. ES modules are strict. A function defined in strict JavaScript also gets `missing` on a bare call even if its caller runs in ordinary code.

The button in the hook gave us a third, entirely plausible result. It supplied **itself**. When you pass a callback to someone else, find out how they call it.

<span id="the-bound-function"></span><span id="readable-alternative"></span>

### 4. Save the receiver with the function

```mamba
north =
  label: 'North'
  announce: (winner) -> "#{@label} | #{winner} wins"

fixed = north.announce.bind north
button = {label: 'Replay', play: fixed}
present button.play 'Aria'
north.label = 'Summit'
present fixed.call button, 'Bron'
north = {label: 'Harbour'}
present button.play 'Cy'
```

Pause after `bind`. Nobody has won yet. You’ve made a new function that will call the original with the North object. The first replay announces North. Even the explicit `call` on the next replay announces Summit.

Draw a box for the original object. Cross out North **inside the box** and write Summit. Now draw a second box for Harbour. Move the arrow labelled `north` to the new box. Where does `fixed` still point? Cy wins at Summit. The original object can change its label, and the variable can move on to another object. Those are two separate changes.

<span id="reading-laboratory-functions-and-defaults"></span><span id="syntax-3"></span><span id="examples-3"></span>

### 5. Make a callback inside a method

```mamba
blueprint Arena
  constructor: (@label) ->
  announce: (winner) -> "#{@label} | #{winner} wins"
  makeReplay: (round) ->
    (winner) => "#{round} / #{@announce winner}"

north = make Arena 'North'
final = north.makeReplay 'Final'
button = {label: 'Replay', play: final}
present button.play 'Aria'
north.label = 'Summit'
present _.map ['Bron', 'Cy'], final
```

The outer `->` lets `north.makeReplay 'Final'` choose North. The inner `=>` keeps that receiver when the callback is created. The callback also remembers `round` through a closure. On replay it accepts a fresh `winner` and calls `@announce` on the arena.

You’ll see `Final / North | Aria wins`. Then `_.map` collects two more announcements, both for Summit. Try changing the inner arrow to `->`. The button has a label, but does it have an `announce` method? Read the first error and put the arrow back.

Use `bind` when you already have a suitable method. A factory like `makeReplay` helps when each callback needs its own extra information, such as the round.

### Checkpoint: receiver-lab

The venue changes its name after the callbacks are made. Predict all three announcements before you run this. The first borrows a voice for South. The next two use different repairs for the same button.

```mamba run=receiver-lab
north =
  label: 'North'
  receiver: -> @
  announce: (winner) -> "#{@label} | #{winner} wins"
  makeReplay: ->
    (winner) => @announce winner

south = {label: 'South'}
announce = north.announce
loose = north.receiver
panic 'method receiver' unless north.receiver() is north
panic 'bare call kept North' if loose() is north

guest = announce.call south, 'Aria'
panic 'guest venue' if guest isnt 'South | Aria wins'

button =
  label: 'Replay'
  play: announce.bind north
  repeatWin: north.makeReplay()

north.label = 'Summit'
first = button.play 'Aria'
second = button.repeatWin 'Aria'
panic 'bound method' unless first is 'Summit | Aria wins'
panic 'captured receiver' unless second is first

present guest
present first
present second
present 'ok: receiver-lab'
```

![](checkpoint:receiver-lab)

You should hear South, Summit and Summit. To make the first repair fail on purpose, replace `announce.bind north` with `announce`. The `bound method` check should stop the program. Which label did `first` pick up? Print it immediately before the check to see. Restore the repair.

![](trace:summit)

## Where it breaks

**The arrow is one line too early.** Imagine writing `announce: (winner) => …` directly inside the `north` record. Building a record doesn’t give the code inside it a new receiver. That arrow captures whatever `@` was outside the record. Use an ordinary method, then create the callback inside a call that has the arena.

<span id="reading-laboratory-blueprint-bodies"></span><span id="syntax-2"></span><span id="examples-2"></span><span id="where-it-breaks-2"></span>

**A blueprint offers a shortcut.** A method declared with `=>` in a blueprint gets a bound wrapper on each new instance. That’s handy for a handler you’ll hand out often. Try this with two instances and compare the identities.

```mamba
blueprint Arena
  constructor: (@label) ->
  read: -> @label
  onReplay: => @read()

north = make Arena 'North'
south = make Arena 'South'
play = south.onReplay
present north.read is south.read
present north.onReplay is south.onReplay
present play.call north
```

You get `true`, `false` and `South`. Each arena gets its own wrapper during construction. For a method you always use through the arena, a shared `->` works well.

<span id="where-it-breaks-3"></span>

**An arrow keeps its receiver and takes fresh arguments.** A MambaScript `=>` has its own `arguments`. If you need to pass along all the values from a replay, name them with a [rest parameter](/docs/basics/rest-and-spread/) like `(args...) => @announce args...`. Give the callback a winner different from the one used in rehearsal to check it.

<span id="where-it-breaks-4"></span>

**Removing a listener takes the original function.** Two calls to `north.announce.bind north` create two different wrappers. If you register a listener, save the wrapper you registered for removal. A real browser click delivers an event as its argument. Adapt that event into a winner’s name before calling the announcer.

## Your turn

Start `receiver-lab.mamba` from a blank file. Build a booth with a `label` and an ordinary `read` method. Build a second booth with just a label. Give them different names.

1. Read the first label normally. Detach `read`, lend it to the second booth with `call` and show that the first booth still has its original label.
2. Bind the detached function to the first booth. Make a second callback inside a method on that booth using `=>`. Pass both to a record with a third label.
3. Rename the first booth and run both callbacks through the record. Now assign a fresh booth to the first variable and run both again. Write an exact `panic` check for each prediction.

Run `npx mamba --strict receiver-lab.mamba`. Try a third callback written as `-> booth.read()`, where `booth` is the variable you reassign. Why does this one follow the new booth? Look for the name it reads at replay time.

## The quest

### Run two finals through one replay desk

North and South share a desk. It queues announcements during a match and plays them after the last whistle. South has complained that North gets credit for every win. Start with the following broken desk in a separate `finals.mamba` file.

```mamba
announce = (winner) -> "#{@label} | #{winner} wins"
north = {label: 'North', announce}
south = {label: 'South', announce}

queue = [
  {label: 'Replay', play: north.announce, winner: 'Aria', ready: yes}
  {label: 'Replay', play: south.announce, winner: 'Bron', ready: yes}
  {label: 'Replay', play: north.announce, winner: 'Cy', ready: no}
]

north.label = 'Summit'
forEvery clip in queue when clip.ready
  present clip.play clip.winner
```

First reproduce the desk’s actual output. Does it match South’s complaint? Now try assigning `north.announce.bind north` to every clip’s `play`. South’s report should make sense. A test with just one arena would have let that repair through.

Keep the announcement text, the filter and the call `clip.play clip.winner`. Fix how the desk gets each callback. Try one version with `bind`, then another with `=>`. Use a factory called through each arena or give each arena its own bound blueprint method. Include an ordinary formatter that a guest can borrow with `call`. Document the field it expects on the receiver.

| Test | What the judges should hear |
|---|---|
| Play the two ready clips after the rename | `Summit \| Aria wins` then `South \| Bron wins` |
| Mark Cy ready and play just that clip | `Summit \| Cy wins` |
| Lend the ordinary formatter to an arena labelled East | `East \| Aria wins` |
| Replay Bron after that loan | `South \| Bron wins` |

Use exact checks for the lines and the number of ready clips. Keep a separate receiver probe for the detached ordinary method, and record which JavaScript mode you tested. Add a table to your notes with a row for each repair. Include where the callback was made, the call that ran it, the expected receiver and what you actually heard. Circle the moment each repair chose its arena.

### Who heard the click?

At the end of the night, somebody at Door A hits Reset. At that exact moment a guest walks in through Door B. When you read the numbers back, how do you prove the guest at B still counts?

Use the two attendance counters from [Kofu’s Components guide](https://kofu.codecomeup.com/docs/components/). Follow the instructions through “Check both doors” before adding Reset. If you’re working on paper, draw one box for each door. Write the two counts inside them. Now draw a button **outside** each box. The button you can touch and the counter that owns the number are two different objects.

In `app/Counter.mamba`, give the [blueprint](/docs/basics/blueprints/) a method called `reset`. Put `reset: => @setState count: 0` on its own line beside `step`, at the same indentation. Inside the `div` in `present`, put `button {onclick: @reset}, 'Reset'` just under the line for the plus button. Save the file and let the page reload.

**Test the door you leave alone.** Tap plus twice at A and once at B. Before touching either reset button, check that A reads two and B reads one. A zero at B would make this a lousy test. You could clear both counters by mistake and never find out. Now hit Reset at A.

![](checkpoint:reset)

Why does that button know which door to clear? There are two moments to keep straight.

1. **When Kofu builds the view**, the code inside `div` reads `@reset` from the current counter. At A it gets A’s function. At B it gets B’s function. The absence of parentheses matters. You want the function available for a future click. Writing `@reset()` would try to clear the count while describing the view.
2. **When a guest clicks**, Kofu passes the click event to the handler. An ordinary handler would get the button as `@`. Your bound method keeps its own counter instead. It ignores the event because clearing a count takes no extra information.

Now compare that with the plus button. Why bother writing `=> @step 1` there? Imagine giving the button `@step` directly. You’ve taken care of the receiver. What would arrive in the parameter named `delta`? The click event. Your counter needs a number. That little function takes responsibility for deciding how much a click is worth.

Try a family entrance. Change just the plus button’s handler to `=> @step 4`. Starting from a fresh page, tap plus once at each door and reset B. You should finish with four people at A and nobody at B. Put the original increment back. When somebody reports that a button updates the wrong number, you now have two separate questions to ask. Which object received the call? What value went into the method?

## Side quests

- Try the board listener in [The @ rules](/docs/hard-parts/this/). Compare `event.currentTarget` with `@` in each handler. Which tells you where the listener was registered?
- In [Blueprint bodies](/docs/fancy/blueprint-bodies/), issue two tickets and construct one directly. Which count belongs on the blueprint? Where would you keep a replay count for each ticket?
- In [Functions and defaults](/docs/basics/functions-and-defaults/), change the team banner after making the label callback. Then try an empty name. Which part of the line comes from the argument and which comes from the receiver?

## Before next session

Save your source, receiver table and the two probe results beside last session’s replay menu drawing. Commit the repaired programs and your notes in your learning repository.

Give a teammate the replay button. Ask them to rename the arena, play a clip and explain why the winner stayed the same. Then send the right arena the score `'20'` and ask it to add five points. If the board says `205`, which value will you inspect first?
