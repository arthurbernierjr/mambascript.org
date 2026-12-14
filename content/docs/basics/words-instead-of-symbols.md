---
title: Words instead of symbols
section: docs
tier: basics
description: The sentence words MambaScript uses where other languages use punctuation, and the one table that maps each word to what it means.
sessions: [3.7]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "MDN: Expressions and operators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators", "Book: A1 Language extras"]
---
# Words instead of symbols

MambaScript was built so that a program can be read out loud. Where JavaScript uses operators and keywords (`===`, `&&`, `!`, `new`, `null`), MambaScript has a word: `is`, `and`, `not`, `make`, `nothing`. The words are not abbreviations; they were chosen to be remembered. The symbols still compile, but the words are the language, and the [style guide](/docs/reference/style-guide/) asks for them everywhere.

> **If you already know JavaScript:** every row in the table compiles to the JavaScript in its right-hand column; `is` is always `===` (there is no loose `==`), `in` is array membership rather than key membership, and `of`/`has` are JavaScript's `in`.

## Syntax

| MambaScript | Means | JavaScript it becomes |
|---|---|---|
| `a is b` | same value | `a === b` |
| `a isnt b`, `a aint b` | different value | `a !== b` |
| `a and b`, `a also b` | both | `a && b` |
| `a or b` | either | `a \|\| b` |
| `not a` | the opposite | `!a` |
| `yes`, `on` / `no`, `off` | the two answers | `true` / `false` |
| `nothing` / `missing` | no value, on purpose / not yet | `null` / `undefined` |
| `x exists`, `x?` | neither `nothing` nor `missing` | `x != null` |
| `a orElse b`, `a ? b` | `a`, or `b` when `a` does not exist | `a != null ? a : b` |
| `make Player "Ava"` | build from a blueprint | `new Player('Ava')` |
| `p areYouA Player` | was it built from this blueprint | `p instanceof Player` |
| `x in list` | is `x` one of the items | membership test |
| `"key" of record`, `record has "key"` | does the record have this key | `'key' in record` |
| `thanos record.key` | remove a key | `delete record.key` |
| `typeof x` | the type name | `typeof x` |
| `blueprint`, `inheritsFrom`, `@` | class, extends, this | [Blueprints](/docs/basics/blueprints/) |
| `forEvery`, `bail`, `keepGoing`, `loop`, `until` | loops | [forEvery](/docs/basics/forevery/), [while, until, loop](/docs/basics/while-until-loop/) |
| `if`, `unless`, `otherwise`, `consider`, `when` | choices | [if](/docs/basics/if-unless-otherwise/), [consider](/docs/basics/consider-when/) |
| `attempt`, `onFail`, `regardless`, `panic` | errors | [attempt / onFail](/docs/basics/attempt-onfail/) |
| `waitForIt`, `waitForAll` | waiting for slow work | [waitForIt](/docs/basics/waitforit/) |
| `grab`, `share` | modules | [Modules](/docs/basics/modules/) |
| `present`, `complain` | print, warn | [present and complain](/docs/basics/present-and-complain/) |

Many of these words are reserved. Others depend on context. For example, `from` introduces a source in `grab` or `forEvery … from`. Leave the built-in names `present` and `complain` available for output even though you can reassign them.

## Examples

```mamba
hp = 0
present hp is 0, hp isnt 0, hp aint 0
present hp is 0 and not (hp > 10)
present nothing exists, 5 exists
```
Prints `true false false`, `true`, `false true`. Prefer `isnt` for inequality. The equivalent `aint` spelling produces the same result.

```mamba
blueprint Player
  constructor: (@name) ->

ava = make Player "Ava"
present ava areYouA Player
present ava.name, typeof ava
```
Prints `true` and `Ava object`. `make` builds a value from a blueprint; `areYouA` asks where a value came from.

```mamba
menu = ["tea", "cake", "soup"]
prices = {tea: 2, cake: 4}
present "cake" in menu, "pie" in menu
present "cake" of prices, prices has "soup"
thanos prices.cake
present prices has "cake", prices
```
Prints `true false`, `true false`, `false { tea: 2 }`. `in` looks through a list's items; `of` and `has` look at a record's keys; `thanos` snaps a key out of existence.

```mamba
settings = {theme: nothing, volume: 0}
theme = settings.theme orElse "dark"
volume = settings.volume orElse 10
present theme, volume
present settings.volume or 10
```
Prints `dark 0` and then `10`. `orElse` only steps in for `nothing` and `missing`, so the real volume of `0` survives; `or` would have replaced it.

```mamba
blueprint Guild
  constructor: (@name, @members = []) ->
  admit: (player) ->
    unless player exists
      complain "nobody to admit"
      return @
    if player.name in @members
      present "#{player.name} is already in #{@name}"
    otherwise
      @members.push player.name
      present "#{player.name} joined #{@name}"
    @

owls = make Guild "Night Owls"
owls.admit {name: "Ava"}
owls.admit {name: "Ava"}
owls.admit nothing
present owls.members, owls.members.length is 1
```
Prints `Ava joined Night Owls`, `Ava is already in Night Owls`, a warning `nobody to admit`, then `[ 'Ava' ] true`. Every operator in it is a word, and the method reads like the rule it enforces.

## Where it breaks

**`in` is for lists; `of` and `has` are for records.** Use `in` with `Object.values` to search values. Use `of` or `has` to check keys, including inherited ones:

```mamba
prices = {tea: 2}
present "tea" of prices, prices has "tea"
present "tea" in Object.keys prices
present 2 in Object.values prices
```
Prints `true true`, `true`, `true`. If you want "is this key in the record", write `of` or `has`.

**`is` is always exact.** There is no loose comparison in MambaScript: `"1" is 1` is `no`, and the symbol `==` also compiles to the exact test. Convert first when the types differ (see [Comparisons](/docs/basics/comparisons/)).

**`not` binds tightly.** `not a is b` means `(not a) is b`, which compares a boolean to `b`. Put parentheses around the comparison, or use `isnt`:

```mamba
a = 5
b = 6
present not a is b
present not (a is b)
present a isnt b
```
Prints `false`, `true`, `true`. The first line asks whether `false` equals `6`.

**The words cannot be reused as names.** `make = 1`, `share = x` and `bail = yes` stop the compiler. Pick another name; the [reserved words](/docs/reference/reserved-words/) page lists all of them.

**`thanos` works on keys, not on variables.** `thanos count` where `count` is a plain variable compiles but does nothing at run time; to clear a variable, assign `nothing` to it. Use `thanos record.key` or `thanos record[key]` to remove a key.

## In the course

- 3.7 Words instead of symbols: `is`, `isnt`, `and`, `or`, `not`, `has`, `yes`/`no`, `nothing`/`missing`, `make`, `areYouA` (/learn/3-7-words-instead-of-symbols/)

## Go deeper

- You Don't Know JS: Get Started, chapter 2 "Surveying JS" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Expressions and operators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators
- Smooth MambaScript: A1 Language extras (/book/a1-language-extras/)
- Reference: Keywords (/docs/reference/keywords/); Operators (/docs/reference/#operators); Reserved words (/docs/reference/#reserved-words)
