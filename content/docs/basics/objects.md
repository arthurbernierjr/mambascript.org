---
title: Objects
section: docs
tier: basics
description: Records made of named members, written with or without braces, read with dots or brackets, and changed, copied and walked.
sessions: [3.3, 3.4]
go-deeper: ["YDKJS: Objects & Classes ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch1.md", "MDN: Working with objects — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects", "Book: 04 Data structures"]
---
# Objects

An object is a record: a group of named members, each a key with a value. `{name: "Ava", level: 3}` has two members. You read one with a dot (`player.name`) or with brackets when the key is in a variable (`player[key]`), add one by assigning to a new key, and remove one with `thanos`. Objects can be written without braces when each member sits on its own indented line, which is how configuration and nested data usually look in MambaScript.

> **If you already know JavaScript:** plain object literals, with the braces optional in block form; `{a, b}` shorthand; `thanos` is `delete`; `'k' of o` / `o has 'k'` are `'k' in o`; `{o..., k: v}` compiles to `Object.assign`; computed keys `{[expr]: v}` require braces; getters, setters and `#private` members are not available.

## Syntax

| Form | Meaning |
|---|---|
| `{name: "Ava", level: 3}` | an object on one line |
| `player =` + indented `key: value` lines | the same, without braces |
| `{name, level}` | shorthand for `{name: name, level: level}` |
| `o.key`, `o["key"]`, `o[variable]` | read a member |
| `o.key = value` | add or change a member |
| `thanos o.key` | remove a member |
| `o has "key"`, `"key" of o` | does the member exist |
| `forEvery key, value of o` | walk the members ([forEvery](/docs/basics/forevery/)) |
| `Object.keys o`, `Object.values o`, `Object.entries o` | the keys, the values, or both as pairs |
| `{o..., extra: 1}` | a shallow copy with changes ([Rest and spread](/docs/basics/rest-and-spread/)) |
| `{name, level} = player` | take members out into variables ([Destructuring](/docs/basics/destructuring/)) |
| `greet: (who) -> "hi #{who}, I am #{@name}"` | a member that is a function: a method; `@` is the object it was called on |

Prefer descriptive names such as `role` or `level`. Numeric and quoted keys work too. A member whose value is `missing` and a member that does not exist both read as `missing`; `has` tells them apart.

## Examples

```mamba
player = {name: "Ava", level: 3}
present player.name, player["level"]
player.level += 1
player.title = "Mage"
present player
```
Prints `Ava 3` and `{ name: 'Ava', level: 4, title: 'Mage' }`. Dots and brackets read the same member; assigning to a new key adds it.

```mamba
config =
  port: 3000
  host: "localhost"
  database:
    name: "guild"
    pool: 5
present config.database.name, config.port
present Object.keys config
```
Prints `guild 3000` and `[ 'port', 'host', 'database' ]`. Without braces, indentation shows the nesting; this is the usual shape for settings.

```mamba
name = "Bo"
level = 9
player = {name, level}
present player
key = "level"
present player[key], player has "name", player has "title"
thanos player.level
present player, player has "level"
```
Prints `{ name: 'Bo', level: 9 }`, `9 true false`, `{ name: 'Bo' } false`. Shorthand copies variables into same-named members; brackets read by a key held in a variable; `thanos` removes a member for good.

```mamba
inventory = {potion: 2, sword: 1}
forEvery item, count of inventory
  present "#{item}: #{count}"
present Object.entries inventory
present JSON.stringify inventory
restored = JSON.parse '{"shield": 1}'
present restored.shield
```
Prints `potion: 2`, `sword: 1`, `[ [ 'potion', 2 ], [ 'sword', 1 ] ]`, `{"potion":2,"sword":1}`, `1`. Walking members, turning them into pairs, and converting to and from JSON text (the format programs use to send records to each other).

```mamba
guild =
  name: "Night Owls"
  members: ["Ava", "Bo"]
  dues: {}
  describe: -> "#{@name} has #{@members.length} members"
  pay: (member, amount) ->
    @dues[member] ?= 0
    @dues[member] += amount
    @

guild.pay("Ava", 10).pay("Ava", 5).pay "Bo", 20
present guild.describe()
present guild.dues
owed = (member forEvery member in guild.members when (guild.dues[member] orElse 0) < 20)
present "behind on dues: #{owed.join ', '}"
```
Prints `Night Owls has 2 members`, `{ Ava: 15, Bo: 20 }`, `behind on dues: Ava`. An object that holds data and the methods that work on it; `@` inside a method is the object the method was called on, and returning `this` lets calls chain. When several objects need the same shape, promote it to a [blueprint](/docs/basics/blueprints/).

## Where it breaks

**Assigning an object to another name does not copy it.** Both names point at the same record:

```mamba
player = {name: "Ava", stats: {hp: 100}}
alias = player
alias.name = "Changed"
present player.name

copy = {player...}
copy.name = "Only the copy"
copy.stats.hp = 1
present player.name, player.stats.hp
```
Prints `Changed`, then `Changed 1`. A spread copy is shallow: the inner `stats` object is still shared. Copy inner objects too (`{player..., stats: {player.stats...}}`), or use `_.cloneDeep` from the [standard library](/docs/basics/standard-library/).

**A brace-less object passed to a call ends at the line.** A trailing comma does not continue it; the next line becomes a second argument:

```mamba
show = (args...) -> present args.length, args
show name: "Bo",
  level: 4
show {name: "Bo", level: 4}
show
  name: "Cy"
  level: 1
```
Prints `2 [ { name: 'Bo' }, { level: 4 } ]`, then `1 [ { name: 'Bo', level: 4 } ]`, then `1 [ { name: 'Cy', level: 1 } ]`. Either put braces around the object or start it on its own indented line under the call. The [style guide](/docs/reference/style-guide/) asks for braces around any object you pass to a call.

**A missing member is `missing`, not an error.** Reading `player.title` when there is no title gives `missing`; reading a member *of* that (`player.title.length`) is the error. Check with `has` or `exists` first, or use a soak (`player.title?.length`):

```mamba
player = {name: "Ava"}
present player.title, player.title exists
present player.title?.length
present player has "title"
```
Prints `undefined false`, `undefined`, `false`.

**Numeric keys become text.** Object keys can also be symbols. `o[1]` and `o["1"]` are the same member, and a list used as a key becomes its text form. For keys that are not text, use a `Map`:

```mamba
o = {}
o[1] = "one"
present o["1"], Object.keys o
m = make Map
m.set 1, "one"
m.set "1", "text one"
present m.get(1), m.get("1"), m.size
```
Prints `one [ '1' ]` and `one text one 2`.

**Writing to a frozen object may fail silently.** In this non-strict CommonJS example the assignment is ignored. In an ES module the same assignment throws:

```mamba
frozen = Object.freeze {x: 1}
frozen.x = 2
present frozen.x
```
Prints `1`. `Object.freeze` protects the object’s own properties. Nested objects can still change.

**Use braces for an inline record.** The 2.0.2 candidate accepts `x = a: 1`. Write `x = {a: 1}` for clarity and compatibility. Getters (`get size()`) and `#private` members are not part of the language: use a method and a `_name` member by convention.

## In the course

- 3.3 The Proving Grounds: Destructuring, copying, counting, and three problems without a net (/learn/3-3-the-proving-grounds/)
- 3.4 Objects and Orcs: Object-Oriented Programming (/learn/3-4-objects-and-orcs/)

## Go deeper

- You Don't Know JS: Objects & Classes, chapter 1 "Object Foundations" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch1.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Working with objects — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects
- Smooth MambaScript: 04 Data structures (/book/04-data-structures/)
- Fancy Stuff: Computed keys (/docs/fancy/computed-keys/); Soak chains (/docs/fancy/soak-chains/); The Hard Parts: this (/docs/hard-parts/this/); Prototypes (/docs/hard-parts/prototypes/)
- Reference: Values (/docs/reference/#values); Object rest and spread (/docs/reference/#object-rest-and-spread)
