---
title: Objects and Orcs
subtitle: Object-Oriented Programming with MambaScript Blueprints
hook: "Two wolves start with 40 HP. You hit one. Why did both health bars move?"
read: 45
artifact: "monster-manual.mamba: a Monster blueprint, five monster types, a three-phase Boss and a battle loop"
docs:
  - /docs/basics/blueprints/
  - /docs/basics/inheritsfrom-and-super/
  - /docs/hard-parts/this/
  - /docs/basics/forevery/
say:
  - "an object is state plus behaviour"
  - "a class is a blueprint, an instance is a thing built from it"
  - "ordinary blueprint methods live on the prototype"
  - "@ follows the call for -> and the surrounding receiver for =>"
  - "inheritsFrom adds one more link to the chain"
---

## The hook

Two wolves enter the arena with 40 HP each. You hit the first for 12. The second howls, and its health bar drops to 28 too. Where would you look first?

Remember the two arrays that shared one Ember in 3.3. Two names can still point to one creature. This time you want **separate health and shared moves**. By the end of the session you’ll build a Monster Manual and use the same damage rule on a wolf, a slime and a boss that gets fiercer as its health drops.

Open `~/projects/mamba-fundamentals`. Use **Run** for the examples. For your own changes, copy a panel into `practice.mamba` and run `npx mamba --strict practice.mamba`. The two short examples without Run buttons work in that file too.

## The idea

Your mana pool in 3.2 already combined **state** (the balance) and **behaviour** (casting and resting). A **factory** is a function that creates an object like that pool. Each call can keep its own state in a closure.

A **blueprint** describes a class of objects. An **instance** is one object made from it. A constructor sets up the instance’s own fields. Ordinary methods on the blueprint live on a shared object called the **prototype**. Here’s the split you’ll test in the third demonstration.

| Where to look | What you’ll find |
| --- | --- |
| `conan` | His own HP, attack, defence and rage |
| `Warrior.prototype` | The warrior’s `attackTarget` and `berserk` |
| `Character.prototype` | Shared `takeDamage`, `heal`, `getStatus` and the base `attackTarget` |
| `Object.prototype` | General methods such as `toString` |

Start at the top and stop at the first matching name. Where will `conan.attackTarget` stop? What about `conan.heal`? If the search reaches the end of the chain, marked by `nothing`, a missing property reads as `missing`.

Writing `blueprint Warrior inheritsFrom Character` links the two prototypes. A method with the same name in the child **overrides** the inherited one. A child method can call the matching parent method with `super`. In `conan.heal 5` the method lives up the chain, yet it changes Conan. The object receiving this call is called the **receiver**, written `@` inside the method.

### Taking turns

Use `forEvery` when the collection or count is known. `[0...3]` supplies 0, 1 and 2, while `[1..3]` includes both ends. A `while` loop checks its condition before every pass. What will make the fight stop? In this drill, predict the dummy’s final HP and which orc reaches the last print. `keepGoing` skips the rest of one pass. `bail` exits the loop.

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

The dummy takes three hits and ends at −5. Only Grunt prints “still fighting.” The line ending in `forEvery orc in orcs` runs `announceCharge orc` for each name. Try adding `when orc isnt "Brute"` to the end of that line. Which charge disappears?

## The demonstration

Four independent examples build toward the battle. First predict what a hit of 50 and a heal of 20 do to a hero who starts with 200 HP.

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

Look for 150 HP, then 170. `thanos hero.isAlive` deletes that property, so the last lookup prints `undefined`. Keep the flag in your battle. First, `hero.takeDamage 50` passes just one argument. Inside the method, `@` refers to `hero`, the object before the dot. Second, bracket notation is not a style choice. `hero[stat]` works because `stat` is a variable holding the string `'attack'`; `hero.stat` would look for a property literally called `stat` and get `missing`.

### 2. An inventory, where the keys are data

Item names arrive at runtime. Use `@items[itemName]` to look up a name such as “Health Potion”. Predict how many potions will remain after the removal. Assume positive whole quantities for this exercise.

```mamba run=inventory
inventory =
  items: Object.create nothing
  add: (itemName, quantity = 1) ->
    @items[itemName] = (@items[itemName] or 0) + quantity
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

![](checkpoint:inventory)

`Object.create nothing` makes a dictionary without inherited properties. `Object.hasOwn` checks whether a name is a key. Six potions remain. The last pair should print `true false`. The `in` operator would search a list for a value instead. `Object.entries` turns the inner object into an array of `[name, qty]` pairs, and from there `_.map` formats each pair and `join` combines the labels. That is the pattern you will use for the rest of your life: objects hold the state, arrays carry it through a transformation.

### 3. The blueprint, and three classes built on it

Read this in three passes. First locate the fields set by `Character`. Then find the extra state in each child. Finally trace the first hit. Conan attacks for 20, Merlin defends for 5 and starts at 80 HP. Predict the new HP before you run it.

To check the two-wolves puzzle with our warriors, look at `conan` and `rival`. Which should be equal, their identities or their `takeDamage` methods?

```mamba run=characters
blueprint Character
  constructor: (@name, @hp, @attack, @defense = 0) ->
    @maxHp = @hp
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
    return "#{@name} is down!" unless @isAlive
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
rival = make Warrior "Rowan"
present "same warrior?", conan is rival
present "same move?", conan.takeDamage is rival.takeDamage
present conan.getStatus()
present merlin.getStatus()
present conan.attackTarget merlin
present merlin.castFireball conan
present "after the fireball:", conan.hp, rival.hp
panic "shared health" unless conan.hp is 105 and rival.hp is 150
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

A parameter such as `@name` puts the argument on the instance, just like `@name = name` in the body. The two warriors are different instances and share one `takeDamage` method. Merlin drops to 65 HP. His fireball costs Conan 45 HP, leaving Conan at 105 and Rowan at 150. Create mutable fields such as `@loot = []` separately in each constructor so two monsters don’t share an array by accident.

Trace the prototype table against the final output. `hp` is *own* data on `conan`; `berserk` is not, it is on `Warrior.prototype`. Each `getPrototypeOf` is one hop up the chain, and the final one prints `null`, the runtime spelling of `nothing`. `areYouA` is just asking "is this prototype anywhere in the chain?"

Three rules of the `blueprint` syntax you will trip on in the lab:

- Call `super` with the parent’s arguments before assigning child-specific fields. The parent can overwrite earlier assignments, so initialise shared state first.
- An override is a method with the same name. If you want the parent's behaviour *plus* something, call `super()` inside that overriding method, the way `Mage.getStatus` does.
- Use `make Warrior 'Conan'` to create an instance. Calling the generated constructor as a plain function skips instance creation. Depending on the receiver and execution mode, that can throw or write to the wrong object.

For these constructors, `make` does four things in order. It creates a fresh empty object. It points that object's hidden prototype link at `Warrior.prototype`. It runs the constructor with `@` set to the new object. Then it hands the object back to you. Here’s the same pattern written by hand. Compare it with the blueprint above.

```mamba
Knight = (name, hp) ->
  @name = name
  @hp = hp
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

A closure can keep a value off the returned object. Predict what the direct read prints, then compare it with the method calls. The password is a toy example. Anyone who reads this source can see it.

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

Now compare two ways to award ten points. Which one changes the original?

```mamba
blueprint Player
  constructor: (name) ->
    @name = name
    @score = 0
  addPoints: (n) ->
    @score += n
    @score
activePlayer = make Player "Kai"
present activePlayer.addPoints 10
addPoints = (player, n) ->
  {player..., score: player.score + n}
player =
  name: "Mario"
  score: 0
updated = addPoints player, 10
present player.score, updated.score
```

The method changes the existing player and returns the new score, 10. The plain function returns a new record. You should see the old and new values, 0 and 10, together.

## Where it breaks

**Who receives the call?**

Copying the function into `loose` keeps its code. Does that also keep Aria? Predict the first four greetings before pressing Run.

| Expression | Receiver for the ordinary `->` function |
| --- | --- |
| `hero.introduce()` | The hero before the dot |
| `loose()` | No hero supplied |
| `hero.introduce.call other` | The explicitly supplied object |
| `make Knight "Brienne"` | A fresh instance |

`bind` creates a function that keeps the chosen receiver for later calls. A bound arrow `=>` captures its surrounding receiver when created.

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
  present "Detached call:", e.constructor.name, "-", e.message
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

![](checkpoint:this-rules)

Look for Aria, a missing name or an error, Aria again, then the impostor. In a strict JavaScript function, reading `@name` on a detached call can throw a TypeError. In a non-strict function the global object can supply a blank or absent name. This worker may print just “I am”. The local CLI can print “I am undefined”. MambaScript’s `--strict` checks types and leaves those runtime rules alone.

`rallyBroken` uses an ordinary callback with no party receiver. `rallyFixed` creates its `=>` inside the method, so it keeps the party’s `@`. Both arrows return their last expression. Try changing only the callback arrow in your copy. Can you make both rallies print “For the realm!”?

An ordinary blueprint method can be shared on the prototype. A bound blueprint method gets a binding per instance. Use one when a callback needs to keep that instance even after you pass the method around.

## Your turn

Give these builds a separate practice block after reading. Keep the files in `~/projects/mamba-fundamentals` and run each with `npx mamba --strict` followed by the filename.

**1. The pet (15 minutes).** In `pet.mamba`, write a `pet` object literal with `name`, `species`, `hunger`, `happiness` and `energy`, each stat between 0 and 100. Give it four methods. `feed()` lowers hunger and raises energy. `play()` raises happiness, raises hunger, lowers energy. `sleep()` raises energy and lowers happiness a little. `getStatus()` returns one readable line. Clamp every stat with `Math.max` / `Math.min` so nothing goes below 0 or above 100. Start hunger at 1 and energy at 99, then feed twice. Check the lower and upper limits. Play until one stat hits a limit, sleep and print the status again. If a method ever prints `NaN`, you reached for a property that is not there; check your spelling against the literal.

**2. The RPG class system (35 minutes).** In `rpg-classes.mamba`, write a base `Character` with `name`, `hp`, `maxHp`, `attack`, `defense`, `level`, `isAlive` and the three methods `takeDamage`, `heal`, `getStatus`. Then at least three subclasses from this list: Warrior, Mage, Archer, Healer, Assassin, Paladin, Necromancer. Every child constructor must call `super` with stats that fit the role, add at least one unique property (rage, mana, arrows, stealth), add at least one unique method (berserk, fireball, snipe, backstab), and override at least one parent method. Build one of each and run a three-round battle (a counting `forEvery` over the rounds), printing every character's status after each round.

Use `forEvery round in [1..3]`. Name one override in each subclass. The Healer in the demo still needs one to meet this exercise. Print the status of a second instance before and after the first takes damage. Explain why only one changed.

> **Tip:** Print `Object.getPrototypeOf(yourInstance) is YourClass.prototype` once. The printed result should be `true`, the runtime spelling of `yes`.

## The quest

> *Deep in the Forbidden Archives you find an ancient bestiary, its pages blank. "The monsters have escaped," the Archivist says. "Catalogue them. All of them. And be warned: the Boss on the final page has three phases, each more dangerous than the last."*

**The Monster Manual.** Build `monster-manual.mamba` in three passes. Run `npx mamba --strict monster-manual.mamba` after each pass.

1. **Start with one monster.** Give `Monster` a name, type, HP, maximum HP, attack, defence, speed, a list of loot names and an `isDefeated` flag. Use the field names `name`, `type`, `hp`, `maxHp`, `attack`, `defense`, `speed` and `loot`. Write `takeDamage`, `attackTarget`, `dropLoot` and `getStatus`. Clamp HP at zero and set the flag there. Return `nothing` for a live monster or empty loot. Otherwise choose an index with `Math.floor(Math.random() * @loot.length)`.
2. **Specialise the moves.** Add Slime, Wolf, Skeleton, Dragon and DarkKnight or five types of your own. Give each a distinct special attack and test it once. Add a sixth child, `Boss`. Override `takeDamage` and call `super amount` before checking the remaining HP. Start in phase 1, enter phase 2 below half health and phase 3 below a quarter. Test the lowest threshold first. Make later phases hit harder.
3. **Run the encounter.** Copy the hero blueprint you need from `rpg-classes.mamba` into this file. Separate files run independently. Give the hero an `attackTarget` method if needed. Fight three monsters in turn and then the boss. Use `while hero.isAlive and not monster.isDefeated`. Check for defeat again after the hero’s hit, before the reply. End the encounter when the hero falls. Print both HP totals, the boss phase and any loot. Make sure each round can reduce at least one HP total.

Test the boss alone first. Give it 100 HP and zero defence. Compare your log with this table, then try a single hit of 76 on a fresh boss.

| Damage this hit | HP remaining | Phase |
| --- | --- | --- |
| 50 | 50 | 1 |
| 1 | 49 | 2 |
| 24 | 25 | 2 |
| 1 | 24 | 3 |

A single hit that leaves 24 HP should land directly in phase 3. For the full fight, tune the stats so the boss survives long enough to attack in all three phases. Check that a defeated monster never takes another turn.

Commit `pet.mamba`, `rpg-classes.mamba` and `monster-manual.mamba` and push them to `mamba-fundamentals`. For a stretch, give an `Encounter` its own turn order by speed or add XP after each win.

## Side quests

Give each wolf a separate inventory. Should a wolf inherit from Inventory or hold an inventory? Show your choice by adding one item to only one wolf. Compare the result with [shared defaults in blueprints](/docs/basics/blueprints/) and trace one delegated call using [the receiver rules](/docs/hard-parts/this/).

## Before next session

Explain how [inheritance](/docs/basics/inheritsfrom-and-super/) lets the boss reuse the parent’s damage calculation and add its own phase rule. Point to the line where you pass the incoming amount to the parent.

Keep your character stats handy for [3.5, Casting on the World](/learn/3-5-casting-on-the-world/). You’ll turn those numbers into cards, then use clicks to change the right character. In 3.6 you’ll build your own browser game.

> **Say:** "An object is state plus behaviour. A class is a blueprint. `make` creates an instance. Ordinary methods live on the prototype. `inheritsFrom` adds a link. And `@` is decided by how the function is called: method, plain, bound, or `make`, with bound arrows preserving the surrounding receiver."

Say it once more without reading it. If it comes out in your own words, you are ready for the orcs.
