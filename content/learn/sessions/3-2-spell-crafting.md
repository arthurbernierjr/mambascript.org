---
title: Spell Crafting
subtitle: Functions, Scope, Closures, and Array Methods
hook: "Write the incantation once, name it, and cast it anywhere; then learn why some spells remember."
read: 45
artifact: "spellbook.mamba with ten spells, a private mana balance and two queries using _.filter, ready for Session 3.3."
docs:
  - /docs/basics/functions-and-defaults/
  - /docs/hard-parts/scope-and-closures/
  - /docs/basics/arrays-and-slicing/
  - /docs/basics/standard-library/
say:
  - "a function is a named spell: write it once, cast it anywhere"
  - "lookups walk outward, never inward"
  - "a closure is a function carrying a backpack"
  - "filter keeps matches, map gives one result per item and reduce combines them into one value"
  - "the final expression is returned unless an explicit return exits earlier"
---

## The hook

Picture a wizard who has to recite the whole incantation from the first syllable every single time she wants a fireball.

Open `~/projects/mamba-fundamentals/npc-dialogue.mamba` from [3.1](/learn/3-1-mana-basics/). The guild has hired a second receptionist. Both need the same price rule. If you copy the whole ladder and the discount changes from 80 to 85 tomorrow, how many places will you have to remember to edit?

A **function** is a named spell. You write the incantation once, you give it a name, and from then on you cast it by writing its name followed by its arguments. If it takes no arguments, add `()`. That alone would be worth the session. But we are going further, because functions bring two companions that most beginners meet without being introduced.

**Scope** tells you which names a function can see. A **closure** lets it keep using a binding from where it was made. You’ll use that to give each adventurer a separate mana balance.

> *Last session you learned to speak. Today you learn to write the spell down, so you never have to say the whole thing twice.*

Then you’ll give the librarian two ways to search ten spells. Which ones are fire spells? Which ones can a player cast with just 25 mana? Both questions use a function that decides whether to keep one spell. The same idea works on an entire list.

## The idea

Four ideas again, and this time they stack: each one is built from the one before it.

**A function is a named spell, written with an arrow.** `damage = (attack, defense) -> attack - defense` assigns a function to a name. The names in parentheses are parameters; the values in a call are arguments. A multiline body is indented under the arrow. MambaScript returns its final expression implicitly, so the last useful value is part of the function’s contract. `return` remains available for an early exit.


The ordinary arrow `->` creates a function whose `@` comes from its call. The bound arrow `=>` preserves the surrounding `@`; we will use that when callbacks must remember their object. Both arrows are assigned values, so neither can be called before its assignment executes. Both return the final expression of their body. A body may have several lines, an `if` may choose the final value, and a final bare `return` deliberately hands back `missing`. This rule differs from JavaScript’s block-bodied arrow syntax.

Use `->` unless the surrounding receiver matters. A **callback** is a function handed to another function to call. In `numbers.map double` you’re handing over a function. In `double 21` you’re calling it with 21. An empty pair of parentheses calls a function with no arguments. If a callback never uses `@`, an ordinary arrow is enough.

**Scope is a set of nested function rings, and lookups walk outward.** A name first assigned inside a function belongs to that function unless it already resolves to an enclosing binding. Module-level names belong to that module. A branch or a loop does not create a new block scope. A parameter gives a function its own local name, so use parameters deliberately when you want independence from an outer value.


When code mentions a name, resolution starts in the current function and walks outward through enclosing functions. It does not search inside a function from outside. The `boss` assigned inside `enterDungeon` remains visible after its `if`, because both lines belong to the same function. The caller cannot read that local `boss` directly. Draw one ring per function and place each parameter and first local assignment in the ring where it lives; do not draw an extra ring merely because an `if` is indented.

**A closure is a function carrying a backpack.** Here is the sentence to memorise: *a function remembers the scope it was created in, even after that scope has finished.* That memory is the closure.


`createCounter` runs, declares `count`, returns an inner function, and finishes. Its ring should be gone. But the inner function mentioned `count`, so when it left, it took `count` with it in a backpack. Every call to `hitCounter()` opens the backpack, adds one, and puts it back. Nothing outside can reach into that backpack; `count` is private to that MambaScript scope. And a second call to `createCounter()` packs a brand-new backpack with its own `count`, which is why `comboCounter` starts at one while `hitCounter`, already on three, carries on to four when the run block calls it once more.

This is not an advanced feature you will use someday. It happens every time an inner function mentions an outer variable, which is to say constantly. Counters, private state, factories that produce configured functions (`createAttack(50)` gives you a `fireball` that always knows its base damage), the mana pool in today's lab. Closures are also the mechanism under event handlers and asynchronous code, so the backpack picture will keep paying you back for the rest of the course.

**Array methods are combo attacks.** An array is an ordered list, counted from zero. Some methods change the list in place, including `push`, `pop`, `shift`, `unshift`, `splice` and `sort`. Others answer a question (`includes`, `indexOf`) or give you another list (`slice`, `concat`). The next four take a callback.


`forEach` runs a function on each element and returns `missing`. Use it for side effects like printing. `map` runs a function on each element and returns a new array of the results, same length, new shape. `filter` runs a test on each element and returns a new array of only the ones that passed, fewer or equal, same shape. `reduce` runs a function that folds each element into an **accumulator** and returns the single final value: a sum, a count, an object of counts, a maximum. Pass the filtered list to `map` and feed the resulting numbers to `reduce`. This is the chain you will trace in `strongTotal`. The callbacks in this example leave the original array alone. Check for writes inside callbacks before relying on that behaviour in other code.

> **Say:** "Hand the function to map. Call it with an argument. A closure remembers a binding. Filter keeps matches, map gives one result per item and reduce combines them into one value."

There is one more toolset that appears in every modern file you will read, the three dots that unpack an object or pack up leftover arguments, and we’ll introduce it briefly near the end. Four ideas is the right load for one session. The dots, the rules for copying an array without changing the original, and the counting pattern built on `reduce` get a page of their own in [Session 3.3](/learn/3-3-the-proving-grounds/), where you also prove, on three small problems with no scaffolding, that today's four ideas are in your hands. One of them does appear once below, in the last Run block, and it is introduced the moment it shows up.

## The demonstration

There are six Run buttons, including the library example. The roster starter is for your editor. For experiments, copy the MambaScript tab into a file in `~/projects/mamba-fundamentals` and run `npx mamba --strict` followed by the filename. Two examples use `attempt` and `onFail e` to show an error and keep going.

### 1. One spell, one clear result

Read `calculateCrit` before you run the code. Its default multiplier of 2 applies when the argument is omitted, `missing` or `nothing`. A zero still counts as an argument. Predict the two results for damage 40, then try `calculateCrit 40, 0` in your own copy.

```mamba run=three-ways
calculateDamage = (attack :: Number, defense :: Number) :: Number ->
  Math.max 0, attack - defense
present calculateDamage 25, 10
calculateHeal = (baseHeal :: Number, level :: Number) :: Number ->
  baseHeal + level * 2
present calculateHeal 20, 5
calculateCrit = (damage :: Number, multiplier :: Number = 2) :: Number -> damage * multiplier
double = (x :: Number) :: Number -> x * 2
rollDice = -> Math.floor(Math.random() * 6) + 1
present calculateCrit(40), calculateCrit(40, 3), double 21
roll = rollDice()
present "rolled a number between 1 and 6:", roll >= 1 and roll <= 6
greetHero = (name :: String = "Adventurer", title :: String = "Novice") :: String ->
  "Hail, #{name} the #{title}!"
present greetHero()
present greetHero "Guts", "Berserker"
present typeof calculateDamage, "|", calculateDamage.name, "|", calculateDamage 5, 1
oops = (a, b) ->
  a + b
  return
present "oops(2, 3) ->", oops 2, 3
attempt
  tooEarly()
onFail e
  present "expression before its line:", e.constructor.name
tooEarly = -> "never reached"
banner =
  name: "Guild"
  makeGreeting: ->
    => "Welcome to #{@name}"
greet = banner.makeGreeting()
present greet()
present "ok: three-ways"
```

The first call to `calculateDamage` returns 15. `Math.max 0, attack - defense` keeps damage from becoming negative. Calling `tooEarly` before its assignment gives a TypeError. The name exists, but it has no function to call yet. The `banner` example uses `=>` because the greeting needs to keep the banner as its receiver. The final bare `return` in `oops` discards the addition. Remove it in your copy and the caller should receive 5.

**Try the receptionist’s rule.** In a new `prices.mamba`, move just the three reputation branches under `priceFor = (reputation :: Number) :: String ->`. Indent the whole ladder one level. End each branch with a short label such as `"discount"`. Keep the zero-gold joke in the caller. Print `priceFor 39`, `priceFor 40`, `priceFor 79` and `priceFor 80` on separate lines using `present`. Check that both receptionists can use the same rule. What would you change if the discount started at 85?

### 2. The rings, walked by the engine

Module and function scope; the outward walk; explicit local parameters; and a branch that does not introduce a new scope.

```mamba run=scope
worldName = "Aincrad"
enterDungeon = ->
  dungeonLevel = 5
  present "inside the function:", worldName, dungeonLevel
  if dungeonLevel > 3
    boss = "Dragon"
    loot = "Legendary Sword"
    present "inside the block:", boss, loot, dungeonLevel, worldName
  present "after the block, boss is", typeof boss
  dungeonLevel
enterDungeon()
present "outside the function, dungeonLevel is", typeof dungeonLevel
kills = 0
slay = ->
  kills += 1
  return
slay()
slay()
present "kills seen from outside:", kills
potion = "minor"
showPotion = (potion :: String) -> present "inside:", potion
showPotion "greater"
present "outside:", potion
varProblem = ->
  if yes
    leaked = "I escaped the block!"
  leaked
present varProblem()
present "ok: scope"
```

Watch the difference between a direct read and a type check. Inside `enterDungeon`, `typeof boss` gives `"string"` after the branch. Outside, `typeof dungeonLevel` safely gives `"undefined"` because no such name is in scope. A direct read there would raise a ReferenceError. The two calls to `slay` change the outer `kills` to 2. The parameter in `showPotion` gives that function its own `potion`, so `"greater"` inside leaves `"minor"` outside.

### 3. Backpacks

Predict the balance after spending 30 and then 50 from a pool of 100. What should happen if you ask for 40 more? The answer depends on the same idea as the two loops here. A `while` loop keeps running while its test succeeds. Each pass stores a function and advances a counter. The functions only read the counter later. Which numbers will they see?

```mamba run=closures
createCounter = ->
  count = 0
  -> count += 1
hitCounter = createCounter()
present hitCounter(), hitCounter(), hitCounter()
comboCounter = createCounter()
present "combo:", comboCounter(), "| hits still:", hitCounter()
present "count from outside:", typeof count
createGreeter = (greeting :: String) ->
  (name) -> "#{greeting}, #{name}!"
sayHello = createGreeter "Hello"
sayYo = createGreeter "Yo"
present sayHello("Naruto"), "|", sayYo "Luffy"
createAttack = (baseDamage :: Number) ->
  (multiplier) -> baseDamage * multiplier
fireball = createAttack 50
present fireball(1), fireball 2.5
sharedCallbacks = []
i = 0
while i < 3
  sharedCallbacks.push -> i
  i += 1
capturedCallbacks = []
j = 0
while j < 3
  # Give each saved function its own j so it remembers this pass.
  do (j) ->
    capturedCallbacks.push -> j
  j += 1
present "shared:", sharedCallbacks.map((f) -> f()), "| captured:", capturedCallbacks.map (f) -> f()
createManaPool = (maxMana :: Number) ->
  currentMana = maxMana
  cast: (cost :: Number) ->
    return "invalid cost!" unless Number.isFinite(cost) and cost >= 0
    if cost > currentMana
      return "not enough mana!"
    currentMana -= cost
    currentMana
  rest: ->
    currentMana = maxMana
    currentMana
  getStatus: ->
    "#{currentMana}/#{maxMana} mana"

pool = createManaPool 100
present pool.cast(30), pool.cast(50), pool.cast(40), pool.getStatus()
present pool.rest(), pool.getStatus(), "| currentMana from outside:", pool.currentMana
panic "capture failed" unless capturedCallbacks.map((f) -> f()).join(",") is "0,1,2"
present "ok: closures"
```

![](trace:counters)

![](checkpoint:closures)

All three functions in the first loop read the same `i` after it reaches 3. [`do (j) ->`](/docs/fancy/do/) immediately calls a function with the current value of `j`. Each call has a separate parameter, so the saved functions read 0, 1 and 2.

In the pool, the three methods share a single `currentMana`. The first two casts leave 70 and 20. Asking for 40 returns `"not enough mana!"` and leaves 20. A negative cost would add mana when subtracted, so the first guard rejects it before any spending. After `rest()` you have 100 again. The variable lives inside the function. Reading `pool.currentMana` looks for a property and prints `undefined`. Create a second pool and check that spending from one leaves the other full.

### 4. Arrays, mutating and not, and the combo chain

Mark where `party` itself changes. Then follow the separate list of heroes. Which names survive `power > 8000`, and what does their power add up to? This example uses the array methods directly. Next you’ll try the MambaScript library helpers for the same work.

```mamba run=arrays
party = ["Warrior", "Mage", "Healer", "Thief"]
present party[0], party[party.length - 1], party.at(-1), party.length
party.push "Ranger"
party.pop()
party.unshift "Tank"
party.shift()
party.splice 1, 1, "Dark Mage"
present "after mutation:", party
frontline = party.slice 0, 2
combined = party.concat ["Bard"]
present frontline, combined, party.includes("Dark Mage"), party.indexOf "Healer"
present "party unchanged:", party
heroes = [{name: "Goku", power: 9001, role: "Warrior"}, {name: "Naruto", power: 7500, role: "Warrior"}, {name: "Sailor Moon", power: 8200, role: "Mage"}, {name: "Deku", power: 6800, role: "Warrior"}, {name: "Jotaro", power: 8500, role: "Fighter"}]
heroes.forEach (h) -> present "#{h.name}: Power Level #{h.power}"
present heroes.map (h) -> h.name
present heroes.map (h) -> "#{h.name} (#{if h.power > 8000 then "OVER 8000!" otherwise h.power})"
present heroes.filter((h) -> h.power > 8000).map (h) -> h.name
present heroes.filter((h) -> h.role is "Warrior").length, "warriors"
totalPower = heroes.reduce (sum, h) -> sum + h.power, 0
present "total power:", totalPower
strongTotal = heroes.filter((h) -> h.power > 8000).map((h) -> h.power).reduce (sum, p) -> sum + p, 0
present "strong total:", strongTotal
strongest = heroes.reduce (best, h) -> if h.power > best.power then h otherwise best
present "strongest:", strongest.name, "| heroes still has", heroes.length
present "ok: arrays"
```

Trace `strongTotal` from left to right. You’ll see five objects in, three after `filter`, three numbers after `map`, one number after `reduce`. Goku, Sailor Moon and Jotaro contribute 9001, 8200 and 8500 for a total of 25701. The zero after the callback starts the running total at zero, even when nobody qualifies.

For `strongest` the running value is the best candidate so far. This call has no starting value, so the first hero becomes the candidate. On an empty array there would be no candidate. You’ll see that error in costume five below.

### The library form for ordinary queries

Compiled MambaScript loads the bundled library when you use the free name `_`; it is a module binding, not a global. Never use `_` for an unused parameter. In the interactive REPL, `_` instead means the last result and `stdlib` names the library. The page runner supplies the library; a browser project must bundle its module dependency. See [the standard library](/docs/basics/standard-library/).

Helpers receive the collection first. `_.pluck` extracts a property without a callback; `_.filter` keeps matching values; `_.reduce` takes the collection, reducer and explicit starting value. `_.max` uses a callback here, not a property string. This runtime picks the last item on a maximum tie. Guard the empty list when your contract promises `nothing`.

```mamba run=library-queries
struct Hero
  name :: String
  power :: Number
heroes :: Hero[] = [{name: 'Aria', power: 0}, {name: 'Bron', power: 12}, {name: 'Cass', power: 12}]
strong = _.filter heroes, (hero :: Hero) -> hero.power > 0
names :: String[] = _.pluck strong, 'name'
addPower = (sum :: Number, hero :: Hero) :: Number -> sum + hero.power
panic 'names changed' unless _.isEqual names, ['Bron', 'Cass']
panic 'sum changed' unless (_.reduce heroes, addPower, 0) is 24
panic 'empty sum changed' unless (_.reduce [], addPower, 0) is 0
panic 'empty filter changed' unless (_.filter [], (hero) -> hero.power > 0).length is 0
panic 'maximum tie changed' unless (_.max heroes, (hero) -> hero.power).name is 'Cass'
panic 'source changed' unless heroes[0].power is 0 and heroes.length is 3
present 'ok: library-queries'
```

`:: String`, `:: Number` and `:: Hero[]` describe text, numeric values and a list of records. `struct Hero` names the required record shape; it does not create a runtime object. A function's type after its parameter list describes its result. These notes let strict compilation check our intent while the assertions check actual behavior. Session 3.11 develops types in detail; start carrying useful types through your own named functions now.

### 5. The hero roster, shaped

Copy this into `hero-roster.mamba`. The two rows let you check every query before filling out the team. Which hero should disappear from the active list?

```mamba
createHero = (name :: String, level :: Int, heroRole :: String, attack :: Number, isActive :: Boolean = yes) ->
  name: name
  level: level
  role: heroRole
  attack: attack
  isActive: isActive
roster = [createHero("Aria", 12, "Mage", 35), createHero "Bron", 9, "Warrior", 28, no]
getActiveHeroes = (r) -> _.filter r, (h) -> h.isActive
getHeroNames = (r) -> _.pluck r, 'name'
getTotalAttack = (r) -> _.reduce r, ((sum, h) -> sum + h.attack), 0
findStrongest = (r) ->
  return nothing unless r.length
  _.max r, (h) -> h.attack
present 'active:', getHeroNames getActiveHeroes roster
present 'names:', getHeroNames roster
present 'attack:', getTotalAttack roster
present 'strongest:', findStrongest(roster).name
panic 'empty roster' unless findStrongest([]) is nothing and getTotalAttack([]) is 0
```

Run `npx mamba --strict hero-roster.mamba`. Aria should be the only active hero and the strongest. The names list should include Bron too, and both attacks count toward 63. The factory returns a record because its fields are the final indented expression. Move a `present` below those fields in a scratch copy. What does the caller receive now?

## Where it breaks

**The wrong final value, in five costumes.**

Every function hands something back, and in MambaScript that is normally its last expression. A bare `return` deliberately hands back `missing`. A final `present` also returns `missing`, even when it prints the number you meant to return. These are easy mistakes because the console looks reassuring while the caller receives no useful value. Inspect the caller’s result, not only the function’s visible output.


```mamba run=missing-return
heroes = [{name: "Goku"}, {name: "Naruto"}, {name: "Jotaro"}]
oops = (a, b) ->
  a + b
  return
present "costume 1:", oops 2, 3
doubleBroken = (x) ->
  x * 2
  return
doubleFixed = (x) -> x * 2
present "costume 2:", doubleBroken(4), "-> fixed:", doubleFixed 4
present "costume 3:", heroes.map (h) ->
  h.name
  return
present "fixed:", heroes.map (h) -> h.name
present "object:", heroes.map (h) -> {tag: h.name.toUpperCase()}
names = heroes.forEach (h) -> h.name
present "costume 4 — forEach gave back:", names
attempt
  [].reduce (sum, n) -> sum + n
onFail e
  present "costume 5 — reduce with no start on []:", e.constructor.name
present "with a start:", [].reduce (sum, n) -> sum + n, 0
levels = [10, 25, 18, 22]
sortedWrong = levels.sort (a, b) -> a - b
present "sort mutated the original:", levels, sortedWrong is levels
base = [10, 25, 18, 22]
sortedRight = [base...].sort (a, b) -> a - b
present "copy first:", base, sortedRight
present "ok: missing-return"
```

![](checkpoint:missing-return)

The first functions deliberately end in a bare return so you can observe a discarded calculation. The good functions end in the calculation itself. An explicit return is useful when a guard must leave before the final expression. The same distinction inside `map` produces either a useful array or an array containing missing results. An object literal can be returned directly in MambaScript; it does not require the JavaScript workaround for a block body. Write one small test that inspects the result’s properties and you no longer need to guess which shape the callback returned.

Costume four shows why you use `forEach` for an action like printing and `map` when you need a list of answers. Costume five shows what happens when `reduce` has neither an initial value nor a first element. Give sums a starting zero. For the strongest hero, decide how you’ll answer an empty roster before choosing a candidate.

The last block is the opposite mistake, and it belongs here because it is the same family: not knowing what a method hands back. `sort` sorts the array *in place* and returns the same array, so `sortedWrong is levels` is `yes` and your "original" is gone. Copy first, then sort the copy. The copy on that line is made with `[base...]`, and those three dots are **spread**: they unpack every element of `base` into a brand-new array literal, so `sortedRight` is a different array that happens to start with the same values. That is the only job spread does on this page. `base.slice()` would make the same copy with a method you already know. Session 3.3 gives the dots their full treatment, including the one case where this kind of copy is not enough. Compare the original and copied arrays before and after sorting.

Keep this rule beside your editor.

- **Every path reaches the intended value.** Use implicit return for a clear final expression and explicit return for an early exit; do not accidentally return a log call.

> **Note:** A function can display the correct number and return the wrong thing. Test the value received by its caller; the screen is only one side effect.

## Your turn

Two short builds before the quest, and the first one is a reading exercise.

**1. Scope detective (10 minutes).** In `scope-detective.mamba` record a prediction as a `#` comment above each experiment. Use the examples for scope, early calls and closures. First assign a name inside `if yes` and read it after the branch. Then use `typeof` on a function’s local name from outside. Next, start an outer counter at zero and increment it twice inside a function. Try a call before assignment inside `attempt`. Finally store callbacks as the loop counter goes from 0 to 2, then call them after the loop stops at 3. Repair that last case with `do`. Run `npx mamba --strict scope-detective.mamba` and explain any result that surprised you.

**2. The Hero Roster Manager (25 minutes).** Grow the two-row starter to eight heroes with `createHero`. Then add two more with equal attacks higher than anyone else’s. Which one wins the tie? Call every query. Check the active names, total attack, winner and empty roster. Capture `before = getHeroNames roster` after adding the heroes and compare it with `getHeroNames roster` after all four queries using `_.isEqual`. Ten names in the same order is a stronger check than length alone.

> **Tip:** After every array method, log the original array once. If it changed, you used a mutating method where you wanted a copying one.

## The quest

> *You descend into the Arcane Library, a vast underground chamber lined floor to ceiling with glowing tomes. Each spell is catalogued by element, mana cost and destructive potential. The Head Librarian hands you a quill. "Organise this mess, apprentice. And while you are at it, build me a mana pool tracker. I am tired of running out mid-battle."*

**The Spell Book, part one.** Create `spellbook.mamba` in `~/projects/mamba-fundamentals` and bring order to the Archives. The book is finished over two sessions. Today it gets its spells, its mana pool, and its first two queries; Session 3.3 adds the other four and pushes the finished file.

1. An array of at least ten spell objects with `name`, `element` (fire, ice, lightning, earth, dark, light), `manaCost`, `damage` and `level` (the level required to cast it). Give every spell all five properties, spelled exactly the same way each time; the queries next session depend on it.
2. Write `getSpellsByElement(spells, element)` and `getAffordableSpells(spells, currentMana)` with `_.filter`. Keep matching elements in the first and costs at or below the balance in the second. Give two spells the same element and include costs of 0, 25 and 26. Test an unknown element, a balance of 0 and a balance of 25. Which spell is just out of reach? Compare the ordered spell names before and after each query.
3. Start `createManaPool(maxMana)` with a nonnegative finite maximum. Return an object with three methods sharing a private `currentMana`. For a nonnegative finite cost, `cast(manaCost)` returns the remaining balance or `"not enough mana!"`. Reject a negative or nonfinite cost with `"invalid cost!"`. Failed casts leave the balance unchanged. `rest()` restores the maximum and `getStatus()` reports the current and maximum values together.
4. Start two pools at 100. Spend 30 and 50 from the first, then try 40. Check for `20/100 mana` on the first and `100/100 mana` on the second. Try a negative cost. Check the balance again before resting. After `rest()` the first pool should report `100/100 mana` too. End the file with `present pool.currentMana`.

A filter callback answers one question. For example, `(spell) -> spell.element is element` returns a boolean. If you get an empty list even for a known element, check spelling and make sure the callback returns that comparison. A final `present` would give back `missing` and reject every spell.

Run `npx mamba --strict spellbook.mamba` from `~/projects/mamba-fundamentals`. The last line should be `undefined`, the runtime spelling of `missing`. Keep that line last for the opening check in 3.3.

Stage your work with `git add spellbook.mamba hero-roster.mamba scope-detective.mamba prices.mamba`. Review `git status` and `git diff --staged` for unexpected files or private details. Commit with `git commit -m "Build the roster and start the spellbook"`. You’ll push the finished book next session.

Stretch goals, in order of difficulty: `castSpell(spellbook, spellName, manaPool)` that uses `_.find` to locate a spell by name, checks the pool, and either casts it and returns the damage or explains why not; and a `levelUp` closure that tracks a character's level and reports which spells unlocked as it rises. Leave `map` and `reduce` queries for next session; they are the proving grounds.

## Side quests

Try one query a second way and check the result.

### Compare a spell filter with the standard library

Rewrite one `_.filter` query using the array’s own `filter` method. Compare the complete outputs with `_.isEqual` for an empty list, one match and several matches. Keep the library version for 3.3. Run `npx mamba --strict -p spellbook.mamba` and find what supplies `_` in the compiled code. Check your explanation against [the standard library](/docs/basics/standard-library/).

## Before next session

Three things, in this order.

First, finish part one of the Spell Book if it did not get done in the session: ten spells, the mana pool, and the two `filter` queries, committed in `~/projects/mamba-fundamentals`. It is the artifact for this session, and Session 3.3 opens that exact file and adds to it. Nothing is running between sessions; `node` exits when the file ends.

Second, write three functions in a `.mamba` file: a single-expression function, a multiline function whose last expression is its result, and one returning an object. Call each and inspect the returned value. Then add a final `present` to one and predict what changes. Repair it without deleting the useful logging. This is a more reliable skill than assuming that every function which prints a value also returns that value.

Third, read MDN's [Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures) page, the whole thing. It is one of the best explanations on the web, and you now have the backpack picture to hang it on. When it reaches the loop example, you will recognise it.

In [3.3, The Proving Grounds](/learn/3-3-the-proving-grounds/) you’ll open this same spellbook. You’ll use spread again, investigate what a copy shares and count spells by element. Four more queries finish the book. Before you close it today, predict which spells will survive a 25-mana budget.

> **Say:** "A bare name gives me the function. Parentheses call it. Lookups walk outward. Each call to the pool factory creates its own balance. Filter keeps matches, map gives one result per item and reduce combines them into one value. Check the final expression to see what the caller gets."

Say it once more without reading it. If it comes out in your own words, the Archives are in order.
