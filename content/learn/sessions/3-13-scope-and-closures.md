---
title: Scope and Closures
subtitle: Variable declarations, hoisting and loop closures in MambaScript
hook: "Three replay buttons. Three different labels. Why do all three take you to the last round?"
read: 55
artifact: "closure-lab.mamba: independent counters and captured menu actions"
docs:
  - /docs/hard-parts/scope-and-closures/
  - /docs/basics/variables-and-assignment/
  - /docs/fancy/do/
say:
  - "Lexical scope determines where a name resolves."
  - "A closure can read a binding after the outer call ends. Give each callback a fresh binding when it needs its own value."
---

## The hook

You won the first round in eight seconds. The crowd wants a replay. You press **Round 1** and the announcer calls out “Round 3!” You try **Round 2**. Same call. The third button works perfectly, which is exactly what makes this bug so easy to miss.

Here’s the menu stripped down to its labels and actions. You can reproduce the whole problem without a browser. Put this in `scratch.mamba` and run `npx mamba --strict scratch.mamba`. Before you do, point to the first line where you think the number three could sneak into the first button.

```mamba
labels = []
actions = []
forEvery round in [1, 2, 3]
  labels.push "Round #{round}"
  actions.push -> "Round #{round}"

present labels
present _.map actions, (press) -> press()
```

The first list reads `Round 1`, `Round 2`, `Round 3`. The second reads `Round 3` three times. The same spelling, `"Round #{round}"`, gives us two different results. Circle the arrow on the line just below `labels.push`. What work did we put off until somebody pressed a button?

Try one change. Add `round = 8` on an unindented line just above the first `present`. There’s no eighth round on the menu. Can you make the announcer call it anyway?

## The idea

An arrow makes a function. Everything to the right of that arrow in the menu waits for a call. When the loop visits round one, it builds the text for the first label right away. It also stores a function that will build some text **when you press the button**. We call a function handed over for someone else to call a **callback**. Here `_.map` takes each stored function in turn, calls it with `press()` and collects the answers.

A **binding** connects a name to a place that holds a value. Draw one box and write `round` above it. On each pass, erase the number inside and write the new one. Draw a line from each stored action to the box it can read. How many numbers fit in that box when the loop is over? Now you can explain the eights. Take the extra assignment out again.

**Scope** tells you where a name is available. To work out which `round` a function uses, start where you wrote the function and look outward through its surroundings. That’s **lexical scope**. A **closure** is a function together with access to the surrounding bindings it uses. The first action still reaches the same box, even if you put the whole menu builder inside a function and let that function finish.

Sometimes you want functions to share a box. An announcer’s `announce` method adds one to a count and its `status` method reads that same count. Sometimes you want separate boxes. East and West each need their own count, and each replay button needs its own round. We’ll use the same trick for both jobs. Each time you call a function, its parameters and local variables get fresh bindings.

## The demonstration

Use a fresh `scratch.mamba` for each example. Two experiments involve moving the first assignment to a name. Leaving an old line at the top of the file changes the experiment. The checkpoint is a complete program you can also run on this page.

<span id="reading-laboratory-scope-and-closures"></span><span id="syntax"></span><span id="examples"></span>

### How scope is decided

You’ve hired a guest announcer. The guest asks your regular announcer to read the arena name. Guess which name the crowd hears.

```mamba
arena = 'East'
readArena = -> arena

visit = (arena :: String) ->
  present arena
  present readArena()

visit 'West'
```

You’ll hear `West` and then `East`. Start with the first `present`. The parameter at the top of `visit` answers to `arena`, so you can stop looking. A parameter that hides another name this way **shadows** it. Now put your finger on `arena` in `readArena`. That function has no parameter or local variable called `arena`. Walk out one level and you’re at the file, where `arena` holds `'East'`.

Try moving the entire `readArena = -> arena` line inside `visit`, just above its first `present`. Indent the line two spaces and run it again. Both lines should now say `West`. You kept the call in exactly the same place. Moving the definition changed which binding the reader could reach.

<span id="reading-laboratory-variables-and-assignment"></span><span id="syntax-2"></span><span id="examples-2"></span>

### Who gets the update?

Suppose the announcer has a reset button. Both versions below run the reset after you’ve set the count to four. Cover the last two lines and decide whether each button can clear the count you see on screen.

```mamba
east = 4
resetEast = -> east = 0

resetWest = -> west = 0
west = 4

present resetEast(), east
present resetWest(), west
```

![](trace:resetOrder)

You get `0 0` and `0 4`. Each function returns the value of its last expression. The assignment gives back zero either way, so checking the return value alone would let a broken reset pass. The second number on each line tells you which count changed.

For a plain assignment like `east = 0`, **source order matters**. When the compiler reaches the body of `resetEast`, it already knows about the outer `east`. That assignment updates the outer binding. When it reaches `west = 0`, it needs a new local inside `resetWest`. The later `west = 4` creates a separate variable in the file. Calling the function later leaves that decision intact.

Move `west = 4` above `resetWest`. Run the program again and check the second number. For shared state, put the starting value above the functions that change it. For private state, create the variable inside the function and give it a name you haven’t used outside. Check the [reserved words](/docs/reference/reserved-words/) if the compiler objects to your choice.

### Hoisting, as compiled

Put the West lines back in their original order. Open the JavaScript tab for the reset example or run `npx mamba --strict -p scratch.mamba`. The tab shows the file’s declarations at the top level. The command wraps those declarations in a function. Look for `var west` **inside** the function assigned to `resetWest`. Find `west` again in the list of names above the two reset functions. Count the declarations of `east`. You’ve just checked your drawing against the code that runs.

These declarations sit at the top of their functions. That’s **hoisting**. A declared variable starts with the value `missing` until its assignment runs. Here’s how you can tell a function that’s waiting to be assigned from one that’s ready to call.

```mamba
present speak is missing
attempt
  speak()
onFail error
  present error.constructor.name

speak = -> 'Ready!'
present speak()
```

Expect `true`, `TypeError` and `Ready!`. The first line can already read `speak`. The call inside `attempt` tries to use the value it finds. A missing value can’t answer a call. Keep the first line and move the assignment just above `attempt`. Which message disappears? The call now succeeds quietly because we only print the result of the last call.

### Give each announcer a count

<span id="where-it-breaks-2"></span>

Draw two columns in your notes. Label them East and West, start each at zero and predict the four numbers printed below. Each time you expect a number to change, mark the line that changes it.

```mamba
makeCounter = ->
  count = 0
  -> count += 1

east = makeCounter()
west = makeCounter()
present east(), east(), west(), east()
```

Read the two arrows on separate passes. Calling `makeCounter()` runs the first body. It starts a count and hands back a function as its final expression. That’s why we call `makeCounter` a **factory**. Calling the function you received runs the second body. It adds one and hands back the updated count. You can call `east()` all day without running `count = 0` a second time.

| Call | East afterwards | West afterwards | Answer |
|---|---|---|---|
| `east()` | 1 | 0 | 1 |
| `east()` | 2 | 0 | 2 |
| `west()` | 2 | 1 | 1 |
| `east()` | 3 | 1 | 3 |

For one run, change `west = makeCounter()` to `west = east`. How many times did the factory run now? The third call should give you three. That’s a useful way to check whether two controls are really independent. Two different names can refer to the very same function.

### Closures in loops

Now give each replay its own box. A named factory lets us point to the exact call that supplies the number. This version returns just the round so we can test the buttons without worrying about the wording.

<span id="readable-alternative"></span>

```mamba
makeAction = (round :: Number) ->
  -> round

actions = []
forEvery round in [1, 2, 3]
  actions.push makeAction round

present actions[0](), actions[2](), actions[0]()
```

The first pass calls `makeAction 1`. Its parameter holds one and the function it returns keeps access to that parameter. The next pass calls `makeAction 2` with a fresh parameter. When you see `actions[0]()`, read it in two steps. Fetch the first stored function, then call it. Pressing the first button twice with the third in between gives `1 3 1`.

<span id="reading-laboratory-do"></span><span id="syntax-3"></span><span id="examples-3"></span>

### Put the call beside the button

You can make that same call right in the loop. `do (round) ->` says to run this function immediately, passing the current value of `round` into its parameter. Look for the other arrow. Which body will wait until the menu gets used?

```mamba
actions = []
forEvery round in [1, 2, 3]
  do (round) ->
    actions.push -> round

round = 8
present _.map actions, (press) -> press()
present round
```

You get `[ 1, 2, 3 ]` and `8`. Draw the three lines from your actions again. Each ends at a different parameter. The outer loop can do whatever it likes with its own `round` now.

Remove just `(round)`, leaving `do ->` and the indentation in place. You still call a function on every pass. What’s missing inside those calls? Without a parameter or a local `round`, each stored function looks all the way out to the loop variable. All three answers become eight. Restore the parameter and try changing the list to `[]`. With no buttons to press, `_.map` gives you an empty list.

<span id="where-it-breaks-3"></span>

![](trace:replayBoxes)

### Let a label change

The judges rename the last round from “Playoff” to “Final” after you’ve built the menu. The printed ticket needs the original name. The announcer should use the new one. Where would you read the field for each job?

```mamba
options = {label: 'Playoff'}
ticket = do (label = options.label) ->
  -> label
announce = do (options) ->
  -> options.label

options.label = 'Final'
present ticket(), announce()
options = {label: 'Encore'}
present ticket(), announce()
```

Both lines say `Playoff Final`. The ticket receives a string when you build the menu. The announcer receives a reference to the original record and reads its field at call time. Changing a field edits that record. Assigning a whole new record to the outer `options` changes which record the outer name reaches. The parameter still points at the first one.

Change the whole definition of `announce` to `announce = -> options.label`. This version reads the outer variable on every call. Predict which of the two lines will include `Encore`, then check. This small choice decides what happens to existing buttons when a game loads new settings.

### Checkpoint: closure-lab

Press Run after you’ve predicted the two lists of round numbers, the four counts and the final label. Read the checks in order. The first deliberately keeps the bug around so you can compare the two menus under identical conditions. Each `panic` stops the program if a prediction fails. The final `ok` means all checks passed.

```mamba run=closure-lab
shared = []
captured = []
forEvery round in [1, 2, 3]
  shared.push -> round
  do (round) ->
    captured.push -> round

pressAll = (buttons) ->
  answers = _.map buttons, (press) -> press()
  answers.join ','

before = pressAll shared
after = pressAll captured
panic 'shared menu changed' unless before is '3,3,3'
panic 'round capture failed' unless after is '1,2,3'
panic 'first button changed' if captured[0]() isnt 1
panic 'empty menu' unless pressAll([]) is ''

makeCounter = ->
  count = 0
  -> count += 1

east = makeCounter()
west = makeCounter()
counts = [east(), east(), west(), east()].join ','
panic 'counts crossed' unless counts is '1,2,1,3'

options = {label: 'Playoff'}
readLabel = do (options) ->
  -> options.label
options.label = 'Final'
options = {label: 'Encore'}
label = readLabel()
panic 'wrong record' unless label is 'Final'

present "Shared | #{before}"
present "Captured | #{after}"
present "Counts | #{counts}"
present "Label | #{label}"
present 'ok: closure-lab'
```

![](checkpoint:closure-lab)

Save a copy in `scratch.mamba`. Change just `west = makeCounter()` to `west = east` and run it. The message `counts crossed` should take you directly to the failed prediction. Repair it, then remove the parameter from the menu’s `do`. If both menus now agree, which check should stop the run first?

## Where it breaks

<span id="where-it-breaks-4"></span>

**The last round is locked, yet every button opens it.** Try `forEvery round in [1, 2, 3, 4] when round isnt 4` in the checkpoint. The loop assigns four to `round` before it tests the condition. It skips building a fourth button, but all three shared callbacks now read four. Update only the expected broken result to `'4,4,4'`. The repaired menu should still give `'1,2,3'`.

**A temporary inside a branch keeps changing.** Adding `saved = round` inside the loop and storing `-> saved` gives you another shared variable. An `if` or a loop body alone supplies no fresh function scope. Put your finger on the call that creates the parameter. If you can’t find one, try `makeAction round`.

**Your test changed the score.** A call to `east()` used for debugging advances the counter just like a real announcement. Store the answer once, then print and check that answer. In your next version, give yourself a way to read the count without changing it.

## Your turn

Build `closure-lab.mamba` from a blank file. Make a factory that returns an object with `increment`, `current` and `reset` methods. All three need the same local count. Sketch the object first and draw a line from each method to the binding it uses. Create two counters, East and West.

Increment East twice and West once. Ask East for its current count twice. Both reads should give two. Reset East, then check for zero in East and one in West. Write a `panic` check for each result and run `npx mamba --strict closure-lab.mamba`. What would happen if you moved the starting count above the factory? Try it, identify the first failing check and undo the move.

Add two menus for rounds `[2, 5, 9]`. Keep the shared version and repair the second with a named factory or `do`. Press the buttons in reverse order. Check for `9,9,9` and `9,5,2`. The gaps in the round numbers will catch a solution that simply counts clicks or adds one to an index. Finally, change a label after building the menu. Show what the ticket and the announcer each say and explain when each read happens.

## The quest

### Run both sides of the arena

The arena has two booths. Each booth gets a prefix and a private announcement count. Build `makeAnnouncer` so `announce` takes a message, adds one to the count and returns text like `East | Round 2`. Its other method, `status`, returns the count. Nobody using the booth should need a `count` property. If you want to pull out the two methods with [destructuring](/docs/basics/destructuring/), check that they still work when called on their own.

Build a replay menu for East from rounds one through three. Let the loop finish before anyone presses a button. The act of building the menu should leave both counts at zero. Run this rehearsal with two actual announcers, checking the returned line and both counts after each step.

| Action | Expected announcement | East | West |
|---|---|---|---|
| Press the second button | `East \| Round 2` | 1 | 0 |
| Call West directly with `Welcome` | `West \| Welcome` | 1 | 1 |
| Press the first button | `East \| Round 1` | 2 | 1 |
| Press the second button again | `East \| Round 2` | 3 | 1 |

Then let the booth take a settings record with a `prefix` field. Rename East to Sunrise after building the buttons. Decide whether existing buttons should say East or Sunrise. Write down your choice before changing the code. Add one check that would fail if you read the prefix at the other time. Can you keep the count at three through the rename and take it to four with the next press? If you allow a blank prefix, check which [fallback](/docs/basics/comparisons/) will preserve it.

Apply your repair to one real menu handler in your game. If your game runs in a browser, compile the updated source and reload the page that uses the generated script. Press the middle button twice and then the first. Keep a scope drawing, a timeline like the rehearsal table and your passing checks. Point to the shared count and the individual round on the drawing as you explain the second press.

### When sharing is exactly what you want

In [Kofu’s bookshop](https://kofu.codecomeup.com/docs/events/), the header promises you two books. You reach checkout and there’s only one. Where would you look first?

Run the guide’s terminal example. The two bags start empty. Adding two books to East leaves West empty. That’s the independence we wanted for the arena announcers. Now build the shop page and click **Add a book** twice. Count how many times the page creates a bag, then count how many places display its contents.

![](checkpoint:bag)

Try the guide’s second bag experiment. One click should be enough to make the displays disagree. Fix the checkout by giving it the original store. Which function could you pass around on its own and still have it find that store?

## Side quests

- In [Scope and closures](/docs/hard-parts/scope-and-closures/), find the two guilds. Give the Owls seven gold. Which methods can see the change?
- In [Variables and assignment](/docs/basics/variables-and-assignment/), compare the two reset experiments. Move one line and predict which score survives.
- In [do](/docs/fancy/do/), try supplying an explicit label when an outer label already exists. Which one reaches the button? Then try a [comprehension](/docs/fancy/comprehensions/) that collects one `makeAction round` for each unlocked round.

## Before next session

Commit `closure-lab.mamba`, your rehearsal results and your drawing to your learning repository. Keep the broken and repaired outputs together. In one minute, show a teammate why a repeated button press can remember the same round and still increase the count.

Next time you’ll pull a method off an object and hand it to someone else to call. You already know how to find the variables it remembers. Will it still know which object to speak for?
