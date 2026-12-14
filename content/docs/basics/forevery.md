---
title: forEvery
section: docs
tier: basics
description: Doing something for every item of a list, every key of a record, or every value an iterable hands out, with an optional filter and a loop that can collect its results.
sessions: [3.1, 3.2, 3.9]
go-deeper: ["YDKJS: ES6 & Beyond ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: for...of — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of", "Book: 02 Basic MambaScript"]
---
# forEvery

`forEvery item in list` runs its indented body once for each item, in order. The same word walks the keys and values of a record (`forEvery key, value of record`) and the values of anything that hands them out one at a time, such as a Set or a Map (`forEvery value from iterable`). A `when` at the end of the header skips the items that fail a test, and a `forEvery` used as a value collects what its body produced into a new list.

> **If you already know JavaScript:** `forEvery x in arr` is an indexed `for` loop over an array (with the length cached), `forEvery k, v of obj` is `for (k in obj)` with `v = obj[k]`, `forEvery x from it` is `for (x of it)`; `for` is accepted as a synonym; a loop in value position becomes an accumulator function.

## Syntax

| Form | Walks |
|---|---|
| `forEvery item in list` | each item of a list |
| `forEvery item, index in list` | each item with its position (0, 1, 2, …) |
| `forEvery key, value of record` | each key and its value |
| `forEvery own key, value of record` | only the record's own keys, not inherited ones |
| `forEvery value from iterable` | a Set, a Map, a string, a generator: anything iterable |
| `forEvery [key, value] from map` | a Map's entries, taken apart |
| `forEvery n in [1..10]` | a counted range ([Ranges](/docs/basics/ranges/)) |
| `… when test` | skip items where `test` is `no` |
| `… by step` | step size or direction (`by 2`, `by -1`) |
| `action forEvery item in list` | postfix: one-line body first |
| `results = (expr forEvery item in list)` | collect `expr` for each item |

Inside the body, `bail` leaves the loop and `keepGoing` jumps to the next item (see [while, until, loop](/docs/basics/while-until-loop/)). The loop variable is an ordinary variable of the surrounding function and keeps its last value after the loop.

## Examples

```mamba
menu = ["tea", "cake", "soup"]
forEvery item in menu
  present item
```
Prints `tea`, `cake`, `soup`, one per line.

```mamba
menu = ["tea", "cake", "soup"]
forEvery item, i in menu
  present "#{i + 1}. #{item}"
```
Prints `1. tea`, `2. cake`, `3. soup`. The second name receives the position, which starts at 0.

```mamba
prices = {tea: 2.5, cake: 4.75, soup: 3.2}
forEvery item, price of prices
  present "#{item} costs $#{price.toFixed 2}"
```
Prints `tea costs $2.50`, `cake costs $4.75`, `soup costs $3.20`. `of` walks a record; the first name is the key, the second the value.

```mamba
tags = make Set ["hot", "sweet", "hot"]
forEvery tag from tags
  present tag
stock = make Map [["tea", 10], ["cake", 0]]
forEvery [item, count] from stock when count > 0
  present "#{item}: #{count} left"
present (letter.toUpperCase() forEvery letter from "abc")
```
Prints `hot`, `sweet`, then `tea: 10 left`, then `[ 'A', 'B', 'C' ]`. `from` walks anything iterable, a `when` filters, and a loop in parentheses collects.

```mamba
orders = [
  {id: 1, customer: "Ava", total: 12.5, paid: yes}
  {id: 2, customer: "Bo", total: 80, paid: no}
  {id: 3, customer: "Ava", total: 45, paid: yes}
]

byCustomer = Object.create nothing
forEvery order in orders when order.paid
  byCustomer[order.customer] ?= 0
  byCustomer[order.customer] += order.total

forEvery customer, total of byCustomer
  present "#{customer} has paid $#{total.toFixed 2}"

unpaid = (order.id forEvery order in orders when not order.paid)
present "unpaid orders: #{unpaid.join ', '}"
```
Prints `Ava has paid $57.50` and `unpaid orders: 2`. A loop with a filter builds a running total per customer; a collecting loop with a filter picks out the ids that need chasing. A record with no prototype keeps customer names separate from inherited properties. The `?= 0` line creates the total the first time a customer appears.

## Where it breaks

**`in` walks items; `of` walks keys.** Writing `forEvery key in record` runs zero times over a record (it has no `length`); `forEvery item of list` gives the positions as text:

```mamba
prices = {tea: 2.5}
forEvery x in prices
  present "never printed"
forEvery x of ["tea", "cake"]
  present x, typeof x
```
Prints `0 string` and `1 string`. For a list use `in`; for a record use `of`.

**A function that ends with a loop returns the collected list.** Everything is an expression, so the loop's results become the return value, and the work of building that list is wasted when nobody wants it:

```mamba
announce = (names) ->
  forEvery name in names
    present "welcome, #{name}"

present announce ["Ava", "Bo"]

quiet = (names) ->
  forEvery name in names
    present "welcome, #{name}"
  return

present quiet ["Cy"]
```
Prints `welcome, Ava`, `welcome, Bo`, then `[ undefined, undefined ]` (the collected results of `present`), then `welcome, Cy` and `undefined`. End the function with a bare `return` when the loop is there for its side effects.

**The loop variable is shared by every closure made in the loop.** All callbacks see its final value; `do (item) ->` gives each its own copy (a [Fancy form](/docs/fancy/do/)):

```mamba
greeters = []
forEvery name in ["Ava", "Bo"]
  greeters.push -> "hi #{name}"
present (g() forEvery g in greeters)
```
Prints `[ 'hi Bo', 'hi Bo' ]`. See [Variables and assignment](/docs/basics/variables-and-assignment/) for the fix.

**A key-value loop has no postfix form.** `present k forEvery k, v of record` is an error (MS1121), because it would read as a comprehension over values; write it as a statement with a body.

**Changing a list while walking it skips items.** Removing the current item shifts the next one into its place and the loop steps over it. Collect what to keep into a new list instead:

```mamba
menu = ["tea", "cake", "soup", "pie"]
kept = (item forEvery item in menu when item isnt "cake")
present kept, menu.length
```
Prints `[ 'tea', 'soup', 'pie' ] 4`. The original is untouched; `kept` is the answer.

**A negative step walks a list from the end.** `forEvery item in list by -1` visits the last item first; that is intended, but easy to miss when the `by` is far from the loop body.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.2 Spell Crafting: Functions, Scope, Closures, and Array Methods (/learn/3-2-spell-crafting/)
- 3.9 Comprehensions, ranges and slices: `(x forEvery x in xs when …)`, `[1..n]`, `by`, `list[1..3]` (/learn/3-9-comprehensions-ranges-and-slices/)

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 3 "Organization" (iterators) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: for...of — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- Fancy Stuff: Comprehensions (/docs/fancy/comprehensions/); Labeled loops (/docs/fancy/labeled-loops/); The Hard Parts: Iterators and generators (/docs/hard-parts/iterators-and-generators/)
- Reference: Loops (/docs/reference/#loops)
