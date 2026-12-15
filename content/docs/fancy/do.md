---
title: do
section: docs
tier: fancy
description: Run a function the moment you write it with do, to capture a loop variable, to keep helper names private, or to give a block a value; and learn what do does to the names it is given.
sessions: [3.2, 3.13, 3.8]
go-deeper: ["YDKJS: Scope & Closures ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch3.md", "MDN: IIFE — https://developer.mozilla.org/en-US/docs/Glossary/IIFE", "Book: 03 Functions", "Reference: do → call immediately"]
---
# do

A player opens a menu and presses **Save**. The game says “help”. If you built those buttons in a loop, check which label each button reads when you press it.

`do` calls a function immediately. In `do (label) ->`, the call passes the current label into a fresh parameter. A button created inside that call can keep reading its own parameter long after the loop finishes. The same immediate call can keep temporary names private or turn several steps into one value.

> **If you already know JavaScript** — `do (label) -> body` is an immediately invoked function expression (IIFE). It works like `(function (label) { return body })(label)`. The loop variable in these examples is function-scoped.

## Syntax

| Form | What runs now |
|---|---|
| `do -> body` | Call the new function and return its result |
| `do (a, b) -> body` | Pass the current values of `a` and `b` to fresh parameters |
| `do (x = 5) -> body` | Pass `5` as the argument, even if an outer `x` has a value |
| `do someFunction` | Call an existing function with no arguments |
| `result = do -> …` | Store the value the function returns |

## Readable alternative

Meet the named version first. The first arrow starts a factory. Each call gives it a new `label`. The second arrow creates the action that waits for a button press.

```mamba
makeButton = (label :: String) ->
  -> "you pressed #{label}"

labels = ['save', 'cancel', 'help']
buttons = _.map labels, makeButton
present buttons[0]()
present buttons[2]()
```

You get `you pressed save` and `you pressed help`. Keep the name if you need to build the same kind of button in several places. If the work belongs to one loop, you can put the call next to the action.

## Examples

### Call one function now and another later

```mamba
shared = []
buttons = []
forEvery label in ['save', 'cancel', 'help']
  shared.push -> "you pressed #{label}"
  do (label) ->
    buttons.push -> "you pressed #{label}"

press = (button) -> button()
present _.map shared, press
present _.map buttons, press
```

All three actions in `shared` say `you pressed help`. Each reads the same loop variable. The second list says `you pressed save`, `you pressed cancel` and `you pressed help` in that order. Each action in `buttons` reads the parameter of a different call.

Try `do ->` in place of `do (label) ->`. Both lists now say help every time. A call gives you room for local variables. You still have to supply the one you want the action to remember.

### Give the button an explicit label

```mamba
label = 'save'
press = do (label = 'retry') ->
  -> label

present press()
present label
sayHi = -> 'hi'
present do sayHi
```

You get `retry`, `save` and `hi`. The expression after `=` supplies the argument for this immediate call. If you want a fallback only for an absent label, write `do (label = label orElse 'retry') ->` with an outer `label` already declared. Try it once with `'save'` and once with `nothing`.

### Keep one counter behind several methods

```mamba
counter = do ->
  count = 0
  bump: -> count += 1
  reset: -> count = 0
  peek: -> count

counter.bump()
counter.bump()
present counter.peek()
counter.reset()
present counter.peek()
present typeof count, counter.count
```

The first two lines of output are `2` and `0`. The last reads `undefined undefined`. In this file, `count` belongs to the immediate call. Each returned method can reach it. The object exposes just the three methods. This arrangement is often called the module pattern.

### Compute one value with private helpers

```mamba
config = do ->
  base = {theme: 'light', size: 12}
  override = {theme: 'dark'}
  {base..., override...}

status = do ->
  attempt
    JSON.parse '{bad json'
  onFail error
    'could not parse the saved settings'

present config
present status
```

You get `{ theme: 'dark', size: 12 }` and `could not parse the saved settings`. The first function returns a merged record. The second returns the message from its handler because the saved text is invalid. Try valid JSON and watch what `status` receives.

## Where it breaks

**An outer variable can still change.** An assignment to an earlier outer name can update it. A parameter with the same spelling keeps the assignment local.

```mamba
x = 1
do -> x = 2
present x
do (x) -> x = 3
present x
```

Both lines print `2`. The first call writes the outer `x`. The second receives two and changes its own parameter to three.

**A fresh parameter can point to a shared object.** Decide when you want to read a property.

```mamba
button = {label: 'save'}
current = do (button) ->
  -> button.label
original = do (label = button.label) ->
  -> label

button.label = 'retry'
present current(), original()
button = {label: 'cancel'}
present current(), original()
```

Both lines print `retry save`. The first function reads a field on the original object. The second received the original string. Replacing the outer variable leaves both parameters alone.

**The argument has to exist.** With `do (label) ->`, looking up an undeclared `label` can raise `ReferenceError` before the body runs. A variable declared in this scope but awaiting its first assignment supplies `missing`. Use an explicit argument such as `do (label = 'retry') ->` when no outer label exists.

**An indented body needs an arrow.** Write `do ->` and indent the body below it. A line containing only `do` leaves the expression unfinished.

**Delayed work reads the variable later.** You can use the same technique for timers. In this example both calls are scheduled before either callback runs.

```mamba
forEvery round in [1, 2]
  do (round) ->
    setTimeout (-> present round), 10 * round
```

You’ll see `1` and `2`. Remove the parameter list and both timers read two.

**A final loop collects its results.** As with other functions, if the last expression is a `forEvery` loop, its collected values become the result. End with the value you want to return, or use a bare `return` if you need no result. See [comprehensions](/docs/fancy/comprehensions/).

## In the course

- 3.2 Spell Crafting ([/learn/3-2-spell-crafting/](/learn/3-2-spell-crafting/)): why some spells
  remember, the first closure.
- 3.8 Everything is an expression ([/learn/3-8-everything-is-an-expression/](/learn/3-8-everything-is-an-expression/)):
  a block as a value.
- 3.13 Scope and closures ([/learn/3-13-scope-and-closures/](/learn/3-13-scope-and-closures/)): loop
  closures, `do`, and the module pattern at full depth.

## Go deeper

- You Don't Know JS, Scope & Closures, [chapter 3: Function vs. Block Scope](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch3.md)
  and [chapter 5: Scope Closure](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch5.md).
  You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [IIFE](https://developer.mozilla.org/en-US/docs/Glossary/IIFE) and
  [Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures).
- Smooth MambaScript, chapter 03 Functions ([/book/03-functions/](/book/03-functions/)): scopes and
  closures.
- Reference: [`do` → call immediately](/docs/reference/#do-call-immediately).
- [Scope and closures](/docs/hard-parts/scope-and-closures/) explains why callbacks can share a loop variable.
- [Functions and defaults](/docs/basics/functions-and-defaults/) covers parameters in ordinary calls.
