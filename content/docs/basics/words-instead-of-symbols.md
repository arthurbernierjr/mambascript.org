---
title: Words instead of symbols
section: docs
tier: basics
description: Compare values, combine conditions, check for missing data and tell a list item from a record key.
sessions: [3.7]
---
# Words instead of symbols

A café lists a drink only when the menu includes it and the price is known. Read the last line aloud. The words `in`, `and` and `exists` each answer part of the question.

```mamba
menu = ["tea", "coffee", "water"]
prices = {tea: 2, coffee: 3, water: 0}
drink = "water"
present drink in menu and prices[drink] exists
```

It prints `true`. Free water still has a price. Try `"juice"` instead and the first check fails, so `and` skips the second check.

## Syntax

| MambaScript | What it does |
|---|---|
| `a is b` | Checks strict equality. Text `"2"` and the number `2` differ. |
| `a isnt b`, `a aint b` | Both compare two values for strict inequality. Prefer `isnt`. Repeated `aint` behaves differently in a [chain of comparisons](/docs/basics/comparisons/). |
| `a and b`, `a also b` | Keeps `a` if it counts as false. Otherwise evaluates and returns `b`. |
| `a or b` | Keeps `a` if it counts as true. Otherwise evaluates and returns `b`. |
| `not a` | Reverses the answer to a condition. |
| `yes`, `on` / `no`, `off` | Spell the two [boolean values](/docs/basics/booleans/). |
| `nothing` / `missing` | Represent an intentional empty value (`null`) or an absent value (`undefined`). |
| `x exists`, `x?` | Checks whether `x` is neither `nothing` nor `missing`. |
| `a orElse b`, `a ? b` | Uses `b` only when `a` is `nothing` or `missing`. |
| `x in list` | Looks for an item in a list. |
| `"tea" of prices`, `prices has "tea"` | Looks for a key, including inherited keys. |
| `thanos prices.tea` | Tries to remove the record's own `tea` property. |
| `typeof x` | Gives the type name as text. |
| `make Player "Ava"` | Creates an instance of a blueprint. |
| `ava areYouA Player` | Checks whether `ava` is an instance of `Player`. |

## Which question are you asking?

### Does the key exist, and does it have a value?

```mamba
prices = {tea: 2, coffee: nothing}
present prices has "coffee", prices.coffee exists
present "tea" of prices, 2 in Object.values prices
thanos prices.tea
present prices has "tea", prices.tea
```

The first line prints `true false`. The café has a slot for coffee but nobody has set its price. The next line prints `true true` because `"tea"` is a key and `2` is a value. After `thanos` removes that key, the last line prints `false undefined`.

Use `Object.hasOwn prices, "tea"` if you only want keys that belong to the record itself. To clear a variable, assign `nothing` to it. Reserve `thanos` for properties.

### Should zero trigger a default?

```mamba
settings = {theme: nothing, volume: 0}
present settings.theme orElse "dark"
present settings.volume orElse 10
present settings.volume or 10
```

It prints `dark`, `0` and `10`. Choose `orElse` when zero is intentional. The broader `or` also replaces zero, empty text and `no`.

### What kind of object is this?

```mamba
blueprint Player
  constructor: (@name) ->

ava = make Player "Ava"
present ava.name, typeof ava
present ava areYouA Player
present {name: "Ava"} areYouA Player
```

It prints `Ava object`, `true` and `false`. The last record has the same name as Ava. Only the object made with `Player` passes this test. An instance of a blueprint that inherits from `Player` would also pass. See [Blueprints](/docs/basics/blueprints/) for how `@name` stores the name.

## Where it breaks

**Check what `not` applies to.** It acts on the next value before `is` compares the two sides.

```mamba
price = 5
present not price is 6
present not (price is 6)
present price isnt 6
```

It prints `false`, `true` and `true`. The first line compares `false` with `6`. The parentheses in the second line reverse the result of the whole comparison. The third line says it most directly.

**Choose names that the compiler can use.** Words such as `make`, `share` and `bail` are [reserved](/docs/reference/reserved-words/). Other words depend on context. For example, `from` introduces a source in `grab`. Keep `present` and `complain` available for output.

## If you already know JavaScript

`is` and `isnt` compile to JavaScript's `===` and `!==`. MambaScript accepts `==` and `!=` as strict comparisons and rejects `===` and `!==` in source code. The [style guide](/docs/reference/style-guide/) recommends the word forms.

`and`, `or` and `not` follow JavaScript's logical operators. MambaScript's `of` and `has` correspond to JavaScript's `in`. The words `make`, `areYouA` and `thanos` correspond to `new`, `instanceof` and `delete`.

## More words by task

- Choose a branch with [`if`, `unless` and `otherwise`](/docs/basics/if-unless-otherwise/) or [`consider` and `when`](/docs/basics/consider-when/).
- Repeat work with [`forEvery`, `bail` and `keepGoing`](/docs/basics/forevery/) or [`while`, `until` and `loop`](/docs/basics/while-until-loop/).
- Handle errors with [`attempt`, `onFail`, `regardless` and `panic`](/docs/basics/attempt-onfail/).
- Wait for results with [`waitForIt` and `waitForAll`](/docs/basics/waitforit/). Use [`grab` and `share`](/docs/basics/modules/) to work across files.
- Print a result or a warning with [`present` and `complain`](/docs/basics/present-and-complain/).

## Go deeper

- [Comparisons](/docs/basics/comparisons/), [Keywords](/docs/reference/keywords/) and [Operators](/docs/reference/operators/)
- [Smooth MambaScript, A1 Language extras](/book/a1-language-extras/)
- [You Don't Know JS, Get Started, chapter 2](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md) by Kyle Simpson, CC BY-NC-ND 4.0
- [MDN, Expressions and operators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators)
