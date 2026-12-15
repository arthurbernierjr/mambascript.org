---
title: Blueprint bodies
section: docs
tier: fancy
description: The body of a blueprint is ordinary code that runs once when the blueprint is defined, so it can build methods in a loop, keep shared values and define statics with @.
sessions: [3.4, 3.10, 3.14]
go-deeper: ["YDKJS: this & Object Prototypes ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md", "MDN: Classes, static — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static", "Book: 08 Object Orientation", "Reference: blueprint → class"]
---
# Blueprint bodies

The arena prints one welcome sign for the gate, then a ticket for every player. Where should the code for each job go?

Code in the **blueprint body** runs when the definition is evaluated. Code in the **constructor** runs for each new instance. A method body waits until you call the method.

Try predicting the order of these four messages before you run the example.

```mamba
blueprint Ticket
  present 'Welcome to the arena'
  constructor: (@name :: String) -> present "Printing for #{@name}"
  admit: -> present "Admit #{@name}"

present 'Doors open'
first = make Ticket 'Aria'
second = make Ticket 'Bron'
```

The output is `Welcome to the arena`, `Doors open`, `Printing for Aria`, then `Printing for Bron`. Nobody has entered yet. Add `second.admit()` and you’ll see `Admit Bron`. Remove that call and both `make` lines and you still get the first two messages.

| How often? | Where to put the work | What `@` refers to here |
|---|---|---|
| Once when this definition runs | Directly in the body | `Ticket` |
| Once per `make Ticket` | Inside `constructor` | The new ticket |
| Every time the gate checks a ticket | Inside `admit` | The ticket before the dot in `second.admit()` |

## Syntax

| In a blueprint body | Meaning |
|---|---|
| `label: -> …` | Define a method on the prototype. An instance can call it as `actor.label()`. |
| `@training: -> …` | Define a static method called as `Actor.training()`. |
| `@count = 0` | Set a property of the blueprint itself, such as `Actor.count`. |
| `@[key] = fn` | Put a function on the blueprint under a computed name. |
| `@::[key] = fn` | Put a function on the prototype under a computed name. |
| `helper = value` | Assign a variable in the surrounding scope. |
| `X = blueprint` with an indented body | Assign an anonymous blueprint to `X`. |

At the top level of the body, `@` means the blueprint itself. For an ordinary method, look at the call. In `Actor.training()` the receiver is `Actor`. In `aria.label()` the receiver is Aria. In JavaScript terms, `@::[key]` in the body of `Actor` reaches `Actor.prototype[key]`.

## Readable alternative

If you know the names in advance, write out the methods. A reader can find `red` by name, and the type checker can see the declaration. Generate methods only when the list of names is itself useful data.

```mamba
blueprint Colours
  red: -> '<red>'
  green: -> '<green>'

# fancy: blueprint-bodies: install one method per colour when the blueprint is defined (https://mambascript.org/docs/fancy/blueprint-bodies)
blueprint Generated
  forEvery colour in ['red', 'green']
    @::[colour] = do (colour) -> -> "<#{colour}>"

paint = make Generated
present (make Colours).red()
present paint.red(), paint.green()
```

This prints `<red>` and then `<red> <green>`. Read the two arrows from left to right. The first belongs to a function that [do](/docs/fancy/do/) calls immediately with the current colour. It returns the second function, which remembers that colour until you call it. The loop installs that second function on the prototype. One turn makes `red`, the next makes `green`.

## Examples

Run each example separately.

### Count calls to a factory

A **factory** is a function that makes something for you. The desk counts how often someone asks it to issue a ticket. A player can also print a ticket at home. Should that advance the desk’s counter?

```mamba
blueprint Ticket
  @count = 0
  @issue: ->
    @count += 1
    make Ticket
  kind: -> 'arena'

first = Ticket.issue()
second = Ticket.issue()
third = make Ticket
present Ticket.count, third.kind()
present first.kind is second.kind, third.count is missing
present Object.hasOwn(Ticket, 'count'), Object.hasOwn(first, 'count')
```

This prints `2 arena`, `true true` and `true false`. We made three tickets. Only two went through `Ticket.issue()`, so only two advanced the counter. Inside that call `@count` means `Ticket.count`. The instance method `kind` is shared by all three tickets.

The last line asks who owns the field. To track replays **per ticket**, put `constructor: -> @plays = 0` and `replay: -> @plays += 1` inside the blueprint. Call `first.replay()` twice. Check `first.plays`, `second.plays` and `Ticket.count` in that order. You should get `2 0 2`. Each ticket has its own replay count and the desk has still issued just two tickets.

### Count every construction

```mamba
blueprint Visitor
  @registry = []
  constructor: (@name :: String) ->
    Visitor.registry.push @name
  @all: -> @registry

make Visitor 'Aria'
make Visitor 'Bron'
present Visitor.all()
```

This prints `[ 'Aria', 'Bron' ]`. Here the constructor records each name. Inside it `@name` belongs to the visitor and `Visitor.registry` is one list for the whole arena. The static method returns the list itself, so callers can also change it. Try `names = Visitor.all()` followed by `names.pop()`. Now check `Visitor.all()` again. If visitors should only receive a copy, change the last expression of `@all` to `@registry.slice()` and repeat the experiment.

### Reuse a set of defaults

```mamba
blueprint Settings
  defaults =
    theme: 'light'
    size: 12
  constructor: (options = {}) ->
    @options = {defaults..., options...}

dark = make Settings theme: 'dark'
plain = make Settings
present dark.options.theme, dark.options.size, plain.options.theme
```

This prints `dark 12 light`. The definition builds the defaults once. Each constructor call makes a fresh options object, copying the defaults first. A caller’s value for the same key wins. This is a shallow copy. A nested list in the defaults would still be shared.

### Generate static methods

```mamba
blueprint Shape
  forEvery [kind, sides] in [['triangle', 3], ['square', 4]]
    @[kind] = do (sides) -> -> sides

present Shape.triangle(), Shape.square()
```

This prints `3 4`. Compare `@[kind]` here with `@::[colour]` in the paint example. You can call `Shape.triangle()` directly. The `red` method lives on `Generated`’s prototype. We used `paint.red()` to call it through an instance.

### Give each group its own counter

```mamba
makeCounter = -> blueprint
  @count = 0
  tick: -> @constructor.count += 1

A = makeCounter()
B = makeCounter()
(make A).tick()
(make A).tick()
(make B).tick()
present A.count, B.count
```

This prints `2 1`. Each call to `makeCounter()` evaluates a new blueprint definition, so its body runs again. Two instances created from `A` both find `A` through `@constructor`. The instance created from `B` updates the other counter.

## Where it breaks

### A helper can escape the body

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

The four lines print `5`, `number`, `7` and `undefined`. Assigning `started` in the body introduces a variable in the surrounding scope here. The `do` block gives `secret` its own function scope. Outside code can still ask the instance to reveal the value, but it can’t directly read that local variable by name.

### Every method remembers the last colour

```mamba
blueprint Wrong
  forEvery colour in ['red', 'green']
    @::[colour] = -> "<#{colour}>"

paint = make Wrong
present paint.red(), paint.green()
```

This prints `<green> <green>`. The keys were assigned correctly during the loop. The functions read the same variable later, after the loop has finished. Try reversing the two colours in the list and predict both results. Use `do (colour)` as in the readable alternative to give each one its own value, or write out the two methods.

### Two methods can have the same name

```mamba
blueprint Ticket
  @kind: -> 'static'
  kind: -> 'instance'

present Ticket.kind(), (make Ticket).kind()
```

This prints `static instance`. Both calls work because the first finds a property on `Ticket` and the second finds a property on its prototype.

### Construction must finish synchronously

MambaScript rejects `yield` directly in the blueprint body or in a constructor with `MS4001`. It also rejects `waitForIt` in both places. Move that work into a method and call it once you have an instance. For example, give a ticket a `loadDetails` method if its seat assignment needs to come from a server.

## In the course

- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) introduces blueprints and instance methods.
- [3.10 Blueprints and @](/learn/3-10-blueprints-and/) compares shared lists with fresh inventories.
- [3.14 The @ rules](/learn/3-14-the-rules/) explains how to identify a method’s receiver.

## Go deeper

- Kyle Simpson, [You Don’t Know JS, this & Object Prototypes, chapter 5, Prototypes](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/ch5.md) (CC BY-NC-ND 4.0)
- [MDN on static members](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static)
- [Smooth MambaScript, chapter 8, Object Orientation](/book/08-object-orientation/)
- [Blueprints](/docs/basics/blueprints/), [The @ rules](/docs/hard-parts/this/), [Prototypes](/docs/hard-parts/prototypes/) and [Prototype patching](/docs/fancy/prototype-patching/)
- Reference entries for [`blueprint` and `class`](/docs/reference/#blueprint--class) and [`@` and `this`](/docs/reference/#--this)
