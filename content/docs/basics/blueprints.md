---
title: Blueprints
section: docs
tier: basics
description: Describing a kind of thing once, with its data and its actions, then making as many of them as you need with make.
sessions: [3.4, 3.10]
go-deeper: ["YDKJS: Objects & Classes ch3 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md", "MDN: Classes — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes", "Book: 08 Object orientation"]
---
# Blueprints

A blueprint describes a kind of thing: what each one knows (its properties) and what each one can do (its methods). `blueprint Player` with a `constructor` that sets `@name` and `@hp`, and methods such as `hit` and `alive`, is the plan; `make Player "Ava"` builds a player from it, and every player built that way has its own `name` and `hp` and shares the methods. Inside a method, `@` means "the one this was called on": `@hp` is this player's hp.

> **If you already know JavaScript:** `blueprint` is `class` (the word `class` still works), `make` is `new`, `@` is `this`, `constructor: (@name) ->` assigns `this.name` from the parameter, `@method: ->` is a static, `::` reaches the prototype, and `=>` binds `this`; getters, setters, `#private` fields and class fields are not available.

## Syntax

| Form | Meaning |
|---|---|
| `blueprint Name` + indented members | define a blueprint |
| `constructor: (a, b) ->` | runs once for each `make`; sets up the new thing |
| `constructor: (@name, @hp = 100) ->` | a parameter written with `@` is stored as a property at once |
| `method: (args) -> body` | something every instance can do; `@` is the instance |
| `@count` | a property of the instance (inside methods) |
| `@create: (args) ->` | a static: belongs to the blueprint itself, called as `Name.create …` |
| `species: "human"` | a shared default value every instance reads until it sets its own |
| `make Name a, b` | build an instance (`new` also works) |
| `thing areYouA Name` | was `thing` built from `Name` (or something that inherits from it) |
| `toString: -> …` | what the instance looks like inside `"#{thing}"` |
| `method: => body` | a method that keeps `@` even when passed around as a bare function |

Inheritance (`inheritsFrom`, `super`) has its own page: [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/).

## Examples

```mamba
blueprint Player
  constructor: (@name, @hp = 100) ->
  hit: (damage) ->
    @hp -= damage
    @
  alive: -> @hp > 0

ava = make Player "Ava"
bo = make Player "Bo", 40
ava.hit 30
present ava.name, ava.hp, bo.hp
present ava.hit(80).alive(), bo.alive()
```
Prints `Ava 70 40` and `false true`. Two players, each with their own `hp`; `hit` returns `this` so calls can chain.

```mamba
blueprint Player
  constructor: (@name, @hp = 100) ->
  toString: -> "#{@name} (#{@hp} hp)"

ava = make Player "Ava"
present "#{ava}"
present String(ava), ava areYouA Player, {} areYouA Player
present Object.keys ava
```
Prints `Ava (100 hp)`, `Ava (100 hp) true false`, `[ 'name', 'hp' ]`. `toString` decides how an instance reads inside text; `areYouA` asks where a value came from; only the properties set on the instance show up in `Object.keys`.

```mamba
blueprint Player
  species: "human"
  @count: 0
  constructor: (@name) ->
    Player.count += 1
  @fromRecord: (record) -> make Player record.name

ava = make Player "Ava"
bo = Player.fromRecord {name: "Bo"}
present ava.species, bo.species
bo.species = "elf"
present ava.species, bo.species
present Player.count, ava.count
```
Prints `human human`, `human elf`, `2 undefined`. A plain member is a shared default each instance can override for itself; `@count` and `@fromRecord` belong to the blueprint, not to the instances.

```mamba
blueprint Clock
  constructor: ->
    @ticks = 0
    @tick = => @ticks += 1

clock = make Clock
tick = clock.tick
tick()
tick()
present clock.ticks
present [1, 2, 3].map(clock.tick).length, clock.ticks
```
Prints `2` and `3 5`. A method written with `=>` keeps `@` pointing at its clock even when it is handed to `map` or stored in a variable. For why `->` would lose it, see [this](/docs/hard-parts/this/).

```mamba
blueprint Order
  @nextId: 1
  constructor: (@customer, @lines = []) ->
    @id = Order.nextId
    Order.nextId += 1
    @status = "new"
  add: (item, price, quantity = 1) ->
    @lines.push {item, price, quantity}
    @
  total: ->
    (line.price * line.quantity forEvery line in @lines).reduce ((a, b) -> a + b), 0
  pay: ->
    panic "order #{@id} is already #{@status}" unless @status is "new"
    @status = "paid"
    @
  toString: -> "order ##{@id} for #{@customer}: $#{@total().toFixed 2} (#{@status})"

order = make Order "Ava"
order.add("tea", 2.5, 2).add("cake", 4.75).pay()
present "#{order}"
attempt
  order.pay()
onFail err
  present err.message
present "#{make Order 'Bo'}"
```
Prints `order #1 for Ava: $9.75 (paid)`, `order 1 is already paid`, `order #2 for Bo: $0.00 (new)`. A blueprint that owns its data, enforces one rule in `pay`, numbers its instances with a static counter, and knows how to describe itself.

## Where it breaks

**A method handed around as a bare function loses `@`.** `greet = player.greet` then `greet()` runs with `@` pointing at nothing useful; the default Node example reads `missing`. In a strict context such as an ES module, reading `@name` on a detached call can throw:

```mamba
blueprint Player
  constructor: (@name) ->
  greet: -> "hi #{@name}"
  wave: => "#{@name} waves"

ava = make Player "Ava"
greet = ava.greet
wave = ava.wave
present greet()
present wave()
present ava.greet.bind(ava)()
```
Prints `hi undefined`, `Ava waves`, `hi Ava`. Use `=>` for methods that will be passed as callbacks, or `.bind` at the hand-off. The [this](/docs/hard-parts/this/) page has the full set of rules.

**`@count: 0` is a static, not an instance default.** It lives on the blueprint and is read as `Player.count`; `ava.count` is `missing`. For a value every instance starts with, write `count: 0` (shared default) or set `@count = 0` in the constructor (own property):

```mamba
blueprint Counter
  shared: 0
  @static: 0
  constructor: -> @own = 0

c = make Counter
present c.shared, c.own, c.static, Counter.static
```
Prints `0 0 undefined 0`.

**A shared default that is a list or an object is shared for real.** `items: []` in the body is one list that every instance pushes into. Create such values in the constructor:

```mamba
blueprint Bag
  shared: []
  constructor: -> @own = []

a = make Bag
b = make Bag
a.shared.push "x"
a.own.push "x"
present b.shared.length, b.own.length
```
Prints `1 0`.

**No getters, setters, `#private` fields or class fields.** `get size()`, `#secret` and `count = 0` inside a blueprint body are not MambaScript. Write a method (`size: -> @items.length`), a `_name` property by convention, and `@count = 0` in the constructor. `waitForIt` inside a constructor is also refused, because building a thing cannot wait; put the slow work in a method and call it after `make`.

**The blueprint body runs as code.** It is a Fancy-tier property ([blueprint bodies](/docs/fancy/blueprint-bodies/)): you may compute members or declare helpers there, but a stray statement in the body runs once at definition time, not per instance.

**`blueprint` names are variables.** Defining a blueprint inside a function makes it local to that function, and a blueprint defined after the line that uses it is `missing` at that moment, exactly like a function.

## In the course

- 3.4 Objects and Orcs: Object-Oriented Programming (/learn/3-4-objects-and-orcs/)
- 3.10 Blueprints and `@`: `blueprint`, `constructor: (@x) ->`, `inheritsFrom`, `super`, statics (/learn/3-10-blueprints-and/)

## Go deeper

- You Don't Know JS: Objects & Classes, chapter 3 "Classy Objects" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Classes — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes
- Smooth MambaScript: 08 Object orientation (/book/08-object-orientation/)
- The Hard Parts: this (/docs/hard-parts/this/); Prototypes (/docs/hard-parts/prototypes/); Fancy Stuff: Blueprint bodies (/docs/fancy/blueprint-bodies/); Prototype patching (/docs/fancy/prototype-patching/)
- Reference: `blueprint` → `class` (/docs/reference/#blueprint-class); `@` → `this` (/docs/reference/#this)
