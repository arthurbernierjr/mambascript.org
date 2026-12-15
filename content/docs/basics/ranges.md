---
title: Ranges
section: docs
tier: basics
description: Counting from one number to another with two dots or three, stepping by any amount, and counting down.
sessions: [3.9, 11.4]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "MDN: for — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for", "Book: 02 Basic MambaScript"]
---
# Ranges

To number five rounds, use `[1..5]`. To visit the five positions in a list, use `[0...5]`. Both produce five numbers. Two dots allow the loop to visit the end, while three dots stop before it. With no explicit step, the range moves one unit at a time toward the end, counting down when the start is larger.

> **If you already know JavaScript**, a range directly in a `forEvery` header compiles to a counted loop without an array for the range. Saving the range itself creates an array. A comprehension over a range also creates an array for its results.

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

Use numbers, variables or arithmetic expressions for the bounds. Write `by` in a loop or comprehension header to set both the size and the direction of the step.

## Examples

```mamba
present [1..5]
present [1...5]
present [5..1]
present [1...1]
```
Prints `[ 1, 2, 3, 4, 5 ]`, `[ 1, 2, 3, 4 ]`, `[ 5, 4, 3, 2, 1 ]`, `[]`. Two dots include the end, three exclude it, a larger first end counts down, and an exclusive range with equal ends is empty. An inclusive range such as `[1..1]` contains one value.

```mamba
printRound = (round :: Int) :: () -> present "round #{round}"
printRound round forEvery round in [1..3]
```
Prints `round 1`, `round 2`, `round 3`.

```mamba
menu = ["tea", "cake", "soup"]
printItem = (i :: Int) :: () -> present i, menu[i]
printItem i forEvery i in [0...menu.length]
```
This prints `0 tea`, `1 cake`, `2 soup`. Three dots and `.length` give exactly the valid positions. If you also need each value, `forEvery item, i in menu` supplies both.

```mamba
present (n forEvery n in [0..10] by 5)
present (n forEvery n in [10..0] by -5)
present (n forEvery n in [1..6] by 2)
```
This prints `[ 0, 5, 10 ]`, `[ 10, 5, 0 ]`, `[ 1, 3, 5 ]`. Choose a finite, nonzero step. The last loop starts at one and adds two each time. It skips six even though the end is inclusive, because the next step lands on seven.

```mamba
levels = 5
xpNeeded = (level :: Int) :: Int -> level * level * 100

present "level  xp"
printLevel = (level :: Int) :: () -> present "#{String(level).padStart 5}  #{xpNeeded level}"
printLevel level forEvery level in [1..levels] by 1

countdown = (seconds :: Int) :: () ->
  printSecond = (second :: Int) :: () -> present "#{second}..."
  printSecond second forEvery second in [seconds..1] by -1
  present "go!"
  return

countdown 3
countdown 0
costs = (xpNeeded level forEvery level in [1..levels] by 1)
add = (total :: Int, cost :: Int) :: Int -> total + cost
present _.reduce costs, add, 0
```
The table shows costs of 100, 400, 900, 1600 and 2500 for levels one through five. The first countdown prints `3...`, `2...`, `1...`, `go!`. The second prints just `go!`. Without the negative step, the second countdown would count upward from zero to one. The sum of the costs is `5500`. Try setting `levels` to zero. Which step keeps the table empty?

### How many bills are on the calendar?

Suppose a new service starts billing you in month four. The plan ends in month twelve. Before running the example, count the dates on your fingers. Is twelve minus four enough?

```mamba
invoices = [4..12]
beforeDecember = [4...12]
present invoices.length, beforeDecember.length
present month forEvery month in invoices when month >= 11
```

You should see `9 8`, then `11` and `12`. The inclusive range counts both ends. The half-open range stops before December. At $12 per invoice, omitting the last one would make the balance look $12 better.

Set both starting values to 12. Which list has one bill and which list is empty? In [War Council](/learn/11-4-war-council/), month numbers begin at one even when you store month one at index zero.

## Where it breaks

**A range with variable ends picks its direction when the program runs.** When `n = 0`, `[1...n]` starts at one and counts down, stopping before zero. It visits one once. Write `by 1` to count upward only.

```mamba
n = 0
present (i forEvery i in [1...n])
present (i forEvery i in [1...n] by 1)
present (i forEvery i in [0...n])
```
This prints `[ 1 ]`, `[]`, `[]`. The third range has equal bounds and excludes its end, so it has no values.

**A negative step starts a countdown.** If the first number is already below the lower limit, the loop makes zero visits.

```mamba
present (n forEvery n in [1..5] by -1)
present (n forEvery n in [5..1] by -1)
```
Prints `[]` then `[ 5, 4, 3, 2, 1 ]`. When counting down, make the first end the larger one and the step negative.

**Stop before the length.** `[0..menu.length]` visits one position past the end, where the value is `missing`.

```mamba
menu = ["tea", "cake"]
present (menu[i] forEvery i in [0..menu.length])
present (menu[i] forEvery i in [0...menu.length])
```
Prints `[ 'tea', 'cake', undefined ]` then `[ 'tea', 'cake' ]`. Positions want three dots.

**Put `by` on a loop.** Both parsers reject `evens = [0..10] by 2`. The fast parser reports MS1124 and PEG reports MS1900. Use a comprehension to save the results.

```mamba
evens = (n forEvery n in [0..10] by 2)
present evens
```
Prints `[ 0, 2, 4, 6, 8, 10 ]`.

**A large range in value position builds a real list.** Saving `[1..1_000_000]` allocates space for a million numbers. When you only need to count, use the range directly in a loop header.

**Fractional steps can accumulate rounding errors.** The last result of `(n forEvery n in [0..1] by 0.3)` prints as `0.8999999999999999`. To print tenths, count whole numbers and divide in the expression. Try `(n / 10 forEvery n in [0..10] by 3)`.

## In the course

- [3.9 Comprehensions, ranges and slices](/learn/3-9-comprehensions-ranges-and-slices/) uses ranges to number rounds and choose starting positions for batches.

## Go deeper

- [You Don't Know JS, Get Started, chapter 2, “Surveying JS”](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md) (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- [MDN on for](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for)
- [Smooth MambaScript, chapter 02, Basic MambaScript](/book/02-basic-mambascript/)
- [Slices](/docs/fancy/slices/) and [Comprehensions](/docs/fancy/comprehensions/)
- [Steps](/docs/reference/#by-step) and [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions)
