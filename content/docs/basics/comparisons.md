---
title: Comparisons
section: docs
tier: basics
description: Asking whether two values are the same, which is bigger, whether a value exists, and how to write a range check as one sentence.
sessions: [3.7, 3.15, 12.5]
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
Prints `true false`, `true true`, `false`. The text `"7"` and the number `7` are different values.

```mamba
status = "waiting"
present status isnt "paid"
present status aint "paid"
```
Prints `true` twice. Read both as "is not". Use `isnt` in your own code. You’ll also come across `aint` for a comparison between two values. Keep `aint` out of chains. In MambaScript 2.0.4, `2 isnt 3 isnt 3` checks both neighbours and gives `no`. With `aint` written twice, the second comparison takes the first answer and compares it with `3`, giving `yes`.

```mamba
level = 7
present 1 <= level <= 10
present 10 < level < 20
present 1 <= level < 5 or level > 6
```
Prints `true`, `false`, `true`. Read the first check as "between one and ten, including both ends". A call in the middle runs once.

```mamba
menu = ["tea", "cake"]
prices = {tea: 2, cake: nothing}
present "cake" in menu
present prices has "cake", prices.cake exists
present prices has "pie"
```
Prints `true`, `true false`, then `false`. Cake is on the menu and has a place in the price list. Nobody has filled in the price. Use `in` for a list item, `has` for a key and `exists` for a value. `has` also sees inherited keys.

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

present rank(95), rank(70), rank(69), rank(10)
```
Prints `gold silver bronze none`. The two scores on either side of the cut at `70` get different medals. The parentheses finish each call to `rank` before the comma so `present` gets all four answers.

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
present _.isEqual a, [1, 2]
```
Prints `false`, `true`, `true`, `true`. The last line uses `_.isEqual` from the [standard library](/docs/basics/standard-library/) to compare the contents.

**Equality is strict.** Even the older spelling `==` compares strictly. If a form gives you text and you want to compare numbers, convert it first.

```mamba
input = "7"
present input is 7
present Number(input) is 7
present String(7) is input
```
Prints `false`, `true`, `true`.

**Two pieces of text sort character by character.** Look at what happens when you compare two scores from a form.

```mamba
first = "10"
second = "2"
present first < second
present Number(first) < Number(second)
```
Prints `true` then `false`. The character `"1"` comes before `"2"`, but the number ten is bigger than two.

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

**Lists have keys too.** `["tea"] has "length"` is `yes` because the list has a length. `"length" in ["tea"]` is `no` because the only item is `"tea"`. See [Words instead of symbols](/docs/basics/words-instead-of-symbols/).

## Does the last second count?

Your recording has a five-minute limit. The clock reads exactly 5:00. Would you cut the last sentence? Assume you’ve already measured a whole number of seconds. Exclude empty recordings and let the last second count.

```mamba
fits = (seconds :: Int) -> 0 < seconds <= 300

present fits 255
present fits 300
present fits 301
```

The results are `true`, `true` and `false`. The left comparison excludes zero. The right one lets a recording finish exactly at 300 seconds. Change `<=` to `<` and run the same three calls. Which answer changed? Now try zero. A valid duration can’t tell you whether the speaker explained how the app works.

## In the course

- [12.5 Coronation Day](/learn/12-5-coronation-day/) gives you five minutes to demonstrate a saved lesson.

- [3.7 Words instead of symbols](/learn/3-7-words-instead-of-symbols/) — `is`, `isnt`, `and`, `or`, `not`, `has`, `yes`/`no`, `nothing`/`missing`, `make`, `areYouA`
- [3.15 Types and coercion](/learn/3-15-types-and-coercion/) — `is` is strict, truthiness, `NaN`, why `==` also compares strictly

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 4 "Coercion" (loose and strict equality) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch4.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Strict equality — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality; Nullish coalescing — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing
- Smooth MambaScript: [02 Basic MambaScript](/book/02-basic-mambascript/)
- Fancy Stuff: [Chained comparisons](/docs/fancy/chained-comparisons/)
- The Hard Parts: [Types and coercion](/docs/hard-parts/types-and-coercion/)
- Reference: [Operators](/docs/reference/#operators)
- [Existence](/docs/reference/#existence)
