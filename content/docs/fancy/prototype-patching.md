---
title: Prototype patching
section: docs
tier: fancy
description: Add a method to a blueprint after creating an instance. Trace which objects see the change and which keep their own version.
sessions: [3.4, 3.10, 3.14]
go-deeper: ["YDKJS: this & Object Prototypes ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md", "MDN: Object.prototype — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/prototype", "Book: 08 Object Orientation", "Reference: @ → this"]
---
# Prototype patching

Imagine adding a way to count cards after several decks already exist. Each deck has its own cards. The decks can share a method through the blueprint’s **prototype**, an object that supplies properties when an instance has no matching property of its own. Assigning a method there after the blueprint is defined is called **prototype patching**.

> **If you already know JavaScript:** `Deck::size` reads `Deck.prototype.size`. A method added with ordinary assignment to a fresh property is enumerable. An instance’s own property with the same name wins during lookup.

## Syntax

| Form | Meaning |
|---|---|
| `Deck::size` | Read the shared property |
| `Deck::size = -> @cards.length` | Install a method that counts the receiving deck’s cards |
| `Deck::[Symbol.iterator]` | Access a property whose key is a symbol |
| `Deck::size.call(other)` | Run the shared method with `other` as its receiver |
| `Deck.prototype` | Refer to the prototype object itself |

Use a patch when a separate setup step must extend a blueprint you control, such as adding iteration support after loading it. Run that step before anyone calls the new method. Avoid changing shared built-ins like `Array`. Code elsewhere in the program can see the change, and another library could use the same name.

## Readable alternative

When the method belongs on every deck from the beginning, put it in the blueprint. A reader can then find it next to the constructor that creates the data it uses.

```mamba
blueprint Deck
  constructor: (@cards) ->
  size: -> @cards.length

deck = make Deck ["A", "K"]
present deck.size()
```

This prints `2`. The call supplies the receiver, so `@cards` reads the cards on `deck`.

## Examples

### Compare old, new and customised instances

```mamba
blueprint Deck
  constructor: (@cards) ->

first = make Deck ["A", "K"]
special = make Deck ["Q"]
special.size = -> "hidden"

Deck::size = -> @cards.length
second = make Deck ["J"]
present first.size(), second.size(), special.size()

Deck::size = -> "#{@cards.length} left"
present first.size(), second.size(), special.size()
```

The first line prints `2 1 hidden`. Both ordinary decks find the shared method, including the deck created before the patch. The next line prints `2 left 1 left hidden`. The replacement affects both ordinary decks. The `special` deck has its own `size`, so the lookup stops there each time.

### Let a loop read a deck

```mamba
blueprint Deck
  constructor: (@cards) ->

deck = make Deck ["A", "K"]
Deck::[Symbol.iterator] = -> @cards.values()

present Array.from deck
forEvery card from deck
  present card
```

This prints `[ 'A', 'K' ]`, then `A` and `K` on separate lines. The symbol names the method that supplies an iterator. Each request gets a fresh iterator from the cards, so the loop can still read both values after `Array.from` has finished.

## Where it breaks

**A key loop can pick up the new method.** After the first patch, `forEvery key of first` includes both `cards` and the inherited `size`. Use `forEvery own key of first` for the instance’s own keys. On `special`, even an own-key loop includes `size` because that deck defines it directly.

**A detached method loses its receiver.** Saving `count = Deck::size` gives you the function. Calling `count()` gives it no deck to read. Use `first.size()` or `count.call(first)` when you intend to count the first deck’s cards. Write the method with `->` so the call supplies `@`.

**Watch the spaces.** The two colons in `count :: Int = 3` introduce a type annotation. Write `Deck::size` without spaces for prototype access. The shorthand needs a member, so use `Deck.prototype` instead of ending a line with `Deck::`.

**A patch uses the scope where it was defined.** If a separate module installs the patch, pass in or import any helper functions the method needs. See [blueprint bodies](/docs/fancy/blueprint-bodies/).

## Your turn

In the first patch example, add `first.cards.push "Q"` just before the second print. Predict which results will change. Then remove the line that assigns `special.size` and run the example again.

**Check your answer.** The extra card changes only `first`, so the second print becomes `3 left 1 left hidden`. Without its own method, `special` now reports `1` on the first print and `1 left` on the second. The decks share a method while keeping separate card lists.

## In the course

- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) asks how two wolves could accidentally share their health.
- [3.10 Blueprints and @](/learn/3-10-blueprints-and/) shows how a shared method can change just one knight.
- [3.14 The @ Rules](/learn/3-14-the-rules/) follows the receiver when a method is called separately.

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
