---
title: Blueprints and @
subtitle: blueprint, constructor: (@x) ->, inheritsFrom, super, statics
hook: "Five hundred knights from one blueprint, with @ for the knight in hand and inheritsFrom for the kind of knight it is."
read: 55
artifact: "arena-actors.mamba: independently tested blueprints, inheritance and static factories"
docs:
  - /docs/basics/blueprints/
  - /docs/basics/inheritsfrom-and-super/
  - /docs/fancy/blueprint-bodies/
say:
  - "A constructor should leave every new actor ready to use."
  - "An ordinary method receives its object at the call site; a bound method keeps the receiver captured when it was created."
---

## The hook

The monster manual gave you a useful blueprint. Now a teammate asks for a training enemy, an armored enemy and a factory that chooses an enemy by difficulty. Copying the whole blueprint three times would work today and make tomorrow’s repair expensive. Inheritance can share the stable behavior, but it can also create a family tree whose members disagree about what a method means. This workshop asks you to make one precise promise at a time: what construction establishes, what every instance owns, what the prototype shares and what an override is allowed to change.

## The idea

A constructor should leave every new actor ready to use. Put the actor’s starting values in the constructor so the caller can use it immediately. Constructor parameters written with @ assign instance properties directly. Ordinary methods live on the prototype; static methods belong to the constructor itself. Neither location is a reason to store every changing value there. Put each actor’s hit points on that actor. Put a shared creation rule on the blueprint. When an override calls super, it refers to the corresponding parent method, so the surrounding method name matters.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Create two actors with different names and equal starting HP. Damage one and predict both actors’ HP afterward. Compare the identity of an ordinary method on the two instances, then compare their state. Add a static factory and predict whether the factory is found on an instance. Finally trace an override that calls the parent method and adds a suffix to its returned description. The output should reveal both parent work and child work exactly once.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: blueprints

A blueprint describes a kind of thing: what each one knows (its properties) and what each one can do (its methods). `blueprint Player` with a `constructor` that sets `@name` and `@hp`, and methods such as `hit` and `alive`, is the plan; `make Player "Ava"` builds a player from it, and every player built that way has its own `name` and `hp` and shares the methods. Inside a method, `@` means "the one this was called on": `@hp` is this player's hp.

> **If you already know JavaScript:** `blueprint` is `class` (the word `class` still works), `make` is `new`, `@` is `this`, `constructor: (@name) ->` assigns `this.name` from the parameter, `@method: ->` is a static, `::` reaches the prototype, and `=>` binds `this`; getters, setters, `#private` fields and class fields are not available.

### Syntax

| Form | Meaning |
|---|---|
| `blueprint Name` + indented members | define a blueprint |
| `constructor: (a, b) ->` | runs once for each `make`; sets up the new thing |
| `constructor: (@name, @hp = 100) ->` | a parameter written with `@` is stored as a property at once |
| `method: (args) -> body` | something every instance can do; `@` is the instance |
| `@count` | a property of the instance (inside methods) |
| `@create: (args) ->` | a static: belongs to the blueprint itself, called as `Name.create …` |
| `species: "human"` | a shared default value every instance reads until it sets its own |
| `make Name a, b` | build an instance (`new` also works) |
| `thing areYouA Name` | was `thing` built from `Name` (or something that inherits from it) |
| `toString: -> …` | what the instance looks like inside `"#{thing}"` |
| `method: => body` | a method that keeps `@` even when passed around as a bare function |

Inheritance (`inheritsFrom`, `super`) has its own page: [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/).

### Examples

```mamba
blueprint Player
  constructor: (@name :: String, @hp :: Number = 100) ->
  hit: (damage :: Number) ->
    @hp -= damage
    @
  alive: -> @hp > 0

ava = make Player "Ava"
bo = make Player "Bo", 40
ava.hit 30
present ava.name, ava.hp, bo.hp
present ava.hit(80).alive(), bo.alive()
```
Prints `Ava 70 40` and `false true`. Two players, each with their own `hp`; `hit` returns `@` so calls can chain.

```mamba
blueprint Player
  constructor: (@name :: String, @hp :: Number = 100) ->
  toString: -> "#{@name} (#{@hp} hp)"

ava = make Player "Ava"
present "#{ava}"
present String(ava), ava areYouA Player, {} areYouA Player
present Object.keys ava
```
Prints `Ava (100 hp)`, `Ava (100 hp) true false`, `[ 'name', 'hp' ]`. `toString` decides how an instance reads inside text; `areYouA` asks where a value came from; only the properties set on the instance show up in `Object.keys`.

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
Prints `human human`, `human elf`, `2 undefined`. A plain member is a shared default each instance can override for itself; `@count` and `@fromRecord` belong to the blueprint, not to the instances.

```mamba
blueprint Clock
  constructor: ->
    @ticks = 0
    @tick = => @ticks += 1

clock = make Clock
tick = clock.tick
tick()
tick()
present clock.ticks
present [1, 2, 3].map(clock.tick).length, clock.ticks
```
Prints `2` and `3 5`. A method written with `=>` keeps `@` pointing at its clock even when it is handed to `map` or stored in a variable. For why `->` would lose it, see [this](/docs/hard-parts/this/).

```mamba
blueprint Order
  @nextId: 1
  constructor: (@customer, @lines = []) ->
    @id = Order.nextId
    Order.nextId += 1
    @status = "new"
  add: (item, price, quantity = 1) ->
    @lines.push {item, price, quantity}
    @
  total: ->
    _.reduce @lines, ((sum, line) -> sum + line.price * line.quantity), 0
  pay: ->
    panic "order #{@id} is already #{@status}" unless @status is "new"
    @status = "paid"
    @
  toString: -> "order ##{@id} for #{@customer}: $#{@total().toFixed 2} (#{@status})"

order = make Order "Ava"
order.add("tea", 2.5, 2).add("cake", 4.75).pay()
present "#{order}"
attempt
  order.pay()
onFail err
  present err.message
present "#{make Order 'Bo'}"
```
Prints `order #1 for Ava: $9.75 (paid)`, `order 1 is already paid`, `order #2 for Bo: $0.00 (new)`. A blueprint that owns its data, enforces one rule in `pay`, numbers its instances with a static counter, and knows how to describe itself.

### Where it breaks

**An ordinary `->` method handed around as a bare function loses `@`.** `greet = player.greet` then `greet()` runs with `@` pointing at nothing useful; this example assumes ordinary non-strict script/CommonJS output, so the global receiver yields `missing`. In ESM or an explicit strict function, the absent receiver throws instead:

```mamba
blueprint Player
  constructor: (@name :: String) ->
  greet: -> "hi #{@name}"
  wave: => "#{@name} waves"

ava = make Player "Ava"
greet = ava.greet
wave = ava.wave
present greet()
present wave()
present ava.greet.bind(ava)()
```
Prints `hi undefined`, `Ava waves`, `hi Ava`. Use `=>` for methods that will be passed as callbacks, or `.bind` at the hand-off. The [this](/docs/hard-parts/this/) page has the full set of rules.

**`@count: 0` is a static, not an instance default.** It lives on the blueprint and is read as `Player.count`; `ava.count` is `missing`. For a value every instance starts with, write `count: 0` (shared default) or set `@count = 0` in the constructor (own property):

```mamba
blueprint Counter
  shared: 0
  @static: 0
  constructor: -> @own = 0

c = make Counter
present c.shared, c.own, c.static, Counter.static
```
Prints `0 0 undefined 0`.

**A shared default that is a list or an object is shared for real.** `items: []` in the body is one list that every instance pushes into. Create such values in the constructor:

```mamba
blueprint Bag
  shared: []
  constructor: -> @own = []

a = make Bag
b = make Bag
a.shared.push "x"
a.own.push "x"
present b.shared.length, b.own.length
```
Prints `1 0`.

**No getters, setters, `#private` fields or class fields.** `get size()`, `#secret` and `count = 0` cannot declare per-instance fields. A plain assignment in the body runs when the blueprint is defined. Write a method (`size: -> @items.length`), a `_name` property by convention, and `@count = 0` in the constructor. `waitForIt` inside a constructor is also refused, because building a thing cannot wait; put the slow work in a method and call it after `make`.

**The blueprint body runs as code.** It is a Fancy-tier property ([blueprint bodies](/docs/fancy/blueprint-bodies/)): you may compute members or declare helpers there, but a stray statement in the body runs once at definition time, not per instance.

**`blueprint` names are variables.** Defining a blueprint inside a function makes it local to that function, and a blueprint defined after the line that uses it is `missing` at that moment, exactly like a function.

### Reading laboratory: inheritsfrom and super

When one kind of thing is a special case of another, you do not describe it from scratch. `blueprint Dog inheritsFrom Animal` says a dog is an animal with some differences: it gets every property and method `Animal` has, can add its own, and can replace (override) the ones that should behave differently. Inside an overriding method or constructor, `super` calls the version from the blueprint above, so the new behaviour can build on the old instead of repeating it.

> **If you already know JavaScript:** `inheritsFrom` is `extends` (the word `extends` still works); `super name` in a constructor is `super(name)`, `super()` in a method calls the parent's method of the same name, and bare `super` forwards all the arguments; the output uses an `extends$` helper over prototypes, so a subclass of `Error` must set `@message` itself.

### Syntax

| Form | Meaning |
|---|---|
| `blueprint Child inheritsFrom Parent` | `Child` has everything `Parent` has |
| `constructor: (a, @b) ->` + `super a` | run the parent's constructor with `a`; keep `b` for the child |
| `method: -> super() + " more"` | forward this call’s arguments to the parent’s `method` and build on the result |
| `method: -> super` | call the parent's `method` with the same arguments this one received |
| `method: -> super a, b` | call it with chosen arguments |
| a method with the same name as the parent's | overrides it; without `super`, the parent's version is not run |
| `child areYouA Parent` | `yes`: an instance belongs to every blueprint in its chain |
| `Child.staticName` | statics are inherited too |

A child without a constructor uses the parent's. A chain may be as long as it needs (`Puppy inheritsFrom Dog inheritsFrom Animal`), and each `super` goes exactly one level up.

### Examples

```mamba
blueprint Animal
  constructor: (@name :: String) ->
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
  constructor: (@name :: String) ->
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
  constructor: (@name :: String) ->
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
Prints `Bit makes a sound (yip)` and `animalia`. Each `super` climbs one level: `Puppy` asks `Dog`, which asks `Animal`. Statics come down the chain too.

```mamba
blueprint Shape
  name :: String
  constructor: (@name) ->
  area: () :: Number -> 0
  describe: -> "#{@name} with area #{@area().toFixed 1}"

blueprint Circle inheritsFrom Shape
  radius :: Number
  constructor: (@radius) ->
    super "circle"
  area: -> Math.PI * @radius * @radius

blueprint Rect inheritsFrom Shape
  w :: Number
  h :: Number
  constructor: (@w, @h) ->
    super "rect"
  area: -> @w * @h

shapes = [make Circle(1), make Rect(2, 3), make Shape "blob"]
present shape.describe() forEvery shape in shapes
```
The field annotations here are deliberate. The parent stores a name while the children store dimensions. Keep strict checking enabled, then construct one of each and verify its name and area. An annotation cannot prove the constructor called `super` with the correct name.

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

forEvery fail in [(-> panic make NotFound "order 7"), -> panic make Forbidden, -> nothing.name]
  attempt
    fail()
  onFail err
    present handle err
```
Prints `404 NotFound: order 7 not found`, `403 AppError: not allowed`, `500 unexpected: Cannot read properties of null (reading 'name')`. A family of errors with a shared shape; `areYouA AppError` catches the whole family at once. Note that `AppError` stores `@message` itself in its constructor; see the `BadError` and `GoodError` comparison below for why.

### Where it breaks

**A child constructor that does not call `super` leaves the parent's setup undone.** The parent's properties are never set:

```mamba
blueprint Animal
  constructor: (@name :: String) ->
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
  constructor: (text :: String) ->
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

**Call `super` before reading a property of its result.** For example, `super().length` reads the length of the returned value. `super.speak()` is an error (MS1117); inside `speak` write `super()`, and to reach a *different* parent method write `Animal::describe.call @`, a Fancy-tier form ([prototype patching](/docs/fancy/prototype-patching/)).

**Both `super` and `super()` forward the arguments this method received.** In a constructor with a different parameter list, pass the arguments explicitly (`super name`), as the examples above do.

**Statics are copied and default properties are inherited.** The compiler copies the parent’s own enumerable static properties when defining the child. Reassigning a parent static later does not update the copy. A list declared as a shared default in the parent is one list for every instance of every child. Create per-instance values in the constructor, as the [Blueprints](/docs/basics/blueprints/) page shows.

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
  constructor: (@name :: String) ->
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

### Checkpoint: actor-blueprints

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=actor-blueprints
blueprint Actor
  constructor: (@name :: String, @hp :: Number = 20) ->
  damage: (amount :: Number) :: Number ->
    @hp = Math.max 0, @hp - amount
  status: -> "#{@name}: #{@hp}"
  @training: -> make Actor 'training', 10
blueprint ArmoredActor inheritsFrom Actor
  constructor: (name, @armor = 3) ->
    super name, 20
  damage: (amount :: Number) :: Number -> super Math.max 0, amount - @armor
a = make ArmoredActor 'Aria'
b = make ArmoredActor 'Bron'
a.damage 8
panic 'first actor state changed' unless a.hp is 15
panic 'second actor state shared' unless b.hp is 20
panic 'methods not shared' unless a.status is b.status
panic 'factory failed' unless Actor.training().hp is 10
present 'ok: actor-blueprints'
```

## Where it breaks

Inheritance is not a substitute for ownership. A character has an inventory; it is not a kind of inventory. A static mutable array can accidentally become one shared bag for every character. An override that forgets to return the intended result can preserve a side effect while breaking callers. Start each investigation by naming the object you expect @ to refer to, then locate the property on the instance, prototype or constructor. Those are three different storage places.

## Your turn

Add an ArmoredActor with a defense value and an overridden damage method. Clamp effective damage at zero. Prove that the parent method still clamps HP at zero. Then add a static training factory that returns a valid actor with a clear default name. Do not put a growing list of created actors on the constructor unless the application actually needs shared history. Write a test that creates two instances and mutates only one.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Refactor one branch of the monster manual into a small inheritance family. The base actor owns name, HP and maximum HP, and exposes damage, heal and status methods. One child adds armor; another adds a limited-use ability. Both must work wherever the base actor is expected. Create a battle function that uses only the base contract, then run it with each child. Add a static factory that creates a training actor without duplicating constructor rules. Your evidence includes construction, damage larger than current HP, healing larger than maximum HP, two independent instances and one parent-plus-child override. Write a separate composition version for inventory: the actor holds an inventory object rather than inheriting from it. Explain which relationship is an “is a” and which is a “has a”. Keep the tree shallow enough that a reader can find the final damage calculation without opening five files.

## Side quests

Read [Blueprints](/docs/basics/blueprints/), [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/), [Blueprint bodies](/docs/fancy/blueprint-bodies/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

Draw three boxes labeled instance, prototype and constructor, and place each property you added in one box. Explain the super call in both a constructor and an override. Save the shared-contract tests; the next session adds type information around these promises, but runtime construction still has to establish them.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
