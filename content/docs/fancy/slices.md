---
title: Slices
section: docs
tier: fancy
description: Take a stretch of a list or a string with a range inside square brackets, counting from either end, and know why the result is always a copy, why a slice cannot be assigned to, and what splice is for.
sessions: [3.3, 3.9, 9.2]
go-deeper: ["MDN: Array.prototype.slice — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice", "Book: 04 Data Structures", "Reference: Strings, ranges and regular expressions"]
---
# Slices

To peek at the first three cards without dealing them, take a **slice** with `hand[0...3]`. The first card sits at position zero. Three dots stop before position three. Two dots include the end, so `hand[0..2]` takes the same cards. Count from the other end with `hand[-2..]` to get the last two.

Slicing a list makes a new list. Slicing text gives you text. Both leave the original untouched. If the cards are records, the new list still refers to those same records.

> **If you already know JavaScript**, `list[a...b]` corresponds to `list.slice(a, b)` and `list[..]` to `list.slice()`. For integer bounds, `list[a..b]` includes position `b` by adding one to the stop position. An inclusive end of `-1` runs through the last item.

## Syntax

| Form | Meaning |
|---|---|
| `list[a..b]` | positions `a` through `b`, both included |
| `list[a...b]` | positions `a` up to but not including `b` |
| `list[a..]` | from `a` to the end |
| `list[..b]` | from the start through `b` |
| `list[-n..]` | up to the last `n` items for positive `n`. Zero selects the entire list |
| `list[a...-1]` | from `a` to the item before the last |
| `list[..]` | a copy of the whole list |
| `text[a..b]` | the same on a string; the result is a string |
| `list.splice start, count, items...` | remove `count` items at `start` and insert `items` *in place* |

A slice always moves forward. A start past the end gives an empty list or empty string.

## Readable alternative

The `slice` method takes a start and an exclusive stop. The second number is a position. Try changing both starts below to one while keeping the stop at three. How many cards will you get?

```mamba
hand = ['A', 'K', 'Q', 'J', '10']
# fancy: slices: the three-dot range stops before position 3, so this is the first three cards (https://mambascript.org/docs/fancy/slices)
top = hand[0...3]
present top

# the plain form says the same thing
top = hand.slice 0, 3
present top
```
This prints `[ 'A', 'K', 'Q' ]` twice. Starting at one gives just the king and queen.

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
pageOf = (page :: Int) :: Int[] ->
  start = (page - 1) * size
  items[start...start + size]
present pageOf 1
present pageOf 2
present pageOf 4
present items[-3..]
```
This prints `[ 1, 2, 3 ]`, `[ 4, 5, 6 ]`, `[ 10 ]` and `[ 8, 9, 10 ]`. Page numbers start at one. Subtract one to find how many full pages to skip. Page four starts at position nine, so only the number ten remains. A slice stops when it reaches the end of the list.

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

Now try changing a field on a card.

```mamba
deck = [{rank: 'A', faceUp: no}]
peek = deck[..]
present peek isnt deck, peek[0] is deck[0]
peek[0].faceUp = yes
present deck[0].faceUp
```

This prints `true true` and then `true`. For a private edit, insert `peek[0] = {peek[0]...}` before turning the card over. The card in the deck stays face down.

**A slice cannot be assigned to.** Both parsers reject `hand[1..2] = ['X']`. The fast parser reports MS1105 and PEG reports MS1900. To replace a stretch of a list in place, call `splice` with the start, the number of items to remove and the items to insert.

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

**An inclusive stop of `-1` includes the last item.** Leave the last item out with three dots.

```mamba
hand = ['A', 'K', 'Q', 'J']
present hand[0..-1]
present hand[0...-1]
```
It prints `[ 'A', 'K', 'Q', 'J' ]` and then `[ 'A', 'K', 'Q' ]`.

**Watch a count of zero.** With `n = 0`, the start in `hand[-n..]` is zero. You get the entire hand. For a nonnegative count of cards from the end, use `if n is 0 then [] otherwise hand[-n..]`. For the first `n` cards, `hand[0...n]` already handles zero.

**A backwards slice is empty.** `hand[3..1]` is `[]`. So is any slice whose start is past the end of the list. Reverse with `.reverse()` on a copy, or walk the list with `by -1`.

```mamba
hand = ['A', 'K', 'Q', 'J']
present hand[3..1]
present hand[10..]
present hand[..].reverse()
present (card forEvery card in hand by -1)
```
It prints `[]`, `[]`, `[ 'J', 'Q', 'K', 'A' ]` and `[ 'J', 'Q', 'K', 'A' ]`.

**Check what comes before the brackets.** `[1..3]` on its own builds `[1, 2, 3]`. In `hand[1..3]` the same numbers select positions in the hand. The [ranges](/docs/basics/ranges/) page covers the list form, including the direction rule for variable bounds.

## In the course

- 3.3 The Proving Grounds ([/learn/3-3-the-proving-grounds/](/learn/3-3-the-proving-grounds/)): honest
  copies, where `list[..]` is the one-line copy next to the rest pattern.
- 3.9 Comprehensions, ranges and slices ([/learn/3-9-comprehensions-ranges-and-slices/](/learn/3-9-comprehensions-ranges-and-slices/)):
  slices, their dot counts and `splice`.
- In [9.2 Trial of Blades](/learn/9-2-trial-of-blades/), the printer queue copies `@items[@head..]` once at least half the jobs in the array have been served. Which two names survive the copy after Sera collects her pages?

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
