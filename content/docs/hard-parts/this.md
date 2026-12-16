---
title: The @ rules (this)
section: docs
tier: hard-parts
description: Predict which object @ refers to in ordinary methods, detached callbacks, event listeners and bound arrows.
sessions: [3.4, 3.5, 3.14, 4.11]
go-deeper: ["YDKJS: this & Object Prototypes (1st ed.) ch1–ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/README.md", "YDKJS: Objects & Classes (2nd ed.) ch4 This Works — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch4.md", "MDN: this — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this", "Book: 08 Object Orientation"]
---
# The @ rules (this)

In `hero.introduce()`, `@name` reads the hero’s name. Save that same method in `introduce` and call `introduce()`, and the hero is gone from the call. The function still exists. The **receiver** is the value it gets as `@` when it runs. A quick way to diagnose a surprising result is to return `@` and compare it with the object you expected. That works even when reading `@name` would throw.

**Running the examples.** The rally example uses the standard library to visit the team. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## When to use @

Use `@` when a method needs to read or change the object receiving the call. Use `->` for an ordinary method and check **how it is called**. Use `=>` for a callback that needs to keep the surrounding receiver. A callback that only uses a named variable such as `card` can use `->` and remember the variable through a [closure](/docs/hard-parts/scope-and-closures/).

> **Coming from JavaScript?** `@` means `this`. MambaScript’s `--strict` flag enforces type checks at compile time. JavaScript strict mode controls what a bare call supplies at runtime. You can pass the type check and still lose a receiver.

## Syntax

| Form | Receiver |
|---|---|
| `@name`, `@name = value`, `@report()` | Read, write or call through the current receiver |
| `obj.read()`, `obj[key]()` | `obj` for an ordinary method, even if you looked up its name in `key` |
| `read()` | No explicit receiver |
| `read.call obj, a, b` | `obj` for this call, with individual arguments |
| `read.apply obj, [a, b]` | `obj` for this call, with an argument list |
| `bound = read.bind obj` | A new function that keeps `obj` for ordinary calls |
| `make Player "Ava"` | A new player during construction |
| `constructor: (@name) ->` | Assign the parameter to the new player’s `name` |
| `=> @name` inside a method | The receiver captured when the callback is created |

## Examples

### Give one function two receivers

```mamba
introduce = -> "I am #{@name}"
hero = {name: "Aria", introduce}
guest = {name: "Bo", introduce}

present hero.introduce()
present guest.introduce()
present hero.introduce is guest.introduce
```

This prints `I am Aria`, `I am Bo` and `true`. The function is shared. The object before the final dot determines which name it reads. In `guest.introduce` there’s no call yet. The parentheses in `guest.introduce()` are where the receiver matters.

### Change one player and keep the other

```mamba
blueprint Player
  constructor: (@name) ->
  rename: (name) ->
    @name = name
    @
  read: -> @name

aria = make Player 'Aria'
bron = make Player 'Bron'
present aria.rename('Ari').read(), bron.read()
present aria.read is bron.read
```

The output is `Ari Bron` and `true`. In `@name = name`, the left side writes a field on Aria. The right side reads the incoming argument. The last line of `rename` hands Aria back, so the next dot still has a player to work with. If you remove that final `@`, the method returns the new name. Does the string `'Ari'` have a `read` method?

### See a detached call without crashing

```mamba
hero =
  name: "Aria"
  receiver: -> @

loose = hero.receiver
fixed = loose.bind hero
present hero.receiver() is hero
present loose() is hero
present fixed() is hero
present loose() is globalThis, loose() is missing
```

The first three lines print `true`, `false` and `true`. For the middle call, the last line identifies the value you actually received.

| Where `receiver` was defined | Last line | What if you tried `@name`? |
|---|---|---|
| CommonJS without a strict directive | `true false` | You might read a global name |
| Strict JavaScript, including an ES module | `false true` | You’d get a `TypeError` |

The mode of the function itself matters. Calling a function from an ES module doesn’t make a function defined elsewhere strict.

### Keep the party’s rallying cry

```mamba
blueprint Party
  constructor: (@members, @shout) ->
  rally: ->
    _.map @members, (member) => "#{member} says #{@shout}"

party = make Party ["Conan", "Merlin"], "Onward!"
present party.rally().join " / "
```

This prints `Conan says Onward! / Merlin says Onward!`. The call `party.rally()` supplies the party. The inner `=>` keeps that party as `@` when `_.map` supplies a member’s name. The name and the shout arrive by two different routes.

Native array methods such as `map` and `forEach` can supply an ordinary callback with a receiver through a second argument. Try this when you specifically want the caller to choose the context.

```mamba
members = ['Aria', 'Bron']
party = {shout: 'Together!'}
speak = (member) -> "#{member} says #{@shout}"
present members.map(speak, party).join ' / '
```

You’ll see `Aria says Together! / Bron says Together!`. The native `map` passes each member as an argument and uses `party` for `@`. To change the shout for one run, pass a different party in the second slot.

### Handle a quest event without losing the board

An ordinary function passed to `addEventListener` runs with the listener’s target as its receiver. A bound method keeps its instance. This example uses `EventTarget` in a browser or Node 18+ so you can try both handlers without an HTML page.

```mamba
blueprint Board
  constructor: ->
    @completed = 0
  onComplete: (event) =>
    @completed += 1
    present @completed, @ is event.currentTarget

board = make Board
list = make EventTarget
list.addEventListener "complete", (event) ->
  present @ is event.currentTarget
list.addEventListener "complete", board.onComplete
list.dispatchEvent make Event "complete"
list.removeEventListener "complete", board.onComplete
list.dispatchEvent make Event "complete"
present board.completed
```

The first dispatch prints `true` and `1 false`. The ordinary listener sees `list` as `@`. The bound method sees `board`, so the count lands on the board. During these calls both see the same `event.currentTarget`.

The second dispatch prints just `true`. The final count is `1`. The board supplied the same function for registration and removal. If you choose `bind` instead, save its result. Calling `bind` twice creates two different functions.

For a delegated click in the Quest Log, `event.currentTarget` is the container with the listener. `event.target` can be a button or an element inside it. Use the event to locate the clicked card. If the handler only needs the event and a named `quests` array, an ordinary `(event) ->` works.

## The four rules for ordinary functions

Start with the call expression. Use the first rule that fits.

1. **Construction.** `make Player "Ava"` creates a new receiver linked to `Player.prototype` and runs the constructor on it.
2. **Explicit binding.** `call` and `apply` supply the receiver for one call. `bind` fixes it for future ordinary calls. A later `call` cannot replace a bound receiver.
3. **Method call.** In `party.leader.introduce()` the receiver is `party.leader`. This holds even when the method is found on a prototype.
4. **Bare call.** In `introduce()` a strict function receives `missing`, displayed as `undefined`. A non-strict function receives the global object. Functions defined in ES modules are strict. A callback API can also supply an explicit receiver, as the event example shows.

### Choose between call, apply and bind

```mamba
score = (base, bonus) -> @level + base + bonus
hero = {level: 10}
other = {level: 50}

present score.call hero, 2, 3
present score.apply other, [2, 3]
heroScore = score.bind hero
present heroScore.call other, 2, 3
```

This prints `15`, `55` and `15`. The last call still uses the hero. `bind` returns a new function, leaving `score` available for other receivers. With an ordinary constructible function, `make` takes precedence over a receiver supplied by `bind`.

One wrinkle with `call` and `apply` is what happens if you pass `nothing` or `missing` as the receiver. A non-strict ordinary function substitutes the global object. A strict ordinary function receives that exact value. To give the formatter a safe receiver in either mode, pass a record with the fields it reads.

## How => keeps the receiver

An inner `=>` captures the surrounding `@` when the function is created. Changing the call later with `call`, `apply` or `bind` cannot change what it captured. A bound arrow written directly in an object literal captures the surrounding receiver too. Use `->` there when you want the object before the dot.

A blueprint method written with `=>` gets a wrapper on each instance. The wrapper calls the shared implementation on the prototype with that instance as receiver. This makes a method safe to hand to another function and costs one wrapper per instance.

```mamba
blueprint Button
  constructor: (@label) ->
  read: -> @label
  onPress: => @label

save = make Button "Save"
cancel = make Button "Cancel"
press = save.onPress
present save.read is cancel.read
present save.onPress is cancel.onPress
present press.call cancel
save.label = "Save draft"
present press()
```

This prints `true`, `false`, `Save` and `Save draft`. Each callback stays with one button and reads its current label. Keep ordinary methods shared when you only call them through the object.

A wrapper like `-> save.read()` looks up `save` each time it runs. A function made with `save.read.bind save` keeps the object you supplied when you called `bind`. Reassigning `save` to another button will make those two approaches behave differently.

## Where it breaks

**A local variable and a property can have the same name.** A closure can remember a local variable while the call supplies a different receiver.

```mamba
makeReader = (name) ->
  -> "#{name} sees #{@name}"

reader = makeReader "Aria"
present reader.call {name: "Bo"}
```

This prints `Aria sees Bo`. The parameter `name` comes from the enclosing call. The property `@name` comes from the receiver. Likewise, writing `@calls` changes a property on the receiver. Use a variable in a closure to keep a private count.

**A static method has its own call site.** In `Mage.reset()` an ordinary static method sees `Mage` as `@`, even if the method was copied from `Character`. Use the parent’s name explicitly when every child must change the parent’s counter.

**Bound arrows have their own arguments.** MambaScript compiles `=>` to a function that preserves the surrounding receiver and receives its own arguments. Use `(args...) => args.length` to count them.

**A constructor can replace its instance.** Returning another object from a constructor gives that object back to the caller. Blueprint constructors suppress implicit returns. An ordinary constructor function can implicitly return the object from its final expression, so end it with a bare `return` when needed.

**Top-level `@` depends on the module.** In a CommonJS file it normally starts as the exports object. In an ES module it is `missing`. Use `globalThis` when you specifically need the global object.

## In the course

- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) detaches a hero’s method and fixes the party callback.
- [3.5 Casting on the World](/learn/3-5-casting-on-the-world/) uses closures and delegated events.
- [3.14 The @ Rules](/learn/3-14-the-rules/) tests the four rules in a receiver lab.
- [4.11 The Second Circle](/learn/4-11-the-second-circle/) passes callbacks to children.

## Go deeper

- [Blueprints](/docs/basics/blueprints/), [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/), [Prototypes](/docs/hard-parts/prototypes/) and the [receiver reference](/docs/reference/#this)
- [Smooth MambaScript, chapter 8, Object orientation](/book/08-object-orientation/)
- Kyle Simpson, You Don’t Know JS, [this & Object Prototypes, chapters 1 and 2](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/README.md) and [Objects & Classes, chapter 4](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch4.md) (CC BY-NC-ND 4.0)
- [MDN on this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this)
