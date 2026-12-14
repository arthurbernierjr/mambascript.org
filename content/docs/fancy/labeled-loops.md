---
title: Labeled loops
section: docs
tier: fancy
description: Give a loop a name so that bail and keepGoing can leave or advance it from inside a loop nested within it.
sessions: [3.1, 9.2, 9.3]
go-deeper: ["MDN: label — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label", "Book: 02 Basic MambaScript", "Reference: Labeled loops"]
---
# Labeled loops

`bail` leaves the loop it is in and `keepGoing` jumps to that loop's next turn. When loops are nested, the
nearest loop is not always the one you mean: searching a grid row by row, you want to stop *both* loops the
moment the target turns up. A *label* names a loop (`rows: forEvery row in grid`) so `bail rows` and
`keepGoing rows` can reach it from any depth. The feature is small, but a label is a jump, and jumps are
what make code hard to follow, which is why the plain alternatives come first below.

> **If you already know JavaScript:** `rows: forEvery …` compiles to a JavaScript labeled statement
> (`rows: for (…)`), and `bail rows` / `keepGoing rows` to `break rows;` / `continue rows;`.

## Syntax

| Form | Meaning |
|---|---|
| `name: forEvery item in list` | a labeled array loop; `while`, `until` and `loop` take a label the same way |
| `bail name` | leave the loop called `name`, however deep the current line is |
| `keepGoing name` | skip to the next turn of the loop called `name` |
| `bail name if condition` | the control words still take a trailing condition |

Write the label directly before the loop header on the same line in *statement* position, and `bail name` must sit inside the loop it
names (otherwise MS1131 lists the labels in scope).

## Readable alternative

Put the inner search in a function and `return` from it, or carry a `found` flag and let each loop check
it. Both are longer; both read without a jump.

```mamba
grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]

locate = (target) ->
  forEvery row, r in grid
    forEvery cell, c in row
      return [r, c] if cell is target
  nothing
present locate 5

# fancy: labeled-loops: bail rows leaves both loops at once (https://mambascript.org/docs/fancy/labeled-loops)
found = nothing
rows: forEvery row, r in grid
  forEvery cell, c in row
    if cell is 5
      found = [r, c]
      bail rows
present found
```
Both print `[ 1, 1 ]`. The agent skill writes the comment shown above every labeled loop it uses.

## Examples

```mamba
seen = []
outer: forEvery row in [[1, 0, 2], [3, 4]]
  forEvery cell in row
    keepGoing outer if cell is 0
    seen.push cell
present seen
```
It prints `[ 1, 3, 4 ]`: the `0` ends the first row early, so the `2` after it is never seen, and the second
row is walked in full.

```mamba
k = 0
spin: loop
  k += 1
  bail spin if k > 2
present k
```
It prints `3`. A label on `loop`, `while` or `until` works like one on `forEvery`; here it only names the loop
for the reader.

```mamba
seats = []
tables: forEvery table in ['A', 'B']
  forEvery seat in [1, 2, 3]
    consider seat
      when 2 then keepGoing tables
      otherwise seats.push "#{table}#{seat}"
present seats
```
It prints `[ 'A1', 'B1' ]`. Inside a `consider`, a plain `bail` would only leave the `consider`; the label
reaches the loop.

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
It prints `foxes`: the search stops the moment a guild shows its third member, without finishing either loop.

## Where it breaks

**A labeled loop that ends a block is an object, not a label.** `rows: forEvery …` is read exactly as the
rest of the language reads `key: value`: an object with one member. In statement position that object would
be thrown away, so the compiler treats the line as a label. As the *last line of a function* (or of an outer
loop's body) its value is used, so it stays an object, and `bail rows` inside it fails with MS1131 ("the last
line of its block"). Put a line after the loop: its result, or a bare `return`.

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
It prints `3`: the inner loop stops at `y is 2` three times, and the outer loop runs to the end.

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

- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): `bail` and `keepGoing` in a single
  loop, the forms a label builds on.
- 9.2 Trial of Blades ([/learn/9-2-trial-of-blades/](/learn/9-2-trial-of-blades/)) and 9.3 Trial of Wits
  ([/learn/9-3-trial-of-wits/](/learn/9-3-trial-of-wits/)): grid and matrix searches, where leaving two
  loops at once is the natural move.

## Go deeper

- MDN: [label](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label), the
  statement the compiled output uses.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  loops and the words that cut them short.
- Reference: [Labeled loops](/docs/reference/#labeled-loops) and [`keepGoing`, `bail`](/docs/reference/#keepgoing--continue-bail--break);
  Basics: [forEvery](/docs/basics/forevery/), [while, until, loop](/docs/basics/while-until-loop/),
  [consider and when](/docs/basics/consider-when/).
