---
title: Comprehensions
section: docs
tier: fancy
description: Collect one result per matching item, step through a range, or turn a block loop into a list.
sessions: [3.3, 3.8, 3.9]
go-deeper: ["MDN: Array.prototype.map — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map", "Book: 06 Functional Programming", "Reference: Comprehensions"]
---
# Comprehensions

You need the names of players who qualify for a tournament. A **comprehension** combines the eligibility test and the name lookup in one loop. In `(p.name forEvery p in players when p.level >= 10)`, read the first part as the value to keep, the middle as the source and the last as the test.

> **If you already know JavaScript**, think of filtering and mapping a dense array with pure functions. A comprehension tests each item and immediately collects the result for a match. It builds the whole list before returning it.

## Syntax

| Form | What goes in the new list |
|---|---|
| `(value forEvery item in list)` | one result per item, in order |
| `(value forEvery item, index in list)` | results that can use the zero-based position |
| `(value forEvery item in list when test)` | results for matching items only |
| `(value forEvery n in [lo..hi] by step)` | one result at each step |
| `(value forEvery item from iterable)` | results from a string, Map, Set or generator |
| `((cell forEvery cell in row) forEvery row in grid)` | one inner list per row |
| `result = forEvery item in list` with an indented body | the last expression of each completed iteration |

## Readable alternative

Use a block when you need intermediate values or want to see where the list grows. If you also need the qualifying records, keep them with `_.filter` and read the names with `_.pluck`.

```mamba
players = [{name: 'Ada', level: 12}, {name: 'Bo', level: 3}, {name: 'Cy', level: 30}]

# fancy: comprehensions: collect a name for every player whose level is at least 10 (https://mambascript.org/docs/fancy/comprehensions)
veterans :: String[] = (p.name forEvery p in players when p.level >= 10)
present veterans

qualified :: String[] = []
forEvery player in players when player.level >= 10
  qualified.push player.name
present qualified

eligible = _.filter players, (player) -> player.level >= 10
present _.pluck eligible, 'name'
```

All three versions print `[ 'Ada', 'Cy' ]`. Bo fails the test, so there is no empty slot between Ada and Cy. If nobody qualifies, the result is `[]`. In the third version you can still read Ada's level from `eligible[0].level`.

## Examples

### Step through a range

```mamba
squares :: Int[] = (n * n forEvery n in [1..5])
present squares
present (n forEvery n in [0..10] by 2 when n > 4)
present (n forEvery n in [10..0] by -5)
```

This prints `[ 1, 4, 9, 16, 25 ]`, `[ 6, 8, 10 ]` and `[ 10, 5, 0 ]`. Write `by` before `when`. In the middle loop the step supplies 0, 2, 4, 6, 8 and 10, then the test keeps only values above 4.

### Choose between positions and iterable values

```mamba
names :: String[] = ['Ada', 'Bo']
present ("#{i + 1}. #{name}" forEvery name, i in names)
present (ch.toUpperCase() forEvery ch from 'hey')
prices = make Map [['tea', 2], ['cake', 4]]
present ("#{item} costs #{price}" forEvery [item, price] from prices)
```

This prints `[ '1. Ada', '2. Bo' ]`, `[ 'H', 'E', 'Y' ]` and `[ 'tea costs 2', 'cake costs 4' ]`. Use `in` for indexed positions. Use `from` for iterable values, such as the pairs a Map supplies. On a string, `from` visits Unicode code points and `in` visits UTF-16 code units.

### Collect from a record

A key-value loop with `of` needs an indented body. The trailing form `(name forEvery name, level of guild)` fails with MS1121 in the fast parser and MS1900 in PEG. You can assign the block directly.

```mamba
guild = {Ada: 12, Bo: 3, Cy: 30}
qualified = forEvery name, level of guild when level >= 10
  name
present qualified
```

This prints `[ 'Ada', 'Cy' ]`. The expression `name` at the end of the body supplies each result.

### Build receipts and total unpaid orders

```mamba
orders = [
  {customer: 'Ada', total: 120, paid: yes}
  {customer: 'Bo', total: 40, paid: no}
  {customer: 'Cy', total: 300, paid: yes}
]

unpaid :: Number[] = (order.total forEvery order in orders when not order.paid)
add = (sum :: Number, amount :: Number) :: Number -> sum + amount
present _.reduce unpaid, add, 0

receipts = forEvery order in orders when order.paid
  tax = order.total * 0.1
  "#{order.customer}: #{order.total + tax}"
present receipts
```

This prints `40` and `[ 'Ada: 132', 'Cy: 330' ]`. The comprehension builds a list of unpaid amounts. The separate reduction adds them, starting at zero so it also works for an empty list. The receipt loop collects each formatted line after calculating tax.

## Where it breaks

**Group a conditional before collecting it.** Without the inner parentheses, a trailing loop can attach to the `otherwise` branch alone.

```mamba
row = (if c % 2 is 0 then '#' otherwise '.' forEvery c in [0...4])
present row
row = ((if c % 2 is 0 then '#' otherwise '.') forEvery c in [0...4])
present row
```

The first assignment tests `c` before the loop assigns it. The test fails and the loop repeats only the dot, producing `[ '.', '.', '.', '.' ]`. The inner parentheses in the second assignment make the entire conditional the value to collect. It tests each position and produces `[ '#', '.', '#', '.' ]`.

**Nested loops produce nested lists.** The last trailing loop runs first, so put the loop that supplies `row` on the right.

```mamba
grid = [[1, 2], [3, 4]]
tens = ((cell * 10 forEvery cell in row) forEvery row in grid)
present tens
present _.flatten tens
```

This prints `[ [ 10, 20 ], [ 30, 40 ] ]` and `[ 10, 20, 30, 40 ]`. The inner loop builds one list per row. Use `_.flatten` to remove every level of list nesting. If you need to keep deeper groups together, `.flat()` removes just one level by default.

Reversing the loops in `(cell forEvery row in grid forEvery cell in row)` reads `row` too early. If there is no earlier binding, MambaScript 2.0.3 warns with MS2013 and `--strict` rejects it. Reusing a previously declared `row` can hide this mistake.

**A loop at the end of a function returns a list.** Even a loop that only prints contributes one `missing` value per iteration. Finish with a bare `return` to skip returning that list.

```mamba
show = (items :: Int[]) ->
  forEvery item in items
    present item
present show [1, 2]

quiet = (items :: Int[]) ->
  forEvery item in items
    present item
  return
present quiet [1, 2]
```

Both functions print `1` and `2`. The outer calls then print `[ undefined, undefined ]` for `show` and `undefined` for `quiet`.

**A range can count down automatically.** When `n = 0`, `(i forEvery i in [1...n])` gives `[ 1 ]`. Write `(i forEvery i in [1...n] by 1)` for an upward-only [range](/docs/basics/ranges/). That version gives `[]`.

**A skipped iteration contributes no result.**

```mamba
kept = forEvery n in [1, 2, 3, 4]
  keepGoing if n is 2
  bail if n is 4
  n * 10
present kept
```

This prints `[ 10, 30 ]`. The loop skips 2 and stops before collecting a value for 4.

## In the course

- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) combines filtering with a spellbook query.
- [3.8 Everything is an expression](/learn/3-8-everything-is-an-expression/) explores loop results and function returns.
- [3.9 Comprehensions, ranges and slices](/learn/3-9-comprehensions-ranges-and-slices/) covers steps, filters and iteration.

## Go deeper

- [Comprehensions](/docs/reference/#comprehensions), [steps](/docs/reference/#by-step) and [loop filters](/docs/reference/#when-as-a-loop-filter)
- [forEvery](/docs/basics/forevery/), [Ranges](/docs/basics/ranges/), [Slices](/docs/fancy/slices/) and [Everything is an expression](/docs/hard-parts/everything-is-an-expression/)
- [Smooth MambaScript, chapter 06, Functional programming](/book/06-functional-programming/)
- MDN on [map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map) and [filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)
