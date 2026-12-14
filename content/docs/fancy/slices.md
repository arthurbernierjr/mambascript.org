---
title: Slices
section: docs
tier: fancy
description: Take a stretch of a list or a string with a range inside square brackets, counting from either end, and know why the result is always a copy, why a slice cannot be assigned to, and what splice is for.
sessions: [3.3, 3.9, 9.2]
go-deeper: ["MDN: Array.prototype.slice — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice", "Book: 04 Data Structures", "Reference: Strings, ranges and regular expressions"]
---
# Slices

A *slice* is a range written inside the square brackets of a list or a string: `hand[0..2]` is the first
three cards, `hand[2..]` is everything from the third card on, `hand[-2..]` is the last two. Two dots
include the end position, three dots leave it out, and a negative number counts from the end. Slicing a list makes a new list. Slicing text gives you text. Both leave the original untouched. Written once, with literal numbers, a slice reads
well. Written with a computed start, a computed end and a negative somewhere, it is a small arithmetic
puzzle, which is why the agent skill comments it.

> **If you already know JavaScript:** `list[a..b]` is `list.slice(a, b + 1)` (with the `b = -1` case
> handled so the slice runs to the end), `list[a...b]` is `list.slice(a, b)`, and `list[..]` is
> `list.slice()`. There is no way to assign to a slice; `splice` does that job, as it does in JavaScript.

## Syntax

| Form | Meaning |
|---|---|
| `list[a..b]` | positions `a` through `b`, both included |
| `list[a...b]` | positions `a` up to but not including `b` |
| `list[a..]` | from `a` to the end |
| `list[..b]` | from the start through `b` |
| `list[-n..]` | the last `n` items |
| `list[a...-1]` | from `a` to the item before the last |
| `list[..]` | a copy of the whole list |
| `text[a..b]` | the same on a string; the result is a string |
| `list.splice start, count, items...` | remove `count` items at `start` and insert `items` *in place* |

A slice whose start is past its end gives an empty list; a slice never runs backwards.

## Readable alternative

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

## Examples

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
pageOf = (page) -> items[(page - 1) * size...page * size]
present pageOf 1
present pageOf 2
present pageOf 4
present items[-3..]
```
It prints `[ 1, 2, 3 ]`, `[ 4, 5, 6 ]`, `[ 10 ]` and `[ 8, 9, 10 ]`. Paging is the realistic slice:
the three-dot form makes "size items starting at the offset" come out right without a `- 1` anywhere.

```mamba
queue = ['Ada', 'Bo', 'Cy', 'Dee']
[serving, waiting...] = queue
present "serving #{serving}, #{waiting.length} waiting"
present queue[1..] is waiting
present queue[1..]
```
It prints `serving Ada, 3 waiting`, `false` and `[ 'Bo', 'Cy', 'Dee' ]`. A rest pattern and a slice
produce the same list; they are two different copies, so `is` says `false`.

## Where it breaks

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

## In the course

- 3.3 The Proving Grounds ([/learn/3-3-the-proving-grounds/](/learn/3-3-the-proving-grounds/)): honest
  copies, where `list[..]` is the one-line copy next to the rest pattern.
- 3.9 Comprehensions, ranges and slices ([/learn/3-9-comprehensions-ranges-and-slices/](/learn/3-9-comprehensions-ranges-and-slices/)):
  slices, their dot counts and `splice`.
- 9.2 Trial of Blades ([/learn/9-2-trial-of-blades/](/learn/9-2-trial-of-blades/)): why a slice inside
  a loop is a hidden copy that costs time, and when to pass positions instead.

## Go deeper

- MDN: [Array.prototype.slice](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice)
  and [splice](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice).
- Smooth MambaScript, chapter 04 Data Structures ([/book/04-data-structures/](/book/04-data-structures/)):
  arrays, strings and the methods that cut them.
- Reference: [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions)
  for the compiled form of every slice.
- Basics: [Arrays and slicing](/docs/basics/arrays-and-slicing/) for the plain methods and
  [Ranges](/docs/basics/ranges/) for the list form; Fancy: [Comprehensions](/docs/fancy/comprehensions/)
  for `by -1`.
