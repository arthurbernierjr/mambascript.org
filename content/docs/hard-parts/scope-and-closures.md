---
title: Scope and closures
section: docs
tier: hard-parts
description: Where a name lives, how long it lives, and how a function remembers the names around it after everything else has moved on.
sessions: [3.2, 3.3, 3.4, 3.13]
go-deeper: ["YDKJS: Scope & Closures (2nd ed.) ch1–ch8 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/README.md", "MDN: Closures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures", "Book: 03 Functions"]
---
# Scope and closures

The Ravens just earned forty gold. The Owls check their balance. Does their report include any of the Ravens’ gold? Find the assignment in `makeGuild` that decides.

**Scope** tells you which variable a name reaches. Start in the function where the name appears, then look outward through the functions around it. A **closure** lets a function keep using those surrounding variables, even after its creator has finished. Session 3.2 calls that the backpack. Two functions can reach into the same backpack. Two calls to the factory can pack separate ones.

> **If you already know JavaScript** — Local assignments here compile to function-scoped `var` declarations. The compiler chooses the target of a plain `=` as it encounters the code. An inner writer can get its own local if the outer assignment appears later. Put shared state above its writers. Use `do (x) ->` for an immediate call with a fresh parameter.

**Running the examples.** The callback examples use the standard library to collect results. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

| Form | Meaning |
|---|---|
| `name = value` | the first assignment declares a local unless the compiler has already established `name` in this scope or an enclosing one |
| `(param) -> …` | a parameter is a name local to the function, even when an outer name matches |
| `outer = -> inner = -> …` | the inner function can use surrounding names unless it shadows them |
| `do -> …` | run a function immediately, with room for its own locals and access to outer variables |
| `do (x) -> …` | pass the current `x` into a fresh parameter (an object is still shared) |
| `do (x = 'shadow') -> …` | supply the string `'shadow'` to the parameter, even when the outer `x` has a value |
| `globalThis.name` | access a property of the global object explicitly |

## Examples

### One counter per call

Run each example on its own. If you carry a variable from one example into the next, you might accidentally give two functions access to the same count.

```mamba
makeCounter = (start :: Number = 0) ->
  count = start
  -> count += 1

hits = makeCounter()
combos = makeCounter()
present hits(), hits(), combos(), hits()
present typeof count
```
Prints `1 2 1 3` and `undefined`. Only the calls to `hits` advance the first count. `typeof` lets us check for a name outside its scope without crashing the file. Try replacing `count = start` with `count = 0`, then move that line above the factory. All four calls now advance the same counter. You’ll see `1 2 3 4` and `number`.

### Where was the function written?

```mamba
setting = 'outer'
read = -> setting
callFromElsewhere = (setting :: String) :: String -> read()
present callFromElsewhere 'inner'
```
Prints `outer`. Start inside `read` and follow the definition outward. The first `setting` you reach belongs to the file. Calling `read` inside a function with a different `setting` leaves that route unchanged.

```mamba
# The parameter protects the outer amount. The earlier total is shared.
amount = 10
double = (amount :: Number) :: Number ->
  amount *= 2
present double 4
present amount

total = 1
bump = -> total += 10
bump()
present total
```
Prints `8`, `10` and then `11`. The parameter `amount` hides the outer variable, so doubling four leaves ten untouched. The update in `bump` finds the existing `total` and changes it.

### Give several methods access to the same private state

```mamba
makeGuild = (name :: String) ->
  members :: String[] = []
  gold = 0
  join: (hero :: String) -> members.push hero
  earn: (amount :: Number) -> gold += amount
  report: -> "#{name}: #{members.length} members, #{gold} gold"

ravens = makeGuild 'Ravens'
owls = makeGuild 'Owls'
ravens.join 'Sera'
ravens.join 'Bran'
ravens.earn 40
present ravens.report()
present owls.report()
present ravens.members, ravens.gold
```
Prints `Ravens: 2 members, 40 gold`, `Owls: 0 members, 0 gold` and `undefined undefined`. Each call runs `gold = 0` in a fresh scope. The returned methods share that guild's variables. Only the methods appear as properties. This is the same arrangement as the mana pool in 3.2, where `cast` and `rest` update the value that `getStatus` reads.

### Make just one registry with `do`

```mamba
Registry = do ->
  entries = make Map
  register: (key :: String, value :: Number) ->
    entries.set key, value
    value
  lookup: (key :: String) -> entries.get key
  count: -> entries.size

Registry.register 'sword', 12
Registry.register 'shield', 8
present Registry.lookup 'shield'
present Registry.count()
present typeof entries
```
Prints `8`, `2` and `undefined`. `do ->` runs the function once and returns an object. Each method still has access to `entries`. Call `Registry.register 'shield', 10` before the last lookup. Why does the price change while the count stays at two?

## How scope is decided

Ask two questions. **Which variable did the compiler choose?** Then **what value does it hold when this line runs?** Use `mamba --strict -p file.mamba` to see the declarations.

For a plain assignment with `=`, source order matters. Compare these two helpers, both called after the outer assignments run.

```mamba
gold = 1
setGold = -> gold = 9

setGems = -> gems = 9
gems = 1

present setGold(), gold
present setGems(), gems
```
Prints `9 9` and `9 1`. The compiler already knows about `gold` when it reaches `setGold`. In `setGems` it creates a local `var gems`. The later outer assignment can't change that decision. Move `gems = 1` above `setGems` and both lines print `9 9`.

For a read, the nearest visible declaration wins. A function can read a variable assigned later in its enclosing scope. The value depends on when the reader runs.

```mamba
read = -> message
message = 'before'
present read()
message = 'after'
present read()
```
Prints `before` and `after`. The same reader sees both values.

**An update needs something to update.** Here’s an easy detail to miss if you rewrite a line to make it shorter. Run this as a fresh file.

```mamba
increment = -> points += 1
replace = -> points = points + 1
points = 4
present increment(), points
present replace(), points
```

You get `5 5` and `NaN 5`. The `+=` update uses the enclosing `points`, which holds four by the time you call `increment`. The plain `=` in `replace` declares a local `points` because the outer assignment comes later. Even the read on its right reaches that local. Adding one to `missing` yields `NaN`. Move `points = 4` to the top and the second line becomes `6 6`. This is why we put the starting value first.

## Hoisting, as compiled

A declared local exists from the top of its function. It holds `missing` until the assignment runs.

```mamba
before = settledLater
settledLater = 'now set'
present before
present settledLater
```
Prints `undefined` and then `now set`. The first line copies the value `missing` into `before`. The later assignment changes only `settledLater`.

What happens if you try to call that early value?

```mamba
attempt
  tooEarly()
onFail e
  present e.constructor.name
tooEarly = -> 'ready'
present tooEarly()
```
Prints `TypeError` and then `ready`. Define helpers first, or put the entry point in a function called on the last line of the file.

## Closures in loops

A `forEvery` loop updates a single binding. Save three callbacks and ask each for the number **after** the loop finishes.

```mamba
callbacks = []
forEvery turn in [1, 2, 3]
  callbacks.push -> turn

present _.map callbacks, (read) -> read()
present turn
```

Prints `[ 3, 3, 3 ]` and then `3`. All three callbacks read the same `turn`. Try assigning `turn = 7` just above the first `present`. The answers change together.

When you want each button to keep its number, give each callback a different parameter to read. Compare three ways to supply it.

```mamba
turns = [1, 2, 3]
captured = []
forEvery turn in turns
  do (turn) ->
    captured.push -> turn

mapped = _.map turns, (turn) ->
  -> turn

makeReader = (number :: Number) ->
  -> number
readers = _.map turns, makeReader

press = (read) -> read()
present _.map captured, press
present _.map mapped, press
present _.map readers, press
```

All three lists give `[ 1, 2, 3 ]`. In the first, `do` calls an inline function once per visit. In the second, `_.map` calls the inline factory once per entry. In the third, we gave that factory a name so we can use it again. What matters is which parameter the returned function actually reads. Even inside `_.map` you can accidentally read an outer variable.

Why did the captured callbacks in 3.2 give `[ 0, 1, 2 ]`? Its `while` loop stores each callback **before** incrementing the counter. Here we visit the values `1`, `2`, `3`.

### Keep only the reminders you need

A guild desk stores reminders for members who still owe dues. Use `when` to skip settled bills and a named factory to remember which member to contact.

```mamba
makeReminder = (name :: String) ->
  -> "Dues for #{name}"

members = [
  {name: "Ava", due: 4}
  {name: "Bo", due: 0}
  {name: "Cy", due: 2}
]
reminders = []
forEvery member in members when member.due > 0
  reminders.push makeReminder member.name

members[0].name = "Avery"
present _.map reminders, (remind) -> remind()
```
Prints `[ 'Dues for Ava', 'Dues for Cy' ]`. Each factory call received the name string at the time of the visit. Pass the whole record and read its name inside the returned function if you want a future edit to appear in the message.

## Where it breaks

**An `if` or loop body alone creates no new scope.** A fresh local in the body belongs to the surrounding function. Use `do ->` to keep a new temporary inside a smaller function.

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

**A new function can still change outer state.** Use a parameter to keep the same spelling for a temporary. Compare a plain `do` with one that takes a parameter.

```mamba
value = 'outer'
do -> value = 'changed'
inner = do (value = 'shadow') -> value
present inner
present value
```
Prints `shadow` and then `changed`. The first `do` updated the outer variable. The second supplied its own `value`.

**A comprehension can leave its loop variable behind.** Check the value of `k` after the comprehension. Then try to locate `onlyInside` from outside the function that creates it.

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

**The `onFail` name belongs to the enclosing function.** A later handler using that same name can overwrite it. Give each handler a distinct name when two of them must not overwrite each other.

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

**A shadowed global stays reachable through `globalThis`.** In the usual function wrapper, a file-level `station = 'local'` gives the file its own `station`. Read `globalThis.station` explicitly to reach the property on the global object.

**A variable can give a function a name.** With `helper = -> 1`, try printing `helper.name`. You’ll see `helper`. An anonymous `(-> 1).name` is the empty string. A recursive function can refer to itself through its variable once the assignment has run. For example, `countdown = (n) -> if n is 0 then ['go'] otherwise [n].concat countdown(n - 1)`.

**A closure can keep data alive.** If a report only needs a total, calculate it before building the callback and capture that number. Reading a whole list inside the callback can keep the list reachable for the lifetime of the callback. Setting a closed-over variable to `nothing` drops one reference. Other references can still keep the value alive.

## In the course

- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) introduces the counter and the callback that remembers.
- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) puts helpers inside a function.
- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) compares a module and a blueprint.
- [3.13 Scope and closures](/learn/3-13-scope-and-closures/) tests hoisting, `do` and closures in an arena replay menu.

## Go deeper

- [You Don't Know JS, Scope & Closures, 2nd edition](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/README.md), chapters 1 to 8. You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The explanations and examples here are original.
- [MDN on closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures)
- [Smooth MambaScript, chapter 3](/book/03-functions/)
- [Program structure](/docs/reference/#program-structure) and [`do` → call immediately](/docs/reference/#do--call-immediately)
- [Variables and assignment](/docs/basics/variables-and-assignment/), [Functions and defaults](/docs/basics/functions-and-defaults/), [`do`](/docs/fancy/do/) and [`@`](/docs/hard-parts/this/)
