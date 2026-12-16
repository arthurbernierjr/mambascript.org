---
title: Types and coercion
section: docs
tier: hard-parts
description: Trace conversions in arithmetic, conditions and comparisons. Check for absent values, NaN and numbers that only look alike on screen.
sessions: [3.1, 3.3, 3.15, 9.3]
go-deeper: ["YDKJS: Types & Grammar (1st ed.) ch1–ch4 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/README.md", "MDN: Equality comparisons and sameness — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness", "Book: 02 Basic MambaScript"]
---
# Types and coercion

A race timer sends two lap times as strings, `'10'` and `'9'`. Which lap was quicker? Compare the strings with `<` and ten wins. Subtract one from the other and the difference is a perfectly reasonable second. The values stayed the same. The two operators asked different questions.

A **type** tells you what kind of value you have. **Coercion** is the conversion an operation performs on your behalf. To trace it, write down the operands and their types, work out what this operator needs, then carry the result and its type into the next operation.

> **If you already know JavaScript** — `is` and `isnt` use strict equality and inequality. The alternative spellings `==` and `!=` are strict too. Watch for two differences when reading an expression. MambaScript chains comparisons mathematically, and `"#{value}"` uses string addition, which can ask an object for a different primitive than a JavaScript template literal would.

**Running the examples.** The conversion examples use the standard library to transform a list of times. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

| Question | Form | What it does |
|---|---|---|
| What kind of value? | `typeof v` | Returns a type label as text |
| Equal without conversion? | `a is b`, `a isnt b` | Compares strictly, or negates that answer |
| Same, including `NaN`? | `Object.is a, b` | Treats two `NaN` values as equal and distinguishes the signs of zero |
| Present? | `v exists`, `v?` | Excludes `nothing` and `missing` |
| Which default? | `v orElse other`, `v ? other` | Uses `other` only for an absent value |
| Which conversion? | `String v`, `Number v`, `Boolean v` | Requests text, a number or a truth value |
| In order? | `a < b < c` | Tests adjacent pairs and stops at the first failure |
| A key or a member? | `'k' of record`, `record has 'k'`, `v in list` | The first two search for a key, the third searches for a list value |

## Examples

### Compare the laps

```mamba
first = '10'
second = '9'
present first < second
present first - second
present first + second
times = _.map [first, second], Number
present times[0] < times[1]
present times[0] + times[1]
```

You get `true`, `1`, `109`, `false` and `19`. Both operands of the first comparison are strings. The character `1` comes before `9`, so the comparison ends before it even reaches the zero. Subtraction converts both strings to numbers. Addition joins the strings, producing the text `'109'`.

The map converts each lap once and collects the results in a new list. The second comparison and sum now use numbers. This works for the two known lap times. If you also receive blank fields, check those first.

### Read one complete lap

The timer promises seconds as decimal digits with an optional fractional part. Accept surrounding whitespace, require a digit on each side of a decimal point and allow zero. A broken reading gets `nothing` so it can be excluded from the report.

```mamba
readLap = (raw) ->
  return nothing unless typeof raw is 'string'
  text = raw.trim()
  return nothing unless /^[0-9]+([.][0-9]+)?$/.test text
  seconds = Number text
  return nothing unless Number.isFinite seconds
  seconds

entries = [' 9.5 ', '', '10s', '0', '1e2', nothing, 7]
times = _.map entries, readLap
present JSON.stringify times
present _.filter times, (seconds) -> seconds exists
```

You’ll see `[9.5,null,null,0,null,null,null]` and `[ 9.5, 0 ]`. JSON writes `nothing` as `null`. The first guard keeps numbers and absent values away from `trim`. The pattern checks the entire spelling, including any units at the end. `Number.isFinite` catches an exceptionally long run of digits that overflows to infinity.

Change the rule to allow a leading plus sign by putting `[+]?` just after `^`. Test `'+7'`, `'+'` and `'7+'`. Only the first should get through. If the report needs to explain each rejection, use the [tagged results in the score workshop](/learn/3-15-types-and-coercion/#checkpoint-score-input).

## The types

The seven primitive types are string, number, bigint, boolean, undefined (`missing`), symbol and null (`nothing`). The object type includes lists, records, dates and functions. Two answers from `typeof` need extra care.

```mamba
present typeof 'lap', typeof 10, typeof 10n, typeof yes
present typeof missing, typeof Symbol('tag'), typeof nothing
present typeof [], typeof {}, typeof (->)
present Array.isArray([]), nothing is nothing
```

This prints `string number bigint boolean`, `undefined symbol object`, `object object function` and `true true`. `typeof nothing` gives the historical answer `'object'`. A function is a callable object with its own label. Use `value is nothing` for the null value and `Array.isArray value` for a list. `Object::toString.call value` can show a useful tag such as `'[object Array]'`, though a custom `Symbol.toStringTag` can change it.

Assignment copies a value. For an object that value is a reference. After `copy = times`, both names reach the same list. Changing `copy[0]` changes the list both names see. Assigning a fresh list to `copy` leaves the first list alone. See [Values and types](/docs/basics/values-and-types/) for a saved report that demonstrates the difference.

Primitive strings and numbers can use methods such as `'lap'.toUpperCase()` or `(255).toString 16`. You rarely need to construct a wrapper yourself. Try `wrapped = make Boolean no`. The wrapper is an object, so `Boolean wrapped` gives `yes` even though `wrapped.valueOf()` gives `no`.

## Coercion, rule by rule

### Arithmetic and text

For binary `+`, first get primitive values from any objects. If either primitive is a string, the operation tries to join the two text representations. Otherwise it attempts numeric addition. Subtraction, multiplication and division use numeric operands. BigInt arithmetic needs two BigInts. Unary `+` converts to an ordinary number and rejects a BigInt.

```mamba
present 1 + 2 + '3'
present '1' + 2 + 3
present '1' + (2 + 3)
present '5' + 3 - 2
present yes + 1, +'3' + +'4'
```

Expect `33`, `123`, `15`, `51` and `2 7`. The first three results are strings. In the fourth expression `'5' + 3` gives `'53'`. Subtracting two converts that string back to a number. In the last expression each unary `+` converts one string before the sum.

`String` turns `nothing` into `'null'` and `missing` into `'undefined'`. An ordinary array joins its elements with commas. Absent elements contribute empty strings, so `String [1, nothing, missing, 4]` gives `'1,,,4'`. A plain record with the usual methods becomes `'[object Object]'`.

### Converting to a number

```mamba
present Number(''), Number('  '), Number(' 42 '), Number '42px'
present Number(yes), Number(no), Number(nothing), Number missing
present Number('0x10'), Number('1e2'), Number '1_000'
present Number([5]), Number [1, 2]
```

The lines read `0 0 42 NaN`, `1 0 0 NaN`, `16 100 NaN` and `5 NaN`. An ordinary list first produces a string. The one-item list gives `'5'`, while the pair gives `'1,2'`. If the contract says “text”, check that type before you convert. Even `nothing` can become a plausible lap time.

`parseInt text, 10` and `parseFloat text` are useful when you want a numeric prefix. For `'7.5s'` those calls give `7` and `7.5`. Both ignore the unit. A whole-field reader can reject that spelling.

### Truth and defaults

```mamba
falsy = [missing, nothing, no, 0, -0, 0n, NaN, '']
truthy = ['0', 'false', ' ', [], {}, -1, Infinity]
present _.some falsy, Boolean
present _.every truthy, Boolean
present _.compact [0, 1, '', 'lap', nothing]
present (0 or 5), (0 orElse 5), ('ready' and 'go')
```

You get `false`, `true`, `[ 1, 'lap' ]` and `5 0 go`. The first list contains the falsy primitive values. Ordinary objects, including empty lists, are truthy. `Boolean v` and `not not v` show the truth value an `if` would use.

`and` stops at a falsy left operand. `or` stops at a truthy left operand. In either case you get the operand where evaluation stopped. When zero or empty text should survive, use `orElse` for a default and an `exists` predicate to filter out absent entries.

### Objects to primitives

An object can supply `Symbol.toPrimitive` to handle a conversion request. Otherwise, for an ordinary record, the default and number hints try `valueOf` first, then `toString`. The string hint tries the methods in the opposite order. The first primitive answer wins.

```mamba
lap =
  valueOf: -> 40
  toString: -> 'forty seconds'
present lap + 2
present String lap
present "#{lap}"
```

Expect `42`, `forty seconds` and `40`. The interpolation compiles to string addition using the default hint. Ask for `String lap` explicitly when you want the descriptive label.

### Relational comparison

After conversion to primitives, two strings compare in order by UTF-16 code units. With a string and an ordinary number, the comparison converts the string to a number. Thus `'10' < '9'` gives `yes` while `'10' < 9` gives `no`. BigInts have additional comparison rules. A symbol in a numeric comparison can throw. Any of `<`, `>`, `<=` or `>=` with a numeric `NaN` gives `no`.

`3 > 2 > 1` means both adjacent comparisons hold. A call in the middle, as in `0 <= readTime() <= 60`, runs once. For ordinary numeric lists the default `sort()` compares string forms, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Supply `(a, b) -> a - b` as the comparator for ascending finite numbers.

## Why there is no loose equality

In JavaScript, a loose equality test can convert its operands before comparing them. MambaScript gives both `is` and `==` the strict meaning. If you intend to compare a lap string with a number, choose the conversion explicitly. A test for absence, `value exists` or `value?`, groups `nothing` and `missing` together even though they compare unequal.

```mamba
present '1' is 1, nothing is missing, 0 isnt ''
present [] is []
present NaN is NaN, 0 is -0
present Object.is(NaN, NaN), Object.is(0, -0)
times = [NaN]
present NaN in times
present times.includes NaN
present times.indexOf NaN
```

The first two lines give `false false true` and `false`. Objects compare by identity. The two list literals create different lists. The next pair gives `false true` and `true false`. `Object.is` differs from strict equality for `NaN` and signed zero.

The last three lines give `false`, `true` and `-1`. Both `in` and `indexOf` use strict equality for the entries here. The native `includes` method uses **SameValueZero**, which finds `NaN` and treats both signs of zero alike. Sets and map keys also use SameValueZero.

## Where it breaks

**The test converted the evidence.** Compare the raw and converted readings.

```mamba
raw = 'late'
value = Number raw
present Number.isNaN(raw), Number.isNaN(value)
present isNaN raw
present typeof value, Number.isFinite value
```

You get `false true`, `true` and `number false`. The global `isNaN` converts the string first. `Number.isNaN` examines its actual argument. `Number.isFinite` excludes both infinities too.

**Mapping a prefix reader gives unexpected answers.**

```mamba
fields = ['1', '7', '11']
present _.map fields, parseInt
present _.map fields, (text) -> parseInt text, 10
present _.map fields, Number
```

The first list is `[ 1, NaN, 3 ]`. The mapper supplies each index as the second argument. `parseInt` reads that argument as a base. Zero requests automatic selection, base one is invalid, and `'11'` in base two is three. The other two calls give `[ 1, 7, 11 ]`. Add `'12s'` to see where they disagree.

**A symbol refuses string addition.** With `tag = Symbol 'ticket'`, `String tag` gives `'Symbol(ticket)'`. Adding an empty string to the symbol raises a `TypeError`.

**A key can be inherited.** Both `'toString' of record` and `record has 'toString'` find the inherited method on a plain record. Use `Object.hasOwn record, 'toString'` to check the record itself.

**A saved lap changes on the way back.** `JSON.stringify [NaN, Infinity, missing]` gives the text `'[null,null,null]'`. Object fields with `missing`, functions or symbols as values normally disappear, while array entries with those values become `null`. Store explicit reasons for invalid readings if the distinction matters later.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces primitives, objects and conditions.
- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) explores copies and shared references.
- [3.15 Types and Coercion](/learn/3-15-types-and-coercion/) protects a scoreboard from invalid entries.
- [9.3 Trial of Wits](/learn/9-3-trial-of-wits/) starts with a sorting puzzle. Why does the default sort put `10` before `9` in `[10, 9, 1]`? Try a numeric comparison and explain the change.

## Go deeper

- [You Don't Know JS, Types & Grammar, first edition](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/README.md), chapters 1 through 4. You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The explanations and examples here are original.
- [MDN on equality comparisons and sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness)
- [Smooth MambaScript, chapter 2](/book/02-basic-mambascript/)
- [Operators](/docs/reference/#operators) and [Values](/docs/reference/#values) in the reference
- [Values and types](/docs/basics/values-and-types/), [Comparisons](/docs/basics/comparisons/), [Booleans](/docs/basics/booleans/), [Chained comparisons](/docs/fancy/chained-comparisons/) and [Numbers and precision](/docs/hard-parts/numbers-and-precision/)
