---
title: Destructuring
section: docs
tier: basics
description: Taking a list or a record apart into named variables in one line, with fallback values for the parts that are not there.
sessions: [3.3]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Destructuring — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring", "Book: 04 Data structures"]
---
# Destructuring

Destructuring takes a value apart into names. Instead of three lines that read `player.name`, `player.level` and `player.guild`, one line says `{name, level, guild} = player`, and the three names exist. A list is taken apart by position, `[x, y] = pair`; a record by member name, `{name, level} = player`. The pattern on the left can rename a member (`{name: who}`), reach inside a nested record (`{guild: {name: guildName}}`), gather the leftovers (`[first, others...]`), and give a fallback with `=` when a part is not there (`{level = 1}`). The same patterns work wherever a value arrives: a function's parameters, a `forEvery` loop variable, an `onFail` clause.

> **If you already know JavaScript:** it is ES2015 destructuring, compiled to plain member reads with the source cached once; a default is a `== null` check, so `null` triggers it too (the same rule as parameter defaults); holes (`[a, , b]`) are a syntax error; `grab {a: {b}}` is refused (one level); the type checker verifies a pattern against a literal written in place.

## Syntax

| Form | Meaning |
|---|---|
| `[x, y] = pair` | first item into `x`, second into `y` |
| `[first, others...] = list` | the first item, and the rest as a list ([Rest and spread](/docs/basics/rest-and-spread/)) |
| `[a, unusedItem, c] = list` | bind the second item to an unused name and keep `_` available for the standard library |
| `{name, level} = player` | the members `name` and `level` into variables of the same names |
| `{name: who} = player` | the member `name` into the variable `who` |
| `{guild: {name: guildName}} = player` | reach into a nested record |
| `{'x-y': xy} = record` | a member whose name is not a plain word |
| `{level = 1} = player` | `level` falls back to 1 when the member is `nothing` or `missing` |
| `[a = 1, b = 2] = list` | fallbacks by position |
| `{a, b = a * 2} = record` | a fallback may use a name bound earlier in the same pattern |
| `({name, greeting = "Hello"}) -> …` | a parameter taken apart on the way in |
| `({port = 3000} = {}) -> …` | and the whole parameter may itself have a fallback |
| `forEvery {customer, total} in orders` | the loop variable taken apart |
| `onFail {message}` | the error taken apart |
| `{@name, @level} = options` | straight into members of `@` inside a blueprint |
| `[a, b] = [b, a]` | swap two variables |

The source is read once, so `{a, b} = next()` calls `next` one time. The whole assignment is an expression whose value is the source.

## Examples

```mamba
pair = [3, 4]
[x, y] = pair
present x, y
player = {name: "Ava", level: 3, guild: {name: "Night Owls"}}
{name, level} = player
present name, level
```
Prints `3 4` and `Ava 3`. By position for a list, by name for a record.

```mamba
player = {name: "Ava", level: 3, guild: {name: "Night Owls"}}
{name: who, guild: {name: guildName}} = player
present who, guildName
[first, second, others...] = [1, 2, 3, 4]
present first, second, others
[head, unusedItem, third] = ["a", "b", "c"]
present head, third
a = 1
b = 2
[a, b] = [b, a]
present a, b
```
Prints `Ava Night Owls`, `1 2 [ 3, 4 ]`, `a c`, `2 1`. Renaming, reaching inside, gathering the tail, skipping an item, and the one-line swap.

```mamba
saved = {hp: 20, mana: nothing}
{hp = 100, mana = 50, potions = 0} = saved
present hp, mana, potions
[c = "x", d = "y"] = ["only"]
present c, d
box = {width: 8}
{width, height = width} = box
present width, height
```
Prints `20 50 0`, `only y`, `8 8`. A fallback steps in when the part is `missing` (no `potions` member) and also when it is `nothing` (`mana`); a value that is there wins (`hp`); a later fallback may use an earlier name.

```mamba
greet = ({name, greeting = "Hello"}) -> "#{greeting}, #{name}"
present greet {name: "Ava"}
present greet {name: "Bo", greeting: "Yo"}
distance = ([x1, y1], [x2, y2]) -> Math.abs(x2 - x1) + Math.abs(y2 - y1)
present distance [0, 0], [3, 4]
withOptions = ({port = 3000, host = "localhost"} = {}) -> "#{host}:#{port}"
present withOptions()
present withOptions {port: 8080}
attempt
  panic "boom"
onFail {message}
  present message
blueprint Player
  constructor: (options) -> {@name, @level} = options
p = make Player {name: "Cy", level: 2}
present p.name, p.level
```
Prints `Hello, Ava`, `Yo, Bo`, `7`, `localhost:3000`, `localhost:8080`, `boom`, `Cy 2`. Patterns in parameters (with fallbacks, and with a fallback for the whole record so the function can be called with nothing), in `onFail`, and straight into `@` members.

```mamba
orders = [
  {id: 1, customer: "Ava", total: 12.5, items: ["tea", "cake"]}
  {id: 2, customer: "Bo", items: ["soup"]}
  {id: 3, customer: "Cy", total: 45, items: ["tea", "pie", "soup"]}
]

forEvery {customer, total = 0, items: [firstItem, more...]} in orders
  extra = if more.length then " and #{more.length} more" otherwise ""
  present "#{customer}: #{firstItem}#{extra}, $#{total.toFixed 2}"

byTotal = orders.slice().sort (a, b) -> (b.total orElse 0) - (a.total orElse 0)
[{customer: best}, runnersUp...] = byTotal
present "top spender: #{best}; #{runnersUp.length} others"

forEvery [item, price] from Object.entries {tea: 2.5, cake: 4.75}
  present "#{item} costs #{price}"
```
Prints `Ava: tea and 1 more, $12.50`, `Bo: soup, $0.00`, `Cy: tea and 2 more, $45.00`, then `top spender: Cy; 2 others`, `tea costs 2.5`, `cake costs 4.75`. One loop line takes each order apart, fills in the missing `total`, and splits the item list; the sorted list is taken apart into the leader and the rest; `Object.entries` gives `[key, value]` pairs that a list pattern reads directly.

## Where it breaks

**Taking apart `nothing` or `missing` stops the program.** A record pattern needs a record; when the source might be absent, give it a fallback first:

```mamba
players = {1: {name: "Ava"}}
find = (id) -> players[id]
attempt
  {name} = find 7
onFail err
  present err.constructor.name
{name = "nobody"} = find(7) orElse {}
present name
```
Prints `TypeError` and then `nobody`. When the checker can see that the source is `nothing` (`{a} = nothing`), `--strict` refuses the line before it runs.

**A fallback steps in for `nothing` as well as `missing`, and for nothing else.** `{name = "anon"} = {name: ""}` keeps the empty text, and `{count = 1} = {count: 0}` keeps 0. Only an absent or `nothing` value is replaced.

**A pattern is checked against a record written in place.** The type checker knows the shape of a literal, so a pattern naming a member the literal does not have is a type error under `--strict`:

```text
app.mamba:1:1  TypeError  expected {missingKey :: Any}, but this value is {a :: Int}

  The declared type here is {missingKey :: Any}; the value is {a :: Int}, and {a :: Int} is not accepted where {missingKey :: Any} is required.
```
Real data arrives in variables, from functions or from `JSON.parse`, and those are not checked this way. The check catches a typo in a pattern, which is what it is for.

**There are no holes.** `[a, , b] = list` is a syntax error (`unexpected ','`). Name the item you skip, `[a, unusedItem, b]`, and reserve `_` for the [standard library](/docs/basics/standard-library/). Never use `_` as a discard or parameter: it can suppress automatic library loading elsewhere in the file.

**A fallback belongs in a pattern, not in a record you are building.** `x = {a = 1}` is refused:

```text
app.mamba:1:6  SyntaxError  a default value (= …) only belongs in a destructuring pattern

  This object is used as a value, so each member must be key: value or a shorthand name; a default only makes sense where values are taken apart.
```
Write `x = {a: 1}`, or move the fallback to the pattern that reads the record.

**A fallback cannot be attached to an `@` target.** `{@name, @level = 1} = options` does not parse. Take the value into a plain name with its fallback, then assign the member:

```mamba
blueprint Player
  constructor: (options) ->
    {name, level = 1} = options
    @name = name
    @level = level
p = make Player {name: "Cy"}
present p.name, p.level
```
Prints `Cy 1`.

**A list pattern reads positions, not names, and extra positions are `missing`.** `[one, two] = [1]` gives `two` as `missing` with no complaint. A pattern on a string reads its characters: `[h, t...] = "hey"` gives `h` and `[ 'e', 'y' ]`.

**`grab` takes a pattern one level deep.** `grab {config: {port}} from "./settings"` is an error; grab `config` and take `port` out on the next line ([Modules](/docs/basics/modules/)).

## In the course

- 3.3 The Proving Grounds: Destructuring, copying, counting, and three problems without a net (/learn/3-3-the-proving-grounds/)

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 2 "Syntax" (destructuring) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Destructuring — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring
- Smooth MambaScript: 04 Data structures (/book/04-data-structures/)
- Basics: Rest and spread (/docs/basics/rest-and-spread/); Functions and defaults (/docs/basics/functions-and-defaults/); Variables and assignment (/docs/basics/variables-and-assignment/); Objects (/docs/basics/objects/)
- Reference: Destructuring defaults (/docs/reference/#destructuring-defaults); Object rest and spread (/docs/reference/#object-rest-and-spread)
