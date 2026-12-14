---
title: The @ rules (this)
section: docs
tier: hard-parts
description: What @ points at inside a function, decided by how the function is called and not by where it was written, and the four rules that settle it every time.
sessions: [3.4, 3.5, 4.11]
go-deeper: ["YDKJS: this & Object Prototypes (1st ed.) ch1–ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/README.md", "YDKJS: Objects & Classes (2nd ed.) ch4 This Works — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch4.md", "MDN: this — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this", "Book: 08 Object Orientation"]
---
# The @ rules (this)

Inside a function, `@` (spoken "this") is a name for *the object the function is currently working for*. It lets one method body serve a thousand objects: `greet: -> "hi #{@name}"` reads the name of whichever object it was called on. The hard part is that `@` is not decided by where the function was written, the way every other name is. It is decided fresh on every call, by the shape of the call itself. Four rules cover every case, and once you can name the rule at a call site you can predict `@` without running the program.

> **If you already know JavaScript:** `@` is `this`, `@x` is `this.x`, and the four binding rules (default, implicit, explicit, `new`) are JavaScript's. Two differences: these examples assume non-strict CommonJS, where an ordinary plain call gives `this` the global object. In ES modules it gives `undefined`. Also, `=>` compiles to a regular function with the outer `this` captured, not to an arrow, so `arguments` inside it is its own.

## Syntax

| Form | Meaning |
|---|---|
| `@`, `this` | the receiver of the current call |
| `@name`, `@name = v`, `@method()` | read, write and call through the receiver |
| `constructor: (@name) ->` | a parameter written with `@` is assigned to the receiver on entry |
| `-> …` | a plain function: `@` is decided by the call site |
| `=> …` | a bound function: `@` is fixed to the `@` of the place where it was written |
| `f.call obj, a, b`, `f.apply obj, [a, b]` | call `f` with `@` set to `obj` |
| `f.bind obj` | a new function whose `@` is `obj` for ordinary calls |
| `make Blueprint args` | a constructor call: `@` is the newly created object |

## Examples

```mamba
# one function body, many owners: @ is whoever is before the dot
whoAmI = -> @name
alice = {name: 'alice', whoAmI}
bob = {name: 'bob', whoAmI}
present alice.whoAmI()
present bob.whoAmI()
present alice.whoAmI is bob.whoAmI
```
Prints `alice`, `bob` and `true`: the same function, two receivers.

```mamba
# @ in reads, writes and calls inside an object's methods
counter =
  n: 0
  bump: ->
    @n += 1
    @report()
  report: -> "n is #{@n}"
present counter.bump()
present counter.bump()
```
Prints `n is 1` and then `n is 2`.

```mamba
# the detached method: the classic loss and the => fix
blueprint Button
  constructor: (@label) ->
  plain: -> @label
  bound: => @label

b = make Button 'ok'
plainDetached = b.plain
boundDetached = b.bound
present plainDetached()
present boundDetached()
present [1].map b.bound
```
Prints `undefined`, `ok` and `[ 'ok' ]`. Handing `b.plain` to someone else loses the receiver; `b.bound` carries it along.

```mamba
# explicit binding: call and apply name the receiver, bind fixes it for good
sum = (a, b) -> @base + a + b
ctx = {base: 100}
present sum.call ctx, 1, 2
present sum.apply ctx, [3, 4]

read = -> @label
hard = read.bind {label: 'hard'}
other = {label: 'other', hard}
present other.hard()
present hard.call {label: 'ignored'}
```
Prints `103`, `107`, `hard` and `hard`. Once bound, a function ignores the object before the dot and even an explicit `call`.

```mamba
# a realistic one: a guild roster whose event handlers must keep their receiver
blueprint Roster
  constructor: (@guild) ->
    @members = []
    @log = []
  add: (hero) ->
    @members.push hero
    @log.push "#{hero} joined #{@guild}"
    @
  onJoin: (hero) => @add hero
  report: -> @log.join '\n'

roster = make Roster 'Ravens'
roster.add('Sera').add 'Bran'
dispatch = (handler, payload) -> handler payload
dispatch roster.onJoin, 'Kestrel'
present roster.report()
```
Prints three lines, `Sera joined Ravens`, `Bran joined Ravens`, `Kestrel joined Ravens`. `dispatch` calls `handler` bare, which would lose `@` for a plain method; `onJoin` is written with `=>` so the dispatcher cannot lose it. `add` returns `this`, which is what makes the chained `roster.add('Sera').add 'Bran'` work.

## What @ is not

Two wrong models are worth clearing away first, because both are natural guesses.

**`@` is not the function itself.** A function that writes `@calls += 1` to count its own calls is writing to whatever object the call site provided, not to the function object. In a non-strict bare call that is the global object (see the default rule below). To count on the function, use a closure, or bind the call to the function: `tally.call tally`.

**`@` is not the lexical scope.** A method cannot reach its caller's local variables through `@`. Scope is decided where the function is written (see [Scope and closures](/docs/hard-parts/scope-and-closures/)); `@` is decided where it is called. The two systems never meet.

```mamba
show = -> @secret
caller = ->
  secret = 'local to caller'
  show()
present caller()
```
Prints `undefined`. The `secret` inside `caller` is a scope variable, invisible to `@`.

## The four rules

To find `@` inside a function, look at the call site, the place in the code where the function is called, and apply the first rule that matches, from the most specific to the least.

**1. `make` binding.** `make Blueprint args` creates a brand-new object, links it to the blueprint's prototype, and calls the constructor with `@` set to that object. If the constructor returns an object of its own, that object is handed back instead; otherwise the new object is.

```mamba
Point = (x, y) ->
  @x = x
  @y = y
  return
p = make Point 1, 2
present [p.x, p.y]
present p areYouA Point
```
Prints `[ 1, 2 ]` and `true`.

**2. Explicit binding.** `f.call obj, …` and `f.apply obj, […]` set `@` to `obj` for that one call. `f.bind obj` makes a *hard-bound* copy whose `@` is `obj` on every call, and nothing short of `make` can override it. Library functions that accept a context argument, such as `forEach` and `map`, apply this rule for you:

```mamba
out = []
prefixer = {prefix: '> '}
['a', 'b'].forEach ((item) -> out.push @prefix + item), prefixer
present out
```
Prints `[ '> a', '> b' ]`.

**3. Implicit binding.** `obj.method()`: the object directly before the dot is `@`. Only the *last* object in a chain counts: `outer.inner.read()` binds `@` to `inner`.

**4. Default binding.** A bare call, `f()`, with nothing before the dot and no explicit context. For an ordinary non-strict function, `@` then refers to the global object. For a strict function, including one defined in an ES module, it is `missing`. This distinction matters because a detached method (`detached = widget.read` then `detached()`), a method handed to a callback-taking API (`run widget.read`) and an assignment used as the callee (`(b.read = a.read)()`) all fall through to it.

Precedence, when two rules seem to apply: `make` beats explicit (`make boundFn` ignores the bound object), explicit beats implicit (`a.read.call b` uses `b`), implicit beats default. When you pass `nothing` or `missing` as the receiver to `call` or `apply`, an ordinary non-strict function substitutes the global object. A strict function receives either value unchanged.

## The bound function: =>

`=>` opts out of the four rules. A function written with the fat arrow captures the `@` of the function around it at the moment it is created, and keeps it. `call`, `apply` and `bind` cannot change that receiver. Even a call with `make` leaves the captured receiver in place. Use a blueprint when you want to construct a new object. This is what you want for callbacks that must reach the object they were written in:

```mamba
holder =
  label: 'holder'
  plain: -> [1].map (-> @label)
  bound: -> [1].map (=> @label)
present holder.plain()
present holder.bound()
```
Prints `[ undefined ]` and `[ 'holder' ]`. The plain inner function is called bare by `map`; the bound one remembers `holder`.

In a blueprint, a method written with `=>` is attached to each instance in the constructor instead of being shared on the prototype, which is how `b.bound` survives being detached above. The cost is one function object per instance; the benefit is that the method can be passed anywhere. Reserve `=>` for the methods that are handed out as callbacks, and keep the rest as plain `->` methods.

Before `=>` existed, the idiom was `self = this` at the top of the outer function and `self.label` inside the callback. It still works and you will meet it in older code.

## Where it breaks

**A bare call depends on strict mode.** In non-strict CommonJS code, a function that assigns `@calls` can create `globalThis.calls`. In an ES module the same assignment throws because the receiver is `missing`. Use a closure for a private count.

```mamba
tally = -> @calls = (@calls or 0) + 1
tally()
tally()
present tally.calls
present globalThis.calls
thanos globalThis.calls

count = 0
counted = -> count += 1
counted(); counted()
present count
```
Prints `undefined`, `2` and `2`.

**Handing a method to a callback loses `@`.** `setTimeout obj.tick, 100`, `button.on 'click', view.render` and `list.forEach model.save` all pass a detached function. Some APIs supply a different receiver, while others call the function bare. Fix it at the definition with `=>`, or at the call site with a wrapper (`-> view.render()`) or `bind`.

```mamba
widget = {label: 'widget', read: -> @label}
run = (fn) -> fn()
present run widget.read
present run -> widget.read()
present run widget.read.bind widget
```
Prints `undefined`, `widget`, `widget`.

**`arguments` inside `=>` is the bound function's own.** `=>` compiles to a regular function with the outer `this` captured, so `arguments` refers to the arrow's own arguments, not the enclosing function's. Use a splat parameter instead: `(args...) => args.length`.

**A static called through a child binds `@` to the child.** `@count = 0` in a blueprint body is a property of the constructor; a static method called as `Square.reset()` has `@` equal to `Square`, so writing `@count = 0` creates `Square.count` and leaves `Shape.count` alone. Name the blueprint explicitly (`Shape.count = 0`) when a static must always touch the parent.

**Methods found up the prototype chain still bind `@` to the receiver.** When `child.bump()` finds `bump` on a prototype object, `@` is `child`, so `@n = (@n or 0) + 1` creates `child.n` and never touches the prototype's `n`. This is the whole basis of sharing one method among many objects, and it is why state written through `@` lands on the instance. See [Prototypes](/docs/hard-parts/prototypes/).

**`@` at the top of a file is not the global object.** In CommonJS, top-level `this` starts as the module’s exports object. In an ES module it is `missing`. Use `globalThis` when you mean the global object.

**A constructor that returns an object replaces the instance.** `make Replacer` where `Replacer` ends with `{replaced: yes}` gives you that literal, not the object `make` created. End an ordinary constructor function with `return` to keep the instance. Even an assignment can return an object. A blueprint’s `constructor:` suppresses implicit returns.

## In the course

- 3.4 Objects and Orcs (Object-Oriented Programming): one blueprint, five hundred knights, and the word that keeps losing its character — /learn/3-4-objects-and-orcs/
- 3.5 Casting on the World (The DOM, Events, and Dynamic Interfaces): event handlers are the first place a method gets detached — /learn/3-5-casting-on-the-world/
- 4.11 The Second Circle (Kofu lifecycle, forms and shared state): callbacks passed down to children — /learn/4-11-the-second-circle/
- Unit 3 addition, "The `@` rules" (the four call-site rules, detached methods, `=>`): this page is its reading.

## Go deeper

- You Don't Know JS: this & Object Prototypes, 1st edition, chapters 1 and 2 (this or that; the four binding rules); Objects & Classes, 2nd edition, chapter 4 "This Works" — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/this%20%26%20object%20prototypes/README.md and https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/objects-classes/ch4.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topics follow its chapters; the explanations and code here are original.
- MDN: this — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this
- Smooth MambaScript, chapter 8, Object Orientation — /book/08-object-orientation/
- Reference: `@` → `this`, and `blueprint` → `class` — /docs/reference/#--this, /docs/reference/#blueprint--class
- Related pages: /docs/basics/blueprints/, /docs/basics/inheritsfrom-and-super/, /docs/hard-parts/prototypes/, /docs/hard-parts/scope-and-closures/
