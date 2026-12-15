---
title: Numbers
section: docs
tier: basics
description: Read numeric literals, divide whole amounts, format results and choose between Number and BigInt.
sessions: [3.1, 3.15, 11.2]
go-deeper: ["YDKJS: Types & Grammar ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md", "MDN: Number — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number", "Book: 02 Basic MambaScript"]
---
# Numbers

Seven runners arrive for a relay. Each team needs three. You have enough for two teams and one runner left over. The division `7 / 3` gives you a single number. How do you get those two answers out of it?

Write ordinary numbers as `42`, `-7` or `0.5`. The usual arithmetic works on all three. For exact whole numbers beyond the safe range of an ordinary number, put an `n` after the digits to make a **BigInt**.

> **If you already know JavaScript** — MambaScript uses JavaScript’s floating-point numbers and BigInts. Write a digit before the decimal point. The compiler removes digit separators. Version 2.0.4 emits native `**` for powers.

## Syntax

| Form | Example | Value |
|---|---|---|
| Whole number | `42`, `-7` | 42, −7 |
| Decimal | `3.5`, `0.25` | 3.5, 0.25 |
| Power of ten | `2.5e-2`, `3e8` | 0.025, 300000000 |
| Digit separators | `1_000_000`, `0b1010_1010` | 1000000, 170 |
| Hexadecimal, binary, octal | `0xFF`, `0b1010`, `0o17` | 255, 10, 15 |
| BigInt | `10n`, `0xFFn` | 10n, 255n |

Powers (`**`) bind more tightly than multiplication, division and remainder (`*`, `/`, `%`). Addition and subtraction (`+`, `-`) come last. Use parentheses to change the grouping. For example, `2 + 3 * 4` gives `14` and `(2 + 3) * 4` gives `20`.

## Examples

### Count full teams and reserves

```mamba
runners = 7
teamSize = 3
teams = Math.floor runners / teamSize
reserves = runners % teamSize
present teams, reserves
present teams * teamSize + reserves is runners
```

This prints `2 1` and `true`. For these positive counts, `Math.floor` rounds the quotient down to the number of full teams. The remainder operator `%` tells you how many runners are left. Try eight runners and then nine. Which answer changes on the eighth arrival? Which changes on the ninth?

### Read the same number in different ways

```mamba
present 16, 0x10, 0b10000, 0o20, 2 ** 4
present 1_000, 1e3
present Number('1000'), Number '1_000'
```

The first line prints five copies of `16`. The next prints `1000 1000`. The last prints `1000 NaN`. The compiler understands underscores between digits in your source. The runtime reader `Number` receives the actual characters of a string, including any underscores. If a form accepts only decimal digits, check the spelling on the form before converting it.

### Update the available places

```mamba
places = 12
places -= 7
places += 2
present places
requests = 9
present Math.max 0, places - requests
present places
```

You get `7`, `0` and `7`. The first two updates reserve seven places and release two. `places += 2` means `places = places + 2`. The call to `Math.max` shows how many places would remain if you filled as many requests as possible. You’d have to assign that result to `places` to change it.

### Keep a count separate from its label

```mamba
orders = [
  {item: 'tea', quantity: 2, cents: 250}
  {item: 'cake', quantity: 1, cents: 475}
  {item: 'soup', quantity: 3, cents: 320}
]

total = 0
items = 0
forEvery order in orders
  total += order.quantity * order.cents
  items += order.quantity

label = (total / 100).toFixed 2
present total, typeof total
present "#{items} items, $#{label}", typeof label
present Math.floor(7.5), Math.round(7.5), Math.ceil 7.5
```

The till prints `1935 number` and `6 items, $19.35 string`. Counting in whole cents keeps this sum exact. `toFixed 2` makes text with two decimal places for the receipt. Add one more tea and check that the stored total rises by `250`.

The final line gives `7 8 8`. `Math.floor` rounds down, `Math.round` takes the nearest integer with ties toward positive infinity, and `Math.ceil` rounds up. Replace all three examples of `7.5` with `-7.5`. You’ll get `-8 -7 -7`.

### Did we lose a share?

Three friends hold one share each. Sera formats each person’s percentage and gets three copies of the same number. Add the labels on paper. What happened to the last hundredth?

```mamba
holdings = [1, 1, 1]
add = (sum, count) -> sum + count
total = _.reduce holdings, add, 0
show = (count) -> present (100 * count / total).toFixed 2
show count forEvery count in holdings
present total
```

Each label reads `33.33`. The three labels add up to `99.99`. The count still says `3`. Formatting produces text for the reader. Keep the original counts for your next calculation.

In [The Noble Houses](/learn/11-2-the-noble-houses/), track Bran’s eight million shares across the columns. Which number changed when his percentage fell?

## Where it breaks

**A leading dot.** Both parsers reject `.5` as a number. Write `0.5`. The zero makes the decimal point unambiguous.

**The displayed result hides a difference.** Many decimal fractions have no exact binary representation. Inspect both the sum and its label.

```mamba
sum = 0.1 + 0.2
present sum, sum is 0.3
present sum.toFixed(2), typeof sum.toFixed(2)
present 10 + 20 is 30
```

This prints `0.30000000000000004 false`, `0.30 string` and `true`. Formatting a value for display leaves the original sum untouched. See [Numbers and precision](/docs/hard-parts/numbers-and-precision/) for comparing measurements and choosing a useful tolerance.

**Two large integers can look equal.** Every integer from `-Number.MAX_SAFE_INTEGER` through `Number.MAX_SAFE_INTEGER` has a distinct, exact representation as an ordinary number. Beyond those limits some neighboring integers round to the same value.

```mamba
present Number.MAX_SAFE_INTEGER
present 9_007_199_254_740_993
present 9_007_199_254_740_993n
present 2n ** 3n, 7n / 2n, -7n / 2n
```

You get `9007199254740991`, `9007199254740992`, `9007199254740993n` and `8n 3n -3n`. BigInt division discards the fractional part toward zero. Keep both operands in the same numeric type. Under `--strict`, `10n + 1` produces error `MS2007`. Write `10n + 1n` for a BigInt sum. On versions 2.0.0 and 2.0.1 use repeated multiplication for BigInt powers because those versions call `Math.pow`.

**Conversion can accept too much or too little.** Check the entire field when the whole answer matters.

```mamba
present Number(''), Number '42px'
present parseInt('42px', 10), parseFloat '3.5 kg'
present 1 / 0, -1 / 0, 0 / 0
present Number.isNaN(NaN), Number.isFinite Infinity
```

Expect `0 NaN`, `42 3.5`, `Infinity -Infinity NaN` and `true false`. The prefix readers stop at the first character they can’t use. `Number` takes the entire string and treats empty or whitespace-only text as zero. Check for a blank first when zero and an unanswered field mean different things. For a result you can use as a count, also check that it’s a whole number in your allowed range.

**A negative remainder can point outside a list.** The remainder takes the sign of the dividend. With a positive list length, take the remainder, add the length and take the remainder again.

```mamba
length = 3
offset = -7
present offset % length
present (offset % length + length) % length
```

You get `-1` and `2`. The second answer is a usable index in a three-item list. Check for an empty list before doing this. A remainder with a divisor of zero gives `NaN` for ordinary numbers.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces values, arithmetic and control flow.
- [3.15 Types and Coercion](/learn/3-15-types-and-coercion/) checks a score before adding a bonus.

## Go deeper

- [You Don't Know JS, Types & Grammar, chapter 2, Values](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch2.md). You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN on [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number) and [BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
- [Smooth MambaScript, chapter 2](/book/02-basic-mambascript/)
- [Numbers in the reference](/docs/reference/#numbers) and [Types and coercion](/docs/hard-parts/types-and-coercion/)
