---
title: Numbers and precision
section: docs
tier: hard-parts
description: Why 0.1 plus 0.2 is not 0.3, where whole numbers stop being exact, how division and rounding really behave, and when to reach for BigInt or integer cents.
sessions: [3.1, 9.2, 10.2, 11.1]
go-deeper: ["YDKJS: Types & Grammar (1st ed.) ch2 Values — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md", "MDN: Number — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number", "Book: 02 Basic MambaScript"]
---
# Numbers and precision

A pass costs $0.10. Buy three and you expect $0.30. Try `present 0.1 * 3` and you’ll see `0.30000000000000004`. MambaScript uses JavaScript’s 64-bit floating-point `Number` for ordinary arithmetic. The nearest value it can store for a tenth is a little too large. Try counting in cents instead. Three lots of ten cents make exactly thirty.

> **If you already know JavaScript:** IEEE 754 doubles, `Number.EPSILON`, `MAX_SAFE_INTEGER`, `NaN`, `-0`, 32-bit bitwise operators and `BigInt` literals are JavaScript's. A float needs a digit before the point (`0.5`, never `.5`). `1_000_000` separators and `10n` literals are supported.

## Syntax

| Form | Meaning |
|---|---|
| `42`, `3.5`, `2.5e-2` | decimal, float (leading digit required), exponent |
| `0xFF`, `0b1010`, `0o17` | hexadecimal, binary, octal |
| `1_000_000`, `0b1010_1010` | digit separators, dropped by the compiler |
| `10n`, `0xFFn`, `9_007_199_254_740_993n` | BigInt whole numbers · use BigInt operands for arithmetic |
| `a ** b`, `a **= b` | power, grouped from the right |
| `a % b` | remainder, with the sign of `a` |
| `a \| 0`, `a >> n`, `a >>> n`, `a & b` | 32-bit integer operations |
| `Number.isNaN v`, `Number.isFinite v`, `Number.isInteger v`, `Number.isSafeInteger v` | tests without conversion |
| `n.toFixed d`, `n.toPrecision d`, `n.toString radix` | formatting: all return strings |

## Examples

```mamba
# tenths are not exact in binary; compare with a tolerance
present 0.1 + 0.2
present 0.1 + 0.2 is 0.3
closeEnough = (a, b) -> Math.abs(a - b) < Number.EPSILON
present closeEnough 0.1 + 0.2, 0.3
present 0.1 * 3
present 0.3 / 0.1
```
Prints `0.30000000000000004`, `false`, `true`, `0.30000000000000004` and `2.9999999999999996`.

```mamba
# whole numbers are exact up to 2^53 - 1 and then start to skip
present Number.MAX_SAFE_INTEGER
present 9007199254740992 is 9007199254740993
present Number.isSafeInteger 2 ** 53
present 2 ** 53 + 1
```
Prints `9007199254740991`, `true`, `false` and `9007199254740992`: at this particular value, adding one leaves the result unchanged.

```mamba
# Number division keeps a fractional result here. BigInt division truncates.
present 7 / 2
present Math.floor 7 / 2
present Math.trunc -7 / 2
present Math.floor -7 / 2
present -7 % 3
mod = (a, n) -> ((a % n) + n) % n
present mod -7, 3
present 5.5 % 1
```
Prints `3.5`, `3`, `-3`, `-4`, `-1`, `2` and `0.5`. `Math.trunc` goes toward zero and `Math.floor` toward minus infinity, which differ for negatives; `%` keeps the dividend's sign, so a positive modulo needs the two-step `mod`.

```mamba
# rounding and formatting: toFixed returns text, and round goes toward +Infinity at .5
present (2.5).toFixed 2
present typeof (2.5).toFixed 2
present Math.round 2.5
present Math.round -2.5
present (1.005).toFixed 2
round2 = (x) -> Math.round((x + Number.EPSILON) * 100) / 100
present round2 1.005
present (255).toString 16
present (5).toString().padStart 3, '0'
```
Prints `2.50`, `string`, `3`, `-2`, `1.00`, `1.01`, `ff` and `005`. `1.005` is really `1.00499999…` in binary, so `toFixed 2` gives `1.00`; nudging by `Number.EPSILON` before rounding changes this result but cannot guarantee accurate decimal rounding in general.

```mamba
# a realistic one: a shop keeps money in integer cents and divides at the very end
struct Line
  name :: String
  cents :: Int
  quantity :: Int

subtotal = (lines :: Line[]) :: Int ->
  total = 0
  forEvery line in lines
    total += line.cents * line.quantity
  total

money = (cents :: Int) :: String -> "$#{(cents / 100).toFixed 2}"

order = [
  {name: 'coffee', cents: 350, quantity: 3}
  {name: 'bagel', cents: 275, quantity: 2}
]
cents = subtotal order
tax = Math.round cents * 0.08875
present money cents
present money tax
present money cents + tax
present 3.50 * 3 + 2.75 * 2
```
Prints `$16.00`, `$1.42`, `$17.42` and `16`. The integer subtotal stays exact within the safe range. The dollar calculation also works here because halves and quarters have exact binary representations. Round once, at the tax line, and add integers.

## What a double can hold

A double stores a sign, a 52-bit fraction and an exponent. For normal values a leading bit is implicit, giving 53 significant binary digits. Every integer between `-Number.MAX_SAFE_INTEGER` and `Number.MAX_SAFE_INTEGER` fits exactly. The upper bound is `2 ** 53 - 1`. The next integer also fits, but add one more and the stored value stays the same. When the difference of one matters, start with BigInt before precision is lost.

One quarter is a power of two. Three quarters is a half plus a quarter. Both fit exactly in binary. One tenth repeats forever in binary, and the stored approximation rounds to `0.1` for display. Adding a few such approximations can make the difference visible.

Overflow does not throw. `Number.MAX_VALUE * 2` is `Infinity`, `1 / 0` is `Infinity`, `-1 / 0` is `-Infinity`, and `Infinity / Infinity` is `NaN`. `Infinity` is also a useful sentinel: `best = -Infinity` is the right starting value for a running maximum, because `Math.max()` of nothing is `-Infinity` and `Math.min()` of nothing is `Infinity`.

`NaN` ("not a number") is what arithmetic produces when it has no answer: `0 / 0`, `2 / 'two'`, `Number 'abc'`, `+{}`. Its type is `'number'`, it is the only value not equal to itself, and it spreads: most arithmetic with `NaN` produces `NaN`, though `NaN ** 0` gives `1`. `Number.isNaN v` is the test; the global `isNaN` converts first and reports `isNaN 'text'` as `yes`.

Negative zero exists. `String(-0)` gives `'0'`, `-0 is 0` is `yes`, and `Object.is -0, 0` (which is `no`) or `1 / -0` (which is `-Infinity`) can tell them apart. `Math.round -0.4` is `-0`. It almost never matters, except when a sign is being read off a result.

## Converting text to numbers

`Number text` is strict about the content and lenient about whitespace: `'42'`, `'  42  '`, `'0x1f'`, `'1e3'` convert; `'42px'` is `NaN`; `''` and `'   '` are `0`, a trap when a form field is blank. `parseInt text, 10` reads the longest run of digits and ignores the rest: `'42px'` is `42`, `'abc'` is `NaN`. Always pass the radix. `parseFloat` does the same for decimals (`'3.14 is pi'` is `3.14`). For text inputs unary `+` does the same conversion as `Number`.

Two `parseInt` traps: it converts its argument to text first, so `parseInt 0.0000005` is `5` (the number prints as `5e-7`), and `list.map parseInt` passes the index as the radix, so `['1', '7', '11'].map parseInt` is `[1, NaN, 3]`. `list.map Number` is the conversion you meant.

To go the other way, `String n` or interpolation gives the shortest round-tripping decimal; `toFixed d` gives exactly `d` decimals as a string; `toPrecision d` gives `d` significant digits; `toString radix` writes in another base; `toLocaleString 'en-US'` adds thousands separators. Every one of these returns text, so `Number (0.1 + 0.2).toFixed 10` is the way to round a float back to a number.

## BigInt

A whole number with an `n` suffix is a BigInt, a separate type that holds integers of any size exactly. `typeof 1n` is `'bigint'`. Arithmetic between BigInts is exact and `/` is integer division (`7n / 2n` is `3n`). The rules that bite:

- BigInt and plain numbers never mix in arithmetic. `1n + 1` throws a `TypeError` at run time, and the type checker reports it at compile time (MS2007) when both sides are known. Convert explicitly: `BigInt 2` or `Number big`.
- Comparison across the types works (`1n < 2` is `yes`), and so does the loose equality that MambaScript does not have; `is` across the types is `no`.
- In version 2.0.3, `2n ** 3n` produces `8n`. A BigInt exponent must be a nonnegative BigInt. In 2.0.0 and 2.0.1, use repeated multiplication because `Math.pow` rejects BigInts.
- `Math.*` functions do not accept BigInt, and `JSON.stringify` refuses it.

```mamba
big = 9_007_199_254_740_993n
present typeof big
present String big
present big + 1n
present 7n / 2n
present BigInt(2) * 3n
present 1n < 2
present `2n ** 64n`
attempt
  `1n + 1`
onFail e
  present e.constructor.name
```
Prints `bigint`, `9007199254740993` (every digit kept), `9007199254740994n`, `3n`, `6n`, `true`, `18446744073709551616n` and `TypeError`.

## Bitwise operators

With ordinary numbers, `&`, `|`, `^`, `~`, `<<`, `>>` and `>>>` operate on 32 bits. BigInt operations preserve higher bits, and BigInt has no unsigned right shift. Try `2 ** 31 | 0`. You get `-2147483648` because the highest bit of the signed result carries the sign. `>>` keeps the sign and `>>>` fills from the left with zeroes. To drop the fraction of an ordinary number without reducing it to 32 bits, use `Math.trunc`.

```mamba
present 5 & 3, 5 | 3, 5 ^ 3, ~5
present 1 << 3, -8 >> 1, -1 >>> 0
present 2 ** 31 | 0
present (8 & (8 - 1)) is 0
present 6 & -6
```
Prints `1 7 6 -6`, `8 -4 4294967295`, `-2147483648`, `true` and `2`.

## Counting money in whole units

### When does a decimal disappear?

Suppose a practice catalog lists three workshop passes at ten cents each. You can describe that as three times a tenth of a dollar or as three times ten cents. Predict the first comparison.

```mamba
present 3 * 0.1 is 0.3
cents :: Int = 3 * 10
present cents is 30
present (cents / 100).toFixed 2
```

Expect `false`, `true` and the text `0.30`. This example uses US cents. Check the unit for the currency you actually use. In [Sealed Gates](/learn/10-2-sealed-gates/) the server selects a configured price by ID. A number on the receipt page has no say in the amount charged.

### How many whole passes cover the pilot?

The fictional campaign in [Rallying the Villagers](/learn/11-1-rallying-the-villagers/) needs $3,020 to cover setup and a pilot. Each paid pass contributes $16 after setting money aside. What would go wrong if you rounded to the nearest buyer?

```mamba
goal = 3020
perPass = 16
minimum = Math.ceil (goal / perPass)
check = (count :: Int) -> present count, count * perPass - goal
check (minimum - 1)
check minimum
```

At 188 passes you’re $12 short. At 189 you have $4 left. In this case rounding to the nearest buyer also gives 189. Change the goal to 3,010. Nearest now suggests 188, leaving $2 unpaid. Ceiling still asks for 189.

The example uses small whole dollars and a positive contribution. If the contribution drops to zero, selling more passes won’t pay that bill. Check for that case before dividing.

## Where it breaks

**Testing floats with `is`.** `0.1 + 0.2 is 0.3` is `no`. Compare with a tolerance (`Math.abs(a - b) < Number.EPSILON` for values near 1; scale the tolerance for larger ones), round both sides to the decimals you care about, or avoid the fraction altogether by working in integer units.

**Amounts need a unit.** For this dollar example store cents as integers, check that intermediate results stay in the safe range and format dollars at the end. If a percentage produces a fraction of a cent, document where and how the example rounds it. Different currencies and payment systems can use different units.

**`toFixed` returns a string.** `(2.5).toFixed(2) + 1` is `'2.501'`. Keep the original number for later calculations. Converting the label back cannot recover digits that were rounded away.

**`Math.round` at exactly `.5` goes up, including for negatives.** `Math.round -2.5` is `-2`, not `-3`. For "round half away from zero" use `Math.sign(x) * Math.round(Math.abs x)`.

**A float literal needs a leading digit.** `.5` is a syntax error in MambaScript; write `0.5`. A method on a number literal needs parentheses or a space: `(255).toString 16`.

**`%` is remainder, not modulo.** `-7 % 3` is `-1`. The positive form is `((a % n) + n) % n`.

**A signed 32-bit result can change the sign.** `2 ** 31 | 0` is negative, and `1 << 31` is `-2147483648`. Check the range before using `| 0` as a truncation.

**`Number ''` is `0`.** A blank input is a valid zero after conversion. Test for the empty string before converting.

**`JSON` cannot carry `Infinity` or `NaN`.** `JSON.stringify {a: Infinity, b: NaN}` is `'{"a":null,"b":null}'`. Send a string or a flag instead.

**What was the highest offer?** Calling `Math.max` without arguments gives `-Infinity`. Check for an empty list first so the page can say “No offers yet.”

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces numbers and operators.
- In [9.2 Trial of Blades](/learn/9-2-trial-of-blades/), the queue compares twice the head index with the array length. Try doubling `1073741824` with multiplication and then with a left shift. Why would one of those give the queue the wrong sign?
- [10.2 Sealed Gates](/learn/10-2-sealed-gates/) uses a server-selected price ID. If a receipt lists an amount, how would you tell which unit it uses?

## Go deeper

- You Don't Know JS: Types & Grammar, 1st edition, chapter 2 "Values" (numbers, special values, `NaN`, `-0`) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapter; the explanations and code here are original.
- MDN: Number, and BigInt — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt
- Smooth MambaScript, chapter 2, Basic MambaScript — /book/02-basic-mambascript/
- Reference: Numbers — /docs/reference/#numbers
- Related pages: /docs/basics/numbers/, /docs/hard-parts/types-and-coercion/, /docs/hard-parts/types-in-depth/
