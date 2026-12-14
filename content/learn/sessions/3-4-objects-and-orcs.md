---
title: Objects and Orcs
subtitle: Object-Oriented Programming with MambaScript Blueprints
hook: "One blueprint, five hundred knights, and the word that keeps losing its character."
read: 45
artifact: "monster-manual.mamba: a Monster class, five subclasses, a three-phase Boss and a battle loop"
docs:
  - /docs/basics/blueprints/
  - /docs/basics/inheritsfrom-and-super/
  - /docs/hard-parts/this/
  - /docs/basics/forevery/
say:
  - "an object is state plus behaviour"
  - "a class is a blueprint, an instance is a thing built from it"
  - "methods live once, on the prototype"
  - "@ follows the call for -> and the surrounding receiver for =>"
  - "inheritsFrom adds one more link to the chain"
---

## The hook

Pause the game for a second and look at what is in your bag.

After three sessions you have variables, branches, functions that take functions, closures that remember, the array methods that turn a list into another list, and a finished spellbook that proved it. (Loops have appeared twice without an introduction; they get one below, before this session leans on them.) That is a real toolkit. If I handed you a spreadsheet of orc names and asked for the ones over level ten, sorted, you would be done before I finished the sentence.

Now I hand you something different. Not a list of names. A *character*. She has a name, a class, hit points, a maximum, an attack stat, a bag of skills, and a flag that says whether she is still standing. She can take damage. She can heal. She can tell you how she is doing. Where does all of that live?

Your first instinct, and it is a good one, is five variables: `ariaName`, `ariaHp`, `ariaMaxHp`, `ariaAttack`, `ariaSkills`. Fine for one hero. Now the dungeon master says there are five hundred players logged in. Five hundred times five variables, and a `takeDamage` function for every one of them, because each copy needs to know which `hp` it is subtracting from.

Look at the picture of that for a moment, because the whole session is a reaction to it.

> *You respawned with a sword and a notebook. Today you learn why every serious player carries blueprints instead.*

In every RPG ever made there are character classes. Warrior, Mage, Healer, Assassin. Each class has the same *shape* (a name, HP, a set of moves) and different *values* and different *abilities*. That is, almost word for word, what object-oriented programming is. You describe the shape once. You stamp out as many characters as you need. Each one carries its own numbers and shares the moves.

By the end of this session you will have warriors hitting mages, healers patching up the wounded, and a boss that gets angrier as its health drops. On the way you will meet the receiver shorthand `@`, watch it break in front of you, and learn the four rules that make it predictable. Keep your terminal open. Every code block below with a **Run** button runs right here in the page.

## The idea

There is one idea in this session and three ways of saying it.

**An object is state plus behaviour, kept together.** State is the data: `hp: 200`. Behaviour is what the thing can do: `takeDamage 50`. Before today you kept those apart: data in variables, behaviour in functions that took the data as arguments. An object glues them so that `hero.takeDamage 50` reads like a sentence and the function already knows whose `hp` to touch.

That is the whole idea. Everything else is about how to make *many* of them without copying.


Imagine drawing a grid of character cards by hand. Five hundred players, and on every single card there is a copy of the same `attack()` function. It works. It is also a trap, and here is the trap in one sentence: **a bug in `attack()` is now five hundred bugs.** You fix card 017 and card 018 is still wrong. Memory is the small cost; the big cost is that nobody can say what "the attack function" is any more, because there are five hundred of them.

So the second way of saying the idea is: **a class is a blueprint, an instance is a thing built from it.**


Imagine the shared instructions on a yellow sheet. That sheet is the blueprint. It says: every `Character` has a name, hp, and an attack value, and every `Character` can `takeDamage`, `heal`, and `attackTarget`. The three cards on the right are instances, built from the sheet with the `make` keyword. Notice what is on the cards and what is not. Each card has its *own* name and its *own* numbers. Not one of them carries a copy of `takeDamage`. The methods are written once, on the blueprint, and every card can reach them.

How can a card reach a method it does not have? That is the third way of saying the idea, and it is the one that makes JavaScript different from Java or C#. **MambaScript blueprints compile to JavaScript constructor functions and linked prototypes.**


Each instance here has a hidden link to an object called its prototype. When you call `conan.berserk target`, JavaScript looks on `conan` first. Not there. It follows the hidden link to `Warrior.prototype`. There it is: one hop, done. When you ask `conan.toString()`, the walk is longer: `conan`, no; `Warrior.prototype`, no; `Character.prototype`, no; `Object.prototype`, yes. That is where the "free" methods every object seems to have come from. They are not free, they are at the top of the chain. The chain ends at `nothing`, and if the walk gets there, you get `missing`.

When you write `blueprint Warrior inheritsFrom Character`, the compiler creates a child constructor and links its prototype to the parent prototype. Inheritance adds that link; it does not copy every parent method onto every instance. `super()` inside an overriding method invokes the parent implementation of that same method. You can recognize constructor functions and prototypes in generated JavaScript without needing to write those mechanics yourself.

> **Say:** "An object is state plus behaviour. A class is the blueprint, an instance is the thing built from it. Methods live once, on the prototype, and instances reach them through the chain."

One more tool before we build, because you will reach for it in the lab. A **factory function** is a plain function that builds and returns an object. No `blueprint`, no `make`, no `@`. Combined with a closure from Session 3.2, a factory gives you something classes cannot give you as easily: state that is truly private, because it lives in the closure and nothing outside can touch it. The factory below creates new methods for each object so they can share that object’s private state. The returned plain object has no factory-specific prototype for `areYouA` to identify. Use classes when you want many instances or inheritance; use a factory when you want a small object with a secret.

The loop runs a block more than once. `forEvery i in [0...3]` walks zero, one and two; the exclusive range leaves out three. `forEvery orc in orcs` walks array values without a manual counter. `while hero.isAlive and not monster.isDefeated` repeats until the condition becomes false. Something in the body must change that condition, or the fight never ends. `keepGoing` skips the rest of one pass and `bail` leaves the loop. Prefer an array method when you are describing a transformation; prefer a loop when early exit or changing battle state makes the steps clearer.

```mamba run=loops
i = 0
while i < 3
  present "round", i + 1
  i += 1
orcs = ["Grunt", "Brute", "Chieftain"]
announceCharge = (orc :: String) :: () -> present orc, "charges!"
announceCharge orc forEvery orc in orcs
hp = 100
turns = 0
while hp > 0
  hp -= 35
  turns += 1
present "the training dummy fell after #{turns} hits (hp #{hp})"
forEvery orc in orcs
  if orc is "Brute"
    keepGoing
  if orc is "Chieftain"
    bail
  present "still fighting", orc
present "ok: loops"
```

Three passes, three orcs, three hits, and then a `keepGoing` that skips the Brute and a `bail` that stops before the Chieftain. That is the whole vocabulary; the quest's battle is the `while` with the hero and the monster in the condition.

## The demonstration

Four files, in the order you would write them at the desk. Run each one.

### 1. A single hero, as an object literal

An object literal groups keys and values. In MambaScript you can indent those pairs under an assignment or put a short record inside braces. A value can be anything, including a function, and a function that lives on an object is called a method.

```mamba run=hero
hero =
  name: "Guts"
  role: "Berserker"
  level: 45
  hp: 200
  maxHp: 200
  attack: 85
  skills: ["Slash", "Rage", "Berserk Mode"]
  isAlive: yes
  takeDamage: (amount :: Number) ->
    @hp = Math.max 0, @hp - amount
    if @hp is 0
      @isAlive = no
    "#{@name} took #{amount} damage! HP: #{@hp}/#{@maxHp}"
  heal: (amount :: Number) ->
    @hp = Math.min @maxHp, @hp + amount
    "#{@name} healed #{amount} HP! HP: #{@hp}/#{@maxHp}"
  getStatus: ->
    "#{@name} [#{@role}] Lv.#{@level} - HP: #{@hp}/#{@maxHp}"

present hero.name
present hero.skills
stat = "attack"
present hero[stat]
present hero.getStatus()
present hero.takeDamage 50
present hero.heal 20
hero.weapon = "Dragon Slayer"
hero.defend = ->
  "#{@name} raises their shield!"
thanos hero.isAlive
present hero.defend(), "| alive flag:", hero.isAlive
present "ok: hero"
```

Two things to say out loud while this runs. First, `hero.takeDamage 50` passes just one argument. Inside the method, `@` refers to `hero`, the object before the dot. Second, bracket notation is not a style choice. `hero[stat]` works because `stat` is a variable holding the string `'attack'`; `hero.stat` would look for a property literally called `stat` and find nothing.

### 2. An inventory, where the keys are data

The inventory is the moment bracket notation stops being optional. Item names arrive at runtime; you cannot write `items.HealthPotion` for something a player typed.

```mamba run=inventory
inventory =
  items: Object.create nothing
  add: (itemName, quantity = 1) ->
    if @items[itemName]
      @items[itemName] += quantity
    otherwise
      @items[itemName] = quantity
    "Added #{quantity}x #{itemName}. Total: #{@items[itemName]}"
  remove: (itemName, quantity = 1) ->
    unless @items[itemName]
      return "You don't have any #{itemName}!"
    @items[itemName] -= quantity
    if @items[itemName] <= 0
      thanos @items[itemName]
      return "#{itemName} removed from inventory."
    "Removed #{quantity}x #{itemName}. Remaining: #{@items[itemName]}"
  has: (itemName) ->
    Object.hasOwn @items, itemName
  list: ->
    entries = Object.entries @items
    if entries.length is 0
      return "Inventory is empty."
    labels = _.map entries, ([name, qty]) -> "#{name} x#{qty}"
    labels.join ", "

present inventory.add "Health Potion", 5
present inventory.add "Sword"
present inventory.add "Health Potion", 3
present inventory.list()
present inventory.remove "Health Potion", 2
present inventory.has("Sword"), inventory.has "Shield"
panic "inventory lookup failed" unless inventory.has("Sword") and not inventory.has("Shield")
present "ok: inventory"
```

`Object.create nothing` makes a dictionary without inherited properties. `Object.hasOwn` checks whether a name is a key. The last pair should print `true false`. The `in` operator would search a list for a value instead. `Object.entries` turns the inner object into an array of `[name, qty]` pairs, and from there `_.map` formats each pair and `join` combines the labels. That is the pattern you will use for the rest of your life: objects hold the state, arrays carry it through a transformation.

### 3. The blueprint, and three classes built on it

Now the five hundred knights. We write the shape once as a class, then stamp out instances with `make`.

```mamba run=characters
blueprint Character
  constructor: (name, hp, attack, defense = 0) ->
    @name = name
    @hp = hp
    @maxHp = hp
    @attack = attack
    @defense = defense
    @isAlive = yes
    @level = 1
    @xp = 0
  takeDamage: (amount :: Number) ->
    actual = Math.max 1, amount - @defense
    @hp = Math.max 0, @hp - actual
    if @hp is 0
      @isAlive = no
    "#{@name} took #{actual} damage! HP: #{@hp}/#{@maxHp}"
  heal: (amount :: Number) ->
    unless @isAlive
      return "#{@name} is down and cannot heal!"
    @hp = Math.min @maxHp, @hp + amount
    "#{@name} healed! HP: #{@hp}/#{@maxHp}"
  attackTarget: (target) ->
    target.takeDamage @attack
  gainXP: (amount) ->
    @xp += amount
    if @xp >= @level * 100
      @level += 1
      @xp = 0
      @maxHp += 10
      @hp = @maxHp
      @attack += 2
      return "#{@name} LEVELED UP to #{@level}!"
    "#{@name} gained #{amount} XP. (#{@xp}/#{(@level * 100)})"
  getStatus: ->
    "#{@name} [Lv.#{@level}] HP: #{@hp}/#{@maxHp} ATK: #{@attack} DEF: #{@defense}"
blueprint Warrior inheritsFrom Character
  constructor: (name) ->
    super name, 150, 20, 25
    @rage = 0
  attackTarget: (target) ->
    @rage = Math.min 100, @rage + 20
    target.takeDamage(@attack) + " (Rage: #{@rage}/100)"
  berserk: (target) ->
    if @rage < 100
      return "#{@name} needs full rage to go berserk!"
    @rage = 0
    target.takeDamage(@attack * 3) + " BERSERK ATTACK!"
blueprint Mage inheritsFrom Character
  constructor: (name) ->
    super name, 80, 35, 5
    @mana = 100
    @maxMana = 100
  castFireball: (target) ->
    if @mana < 30
      return "#{@name} is out of mana!"
    @mana -= 30
    target.takeDamage(@attack * 2) + " (Mana: #{@mana}/#{@maxMana})"
  meditate: ->
    @mana = Math.min @maxMana, @mana + 40
    "#{@name} meditates. Mana: #{@mana}/#{@maxMana}"
  getStatus: ->
    super() + " MANA: #{@mana}/#{@maxMana}"
blueprint Healer inheritsFrom Character
  constructor: (name) ->
    super name, 90, 15, 10
    @mana = 120
    @maxMana = 120
  healAlly: (target) ->
    if @mana < 25
      return "#{@name} is out of mana!"
    @mana -= 25
    if target.heal then target.heal 40 otherwise "Cannot heal #{target.name}"
conan = make Warrior "Conan"
merlin = make Mage "Merlin"
elara = make Healer "Elara"
present conan.getStatus()
present merlin.getStatus()
present conan.attackTarget merlin
present merlin.castFireball conan
present elara.healAlly merlin
present conan.gainXP 120
present Object.hasOwn(conan, "hp"), Object.hasOwn conan, "berserk"
present Object.getPrototypeOf(conan) is Warrior.prototype
present Object.getPrototypeOf(Warrior.prototype) is Character.prototype
present Object.getPrototypeOf(Character.prototype) is Object.prototype
present Object.getPrototypeOf Object.prototype
present conan areYouA Warrior, conan areYouA Character, merlin areYouA Warrior
present "ok: characters"
```

Read the last block of output slowly, because it is the corresponding demonstration printed by the engine itself. `hp` is *own* data on `conan`; `berserk` is not, it is on `Warrior.prototype`. Each `getPrototypeOf` is one hop up the chain, and the final one prints `null`, the runtime spelling of `nothing`. `areYouA` is just asking "is this prototype anywhere in the chain?"

Three rules of the `blueprint` syntax you will trip on in the lab:

- Call `super` with the parent’s arguments before assigning child-specific fields. The parent can overwrite earlier assignments, so initialise shared state first.
- An override is a method with the same name. If you want the parent's behaviour *plus* something, call `super()` inside that overriding method, the way `Mage.getStatus` does.
- Use `make Warrior 'Conan'` to create an instance. Calling the generated constructor as a plain function skips instance creation. Depending on the receiver and execution mode, that can throw or write to the wrong object.

For these constructors, `make` does four things in order. It creates a fresh empty object. It points that object's hidden prototype link at `Warrior.prototype`. It runs the constructor with `@` set to the new object. Then it hands the object back to you. Nothing in that list is magic; it is the same four steps the engine ran before 2015, when the blueprint had to be spelled by hand:

```mamba
Knight = (name, hp) ->
  @name = name
  @hp = hp
  return
# fancy: prototype mutation: inspect the shared method link (https://mambascript.org/docs/fancy/prototype-patching/)
Knight.prototype.attack = (target) ->
  "#{@name} swings at #{target.name}"
lancelot = make Knight "Lancelot", 120
present lancelot.attack {name: "a training dummy"}
present Object.getPrototypeOf(lancelot) is Knight.prototype
```

A constructor function expects to be invoked with `make`, and its shared methods live on its prototype. A `blueprint` organizes that pattern for you. The generated JavaScript may use constructor functions and helper calls rather than an ES class declaration; both can describe linked prototypes, but they do not share every detail of JavaScript class syntax. Read the generated output when a library contract makes the distinction important. In MambaScript source, use `blueprint`, `constructor:` and method properties.

One design note before the lab, because the lab invites you to overuse the tool you just learned. `inheritsFrom` is for a true *is-a*: a Warrior is a Character, a Boss is a Monster. When the relationship is *has-a*, compose instead. A character has an inventory, so give it `@inventory = createInventory()` rather than writing `blueprint Character inheritsFrom Inventory`. A deep inheritance tree is one of the easiest ways to make a codebase nobody can change; a few small objects that hold other objects is one of the easiest ways to keep it flexible.

### 4. A factory with a secret

Same idea without the ceremony, and with something a class cannot easily offer: a value that nothing outside can read.

```mamba run=factory
createHero = (name, level) ->
  secretWeakness = "spiders"
  name: name
  level: level
  revealWeakness: (password) ->
    if password is "guildmaster" then secretWeakness otherwise "Nice try."

kai = createHero "Kai", 12
present kai.secretWeakness
present kai.revealWeakness "wrong"
present kai.revealWeakness "guildmaster"
present "ok: factory"
```

And, for the record, the same `Player` written twice, once with state and once as a pure function, so you can see that neither is "the right way":

```mamba
blueprint Player
  constructor: (name) ->
    @name = name
    @score = 0
  addPoints: (n) ->
    @score += n
    return
addPoints = (player, n) ->
  {player..., score: player.score + n}
player =
  name: "Mario"
  score: 0
player = addPoints player, 10
```

The explicit bare `return` in `addPoints` deliberately exposes no result: that method updates the existing player. The separate function ends in a new record and returns that record implicitly. Its caller must keep the result to keep the new score.

Objects with state and behaviour (characters, users, UI widgets) want classes. Pipelines that turn data into other data want plain functions. Most real codebases use both, in the same file, without apology.

## Where it breaks

**The word that keeps losing its character.**

Everything above leaned on `@`, MambaScript’s shorthand for the current receiver. For an ordinary `->` function, the call determines that receiver: method call, explicit call or binding, constructor call, or plain call. A bound `=>` preserves the surrounding receiver instead. In strict JavaScript, a detached call supplies `missing` as its receiver. Without strict mode the runtime can supply the global object instead. The compiler’s `--strict` flag checks types and does not change this runtime rule. Neither behavior supplies the hero you intended.


```mamba run=this-rules
# Compare the detached receiver with the original hero.
hero =
  name: "Aria"
  introduce: ->
    "I am #{@name}"

present hero.introduce()
loose = hero.introduce
attempt
  present loose()
onFail e
  present "Rule 2 broke:", e.constructor.name, "-", e.message
bound = hero.introduce.bind hero
present bound()
present hero.introduce.call {name: "an impostor"}
blueprint Knight
  constructor: (name) ->
    @name = name
present make Knight("Brienne").name
blueprint Party
  constructor: ->
    @members = ["Conan", "Merlin"]
    @shout = "For the realm!"
  rallyBroken: ->
    @members.map (m) ->
      "#{m}: #{(@ and @shout)}"
  rallyFixed: ->
    @members.map (m) => "#{m}: #{@shout}"
party = make Party()
present party.rallyBroken()
present party.rallyFixed()
present "ok: this-rules"
```

Watch the output. Rule 1 works. Rule 2 calls `loose` without a receiver. A strict function throws a `TypeError` while reading `@name`. A non-strict function reads the global object’s `name`, which may be empty or absent. The method lost its character. Rule 3 ties it back on with `bind`. Rule 4 is what `make` has been doing for you all session.

Then the real-world version. `rallyBroken` passes an ordinary `->` callback to `map`; the callback’s call has no party receiver. `rallyFixed` passes a bound `=>` callback created inside the method, preserving that method’s `@`. Both arrows are functions and both have implicit return. Their important difference here is receiver binding, not whether the function is short. Use the bound arrow only when preserving the surrounding receiver is part of the operation.

Keep this rule handy when you wire up callbacks.

- Ordinary object methods use `introduce: ->` so a call such as `hero.introduce()` supplies the hero receiver. A blueprint method can use `=>` deliberately when you need a bound callback; understand the per-instance binding rather than applying a blanket ban.

> **Note:** Founder-brain shortcut: `@` is the word "here". Its meaning depends entirely on where you are standing when you say it, and a function that has been picked up and carried somewhere else is standing somewhere else.

## Your turn

Two short builds before the quest. Keep the Run output from the demos open beside you.

**1. The pet (15 minutes).** In `pet.mamba`, write a `pet` object literal with `name`, `species`, `hunger`, `happiness` and `energy`, each stat between 0 and 100. Give it four methods. `feed()` lowers hunger and raises energy. `play()` raises happiness, raises hunger, lowers energy. `sleep()` raises energy and lowers happiness a little. `getStatus()` returns one readable line. Clamp every stat with `Math.max` / `Math.min` so nothing goes below 0 or above 100. Call each method a few times and watch the numbers move. If a method ever prints `NaN`, you reached for a property that is not there; check your spelling against the literal.

**2. The RPG class system (35 minutes).** In `rpg-classes.mamba`, write a base `Character` with `name`, `hp`, `maxHp`, `attack`, `defense`, `level`, `isAlive` and the three methods `takeDamage`, `heal`, `getStatus`. Then at least three subclasses from this list: Warrior, Mage, Archer, Healer, Assassin, Paladin, Necromancer. Every child constructor must call `super` with stats that fit the role, add at least one unique property (rage, mana, arrows, stealth), add at least one unique method (berserk, fireball, snipe, backstab), and override at least one parent method. Build one of each and run a three-round battle (a counting `forEvery` over the rounds), printing every character's status after each round.

Success looks like: the battle runs with no errors, the three classes behave visibly differently, and you can point at one line and say "that is the override."

> **Tip:** Print `Object.getPrototypeOf(yourInstance) is YourClass.prototype` once. The printed result should be `true`, the runtime spelling of `yes`.

## The quest

> *Deep in the Forbidden Archives you find an ancient bestiary, its pages blank. "The monsters have escaped," the Archivist says. "Catalogue them. All of them. And be warned: the Boss on the final page has three phases, each more dangerous than the last."*

**The Monster Manual.** Create `monster-manual.mamba` and build the bestiary.

1. A base `Monster` blueprint with `name`, `type`, `hp`, `maxHp`, `attack`, `defense`, `speed`, `loot` (an array of strings) and `isDefeated`.
2. Methods: `takeDamage(amount)`, `attackTarget(target)`, `dropLoot()` (returns one random item from `loot` once the monster is defeated) and `getStatus()`.
3. At least five subclasses, for example Slime, Wolf, Skeleton, Dragon, DarkKnight. Each one gets a special attack with its own damage formula.
4. A `Boss` subclass with a `phase` property. Below 50% HP it enters phase 2; below 25% it enters phase 3; later phases hit harder. Check the threshold inside `takeDamage`, right after the HP changes, because that is the one place every hit passes through.
5. Simulate a battle: one hero against three monsters, then the boss. Print the whole play-by-play.

Hints that save an hour: `Math.floor(Math.random() * @loot.length)` picks the loot index; a `while hero.isAlive and not monster.isDefeated` loop runs the fight; and if the boss never changes phase, you probably wrote the check *before* subtracting HP.

Stretch goals, in order of difficulty: an `Encounter` class that owns the loop and orders turns by `speed`; XP and level-ups for the hero; elemental weaknesses (fire takes double from ice). Push to your `mamba-fundamentals` repo when it runs clean.

## Side quests

The linked MambaScript references provide a second pass through blueprints, inheritance, receivers and iteration. Pick the rule your experiment challenged, then trace its smallest example before returning to the monster manual.

## Before next session

The `rallyBroken`/`rallyFixed` pair deliberately retains the native array `map` method to isolate callback receiver behavior. The inventory formatter uses `_.map` for ordinary data transformation. This distinction matters: using a helper does not excuse a callback that accidentally mutates the inventory or captures the wrong receiver.

Three things, in this order, and the last one is the fun one.

First, finish the Monster Manual if it did not get done in the session. It is the artifact for this session, and Session 3.5 assumes you can write a class with an override without looking it up.

Second, read [Blueprints](/docs/basics/blueprints/) and [Inheritance](/docs/basics/inheritsfrom-and-super/). Explain why `super()` in a constructor initializes the parent portion while `super()` in an overriding method invokes the matching parent method. The JavaScript class reference is an optional comparison, not the syntax to paste into your MambaScript file.

Third, start thinking about your browser game. Session 3.6 is build day, and Session 3.5 ("Casting on the World") is where your classes meet the page: the DOM is an object, every element is an object, and every click calls a method on one. The characters you built today are the ones that will be moving on screen. Give them names you will be happy to see in a URL.

> **Say:** "An object is state plus behaviour. A class is a blueprint; `make` stamps out an instance. Methods live once on the prototype and instances reach them through the chain. `inheritsFrom` adds a link. And `@` is decided by how the function is called: method, plain, bound, or `make`, with bound arrows preserving the surrounding receiver."

Say it once more without reading it. If it comes out in your own words, you are ready for the orcs.
