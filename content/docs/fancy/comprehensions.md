---
title: Comprehensions
section: docs
tier: fancy
description: Build a list in one line by putting a loop after the value you want collected, with a filter, a step or a second loop riding along; and the three shapes where that one line stops meaning what it says.
sessions: [3.3, 3.8, 3.9]
go-deeper: ["MDN: Array.prototype.map — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map", "Book: 06 Functional Programming", "Reference: Comprehensions"]
---
# Comprehensions

A *comprehension* is a loop used as a value. Wrap `value forEvery item in list` in parentheses and the loop
collects one `value` per item into a new list: `(p.name forEvery p in players)`. A `when` clause filters,
a `by` clause steps, a second loop nests, and `from` walks anything iterable. The simple form reads as a
sentence ("the name of every player"), and the style guide keeps it. Every clause you add makes the
sentence longer, and past two clauses a block loop with a body is easier to read and to change.

> **If you already know JavaScript:** `(f x forEvery x in xs when g x)` is `xs.filter(g).map(f)` built
> with a plain `for` loop and an accumulator array; a comprehension over `[a..b]` is a counted loop that
> pushes into an array. Nothing is lazy; the list is complete when the line finishes.

## Syntax

| Form | Meaning |
|---|---|
| `(value forEvery item in list)` | one `value` per item, in order |
| `(value forEvery item, index in list)` | with the position |
| `(value forEvery item in list when test)` | only the items that pass `test` |
| `(value forEvery n in [lo..hi] by step)` | counted, with a step (`by` comes before `when`) |
| `(value forEvery item from iterable)` | over a string, Map, Set or generator |
| `((inner forEvery c in row) forEvery row in grid)` | nested: a list of lists |
| `result = forEvery item in list` + indented body | the block form collects its last line too |

A key-value loop over an object (`forEvery name, level of guild`) is a statement only; it cannot be put in
parentheses as a value (MS1121). Collect keys with a block loop and `push`.

## Readable alternative

A block loop with a body. It is the form to switch to as soon as the comprehension needs a second clause
or the value needs more than one expression.

```mamba
players = [{name: 'Ada', level: 12}, {name: 'Bo', level: 3}, {name: 'Cy', level: 30}]
# fancy: comprehensions: collect a name for every player whose level is at least 10 (https://mambascript.org/docs/fancy/comprehensions)
veterans = (p.name forEvery p in players when p.level >= 10)
present veterans

# the plain form says the same thing
veterans = []
forEvery p in players
  veterans.push p.name if p.level >= 10
present veterans
```
It prints `[ 'Ada', 'Cy' ]` twice. The agent skill writes the comment above for any comprehension with a
filter, a step or a second loop; the bare `(f x forEvery x in xs)` needs none.

## Examples

```mamba
squares = (n * n forEvery n in [1..5])
present squares
evens = (n forEvery n in [0..10] by 2)
present evens
countdown = (n forEvery n in [10..0] by -5)
present countdown
```
It prints `[ 1, 4, 9, 16, 25 ]`, `[ 0, 2, 4, 6, 8, 10 ]` and `[ 10, 5, 0 ]`.

```mamba
withIndex = ("#{i}:#{v}" forEvery v, i in ['x', 'y'])
present withIndex
letters = (ch.toUpperCase() forEvery ch from 'hey')
present letters
pairs = ([k, v] forEvery [k, v] from make Map [['a', 1], ['b', 2]])
present pairs
```
It prints `[ '0:x', '1:y' ]`, `[ 'H', 'E', 'Y' ]` and `[ [ 'a', 1 ], [ 'b', 2 ] ]`. The loop variable
can be a pattern, and `from` walks Map entries or string code points. An indexed `in` loop over a string visits UTF-16 code units.

```mamba
grid = [[1, 2], [3, 4]]
tens = ((cell * 10 forEvery cell in row) forEvery row in grid)
present tens
board = (((if (r + c) % 2 is 0 then '#' otherwise '.') forEvery c in [0...4]).join('') forEvery r in [0...3])
present board.join '\n'
```
It prints `[ [ 10, 20 ], [ 30, 40 ] ]` and then a three-line checkerboard, `#.#.` / `.#.#` / `#.#.`. The
inner comprehension is a complete value, so `.join('')` can be called on it before the outer loop
collects it.

```mamba
orders = [
  {customer: 'Ada', total: 120, paid: yes}
  {customer: 'Bo', total: 40, paid: no}
  {customer: 'Cy', total: 300, paid: yes}
]
owed = (o.total forEvery o in orders when not o.paid).reduce ((sum, t) -> sum + t), 0
present "unpaid: #{owed}"
receipts = forEvery o in orders when o.paid
  tax = o.total * 0.1
  "#{o.customer}: #{o.total + tax}"
present receipts
```
It prints `unpaid: 40` and `[ 'Ada: 132', 'Cy: 330' ]`. The block form is still a comprehension: the
loop is the right side of `=`, so its last line is collected for every order that passes the filter.

## Where it breaks

**A trailing loop can bind to just the `otherwise` branch.** In the first line below, the `if` runs once and only the dots are collected. Parenthesise the `if`.

```mamba
row = (if c % 2 is 0 then '#' otherwise '.' forEvery c in [0...4])
present row
row = ((if c % 2 is 0 then '#' otherwise '.') forEvery c in [0...4])
present row
```
It prints `[ '.', '.', '.', '.' ]` and then `[ '#', '.', '#', '.' ]`.

**Two trailing loops nest; they do not flatten, and the last one is outermost.** `(cell forEvery cell in
row forEvery row in grid)` gives a list of lists, the same as the parenthesised form; written the other
way round, `forEvery cell in row` becomes the outer loop and `row` is not defined yet. To flatten, call
`.flat()` or write the block.

The 2.0.2 candidate warns with MS2013 by default and stops a strict build when a loop reads the name supplied by the adjoining inner loop before that name is available. Start at the right and ask which collection exists first. If you already declared `row` outside the expression, the outer loop can read that earlier value. Give it a distinct name to make the order clear.

```mamba
grid = [[1, 2], [3, 4]]
present (cell forEvery cell in row forEvery row in grid)
present (cell forEvery cell in row forEvery row in grid).flat()
```
It prints `[ [ 1, 2 ], [ 3, 4 ] ]` and then `[ 1, 2, 3, 4 ]`.

**A function that ends in a loop returns the collected list.** Everything is an expression, so a
function whose last statement is a `forEvery` hands back one value per iteration, even when the body
only prints. End it with `return` when the list is not wanted.

```mamba
show = (xs) ->
  forEvery x in xs
    present x
present show [1, 2]
quiet = (xs) ->
  forEvery x in xs
    present x
  return
present quiet [1, 2]
```
It prints `1`, `2`, `[ undefined, undefined ]`, then `1`, `2`, `undefined`.

**`by` goes before `when`.** `(x forEvery x in xs when x > 1 by 2)` is a syntax error (the parser reports
an unclosed parenthesis). Step first, filter second: `(x forEvery x in [1..5] by 2 when x > 1)` is
`[ 3, 5 ]`.

**A variable range follows its bounds at run time.** `(i forEvery i in [1...n])` with `n = 0` counts
*down* and visits `1` once; write `by 1` when the count must only go up. The rule and its proof are on
the [ranges](/docs/basics/ranges/) page.

**`keepGoing` and `bail` work inside a collecting loop and skip the collection too.**

```mamba
kept = forEvery n in [1, 2, 3, 4]
  keepGoing if n is 2
  bail if n is 4
  n * 10
present kept
```
It prints `[ 10, 30 ]`.

## In the course

- 3.3 The Proving Grounds ([/learn/3-3-the-proving-grounds/](/learn/3-3-the-proving-grounds/)): mapping
  and filtering a list by hand, then as one line.
- 3.8 Everything is an expression ([/learn/3-8-everything-is-an-expression/](/learn/3-8-everything-is-an-expression/)):
  loops that collect, and the `return` that stops them.
- 3.9 Comprehensions, ranges and slices ([/learn/3-9-comprehensions-ranges-and-slices/](/learn/3-9-comprehensions-ranges-and-slices/)):
  this page as a session, with `by`, `when` and `from`.

## Go deeper

- MDN: [Array.prototype.map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)
  and [filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter),
  the two methods a filtered comprehension stands in for.
- Smooth MambaScript, chapter 06 Functional Programming ([/book/06-functional-programming/](/book/06-functional-programming/)):
  `map`, `reduce` and the comprehension as the short spelling of both.
- Reference: [Comprehensions](/docs/reference/#comprehensions), [`by` → step](/docs/reference/#by-step)
  and [`when` as a loop filter](/docs/reference/#when-as-a-loop-filter).
- Basics: [forEvery](/docs/basics/forevery/) and [Ranges](/docs/basics/ranges/); Fancy:
  [Slices](/docs/fancy/slices/) for the other thing square brackets with dots do; Hard Parts:
  [Everything is an expression](/docs/hard-parts/everything-is-an-expression/).
