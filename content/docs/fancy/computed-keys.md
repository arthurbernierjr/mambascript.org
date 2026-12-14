---
title: Computed keys
section: docs
tier: fancy
description: Write an expression in square brackets where an object key goes, and the key is worked out when the object is built, in a literal or in a destructuring pattern.
sessions: [3.3, 3.4]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Object initializer — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names", "Book: 04 Data Structures", "Reference: Computed keys"]
---
# Computed keys

An object literal normally names its keys up front: `{score: 10}`. A *computed key* lets the name come from
an expression instead: `{[key]: 10}` reads the variable `key` and uses its value as the name. The same
brackets work the other way round in a destructuring pattern, where `{[key]: current} = stats` pulls out
whichever property `key` names. It saves a line over "make the object, then assign the property", at the
cost of brackets where a reader expects a word.

> **If you already know JavaScript:** `{[key]: 10, total: 1}` is the ES2015 computed property name
> `{[key]: 10, total: 1}`, compiled down to assignments on a temporary object so the output stays ES5.
> `{[key]: v} = obj` is `v = obj[key]`.

## Syntax

| Form | Meaning |
|---|---|
| `{[expr]: value}` | a key whose name is the value of `expr` |
| `{["#{base}Max"]: value}` | an interpolated string is a fine key expression |
| `{a: 1, [k]: 2, c: 3}` | plain and computed keys mix; the order written is the order kept |
| `{[sym]: value}` | a Symbol key |
| `{[key]: name} = obj` | in a pattern: `name` receives `obj[key]` |
| `{[key]: name = fallback, rest...} = obj` | defaults and a rest work alongside |

The braces are required: `f a: 1, [k]: v` is MS1129, because without braces the brackets look like an
array argument.

## Readable alternative

Build the object, then assign the property on its own line. For one dynamic key that is as short, and
every reader knows what `stats[key] = 10` does.

```mamba
key = 'score'
stats = {total: 1}
stats[key] = 10
present stats

# fancy: computed-keys: the key in brackets is the value of key, decided when the object is built (https://mambascript.org/docs/fancy/computed-keys)
stats = {[key]: 10, total: 1}
present stats
```
The first prints `{ total: 1, score: 10 }`. The second prints `{ score: 10, total: 1 }`. Both records contain the same values. The computed form earns its place when the object is built in one
expression that is passed straight on, or when several keys are dynamic at once.

## Examples

```mamba
key = 'score'
stats = {[key]: 10, ["#{key}Max"]: 100, total: 1}
present stats
```
It prints `{ score: 10, scoreMax: 100, total: 1 }`: the second key is built from an interpolated string.

```mamba
field = 'b'
o = {a: 1, [field]: 2, c: 3}
present Object.keys o
```
It prints `[ 'a', 'b', 'c' ]`. A computed key keeps its place in the order the members were written.

```mamba
key = 'score'
stats = {score: 10, total: 1}
{[key]: current, total} = stats
present [current, total]
```
It prints `[ 10, 1 ]`: in a pattern, the bracketed key says which property to read and the name after the
colon says where to put it.

```mamba
players = [{id: 7, name: 'Ada'}, {id: 9, name: 'Bo'}]
byId = {}
forEvery player in players
  byId = {byId..., [player.id]: player.name}
present byId
locale = 'fr'
labels = {[locale]: 'Bonjour', en: 'Hello'}
present labels[locale]
```
It prints `{ '7': 'Ada', '9': 'Bo' }` and then `Bonjour`. Numbers used as keys become strings. Symbols stay symbols.

## Where it breaks

**The key expression runs once per member, left to right.** A key that has a side effect, such as a counter,
is evaluated exactly once, so two computed keys calling the same function get two different names.

```mamba
n = 0
next = -> n += 1; "k#{n}"
built = {[next()]: 'a', [next()]: 'b'}
present [built, n]
```
It prints `[ { k1: 'a', k2: 'b' }, 2 ]`.

**Braces are required in a call.** `save a: 1, [k]: v` is rejected (MS1129): the brace-less object is told
apart from other arguments by its plain keys, and a bracketed key cannot be, so the brackets read as an
array. Wrap the object.

```mamba
save = (record) -> present record
k = 'owner'
save {name: 'potion', [k]: 'Ada'}
```
It prints `{ name: 'potion', owner: 'Ada' }`.

**A later key with the same name overwrites an earlier one, spreads included.** When a computed key lands on
a name that a spread already copied in, the later value wins, with no warning.

```mamba
base = {x: 1, y: 2}
field = 'y'
present {base..., [field]: 9}
present {[field]: 9, base...}
```
It prints `{ x: 1, y: 9 }` and then `{ y: 2, x: 1 }`: order decides.

**A Symbol key is invisible to `Object.keys`.** The property is still public. `Reflect.ownKeys box` lists both strings and symbols.

```mamba
secret = Symbol 'secret'
box = {[secret]: 'hidden', shown: 1}
present [box[secret], Object.keys box]
```
It prints `[ 'hidden', [ 'shown' ] ]`.

**A missing property in a pattern gives `missing`, unless you give it a default.** The default and a
`rest...` work with a computed key exactly as with a plain one.

```mamba
wanted = 'owner'
{[wanted]: owner = 'nobody', rest...} = {name: 'potion'}
present [owner, rest]
```
It prints `[ 'nobody', { name: 'potion' } ]`.

## In the course

- 3.3 The Proving Grounds ([/learn/3-3-the-proving-grounds/](/learn/3-3-the-proving-grounds/)): the counting
  reduce, where the key is a value from the data and a computed key is one of the two ways to write it.
- 3.4 Objects and Orcs ([/learn/3-4-objects-and-orcs/](/learn/3-4-objects-and-orcs/)): objects as
  lookup tables keyed by ids.

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 2 "Syntax" (computed property names) —
  https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md. You Don't Know JS by
  Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [Object initializer, computed property names](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names).
- Smooth MambaScript, chapter 04 Data Structures ([/book/04-data-structures/](/book/04-data-structures/)):
  objects as maps from names to values.
- Reference: [Computed keys](/docs/reference/#computed-keys); Basics: [Objects](/docs/basics/objects/),
  [Destructuring](/docs/basics/destructuring/), [Rest and spread](/docs/basics/rest-and-spread/).
