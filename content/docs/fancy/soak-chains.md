---
title: Soak chains
section: docs
tier: fancy
description: Reach through a chain of properties, calls and indexes that might be empty with ?. and friends, give a fallback with orElse, and fill a gap with ?=; the whole chain stops the moment a soak finds nothing.
sessions: [3.3, 3.7, 4.2]
go-deeper: ["MDN: Optional chaining — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining", "Book: 04 Data Structures", "Reference: Existence"]
---
# Soak chains

A *soak* is a question mark placed before a property access, an index or a call: `order.customer?.address`.
It means "if what is on the left is `nothing` or `missing`, stop here and give `missing`; otherwise carry
on". Soaks can be chained, `a?.b?.c?()`, and combined with `orElse` for a fallback value and with `?=` to
fill an empty slot. One soak reads as a sentence: "the customer's address, if there is a customer". A
chain of four is a sentence with four "if there is" clauses in it, which is why the style guide allows one
soak per expression and asks for a comment above anything longer.

> **If you already know JavaScript:** `a?.b` is optional chaining, `a orElse b` (or `a ? b`) is the
> nullish coalescing `a ?? b`, and `a ?= b` fills a gap like `a ??= b`. For a bare undeclared name, the compiler can also emit a `typeof` guard. A typo can therefore look like a missing value. Check the spelling before adding a fallback.

## Syntax

| Form | Meaning |
|---|---|
| `a?.b` | `a.b`, or `missing` when `a` is `nothing` or `missing` |
| `a?[i]` | `a[i]`, or `missing` when `a` is empty |
| `f?()` | call `f` only when `f` is a function; `missing` otherwise |
| `a?.b.c.d` | after one soak, the *rest of the chain* is skipped too when `a` is empty |
| `a orElse b`, `a ? b` | `a`, unless `a` is `nothing` or `missing`, then `b` |
| `a ?= b` | assign `b` to `a` only when `a` is `nothing` or `missing` |
| `a?` , `a exists` | true when `a` is neither `nothing` nor `missing` (the question mark alone) |

`0`, `''` and `no` are real values to a soak: only `nothing` and `missing` count as empty.

## Readable alternative

Name the intermediate value. Two short lines with one soak each say the same thing as a chain, and each
name tells the reader what was being looked for.

```mamba
order = {customer: {address: nothing}}
# fancy: soak-chains: two soaks in a row, each one stops the chain when its left side is empty (https://mambascript.org/docs/fancy/soak-chains)
city = order.customer?.address?.city orElse 'unknown'
present city

# the plain form says the same thing
address = order.customer?.address
city = address?.city orElse 'unknown'
present city
```
It prints `unknown` twice. Set the address to a record with a `city` field and check that both versions print the same city.

## Is the quest title optional?

In [Casting on the World](/learn/3-5-casting-on-the-world/), a selector can return `nothing`. Imagine a page where the announcement banner appears only on festival days. Model the two days with a record and an empty result.

```mamba
bannerText = (element) -> element?.textContent orElse 'No announcements'
present bannerText nothing
present bannerText textContent: 'Guild meeting at dusk'
present bannerText textContent: ''
```

Expect `No announcements`, then `Guild meeting at dusk`, then a blank line. The third banner exists and deliberately contains an empty string. Try replacing `orElse` with `or`. Which line changes?

The quest form itself must exist for the page to work. If its selector returns `nothing`, check the ID and when the script runs. A silent fallback there would hide the mistake.

## Examples

```mamba
order = {customer: {address: {city: 'Lagos'}}}
walkIn = {customer: nothing}
present order.customer?.address?.city
present walkIn.customer?.address?.city
attempt
  present walkIn.customer.address.city
onFail e
  present e.message
```
It prints `Lagos`, `undefined` and then `Cannot read properties of null (reading 'address')`: the
soaked line survives the missing customer, the plain line throws.

```mamba
handlers = {onSave: -> 'saved'}
present handlers.onSave?()
present handlers.onCancel?()
notAFunction = {onSave: 3}
present notAFunction.onSave?()
```
It prints `saved`, `undefined`, `undefined`. A soaked call checks that the value is a function before
calling it, so an optional callback costs one line and no `if`.

```mamba
zero = 0
empty = ''
present [zero orElse 5, empty orElse 'default', zero or 5, empty or 'default']
```
It prints `[ 0, '', 5, 'default' ]`. `orElse` only steps in for `nothing` and `missing`; `or` steps in for
anything false, which is the wrong tool when `0` or an empty string is a real answer.

```mamba
settings = {retries: 0}
settings.retries ?= 3
settings.timeout ?= 30
present settings
cache = {}
cache.players ?= {}
cache.players.Ada ?= {level: 1}
cache.players.Ada.level += 1
present cache
```
It prints `{ retries: 0, timeout: 30 }` and `{ players: { Ada: { level: 2 } } }`. `?=` kept the real
`0` and filled only the absent `timeout`; the second block builds nested structure one guarded step at a
time, the shape every "count things into a map" loop in the course takes.

```mamba
first = (list) -> list?[0] orElse 'empty'
present [first([9, 8]), first(nothing), first([])]
```
It prints `[ 9, 'empty', 'empty' ]`. `list?[0]` is `missing` both when there is no list and when the list
has no first element, and `orElse` turns both into the same answer.

## Where it breaks

**One soak protects the whole rest of the chain, not just the next step.** `walkIn.customer?.address.city`
has no soak after `address`, yet it does not throw when the customer is empty: the first soak skips
everything to its right. The flip side is that the soak does *not* protect you when the customer exists
but has no address. Put the soak where the gap can actually be.

```mamba
walkIn = {customer: nothing}
noAddress = {customer: {address: nothing}}
present walkIn.customer?.address.city
attempt
  present noAddress.customer?.address.city
onFail e
  present e.message
present noAddress.customer?.address?.city
```
It prints `undefined`, then `Cannot read properties of null (reading 'city')`, then `undefined`.

**`or` is not `orElse`.** `count or 10` replaces a real `0`; `count orElse 10` keeps it. The same goes
for `''` and `no`. Use `or` for "either of these is true" and `orElse` for "this, unless it is empty".

```mamba
count = 0
present count or 10
present count orElse 10
```
It prints `10` and then `0`.

**A soaked call on something that is not a function quietly does nothing.** `onSave?()` when `onSave`
is a number gives `missing` and moves on, which hides a bug where you expected an error. Soak a call only
when the function is genuinely optional.

**`?=` fills a gap whenever the current value is `nothing` or `missing`.** The second `options ?= …` below does nothing, because the
first one already put a value there. `?=` on a name the file never assigned is accepted (the compiler
declares the name for you); its cousin `or=` is not, and the error it gives mentions `?=`.

```mamba
options = nothing
options ?= {theme: 'dark'}
options ?= {theme: 'light'}
present options
```
It prints `{ theme: 'dark' }`: the second `?=` found a value and left it alone.

**A skipped access yields `missing`.** When the access succeeds, it can still read a property whose value is `nothing`. Every skipped step produces `undefined`, even when the
value that stopped the chain was `null`. Compare with `exists` or `orElse`, which treat both the same,
and not with `is nothing`.

## In the course

- 3.3 The Proving Grounds ([/learn/3-3-the-proving-grounds/](/learn/3-3-the-proving-grounds/)): try `counts[key] ?= 0` before incrementing a new counter. Explain why it keeps an existing zero.
- 3.7 Words instead of symbols ([/learn/3-7-words-instead-of-symbols/](/learn/3-7-words-instead-of-symbols/)):
  `nothing`, `missing`, `exists` and `orElse`.
- 4.2 The Waiting Room ([/learn/4-2-the-waiting-room/](/learn/4-2-the-waiting-room/)): reading a
  response body that may not be there, `body?.error?.message orElse 'no details'`.

## Go deeper

- MDN: [Optional chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining)
  and [Nullish coalescing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing),
  the modern spellings of what a soak and `orElse` compile to.
- Smooth MambaScript, chapter 04 Data Structures ([/book/04-data-structures/](/book/04-data-structures/)):
  looking things up in objects that may not have them.
- Reference: [Existence](/docs/reference/#existence) for the compiled form of every operator here;
  [the style guide](/docs/reference/style-guide/) on one soak per expression.
- Basics: [Values and types](/docs/basics/values-and-types/) for `nothing` and `missing`;
  [Objects](/docs/basics/objects/) for the plain property access a soak guards.
