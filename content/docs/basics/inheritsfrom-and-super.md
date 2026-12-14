---
title: inheritsFrom and super
section: docs
tier: basics
description: Building a new blueprint on top of an existing one, keeping everything it has, changing what needs changing, and calling up to the original with super.
sessions: [3.4, 3.10]
go-deeper: ["YDKJS: Objects & Classes ch3 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md", "MDN: extends — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends", "Book: 08 Object orientation"]
---
# inheritsFrom and super

When one kind of thing is a special case of another, you do not describe it from scratch. `blueprint Dog inheritsFrom Animal` says a dog is an animal with some differences: it inherits the methods and shared defaults of `Animal`, can add its own, and can replace (override) the ones that should behave differently. Inside an overriding method or constructor, `super` calls the version from the blueprint above, so the new behaviour can build on the old instead of repeating it.

> **If you already know JavaScript:** `inheritsFrom` is `extends` (the word `extends` still works); `super name` in a constructor is `super(name)`, `super()` in a method calls the parent's method of the same name, and bare `super` forwards all the arguments; the output uses an `extends$` helper over prototypes, so a subclass of `Error` must set `@message` itself.

## Syntax

| Form | Meaning |
|---|---|
| `blueprint Child inheritsFrom Parent` | `Child` inherits methods and shared defaults from `Parent` |
| `constructor: (a, @b) ->` + `super a` | run the parent's constructor with `a`; keep `b` for the child |
| `method: -> super() + " more"` | forward this call’s arguments to the parent’s `method` and build on the result |
| `method: -> super` | call the parent's `method` with the same arguments this one received |
| `method: -> super a, b` | call it with chosen arguments |
| a method with the same name as the parent's | overrides it; without `super`, the parent's version is not run |
| `child areYouA Parent` | `yes`: an instance belongs to every blueprint in its chain |
| `Child.staticName` | the child copies the parent’s own enumerable static properties when it is defined |

A child without a constructor uses the parent's. A chain may be as long as it needs (`Puppy inheritsFrom Dog inheritsFrom Animal`), and each `super` goes exactly one level up.

## Examples

```mamba
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"

blueprint Dog inheritsFrom Animal
  speak: -> "#{@name} barks"

blueprint Cat inheritsFrom Animal

present (make Dog "Rex").speak()
present (make Cat "Tom").speak()
```
Prints `Rex barks` and `Tom makes a sound`. `Dog` overrides `speak`; `Cat` adds nothing and inherits both the constructor and the method.

```mamba
blueprint Animal
  constructor: (@name) ->
  describe: -> "an animal named #{@name}"

blueprint Dog inheritsFrom Animal
  constructor: (name, @trick) ->
    super name
  describe: -> super() + " that can #{@trick}"

rex = make Dog "Rex", "sit"
present rex.describe()
present rex.name, rex.trick
present rex areYouA Dog, rex areYouA Animal, (make Animal "x") areYouA Dog
```
Prints `an animal named Rex that can sit`, `Rex sit`, `true true false`. The child's constructor hands `name` up with `super name` and keeps `trick`; `super()` in `describe` fetches the parent's sentence and extends it.

```mamba
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"
  @kingdom: "animalia"

blueprint Dog inheritsFrom Animal
  speak: -> super() + " (woof)"

blueprint Puppy inheritsFrom Dog
  speak: ->
    parentSentence = super()
    parentSentence.replace "woof", "yip"

present (make Puppy "Bit").speak()
present Puppy.kingdom
```
Prints `Bit makes a sound (yip)` and `animalia`. Each `super` climbs one level: `Puppy` asks `Dog`, which asks `Animal`. Each child copies the static property when its blueprint runs.

```mamba
blueprint Shape
  constructor: (@name) ->
  area: () :: Number -> 0
  describe: -> "#{@name} with area #{@area().toFixed 1}"

blueprint Circle inheritsFrom Shape
  constructor: (@radius) ->
    super "circle"
  area: -> Math.PI * @radius * @radius

blueprint Rect inheritsFrom Shape
  constructor: (@w, @h) ->
    super "rect"
  area: -> @w * @h

shapes = [make Circle(1), make Rect(2, 3), make Shape("blob")]
present shape.describe() forEvery shape in shapes
```
The parent promises a `Number` so its children can return fractional areas. Without the annotation the checker infers `Int` from `0`, which is too narrow for a rectangle with fractional dimensions.

Prints `circle with area 3.1`, `rect with area 6.0`, `blob with area 0.0`. `describe` lives once in `Shape` and calls `@area()`, which each child supplies; this is the pattern that makes a list of mixed shapes easy to handle.

```mamba
blueprint AppError inheritsFrom Error
  constructor: (@message, @status = 500) ->
    @name = "AppError"

blueprint NotFound inheritsFrom AppError
  constructor: (what) ->
    super "#{what} not found", 404
    @name = "NotFound"

blueprint Forbidden inheritsFrom AppError
  constructor: -> super "not allowed", 403

handle = (err) ->
  if err areYouA AppError
    "#{err.status} #{err.name}: #{err.message}"
  otherwise
    "500 unexpected: #{err.message}"

forEvery fail in [(-> panic make NotFound "order 7"), (-> panic make Forbidden), (-> nothing.name)]
  attempt
    fail()
  onFail err
    present handle err
```
Prints `404 NotFound: order 7 not found`, `403 AppError: not allowed`, `500 unexpected: Cannot read properties of null (reading 'name')`. A family of errors with a shared shape; `areYouA AppError` catches the whole family at once. Note that `AppError` stores `@message` itself in its constructor; see the `Error` example below for why.

## Where it breaks

**A child constructor that does not call `super` leaves the parent's setup undone.** The parent's properties are never set:

```mamba
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"

blueprint Robot inheritsFrom Animal
  constructor: (@model) ->

r = make Robot "RX"
present r.name, r.speak()
```
Prints `undefined undefined makes a sound`. Methods are inherited regardless, but `name` was never assigned. Call `super` (with the arguments the parent expects) whenever you write a constructor in a child.

**`super` into `Error` does not set `message`.** The compiled call into the built-in `Error` sets nothing on the new object, so a subclass that relies on `super "text"` has an empty message:

```mamba
blueprint BadError inheritsFrom Error
  constructor: (text) ->
    super text

blueprint GoodError inheritsFrom Error
  constructor: (@message) ->
    @name = "GoodError"

present (make BadError "lost").message is ""
e = make GoodError "found"
present e.message, e areYouA Error, "#{e}"
```
Prints `true` and `found true GoodError: found`. Assign `@message` (and `@name`) yourself when inheriting from `Error`; `areYouA Error` and `panic` work as expected.

**An override without `super` replaces, it does not extend.** If the parent's method did bookkeeping (counting, logging, validating), an override that forgets `super()` silently drops it. Decide on purpose: replace, or call `super()` and add to it.

**Call `super` before reading a property of its result.** For example, `super().length` reads the length of the returned value. `super.speak()` is an error (MS1117); inside `speak` write `super()`, and to reach a *different* parent method write `Animal::describe.call this`, a Fancy-tier form ([prototype patching](/docs/fancy/prototype-patching/)).

**Both `super` and `super()` forward the arguments this method received.** In a constructor with a different parameter list, pass the arguments explicitly (`super name`), as the examples above do.

**Mutable defaults can be shared across the hierarchy.** A list declared as a shared default in the parent is one list for every instance of every child. Create per-instance values in the constructor, as the [Blueprints](/docs/basics/blueprints/) page shows.

## In the course

- 3.4 Objects and Orcs: Object-Oriented Programming (/learn/3-4-objects-and-orcs/)
- 3.10 Blueprints and `@`: `blueprint`, `constructor: (@x) ->`, `inheritsFrom`, `super`, statics (/learn/3-10-blueprints-and/)

## Go deeper

- You Don't Know JS: Objects & Classes, chapter 3 "Classy Objects" (inheritance) — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch3.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: extends — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends; super — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/super
- Smooth MambaScript: 08 Object orientation (/book/08-object-orientation/)
- The Hard Parts: Prototypes (/docs/hard-parts/prototypes/); Error handling design (/docs/hard-parts/error-handling-design/)
- Reference: `inheritsFrom` → `extends`, `super` (/docs/reference/#inheritsfrom-extends-super)
