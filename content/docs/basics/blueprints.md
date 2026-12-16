---
title: Blueprints
section: docs
tier: basics
description: Use blueprint and make to give each player its own health and inventory while sharing the same methods.
sessions: [3.4, 3.5, 3.10]
go-deeper: ["YDKJS: Objects & Classes ch3 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md", "MDN: Classes — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes", "Book: 08 Object orientation"]
---
# Blueprints

Ava takes a hit. Bo’s health should stay exactly where it was. A **blueprint** defines the properties and methods players have in common. Each call to `make Player` builds a separate object, called an **instance**. In `ava.hit 30`, the method reads and updates `@hp` on Ava.

## When to use a blueprint

Use a blueprint when several objects follow the same rules and each needs to remember its own state between calls. Players lose health, orders accumulate items and quests switch between active and complete. For one record that only holds data, an [object literal](/docs/basics/objects/) is enough. A [factory function](/docs/hard-parts/scope-and-closures/) can keep a value private in a closure.

> **Coming from JavaScript?** `blueprint` compiles to a constructor function and a linked prototype. `make` creates an instance, and `@` stands for the current receiver. Ordinary methods live on the prototype, where all instances can find them.

## Syntax

| Form | Meaning |
|---|---|
| `blueprint Player` | Define the blueprint with indented members |
| `constructor: (@name, @hp = 100) ->` | Store the arguments as properties when an instance is created |
| `make Player "Ava"` | Build a player with the default health |
| `hit: (damage) ->` | Define an ordinary method |
| `@hp` inside `hit` | Read the health of the player receiving the call |
| `species: "human"` | Supply a shared default that an instance can override |
| `@count: 0` in the blueprint body | Store a static property on `Player` |
| `@fromRecord: (record) ->` | Define a static method called as `Player.fromRecord record` |
| `wave: =>` | Keep the instance as the receiver even on a detached call |
| `toString: ->` | Supply the text used in `"#{ava}"` |
| `ava areYouA Player` | Test whether `Player.prototype` is in Ava’s prototype chain |

## Examples

Run each example on its own. The different versions of `Player` each show one rule.

### Give two players one shared method

```mamba
blueprint Player
  constructor: (@name :: String, @hp :: Number = 100) ->
  hit: (damage :: Number) ->
    @hp = Math.max 0, @hp - Math.max(0, damage)
    @
  alive: -> @hp > 0

ava = make Player "Ava"
bo = make Player "Bo", 40
ava.hit 30
present ava.name, ava.hp, bo.hp
present ava.hit is bo.hit
present ava.hit(80).alive(), bo.alive()
```

The lines print `Ava 70 40`, `true` and `false true`. Both players use the same `hit` function. The inner `Math.max` treats negative damage as zero. The outer one keeps health from dropping below zero. The last line of `hit` returns the receiver, so `ava.hit(80).alive()` checks Ava immediately after the second hit.

Writing `@name` in the parameter list does the work of accepting `name` and assigning `@name = name`. Omit `hp` to start with 100 health. Pass `0` and the player starts with zero. At runtime, `missing` and `nothing` also trigger the default. With this `Number` annotation, strict checking rejects either value as an explicit argument.

### Keep a separate inventory for each player

```mamba
blueprint Bag
  constructor: ->
    @items = []
  add: (item :: String) ->
    @items.push item
  size: -> @items.length

first = make Bag
second = make Bag
first.add "potion"
present first.size(), second.size()
present Object.hasOwn(first, "items"), Object.hasOwn(first, "size")
present first.items is second.items, first.size is second.size
```

This prints `1 0`, `true false` and `false true`. Each constructor call creates a fresh list. Each bag owns its `items` and finds `size` on the prototype. The last line compares the lists themselves, then the functions themselves.

Replace both constructor lines with one member, `items: []`, at the same indentation as `add:`. Run it again. Now you’ll get `1 1`, `false false` and `true true`. Both bags find **one list** on the prototype. Adding a potion through either bag changes what the other sees.

### Put a counter and a factory on the blueprint

```mamba
blueprint Player
  species: "human"
  @count: 0
  constructor: (@name :: String) ->
    Player.count += 1
  @fromRecord: (record) -> make Player record.name

ava = make Player "Ava"
bo = Player.fromRecord {name: "Bo"}
present ava.species, bo.species
bo.species = "elf"
present ava.species, bo.species
present Player.count, ava.count
```

The output is `human human`, `human elf` and `2 undefined`. Bo’s assignment creates a property on Bo, leaving the shared default intact. Both creation paths run the constructor and increment `Player.count`. The static counter lives on `Player`, so reading `ava.count` gives `missing`, displayed as `undefined`.

### Describe a quest in one line

```mamba
blueprint Quest
  constructor: (@name :: String) ->
    @completed = no
  toggle: ->
    @completed = not @completed
  toString: ->
    state = if @completed then "done" otherwise "active"
    "#{@name} (#{state})"

quest = make Quest "Find the map"
present "#{quest}"
quest.toggle()
present "#{quest}"
present quest areYouA Quest, {name: "Find the map"} areYouA Quest
```

This prints `Find the map (active)`, `Find the map (done)` and `true false`. Interpolation calls `toString`. A plain record with a matching name lacks the prototype link that `areYouA` checks. In the Quest Log, keep `completed` on the quest and use its value when updating the card.

### Hand a method to a callback

```mamba
blueprint Player
  constructor: (@name :: String) ->
  greet: -> "hi #{@name}"
  wave: => "#{@name} waves"

ava = make Player "Ava"
host = {name: "Bo", greet: ava.greet, wave: ava.wave}
present host.greet()
present host.wave()
greetAva = ava.greet.bind ava
present greetAva()
present Object.hasOwn(ava, "greet"), Object.hasOwn(ava, "wave")
```

The first three lines print `hi Bo`, `Ava waves` and `hi Ava`. The ordinary method follows the call to `host.greet()`. The bound method keeps Ava even when called through `host`. The last line prints `false true`. Each player gets its own bound function for `wave`. Use `=>` when a method must always travel with its instance, or bind an ordinary method at the point you pass it along. See [The @ rules](/docs/hard-parts/this/).

## Where it breaks

**A constructor runs once per instance.** The blueprint body runs when the definition is evaluated. Put per-instance setup in `constructor:`. A bare assignment such as `count = 0` in the body assigns a variable. Use `@count = 0` inside the constructor for an instance property. See [Blueprint bodies](/docs/fancy/blueprint-bodies/).

**Construction is synchronous.** The compiler rejects `waitForIt` inside a constructor. Put slow work in a separate method and call it after `make`, or use a factory that waits for the data before building the instance.

**Field syntax differs from JavaScript.** A line starting with `#secret` is a comment. A leading underscore is only a naming convention. For a computed value use a method such as `size: -> @items.length`. See [Unsupported features](/docs/reference/unsupported/) for accessor and field syntax.

**Definitions execute in order.** Put `blueprint Player` before the first `make Player`. To specialize a player and reuse its setup, read [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/).

## In the course

- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) builds a character and checks which properties it owns.
- [3.5 Casting on the World](/learn/3-5-casting-on-the-world/) gives each quest its own completion state.
- [3.10 Blueprints and @](/learn/3-10-blueprints-and/) covers constructors, inheritance and static factories.

## Go deeper

- Kyle Simpson, [You Don’t Know JS, Objects & Classes, chapter 3](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md) (CC BY-NC-ND 4.0)
- [MDN on classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes)
- [Smooth MambaScript, chapter 8, Object orientation](/book/08-object-orientation/)
- [Prototypes](/docs/hard-parts/prototypes/), [Prototype patching](/docs/fancy/prototype-patching/) and the [blueprint reference](/docs/reference/#blueprint-class)
