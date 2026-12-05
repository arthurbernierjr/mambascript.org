---
title: Booleans
section: docs
tier: basics
description: The two answers yes and no, the words that combine them, and which other values count as no when a program asks a question.
sessions: [3.1, 3.7, 3.15]
go-deeper: ["YDKJS: Types & Grammar ch4 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch4.md", "MDN: Truthy — https://developer.mozilla.org/en-US/docs/Glossary/Truthy", "Book: 02 Basic MambaScript"]
---
# Booleans

A boolean is an answer to a yes-or-no question, and MambaScript spells the two answers `yes` and `no`. Comparisons produce them (`hp > 0` is `yes` or `no`), `if` and `while` consume them, and three words combine them: `and`, `or` and `not`. For switches that are turned on or off, `on` and `off` are the same two values with friendlier names.

> **If you already know JavaScript:** `yes`/`on`/`true` compile to `true`, `no`/`off`/`false` to `false`; `and`/`or`/`not` are `&&`/`||`/`!` with the same short-circuit and operand-returning behaviour; truthiness is JavaScript's.

## Syntax

| Form | Meaning |
|---|---|
| `yes`, `on`, `true` | the positive answer |
| `no`, `off`, `false` | the negative answer |
| `a and b` (also `a also b`) | `yes` only when both are; stops at the first `no` |
| `a or b` | `yes` when either is; stops at the first `yes` |
| `not a` | the opposite answer |
| `not not a`, `Boolean(a)` | turn any value into a plain `yes` or `no` |
| `flag and= other`, `flag or= other` | update a flag in place |

When a value that is not a boolean is used as a question, exactly six values count as `no`: `no`, `0`, `""` (empty text), `nothing`, `missing` and `NaN`. Everything else counts as `yes`, including an empty list and the text `"0"`. Use `and`, `or`, `not` in prose-shaped code; the symbols `&&`, `||`, `!` compile to the same thing but the [style guide](/docs/reference/style-guide/) asks for the words.

## Examples

```mamba
present yes, no, on, off
present typeof yes
present not yes, not no
```
Prints `true false true false`, `boolean`, `false true`. The words are two values with several names; the compiled output always says `true` and `false`.

```mamba
hp = 40
hasPotion = yes
present hp > 0, hp > 50
present hp > 0 and hasPotion
present hp > 50 or hasPotion
present not hasPotion
```
Prints `true false`, `true`, `true`, `false`. Comparisons make booleans; `and`, `or`, `not` combine them.

```mamba
lights = off
lights = not lights
present lights
doorOpen = no
alarmOn = yes
present "safe" if doorOpen is no and alarmOn is yes
```
Prints `true` and then `safe`. `on`/`off` read well for switches; `not` flips one.

```mamba
canEnter = (player) ->
  player.level >= 5 and player.hp > 0 and not player.banned

present canEnter {level: 7, hp: 10, banned: no}
present canEnter {level: 7, hp: 0, banned: no}
present canEnter {level: 7, hp: 10, banned: yes}
```
Prints `true`, `false`, `false`. A function that answers a question should return a boolean and be named like a question (`canEnter`, `isEmpty`, `hasPaid`).

```mamba
orders = [
  {id: 1, paid: yes, shipped: no, items: ["tea"]}
  {id: 2, paid: no, shipped: no, items: []}
  {id: 3, paid: yes, shipped: yes, items: ["cake", "soup"]}
]

ready = (order) -> order.paid and not order.shipped and order.items.length > 0

forEvery order in orders
  status = if ready order then "ready to ship" otherwise "waiting"
  present "order #{order.id}: #{status}"

present "all paid" if orders.every (order) -> order.paid
present "some shipped" if orders.some (order) -> order.shipped
```
Prints `order 1: ready to ship`, `order 2: waiting`, `order 3: waiting`, then `some shipped` (not `all paid`, because order 2 is unpaid). `every` and `some` ask a question of a whole list.

## Where it breaks

**`and` and `or` return one of their operands, not a plain `yes` or `no`.** `1 and 2` is `2`; `0 or "fallback"` is `"fallback"`. That makes `or` a handy default, but if you need a real boolean, say so:

```mamba
present 1 and 2, 0 or "fallback", nothing or 0
present not not (1 and 2)
present Boolean(0 or "fallback")
```
Prints `2 fallback 0`, `true`, `true`. For "use this unless it is `nothing` or `missing`", prefer `orElse` (see [Comparisons](/docs/basics/comparisons/)): `or` would also replace `0` and `""`.

**Only six values are `no`-like.** An empty list, an empty record and the text `"0"` all count as `yes`:

```mamba
forEvery value in [0, "", nothing, missing, NaN, no]
  present "no-like" unless value
present not not [], not not {}, not not "0", not not "no"
```
Prints `no-like` six times, then `true true true true`. To test whether a list is empty, ask `list.length is 0`; to test for an empty record, ask `Object.keys(record).length is 0`.

**`0` and `""` are real values that happen to be `no`-like.** `if quantity` skips a quantity of zero, which may be exactly the order you wanted to see:

```mamba
quantity = 0
present "has quantity" if quantity
present "has quantity" if quantity exists
present "has quantity" unless quantity is missing
```
Prints `has quantity` twice (from the second and third lines). When the question is "was a value given?", ask `exists`; when it is "is this value non-zero?", ask `quantity isnt 0`.

**`is yes` is not the same as "truthy".** `1 is yes` is `no`, because `is` compares exact values:

```mamba
present 1 is yes, not not 1
flag = "yes"
present flag is yes, flag is "yes"
```
Prints `false true` and `false true`. Compare booleans to booleans, and write `if flag` rather than `if flag is yes` when `flag` is already a boolean.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.7 Words instead of symbols: `is`, `isnt`, `and`, `or`, `not`, `has`, `yes`/`no`, `nothing`/`missing`, `make`, `areYouA` (/learn/3-7-words-instead-of-symbols/)
- 3.15 Types and coercion: `is` is strict, truthiness, `NaN`, why there is no `==` (/learn/3-15-types-and-coercion/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 4 "Coercion" (truthy and falsy) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch4.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Truthy — https://developer.mozilla.org/en-US/docs/Glossary/Truthy; Boolean — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-coffeescript/)
- The Hard Parts: Types and coercion (/docs/hard-parts/types-and-coercion/)
- Reference: Values (/docs/reference/#values); Operators (/docs/reference/#operators)
