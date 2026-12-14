---
title: The @ Rules
subtitle: Four rules for @, detached methods and bound callbacks
hook: "What @ means depends on who called the function; four rules, one arrow, and no more lost @."
read: 55
artifact: "receiver-lab.mamba: detached methods, explicit receivers and bound callbacks"
docs:
  - /docs/hard-parts/this/
  - /docs/fancy/blueprint-bodies/
  - /docs/basics/functions-and-defaults/
say:
  - "For an ordinary function, inspect the call expression."
  - "A bound arrow keeps its captured receiver; an ordinary detached call depends on its invocation and strict-mode context."
---

## The hook

Your counter closures worked, but a hero method loses its name when you hand it to a button. Scope and receivers are different systems. The function can still remember every lexical variable it used yesterday while receiving a completely different @ today. This workshop separates those questions, gives each call a visible receiver and lets you choose deliberately between an ordinary arrow and a bound arrow. Your reward is a method that keeps working when someone stores it, passes it around or calls it later.

## The idea

For an ordinary function, inspect the call expression. A method call supplies the object before the dot. call and apply supply an explicit receiver, and bind creates a wrapper with a fixed receiver. Construction with make supplies the new instance. A plain call supplies no application object; strictness affects whether the runtime substitutes a global receiver. A bound arrow captures its surrounding receiver at creation. The location where a callback is written and the way it is invoked both matter, but they answer different parts of the problem.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Predict a method call, a detached call with an explicit alternative receiver and a bound call after the original object’s name changes. Then create a callback with => inside a method and pass it to another object. Decide whether that other object replaces the captured receiver. Write the receiver object beside every call before predicting the string. This is more precise than assuming that a function “belongs to” the object where you first found it.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: this

Inside a function, `@` (spoken "this") is a name for *the object the function is currently working for*. It lets one method body serve a thousand objects: `greet: -> "hi #{@name}"` reads the name of whichever object it was called on. For an ordinary `->` method, where you wrote the method does not decide `@`. It is decided fresh on every call, by the shape of the call itself. Four rules cover every case, and once you can name the rule at a call site you can predict `@` without running the program.

> **If you already know JavaScript:** `@` is `this`, `@x` is `this.x`, and the four binding rules (default, implicit, explicit, `new`) are JavaScript's. The ordinary script/CommonJS output does not add a strict-mode directive automatically: a plain call to a function defined in that non-strict context substitutes the global object for `this`. A strict directive in the emitted JavaScript changes that behavior, and ES module output is inherently strict, so a plain call there supplies `undefined`. The compiler’s `--strict` option checks types; it does not select JavaScript runtime strict mode. Separately, `=>` compiles to a regular function with the outer `this` captured, not to a JavaScript arrow, so `arguments` inside it is its own.

The examples in this reading laboratory that print `undefined` after a bare property read assume ordinary non-strict script output. In an ES module or a strict function, reading a property through the absent receiver throws instead. The call-site lesson is the same: detaching an ordinary method loses the application object.

### Syntax

| Form | Meaning |
|---|---|
| `@`, `this` | the receiver of the current call |
| `@name`, `@name = v`, `@method()` | read, write and call through the receiver |
| `constructor: (@name) ->` | a parameter written with `@` is assigned to the receiver on entry |
| `-> …` | a plain function: `@` is decided by the call site |
| `=> …` | a bound function: `@` is fixed to the `@` of the place where it was written |
| `f.call obj, a, b`, `f.apply obj, [a, b]` | call `f` with `@` set to `obj` |
| `f.bind obj` | a wrapper that uses `obj` for ordinary calls. Construction with `make` is an exception |
| `make Blueprint args` | a constructor call: `@` is the newly created object |

### Examples

```mamba
# one function body, many owners: @ is whoever is before the dot
whoAmI = -> @name
alice =
  name: 'alice'
  whoAmI: whoAmI
bob =
  name: 'bob'
  whoAmI: whoAmI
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
sum = (a :: Number, b :: Number) :: Number -> @base + a + b
ctx =
  base: 100
present sum.call ctx, 1, 2
present sum.apply ctx, [3, 4]

read = -> @label
hard = read.bind {label: 'hard'}
other =
  label: 'other'
  hard: hard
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
Prints three lines, `Sera joined Ravens`, `Bran joined Ravens`, `Kestrel joined Ravens`. `dispatch` calls `handler` bare, which would lose `@` for a plain method; `onJoin` is written with `=>` so the dispatcher cannot lose it. `add` returns `@`, which is what makes the chained `roster.add('Sera').add 'Bran'` work.

### What @ is not

Two wrong models are worth clearing away first, because both are natural guesses.

**`@` is not the function itself.** A function that writes `@calls += 1` to count its own calls is writing to whatever object the call site provided, not to the function object. A bare call supplies the global object only in a non-strict function. The same access in a strict function throws. To count on the function, use a closure, or bind the call to the function: `tally.call tally`.

**`@` is not the lexical scope.** A method cannot reach its caller's local variables through `@`. Scope is decided where the function is written (see [Scope and closures](/docs/hard-parts/scope-and-closures/)); `@` is decided where it is called. The two systems never meet.

```mamba
show = -> @secret
caller = ->
  secret = 'local to caller'
  show()
present caller()
```
Prints `undefined`. The `secret` inside `caller` is a scope variable, invisible to `@`.

### The four rules

To find `@` inside a function, look at the call site, the place in the code where the function is called, and apply the first rule that matches, from the most specific to the least.

**1. `make` binding.** `make Blueprint args` creates a brand-new object, links it to the blueprint's prototype, and calls the constructor with `@` set to that object. If the constructor returns an object of its own, that object is handed back instead; otherwise the new object is.

```mamba
Point = (x :: Number, y :: Number) ->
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
prefixer =
  prefix: '> '
['a', 'b'].forEach ((item) -> out.push @prefix + item), prefixer
present out
```
Prints `[ '> a', '> b' ]`.

**3. Implicit binding.** `obj.method()`: the object directly before the dot is `@`. Only the *last* object in a chain counts: `outer.inner.read()` binds `@` to `inner`.

**4. Default binding.** A bare call, `f()`, with nothing before the dot and no explicit context. For an ordinary non-strict function, `@` then refers to the global object. For a strict function, including one defined in an ES module, it is `missing`. This distinction matters because a detached method (`detached = widget.read` then `detached()`), a method handed to a dispatcher that calls it bare (`run widget.read`) and an assignment used as the callee (`(b.read = a.read)()`) all fall through to it.

Precedence, when two rules seem to apply: `make` beats explicit (`make boundFn` ignores the bound object), explicit beats implicit (`a.read.call b` uses `b`), implicit beats default. When you pass `nothing` or `missing` as the receiver to `call` or `apply`, an ordinary non-strict function substitutes the global object. A strict function receives either value unchanged.

### The bound function: =>

`=>` opts out of the four rules. A function written with the fat arrow captures the `@` of the function around it at the moment it is created, and keeps it. `call`, `apply` and `bind` cannot change that receiver. Even a call with `make` leaves the captured receiver in place. Use a blueprint when you want to construct a new object. This is what you want for callbacks that must reach the object they were written in:

```mamba
holder =
  label: 'holder'
  plain: -> [1].map -> @label
  bound: -> [1].map => @label
present holder.plain()
present holder.bound()
```
Prints `[ undefined ]` and `[ 'holder' ]`. The plain inner function is called bare by `map`; the bound one remembers `holder`.

In a blueprint, a method written with `=>` is attached to each instance in the constructor instead of being shared on the prototype, which is how `b.bound` survives being detached above. The cost is one function object per instance; the benefit is that the method can be passed anywhere. Reserve `=>` for the methods that are handed out as callbacks, and keep the rest as plain `->` methods.

Before `=>` existed, the idiom was `self = this` at the top of the outer function and `self.label` inside the callback. It still works and you will meet it in older code.

### Where it breaks

**A plain call can leak state in non-strict output.** A function defined in ordinary script/CommonJS output without a strict-mode directive substitutes `globalThis` when called bare. The tally below demonstrates that case. In an ES module, or when the function is defined in strict code, the same bare call has an absent receiver and the `@[key]` access throws. Neither behavior gives you the intended instance. Count with a closure when the counter does not need a receiver.

```mamba
key = Symbol 'calls'
tally = -> @[key] = (@[key] or 0) + 1
tally()
tally()
present tally[key]
present globalThis[key]
thanos globalThis[key]

count = 0
counted = -> count += 1
counted()
counted()
present count
```
Prints `undefined`, `2` and `2`.

**Handing a method to a callback loses its original receiver.** Calls such as `setTimeout obj.tick, 100`, `button.on 'click', view.render` and `list.forEach model.save` pass the function without its original object. The callback API may call it bare or supply its own receiver; browser and Node timer behavior can differ. Fix the receiver at the definition with `=>`, or at the call site with a wrapper (`-> view.render()`) or `bind`.

```mamba
widget =
  label: 'widget'
  read: -> @label
run = (fn) -> fn()
present run widget.read
present run -> widget.read()
present run widget.read.bind widget
```
Prints `undefined`, `widget`, `widget`.

**`arguments` inside `=>` is the bound function's own.** `=>` compiles to a regular function with the outer `this` captured, so `arguments` refers to the arrow's own arguments, not the enclosing function's. Use a splat parameter instead: `(args...) => args.length`.

**A static called through a child binds `@` to the child.** `@count = 0` in a blueprint body is a property of the constructor; a static method called as `Square.reset()` has `@` equal to `Square`, so writing `@count = 0` creates `Square.count` and leaves `Shape.count` alone. Name the blueprint explicitly (`Shape.count = 0`) when a static must always touch the parent.

**Methods found up the prototype chain still bind `@` to the receiver.** When `child.bump()` finds `bump` on a prototype object, `@` is `child`, so `@n = (@n or 0) + 1` creates `child.n` and never touches the prototype's `n`. This is the whole basis of sharing one method among many objects, and it is why state written through `@` lands on the instance. See [Prototypes](/docs/hard-parts/prototypes/).

**`@` at the top of a file is not the global object.** In Node CommonJS, top-level `@` normally refers to the initial exports object. In an ES module it is `missing`. Use `globalThis` when you mean the global object.

**A constructor that returns an object replaces the instance.** `make Replacer` where `Replacer` ends with `{replaced: yes}` gives you that literal, not the object `make` created. Ordinary functions intended as constructors should end with a bare `return` so that `make` hands back the instance; a blueprint `constructor:` does this for you.

### Reading laboratory: blueprint bodies

A *blueprint* describes a kind of object: its `constructor`, its methods. Most bodies are a list of
`name: -> …` lines and nothing else, and that is how they should look. But the body is not a form to fill
in; it is code, run once, at the moment the blueprint is defined. Inside it `@` is the blueprint itself, so
`@count = 0` makes a *static* (a value on the blueprint, not on each instance), `@make: ->` makes a static
method, a `forEvery` can define several methods at once through `@::`, and an assignment such as
`defaults = {…}` makes a value every method can see. Powerful, and far from the plain list a reader expects.

> **If you already know JavaScript:** the blueprint compiles to a function wrapper that builds the
> constructor, so arbitrary statements in the body are statements in that wrapper. `@count = 0` is
> `Counter.count = 0` (a static property), `@::name` is `Counter.prototype.name` and `@::[name]` is `Counter.prototype[name]`.

### Syntax

| In a body | Meaning |
|---|---|
| `name: -> …` | an instance method |
| `@name: -> …` | a static method, called as `Blueprint.name()` |
| `@count = 0` | a static value, `Blueprint.count` |
| `@::[expr] = fn` | an instance method whose name is computed (`@::` is the prototype) |
| `helper = value` | a variable shared by every method; declared in the surrounding scope |
| any statement | runs once, when the blueprint is defined |
| `X = blueprint` + indented body | an anonymous blueprint used as a value |

### Readable alternative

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

### Examples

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

### Where it breaks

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

### Reading laboratory: functions and defaults

A function is a piece of work with a name: `square = (n) -> n * n`. The names in parentheses are its parameters (the inputs it expects), the arrow `->` separates them from the body, and the body's last expression is what the function gives back, so there is usually no need to write `return`. A parameter can carry a default (`greeting = "Hello"`) that is used when the caller leaves it out. Calling a function can be done with parentheses, `square(4)`, or without, `square 4`, as long as there is at least one argument.

> **If you already know JavaScript:** `->` is a `function` expression with an implicit `return` of the last expression; `=>` keeps the outer `this` (it compiles to a function with `this` captured, not to an arrow, so `arguments` is its own); defaults are `== null` checks, so `nothing` triggers them too; there are no function declarations, so a function cannot be called above the line that assigns it.

### Syntax

| Form | Meaning |
|---|---|
| `name = (a, b) -> body` | a function of two parameters; one-line body |
| `name = (a, b) ->` + indented lines | multi-line body; the last expression is the result |
| `name = -> body` | no parameters |
| `(a, b = 2) -> …` | `b` defaults to 2 when the caller passes `nothing`, `missing` or nothing at all |
| `(a, b = a * 2) -> …` | a default may use an earlier parameter |
| `(items...) -> …` | collect any number of arguments into a list ([Rest and spread](/docs/basics/rest-and-spread/)) |
| `({name, level}) -> …` | take a record apart on the way in ([Destructuring](/docs/basics/destructuring/)) |
| `return value`, `return` | leave early with a value, or with `missing` |
| `f a, b`, `f(a, b)`, `f(a)(b)` | calls; without parentheses the arguments run to the end of the line |
| `f()` | a call with no arguments needs the parentheses |
| `(x) => @x + x` | a function that keeps the surrounding `@` ([Blueprints](/docs/basics/blueprints/)) |

A function is a value: it can be stored, passed to another function (`list.map square`) and returned from one.

### Examples

```mamba
square = (n :: Number) :: Number -> n * n
present square 4
present square(2) + square 3
```
Prints `16` and `13`. Without parentheses the argument runs to the end of the line, so the second line needs them.

```mamba
greet = (name :: String, greeting :: String = "Hello") :: String -> "#{greeting}, #{name}!"
present greet "Ava"
present greet "Ava", "Welcome back"
present greet "Ava", nothing
```
Prints `Hello, Ava!`, `Welcome back, Ava!`, `Hello, Ava!`. A default steps in when the argument is left out, and also when it is `nothing` or `missing`.

```mamba
describe = (player) ->
  if player.hp <= 0
    return "#{player.name} is down"
  status = if player.hp < 50 then "hurt" otherwise "fine"
  "#{player.name} is #{status} (#{player.hp} hp)"

present describe {name: "Ava", hp: 20}
present describe {name: "Bo", hp: 0}
```
Prints `Ava is hurt (20 hp)` and `Bo is down`. `return` leaves early; otherwise the last line is the result.

```mamba
counter = (start :: Number = 0) ->
  count = start
  -> count += 1

next = counter 10
next()
next()
present next()
present _.map [1, 2, 3], (n :: Number) -> n * 10
present _.sortBy [3, 1, 2], (n :: Number) -> n
```
Prints `13`, `[ 10, 20, 30 ]`, `[ 1, 2, 3 ]`. A function can return a function that remembers `count`; functions are also handed to `_.map` and `_.sortBy` as arguments, with or without parentheses.

```mamba
prices =
  tea: 2.5
  cake: 4.75
  soup: 3.2
lineTotal = (item :: String, quantity :: Number = 1, discount :: Number = 0) :: Number ->
  panic "unknown item: #{item}" unless Object.hasOwn prices, item
  price = prices[item]
  price * quantity * (1 - discount)

orderTotal = (lines, memberDiscount :: Number = 0) :: Number ->
  addLine = (sum :: Number, {item, quantity}) :: Number ->
    sum + lineTotal item, quantity, memberDiscount
  _.reduce lines, addLine, 0

order = [{item: "tea", quantity: 2}, {item: "cake"}, {item: "soup", quantity: 3}]
present lineTotal "tea"
present lineTotal("cake", 2).toFixed 2
present orderTotal(order).toFixed 2
present orderTotal(order, 0.1).toFixed 2
```
Prints `2.5`, `9.50`, `19.35`, `17.42`. Two functions with defaults, one calling the other; `{item, quantity}` in the reducer callback takes each line apart, and the missing `quantity` on the cake line falls back to 1 inside `lineTotal`. The `panic` line refuses an item that is not on the menu.

### Where it breaks

**A call with no arguments needs parentheses.** `next` by itself is the function; `next()` runs it:

```mamba
hello = -> "hi"
present hello
present hello()
```
Prints `[Function: hello]` and then `hi`.

**Without parentheses, arguments run to the end of the line.** `present square 2 + 1` is `present(square(2 + 1))`, and `f a, g b, c` is `f(a, g(b, c))`:

```mamba
square = (n :: Number) :: Number -> n * n
present square 2 + 1
present square(2) + 1
add = (a :: Number, b :: Number) :: Number -> a + b
present add 1, add 2, 3
```
Prints `9`, `5`, `6`. When a call is one argument among several, give it parentheses.

**A function that ends with a loop returns the collected list.** Everything is an expression, so a loop in the last position builds a list of its body's values. End with `return` when the loop is there for its effects:

```mamba
announce = (names :: String[]) ->
  forEvery name in names
    present "welcome #{name}"
  return

present announce ["Ava"]
```
Prints `welcome Ava` then `undefined`. Without the `return`, the result would be `[ undefined ]`.

**A function cannot be called before the line that creates it.** There are no function declarations; `f = -> …` is an assignment, and `f` is `missing` until that line runs:

```mamba
attempt
  early()
onFail err
  present err.message
early = -> "too soon"
present early()
```
Prints `early is not a function` and then `too soon`. Define functions above their first use, or inside another function that runs later.

**Defaults replace `nothing` as well as `missing`.** `greet "Ava", nothing` uses the default; if `nothing` must be a real value, check `arguments.length` or use an explicit sentinel.

**A parameter is local; an assignment to an outer name is not.** `(score) -> score = 0` changes only its own `score`; `-> score = 0` changes the `score` outside. See [Variables and assignment](/docs/basics/variables-and-assignment/).

**`=>` keeps `@`, and that is all it does differently.** Inside a method, a callback written with `->` loses track of the object; `=>` keeps it. `arguments` inside `=>` is the function's own, so use `(args...) ->` when you need the argument list. The [this](/docs/hard-parts/this/) page has the four rules.

### Checkpoint: receiver-lab

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=receiver-lab
hero =
  name: 'Aria'
  describe: -> "hero: #{@name}"
  callback: -> => "hero: #{@name}"
plain = hero.describe
panic 'explicit receiver' unless plain.call({name: 'Bron'}) is 'hero: Bron'
bound = hero.describe.bind hero
hero.name = 'Cass'
panic 'binding snapshot mistake' unless bound() is 'hero: Cass'
callback = hero.callback()
other =
  name: 'Dev'
  callback: callback
panic 'lexical receiver replaced' unless other.callback() is 'hero: Cass'
present 'ok: receiver-lab'
```

## Where it breaks

An arrow is not automatically a receiver-preserving arrow in MambaScript: -> and => have different jobs. Binding the wrong object faithfully preserves the wrong receiver. A top-level bound arrow cannot magically discover a future hero instance. Also, MambaScript bound functions retain their own arguments object; do not import JavaScript arrow assumptions wholesale. Prefer explicit rest parameters when a callback forwards a variable number of arguments, and test its receiver separately from those arguments.

## Your turn

Create an object with a label and a method that formats it. Call the method normally, detach it and use call to supply a different object, then bind it to the original object. Change the original label and show that the bound method sees the updated property. Finally create a factory method that returns a => callback. Invoke that callback through a different object and verify that its lexical receiver remains unchanged.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Repair the arena’s announcement callbacks without changing the announcement text. Use an ordinary method for a call whose receiver should be supplied by the caller. Use a bound callback for a delayed event that must retain the arena instance. Add an explicit call example for a reusable formatter, with a documented receiver shape. Test two arena instances so a callback accidentally bound to the first instance cannot pass. Then detach an ordinary method intentionally and prove the failure or changed behavior under your chosen execution mode. Record the mode rather than relying on a global object being present. Your evidence is a receiver table with creation location, call form, expected receiver and output. Compare a bind repair and a => repair, including when each binding is created. If you use a DOM listener, retain the same callback identity for removal; a newly created bound wrapper is a different function.

## Side quests

Read [This](/docs/hard-parts/this/), [Blueprint bodies](/docs/fancy/blueprint-bodies/), [Functions and defaults](/docs/basics/functions-and-defaults/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

Native `map` and `forEach` remain in the receiver experiments because their call-time receiver and optional context argument are the subject. The later numeric transformation uses `_.map`, and numeric sorting uses `_.sortBy` with a numeric callback. Keep deliberate constructor replacements, early exits and bare `return` demonstrations: removing them would change the behavior being explained.

Point to the call that chooses @ for each ordinary function. Point to the creation site that chooses @ for each bound function. Explain why changing an object property is visible through an already-bound method but replacing the variable with a different object does not retarget that binding. Save the receiver table beside the closure timeline so the two mechanisms stay separate.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
