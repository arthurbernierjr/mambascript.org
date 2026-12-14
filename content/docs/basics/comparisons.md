---
title: Comparisons
section: docs
tier: basics
description: Asking whether two values are the same, which is bigger, whether a value exists, and how to write a range check as one sentence.
sessions: [3.7, 3.15]
go-deeper: ["YDKJS: Types & Grammar ch4 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch4.md", "MDN: Strict equality — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality", "Book: 02 Basic MambaScript"]
---
# Comparisons

A comparison asks a question about two values and answers `yes` or `no`. `is` asks whether they are the same value; `isnt` asks whether they differ; `<`, `>`, `<=`, `>=` compare sizes. MambaScript has one rule that saves a lot of grief: `is` never guesses. `"1" is 1` is `no`, because a piece of text and a number are different values, however alike they look. A range check can be written the way it is spoken: `1 <= level <= 10`.

> **If you already know JavaScript:** `is`/`isnt` are `===`/`!==`; the legacy `==` spelling also compiles to strict equality; `a < b < c` becomes `a < b && b < c` with `b` evaluated once; `x exists` is `x != null` (with a `typeof` guard for undeclared names); `a orElse b` is `a != null ? a : b`.

## Syntax

| Form | Question |
|---|---|
| `a is b` | the same value (for lists and records: the same one, not a copy) |
| `a isnt b`, `a aint b` | a different value |
| `a < b`, `a > b`, `a <= b`, `a >= b` | smaller, bigger, or equal |
| `low <= x <= high` | both at once; `x` is evaluated once |
| `x exists`, `x?` | `x` is neither `nothing` nor `missing` |
| `a orElse b`, `a ? b` | `a` when it exists, otherwise `b` |
| `x in list` | `x` is one of the items |
| `record has "key"`, `"key" of record` | the record has that key |
| `x areYouA Blueprint` | `x` was built from that blueprint |

Comparisons bind looser than arithmetic (`a + 1 is b` compares the sum) and tighter than `and`/`or` (`a is 1 or b is 2` reads as two tests). When in doubt, add parentheses.

## Examples

```mamba
level = 7
present level is 7, level isnt 7
present level > 5, level <= 7
present level is "7"
```
Prints `true false`, `true true`, `false`. The last line is the rule in action: the text `"7"` is not the number `7`.

```mamba
level = 7
present 1 <= level <= 10
present 10 < level < 20
present 1 <= level < 5 or level > 6
```
Prints `true`, `false`, `true`. A chained comparison reads as "between"; the middle value is looked at once even when it is a call.

```mamba
settings = {theme: nothing, volume: 0}
present settings.theme exists, settings.volume exists, settings.font exists
present settings.theme orElse "dark"
present settings.volume orElse 10
present settings.font orElse "mono"
```
Prints `false true false`, `dark`, `0`, `mono`. `exists` and `orElse` only care about `nothing` and `missing`; a real `0` is kept.

```mamba
rank = (score) ->
  if score >= 90 then "gold"
  otherwise if 70 <= score < 90 then "silver"
  otherwise if 50 <= score < 70 then "bronze"
  otherwise "none"

present rank 95, rank 70, rank 69, rank 10
```
Prints `gold silver bronze none`. Each test reads as the band it describes.

```mamba
players = [
  {name: "Ava", level: 7, guild: "Night Owls"}
  {name: "Bo", level: 12, guild: nothing}
  {name: "Cy", level: 3, guild: "Night Owls"}
]

eligible = (player, minLevel) ->
  player.level >= minLevel and player.guild exists

forEvery player in players
  guild = player.guild orElse "no guild"
  status = if eligible player, 5 then "eligible" otherwise "not yet"
  present "#{player.name} (#{guild}): #{status}"

present players[0] is players[0], players[0] is {name: "Ava", level: 7, guild: "Night Owls"}
```
Prints `Ava (Night Owls): eligible`, `Bo (no guild): not yet`, `Cy (Night Owls): not yet`, then `true false`. The last line shows that a record is only `is`-equal to itself, never to a look-alike.

## Where it breaks

**`is` compares values for numbers, text and booleans, but identity for lists and records.** Two lists built separately are never `is`-equal, even with the same contents:

```mamba
present [1, 2] is [1, 2]
present "ab" is "a" + "b"
a = [1, 2]
b = a
present a is b
present JSON.stringify([1, 2]) is JSON.stringify([1, 2])
```
Prints `false`, `true`, `true`, `true`. JSON text matches for these simple lists. Serialization can drop fields or reflect key order. Compare the parts directly or use `_.isEqual` from the [standard library](/docs/basics/standard-library/).

**There is no loose comparison.** If you have seen another language answer `yes` to `"1" == 1`, forget it here: `==` compiles to the exact test. Convert first:

```mamba
input = "7"
present input is 7
present Number(input) is 7
present String(7) is input
```
Prints `false`, `true`, `true`.

**`NaN` is not equal to anything, including itself.** Use `Number.isNaN`:

```mamba
bad = Number "seven"
present bad is NaN
present Number.isNaN bad
```
Prints `false` then `true`.

**`exists` and `or` answer different questions.** `or` treats `0`, `""` and `no` as absent too:

```mamba
volume = 0
present volume or 10
present volume orElse 10
present volume exists
```
Prints `10`, `0`, `true`. For "was a value given?", use `exists` and `orElse`; for "is it a `yes`-like value?", use `or`.

**A chain with `is` compares neighbours, not all three.** `a is b is c` means `a is b and b is c`, which is what you want; but `a < b > c` means `a < b and b > c`, which says nothing about `a` and `c`. Mixed chains belong in the [Fancy tier](/docs/fancy/chained-comparisons/) with a comment above them.

**A record and a list each have their own membership word.** `"tea" in prices` asks whether `"tea"` is an item of `prices`; for a record's keys the question is `prices has "tea"`. Mixing them up can silently change the question. For example, a list can have a `length` key without containing the string `"length"`. See [Words instead of symbols](/docs/basics/words-instead-of-symbols/).

## In the course

- 3.7 Words instead of symbols: `is`, `isnt`, `and`, `or`, `not`, `has`, `yes`/`no`, `nothing`/`missing`, `make`, `areYouA` (/learn/3-7-words-instead-of-symbols/)
- 3.15 Types and coercion: `is` is strict, truthiness, `NaN`, why `==` also compares strictly (/learn/3-15-types-and-coercion/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 4 "Coercion" (loose and strict equality) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch4.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Strict equality — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality; Nullish coalescing — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- Fancy Stuff: Chained comparisons (/docs/fancy/chained-comparisons/); The Hard Parts: Types and coercion (/docs/hard-parts/types-and-coercion/)
- Reference: Operators (/docs/reference/#operators); Existence (/docs/reference/#existence)
