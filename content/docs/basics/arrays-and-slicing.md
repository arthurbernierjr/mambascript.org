---
title: Arrays and slicing
section: docs
tier: basics
description: Lists of values, how to read, add, remove, search and sort them, and how to take a stretch of a list with two dots.
sessions: [3.2, 3.3, 3.9]
go-deeper: ["YDKJS: Types & Grammar ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md", "MDN: Array — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array", "Book: 04 Data structures"]
---
# Arrays and slicing

An array is an ordered list of values: `["tea", "cake", "soup"]`. Positions start at 0, so `menu[0]` is the first item and `menu[menu.length - 1]` the last. Items can be added at the end with `push`, taken off with `pop`, found with `indexOf` or `includes`, and transformed with `map`, `filter` and `reduce`. A slice takes a stretch of the list with the same dots as a range: `menu[1..2]` is a new list of the second and third items, and a negative number counts from the end.

> **If you already know JavaScript:** these are JavaScript arrays with every standard method; `list[a..b]` compiles to `slice(a, b + 1)`, `list[a...b]` to `slice(a, b)`, `list[-2..]` to `slice(-2)`; holes (`[a, , b]`) are a syntax error; `x in list` is a membership test.

## Syntax

| Form | Meaning |
|---|---|
| `[1, 2, 3]`, `[]` | a list; items may also sit one per line without commas |
| `list[0]`, `list[i]`, `list[list.length - 1]` | one item by position (the last needs `length - 1`) |
| `list.length` | how many items |
| `list.push x`, `list.pop()`, `list.unshift x`, `list.shift()` | add or remove at the end or the start |
| `x in list`, `list.includes x`, `list.indexOf x` | is `x` there, and where |
| `list[a..b]`, `list[a...b]`, `list[a..]`, `list[..b]`, `list[-n..]` | a copy of a stretch (inclusive, exclusive, open, from the end) |
| `list[..]` | a copy of the whole list |
| `list.splice i, count, items...` | remove and insert in place |
| `list.map f`, `list.filter f`, `list.reduce f, start`, `list.find f`, `list.some f`, `list.every f` | transform, keep, fold, search, test |
| `list.sort (a, b) -> a - b`, `list.reverse()`, `list.join ", "` | order and join |
| `[a..., b...]` | join lists ([Rest and spread](/docs/basics/rest-and-spread/)) |

An array slice makes a shallow copy. Changing the new list leaves the original list intact, but both lists still refer to the same nested objects. To replace a stretch in place, use `splice`.

## Examples

```mamba
menu = ["tea", "cake", "soup"]
present menu.length, menu[0], menu[menu.length - 1]
menu.push "pie"
present menu
present menu.pop(), menu.length
```
Prints `3 tea soup`, `[ 'tea', 'cake', 'soup', 'pie' ]`, `pie 3`. `push` adds at the end and `pop` removes from it.

```mamba
letters = ["a", "b", "c", "d", "e"]
present letters[1..3]
present letters[1...3]
present letters[2..]
present letters[-2..]
present letters[..1]
present "mamba"[1..2]
```
Prints `[ 'b', 'c', 'd' ]`, `[ 'b', 'c' ]`, `[ 'c', 'd', 'e' ]`, `[ 'd', 'e' ]`, `[ 'a', 'b' ]`, `am`. Two dots include the end position, three exclude it, an open end runs to the edge, a negative start counts from the end, and strings slice the same way.

```mamba
menu = ["tea", "cake", "soup"]
present "cake" in menu, menu.includes("pie"), menu.indexOf "soup"
present menu.map((item) -> item.toUpperCase())
present menu.filter((item) -> item.length is 4)
present menu.join ", "
```
Prints `true false 2`, `[ 'TEA', 'CAKE', 'SOUP' ]`, `[ 'cake', 'soup' ]`, `tea, cake, soup`. `in` asks whether an item is present; `map`, `filter` and `join` each give a new value and leave the list alone.

```mamba
scores = [72, 95, 58, 81]
present scores.reduce ((total, s) -> total + s), 0
present scores.find((s) -> s > 80), scores.some((s) -> s < 60), scores.every((s) -> s >= 50)
present scores.sort((a, b) -> b - a)
present scores[0..1]
```
Prints `306`, `95 true true`, `[ 95, 81, 72, 58 ]`, `[ 95, 81 ]`. `reduce` folds a list to one value; `sort` with a comparison function orders numbers; a slice of the sorted list is the top two.

```mamba
orders = [
  {id: 1, customer: "Ava", total: 12.5}
  {id: 2, customer: "Bo", total: 80}
  {id: 3, customer: "Cy", total: 45}
  {id: 4, customer: "Ava", total: 30}
]

big = orders.filter((order) -> order.total >= 30)
names = big.map((order) -> order.customer)
revenue = orders.reduce ((sum, order) -> sum + order.total), 0
byTotal = orders[..].sort (a, b) -> b.total - a.total

present names
present "revenue $#{revenue.toFixed 2}"
present "top order: ##{byTotal[0].id} (#{byTotal[0].customer})"
present "most recent two:", (order.id forEvery order in orders[-2..])
present "first order still ##{orders[0].id}"
```
Prints `[ 'Bo', 'Cy', 'Ava' ]`, `revenue $167.50`, `top order: #2 (Bo)`, `most recent two: [ 3, 4 ]`, `first order still #1`. Filter, map, reduce, a sorted copy (`orders[..]` first, so the original order survives) and a slice from the end: the everyday toolkit for a list of records.

## Where it breaks

**`sort()` with no comparison sorts as text, and it sorts in place.** `[10, 9, 1].sort()` gives `[1, 10, 9]`:

```mamba
nums = [10, 9, 1]
present nums.sort()
present nums.sort((a, b) -> a - b)
present nums
```
Prints `[ 1, 10, 9 ]`, `[ 1, 9, 10 ]`, `[ 1, 9, 10 ]`. Always pass a comparison for numbers, and sort a copy (`nums[..].sort …`) when the original order matters.

**Assigning a list to another name does not copy it.** Both names point at the same list, so a change through one shows through the other:

```mamba
menu = ["tea", "cake"]
alias = menu
alias.push "pie"
copy = menu[..]
copy.push "soup"
present menu, copy
```
Prints `[ 'tea', 'cake', 'pie' ] [ 'tea', 'cake', 'pie', 'soup' ]`. Take a slice (`menu[..]`) or spread (`[menu...]`) when you want your own copy.

**Negative positions work in slices, not in plain indexing.** `list[-1]` is `missing`:

```mamba
menu = ["tea", "cake", "soup"]
present menu[-1], menu[-1..], menu[menu.length - 1], menu.at(-1)
```
Prints `undefined [ 'soup' ] soup soup`. Use `length - 1`, `.at(-1)`, or a slice.

**A slice cannot be assigned to.** `list[1..2] = x` is an error (MS1105). Use `splice`, which changes the list in place:

```mamba
menu = ["tea", "cake", "soup", "pie"]
removed = menu.splice 1, 2, "water"
present menu, removed
```
Prints `[ 'tea', 'water', 'pie' ] [ 'cake', 'soup' ]`. `splice start, howMany, newItems...` removes and inserts in one step.

**Holes are not allowed.** `[1, , 3]` is a syntax error; write `missing` in the gap (`[1, missing, 3]`) or restructure. Reading past the end is not an error either; it quietly gives `missing`:

```mamba
menu = ["tea"]
present menu[5], menu[5] exists, menu.length
```
Prints `undefined false 1`. Check `length` or `exists` before trusting a position that came from elsewhere.

**Use parentheses when chaining callbacks across compiler versions.** In older versions, the next dotted line can attach to the callback body. The 2.0.2 candidate handles an unwrapped callback in this pattern. For compatibility, write the chain this way.

```mamba
doubled = [1, 2, 3]
  .map((x) -> x * 2)
  .filter((x) -> x > 2)
present doubled
```
Prints `[ 4, 6 ]`. See [Indentation](/docs/basics/indentation/) for how lines continue.

## In the course

- 3.2 Spell Crafting: Functions, Scope, Closures, and Array Methods (/learn/3-2-spell-crafting/)
- 3.3 The Proving Grounds: Destructuring, copying, counting, and three problems without a net (/learn/3-3-the-proving-grounds/)
- 3.9 Comprehensions, ranges and slices: `(x forEvery x in xs when …)`, `[1..n]`, `by`, `list[1..3]` (/learn/3-9-comprehensions-ranges-and-slices/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 2 "Values" (arrays) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Array — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array; Array.prototype.slice — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice
- Smooth MambaScript: 04 Data structures (/book/04-data-structures/)
- Fancy Stuff: Slices (/docs/fancy/slices/); Comprehensions (/docs/fancy/comprehensions/); The Hard Parts: Data structures and algorithms (/docs/hard-parts/data-structures-and-algorithms/)
- Reference: Strings, ranges and regular expressions (/docs/reference/#strings-ranges-and-regular-expressions)
