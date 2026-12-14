---
title: Style guide
section: docs
tier: reference
description: How to write MambaScript that reads well; the rules every example repo and template follows.
---

# Style guide

Readability is the point of the language, so the readable form wins every time two forms compile to
the same JavaScript. Use this guide when reviewing a new project, a starter template or code produced by an assistant.

## Words over symbols

Write `is`, `isnt`, `and`, `or`, `not`, `has`, `areYouA`, `yes`, `no`, `nothing`, `missing`, `make`.
Use `isnt` for strict inequality. You may also see `aint`, an equivalent alias. Both read as “is not”.
The familiar spellings `==` and `!=` also compare strictly. The parser rejects `===` and `!==` with a hint.

```mamba
# yes
if user exists and user.role is 'admin'
  grantAccess user

# no
if user? && user.role == 'admin'
  grantAccess user
```

## One idea per line

Use a filtered `forEvery` with a named function when the action reads naturally in one line. A short conditional works well for a choice between two values. Use the `_` standard library for common operations on collections.

```mamba
foods :: String[] = ['lettuce', 'steak', 'burger']
printFood = (food :: String) -> present food
printFood food forEvery food in foods when food isnt 'lettuce'

stockLabel = (count :: Int) :: String -> if count > 0 then 'available' otherwise 'sold out'
present stockLabel foods.length
present _.first foods
```

```mamba
# reads as a sentence: keep it
names = (user.name forEvery user in users when user.active)

# does not: spell it out
totals = {}
forEvery order in orders
  totals[order.customer] ?= 0
  totals[order.customer] += order.total
```

## Space-separated calls and implicit results

Use `present firstItem, secondItem, thirdItem` for output and `complain message` for a warning.
Calls with arguments normally use a space: `names = getSpellNames spells`. Keep parentheses when
they make a nested call or method chain unambiguous, and keep `()` to invoke a function with no
arguments. Function parameter lists still use parentheses: `(condition, message) ->`.

A function returns its final expression. Do not add `return` to that expression just because the
generated JavaScript has one. Keep explicit early returns when they stop the rest of a function.
Use `->` for ordinary callbacks; choose `=>` when the callback needs the surrounding `@`.

```mamba
check = (condition, message) ->
  panic make Error "FAIL: #{message}" unless condition
  present 'PASS:', message

countKey = (counts, key) ->
  counts[key] = (counts[key] or 0) + 1
  counts
```

The counter finishes with `counts` so the next reducer step receives the accumulator object.
Finishing with the assignment instead would return the assigned number. Write multiline records
with indented properties; reserve braces for destructuring, empty objects, short inline records,
spreads, computed keys and call arguments where they clarify the boundary.

## Braces around an object you pass to a call

A brace-less trailing object followed by a postfix `if` binds the `if` to the last value, not to the
call. Braces make the intent plain.

```mamba
save {name: name, age: age}         # yes
save name: name, age: age           # fine until someone adds `if valid` at the end
```

## No stacked postfix conditions, at most one soak per expression

```mamba
# yes
if ready and not paused
  tick()

address = user?.address
place = address?.city
city = place?.name

# no
tick() if ready unless paused
city = user?.address?.city?.name
```

## Name every function, annotate public signatures

```mamba
formatTotal = (amount :: Number) :: String ->
  "$#{amount.toFixed 2}"
```

Anonymous callbacks are fine where they are short and local (`items.map (item) -> item.price`).

## Prefer the sentence form of control flow

- `attempt` / `onFail` / `regardless` over `.catch` chains.
- `waitForIt` over `.then`; `waitForAll` over `Promise.all`.
- `blueprint` with `@` over prototype patching (`::` is for the rare case the docs call out).
- `consider` over an `if`/`else if` ladder when every branch tests the same value.
- `unless` only for a single negative condition; `if not (a and b)` reads better than `unless a and b`.

## Explicit return at the end of a generator or a loop-ending function

A function whose last statement is a loop returns the collected list (everything is an expression).
When the list is not wanted, say so.

```mamba
lines = (stream) ->
  forEvery waitForIt chunk from stream
    yield chunk.toString().trim()
  return
```

## Fancy forms get a comment

The Fancy Stuff tier exists because the forms are powerful and harder to read. When one is the right
tool (stacked postfix forms, soak chains, nested or stepped comprehensions, slices with negative bounds,
chained comparisons with mixed operators, `do`, `yield` as an expression, tagged templates, computed
keys, labeled loops, embedded JavaScript, heregex interpolation, macros, executable blueprint bodies,
`::` patching, `consider` without a subject), put a comment above it with the docs link, so the next
reader learns it instead of guessing:

```mamba
# fancy: labeled loops: bail rows leaves both loops at once (https://mambascript.org/docs/fancy/labeled-loops)
rows: forEvery row, r in grid
  forEvery cell, c in row
    bail rows if cell is target
```

## Files and projects

- One `blueprint` or one concern per file; `share` at the bottom, `grab` at the top.
- `check.js` in every project: every `.mamba` compiles strictly under both parsers with identical
  JavaScript. `npm test` runs Jest through `mambascript/jest`.
- Types on the public surface (models, controllers, utilities), `Any` inside.
- Two-space indentation; no tabs mixed with spaces; a blank line between top-level definitions.
