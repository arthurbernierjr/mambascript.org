---
title: Ranges
section: docs
tier: basics
description: Counting from one number to another with two dots or three, stepping by any amount, and counting down.
sessions: [3.9]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "MDN: for — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for", "Book: 02 Basic MambaScript"]
---
# Ranges

A range is a run of numbers written as its two ends: `[1..5]` is 1, 2, 3, 4, 5 and `[1...5]` is 1, 2, 3, 4. Two dots include the last number; three dots stop just before it, which is the shape you want for positions in a list of length `n` (`[0...n]`). A range in a `forEvery` is a counted loop; a range on its own is a list. `by` sets the step, and a range whose first end is larger counts down.

> **If you already know JavaScript:** `forEvery i in [0...n]` compiles to a plain counted `for` loop with no array; a range in value position becomes an array literal when small and a loop when large or variable; `by` is the increment; the direction is decided from the bounds (at run time when they are variables).

## Syntax

| Form | Values |
|---|---|
| `[a..b]` | `a` through `b`, including `b` |
| `[a...b]` | `a` up to but not including `b` |
| `[b..a]` (first end larger) | counts down |
| `forEvery i in [a..b] by step` | step size; a negative step counts down |
| `forEvery i in [a..b] by 1` | pins the count upwards: zero rounds when `b < a` |
| `[a..b].length` | a range is a list, so lists' methods apply |
| `list[a..b]`, `list[a...b]` | a slice: the same dots pick a stretch of a list ([Arrays and slicing](/docs/basics/arrays-and-slicing/)) |

`by` belongs to a loop or a comprehension header; `[0..10] by 2` on its own is not a value. The ends may be any expressions, including variables.

## Examples

```mamba
present [1..5]
present [1...5]
present [5..1]
present [1...1]
```
Prints `[ 1, 2, 3, 4, 5 ]`, `[ 1, 2, 3, 4 ]`, `[ 5, 4, 3, 2, 1 ]`, `[]`. Two dots include the end, three exclude it, a larger first end counts down, and an exclusive range with equal ends is empty. An inclusive range such as `[1..1]` contains one value.

```mamba
forEvery round in [1..3]
  present "round #{round}"
```
Prints `round 1`, `round 2`, `round 3`.

```mamba
menu = ["tea", "cake", "soup"]
forEvery i in [0...menu.length]
  present i, menu[i]
```
Prints `0 tea`, `1 cake`, `2 soup`. Three dots and `.length` give exactly the valid positions; `forEvery item, i in menu` does the same with less to get wrong.

```mamba
present (n forEvery n in [0..10] by 5)
present (n forEvery n in [10..0] by -5)
present (n forEvery n in [1..10] by 3)
```
Prints `[ 0, 5, 10 ]`, `[ 10, 5, 0 ]`, `[ 1, 4, 7, 10 ]`. Choose a finite, nonzero step, and a negative step walks down.

```mamba
levels = 5
xpNeeded = (level) -> level * level * 100

present "level  xp"
forEvery level in [1..levels]
  present "#{String(level).padStart 5}  #{xpNeeded level}"

countdown = (seconds) ->
  forEvery s in [seconds..1]
    present "#{s}..."
  present "go!"
  return

countdown 3
present (xpNeeded level forEvery level in [1..levels]).reduce ((a, b) -> a + b), 0
```
Prints a two-column table of levels 1 to 5 with the xp for each (`100`, `400`, `900`, `1600`, `2500`), then `3...`, `2...`, `1...`, `go!`, then `5500`. A variable upper end, a countdown, and a collected range summed.

## Where it breaks

**A range with variable ends picks its direction when the program runs.** `[1...n]` with `n = 0` is not empty: the ends say "count down from 1 to 0, excluding 0", so it visits 1 once. When the count must only go up, write `by 1`:

```mamba
n = 0
present (i forEvery i in [1...n])
present (i forEvery i in [1...n] by 1)
present (i forEvery i in [0...n])
```
Prints `[ 1 ]`, `[]`, `[]`. The third line is safe because `0...0` is empty either way; it is `[1...n]` and `[2..n]` with a small `n` that catch people. `by 1` costs nothing.

**A step with the wrong sign gives nothing, never an endless loop.** `[1..5] by -1` runs zero times:

```mamba
present (n forEvery n in [1..5] by -1)
present (n forEvery n in [5..1] by -1)
```
Prints `[]` then `[ 5, 4, 3, 2, 1 ]`. When counting down, make the first end the larger one and the step negative.

**Three dots versus two is an off-by-one waiting to happen.** `[0..menu.length]` visits one position past the end, where the value is `missing`:

```mamba
menu = ["tea", "cake"]
present (menu[i] forEvery i in [0..menu.length])
present (menu[i] forEvery i in [0...menu.length])
```
Prints `[ 'tea', 'cake', undefined ]` then `[ 'tea', 'cake' ]`. Positions want three dots.

**`by` is not an operator.** `evens = [0..10] by 2` is an error (MS1124: `by` cannot be used here). Put the range in a loop or a comprehension:

```mamba
evens = (n forEvery n in [0..10] by 2)
present evens
```
Prints `[ 0, 2, 4, 6, 8, 10 ]`.

**A large range in value position builds a real list.** `[1..1_000_000]` as a value allocates a million numbers; in a `forEvery` header it is just a counter. Loop over the range rather than storing it when you only need to count.

**Ranges count whole steps from the first end.** `[0..1] by 0.3` is 0, 0.3, 0.6, 0.9 (and floating point can make the last step land a hair short or long). For decimal steps, count whole numbers and divide inside the body.

## In the course

- 3.9 Comprehensions, ranges and slices: `(x forEvery x in xs when …)`, `[1..n]`, `by`, `list[1..3]` (/learn/3-9-comprehensions-ranges-and-slices/)

## Go deeper

- You Don't Know JS: Get Started, chapter 2 "Surveying JS" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: for — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- Fancy Stuff: Slices (/docs/fancy/slices/); Comprehensions (/docs/fancy/comprehensions/)
- Reference: `by` → step (/docs/reference/#by-step); Strings, ranges and regular expressions (/docs/reference/#strings-ranges-and-regular-expressions)
