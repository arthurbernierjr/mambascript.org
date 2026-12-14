---
title: Types and coercion
section: docs
tier: hard-parts
description: The seven primitive types and objects, how a value silently becomes another kind when an operator asks, which values count as false, and why there is only one way to compare.
sessions: [3.1, 3.3, 9.3]
go-deeper: ["YDKJS: Types & Grammar (1st ed.) ch1–ch4 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/README.md", "MDN: Equality comparisons and sameness — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness", "Book: 02 Basic MambaScript"]
---
# Types and coercion

Every value in a program has a *type*: it is a number, a piece of text, a truth value, and so on. At runtime a variable can hold a value of one type now and another later. An annotation lets the compiler check assignments before the code runs. *Coercion* is what happens when an operator receives a value of the wrong type and converts it rather than complaining: `'5' - 2` gives `3` because `-` wants numbers, and `'5' + 2` gives `'52'` because `+` prefers text. These conversions follow fixed rules, and the rules are learnable. MambaScript removes the single worst source of confusion, the loose equality operator, and keeps the rest exactly as the engine defines them, so that what you learn here is what every browser and server does.

> **If you already know JavaScript:** the types, `typeof`, truthiness, `ToNumber`/`ToString`/`ToPrimitive` and relational comparison are JavaScript's. `is`/`isnt` are `===`/`!==`; even the `==` spelling compares strictly. The existence check `x?` compiles to a nullish test. `"#{x}"` compiles to `'' + x`, so interpolation asks `valueOf` first, where a template literal would call `toString`. Chained comparisons `a > b > c` mean `a > b and b > c`.

## Syntax

| Form | Meaning |
|---|---|
| `typeof v` | the type name: `'string'`, `'number'`, `'bigint'`, `'boolean'`, `'undefined'`, `'symbol'`, `'object'`, `'function'` |
| `a is b`, `a isnt b` | strict equality: same type and same value, no conversion |
| `Object.is a, b` | like `is`, except `NaN` equals itself and `0` differs from `-0` |
| `x?` | `x` is neither `nothing` nor `missing` |
| `a ? b`, `a orElse b` | `a` unless it is `nothing` or `missing`, then `b` |
| `String v`, `Number v`, `Boolean v` | explicit conversion to each primitive type |
| `not not v` | explicit conversion to a truth value |
| `a < b < c` | chained comparison: `a < b and b < c`, each operand read once |
| `'k' of o`, `o has 'k'`, `x in list` | key membership (two spellings) and array membership |

## Examples

```mamba
# the seven primitive types and object; nothing's historical oddity
present typeof 'text', typeof 42, typeof 42n, typeof yes
present typeof missing, typeof Symbol('tag'), typeof {}, typeof (->)
present typeof nothing
isNull = (v) -> not v and typeof v is 'object'
present isNull(nothing), isNull({}), isNull(0)
```
Prints `string number bigint boolean`, then `undefined symbol object function`, then `object` (the famous exception: `typeof nothing` claims to be an object), then `true false false`.

```mamba
# is compares strictly; nothing is converted
present '1' is 1
present nothing is missing
present 0 isnt ''
present [] is []
list = [1]
present list is list
```
Prints `false`, `false`, `true`, `false`, `true`. Primitives compare by value; objects compare by identity, so two separate empty arrays are not the same array.

```mamba
# + is the odd one out: a string on either side means concatenation
present 1 + '2'
present '3' - 1
present '3' * '4'
present yes + 1
present '5' + 3 - 2
present +'3' + +'4'
```
Prints `12`, `2`, `12`, `2`, `51` and `7`. `'5' + 3` is `'53'`, then `'53' - 2` is `51`: left to right, one operator at a time. Unary `+` is the explicit "make this a number".

```mamba
# The falsy primitive values include BigInt zero.
falsy = [missing, nothing, no, 0, -0, 0n, NaN, '']
present falsy.some Boolean
truthy = ['0', 'false', ' ', [], {}, -1, Infinity]
present truthy.every Boolean
present [0, 1, '', 'a', nothing].filter Boolean
```
Prints `false`, `true` and `[ 1, 'a' ]`. The string `'0'`, the string `'false'` and an empty array are all truthy; `filter Boolean` is the idiom for dropping the falsy ones.

```mamba
# a realistic one: validating an order form, where every field arrives as text
parsePrice = (text) ->
  return nothing unless text? and text.trim() isnt ''
  value = Number text
  return nothing unless Number.isFinite value
  value

readQuantity = (text) ->
  n = parseInt text, 10
  if Number.isInteger(n) and n > 0 then n otherwise nothing

form = {price: ' 12.50 ', quantity: '3 bags', coupon: ''}
price = parsePrice form.price
quantity = readQuantity form.quantity
coupon = form.coupon or 'none'
present [price, quantity, coupon]
present parsePrice ''
present parsePrice '12abc'
total = if price? and quantity? then price * quantity otherwise 0
present total
```
Prints `[ 12.5, 3, 'none' ]`, `null`, `null` and `37.5`. `Number ''` would give `0` (a trap), so the empty case is tested first; `parseInt` stops at the first bad character, which is what you want for `'3 bags'` and not what you want for a price.

## The types

There are seven *primitive* types, string, number, bigint, boolean, undefined (`missing`), symbol and null (`nothing`), and one compound type, object, which includes arrays, functions, dates, regular expressions, maps and everything else you can put a property on. `typeof` names them, with two quirks worth memorising: `typeof nothing` is `'object'` (a bug from the first version of the engine that can never be fixed), and `typeof` of a function is `'function'` even though functions are objects.

Arrays are objects, so `typeof [1, 2]` is `'object'`; use `Array.isArray`. For the full picture of what an object is, `Object::toString.call v` yields a tag such as `'[object Array]'`, `'[object Null]'` or `'[object Date]'`, which is the reliable way to tell built-in kinds apart.

Values of a primitive type copy by value: `b = a` then `b += 1` leaves `a` alone. Objects copy by reference: two variables can point at the same array, and a function that receives an array receives the reference, so `arr.length = 0` empties the caller's array while `arr = [0]` only rebinds the local name.

Primitives borrow methods from a wrapper object for the duration of one call (`'abc'.toUpperCase()`, `(255).toString 16`) without becoming objects. Creating the wrappers yourself with `make String 'x'` or `make Boolean no` is almost always a mistake: `typeof` says `'object'`, `is` no longer matches the primitive, and a `Boolean` object wrapping `no` is truthy.

## Coercion, rule by rule

**To string.** `String v` and the `+` operator with a string operand. Numbers print as expected (`1e21` becomes `'1e+21'`), `nothing` is `'null'`, `missing` is `'undefined'`, arrays join their elements with commas and drop `nothing` and `missing` inside (`String [1, [2, 3]]` is `'1,2,3'`, `String [nothing]` is `''`), and a plain object is `'[object Object]'` unless it defines `toString`.

**To number.** `Number v`, unary `+`, and every arithmetic operator except `+`. `'42'` and `'  42  '` become `42`; `''` and `'   '` become `0` (the trap); `'42px'` becomes `NaN`; `yes` is `1`, `no` is `0`; `nothing` is `0` but `missing` is `NaN`; `'0x10'` is `16`. An ordinary array first becomes text. For instance, `[5]` becomes `'5'` and converts to `5`, while `[1, 2]` becomes `'1,2'` and converts to `NaN`. `parseInt` and `parseFloat` are different animals: they read the longest numeric prefix and ignore the rest, which is why `parseInt '42px'` is `42` and why you always pass the radix (`parseInt text, 10`).

**To boolean.** The falsy list above is the complete rule. Nothing else is falsy: not `'0'`, not `[]`, not `{}`, not a function. `if value` tests this conversion; `not not value` and `Boolean value` make it explicit.

**Objects to primitives.** When an object meets an operator, the engine asks it for a primitive. For `+` and arithmetic the hint is "default" or "number", and the object's `valueOf` is tried first, then `toString`; for `String v` the hint is "string" and `toString` goes first. An object may answer both questions differently, and `Symbol.toPrimitive` can take over both.

```mamba
priced = {valueOf: -> 40, toString: -> 'forty'}
present priced + 2
present String priced
present "#{priced}"
```
Prints `42`, `forty` and `40`. The last line is the MambaScript-specific wrinkle: `"#{x}"` compiles to `'' + x`, so interpolation asks with the "default" hint and gets `valueOf`. A tagged template passes the original object to the tag, which chooses whether to convert it.

**Relational comparison.** `<`, `>`, `<=`, `>=` compare two strings alphabetically (by character code, so `'10' < '9'` is `yes` and `'B' < 'a'`) and anything else as numbers (`'42' < 50`). A comparison involving `NaN` is false in every direction, so `'x' < 1`, `'x' > 1` and `'x' >= 1` are all `no`. `nothing >= 0` is `yes` because `nothing` becomes `0` for relational operators. The default `sort` compares as strings: `[10, 9, 1].sort()` gives `[1, 10, 9]`; always pass a comparator for numbers.

**`and` / `or` return an operand, not a boolean.** `'left' and 'right'` is `'right'`; `0 and 'x'` is `0`; `'' or 'default'` is `'default'`. This is why `name = input or 'anon'` works, and also why it replaces `0` and `''`. The existential default `input ? 'anon'` (or `input orElse 'anon'`) replaces only `nothing` and `missing`, so `0 ? 5` is `0`.

## Why there is no loose equality

Other languages in this family have a second equality operator that converts before comparing. Its rules are not transitive (`'' == '0'` is false while `0 == ''` and `0 == '0'` are both true), depend on the order of eight sub-rules, and let `[] == false` and `[1, 2] == '1,2'` be true. MambaScript does not have it. `is` is always strict, `isnt` is its negation, and the only "loose" test the language offers is `x?`, which uses a `!= null` check: it is `yes` for every value except `nothing` and `missing`.

If a lesson is specifically about the loose rules, embedded JavaScript in backticks runs them: `` `'1' == 1` `` is `yes`. Nothing else in a MambaScript program will ever coerce for equality.

`Object.is` is the third kind of sameness. It agrees with `is` except for two values: `Object.is NaN, NaN` is `yes` where `NaN is NaN` is `no`, and `Object.is 0, -0` is `no` where `0 is -0` is `yes`. `Array::includes`, `Map` and `Set` use a fourth, "same value zero", which finds `NaN` and treats `0` and `-0` as equal; `indexOf` uses strict equality and cannot find `NaN`.

## Where it breaks

**`NaN` is not equal to itself.** `notANumber is notANumber` is `no`; `[NaN].indexOf NaN` is `-1`. Test with `Number.isNaN v` (no conversion) rather than the global `isNaN`, which converts first and reports `isNaN 'text'` as `yes`.

```mamba
notANumber = 2 / 'two'
present typeof notANumber
present notANumber is notANumber
present Number.isNaN notANumber
present Number.isNaN 'text'
present isNaN 'text'
present [NaN].includes NaN
present [NaN].indexOf NaN
```
Prints `number`, `false`, `true`, `false`, `true`, `true`, `-1`.

**Chained comparisons mean what they say, which is not what the symbols mean elsewhere.** `3 > 2 > 1` is `yes` in MambaScript because it is `3 > 2 and 2 > 1`. In JavaScript the same characters give `no`: `3 > 2` is `true`, which becomes `1`, and `1 > 1` is false. Read `a < b < c` as the mathematical statement; it is compiled that way, with `b` evaluated once.

**`+` with a string anywhere concatenates everything after it.** `1 + 2 + '3'` is `'33'` but `'1' + 2 + 3` is `'123'`. Convert first (`Number text`) when adding numbers that arrived as text.

**Interpolation is not `toString`.** As shown above, `"#{x}"` asks `valueOf` first. For an object with a custom `Symbol.toPrimitive`, interpolation passes the hint `'default'` where `String x` passes `'string'`. When the text form matters, write `String x` or call the method you mean.

**`Number ''` is `0`, and `Number nothing` is `0`.** A blank input field and `nothing` both convert to zero. `Number missing` produces `NaN`. Check `text.trim() isnt ''` and `value?` before converting, as the order form above does.

**`parseInt` reads a prefix and turns its argument into a string first.** `parseInt 0.0000005` is `5`, because the number prints as `5e-7`. `['1', '7', '11'].map parseInt` gives `[1, NaN, 3]`, because `map` passes the index as the radix. Use `.map Number` for a plain conversion.

**Symbols refuse implicit conversion.** `sym + ''` throws a `TypeError`; `String sym` gives `'Symbol(tag)'`.

**`in` is array membership, `of` and `has` are key membership.** `2 in [1, 2, 3]` is `yes`; `'k' of obj` and `obj has 'k'` ask about keys, including inherited ones. Mixing them up is silent, because both return a boolean.

**JSON is a conversion with its own rules.** `JSON.stringify` drops `missing`, functions and symbols from objects, turns them into `null` inside arrays, and writes `Infinity` and `NaN` as `null`; `toJSON` on an object replaces what it sees. Do not expect a round trip to preserve them.

## In the course

- 3.1 Mana Basics (Variables, Data Types, Operators, and Control Flow): the primitive types, objects and how a program picks a road — /learn/3-1-mana-basics/
- 3.3 The Proving Grounds (Destructuring, copying, counting, and three problems without a net): honest copies, by value and by reference — /learn/3-3-the-proving-grounds/
- 9.3 Trial of Wits (Algorithm Patterns and Whiteboard Practice): the "what does this print?" questions, and why the answer is always a rule — /learn/9-3-trial-of-wits/
- Unit 3 addition, "Types and coercion" (`is` is strict, truthiness, `NaN`, why `==` compares strictly): this page is its reading.

## Go deeper

- You Don't Know JS: Types & Grammar, 1st edition, chapters 1 to 4 (types, values, natives, coercion) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/README.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapters; the explanations and code here are original.
- MDN: Equality comparisons and sameness — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness
- Smooth MambaScript, chapter 2, Basic MambaScript — /book/02-basic-mambascript/
- Reference: Operators, and Values — /docs/reference/#operators, /docs/reference/#values
- Related pages: /docs/basics/values-and-types/, /docs/basics/comparisons/, /docs/basics/booleans/, /docs/fancy/chained-comparisons/, /docs/hard-parts/numbers-and-precision/
