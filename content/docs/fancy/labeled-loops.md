---
title: Labeled loops
section: docs
tier: fancy
description: Give a loop a name so that bail and keepGoing can leave or advance it from inside a loop nested within it.
sessions: [3.1, 9.2, 9.3]
go-deeper: ["MDN: label — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label", "Book: 02 Basic MambaScript", "Reference: Labeled loops"]
---
# Labeled loops

Imagine searching for the first empty seat in a theater. The outer loop visits rows and the inner loop visits seats. A plain `bail` inside the seat loop stops just that row. The next row can still replace your answer. Give the outer loop a **label** with `rows: forEvery row in grid`. Now `bail rows` ends the entire search. Use `keepGoing rows` instead to skip the remaining seats in this row and start the next one.

> **If you already know JavaScript:** `rows: forEvery …` compiles to a JavaScript labeled statement
> (`rows: for (…)`), and `bail rows` / `keepGoing rows` to `break rows;` / `continue rows;`.

## Syntax

| Form | Meaning |
|---|---|
| `name: forEvery item in list` | a labeled array loop; `while`, `until` and `loop` take a label the same way |
| `bail name` | leave the loop called `name`, however deep the current line is |
| `keepGoing name` | skip to the next turn of the loop called `name` |
| `bail name if condition` | the control words still take a trailing condition |

Write the label and loop header on the same line. Use the label only inside that loop in the same function. If the function needs to return the result, put the result on its own line after the labeled loop.

## Readable alternative

Put both loops in one search function. A `return` ends the whole search the moment a match appears. Compare that with the labeled version below. The target appears twice to make it easy to spot a search that runs too long.

```mamba
grid = [[1, 2, 3], [4, 5, 6], [5, 8, 9]]

locate = (target) ->
  forEvery row, r in grid
    forEvery cell, c in row
      return [r, c] if cell is target
  nothing
present locate 5
present locate 7

# fancy: labeled-loops: bail rows leaves both loops at once (https://mambascript.org/docs/fancy/labeled-loops)
found = nothing
rows: forEvery row, r in grid
  forEvery cell, c in row
    if cell is 5
      found = [r, c]
      bail rows
present found
```
The function finds the first five at `[ 1, 1 ]`. It returns `nothing` for seven, which prints as `null`. The labeled version finds the same first five. Remove just the word `rows` from `bail rows` and run it again. The last row now overwrites the result with `[ 2, 0 ]`.

## Examples

```mamba
seen = []
outer: forEvery row in [[1, 0, 2], [3, 4]]
  forEvery cell in row
    keepGoing outer if cell is 0
    seen.push cell
present seen
```
This prints `[ 1, 3, 4 ]`. The zero ends the first row early, so the two after it is skipped. A plain `keepGoing` would skip just the zero and include the two.

```mamba
k = 0
spin: loop
  k += 1
  bail spin if k > 2
present k
```
This prints `3`. A label on `loop`, `while` or `until` works like one on `forEvery`. In this example a plain `bail` works just as well because there's only one loop.

```mamba
seats = []
tables: forEvery table in ['A', 'B']
  forEvery seat in [1, 2, 3]
    consider seat
      when 2 then keepGoing tables
      otherwise seats.push "#{table}#{seat}"
present seats
```
This prints `[ 'A1', 'B1' ]`. From seat two, `keepGoing tables` jumps straight to the next table, skipping seat three.

```mamba
guilds = [
  {name: 'owls', members: ['Ada', 'Bo']}
  {name: 'foxes', members: ['Cy', 'Di', 'Ed']}
]
firstBigGuild = nothing
search: forEvery guild in guilds
  count = 0
  forEvery member in guild.members
    count += 1
    if count is 3
      firstBigGuild = guild.name
      bail search
present firstBigGuild
```
This prints `foxes`. The search ends as soon as it sees a third member. For an array with a known length you could also test `guild.members.length >= 3` directly.

## Where it breaks

**Keep a result line after the loop.** In a function's final expression, the compiler reads `rows: forEvery …` as an object whose `rows` field holds the collected values. That leaves `bail rows` with no label to jump to, and both parsers report MS1131. Place the result or a bare `return` after the loop, aligned with the label.

```mamba
grid = [[1, 2], [3, 4]]
find = (target) ->
  found = nothing
  rows: forEvery row, r in grid
    forEvery cell, c in row
      if cell is target
        found = [r, c]
        bail rows
  found
present find 3
```
It prints `[ 1, 0 ]`. Remove the `found` line and the same function fails to compile.

**A plain `bail` still means the nearest loop.** Adding a label to the outer loop does not change what an
unlabeled `bail` does.

```mamba
n = 0
outer: forEvery x in [1, 2, 3]
  forEvery y in [1, 2, 3]
    bail if y is 2
    n += 1
present n
```
This prints `3`. The inner loop stops at `y is 2` three times, and the outer loop runs to the end.

**`key: value` on a line that is not a loop is still an object.** Nothing else about the language changed.

```mamba
o = rows: 2
present o
```
It prints `{ rows: 2 }`.

**`bail` inside `consider` leaves the `consider`, not the loop around it.** `consider` compiles to a
construct that `bail` also leaves. Without a label the loop keeps going, which looks like the `bail` was
ignored.

```mamba
seen = []
forEvery n in [1, 2, 3, 4]
  consider n
    when 3 then bail
    otherwise seen.push n
present seen
stopped = []
loopName: forEvery n in [1, 2, 3, 4]
  consider n
    when 3 then bail loopName
    otherwise stopped.push n
present stopped
```
It prints `[ 1, 2, 4 ]` and then `[ 1, 2 ]`.

## In the course

- [3.9 Comprehensions, ranges and slices](/learn/3-9-comprehensions-ranges-and-slices/) asks you to search for the first open seat across rounds.
- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): `bail` and `keepGoing` in a single
  loop, the forms a label builds on.
- Try the duplicate check from [9.2 Trial of Blades](/learn/9-2-trial-of-blades/) with two loops. If you only need to know whether a duplicate exists, the first match settles the whole question.
- In [9.3 Trial of Wits](/learn/9-3-trial-of-wits/), a plain `bail` ends the inner search in `minSubarrayLenSlow`. Why would leaving both loops cost you the shortest answer?

## Go deeper

- MDN: [label](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label), the
  statement the compiled output uses.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  loops and the words that cut them short.
- Reference: [Labeled loops](/docs/reference/#labeled-loops) and [`keepGoing`, `bail`](/docs/reference/#keepgoing--continue-bail--break);
  Basics: [forEvery](/docs/basics/forevery/), [while, until, loop](/docs/basics/while-until-loop/),
  [consider and when](/docs/basics/consider-when/).
