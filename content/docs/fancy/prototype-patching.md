---
title: Prototype patching
section: docs
tier: fancy
description: Add or replace a method on a blueprint after it is defined with the double colon, so every instance, old and new, picks it up at once.
sessions: [3.4, 3.10, 3.14]
go-deeper: ["YDKJS: this & Object Prototypes ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md", "MDN: Object.prototype — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/prototype", "Book: 08 Object Orientation", "Reference: @ → this"]
---
# Prototype patching

Every blueprint keeps its methods in one shared place called the *prototype*. An instance does not own a
copy of `speak`; when you call `dog.speak()`, the instance looks in its blueprint's prototype and finds the
method there. The double colon `::` is a shortcut to that shared place: `Dog::speak` is the `speak` every
`Dog` uses. Assigning to it *patches* the blueprint after the fact, which lets you extend a blueprint you did
not write, or even a built-in like `String`. It is powerful and invisible, which is why the style guide asks
for `blueprint` with `@` first and `::` only where this page says.

> **If you already know JavaScript:** `Dog::speak` is `Dog.prototype.speak`, exactly, and
> `Dog::speak = -> …` is `Dog.prototype.speak = function () { … }`. Nothing else is generated.

## Syntax

| Form | Meaning |
|---|---|
| `Blueprint::name` | read the method or value `name` on the prototype |
| `Blueprint::name = value` | add or replace it for every instance, existing ones included |
| `Blueprint::[expr] = value` | a computed member, for example `Deck::[Symbol.iterator]` |
| `Parent::method.call this, args` | run the parent's version of a method on the current instance |
| `@::name` inside a blueprint body | the blueprint's own prototype (`this` is the blueprint there) |

`::` must be followed by a member: `x = A::` is a syntax error (`expected a property name after the dot`).
With spaces, `a :: B` is a type annotation, not a prototype access; the characters are the same, the
spacing decides.

## Readable alternative

The plain form is to put the method in the blueprint body. The patch form is for the cases where the body is
not yours: a built-in, a blueprint from a library, or a method that must be installed from data.

```mamba
# fancy: prototype-patching: String::shout adds a method to every string in the program (https://mambascript.org/docs/fancy/prototype-patching)
String::shout = -> @toUpperCase() + '!'
present 'hi'.shout()

# the plain form, when the blueprint is yours
blueprint Greeting
  constructor: (@text) ->
  shout: -> @text.toUpperCase() + '!'
present (make Greeting 'hi').shout()
```
It prints `HI!` twice.

## Examples

```mamba
blueprint Stack
  constructor: -> @items = []
Stack::push = (x) -> @items.push x; this
Stack::peek = -> @items[@items.length - 1]
s = (make Stack).push(1).push 2
present s.peek()
present Stack::push is Stack.prototype.push
```
It prints `2` and then `true`: the methods behave as if they had been written in the body, and `::` is
nothing more than the prototype.

```mamba
blueprint Stack
  constructor: -> @items = []
  push: (x) -> @items.push x; this
s = make Stack
Stack::size = -> @items.length
present s.push(1).size()
Stack::push = (x) -> @items.unshift x; this
present s.push(2).items
```
It prints `1` and then `[ 2, 1 ]`. The instance `s` existed before either patch, and it still sees them,
because it looks the method up at call time instead of keeping a copy.

```mamba
blueprint Deck
  constructor: (@cards) ->
Deck::[Symbol.iterator] = -> @cards.values()
present Array.from make Deck ['A', 'K']
present (card forEvery card from make Deck ['Q', 'J'])
```
It prints `[ 'A', 'K' ]` and `[ 'Q', 'J' ]`. A computed member in brackets lets you install a method whose
name is a symbol, which is how a blueprint becomes iterable so `forEvery … from` and `Array.from` can walk
it.

```mamba
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"
blueprint Dog inheritsFrom Animal
  speak: -> Animal::speak.call(this) + ' (woof)'
present (make Dog 'Rex').speak()
```
It prints `Rex makes a sound (woof)`. `super()` does the same job and reads better inside a method; the
`Parent::method.call this` form is for the moment you need a *different* ancestor's version, or a method
borrowed from a blueprint you do not inherit from.

## Where it breaks

**A patched method on a built-in shows up in key loops.** A method assigned with `::` is an ordinary,
enumerable property, so `forEvery key of someArray` lists it next to the indexes. `own` filters it out, and
`Object.defineProperty` with `enumerable: no` installs it the way the built-ins install theirs.

```mamba
Array::last = -> this[@length - 1]
present [1, 2, 3].last()
forEvery key of [9]
  present key
forEvery own key of [9]
  present key
```
It prints `3`, then `0` and `last`, then only `0`. Patch built-ins rarely, and when you do, loop with `own`
or with `forEvery item in list`.

**The spacing decides between a patch and a type.** `a::b` reads the prototype; `a :: B` declares that `a`
has type `B`. Written in the wrong place, one turns into the other and the error message will be about the
construct you did not mean.

```mamba
blueprint A
  m: -> 1
patched = A::m
present patched()
count :: Int = 3
present count
```
It prints `1` and `3`.

**`::` needs a member.** `x = A::` stops the compiler (`expected a property name after the dot`). To hand
the prototype itself to someone, write `A.prototype`.

**A method installed with `::` cannot see the blueprint body's local helpers.** Variables defined inside the
body (see [blueprint bodies](/docs/fancy/blueprint-bodies/)) are closed over by the methods written there;
a later patch from outside is a different scope and must be given what it needs as arguments or properties.

## In the course

- 3.4 Objects and Orcs ([/learn/3-4-objects-and-orcs/](/learn/3-4-objects-and-orcs/)): one blueprint, five
  hundred knights, and where the methods actually live.
- 3.10 Blueprints and `@` ([/learn/3-10-blueprints-and-at/](/learn/3-10-blueprints-and-at/)): the body form
  this page is the alternative to.
- 3.14 The `@` rules ([/learn/3-14-the-at-rules/](/learn/3-14-the-at-rules/)): why `Animal::speak.call this`
  needs the `call`.

## Go deeper

- You Don't Know JS: this & Object Prototypes, chapter 5
  ([Prototypes](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md)).
  You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [Inheritance and the prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain).
- Smooth MambaScript, chapter 08 Object Orientation ([/book/08-object-orientation/](/book/08-object-orientation/)):
  methods, `this`, blueprints and prototypes from first principles.
- Reference: [`@` → `this`](/docs/reference/#this) and [`blueprint` → `class`](/docs/reference/#blueprint-class);
  the Hard Parts page [Prototypes](/docs/hard-parts/prototypes/); the Basics page
  [Blueprints](/docs/basics/blueprints/); [the style guide](/docs/reference/style-guide/) on `blueprint`
  with `@` over patching.
