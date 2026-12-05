---
title: Blueprint bodies
section: docs
tier: fancy
description: The body of a blueprint is ordinary code that runs once when the blueprint is defined, so it can build methods in a loop, keep shared values and define statics with @.
sessions: [3.4, 3.10, 3.14]
go-deeper: ["YDKJS: this & Object Prototypes ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md", "MDN: Classes, static — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static", "Book: 08 Object Orientation", "Reference: blueprint → class"]
---
# Blueprint bodies

A *blueprint* describes a kind of object: its `constructor`, its methods. Most bodies are a list of
`name: -> …` lines and nothing else, and that is how they should look. But the body is not a form to fill
in; it is code, run once, at the moment the blueprint is defined. Inside it `@` is the blueprint itself, so
`@count = 0` makes a *static* (a value on the blueprint, not on each instance), `@make: ->` makes a static
method, a `forEvery` can define several methods at once through `@::`, and an assignment such as
`defaults = {…}` makes a value every method can see. Powerful, and far from the plain list a reader expects.

> **If you already know JavaScript:** the blueprint compiles to a function wrapper that builds the
> constructor, so arbitrary statements in the body are statements in that wrapper. `@count = 0` is
> `Counter.count = 0` (a static property), `@::name` is `Counter.prototype[name]`.

## Syntax

| In a body | Meaning |
|---|---|
| `name: -> …` | an instance method |
| `@name: -> …` | a static method, called as `Blueprint.name()` |
| `@count = 0` | a static value, `Blueprint.count` |
| `@::[expr] = fn` | an instance method whose name is computed (`@::` is the prototype) |
| `helper = value` | a variable shared by every method; declared in the surrounding scope |
| any statement | runs once, when the blueprint is defined |
| `X = blueprint` + indented body | an anonymous blueprint used as a value |

## Readable alternative

Write the methods out. Ten similar one-liners are easier to search, read and type-annotate than one loop
that generates them, and a value every method needs can be a plain module-level variable above the blueprint.

```mamba
blueprint Colours
  red: -> '<red>'
  green: -> '<green>'
present (make Colours).red()

# fancy: blueprint-bodies: the forEvery runs once at definition and installs one method per name on the prototype (https://mambascript.org/docs/fancy/blueprint-bodies)
blueprint Generated
  forEvery name in ['red', 'green']
    @::[name] = do (name) -> -> "<#{name}>"
present (make Generated).green()
```
It prints `<red>` and then `<green>`. The agent skill writes the comment shown above any body that is not a
plain list of members.

## Examples

```mamba
blueprint Counter
  @count = 0
  @make: ->
    @count += 1
    make Counter
  tick: -> 1
Counter.make()
Counter.make()
present [Counter.count, Counter::tick()]
```
It prints `[ 2, 1 ]`. `@count` lives on the blueprint, shared by everything; `Counter::tick` reaches the
method on the prototype without an instance.

```mamba
blueprint Thing
  @registry = []
  constructor: (@name) ->
    Thing.registry.push @name
  @all: -> @registry
make Thing 'a'
make Thing 'b'
present Thing.all()
```
It prints `[ 'a', 'b' ]`: a static list that every constructor call adds to, read back through a static
method.

```mamba
blueprint Settings
  defaults =
    theme: 'light'
    size: 12
  constructor: (options = {}) ->
    @options = {defaults..., options...}
present (make Settings theme: 'dark').options
```
It prints `{ theme: 'dark', size: 12 }`: the defaults object is built once and merged under whatever each
caller supplies.

```mamba
blueprint Shape
  forEvery [name, sides] in [['triangle', 3], ['square', 4]]
    @[name] = do (sides) -> -> sides
  describe: -> 'a shape'
present [Shape.triangle(), Shape.square(), (make Shape).describe()]
```
It prints `[ 3, 4, 'a shape' ]`: the loop installs two static functions, and `do (sides)` captures a
separate `sides` for each turn (see [do](/docs/fancy/do/)).

```mamba
makeCounter = -> blueprint
  @count = 0
  tick: -> @constructor.count += 1
A = makeCounter()
B = makeCounter()
(make A).tick()
(make A).tick()
(make B).tick()
present [A.count, B.count]
```
It prints `[ 2, 1 ]`. An anonymous blueprint is a value, so a function can mint a fresh one, each with its
own statics.

## Where it breaks

**A variable assigned in the body is not private.** It is declared in the scope *around* the blueprint and
is visible after it. All instances share it, which is often what you want, but it is not hidden. For a value
that must be hidden, wrap the blueprint in `do`.

```mamba
blueprint Timed
  started = 5
  age: -> started
present (make Timed).age()
present typeof started
Hidden = do ->
  secret = 7
  blueprint
    reveal: -> secret
present (make Hidden).reveal()
present typeof secret
```
It prints `5`, `number`, `7` and then `undefined`: `started` leaked, `secret` did not.

**A loop that defines methods needs `do`.** Without it every method closes over the same loop variable and
reports the last name.

```mamba
blueprint Wrong
  forEvery name in ['red', 'green']
    @::[name] = -> "<#{name}>"
w = make Wrong
present [w.red(), w.green()]
```
It prints `[ '<green>', '<green>' ]`. Compare the `do (name)` version above.

**A method named like a static is a different thing.** `@all: ->` is on the blueprint, `all: ->` is on
instances; `Thing.all()` and `(make Thing).all()` do not find each other.

```mamba
blueprint Thing
  @kind: -> 'static'
  kind: -> 'instance'
present [Thing.kind(), (make Thing).kind()]
```
It prints `[ 'static', 'instance' ]`.

**Statements in the body run once, at definition, not per instance.** A `present` in the body prints when the
file loads, whether or not anything is ever constructed. Per-instance work belongs in `constructor`.

```mamba
blueprint Loud
  present 'defining Loud'
  constructor: -> present 'making one'
present 'before'
make Loud
make Loud
```
It prints `defining Loud`, `before`, `making one`, `making one`.

**`yield` and `waitForIt` are refused directly in a body.** The body is not a function of its own, so a
`yield` there is MS4001 and a `waitForIt` in a constructor is a compile error; put them in a method.

## In the course

- 3.4 Objects and Orcs ([/learn/3-4-objects-and-orcs/](/learn/3-4-objects-and-orcs/)): the first blueprint
  and the first static.
- 3.10 Blueprints and @ ([/learn/3-10-blueprints-and-at/](/learn/3-10-blueprints-and-at/)): what `@` means
  in the body as against inside a method.
- 3.14 The @ rules ([/learn/3-14-the-at-rules/](/learn/3-14-the-at-rules/)): why `@constructor.count`
  works from an instance method.

## Go deeper

- You Don't Know JS: this & Object Prototypes, chapter 5 "Prototypes" —
  https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md. You Don't
  Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [static](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static).
- Smooth MambaScript, chapter 08 Object Orientation ([/book/08-object-orientation/](/book/08-object-orientation/)).
- Reference: [`blueprint` → `class`](/docs/reference/#blueprint--class) and [`@` → `this`](/docs/reference/#--this);
  Basics: [Blueprints](/docs/basics/blueprints/); Hard Parts: [this](/docs/hard-parts/this/),
  [Prototypes](/docs/hard-parts/prototypes/); Fancy: [Prototype patching](/docs/fancy/prototype-patching/).
