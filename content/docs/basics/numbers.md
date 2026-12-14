---
title: Numbers
section: docs
tier: basics
description: How to write whole numbers, decimals, very large numbers and numbers in other bases, and the arithmetic you can do with them.
sessions: [3.1, 3.15]
go-deeper: ["YDKJS: Types & Grammar ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md", "MDN: Number — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number", "Book: 02 Basic MambaScript"]
---
# Numbers

A number is written the way you would write it on paper: `42`, `3.5`, `-7`. Long numbers may take an underscore between groups of digits so they stay readable (`1_000_000`), and a whole number that must never be rounded takes an `n` at the end (`9_007_199_254_740_993n`). The usual arithmetic signs work: `+ - * /`, `%` for the remainder of a division, and `**` for powers.

> **If you already know JavaScript:** these are JavaScript numbers (IEEE 754 doubles) and BigInts. Write `0.5` with a leading zero. The compiler drops digit separators. For powers, 2.0.0 and 2.0.1 use `Math.pow`. The 2.0.2 candidate emits native `**`, so `2n ** 3n` gives `8n`.

## Syntax

| Form | Example | Value |
|---|---|---|
| Whole number | `42`, `-7` | 42, −7 |
| Decimal | `3.5`, `0.25` (never `.25`) | 3.5, 0.25 |
| Exponent | `2.5e-2`, `3e8` | 0.025, 300000000 |
| Digit separators | `1_000_000`, `0b1010_1010` | 1000000, 170 |
| Hexadecimal, binary, octal | `0xFF`, `0b1010`, `0o17` | 255, 10, 15 |
| Big whole number (BigInt) | `10n`, `0xFFn`, `9_007_199_254_740_993n` | exact, any size |

Operators, from the ones that bind tightest: `**` (power), then `* / %`, then `+ -`. Compound forms update a variable in place: `total += price`, `hp -= damage`, `count *= 2`. `Math` holds the rest: `Math.floor`, `Math.round`, `Math.max`, `Math.sqrt`, `Math.random`.

## Examples

```mamba
present 42, 3.5, 2.5e-2, 0xFF, 0b1010, 0o17
present 1_000_000
```
Prints `42 3.5 0.025 255 10 15` and then `1000000`. The separators and the other bases are for the person reading the source; the value is the same number.

```mamba
present 7 + 2, 7 - 2, 7 * 2, 7 / 2
present 7 % 3, Math.floor(7 / 3)
present 2 ** 10
```
Prints `9 5 14 3.5`, then `1 2`, then `1024`. Division gives a decimal; for "how many whole times" use `Math.floor`, and for "what is left over" use `%`.

```mamba
hp = 100
hp -= 30
hp -= 80
present hp
present Math.max hp, 0
```
Prints `-10` and then `0`. Compound assignment reads as "take 30 off hp"; `Math.max` clamps a value that must not go below zero.

```mamba
price = 4.25
quantity = 3
subtotal = price * quantity
tax = subtotal * 0.08875
present subtotal, tax
present "total: $#{(subtotal + tax).toFixed 2}"
```
Prints `12.75 1.1315625` and then `total: $13.88`. `toFixed 2` rounds to two decimal places and gives back text, which is what you want for display.

```mamba
orders = [
  {item: "tea", quantity: 2, price: 2.5}
  {item: "cake", quantity: 1, price: 4.75}
  {item: "soup", quantity: 3, price: 3.2}
]

total = 0
items = 0
forEvery order in orders
  total += order.quantity * order.price
  items += order.quantity

present "#{items} items, $#{total.toFixed 2}, average $#{(total / items).toFixed 2}"
present Math.round(total), Math.floor(total), Math.ceil(total)
```
Prints `6 items, $19.35, average $3.23` and then `19 19 20`. Running totals, an average, and the three ways to turn a decimal into a whole number (nearest, down, up).

## Where it breaks

**A decimal needs a digit before the point.** `.5` is a syntax error; write `0.5`:

```text
app.mamba:1:8  SyntaxError  unexpected '.'
```

```mamba
half = 0.5
present half * 2
```
Prints `1`. A leading `.` on a line means "continue the previous expression" in MambaScript, so a bare `.5` cannot be a number.

**Decimals are approximate.** `0.1 + 0.2` is not exactly `0.3`, because the runtime stores numbers in binary and some decimals have no exact binary form. Compare money in cents, or round before comparing:

```mamba
present 0.1 + 0.2
present 0.1 + 0.2 is 0.3
present (0.1 + 0.2).toFixed(2) is "0.30"
cents = 10 + 20
present cents is 30
```
Prints `0.30000000000000004`, `false`, `true`, `true`. The Hard Parts page on [numbers and precision](/docs/hard-parts/numbers-and-precision/) has the whole story.

**Whole numbers are exact only up to about 9 quadrillion.** Beyond the safe integer range, some whole numbers silently round to a neighbor. BigInt represents integers exactly. Keep the operands of arithmetic operations in the same numeric type:

```mamba
present Number.MAX_SAFE_INTEGER
present 9007199254740993
present 9007199254740993n
present 10n * 10n
present typeof 10n
```
Prints `9007199254740991`, `9007199254740992` (rounded), `9007199254740993n` (exact), `100n`, `bigint`. Under `--strict`, `10n + 1` is a type error (MS2007) because the operands have different numeric types. In 2.0.0 and 2.0.1, use repeated multiplication for BigInt powers. The 2.0.2 candidate also supports `2n ** 3n`, which gives `8n`.

**Text that is not a number becomes `NaN`, and `NaN` is not even equal to itself.** Check with `Number.isNaN`:

```mamba
present Number("42"), Number("forty-two")
present NaN is NaN
present Number.isNaN Number("forty-two")
present parseInt("42px"), parseFloat("3.5 kg")
present 1 / 0, -1 / 0
```
Prints `42 NaN`, `false`, `true`, `42 3.5`, `Infinity -Infinity`. `parseInt` and `parseFloat` read the leading number and ignore the rest; `Number` wants the whole text to be a number.

**The remainder of a negative number is negative.** `-7 % 3` is `-1`, not `2`. For a wrap-around index, add the length before taking the remainder:

```mamba
present -7 % 3
present ((-7 % 3) + 3) % 3
```
Prints `-1` then `2`.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.15 Types and coercion: `is` is strict, truthiness, `NaN`, why `==` also compares strictly (/learn/3-15-types-and-coercion/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 2 "Values" — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Number — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number; BigInt — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- The Hard Parts: Numbers and precision (/docs/hard-parts/numbers-and-precision/)
- Reference: Numbers (/docs/reference/#numbers)
