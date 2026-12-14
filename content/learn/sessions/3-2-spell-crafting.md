---
title: Spell Crafting
subtitle: Functions, Scope, Closures, and Array Methods
hook: "Write the incantation once, name it, and cast it anywhere; then learn why some spells remember."
read: 45
artifact: "spellbook.mamba: ten spells, a closure-based mana pool, and the first two query functions built on filter"
docs:
  - /docs/basics/functions-and-defaults/
  - /docs/hard-parts/scope-and-closures/
  - /docs/basics/arrays-and-slicing/
  - /docs/basics/standard-library/
say:
  - "a function is a named spell: write it once, cast it anywhere"
  - "lookups walk outward, never inward"
  - "a closure is a function carrying a backpack"
  - "filter fewer, map the same, reduce to one, and never touch the original"
  - "the final expression is returned unless an explicit return exits earlier"
---

## The hook

Picture a wizard who has to recite the whole incantation from the first syllable every single time she wants a fireball.

That is you, right now. Last session you learned to hold values and choose between roads, and the NPC you wrote works. But look at the file. The reputation ladder is written out in full at the one place the receptionist uses it, and nothing else can use it. If you wanted a second NPC you would copy the ladder, and a bug in it would then live in two places. The wizard who recites everything from scratch does not get much done, and neither does the programmer who does.

A **function** is a named spell. You write the incantation once, you give it a name, and from then on you cast it by writing its name followed by its arguments. If it takes no arguments, add `()`. That alone would be worth the session. But we are going further, because functions bring two companions that most beginners meet without being introduced.

The first is **scope**, the set of rules about where a variable lives and dies. The second is the **closure**, a function that remembers the place it was born and carries that place around with it after the place itself is gone. Closures sound exotic. They are not. You will write six of them today without trying.

> *Last session you learned to speak. Today you learn to write the spell down, so you never have to say the whole thing twice.*

And then the combo attacks. MambaScript arrays come with a family of methods that take a function as their argument and apply it to every element: `map`, `filter`, `reduce`. Chained together, they turn a list of orcs into a list of the dangerous ones, then into a list of their power levels, then into a single total, in four readable lines and without a single loop counter. By the end of this session that chain will be the most natural thing in the world, and you will have a mana pool that refuses to be overdrawn, built from a closure.

## The idea

Four ideas again, and this time they stack: each one is built from the one before it.

**A function is a named spell, written with an arrow.** `damage = (attack, defense) -> attack - defense` assigns a function to a name. The names in parentheses are parameters; the values in a call are arguments. A multiline body is indented under the arrow. MambaScript returns its final expression implicitly, so the last useful value is part of the function’s contract. `return` remains available for an early exit.


The ordinary arrow `->` creates a function whose `@` comes from its call. The bound arrow `=>` preserves the surrounding `@`; we will use that when callbacks must remember their object. Both arrows are assigned values, so neither can be called before its assignment executes. Both return the final expression of their body. A body may have several lines, an `if` may choose the final value, and a final bare `return` deliberately hands back `missing`. This rule differs from JavaScript’s block-bodied arrow syntax.

Use `->` unless keeping the surrounding receiver is part of the job. A **callback** is simply a function handed to another function, so that other function can call it. `map`, `filter` and `reduce` accept callbacks. A callback does not automatically need a bound arrow: if it never uses `@`, an ordinary arrow is enough. Default parameters such as `name = "Adventurer"` fill absent arguments. `calculateDamage 25, 10` calls the function with two arguments; the bare name `calculateDamage` refers to the function itself. Empty parentheses are needed for a call with no arguments. Hand the scroll to `map`; do not accidentally cast it before `map` receives it.

**Scope is a set of nested function rings, and lookups walk outward.** A name first assigned inside a function belongs to that function unless it already resolves to an enclosing binding. Module-level names belong to that module. A branch or a loop does not create a new block scope. A parameter gives a function its own local name, so use parameters deliberately when you want independence from an outer value.


When code mentions a name, resolution starts in the current function and walks outward through enclosing functions. It does not search inside a function from outside. The `boss` assigned inside `enterDungeon` remains visible after its `if`, because both lines belong to the same function. The caller cannot read that local `boss` directly. Draw one ring per function and place each parameter and first local assignment in the ring where it lives; do not draw an extra ring merely because an `if` is indented.

**A closure is a function carrying a backpack.** Here is the sentence to memorise: *a function remembers the scope it was created in, even after that scope has finished.* That memory is the closure.


`createCounter` runs, declares `count`, returns an inner function, and finishes. Its ring should be gone. But the inner function mentioned `count`, so when it left, it took `count` with it in a backpack. Every call to `hitCounter()` opens the backpack, adds one, and puts it back. Nothing outside can reach into that backpack; `count` is private to that MambaScript scope. And a second call to `createCounter()` packs a brand-new backpack with its own `count`, which is why `comboCounter` starts at one while `hitCounter`, already on three, carries on to four when the run block calls it once more.

This is not an advanced feature you will use someday. It happens every time an inner function mentions an outer variable, which is to say constantly. Counters, private state, factories that produce configured functions (`createAttack(50)` gives you a `fireball` that always knows its base damage), the mana pool in today's lab. Closures are also the mechanism under event handlers and asynchronous code, so the backpack picture will keep paying you back for the rest of the course.

**Array methods are combo attacks: filter fewer, map the same, reduce to one.** An array is an ordered list, counted from zero. Some of its methods **mutate** it in place (`push`, `pop`, `shift`, `unshift`, `splice`, `sort`); others leave it alone: `slice` and `concat` hand back a new array, `includes` and `indexOf` an answer. Then there is the family that takes a function and applies it per element.


`forEach` runs a function on each element and returns `missing`. Use it for side effects like printing. `map` runs a function on each element and returns a new array of the results, same length, new shape. `filter` runs a test on each element and returns a new array of only the ones that passed, fewer or equal, same shape. `reduce` runs a function that folds each element into an **accumulator** and returns the single final value: a sum, a count, an object of counts, a maximum. Pass the filtered list to `map` and feed the resulting numbers to `reduce`. This is the chain you will trace in `strongTotal`. The callbacks in this example leave the original array alone. Check for writes inside callbacks before relying on that behaviour in other code.

> **Say:** "A function is a named spell: write it once, cast it anywhere. Lookups walk outward, never inward. A closure is a function carrying a backpack. Filter fewer, map the same, reduce to one, and never touch the original."

There is one more toolset that appears in every modern file you will read, the three dots that unpack an object or pack up leftover arguments, and we’ll introduce it briefly near the end. Four ideas is the right load for one session. The dots, the rules for copying an array without changing the original, and the counting pattern built on `reduce` get a page of their own in [Session 3.3](/learn/3-3-the-proving-grounds/), where you also prove, on three small problems with no scaffolding, that today's four ideas are in your hands. One of them does appear once below, in the last Run block, and it is introduced the moment it shows up.

## The demonstration

Five files, in the order you would write them at the desk. Press **Run** on each and read the output against the code. Two of these blocks wrap a line in `attempt` followed by `onFail e`. That is a way of letting the file keep going after an error, so the block can print the error's name, `e.constructor.name`, instead of stopping on the spot. Session 3.12 shows how to handle asynchronous failures; today you only need to read past it.

### 1. One spell, one clear result

Ordinary functions, defaults, call versus reference, and a deliberate empty return. The small receiver example at the end shows when a bound arrow earns its place.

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

The first call follows the assignment of `calculateDamage` and returns fifteen. The `tooEarly` experiment tries the reverse order and catches a TypeError: the name exists, but it does not yet hold a callable function. `Math.max 0, attack - defense` keeps damage from becoming negative. The `banner` example uses `=>` because its returned callback must keep the banner’s `@`; arithmetic and ordinary closures use `->`. The `oops` function ends in a bare `return`, deliberately discarding the earlier addition and returning `missing`. Remove that bare return and the addition becomes the implicit result. Timing and return position are separate questions.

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

The demo uses `typeof` to inspect a local name from outside its function without stopping the file. Inside `enterDungeon`, `boss` is still present after the branch. Outside, `dungeonLevel` is not available. The `slay` function resolves `kills` to its outer binding and changes that binding twice. The parameter named `potion` hides the outer name during the call. Inside the function it reads `"greater"`. Outside it still reads `"minor"`. That distinction will matter when you start extracting helpers from larger files.

### 3. Backpacks

Three closures, the shared-loop-binding trap, and the shape of the lab’s mana pool. A `while` loop runs its body while a condition holds. Each pass updates the counter. The closures do not run during those passes; they are stored and called afterward, which is the timing difference you must predict.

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
  # fancy: do: give this callback its own j binding (https://mambascript.org/docs/fancy/do/)
  do (j) ->
    capturedCallbacks.push -> j
  j += 1
present "shared:", sharedCallbacks.map((f) -> f()), "| captured:", capturedCallbacks.map (f) -> f()
createManaPool = (maxMana :: Number) ->
  currentMana = maxMana
  cast: (cost :: Number) ->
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

The first loop stores callbacks that share one loop binding. When those callbacks finally execute, the loop has already advanced that binding to three. A second loop uses `do (j) ->` to create a fresh parameter binding for each pass. The callbacks returned from those calls retain zero, one and two separately. `do` is an immediate function call with a concise spelling, not a new kind of memory. The mana pool uses the same closure principle behind an object: three methods share one `currentMana`, but `pool.currentMana` is `missing` because the variable was never an object property. The runtime prints that absent value as `undefined`.

### 4. Arrays, mutating and not, and the combo chain

This block deliberately teaches native array methods: which ones mutate, which ones copy, and how callbacks and reducer seeds work. For application queries, prefer the bundled Underscore helpers introduced immediately afterward.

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

Two patterns to take away. Trace the chain in `strongTotal` from start to finish. You’ll see five objects in, three after `filter`, three numbers after `map`, one number after `reduce`. Read it top to bottom like a sentence. And the last `reduce`, `strongest`, is the comparison shape: the accumulator is not a running total but the best candidate so far, and each pass keeps either the candidate or the newcomer. Notice that it is the one `reduce` in this demonstration without a starting value. It works here because `heroes` has five elements, so the first one becomes the starting candidate. On an empty array it would throw, which is costume five below. There is a third `reduce` shape, the one that counts how many of each kind there are, and it waits for Session 3.3 so that you can build it slowly with a prediction in front of you.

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

Not a run block. This is the shape the second exercise asks for, so you can see the whole file before you write it.

```mamba
createHero = (name, level, heroRole, attack, isActive = yes) ->
  name: name
  level: level
  role: heroRole
  attack: attack
  isActive: isActive
roster = [createHero("Aria", 12, "Mage", 35), createHero "Bron", 9, "Warrior", 28, no]
getActiveHeroes = (r) -> _.filter r, (h) -> h.isActive
getHeroNames = (r) -> _.pluck r, 'name'
getTotalAttack = (r) -> _.reduce r, ((sum, h) -> sum + h.attack), 0
findStrongest = (r) -> unless r.length then nothing otherwise _.max r, (h) -> h.attack
```

The factory returns the indented object as its final expression. Its keys sit beneath the arrow, and no object braces or explicit return are needed. The important review question is which value reaches the final expression on every path. Printing a value last can accidentally replace the result you intended, so keep logging before the returned object or use an explicit return.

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

The first functions deliberately end in a bare return so you can observe a discarded calculation. The good functions end in the calculation itself. An explicit return is useful when a guard must leave before the final expression. The same distinction inside `map` produces either a useful array or an array containing missing results. An object literal can be returned directly in MambaScript; it does not require the JavaScript workaround for a block body. Write one small test that inspects the result’s properties and you no longer need to guess which shape the callback returned.

Costumes four and five are relatives. `forEach` returns `missing` by design, so assigning its result is always a mistake; if you want the results, you wanted `map`. `reduce` without a starting value uses the first element as the start, which works until the array is empty and then throws. Always pass the start.

The last block is the opposite mistake, and it belongs here because it is the same family: not knowing what a method hands back. `sort` sorts the array *in place* and returns the same array, so `sortedWrong is levels` is `yes` and your "original" is gone. Copy first, then sort the copy. The copy on that line is made with `[base...]`, and those three dots are **spread**: they unpack every element of `base` into a brand-new array literal, so `sortedRight` is a different array that happens to start with the same values. That is the only job spread does on this page. `base.slice()` would make the same copy with a method you already know. Session 3.3 gives the dots their full treatment, including the one case where this kind of copy is not enough. Compare the original and copied arrays before and after sorting.

Keep this rule beside your editor.

- **Every path reaches the intended value.** Use implicit return for a clear final expression and explicit return for an early exit; do not accidentally return a log call.

> **Note:** A function can display the correct number and return the wrong thing. Test the value received by its caller; the screen is only one side effect.

## Your turn

Two short builds before the quest, and the first one is a reading exercise.

**1. Scope detective (10 minutes).** Predict five situations before running them in a MambaScript file. (a) A name first assigned in an `if`, read after that branch. (b) A name first assigned inside a function, read by its caller. (c) An inner function incrementing an outer value twice. (d) An arrow called before its assignment. (e) A loop storing callbacks that read its counter after the loop ends. Then repair (e) with `do`. Four of five predictions correct is the bar; write a sentence explaining every correction. The point is to identify scope and timing separately, not to memorize output.

**2. The Hero Roster Manager (25 minutes).** In `hero-roster.mamba`, build an array of at least eight hero objects with `name`, `level`, `role`, `attack` and `isActive`. Write `getActiveHeroes` with `_.filter`, `getHeroNames` with `_.pluck`, `getTotalAttack` with `_.reduce`, `findStrongest` with an empty-list guard and `_.max`, and a factory `createHero name, level, heroRole, attack` that defaults `isActive` to `yes`. Use the factory to add two heroes, call every function, and log the results with labels. Demo 5 is the shape; fill it in and make it real. Success looks like: every function returns the right value, `findStrongest` names the hero with the highest attack, and `roster` is the same length after all your queries as before them, because none of them mutated it.

> **Tip:** After every array method, log the original array once. If it changed, you used a mutating method where you wanted a copying one.

## The quest

> *You descend into the Arcane Library, a vast underground chamber lined floor to ceiling with glowing tomes. Each spell is catalogued by element, mana cost and destructive potential. The Head Librarian hands you a quill. "Organise this mess, apprentice. And while you are at it, build me a mana pool tracker. I am tired of running out mid-battle."*

**The Spell Book, part one.** Create `spellbook.mamba` in `~/projects/mamba-fundamentals` and bring order to the Archives. The book is finished over two sessions. Today it gets its spells, its mana pool, and its first two queries; Session 3.3 adds the other four and pushes the finished file.

1. An array of at least ten spell objects with `name`, `element` (fire, ice, lightning, earth, dark, light), `manaCost`, `damage` and `level` (the level required to cast it). Give every spell all five properties, spelled exactly the same way each time; the queries next session depend on it.
2. The first two query functions, each one line if you can manage it: `getSpellsByElement(spells, element)` returns the spells of that element, and `getAffordableSpells(spells, currentMana)` returns the spells whose `manaCost` is at or below `currentMana`. Both use `filter`. Both should return a new array and preserve the original. Compare the sequence of spell names before and after each query. A length check alone can miss a change in order.
3. A closure, `createManaPool(maxMana)`, that returns an object with `cast(manaCost)` (spends mana and returns what is left, or `"not enough mana!"`), `rest()` (restores to max) and `getStatus()` (current and max as a string). `currentMana` must be a variable in the closure, never a property on the object.
4. Test the pool: cast three spells, check status, rest, check status again. Then prove the privacy: log `pool.currentMana` and show the runtime prints `undefined`, the output spelling of MambaScript’s `missing`.

Hints that save an hour: write the spells first and log them, so every function has real data to run on; a `filter` callback is a question with a yes-or-no answer, so `(s) -> s.element is element` is the whole body; and if a query ever returns `[undefined, undefined, ...]`, you are wearing costume three.

Run it with `mamba --strict spellbook.mamba` from inside `~/projects/mamba-fundamentals`. The last lines should be the pool's casts, its status, its status again after `rest()`, and `undefined` for `pool.currentMana` (written `missing` in MambaScript source). Commit it (`git add spellbook.mamba` and `git commit -m "spellbook: spells, mana pool, two queries"`) but do not worry about the push yet; the file is pushed when it is finished next session.

Stretch goals, in order of difficulty: `castSpell(spellbook, spellName, manaPool)` that uses `_.find` to locate a spell by name, checks the pool, and either casts it and returns the damage or explains why not; and a `levelUp` closure that tracks a character's level and reports which spells unlocked as it rises. Leave `map` and `reduce` queries for next session; they are the proving grounds.

## Side quests

The linked MambaScript reference pages go deeper than one session can. Read them in this order; each one is a short reference sheet with code that runs in the page.

### Compare a spell filter with the standard library

MambaScript supplies `_` helpers automatically when you use that name. Reimplement one spellbook filter with `_.filter`, passing the list before the predicate. Compare the complete output with your array-method version for an empty list, one match and several matches. Keep the version whose data flow you can explain, and inspect the compiled output to see the library dependency rather than assuming `_` is a browser global. Read [compare a spell filter with the standard library](/docs/basics/standard-library/) and save the result with this session’s artifact.

## Before next session

Three things, in this order.

First, finish part one of the Spell Book if it did not get done in the session: ten spells, the mana pool, and the two `filter` queries, committed in `~/projects/mamba-fundamentals`. It is the artifact for this session, and Session 3.3 opens that exact file and adds to it. Nothing is running between sessions; `node` exits when the file ends.

Second, write three functions in a `.mamba` file: a single-expression function, a multiline function whose last expression is its result, and one returning an object. Call each and inspect the returned value. Then add a final `present` to one and predict what changes. Repair it without deleting the useful logging. This is a more reliable skill than assuming that every function which prints a value also returns that value.

Third, read MDN's [Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures) page, the whole thing. It is one of the best explanations on the web, and you now have the backpack picture to hang it on. When it reaches the loop example, you will recognise it.

Session 3.3 is called [The Proving Grounds](/learn/3-3-the-proving-grounds/), and it is a different kind of session: fewer new ideas, more of your own hands. It teaches the three dots this page skipped, the honest rules for copying, and the counting `reduce`, each with a prediction you write before you press Run. Then it hands you three small problems on your own spellbook with no scaffolding, and a slower route back here if they do not go well. The four remaining queries finish the book with `_.pluck`, `_.reduce`, `_.max` and `_.countBy`. Objects, the `blueprint` keyword and the word `@` wait for Session 3.4, and `createManaPool` is already the shape they will explain.

> **Say:** "A function is a named spell: write it once, cast it anywhere. Arguments after a name call it; empty parentheses call it with no arguments. A bare name is the function value. Lookups walk outward through the rings, never inward. A closure is a function carrying a backpack, and each call to the factory packs a new one. Filter fewer, map the same, reduce to one, and never touch the original. The final expression is the result; a bare return gives missing."

Say it once more without reading it. If it comes out in your own words, the Archives are in order.
