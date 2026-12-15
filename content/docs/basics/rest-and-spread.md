---
title: Rest and spread
section: docs
tier: basics
description: Collect leftover values, pass a list as separate arguments and copy records without sharing accidental changes.
sessions: [3.2, 3.3, 11.1]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Spread syntax — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax", "Book: 03 Functions"]
---
# Rest and spread

You have three scores in a list. A function expects one argument per score. Use **spread** to supply those arguments. Inside the function, a **rest** parameter can gather as many arguments as arrive.

```mamba
scores :: Int[] = [7, 12, 9]
report = (label :: String, values...) ->
  present label, values.length, Math.max values...

report "Finals", scores...
```

This prints `Finals 3 12`. Follow the dots through the call. `scores...` supplies three arguments after the label. The parameter `values...` gathers them into one list. Finally, `Math.max values...` passes the numbers separately again.

> **If you already know JavaScript**, put the dots **after** the expression. List spread uses `Array.from`, and record spread uses `Object.assign` with a new target. Record rest collects the remaining own enumerable string keys. It leaves out symbols.

## Syntax

| Form | Meaning |
|---|---|
| `(items...) -> items` | gather every argument, including an empty list for a call with no arguments |
| `(first, middle..., last) -> middle` | gather arguments between the first and last |
| `f list...` | pass each item as a separate argument |
| `[a..., b...]` | join two lists |
| `{record..., key: value}` | copy the record and then set `key` |
| `[first, others...] = list` | keep the first item and gather the rest |
| `{id, rest...} = record` | read `id` and collect the remaining fields |
| `({id, rest...}) -> rest` | unpack a record as it enters a function |

## Examples

### Gather a variable number of arguments

```mamba
add = (total :: Number, price :: Number) :: Number -> total + price
sum = (prices...) :: Number -> _.reduce prices, add, 0
present sum()
present sum 1, 2, 3

between = (first, middle..., last) -> [first, middle, last]
present between 1, 2, 3, 4
present between 1
```

This prints `0`, `6`, `[ 1, [ 2, 3 ], 4 ]` and `[ 1, [], undefined ]`. The initial total of zero covers an empty list. With one argument to `between`, the first parameter takes it, the middle list is empty and the last parameter is `missing`. A rest parameter can also come first, as in `(earlier..., last) -> earlier`.

### Add items at both ends

```mamba
middle :: Int[] = [2, 3]
present [1, middle..., 4]
word :: String = "hey"
present [word...]
present [make Set([1, 1, 2])...]
[first, others...] = [10, 20, 30]
present first, others
```

This prints `[ 1, 2, 3, 4 ]`, `[ 'h', 'e', 'y' ]`, `[ 1, 2 ]` and `10 [ 20, 30 ]`. In a list, the dots expand an iterable such as a string or a Set. In a [pattern](/docs/basics/destructuring/), they gather the tail.

### Override a default and remove a field

```mamba
defaults = {size: "regular", milk: "oat"}
options = {size: "large"}
present {defaults..., options...}
present {options..., defaults...}

order = {id: 7, item: "latte", size: "large"}
{id, details...} = order
present id, details
```

The first two calls print `{ size: 'large', milk: 'oat' }` and `{ size: 'regular', milk: 'oat' }`. The last value for a key wins, so put customer choices after defaults. The final call prints `7 { item: 'latte', size: 'large' }`. You can now pass the details separately from the order ID.

### Forward an order to a logger

```mamba
DEFAULTS = {size: "regular", milk: "oat", sugar: 0}

placeOrder = (customer :: String, options, items...) ->
  choices = {DEFAULTS..., options...}
  lines = ("#{item} (#{choices.size}, #{choices.milk} milk)" forEvery item in items)
  {customer, choices, lines, count: items.length}

log = (args...) -> present "[cafe]", args...

order = placeOrder "Ava", {sugar: 1}, "latte", "mocha"
log order.customer, "ordered", order.count, "drinks"
log line forEvery line in order.lines
present order.choices
```

The logger prints `[cafe] Ava ordered 2 drinks`, then `[cafe] latte (regular, oat milk)` and `[cafe] mocha (regular, oat milk)`. The final record is `{ size: 'regular', milk: 'oat', sugar: 1 }`. The logger gathers its arguments, adds a prefix and spreads the original arguments into `present`.

### What changed in the second budget?

Sera gets a higher quote for the same work. She wants to compare both quotes tomorrow. Build a new record so she can still read the first one.

```mamba
original = {passes: 200, service: 25}
revised = {original..., service: 35}
bill = ({passes, service}) -> passes * service
present bill original
present bill revised
present original.service
```

You should see `5000`, `7000` and `25`. Reverse the order inside the second record to `{service: 35, original...}`. Which quote wins? Spread copies the top level. If both budgets contain the same list of invoices, editing an invoice in that list can still affect both.

In [Rallying the Villagers](/learn/11-1-rallying-the-villagers/), explain the $2,000 difference before calculating how much the guild has left.

## Where it breaks

**Put the dots last.** Both parsers reject `{...a}` and `f ...args`. The fast parser reports MS1128 for the record and MS1125 for the call. Write `{a...}` and `f args...`. A single pattern can gather the rest only once, so `{a..., b...} = record` fails with MS1302.

**A copy still shares nested records.** Predict what happens to the original player's health when each copy changes.

```mamba
player = {name: "Ava", stats: {hp: 10}}
shared = {player..., name: "Bo"}
separate = {player..., stats: {player.stats...}}
deep = _.cloneDeep player
shared.stats.hp = 0
present player.name, player.stats.hp
present separate.stats.hp, deep.stats.hp
```

This prints `Ava 0` and `10 10`. The new name belongs to `shared`, but both records point at the same `stats`. Copy the inner record too when you intend to change it. For a deeper tree of plain records and lists, the [standard library](/docs/basics/standard-library/) offers `_.cloneDeep`. The same sharing rule applies to items inside a copied list.

**Handle absent lists.** `{nothing..., a: 1}` produces `{a: 1}`. In a list, `[nothing...]` throws a `TypeError`. Use `[(items orElse [])...]` if an absent list should contribute zero items.

**One list counts as one argument.**

```mamba
collect = (items...) -> items
scores :: Int[] = [7, 12, 9]
present collect scores
present collect scores...
```

This prints `[ [ 7, 12, 9 ] ]` and `[ 7, 12, 9 ]`. The extra pair of brackets in the first result is the rest parameter gathering its one argument.

**Braces decide which values belong to the record.**

```mamba
collect = (args...) -> args
rest :: Int[] = [2, 3]
present collect a: 1, rest...
present collect {a: 1, rest}
present {a: 1, rest...}
```

These print `[ { a: 1 }, 2, 3 ]`, `[ { a: 1, rest: [ 2, 3 ] } ]` and `{ '0': 2, '1': 3, a: 1 }`. The first call passes three arguments. The second passes one record holding the list. Spreading that list into a record instead gives each position a key. Index keys appear first.

**Capture arguments explicitly.** A nested `=>` function has its own `arguments`. Give the outer function a rest parameter to keep the outer arguments available.

```mamba
innerCount = -> (=> arguments.length)()
outerCount = (args...) -> (=> args.length)()
present innerCount(1, 2), outerCount(1, 2)
```

This prints `0 2`. The nested calls receive zero arguments. The outer calls each receive two.

## In the course

- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) covers function parameters and closures.
- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) explores what a copy shares.

## Go deeper

- [Destructuring](/docs/basics/destructuring/), [Functions and defaults](/docs/basics/functions-and-defaults/), [Arrays and slicing](/docs/basics/arrays-and-slicing/) and [Objects](/docs/basics/objects/)
- [Object rest and spread](/docs/reference/#object-rest-and-spread) and [Program structure](/docs/reference/#program-structure)
- [Smooth MambaScript, chapter 03, Functions](/book/03-functions/)
- [You Don't Know JS, ES6 & Beyond, chapter 2, Syntax](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md) by Kyle Simpson, CC BY-NC-ND 4.0
- MDN on [spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) and [rest parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters)
