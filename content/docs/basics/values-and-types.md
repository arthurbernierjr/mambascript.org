---
title: Values and types
section: docs
tier: basics
description: The kinds of value a MambaScript program works with, the words for the special ones, and how to ask a value what kind it is.
sessions: [3.1, 3.15]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "YDKJS: Types & Grammar ch1 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md", "MDN: JavaScript data types — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures", "Book: 02 Basic MambaScript"]
---
# Values and types

Everything a program handles is a value: the number `42`, the text `"Ava"`, the answer `yes`, a list of orders, a function. Every value has a type, which is the kind of thing it is, and the type decides what you can do with it: you can add two numbers, you can ask a text how long it is, you can call a function. MambaScript gives the special values plain names: `yes` and `no` for the two answers, `nothing` for "there is deliberately no value here", and `missing` for "nobody has put a value here yet".

> **If you already know JavaScript:** the types are JavaScript's own (number, bigint, string, boolean, null, undefined, symbol, object, function); `yes`/`no` are `true`/`false`, `nothing` is `null` and `missing` is `undefined` (`void 0` in the output).

## Syntax

| Kind | Written as | Type name (`typeof`) |
|---|---|---|
| Number | `42`, `3.5`, `1_000_000`, `0xFF` | `number` |
| Big whole number | `9_007_199_254_740_993n` | `bigint` |
| Text (string) | `'single'`, `"double with #{value}"`, `"""heredoc"""` | `string` |
| Answer (boolean) | `yes`, `no` (also `on`, `off`, `true`, `false`) | `boolean` |
| No value, on purpose | `nothing` (also `null`) | `object` (an old quirk of the runtime) |
| No value yet | `missing` (also `undefined`) | `undefined` |
| List (array) | `[1, 2, 3]`, `["tea", "cake"]` | `object` |
| Record (object) | `{name: "Ava", level: 3}` | `object` |
| Function | `(a, b) -> a + b` | `function` |

Two questions you can ask a value: `typeof value` gives the type name as text; `value areYouA Blueprint` asks whether it was built from a given blueprint (an array `areYouA Array`, a date `areYouA Date`). Optional type annotations (`age :: Int`) are a separate feature, covered in [Structs and types](/docs/basics/structs-and-types/).

## Examples

```mamba
present typeof 42, typeof "Ava", typeof yes, typeof nothing, typeof missing
```
Prints `number string boolean object undefined`. The `object` for `nothing` is a thirty-year-old quirk of the runtime that every language built on it inherits; use `is nothing` to identify that value exactly. The `exists` check excludes both `nothing` and `missing`.

```mamba
order = {item: "tea", quantity: 2, paid: no, note: nothing}
present typeof order
present typeof order.item, typeof order.quantity, typeof order.paid
present order.note is nothing, order.coupon is missing
```
Prints `object`, then `string number boolean`, then `true true`. A record's members each have their own type, and a member nobody set reads as `missing`.

```mamba
values = [1, "two", yes, nothing, missing, [3], {four: 4}, (-> 5)]
forEvery value in values
  present typeof value
```
Prints `number`, `string`, `boolean`, `object`, `undefined`, `object`, `object`, `function`, one per line. Lists and records both say `object`; use `Array.isArray value` to tell a list apart.

```mamba
describe = (value) ->
  if value is nothing then "deliberately empty"
  otherwise if value is missing then "never set"
  otherwise if Array.isArray value then "a list of #{value.length}"
  otherwise if typeof value is "function" then "something to call"
  otherwise "a #{typeof value}: #{value}"

present describe nothing
present describe missing
present describe [1, 2, 3]
present describe present
present describe "Ava"
present describe 7
```
Prints `deliberately empty`, `never set`, `a list of 3`, `something to call`, `a string: Ava`, `a number: 7`. The `if` / `otherwise if` / `otherwise` chain handles the values shown and supplies the function’s result.

```mamba
guild = {name: "Night Owls", founded: 2024, members: ["Ava", "Bo"], active: yes, motto: nothing}

report = (record) ->
  forEvery key, value of record
    kind = if value is nothing then "nothing" otherwise if Array.isArray value then "list" otherwise typeof value
    present "#{key}: #{kind}"
  return

report guild
```
Prints `name: string`, `founded: number`, `members: list`, `active: boolean`, `motto: nothing`. Walking a record key by key and naming each value's kind is how you check data that arrived from somewhere else before you trust it. The `return` at the end stops the function from handing back the list the loop would otherwise collect.

## Where it breaks

**`typeof nothing` is `"object"`.** Testing for an empty value with `typeof` therefore cannot tell `nothing` from a record. Compare directly, or use `exists`:

```mamba
note = nothing
present typeof note is "object"
present note is nothing
present note exists
```
Prints `true`, `true`, `false`. `exists` is `no` for both `nothing` and `missing`, which is almost always the question you meant to ask.

**`nothing` and `missing` are different values, but most checks should treat them alike.** `nothing is missing` is `no`. The existence words (`exists`, `orElse`, `?=`) treat them the same on purpose:

```mamba
a = nothing
b = missing
present a is b
present a exists, b exists
present (a orElse "default"), (b orElse "default")
```
Prints `false`, `false false`, `default default`. See [Comparisons](/docs/basics/comparisons/) for `is`, and [Booleans](/docs/basics/booleans/) for which values count as `no` in an `if`.

**A number and a text that look alike are not the same value.** `"1"` is text, `1` is a number, and `is` never pretends otherwise:

```mamba
present "1" is 1
present Number("1") is 1
present "1" + 1
present "3" * 2
```
Prints `false`, `true`, `11`, `6`. Adding text to anything joins text (`"1" + 1` is `"11"`), while `*`, `-` and `/` turn text into numbers first; convert on purpose with `Number`, `String` or `parseInt`, so nobody has to remember which operator does what.

**Lists and records are compared by identity, not by contents.** Two lists with the same items are two different values:

```mamba
present [1, 2] is [1, 2]
same = [1, 2]
present same is same
present JSON.stringify([1, 2]) is JSON.stringify([1, 2])
```
Prints `false`, `true`, `true`. To compare contents, compare item by item, or use `_.isEqual` from the [standard library](/docs/basics/standard-library/).

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.15 Types and coercion: `is` is strict, truthiness, `NaN`, why `==` also compares strictly (/learn/3-15-types-and-coercion/)

## Go deeper

- You Don't Know JS: Get Started, chapter 2 "Surveying JS" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md; Types & Grammar, chapter 1 "Types" — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: JavaScript data types and data structures — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- The Hard Parts: Types and coercion (/docs/hard-parts/types-and-coercion/)
- Reference: Values (/docs/reference/#values)
