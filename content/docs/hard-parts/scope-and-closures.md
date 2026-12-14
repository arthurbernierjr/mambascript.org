---
title: Scope and closures
section: docs
tier: hard-parts
description: Where a name lives, how long it lives, and how a function remembers the names around it after everything else has moved on.
sessions: [3.2, 3.3, 3.4]
go-deeper: ["YDKJS: Scope & Closures (2nd ed.) ch1–ch8 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/README.md", "MDN: Closures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures", "Book: 03 Functions"]
---
# Scope and closures

A *scope* is the region of a program where a name means something. In MambaScript every function is a scope, and a new local name belongs to the whole function. Assigning to a visible outer name updates that variable. A *closure* is what you get when a function is written inside another function and then outlives it: the inner function keeps the names it could see, with their current values, for as long as it exists. Almost every bug that feels like "the variable changed when I was not looking" is a scope question, and almost every elegant trick with a function that remembers something is a closure.

> **If you already know JavaScript:** every MambaScript variable compiles to a `var` hoisted to the top of the nearest function; there is no `let`, `const`, block scope or temporal dead zone, and a first assignment is the declaration. Closures, `this`-free lexical lookup and the loop-closure problem work exactly as in JavaScript; `do (x) ->` is the IIFE that fixes the loop case.

## Syntax

| Form | Meaning |
|---|---|
| `name = value` | the first assignment declares a local unless an enclosing scope already owns `name` |
| `(param) -> …` | a parameter is a name local to the function, even when an outer name matches |
| `outer = -> inner = -> …` | the inner function sees every name of `outer`, and of the file around it |
| `do -> …` | run a function immediately: a scope that leaks nothing |
| `do (x) -> …` | the same, but with `x` copied into the new scope (the per-iteration fix) |
| `do (x = 'shadow') -> …` | shadow an outer `x` on purpose with a fresh value |
| `globalThis.name` | the one object every scope can reach; file-level names are not on it |

## Examples

```mamba
# the simplest closure: a function that remembers a count nobody else can touch
makeCounter = ->
  count = 0
  -> count += 1

next = makeCounter()
next()
next()
present next()
present typeof count
```
Prints `3` and then `undefined`: `count` lives on inside `next`, but no name outside `makeCounter` can reach it.

```mamba
# lexical scope: a function sees the names around where it was WRITTEN, not where it is called
setting = 'outer'
read = -> setting
callFromElsewhere = (setting) -> read()
present callFromElsewhere 'inner'
```
Prints `outer`. `read` was written next to the file-level `setting`, and that is the only `setting` it will ever see.

```mamba
# shadowing happens through parameters, never through assignment
amount = 10
double = (amount) ->
  amount = amount * 2
  amount
present double 4
present amount

total = 1
bump = -> total = total + 10
bump()
present total
```
Prints `8`, `10` and then `11`. The parameter `amount` is a new name, so the outer one is untouched; the assignment inside `bump` finds the existing `total` and writes to it.

```mamba
# the module pattern: a factory returns an API object over hidden state
makeGuild = (name) ->
  members = []
  gold = 0
  join: (hero) -> members.push hero; members.length
  earn: (amount) -> gold += amount
  report: -> "#{name}: #{members.length} members, #{gold} gold"

ravens = makeGuild 'Ravens'
ravens.join 'Sera'
ravens.join 'Bran'
ravens.earn 40
present ravens.report()
present ravens.members
```
Prints `Ravens: 2 members, 40 gold` and then `undefined`: the three methods share one `members` and one `gold`, and neither is a property anyone can read from outside.

```mamba
# a singleton is the same factory run once with do
Registry = do ->
  entries = make Map
  register: (key, value) -> entries.set key, value; value
  lookup: (key) -> entries.get key
  count: -> entries.size

Registry.register 'sword', 12
Registry.register 'shield', 8
present Registry.lookup 'shield'
present Registry.count()
present typeof entries
```
Prints `8`, `2` and `undefined`. `do ->` runs the function on the spot, hands back the object, and takes `entries` with it.

## How scope is decided

Scope is settled when the program is compiled, not when it runs. The compiler walks each function, collects every name that is assigned anywhere inside it (including inside an `if`, a loop or an `attempt`), and declares new locals at the top of that function. Two consequences follow, and both are visible if you compile a file with `mamba -c -p`:

1. **There is one kind of variable.** You never write a declaration keyword. The first assignment to a name that no enclosing function already has is the declaration; every later assignment, in the same function or in a nested one, is a plain write to that same variable.
2. **Lookup walks outward.** When a function reads a name it does not assign itself, the compiler looks in the enclosing function, then the one around that, up to the file. The nearest scope that has the name wins. If no scope has it, the name is left alone and becomes a *free reference*: if the runtime also lacks the name, reading it throws a `ReferenceError`, which is how misspelt names are caught.

Because a nested function reads outer names rather than copying them, a closure always sees the *current* value:

```mamba
message = 'before'
read = -> message
message = 'after'
present read()
```
Prints `after`. The closure holds the variable, not a snapshot of it.

## Hoisting, as compiled

Every variable exists from the top of its function, holding `missing` until its own line runs. There is no gap where reading a declared name throws:

```mamba
before = typeof settledLater
settledLater = 'now set'
present before
present settledLater
```
Prints `undefined` and then `now set`. The name was declared (by the compiler, at the top), it just had no value yet.

Functions are values, so a function is *not* callable before the line that assigns it. Only the variable is hoisted, never the body:

```mamba
attempt
  tooEarly()
onFail e
  present e.constructor.name
tooEarly = -> 'ready'
present tooEarly()
```
Prints `TypeError` and then `ready`. The usual arrangement is to define helpers first, or to put the entry point in a function that is called on the last line of the file, which is the shape every example repository follows.

## Closures in loops

A loop variable is one variable, declared once for the whole function, and it keeps its last value after the loop. A closure created in the loop body therefore shares that single variable with every other closure created there:

```mamba
callbacks = []
forEvery i in [1, 2, 3]
  callbacks.push -> i
present (cb() forEvery cb in callbacks)
present i
```
Prints `[ 3, 3, 3 ]` and then `3`. All three callbacks read the same `i`, and by the time anyone calls them the loop has finished.

There are three fixes, and each is a use of the rule that a *parameter* is a fresh variable per call:

```mamba
# fix one: do (i) copies the current value into a new scope on each pass
callbacks = []
forEvery i in [1, 2, 3]
  callbacks.push do (i) -> -> i
present (cb() forEvery cb in callbacks)

# fix two: a callback parameter is already per call, so map and forEach have no sharing problem
doubled = [1, 2, 3].map (n) -> -> n * 2
present (cb() forEvery cb in doubled)

# fix three: a factory function that takes the value as a parameter
makeReader = (value) -> -> value
readers = (makeReader word forEvery word in ['a', 'b'])
present (r() forEvery r in readers)
```
Prints `[ 1, 2, 3 ]`, `[ 2, 4, 6 ]` and `[ 'a', 'b' ]`.

The same rule applies to anything that runs later: a timer, a promise handler, an event listener. `do (n) -> setTimeout (-> present n), 10` prints each `n` once; without `do` every timer prints the last one.

## Where it breaks

**There is no block scope.** A name assigned inside an `if` body or a loop body belongs to the enclosing function and is readable after the block. If you meant a temporary, wrap the block in `do ->`.

```mamba
if yes
  insideIf = 'visible after the block'
present insideIf

result = do ->
  scratch = [3, 1, 2]
  scratch.sort()
  scratch.join ''
present result
present typeof scratch
```
Prints `visible after the block`, `123` and `undefined`.

**Assignment never shadows.** Writing `name = …` inside a function when an outer `name` exists writes the outer one. This is the opposite of what a declaration keyword would do, and it is the most common surprise for people arriving from other languages. Use a parameter, or `do (name = value) ->`, when you want a fresh variable with the same name.

```mamba
value = 'outer'
inner = do (value = 'shadow') -> value
present inner
present value
```
Prints `shadow` and then `outer`.

**Comprehension and loop variables leak into the function, not out of it.** `squares = (k * k forEvery k in [1, 2, 3])` leaves `k` equal to `3` afterwards, in the same function. Inside a function it does not leak any further: hoisting is per function.

```mamba
squares = (k * k forEvery k in [1, 2, 3])
present squares
present k
define = ->
  onlyInside = 'inner'
  onlyInside
define()
present typeof onlyInside
```
Prints `[ 1, 4, 9 ]`, `3` and `undefined`.

**The `onFail` name is a variable of the enclosing function.** It is readable after the handler and reused by the next `attempt` in the same function. Give each handler a distinct name when two of them must not overwrite each other.

```mamba
attempt
  panic 'first failure'
onFail err
  seen = err.message
present seen
present err.message
```
Prints `first failure` twice.

**Assigning to a new name inside a function never creates a global.** The name is declared in the function. Reading an unresolved name raises a `ReferenceError`, and `typeof unknownName` is the safe way to probe for one.

```mamba
leak = ->
  accidental = 'local after all'
  accidental
present leak()
present globalThis.accidental
present typeof notDeclaredAnywhere
```
Prints `local after all`, `undefined` and `undefined`.

**A shadowed global stays reachable through `globalThis`.** A file-level `station = 'local'` hides a `globalThis.station` for the rest of the file, but the property is still there by its full name.

**Functions take their name from the variable.** There are no function declarations and no named function expressions; `helper = -> 1` gives the function the name `helper` for stack traces, and an anonymous `(-> 1).name` is the empty string. A recursive function refers to itself through its variable, which works because the variable is hoisted: `countdown = (n) -> if n is 0 then ['go'] otherwise [n].concat countdown(n - 1)`.

**A closure keeps its variables alive.** That is the point, and it is also a memory consideration: a closure that only needs a total should close over the total, not over the array it was computed from. Setting a closed-over variable to `nothing` releases what it pointed at.

## In the course

- 3.2 Spell Crafting (Functions, Scope, Closures, and Array Methods): the first closure, the counter, the callback that remembers — /learn/3-2-spell-crafting/
- 3.3 The Proving Grounds (Destructuring, copying, counting, and three problems without a net): the counting `reduce` and the helpers you write inside a function — /learn/3-3-the-proving-grounds/
- 3.4 Objects and Orcs (Object-Oriented Programming): the module pattern against the blueprint, and why `_private` is a convention while a closure is a guarantee — /learn/3-4-objects-and-orcs/
- Unit 3 addition, "Scope and closures" (how MambaScript declares variables, hoisting as compiled, `do`, closures in loops): this page is its reading.

## Go deeper

- You Don't Know JS: Scope & Closures, 2nd edition, chapters 1 to 8 (lexical scope, the scope chain, the global scope, the lifecycle of variables, limiting exposure, using closures, the module pattern) — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/README.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics above follow its chapters; the explanations and code here are original.
- MDN: Closures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures
- Smooth MambaScript, chapter 3, Functions — /book/03-functions/
- Reference: Program structure, and `do` → call immediately — /docs/reference/#program-structure, /docs/reference/#do--call-immediately
- Related pages: /docs/basics/variables-and-assignment/, /docs/basics/functions-and-defaults/, /docs/fancy/do/, /docs/hard-parts/this/
