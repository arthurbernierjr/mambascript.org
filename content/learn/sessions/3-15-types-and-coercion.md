---
title: Types and Coercion
subtitle: Strict equality, truthiness, NaN and numeric conversion
hook: "Why does an empty score turn into zero? Learn which operations convert values, which compare them directly and how to recognize NaN."
read: 55
artifact: "score-input.mamba: explicit conversion and noncoercing comparisons"
docs:
  - /docs/hard-parts/types-and-coercion/
  - /docs/basics/numbers/
  - /docs/basics/values-and-types/
say:
  - "Keep raw input, converted value and validated domain value separate long enough to inspect them."
  - "Converting a string to a number does not prove that the result is finite or valid for the application."
---

## The hook

A player enters 20 points, your program adds 5, and the result is 205. The display did exactly what you asked: it joined a string and a number. Readable operators do not change the runtime’s value categories. Today you build an input boundary that turns text into a valid domain value before arithmetic starts. The interesting cases are not just nonsense text. Empty input, whitespace, zero, negative values, infinity and decimal precision each ask a different question.

## The idea

Keep raw input, converted value and validated domain value separate long enough to inspect them. Number conversion answers whether text can be interpreted numerically; it does not decide whether the game accepts that number. Strict equality compares without converting, but arithmetic and truthiness have their own rules. NaN is still a number value according to typeof and is unequal to itself. A finite integer score requires more checks than typeof alone. A value can satisfy the runtime type while violating the game’s rules.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Predict the converted values of an empty string, whitespace, zero text and a word. Predict the truthiness of the raw string "0" and of its converted numeric value. Then predict typeof NaN and Number.isNaN on the raw text versus the converted result. Write down which operation answers which question. If two columns disagree, explain why instead of treating one as the “real” type.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: types and coercion

Every value in a program has a *type*: it is a number, a piece of text, a truth value, and so on. At runtime a variable can hold values of different kinds over time. An annotation lets the compiler check a narrower contract before execution. *Coercion* is what happens when an operator receives a value of the wrong type and converts it rather than complaining: `'5' - 2` gives `3` because `-` wants numbers, and `'5' + 2` gives `'52'` because `+` prefers text. These conversions follow fixed rules, and the rules are learnable. MambaScript removes the single worst source of confusion, the loose equality operator, and keeps the rest exactly as the engine defines them, so that what you learn here is what every browser and server does.

> **If you already know JavaScript:** the types, `typeof`, truthiness, `ToNumber`/`ToString`/`ToPrimitive` and relational comparison are JavaScript's. `is`/`isnt` are `===`/`!==`; the legacy `==` spelling also compiles to strict equality (`x?` compiles to the one legitimate `x != null`). `"#{x}"` compiles to `'' + x`, so interpolation asks `valueOf` first, where a template literal would call `toString`. Chained comparisons `a > b > c` mean `a > b and b > c`.

### Syntax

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

### Examples

```mamba
# the seven primitive types and object; nothing's historical oddity
present typeof 'text', typeof 42, typeof 42n, typeof yes
present typeof missing, typeof Symbol('tag'), typeof {}, typeof (->)
present typeof nothing
isNull = (v) -> not v and typeof v is 'object'
present isNull(nothing), isNull({}), isNull 0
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
# exactly these values are falsy; everything else is truthy
falsy = [missing, nothing, no, 0, -0, 0n, NaN, '']
present _.some falsy, Boolean
truthy = ['0', 'false', ' ', [], {}, -1, Infinity]
present _.every truthy, Boolean
present _.compact [0, 1, '', 'a', nothing]
```
Prints `false`, `true` and `[ 1, 'a' ]`. The string `'0'`, the string `'false'` and an empty array are all truthy; `_.compact` removes every falsy entry, including `0n`; use an existence predicate when zero must survive.

```mamba
# a realistic one: validating an order form, where every field arrives as text
parsePrice = (text :: String) ->
  return nothing if text.trim() is ''
  value = Number text
  return nothing unless Number.isFinite value
  value

readQuantity = (text :: String) ->
  n = parseInt text, 10
  if Number.isInteger(n) and n > 0 then n otherwise nothing

form =
  price: ' 12.50 '
  quantity: '3 bags'
  coupon: ''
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

### The types

There are seven *primitive* types, string, number, bigint, boolean, undefined (`missing`), symbol and null (`nothing`), and one compound type, object, which includes arrays, functions, dates, regular expressions, maps and everything else you can put a property on. `typeof` names them, with two quirks worth memorising: `typeof nothing` is `'object'` (a bug from the first version of the engine that can never be fixed), and `typeof` of a function is `'function'` even though functions are objects.

Arrays are objects, so `typeof [1, 2]` is `'object'`; use `Array.isArray`. For the full picture of what an object is, `Object::toString.call v` yields a tag such as `'[object Array]'`, `'[object Null]'` or `'[object Date]'`, which is a useful diagnostic. Objects can customize that tag with `Symbol.toStringTag`.

Values of a primitive type copy by value: `b = a` then `b += 1` leaves `a` alone. Objects copy by reference: two variables can point at the same array, and a function that receives an array receives the reference, so `arr.length = 0` empties the caller's array while `arr = [0]` only rebinds the local name.

Primitives borrow methods from a wrapper object for the duration of one call (`'abc'.toUpperCase()`, `(255).toString 16`) without becoming objects. Creating the wrappers yourself with `make String 'x'` or `make Boolean no` is almost always a mistake: `typeof` says `'object'`, `is` no longer matches the primitive, and a `Boolean` object wrapping `no` is truthy.

### Coercion, rule by rule

**To string.** `String v` and the `+` operator with a string operand. Numbers print as expected (`1e21` becomes `'1e+21'`), `nothing` is `'null'`, `missing` is `'undefined'`, arrays join their elements with commas and drop `nothing` and `missing` inside (`String [1, [2, 3]]` is `'1,2,3'`, `String [nothing]` is `''`), and a plain object is `'[object Object]'` unless it defines `toString`.

**To number.** `Number v`, unary `+`, and every arithmetic operator except `+`. `'42'` and `'  42  '` become `42`; `''` and `'   '` become `0` (the trap); `'42px'` becomes `NaN`; `yes` is `1`, `no` is `0`; `nothing` is `0` but `missing` is `NaN`; `'0x10'` is `16`. An ordinary array first becomes text. For instance, `[5]` becomes `'5'` and converts to `5`, while `[1, 2]` becomes `'1,2'` and converts to `NaN`. `parseInt` and `parseFloat` are different animals: they read the longest numeric prefix and ignore the rest, which is why `parseInt '42px'` is `42` and why you always pass the radix (`parseInt text, 10`).

**To boolean.** The falsy list above is the complete rule. Nothing else is falsy: not `'0'`, not `[]`, not `{}`, not a function. `if value` tests this conversion; `not not value` and `Boolean value` make it explicit.

**Objects to primitives.** When an object meets an operator, the engine asks it for a primitive. For `+` and arithmetic the hint is "default" or "number", and the object's `valueOf` is tried first, then `toString`; for `String v` the hint is "string" and `toString` goes first. An object may answer both questions differently, and `Symbol.toPrimitive` can take over both.

```mamba
priced =
  valueOf: -> 40
  toString: -> 'forty'
present priced + 2
present String priced
present "#{priced}"
```
Prints `42`, `forty` and `40`. The last line is the MambaScript-specific wrinkle: `"#{x}"` compiles to `'' + x`, so interpolation asks with the "default" hint and gets `valueOf`. A JavaScript tagged template passes the interpolated value to its tag function, which decides how to use it. For ordinary objects, the conversion order matters when `valueOf` and `toString` produce different primitive values.

**Relational comparison.** `<`, `>`, `<=`, `>=` compare two strings by UTF-16 code units (in order, so `'10' < '9'` is `yes` and `'B' < 'a'`) and anything else as numbers (`'42' < 50`). A comparison involving `NaN` is false in every direction, so `'x' < 1`, `'x' > 1` and `'x' >= 1` are all `no`. `nothing >= 0` is `yes` because `nothing` becomes `0` for relational operators. The default `sort` compares as strings: `[10, 9, 1].sort()` gives `[1, 10, 9]`; always pass a comparator for numbers.

**`and` / `or` return an operand, not a boolean.** `'left' and 'right'` is `'right'`; `0 and 'x'` is `0`; `'' or 'default'` is `'default'`. This is why `name = input or 'anon'` works, and also why it replaces `0` and `''`. The existential default `input ? 'anon'` (or `input orElse 'anon'`) replaces only `nothing` and `missing`, so `0 ? 5` is `0`.

### Why there is no loose equality

Other languages in this family have a second equality operator that converts before comparing. Its rules are not transitive (`'' == '0'` is false while `0 == ''` and `0 == '0'` are both true), depend on the order of eight sub-rules, and let `[] == false` and `[1, 2] == '1,2'` be true. MambaScript does not have it. `is` is always strict, `isnt` is its negation, and the only "loose" test the language offers is `x?`, which compiles to a `!= null` check: it is `yes` for every value except `nothing` and `missing`.

If a lesson is specifically about the loose rules, embedded JavaScript in backticks runs them: `` `'1' == 1` `` is `yes`. Nothing else in a MambaScript program will ever coerce for equality.

`Object.is` is the third kind of sameness. It agrees with `is` except for two values: `Object.is NaN, NaN` is `yes` where `NaN is NaN` is `no`, and `Object.is 0, -0` is `no` where `0 is -0` is `yes`. `Array::includes`, `Map` and `Set` use a fourth, "same value zero", which finds `NaN` and treats `0` and `-0` as equal; `indexOf` uses strict equality and cannot find `NaN`.

### Where it breaks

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

**`Number ''` is `0`, and `Number nothing` is `0`.** A blank input field and `nothing` both turn into zero. In contrast, `Number missing` produces `NaN`. Check `text.trim() isnt ''` and `value?` before converting, as the order form above does.

**`parseInt` reads a prefix and turns its argument into a string first.** `parseInt 0.0000005` is `5`, because the number prints as `5e-7`. `['1', '7', '11'].map parseInt` gives `[1, NaN, 3]`, because `map` passes the index as the radix. Use `_.map values, Number` for a plain conversion; the library map also supplies callback arguments, so `parseInt` still needs a wrapper with an explicit radix.

**Symbols refuse implicit conversion.** `sym + ''` throws a `TypeError`; `String sym` gives `'Symbol(tag)'`.

**`in` is array membership, `of` and `has` are key membership.** `2 in [1, 2, 3]` is `yes`; `'k' of obj` and `obj has 'k'` ask about keys, including inherited ones. Mixing them up is silent, because both return a boolean.

**JSON is a conversion with its own rules.** `JSON.stringify` drops `missing`, functions and symbols from objects, turns them into `null` inside arrays, and writes `Infinity` and `NaN` as `null`; `toJSON` on an object replaces what it sees. Do not expect a round trip to preserve them.

### Reading laboratory: numbers

A number is written the way you would write it on paper: `42`, `3.5`, `-7`. Long numbers may take an underscore between groups of digits so they stay readable (`1_000_000`), and a whole number that must never be rounded takes an `n` at the end (`9_007_199_254_740_993n`). The usual arithmetic signs work: `+ - * /`, `%` for the remainder of a division, and `**` for powers.

> **If you already know JavaScript:** these are JavaScript numbers (IEEE 754 doubles) and BigInts. Write `0.5` with a leading zero. The compiler drops digit separators. For powers, 2.0.0 and 2.0.1 use `Math.pow`. The 2.0.2 candidate emits native `**`, so `2n ** 3n` gives `8n`.

### Syntax

| Form | Example | Value |
|---|---|---|
| Whole number | `42`, `-7` | 42, −7 |
| Decimal | `3.5`, `0.25` (never `.25`) | 3.5, 0.25 |
| Exponent | `2.5e-2`, `3e8` | 0.025, 300000000 |
| Digit separators | `1_000_000`, `0b1010_1010` | 1000000, 170 |
| Hexadecimal, binary, octal | `0xFF`, `0b1010`, `0o17` | 255, 10, 15 |
| Big whole number (BigInt) | `10n`, `0xFFn`, `9_007_199_254_740_993n` | exact, any size |

Operators, from the ones that bind tightest: `**` (power), then `* / %`, then `+ -`. Compound forms update a variable in place: `total += price`, `hp -= damage`, `count *= 2`. `Math` holds the rest: `Math.floor`, `Math.round`, `Math.max`, `Math.sqrt`, `Math.random`.

### Examples

```mamba
present 42, 3.5, 2.5e-2, 0xFF, 0b1010, 0o17
present 1_000_000
```
Prints `42 3.5 0.025 255 10 15` and then `1000000`. The separators and the other bases are for the person reading the source; the value is the same number.

```mamba
present 7 + 2, 7 - 2, 7 * 2, 7 / 2
present 7 % 3, Math.floor 7 / 3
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
present Math.round(total), Math.floor(total), Math.ceil total
```
Prints `6 items, $19.35, average $3.23` and then `19 19 20`. Running totals, an average, and the three ways to turn a decimal into a whole number (nearest, down, up).

### Where it breaks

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

**Whole numbers are exact only up to about 9 quadrillion.** Past `Number.MAX_SAFE_INTEGER` a plain number silently rounds; a BigInt (the `n` suffix) never does, but it cannot be mixed with plain numbers:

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
present Number("42"), Number "forty-two"
present NaN is NaN
present Number.isNaN Number "forty-two"
present parseInt("42px"), parseFloat "3.5 kg"
present 1 / 0, -1 / 0
```
Prints `42 NaN`, `false`, `true`, `42 3.5`, `Infinity -Infinity`. `parseInt` and `parseFloat` read the leading number and ignore the rest; `Number` wants the whole text to be a number.

**The remainder of a negative number is negative.** `-7 % 3` is `-1`, not `2`. For a wrap-around index, add the length before taking the remainder:

```mamba
present -7 % 3
present (-7 % 3 + 3) % 3
```
Prints `-1` then `2`.

### Reading laboratory: values and types

Everything a program handles is a value: the number `42`, the text `"Ava"`, the answer `yes`, a list of orders, a function. Every value has a type, which is the kind of thing it is, and the type decides what you can do with it: you can add two numbers, you can ask a text how long it is, you can call a function. MambaScript gives the special values plain names: `yes` and `no` for the two answers, `nothing` for "there is deliberately no value here", and `missing` for "nobody has put a value here yet".

> **If you already know JavaScript:** the types are JavaScript's own (number, bigint, string, boolean, null, undefined, symbol, object, function); `yes`/`no` are `true`/`false`, `nothing` is `null` and `missing` is `undefined` (`void 0` in the output).

### Syntax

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

### Examples

```mamba
present typeof 42, typeof "Ava", typeof yes, typeof nothing, typeof missing
```
Prints `number string boolean object undefined`. The `object` for `nothing` is a thirty-year-old quirk of the runtime that every language built on it inherits; use `value is nothing` for that exact value and `value exists` to rule out both `nothing` and `missing`.

```mamba
order =
  item: "tea"
  quantity: 2
  paid: no
  note: nothing
present typeof order
present typeof order.item, typeof order.quantity, typeof order.paid
present order.note is nothing, order.coupon is missing
```
Prints `object`, then `string number boolean`, then `true true`. A record's members each have their own type, and a member nobody set reads as `missing`.

```mamba
values = [1, "two", yes, nothing, missing, [3], {four: 4}, -> 5]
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
Prints `deliberately empty`, `never set`, `a list of 3`, `something to call`, `a string: Ava`, `a number: 7`. One function that sorts out the sample values; the chain of `if` / `otherwise if` / `otherwise` is itself the function's result.

```mamba
guild =
  name: "Night Owls"
  founded: 2024
  members: ["Ava", "Bo"]
  active: yes
  motto: nothing
report = (record) ->
  forEvery key, value of record
    kind = if value is nothing then "nothing" otherwise if Array.isArray value then "list" otherwise typeof value
    present "#{key}: #{kind}"
  return

report guild
```
Prints `name: string`, `founded: number`, `members: list`, `active: boolean`, `motto: nothing`. Walking a record key by key and naming each value's kind is how you check data that arrived from somewhere else before you trust it. The `return` at the end stops the function from handing back the list the loop would otherwise collect.

### Where it breaks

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
present a orElse "default", b orElse "default"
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
present _.isEqual [1, 2], [1, 2]
```
Prints `false`, `true`, `true`. To compare contents, compare item by item, or use `_.isEqual` from the [standard library](/docs/basics/standard-library/).

### Checkpoint: score-input

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=score-input
parseScore = (raw) ->
  return {ok: no, reason: 'blank'} unless typeof raw is 'string'
  return {ok: no, reason: 'blank'} unless raw.trim().length > 0
  value = Number raw
  return {ok: no, reason: 'integer required'} unless Number.isFinite value
  return {ok: no, reason: 'integer required'} unless Number.isInteger value
  return {ok: no, reason: 'range'} unless 0 <= value <= 1000
  {ok: yes, value}
panic 'zero rejected' unless parseScore('0').value is 0
forEvery raw in ['', ' ', 'word', '-1', '1.5', '20points', '1001']
  panic 'invalid accepted' if parseScore(raw).ok
panic 'string leaked' unless parseScore('20').value + 5 is 25
present 'ok: score-input'
```

## Where it breaks

A falsy fallback can replace a valid score of zero. parseInt can accept a numeric prefix while ignoring trailing text, which is unsuitable for a full-field validator unless that is explicitly the format. Number can turn empty text into zero, which is unsuitable when the empty field means “please answer”. Floating-point equality can fail for arithmetic that looks exact in decimal. Avoid correcting these with loose comparisons; define the input format and domain rules first.

## Your turn

Write `parseScore raw` returning a tagged result. Reject blank text, non-finite values, non-integers and negative values; accept zero. Preserve the original text in your test cases, not in public logs containing real player data. Verify that arithmetic receives the numeric value only after success. Compare a whitespace-padded valid integer with an empty field, and decide whether trimming is part of your public input contract.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Add a score-entry form to a copy of the arena. The handler reads text, validates it, then passes a number to the score updater. Invalid input leaves the previous score unchanged and shows a specific message. Use fictional test values covering blank text, whitespace, zero, a positive integer, a negative integer, a decimal, a numeric prefix followed by letters and an out-of-range value. Set a maximum score and test its exact boundary. Decide whether to accept `'1e2'` and `'0x10'`. Both convert to integers, so enforce a decimal-only spelling separately if required. Keep display formatting separate from numeric storage so a comma or unit label cannot reenter arithmetic accidentally. Your evidence includes the conversion table, the accepted result shape, the unchanged-state assertion on failure and a strict equality assertion that would fail if a string leaked through. Explain why a successful type annotation on the updater does not replace the form validator. Finally remove any fallback that silently turns failed conversion into zero.

## Side quests

Read [Types and coercion](/docs/hard-parts/types-and-coercion/), [Numbers](/docs/basics/numbers/), [Values and types](/docs/basics/values-and-types/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

The coercion examples intentionally accept several kinds of input, so boundary parameters remain unannotated until runtime validation narrows the value. `_.compact` removes all falsy entries, including zero and empty text; it is not an absence-only filter. For absence-only filtering use `_.filter values, (value) -> value exists`. Nested plain-list content comparison uses `_.isEqual`, while identity stays `is`. The native `includes NaN` example is retained because its SameValueZero comparison differs from strict identity.

Explain why typeof is insufficient for a valid score, why Number.isNaN does not perform conversion, and why a string containing zero is truthy. State your blank-input policy and your range policy as two separate sentences. The next workshop will make the same validated values available through an iterator, so the boundary must remain independent of how the values are consumed.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
