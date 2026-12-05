---
title: Style guide
section: docs
tier: reference
description: How to write MambaScript that reads well; the rules every example repo and template follows.
---

# Style guide

Readability is the point of the language, so the readable form wins every time two forms compile to
the same JavaScript. These rules are applied in every reference repository (`mamba-cookout`,
`mamba-goat-cafe`, `mamba-sites`), in the `create-mamba-app` templates, and by the MambaScript agent
skill. `mamba lint` is on the roadmap; until then the guide is enforced by review.

## Words over symbols

Write `is`, `isnt`, `and`, `or`, `not`, `has`, `areYouA`, `yes`, `no`, `nothing`, `missing`, `make`.
The two-character symbols (`==`, `!=`, `&&`, `||`, `!`, and `true`, `null`, `new`) compile to the
same strict JavaScript (`===` and `!==` themselves are errors with a hint); the words are what let
someone who learned the basics read the program out loud.

```mamba
# yes
if user exists and user.role is 'admin'
  grantAccess user

# no
if user? && user.role == 'admin'
  grantAccess user
```

## One idea per line

A `forEvery` with a body beats a comprehension unless the comprehension reads as one sentence.

```mamba
# reads as a sentence: keep it
names = (user.name for user in users when user.active)

# does not: spell it out
totals = {}
forEvery order in orders
  totals[order.customer] ?= 0
  totals[order.customer] += order.total
```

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
city = address?.city

# no
tick() if ready unless paused
city = user?.address?.city?.name
```

## Name every function, annotate public signatures

```mamba
loadMenu = (file :: String) :: Menu ->
  ...
```

Anonymous callbacks are fine where they are short and local (`.map((item) -> item.price)`).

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
tool (stacked postfix forms, soak chains, nested or stepped comprehensions, slices as splices,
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
  JavaScript. `npm test` runs jest through `mambascript/jest`.
- Types on the public surface (models, controllers, utilities), `Any` inside.
- Two-space indentation; no tabs mixed with spaces; a blank line between top-level definitions.
