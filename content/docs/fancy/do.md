---
title: do
section: docs
tier: fancy
description: Run a function the moment you write it with do, to capture a loop variable, to keep helper names private, or to give a block a value; and learn what do does to the names it is given.
sessions: [3.2, 3.13, 3.8]
go-deeper: ["YDKJS: Scope & Closures ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch3.md", "MDN: IIFE — https://developer.mozilla.org/en-US/docs/Glossary/IIFE", "Book: 03 Functions", "Reference: do → call immediately"]
---
# do

`do` calls a function immediately: `do -> present 'now'` defines a function and runs it in the same
breath. Nobody needs the function afterwards, so it has no name. The point of running a function right
away is what a function always gives you: its own variables. New local names stay inside the function. Assignments to existing outer names can change them. Parameters get fresh bindings, but an object passed in still refers to the same object. Those two
properties make `do` the tool for three jobs: capturing a loop variable for a callback, keeping helper
names out of the surrounding code, and turning a block of statements into one value.

> **If you already know JavaScript:** `do (x) -> body` is an immediately invoked function expression,
> `(function (x) { body }(x))`. In modern JavaScript the loop-capture job is done by `let`; MambaScript
> declares every variable with `var`, so `do` is how you get a fresh binding per iteration.

## Syntax

| Form | Meaning |
|---|---|
| `do -> body` | define and call at once; the value is what the body returns |
| `do (a, b) -> body` | the parameters are *filled with the outer variables of the same name* |
| `do (x = 5) -> body` | a default gives the parameter a value instead |
| `do someFunction` | call a function that already exists, with no arguments |
| `result = do -> …` | the whole block becomes one value |

`do` needs a function after it. `do` on its own line followed by an indented block is an error (the
line ended before the statement was complete).

## Readable alternative

For a block that computes one value, a named function called on the next line. For loop capture,
`forEvery` with the work done inside the body instead of a callback, when the shape allows it.

```mamba
# fancy: do: the block runs at once and its variables stay inside it (https://mambascript.org/docs/fancy/do)
greeting = do ->
  name = 'Ada'
  "hello #{name}"
present greeting

# the plain form says the same thing
makeGreeting = ->
  name = 'Ada'
  "hello #{name}"
greeting = makeGreeting()
present greeting
```
It prints `hello Ada` twice. The agent skill writes the comment above whenever it uses `do`, because the
form is short and the reason for it (a private scope) is not visible on the line.

## Examples

```mamba
buttons = []
forEvery label in ['save', 'cancel', 'help']
  buttons.push -> "you pressed #{label}"
present (b() forEvery b in buttons)

buttons = []
forEvery label in ['save', 'cancel', 'help']
  do (label) ->
    buttons.push -> "you pressed #{label}"
present (b() forEvery b in buttons)
```
It prints `[ 'you pressed help', 'you pressed help', 'you pressed help' ]` and then `[ 'you pressed
save', 'you pressed cancel', 'you pressed help' ]`. Without `do`, all three callbacks share one `label`
variable, which holds its last value by the time anything presses a button. `do (label)` hands each
callback its own copy.

```mamba
counter = do ->
  count = 0
  bump: -> count += 1
  reset: -> count = 0
  peek: -> count
counter.bump()
counter.bump()
present counter.peek()
present typeof count
present counter.count
```
It prints `2`, `undefined` and `undefined`. This is the module pattern: `count` lives only inside the
`do`, the three methods close over it, and nothing outside can read or change it except through them.

```mamba
double = (n) -> n * 2
present do (n = 21) -> double n
sayHi = -> 'hi'
present do sayHi
```
It prints `42` and `hi`. A default value gives a parameter something to hold when there is no outer
variable to copy, and `do` before an existing function name calls it.

```mamba
config = do ->
  base = {theme: 'light', size: 12}
  override = {theme: 'dark'}
  {base..., override...}
present config
status = do ->
  attempt
    JSON.parse '{bad json'
  onFail e
    'could not parse the saved settings'
present status
```
It prints `{ theme: 'dark', size: 12 }` and `could not parse the saved settings`. Both blocks compute
one value from several steps, and the helper names `base` and `override` never reach the rest of the
program.

## Where it breaks

**A parameter shadows the outer variable; assigning to it changes nothing outside.** `do (x) -> x = 3`
sets the copy. A `do` with *no* parameter list writes straight through to the outer `x`. Choose on
purpose: list the names you want to freeze, leave out the ones you want to change.

```mamba
x = 1
do -> x = 2
present x
do (x) -> x = 3
present x
```
It prints `2` and then `2` again.

**The parameter is filled with the outer variable of the same name, and that name must exist.** `do
(label) ->` means "call with the current `label`". If `label` was never declared, evaluating the argument raises a `ReferenceError`. A declared variable without a value supplies `missing`. A default (`do (label = 'none') ->`) makes the fallback explicit.

**`do` without `->` is not a block.** An inline body needs a function literal; `do` followed by an indented
block alone is a syntax error. Write `do ->` and indent the body under it.

**Capture is only needed when the callback runs later.** Inside the loop body itself, `label` already
has the right value; `do` earns its place only when something (a timer, an event handler, a list of
functions) will read the variable after the loop has moved on.

```mamba
forEvery i in [1, 2]
  do (i) -> setTimeout (-> present i), 10 * i
```
It prints `1` and then `2`, each after its own delay; without `do` both lines would print `2`.

**A `do` block ending in a loop returns the collected list.** As with any function, the last statement
is the value; end with `return` or a result line if the list is not wanted (see
[comprehensions](/docs/fancy/comprehensions/)).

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
- Hard Parts: [Scope and closures](/docs/hard-parts/scope-and-closures/) for how MambaScript declares
  variables and why a loop shares them; Basics: [Functions and defaults](/docs/basics/functions-and-defaults/).
