---
title: Destructuring
section: docs
tier: basics
description: Give names to selected fields or list items, rename a nested field and supply defaults for absent values.
sessions: [3.3]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Destructuring — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring", "Book: 04 Data structures"]
---
# Destructuring

A player and their guild both have a field called `name`. How do you print both without mixing them up? **Destructuring** lets you name the parts you need as you read them.

```mamba
player =
  name: "Ava"
  level: 3
  guild: {name: "Night Owls"}

{name: playerName, guild: {name: guildName}} = player
present playerName, guildName
```

This prints `Ava Night Owls`. Read the pattern from the outside in. The first `name` belongs to the player. Inside `guild`, the second `name` belongs to the guild. The names after the colons are your local variables. The original record keeps both fields.

> **If you already know JavaScript**, a default applies to both `nothing` (null) and `missing` (undefined). A list pattern reads indexed positions. Empty slots in the pattern are syntax errors.

## Syntax

| Pattern | What it reads |
|---|---|
| `{name, level} = player` | two members by name |
| `{name: who} = player` | `player.name` into `who` |
| `{'x-y': xy} = record` | a key that needs quotes |
| `{level = 1} = player` | a member with a fallback |
| `{width, height = width} = box` | a fallback using an earlier binding |
| `[x, y] = pair` | two items by position |
| `[first, others...] = list` | one item and a list of the [rest](/docs/basics/rest-and-spread/) |
| `[a, b] = [b, a]` | both old values before swapping them |
| `({name}) -> name` | a field of a function argument |
| `forEvery {customer, total} in orders` | fields of each order |
| `onFail {message}` | the error message |
| `{@name, @level} = options` | fields to assign directly to the current instance |

The expression on the right runs once. For example, `{a, b} = next()` calls `next` once, even though it reads two fields. The assignment itself evaluates to the original source value.

## Examples

### Take a leader and a bench from a roster

```mamba
party :: String[] = ["Aria", "Bron", "Cass"]
[leader, bench...] = party
present leader, bench
[first, unusedSecond, third] = party
[first, third] = [third, first]
present first, third
present party
```

The first line prints `Aria [ 'Bron', 'Cass' ]`. Swapping the two local names prints `Cass Aria`. The roster still prints `[ 'Aria', 'Bron', 'Cass' ]`. If all you need is the third item, use `party[2]`.

### Keep zero and supply missing values

```mamba
saved = {hp: 0, mana: nothing}
{hp = 100, mana = 50, potions = 0} = saved
present hp, mana, potions

box = {width: 8}
{width, height = width} = box
present width, height

[x = 0, y = 0] = [3]
present x, y
```

This prints `0 50 0`, `8 8` and `3 0`. A player at zero health stays at zero. The saved `mana` is `nothing`, and the absent `potions` field is `missing`, so both use their defaults. Empty text and `no` also keep their values.

### Make an entire argument optional

```mamba
greet = ({name = "guest", greeting = "Hello"} = {}) :: String ->
  "#{greeting}, #{name}"

present greet()
present greet {name: "Ava"}
present greet {name: "Bo", greeting: "Yo"}
```

This prints `Hello, guest`, `Hello, Ava` and `Yo, Bo`. The outer `= {}` supplies a record when the argument is absent. The two inner defaults then fill in any absent fields. A field default alone cannot supply the whole record.

### Unpack each order

```mamba
orders = [
  {customer: "Ava", total: 12.5, items: ["tea", "cake"]}
  {customer: "Bo", items: ["soup"]}
]
forEvery {customer, total = 0, items: [firstItem, more...]} in orders
  extra = if more.length then " and #{more.length} more" otherwise ""
  present "#{customer}: #{firstItem}#{extra}, $#{total.toFixed 2}"
```

This prints `Ava: tea and 1 more, $12.50` and `Bo: soup, $0.00`. Each order here has a nonempty item list. The nested list pattern separates its first item from any extras.

### Read an error

```mamba
attempt
  panic "Order is empty"
onFail {message}
  present message
```

This prints `Order is empty`. Use a single error variable instead if you also need to pass the whole error on.

## Where it breaks

**Check the source first.** Reading a field of `nothing` or `missing` throws a `TypeError`. A fallback on the right can supply a record before the pattern runs.

```mamba
players = {1: {name: "Ava"}}
find = (id :: Int) -> players[id]
attempt
  {name} = find 7
onFail err
  present err.constructor.name
{name = "nobody"} = find(7) orElse {}
present name
```

This prints `TypeError` and then `nobody`. A nested pattern such as `{guild: {name}}` also needs a value for `guild`.

**Check spelling even in strict mode.** With `--strict`, both `{a} = nothing` and `{missingKey} = {a: 1}` fail before execution (MS2001). The second pattern requires a field the literal lacks. A fallback such as `{missingKey = 0} = {a: 1}` makes the field optional. When the checker lacks shape information, a typo can still give you `missing` at runtime.

**Name each position you consume.** `[a, , b] = list` is invalid. Use `[a, unusedItem, b]` and keep `_` available for the [standard library](/docs/basics/standard-library/). A short list is valid. In `[one, two] = [1]`, `two` is `missing`. A string also has indexed positions, so `[h, t...] = "hey"` gives `"h"` and `[ 'e', 'y' ]`.

**Put defaults on plain names in a pattern.** A record literal uses `x = {a: 1}`. Writing `x = {a = 1}` gives MS1301. The parser also rejects `{@name, @level = 1} = options`. Set a local default before assigning the instance member.

```mamba
blueprint Player
  constructor: (options) ->
    {name, level = 1} = options
    @name = name
    @level = level

p = make Player {name: "Cy"}
present p.name, p.level
```

This prints `Cy 1`.

**Keep imports portable.** If `settings.mamba` exports `config`, CommonJS accepts `grab {config: {port}} from "./settings.mamba"`. ES module output rejects that nested pattern (MS3001). For both [module formats](/docs/basics/modules/), import the object first and take it apart on the next line.

```mamba
grab {config} from "./settings.mamba"
{port} = config
```

Keep `./settings.mamba` when running the source. The compiler preserves the path you write. To run the generated JavaScript directly with Node, change the import to `./settings.js` before compiling both files.

## In the course

- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) uses patterns to read a hero and split a party.

## Go deeper

- [Rest and spread](/docs/basics/rest-and-spread/), [Functions and defaults](/docs/basics/functions-and-defaults/), [Variables and assignment](/docs/basics/variables-and-assignment/) and [Objects](/docs/basics/objects/)
- [Destructuring defaults](/docs/reference/#destructuring-defaults) and [Object rest and spread](/docs/reference/#object-rest-and-spread)
- [Smooth MambaScript, chapter 04, Data structures](/book/04-data-structures/)
- [You Don't Know JS, ES6 & Beyond, chapter 2, Syntax](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md) by Kyle Simpson, CC BY-NC-ND 4.0
- [MDN on destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring)
