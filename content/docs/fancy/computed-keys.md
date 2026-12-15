---
title: Computed keys
section: docs
tier: fancy
description: Use a value from your data to name a record field, update a count or read a selected field.
sessions: [3.3, 3.4]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Object initializer — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names", "Book: 04 Data Structures", "Reference: Computed keys"]
---
# Computed keys

Which count should change when a spell arrives? If `element` holds `"fire"`, then `{element: 1}` creates a field literally named `element`. Write `{[element]: 1}` to create the field `fire`. The expression inside the brackets supplies the **computed key**.

> **If you already know JavaScript**, the brackets work like ES2015 computed property names. In a pattern, `{[key]: current} = stats` reads `stats[key]` into `current`.

## Syntax

| Form | Meaning |
|---|---|
| `{[expr]: value}` | evaluate `expr` to name a field |
| `{["#{base}Max"]: value}` | build the key with interpolation |
| `{a: 1, [k]: 2, c: 3}` | combine fixed and computed keys |
| `{[sym]: value}` | keep a Symbol as the key |
| `{[key]: name} = obj` | read the chosen field into `name` |
| `{[key]: name = fallback, rest...} = obj` | supply a default and gather other fields |

## Readable alternative

When you already have a record, assign through brackets. When you need to return a new record, a computed key lets you create the field in the same expression.

```mamba
key :: String = 'score'
stats = {total: 1}
stats[key] = 10
present stats

# fancy: computed-keys: the key in brackets is the value of key, decided when the object is built (https://mambascript.org/docs/fancy/computed-keys)
fresh = {total: 1, [key]: 10}
present fresh
```

Both calls print `{ total: 1, score: 10 }`. The first form changes `stats`. The second creates `fresh` independently.

## Examples

### Count spells by element

```mamba
elements :: String[] = ['fire', 'ice', 'fire']
increment = (counts, element :: String) ->
  count :: Int = (counts[element] orElse 0) + 1
  {counts..., [element]: count}

present _.reduce elements, increment, {}
present _.countBy elements, _.identity
```

Both calls print `{ fire: 2, ice: 1 }`. The reducer starts with an empty record. The first `fire` has no count, so it starts at zero. The second reads one and replaces it with two. Spreading the old counts first preserves `ice`.

Use this version to trace the updates. It copies the counts on every pass. For an ordinary tally of these known element names, `_.countBy` does the job directly. For arbitrary keys, consider a Map. An ordinary record can inherit names such as `constructor`.

### Build related fields and read one back

```mamba
key :: String = 'mana'
stats = {[key]: 10, ["#{key}Max"]: 100, level: 3}
{[key]: current, level} = stats
present stats
present current, level
```

This prints `{ mana: 10, manaMax: 100, level: 3 }` and `10 3`. On the left of `=`, the brackets select the field and the name after the colon receives its value.

### Look up a player by ID

```mamba
players = [{id: 9, name: 'Bo'}, {id: 7, name: 'Ada'}]
byId = {}
byId[player.id] = player.name forEvery player in players
present byId[9]
present Object.keys byId
```

This prints `Bo` and `[ '7', '9' ]`. Numeric keys become strings. `Object.keys` lists array index keys in ascending order, then other enumerable own string keys in insertion order. Assigning each entry directly avoids copying the growing lookup table.

## Where it breaks

**Braces are required in a call.** Both parsers reject `save a: 1, [k]: v`. The fast parser reports MS1129. Braces show that the bracketed key belongs to the record.

```mamba
save = (record) -> present record
k :: String = 'owner'
save {name: 'potion', [k]: 'Ada'}
```

This prints `{ name: 'potion', owner: 'Ada' }`.

**Later values overwrite earlier ones.** Predict which version keeps the new count.

```mamba
base = {fire: 1, ice: 1}
element :: String = 'fire'
present {base..., [element]: 2}
present {[element]: 2, base...}
```

This prints `{ fire: 2, ice: 1 }` and `{ fire: 1, ice: 1 }`. In the second record, spreading `base` last restores the old count.

**Evaluate a changing key before a pattern with rest.** In a record literal, key expressions run once per member from left to right.

```mamba
n :: Int = 0
next = () :: String ->
  n += 1
  "k#{n}"

built = {[next()]: 'a', [next()]: 'b'}
present built, n
```

This prints `{ k1: 'a', k2: 'b' } 2`. In MambaScript 2.0.3, a pattern such as `{[next()]: value, rest...} = built` calls `next()` twice, once for the lookup and again to decide which field to omit. Save the key in a variable first so both steps use the same value.

**Use a string key when gathering the rest.** In 2.0.3, a numeric key reads the value, but the rest operation compares it with string keys. Convert the number first to leave the selected field out.

```mamba
players = {7: 'Ada', 9: 'Bo'}
id :: Int = 7
key :: String = String id
{[key]: chosen, others...} = players
present chosen, others

wanted :: String = 'owner'
{[wanted]: owner = 'nobody', rest...} = {name: 'potion'}
present owner, rest
```

This prints `Ada { '9': 'Bo' }` and `nobody { name: 'potion' }`. The second pattern supplies a default because the record has no `owner`.

**Symbol keys stay symbols.** They are visible through `Reflect.ownKeys`, even though `Object.keys` omits them.

```mamba
tag = Symbol 'tag'
box = {[tag]: 'rare', shown: 1}
present box[tag], Object.keys box
present Reflect.ownKeys box
```

This prints `rare [ 'shown' ]` and `[ 'shown', Symbol(tag) ]`.

## In the course

- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) compares the two ways to update a count.
- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) uses records as lookup tables.

## Go deeper

- [Computed keys](/docs/reference/#computed-keys), [Objects](/docs/basics/objects/), [Destructuring](/docs/basics/destructuring/) and [Rest and spread](/docs/basics/rest-and-spread/)
- [Smooth MambaScript, chapter 04, Data structures](/book/04-data-structures/)
- [You Don't Know JS, ES6 & Beyond, chapter 2, Syntax](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md) by Kyle Simpson, CC BY-NC-ND 4.0
- [MDN on computed property names](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names)
