---
title: Rest and spread
section: docs
tier: basics
description: Three dots after a name either gather the values that were left over into one list or record, or pour a list or record out into separate values.
sessions: [3.2, 3.3]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Spread syntax — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax", "Book: 03 Functions"]
---
# Rest and spread

Three dots after a name do one of two jobs, depending on where they stand. In a place that *receives* values (a parameter list, or a pattern that takes a value apart) the dots **gather**: `(items...) ->` collects every argument into one list called `items`, and `{id, rest...} = user` collects every member the pattern did not name into a record called `rest`. In a place that *supplies* values (a call, a list, a record) the dots **pour out**: `Math.max scores...` hands each number of `scores` to `Math.max` as a separate argument, `[a..., b...]` joins two lists, and `{defaults..., size: 2}` copies every member of `defaults` into a new record and then sets `size`. The first job is called rest; the second, spread.

> **If you already know JavaScript:** these are rest parameters, spread arguments, array spread, object spread (`Object.assign({}, …)`) and object rest (a helper that copies the keys not named); the dots go *after* the expression (`args...`), and `{...a}` or `...args` is an error with a hint. A list spread uses `Array.from`, so sets, maps and other iterables spread too.

## Syntax

| Form | Where | Meaning |
|---|---|---|
| `(items...) -> …` | parameters | gather every argument into the list `items` |
| `(label, items...) -> …` | parameters | the first argument is `label`, the rest is `items` (also `(first..., last)` and `(a, mid..., z)`) |
| `f list...` | a call | pour `list` out as separate arguments |
| `[a..., b...]`, `[1, list..., 4]` | a list | join lists; anything iterable (a string, a `Set`) spreads too |
| `{record..., key: value}` | a record | copy the members of `record`, then set `key`; later members win |
| `[first, others...] = list` | a pattern | gather the leftover items into `others` ([Destructuring](/docs/basics/destructuring/)) |
| `{id, rest...} = record` | a pattern | gather the members not named into `rest` |
| `({id, rest...}) -> …`, `forEvery {n, rest...} in list` | parameters, loops | the same pattern anywhere a value is taken apart |

A spread copies one level: the new list or record holds the same inner values as the old one, not copies of them. Object rest collects the remaining own enumerable string keys. Numeric index keys can appear before other keys even when written later.

## Examples

```mamba
sum = (numbers...) -> numbers.reduce ((a, b) -> a + b), 0
present sum()
present sum 1, 2, 3
```
Prints `0` and `6`. `numbers` is a list however many arguments arrive, including none.

```mamba
scores = [7, 12, 9]
present Math.max scores...
tag = (label, items...) -> "#{label}: #{items.join ', '}"
present tag "potions", "red", "blue"
between = (first, middle..., last) -> [first, middle, last]
present between 1, 2, 3, 4
present between 1
```
Prints `12`, `potions: red, blue`, `[ 1, [ 2, 3 ], 4 ]` and `[ 1, [], undefined ]`. A spread feeds a list to a function that wants separate values; a rest may sit at the end, the start or the middle of the parameters, and gathers whatever is left (possibly nothing).

```mamba
a = [2, 3]
present [1, a..., 4, [5]...]
word = "hey"
present [word...]
present [make Set([1, 1, 2])...]
[first, others...] = [10, 20, 30]
present first, others
```
Prints `[ 1, 2, 3, 4, 5 ]`, `[ 'h', 'e', 'y' ]`, `[ 1, 2 ]`, then `10 [ 20, 30 ]`. In a list the dots join; a string spreads into its characters and a `Set` into its members; in a pattern they gather the tail.

```mamba
player = {name: "Ava", level: 3, stats: {hp: 10}}
promoted = {player..., level: 4}
present promoted, player.level
present {level: 9, player...}
defaults = {theme: "dark", size: 12}
present {defaults..., size: 14}
present {nothing..., a: 1}
{name, rest...} = player
present name, rest
```
Prints `{ name: 'Ava', level: 4, stats: { hp: 10 } } 3`, then `{ level: 3, name: 'Ava', stats: { hp: 10 } }`, `{ theme: 'dark', size: 14 }`, `{ a: 1 }`, and `Ava { level: 3, stats: { hp: 10 } }`. A record spread makes a changed copy and leaves the original alone; whichever member comes later wins, so put the overrides after the spread; spreading `nothing` adds nothing; a rest in a pattern keeps what the pattern did not name.

```mamba
DEFAULTS = {size: "regular", milk: "oat", sugar: 0}

placeOrder = (customer, options, items...) ->
  choices = {DEFAULTS..., options...}
  lines = ("#{item} (#{choices.size}, #{choices.milk} milk)" forEvery item in items)
  {customer, choices, lines, count: items.length}

log = (args...) -> present "[cafe]", args...

order = placeOrder "Ava", {sugar: 1}, "latte", "mocha"
log order.customer, "ordered", order.count, "drinks"
log line forEvery line in order.lines
present order.choices
```
Prints `[cafe] Ava ordered 2 drinks`, `[cafe] latte (regular, oat milk)`, `[cafe] mocha (regular, oat milk)`, then `{ size: 'regular', milk: 'oat', sugar: 1 }`. The order takes any number of drinks after the fixed arguments; the options are merged over the defaults with two spreads; the logger gathers what it is given and prints it after the `[cafe]` prefix.

## Where it breaks

**The dots go after the name, never before.** `{...a}` names the fix in its message; `f ...args` is a plain syntax error:

```text
app.mamba:2:9  SyntaxError  expected ... after o to spread it into the object, found '}'

  Inside braces a member expression can only appear as a spread (expr...); a key is a plain name, string or number.

  Fix: write o... to spread it, or give the member a key: name: o.x.
```
Write `{a...}`, `f args...`, `[list...]`.

**A spread copies one level only.** The copy holds the same inner records as the original:

```mamba
player = {name: "Ava", stats: {hp: 10}}
copy = {player...}
copy.stats.hp = 0
present player.stats.hp
copy.name = "Bo"
present player.name
```
Prints `0` and then `Ava`. Changing an inner record through the copy changes the original; changing a top-level member does not. Copy the inner record as well (`{player..., stats: {player.stats...}}`) or use `_.cloneDeep` from the [standard library](/docs/basics/standard-library/).

**Spreading `nothing` into a list fails; into a record it is harmless.** `{nothing..., a: 1}` is `{a: 1}`, but `[nothing...]` stops the program with `object null is not iterable`. When a list may be missing, give it a fallback first: `[(items orElse [])...]`.

**A pattern may gather the rest only once.** `{a..., b...} = o` is refused:

```text
app.mamba:1:8  SyntaxError  a pattern can collect the rest only once

  rest... gathers every key that the other members did not name; a second rest... would have nothing left to gather.
```

**Handing a list to a rest parameter gives a list of one list.** `total [1, 2, 3]` puts one list into `prices`; spread it:

```mamba
total = (prices...) -> prices.reduce ((a, b) -> a + b), 0
present total [1, 2, 3]
present total [1, 2, 3]...
```
Prints `01,2,3` (the number 0 joined to the list's text) and then `6`.

**A spread after a brace-less record is a separate argument.** `f a: 1, rest...` passes the record `{a: 1}` and then each item of `rest`; it does not spread into the record:

```mamba
f = (args...) -> args
rest = [2, 3]
present f a: 1, rest...
present f {a: 1, rest}
```
Prints `[ { a: 1 }, 2, 3 ]` and `[ { a: 1, rest: [ 2, 3 ] } ]`. Use braces when the list belongs inside the record, and remember that `{a: 1, rest...}` would spread the list's positions in as keys.

**`arguments` inside `=>` is not the outer function's.** A rest parameter is the readable way to get the argument list and works in both kinds of function:

```mamba
g = -> (=> arguments.length)()
h = (args...) -> (=> args.length)()
present g(1, 2), h(1, 2)
```
Prints `0 2`.

## In the course

- 3.2 Spell Crafting: Functions, Scope, Closures, and Array Methods (/learn/3-2-spell-crafting/)
- 3.3 The Proving Grounds: Destructuring, copying, counting, and three problems without a net (/learn/3-3-the-proving-grounds/)

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 2 "Syntax" (spread/rest) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Spread syntax — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax; Rest parameters — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/rest_parameters
- Smooth MambaScript: 03 Functions (/book/03-functions/)
- Basics: Destructuring (/docs/basics/destructuring/); Functions and defaults (/docs/basics/functions-and-defaults/); Arrays and slicing (/docs/basics/arrays-and-slicing/); Objects (/docs/basics/objects/)
- Reference: Object rest and spread (/docs/reference/#object-rest-and-spread); Program structure (/docs/reference/#program-structure)
