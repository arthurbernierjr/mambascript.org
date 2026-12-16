---
title: Prototypes
section: docs
tier: hard-parts
description: How one object borrows behaviour from another through a hidden link, what a blueprint really builds, and the :: shorthand for reaching the shared part.
sessions: [3.4, 9.2]
go-deeper: ["YDKJS: this & Object Prototypes (1st ed.) ch4–ch6 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/README.md", "YDKJS: Objects & Classes (2nd ed.) ch3 Classy Objects, ch5 Delegation — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/README.md", "MDN: Inheritance and the prototype chain — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain", "Book: 08 Object Orientation"]
---
# Prototypes

An object’s *prototype* is another object or `nothing`, which ends the lookup chain. When you ask an object for a property it does not have, the lookup follows the link and asks the prototype, then the prototype's prototype, until something answers or the chain runs out. That one mechanism is how a thousand knights share a single `attack` method, how `blueprint` works underneath, how `inheritsFrom` connects a child to its parent, and why a method you add to a blueprint after the fact appears on objects that already exist. When you call an inherited plain method through an instance, `@` refers to that instance.

> **If you already know JavaScript:** this is `[[Prototype]]`, `Object.create`, `Object.getPrototypeOf` and `F.prototype`, unchanged. `blueprint` compiles to a constructor function plus prototype methods (ES5 style, no `class` keyword in the output), `inheritsFrom` to a helper that links the prototypes and restores the constructor, `A::m` to `A.prototype.m`, and `areYouA` to `instanceof`. There are no getter/setter or `#private` syntaxes: use `Object.defineProperty`, `_name` properties or a closure.

## Syntax

| Form | Meaning |
|---|---|
| `Object.create proto` | a new empty object whose prototype is `proto` |
| `Object.getPrototypeOf obj` | follow the link one step |
| `Blueprint::method` | `Blueprint.prototype.method`: the shared part of a blueprint |
| `Blueprint::method = (…) -> …` | add or replace a method for every instance, existing ones included |
| `obj areYouA Blueprint` | is `Blueprint.prototype` somewhere on `obj`'s chain |
| `proto.isPrototypeOf obj` | the same question asked from an object instead of a constructor |
| `Object.hasOwn obj, 'k'` | does `obj` itself hold `k`, ignoring the chain |
| `'k' of obj`, `obj has 'k'` | does `obj` or anything on its chain hold `k` |
| `forEvery own k of obj` | walk own keys only; without `own` inherited enumerable keys come too |

## Examples

```mamba
# the mechanism by itself: a lookup that misses walks up the chain
base = {greeting: 'hi', hello: -> "#{@greeting} from #{@name}"}
derived = Object.create base
derived.name = 'derived'
present derived.greeting
present derived.hello()
present Object.getPrototypeOf(derived) is base
```
Prints `hi`, `hi from derived` and `true`. `derived` has no `greeting` and no `hello` of its own; both come from `base`, and `@` inside `hello` is still `derived`.

```mamba
# what a blueprint builds: a constructor function and a prototype object the instances link to
blueprint Vehicle
  constructor: (@wheels) ->
  describe: -> "#{@wheels} wheels"

car = make Vehicle 4
present typeof Vehicle
present car.describe()
present Object.hasOwn car, 'describe'
present Object.getPrototypeOf(car) is Vehicle.prototype
present Vehicle.prototype.constructor is Vehicle
```
Prints `function`, `4 wheels`, `false`, `true`, `true`. The method lives once, on `Vehicle.prototype`; each car holds only its own `wheels`.

```mamba
# inheritsFrom links two prototype objects; super reaches the one above
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"

blueprint Dog inheritsFrom Animal
  constructor: (name, @trick) ->
    super name
  speak: -> super() + ' (woof)'

rex = make Dog 'Rex', 'sit'
present rex.speak()
present rex.trick
present rex areYouA Animal
present Object.getPrototypeOf(Dog.prototype) is Animal.prototype
```
Prints `Rex makes a sound (woof)`, `sit`, `true`, `true`. The chain is `rex` → `Dog.prototype` → `Animal.prototype` → `Object.prototype`.

```mamba
# :: reaches the shared part; instances made earlier see the new method at once
blueprint Stack
  constructor: -> @items = []

early = make Stack
Stack::push = (x) -> @items.push x; @
Stack::peek = -> @items[@items.length - 1]
present Stack::push is Stack.prototype.push
early.push(1).push 2
present early.peek()
```
Prints `true` and `2`. `early` existed before `push` did, and finds it anyway, because the lookup happens at call time.

```mamba
# a realistic one: a game's item hierarchy with a registry on the parent and a mixin
blueprint Item
  @registry = []
  @register: (item) -> @registry.push item; item
  constructor: (@name, @weight) -> Item.register @
  label: -> "#{@name} (#{@weight}kg)"

blueprint Weapon inheritsFrom Item
  constructor: (name, weight, @damage) -> super name, weight
  label: -> super() + " +#{@damage}"

Describable =
  describe: -> "#{@label()} in slot #{@slot ? 'none'}"

Object.assign Weapon.prototype, Describable

sword = make Weapon 'sword', 3, 7
potion = make Item 'potion', 1
sword.slot = 1
present sword.describe()
present Item.registry.map (item) -> item.name
present typeof Weapon.register
present potion.describe?()
```
Prints `sword (3kg) +7 in slot 1`, `[ 'sword', 'potion' ]`, `function` and `undefined`. The compiler copies the parent’s own enumerable static properties onto `Weapon` when it defines the child. In contrast, the `Describable` mixin was copied onto `Weapon.prototype` only, so a plain `Item` has no `describe` and the soak `?()` returns `undefined` instead of throwing.

## How the chain is built

An ordinary constructor function has a `prototype` property, an ordinary object whose `constructor` points back at the function. `make F` does three things: creates a new object, sets its hidden link to `F.prototype`, and calls `F` with `@` set to the new object. Nothing is copied from `F.prototype`; the link is the whole inheritance.

A `blueprint` is the readable spelling of exactly that. `blueprint Vehicle` with a `constructor:` and some methods compiles to a constructor function named `Vehicle` and a set of assignments onto `Vehicle.prototype`. `inheritsFrom Animal` adds one step: the compiler links `Dog.prototype` to `Animal.prototype` using a temporary constructor. It also copies the parent’s own enumerable static properties. A static added later to `Animal` does not automatically appear on `Dog`. `super` inside a method calls the method of the same name on the prototype above.

Statics are properties of the constructor function: `@registry = []` in the blueprint body runs with `@` equal to the blueprint, so `Item.registry` exists and `Weapon.registry` initially holds a reference to that same array. Per-instance state belongs in the constructor; a line like `count = 0` in a blueprint body is a local variable of the body, not a field.

The chain ends at `Object.prototype`, which is where `toString`, `hasOwnProperty` and `valueOf` come from, and whose own prototype is `nothing`. `Object.create nothing` makes an object with no chain at all: a safe dictionary for untrusted keys, where `dict.constructor` is just a key like any other.

## Shadowing and where writes land

A read can find a property on the prototype. Assigning to an inherited, writable data property normally creates a local copy. `child.level = 'child'` creates an own property on `child` even when `proto.level` exists, and from then on `child.level` is answered before the chain is consulted. This is called *shadowing*. It has a quiet consequence for `+=`:

```mamba
proto = {count: 1}
child = Object.create proto
child.count += 1
present child.count
present proto.count
present Object.hasOwn child, 'count'
```
Prints `2`, `1`, `true`. The read found `1` on `proto`; the write created `count` on `child`. An inherited array behaves differently. Calling `child.items.push x` changes the shared array because the operation never assigns a new value to `child.items`.

Two cases do not shadow: a property up the chain that is marked read-only makes the write fail silently in non-strict code or throw in strict code, and a property up the chain that has a setter sends the write to the setter instead. Both are set up with `Object.defineProperty`.

## Delegation without blueprints

A blueprint is one way to use the chain. The other is to link plain objects directly and let each one *delegate* to the one above. The same program written both ways gives the same results:

```mamba
Task =
  setId: (id) -> @id = id; @
  describe: -> "task #{@id}"
UrgentTask = Object.create Task
UrgentTask.prepare = (id) -> @setId(id).priority = 'high'; @
UrgentTask.describeUrgent = -> @describe() + ' (urgent)'

job = Object.create UrgentTask
job.prepare 7
present job.describeUrgent()
present job.priority
present Object.hasOwn job, 'describe'
present Task.isPrototypeOf job
```
Prints `task 7 (urgent)`, `high`, `false`, `true`. State (`id`, `priority`) lands on `job`; behaviour stays on the two prototype objects; `@` is `job` even when the method was found two links up. The style gives distinct method names instead of overriding, and introspects with `isPrototypeOf` and `getPrototypeOf` instead of `areYouA`.

Mixins are the copying cousin: `Object.assign Target.prototype, Serializable, Comparable` copies method references onto one prototype so that one object can draw behaviour from several sources. The copy is shallow, so a nested object inside a mixin is shared, not duplicated. Borrowing a single method without copying is `Greeter.greet.call visitor`.

## Where it breaks

**Checking only own properties, or only the chain, when you meant the other.** `'k' of obj` and `obj has 'k'` answer `yes` for inherited keys (including `toString`); `Object.hasOwn obj, 'k'` answers only for the object itself. `forEvery k, v of obj` walks inherited enumerable keys too; add `own` to stay on the object.

```mamba
proto = {inherited: 1}
child = Object.create proto
child.mine = 2
present 'inherited' of child
present Object.hasOwn child, 'inherited'
allEnumerableKeys = (record) ->
  keys = []
  forEvery key of record
    keys.push key
  keys
present allEnumerableKeys child
present Object.keys child
```
Prints `true`, `false`, `[ 'mine', 'inherited' ]`, `[ 'mine' ]`. Only the full traversal visits the inherited key.

**Replacing the whole prototype object breaks `constructor`.** `Thing.prototype = {describe: -> …}` throws away the object that carried `constructor`, so `(make Thing).constructor` is `Object`. Add methods with `::` one at a time, or restore `constructor` with `Object.defineProperty` (non-enumerable, as the original was).

**There are no getters, setters or `#private` fields in a blueprint.** `get size: ->` is not a getter; it is a call of a function named `get` with an object argument. Write a method (`size: -> @items.length`, called as `q.size()`), or define an accessor on the prototype with `Object.defineProperty`. A line starting with `#` is a comment, so `#secret = 1` in a blueprint body declares nothing at all. Private state is an underscored property by convention, or a closure or `WeakMap` for a real guarantee.

```mamba
blueprint Temperature
  constructor: (@celsius) ->
Object.defineProperty Temperature.prototype, 'fahrenheit',
  get: -> @celsius * 9 / 5 + 32
  set: (f) -> @celsius = (f - 32) * 5 / 9
t = make Temperature 100
present t.fahrenheit
t.fahrenheit = 32
present t.celsius
```
Prints `212` and `0`.

**Class fields are not MambaScript.** `children = make Map` in a blueprint body is a local variable of the body, and `@count = 0` there is a *static*. Instance fields go in the constructor: `constructor: -> @children = make Map`.

**`inheritsFrom` a built-in gives methods, not the exotic behaviour.** `blueprint Stack inheritsFrom Array` inherits `push`, `pop` and `length` bookkeeping for the methods you call, but the instance is an ordinary object with `Array.prototype` on its chain: `Array.isArray` says `no`, and `s[5] = 9` does not grow `length`. For a real array, wrap one in a property instead of inheriting from it.

**Extending `Error` sets nothing by itself.** The compiled `super message` is `Error.call this, message`, which does not assign `message` or `stack` to the new object. Set them in the constructor (`@message = message`, `Error.captureStackTrace this, MyError`) and give `@name` a value, or the error reports as a plain `Error`. See [Error-handling design](/docs/hard-parts/error-handling-design/).

**`new.target` does not exist.** To tell a `make` call from a bare call inside a constructor function, test `this areYouA F`.

**A bound method (`=>`) gives every instance its own wrapper.** Give `Dog` a method `own: => @`, then create `a` and `b` with `make Dog`. Try `Object.hasOwn a, 'own'` and `Object.hasOwn Dog.prototype, 'own'`. Both return `yes`. The prototype holds the implementation. Each wrapper calls it with the original instance as the receiver. That explains why `a.own isnt b.own` and why a detached call still reaches the right dog.

**`Object.setPrototypeOf` on a live object is allowed but slow, and a cycle is refused.** Relinking `c` to `b` when `b` is already below `c` throws a `TypeError`. Decide the chain when the object is created, with `Object.create` or a blueprint.

## In the course

- 3.4 Objects and Orcs (Object-Oriented Programming): one blueprint, five hundred knights — the method lives once and `@` tells them apart — /learn/3-4-objects-and-orcs/
- Make two instances of `Queue` from [9.2 Trial of Blades](/learn/9-2-trial-of-blades/). Compare their `enqueue` methods with `is`, then compare their `items` arrays. Which one must each queue own for the two printers to work independently?
- Unit 3 addition, "Blueprints and `@`" (`blueprint`, `constructor: (@x) ->`, `inheritsFrom`, `super`, statics): the page to read after it.

## Go deeper

- You Don't Know JS: this & Object Prototypes, 1st edition, chapters 4 to 6 (mixing up "class" objects, prototypes, behaviour delegation); Objects & Classes, 2nd edition, chapter 3 "Classy Objects" and chapter 5 "Delegation" — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/README.md and https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/README.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapters; the explanations and code here are original.
- MDN: Inheritance and the prototype chain — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain
- Smooth MambaScript, chapter 8, Object Orientation — /book/08-object-orientation/
- Reference: `blueprint` → `class`, `inheritsFrom` → `extends`, `super`, `@` → `this` — /docs/reference/#blueprint--class, /docs/reference/#inheritsfrom--extends-super, /docs/reference/#--this
- Related pages: /docs/basics/blueprints/, /docs/basics/inheritsfrom-and-super/, /docs/fancy/prototype-patching/, /docs/fancy/blueprint-bodies/, /docs/hard-parts/this/
