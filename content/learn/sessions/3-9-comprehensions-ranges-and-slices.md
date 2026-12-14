---
title: Comprehensions, Ranges and Slices
subtitle: Filtered forEvery loops, inclusive and exclusive ranges, steps and slices
hook: "One sentence that builds a list, counts a range in either direction, or copies a stretch of a list without touching the original."
read: 55
artifact: "round-planner.mamba: selected rounds, batches and nonmutating previews"
docs:
  - /docs/basics/ranges/
  - /docs/fancy/comprehensions/
  - /docs/fancy/slices/
  - /docs/fancy/labeled-loops/
say:
  - "Write down whether you are generating values or selecting from existing values."
  - "A range generates values, a comprehension selects or transforms them, and a slice copies a selected interval."
---

## The hook

The arena needs three previews: the first three rounds, every second training round and the names of enemies strong enough to appear in the final stage. You can build each with counters and pushes, but the intent gets buried under bookkeeping. Ranges describe the positions, comprehensions describe which values to collect, and slices describe a section of an existing sequence. Today you will use all three while checking the boundaries that most demonstration lists conveniently avoid: zero items, one item, descending bounds and a final partial batch.

## The idea

Write down whether you are generating values or selecting from existing values. A range generates a numeric sequence. A slice selects part of an existing array or string. A comprehension evaluates an expression for selected inputs and collects its results. Inclusive dots include the last bound; exclusive dots stop before it. A new outer array does not deep-copy the objects inside it. That last fact connects this workshop directly to the proving grounds: a pretty one-line copy still shares nested references.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Predict `[1..3]`, `[1...3]`, and a slice selecting positions one through three from a five-element array. For a variable upper bound, test n equal to zero as well as three. Writing `by 1` pins an ascending loop; without that direction, dynamic bounds can produce a descending range. Predict the result before you run, then explain why an exclusive upper bound is useful for indices but an inclusive range may be clearer for numbered game rounds.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: ranges

A range is a run of numbers written as its two ends: `[1..5]` is 1, 2, 3, 4, 5 and `[1...5]` is 1, 2, 3, 4. Two dots include the last number; three dots stop just before it, which is the shape you want for positions in a list of length `n` (`[0...n]`). A range in a `forEvery` is a counted loop; a range on its own is a list. `by` sets the step, and a range whose first end is larger counts down.

> **If you already know JavaScript:** `forEvery i in [0...n]` compiles to a plain counted `for` loop with no array; a range in value position becomes an array literal when small and a loop when large or variable; `by` is the increment; the direction is decided from the bounds (at run time when they are variables).

### Syntax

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

### Examples

```mamba
present [1..5]
present [1...5]
present [5..1]
present [1...1]
```
Prints `[ 1, 2, 3, 4, 5 ]`, `[ 1, 2, 3, 4 ]`, `[ 5, 4, 3, 2, 1 ]`, `[]`. Two dots include the end, three exclude it, a larger first end counts down, and an exclusive range with equal bounds is empty.

```mamba
printRound = (round :: Int) :: () -> present "round #{round}"
printRound round forEvery round in [1..3]
```
Prints `round 1`, `round 2`, `round 3`.

```mamba
menu = ["tea", "cake", "soup"]
printItem = (index :: Int) :: () -> present index, menu[index]
printItem index forEvery index in [0...menu.length]
```
Prints `0 tea`, `1 cake`, `2 soup`. Three dots and `.length` give exactly the valid positions; `forEvery item, i in menu` does the same with less to get wrong.

```mamba
present (n forEvery n in [0..10] by 5)
present (n forEvery n in [10..0] by -5)
present (n forEvery n in [1..10] by 3)
```
Prints `[ 0, 5, 10 ]`, `[ 10, 5, 0 ]`, `[ 1, 4, 7, 10 ]`. Choose a nonzero step. A negative step walks down.

```mamba
levels = 5
xpNeeded = (level :: Int) :: Int -> level * level * 100

present "level  xp"
printRequirement = (level :: Int) :: () -> present "#{String(level).padStart 5}  #{xpNeeded level}"
printRequirement level forEvery level in [1..levels]

countdown = (seconds :: Int) :: () ->
  printSecond = (second :: Int) :: () -> present "#{second}..."
  printSecond second forEvery second in [seconds..1] by -1
  present "go!"
  return

countdown 3
requirements = _.map [1..levels], xpNeeded
present _.reduce requirements, ((sum, xp) -> sum + xp), 0
```
Prints a two-column table of levels 1 to 5 with the xp for each (`100`, `400`, `900`, `1600`, `2500`), then `3...`, `2...`, `1...`, `go!`, then `5500`. A variable upper end, a countdown, and a collected range summed.

### Where it breaks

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

### Reading laboratory: comprehensions

A *comprehension* is a loop used as a value. Wrap `value forEvery item in list` in parentheses and the loop
collects one `value` per item into a new list: `(p.name forEvery p in players)`. A `when` clause filters,
a `by` clause steps, a second loop nests, and `from` walks anything iterable. The simple form reads as a
sentence ("the name of every player"), and the style guide keeps it. Every clause you add makes the
sentence longer, and past two clauses a block loop with a body is easier to read and to change.

> **If you already know JavaScript:** `(f x forEvery x in xs when g x)` is `xs.filter(g).map(f)` built
> with a plain `for` loop and an accumulator array; a comprehension over `[a..b]` is a counted loop that
> pushes into an array. Nothing is lazy; the list is complete when the line finishes.

### Syntax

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

### Readable alternative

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

### Examples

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
can be a pattern. Use `from` to consume a string or Map through its iterator. A string can also be indexed with `in`.

```mamba
grid = [[1, 2], [3, 4]]
tens = (cell * 10 forEvery cell in row forEvery row in grid)
present tens
board = (((if (r + c) % 2 is 0 then '#' otherwise '.') forEvery c in [0...4]).join '' forEvery r in [0...3])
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
unpaid = _.reject orders, (order) -> order.paid
owed = _.reduce unpaid, ((sum, order) -> sum + order.total), 0
present "unpaid: #{owed}"
receipts = forEvery o in orders when o.paid
  tax = o.total * 0.1
  "#{o.customer}: #{o.total + tax}"
present receipts
```
It prints `unpaid: 40` and `[ 'Ada: 132', 'Cy: 330' ]`. The block form is still a comprehension: the
loop is the right side of `=`, so its last line is collected for every order that passes the filter.

### Where it breaks

**An `if` before a trailing loop gives the loop its `otherwise` branch.** `(if c % 2 is 0 then '#' otherwise '.'
forEvery c in [0...4])` is not a comprehension over an `if`; it is an `if` whose `otherwise` value is a
comprehension of dots. Parenthesise the `if`.

```mamba
row = if c % 2 is 0 then '#' otherwise '.' forEvery c in [0...4]
present row
row = ((if c % 2 is 0 then '#' otherwise '.') forEvery c in [0...4])
present row
```
It prints `[ '.', '.', '.', '.' ]` and then `[ '#', '.', '#', '.' ]`.

**Two trailing loops nest; they do not flatten, and the last one is outermost.** `(cell forEvery cell in
row forEvery row in grid)` gives a list of lists, the same as the parenthesised form; written the other
way round, `forEvery cell in row` becomes the outer loop and `row` is not defined yet. To flatten, call
`_.flatten` when every nesting level should be flattened, or write an explicit block when you need a different depth.

```mamba
grid = [[1, 2], [3, 4]]
present (cell forEvery cell in row forEvery row in grid)
present _.flatten (cell forEvery cell in row forEvery row in grid)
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

### Reading laboratory: slices

A *slice* is a range written inside the square brackets of a list or a string: `hand[0..2]` is the first
three cards, `hand[2..]` is everything from the third card on, `hand[-2..]` is the last two. Two dots
include the end position, three dots leave it out, and a negative number counts from the end. A slice
of an array makes a new array. A string slice returns text. Neither alters the source. Written once, with literal numbers, a slice reads
well. Written with a computed start, a computed end and a negative somewhere, it is a small arithmetic
puzzle, which is why the agent skill comments it.

> **If you already know JavaScript:** `list[a..b]` is `list.slice(a, b + 1)` (with the `b = -1` case
> handled so the slice runs to the end), `list[a...b]` is `list.slice(a, b)`, and `list[..]` is
> `list.slice()`. There is no way to assign to a slice; `splice` does that job, as it does in JavaScript.

### Syntax

| Form | Meaning |
|---|---|
| `list[a..b]` | positions `a` through `b`, both included |
| `list[a...b]` | positions `a` up to but not including `b` |
| `list[a..]` | from `a` to the end |
| `list[..b]` | from the start through `b` |
| `list[-n..]` | the last `n` items for positive `n`. Zero selects the whole list |
| `list[a...-1]` | from `a` to the item before the last |
| `list[..]` | a copy of the whole list |
| `text[a..b]` | the same on a string; the result is a string |
| `list.splice start, count, items...` | remove `count` items at `start` and insert `items` *in place* |

A slice whose start is past its end gives an empty list; a slice never runs backwards.

### Readable alternative

Name the positions, or call the method. `hand.slice 0, 3` says "three from the start" to anyone who
has seen a method call; `hand[0...3]` asks the reader to remember which dot count excludes the end.

```mamba
hand = ['A', 'K', 'Q', 'J', '10']
# fancy: slices: the three-dot range stops before position 3, so this is the first three cards (https://mambascript.org/docs/fancy/slices)
top = hand[0...3]
present top

# the plain form says the same thing
top = hand.slice 0, 3
present top
```
It prints `[ 'A', 'K', 'Q' ]` twice. The agent skill writes the comment above when a slice has a
computed bound or a negative one; `list[1..]` and `list[..2]` with literal numbers need none.

### Examples

```mamba
hand = ['A', 'K', 'Q', 'J', '10']
present hand[0..2]
present hand[0...2]
present hand[2..]
present hand[..1]
present hand[-2..]
present hand[1...-1]
```
It prints `[ 'A', 'K', 'Q' ]`, `[ 'A', 'K' ]`, `[ 'Q', 'J', '10' ]`, `[ 'A', 'K' ]`, `[ 'J', '10' ]`
and `[ 'K', 'Q', 'J' ]`.

```mamba
word = 'mambascript'
present word[0...5] + ' ' + word[5..]
present word[-6..]
present 'guild'[1..]
```
It prints `mamba script`, `script` and `uild`. A string slice is a string, and the same positions apply.

```mamba
items = [1..10]
size = 3
pageOf = (page :: Int) :: Int[] -> items[(page - 1) * size...page * size]
present pageOf 1
present pageOf 2
present pageOf 4
present items[-3..]
```
It prints `[ 1, 2, 3 ]`, `[ 4, 5, 6 ]`, `[ 10 ]` and `[ 8, 9, 10 ]`. Paging is the realistic slice:
the three-dot form makes "size items starting at the offset" come out right without subtracting one from the end position.

```mamba
queue = ['Ada', 'Bo', 'Cy', 'Dee']
[serving, waiting...] = queue
present "serving #{serving}, #{waiting.length} waiting"
present queue[1..] is waiting
present queue[1..]
```
It prints `serving Ada, 3 waiting`, `false` and `[ 'Bo', 'Cy', 'Dee' ]`. A rest pattern and a slice
produce the same list; they are two different copies, so `is` says `false`.

### Where it breaks

**A slice copies the outer list.** Replacing an entry in the slice leaves the original entry alone.
If the entry is a record, both lists still point to the same record. Editing a field affects both.

```mamba
hand = ['A', 'K', 'Q']
top = hand[0..1]
top[0] = 'Z'
top.push 'joker'
present [hand, top]
```
It prints `[ [ 'A', 'K', 'Q' ], [ 'Z', 'K', 'joker' ] ]`.

**A slice cannot be assigned to.** `hand[1..2] = ['X']` is rejected (MS1105: the left side of `=` is not
something that can be assigned to) by both parsers. To replace a stretch of a list in place, call
`splice` with the start, the number of items to remove, and the items to insert.

```mamba
hand = ['A', 'K', 'Q', 'J']
hand.splice 1, 2, 'X'
present hand
hand.splice 0, 0, 'start'
present hand
removed = hand.splice -2
present [removed, hand]
```
It prints `[ 'A', 'X', 'J' ]`, `[ 'start', 'A', 'X', 'J' ]` and `[ [ 'X', 'J' ], [ 'start', 'A' ] ]`.
`splice` changes the list it is called on and returns what it removed.

**`[0..-1]` is the whole list, not "all but the last".** Two dots include the end position, and
position `-1` is the last item. Leave the last item out with three dots.

```mamba
hand = ['A', 'K', 'Q', 'J']
present hand[0..-1]
present hand[0...-1]
```
It prints `[ 'A', 'K', 'Q', 'J' ]` and then `[ 'A', 'K', 'Q' ]`.

**A backwards slice is empty, not reversed.** `hand[3..1]` is `[]`; so is any slice whose start is past
the end of the list. Reverse with `.reverse()` on a copy, or walk the list with `by -1`.

```mamba
hand = ['A', 'K', 'Q', 'J']
present hand[3..1]
present hand[10..]
present hand[..].reverse()
present (card forEvery card in hand by -1)
```
It prints `[]`, `[]`, `[ 'J', 'Q', 'K', 'A' ]` and `[ 'J', 'Q', 'K', 'A' ]`.

**A range outside brackets is a list, not a slice.** `[1..3]` on its own builds `[1, 2, 3]`; only a
range placed directly after a value slices that value. The [ranges](/docs/basics/ranges/) page covers
the list form, including the direction rule for variable bounds.

### Checkpoint: round-planner

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=round-planner
roster = [{name: 'Aria', level: 2}, {name: 'Bron', level: 5}, {name: 'Cass', level: 8}]
selected = (hero.name forEvery hero in roster when hero.level >= 5)
panic 'filter failed' unless selected.join(',') is 'Bron,Cass'
rounds = (n :: Int) :: Int[] ->
  forEvery i in [0...n] by 1
    i + 1
panic 'zero rounds' unless rounds(0).length is 0
panic 'three rounds' unless rounds(3).join(',') is '1,2,3'
preview = roster[0...2]
panic 'slice length' unless preview.length is 2
panic 'source changed' unless roster.length is 3
panic 'not shallow' unless preview[0] is roster[0]
present 'ok: round-planner'
```

## Where it breaks

Off-by-one errors hide when your example happens to have exactly three items. A shallow copy can hide shared references until you edit a nested field. A direction bug hides when the upper bound is positive. Include all three failure classes in the same test set. A slice assignment is not the supported splice operation: use splice deliberately if you intend to change the source array. Keep a snapshot of the original order and compare it after every preview calculation.

## Your turn

Create a list of seven enemies with name and level. Collect the names of enemies above a threshold, then make a three-item preview from that result. Check a threshold matching none and a threshold matching all. Write a function that generates round labels for n rounds; zero rounds must produce no labels. Add a reverse countdown that clearly states its direction. Explain which operation allocates an array in each function.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Build a round planner for your arena without changing the live game state. Accept a roster and a maximum number of rounds. Produce eligible enemies, numbered round labels, and batches of at most three enemies. Keep the final short batch instead of dropping it. If no enemies qualify, return an empty schedule rather than an invented opponent. Verify that repeated calls return the same content and leave the roster’s order unchanged. Now mutate a nested property in one preview record and observe the shared reference. Repair only the boundary that requires isolation by copying that record; do not promise a deep clone that you never implemented. Your evidence is a boundary table for zero, one, three, four and seven eligible enemies, plus a copy-identity experiment. Add one UI preview to the arena that consumes the planner output; render from that output instead of rebuilding filtering logic in the event handler.

## Side quests

Read [Ranges](/docs/basics/ranges/), [Comprehensions](/docs/fancy/comprehensions/), [Slices](/docs/fancy/slices/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

### Stop a search across nested rounds

A plain `bail` leaves the nearest loop; a labeled loop lets `bail rounds` leave the named outer loop. Search a grid of rounds for the first available seat, once with a small function returning the coordinates and once with a label. Compare the found and absent cases. Keep a result statement after the labeled loop: as the final expression of a block, the colon can describe an object instead of a statement label. Explain why the function version may be easier to maintain. Read [stop a search across nested rounds](/docs/fancy/labeled-loops/) and save the result with this session’s artifact.

## Before next session

Comprehensions are the subject here, so their examples remain visible instead of being replaced wholesale. For an ordinary veteran query, `eligible = _.filter players, (player) -> player.level >= 10` followed by `_.pluck eligible, 'name'` expresses the data operation directly. Both variants preserve input order and return an empty list when nothing matches. Use the named-function single-line `forEvery` form for one printing action; retain an indented body for several steps or nested teaching examples. `_.flatten` recursively flattens this numeric grid; it has no shallow-depth option in the shipped library.

Explain the difference between creating `[1..3]` and taking `roster[1..3]` from the checkpoint’s three-item roster. State the size of each result before opening the terminal. Keep the boundary table and the unchanged-roster assertion in the same file. When you later paginate API results, the same questions about exclusive bounds and partial batches will return.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
