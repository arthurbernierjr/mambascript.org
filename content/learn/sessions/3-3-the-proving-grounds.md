---
title: The Proving Grounds
subtitle: Destructuring, copying, counting, and three problems without a net
hook: "You can follow an example. Today you find out whether you can work without one: three dots, honest copies, the counting reduce, and three small problems on your own spellbook with no scaffolding and a worked answer only after you have tried."
read: 45
artifact: "spellbook.mamba finished with all six queries and pushed to mamba-fundamentals, plus PROVING.md with your three worked answers"
docs:
  - /docs/basics/destructuring/
  - /docs/basics/rest-and-spread/
  - /docs/fancy/comprehensions/
  - /docs/fancy/computed-keys/
say:
  - "Braces on the left unpack; three dots on the right spread; three dots in a parameter list gather."
  - "A copy made with spread or slice is one level deep. Share a nested object and you share its changes."
  - "The counter is reduce with an empty object and one line: counts[key] = (counts[key] or 0) + 1."
---

## The hook

Last session you wrote `spellbook.mamba`: ten spells, a mana pool that refuses to be overdrawn, and two `filter` queries. Every one of those was written with an example open beside you. That is how a skill starts. It is not how you find out whether the skill is yours. The difference between following a Run block and writing a query from a one-sentence description is the gap most people fall into between Unit 3 and everything after it, and today's session exists to close it on purpose, before the Monster Manual asks you to build a blueprint with nothing to copy.

Today has two halves. The first half adds four small tools with a prediction in front of every Run: destructuring, which pulls values out of an object by name; spread and rest, which copy and gather with the same three dots; the copy rules, which say when those dots copy enough and when they do not; and the frequency counter, the `reduce` that counts how many of each kind there are. The second half is the proving grounds: three tiny problems on your own spellbook, set with no scaffolding, with a clear line that says stop and try, and the worked answers only after that line. If they go well, you finish the book's four remaining queries and push it. If they do not, there is a slower route, named in full, that takes you back to the exact section of 3.2 to reread and the exact miniature to redo, and then back here.

> *Every guild has a yard behind the hall where the new recruit swings alone. Nobody corrects the first ten swings. They watch the eleventh.*

## The idea

Four ideas, and each one is smaller than anything in 3.2. That is deliberate. The load today is not in the ideas. It is in the fact that you will write a prediction before every Run and check it after, and then write three answers with no example in sight.

### Unpack: destructuring pulls values out by name

An object is a bag of named values. Reading them one at a time, `hero.name`, `hero.level`, works and is tedious, and when a function needs four properties from one object the first four lines of the function are all the same shape. **Destructuring** does the reading in one line. `{ name, level } = hero` creates two variables, `name` and `level`, and fills each one from the property with the same name. The braces on the left of `=` are not an object literal. They are a pattern that says which names to pull out.

The pattern has three extras you will meet in real code. A rename, `{role: heroRole}`, pulls the `role` property into a variable called `heroRole`. The property and the local binding do not have to share a name. A default, `{guild: guild = 'Unaffiliated'}`, fills in a value when the property is missing. The pattern can sit directly in a parameter list, `({name, level}) -> "#{name} (Lv.#{level})"`, so the function names what it needs on its first line. Its final expression supplies its result without an explicit `return`.

Arrays destructure by position instead of by name: `[first, second] = loot`. Use meaningful unused names when demonstrating the positions: `[unusedFirst, unusedSecond, third] = loot`. If only the third item matters, write `third = loot[2]`. Never bind `_`: it is the standard-library namespace, including inside callback parameters and destructuring. It is an authoring rule, not a claim that the parser reserves the name. Empty comma slots are not valid MambaScript syntax. Braces match an object by key, brackets match a sequence by position, and the pattern should show every position you mean to consume. Defaults provide a fallback for absent values; they do not validate unrelated wrong kinds.

### Pack and unpack: spread and rest are the same dots

**Spread** puts three dots after a value inside a literal or call: `[oldParty..., "Cass"]` or `{baseStats..., mp: 80}`. It reads the elements or properties into a new container. Later properties win, so the explicit `mp: 80` replaces the copied mana value. The original remains unchanged at the top level. Read the dots as “unpack this value here,” and remember that MambaScript writes them after the name, unlike JavaScript.

**Rest** puts the dots after a binding in a parameter list or destructuring pattern: `(leader, members...) -> members.length` gathers the remaining arguments, and `[mvp, benchwarmers...] = party` gathers the remaining elements. Context decides whether the dots gather or unpack. A rest parameter receives an array even when there is only one remaining argument; when there are no remaining arguments, it receives an empty array. Ask whether the name receives the remaining values or supplies values to unpack.

Here is the first miniature. It is new: 3.2 used the three dots exactly once, to copy an array before sorting it, and this block is their full introduction. Before you press Run, write down three predictions on paper: what the first `present` prints, what `benchwarmers` holds, and whether `oldParty` has two or three elements after `newParty` is built. Then run it and check each one.

```mamba run=unpack
hero =
  name: 'Aria'
  level: 12
  role: 'Mage'
{name, level} = hero
{role: heroRole} = hero
{guild: guild = 'Unaffiliated'} = hero
present name, level, heroRole, guild

loot = ['sword', 'shield', 'potion']
[firstItem, secondItem] = loot
[unusedFirst, unusedSecond, thirdItem] = loot
present firstItem, secondItem, thirdItem

describe = ({name, level}) -> "#{name} (Lv.#{level})"
present describe hero

baseStats =
  hp: 100
  mp: 50
buffedStats = {baseStats..., mp: 80}
oldParty = ['Aria', 'Bron']
newParty = [oldParty..., 'Cass']
present baseStats, buffedStats
present oldParty, newParty

partyUp = (leader, members...) ->
  "#{leader} leads a party of #{members.length}"
present partyUp 'Aria', 'Bron', 'Cass', 'Dev'
[mvp, benchwarmers...] = ['Aria', 'Bron', 'Cass']
present mvp, benchwarmers
present 'ok: unpack'
```

Indentation defines the `hero` and `baseStats` objects. Braces remain where they carry meaning: a destructuring pattern or an inline spread object. The short records inside arrays below use braces to separate their fields clearly; they are objects, never function bodies. Calls with arguments use spaces, while a call with no arguments keeps `()`, as in `party.slice()`.

Check your three predictions. The first line is `Aria 12 Mage Unaffiliated`, and the last word is the default stepping in because `hero` has no `guild`. `benchwarmers` is `[ 'Bron', 'Cass' ]`, an array, even though you wrote it as a bare name with dots after it. And `oldParty` still has two elements, because spread read from it and wrote into a new literal. If any of the three surprised you, change one value in the block, predict again, and run again. The prediction is the exercise. The output is only the answer key.

### Copy: one level deep, and the alias that is not a copy

This is the idea that costs people the most time this week, and it is small enough to fit on a card. `squad = party` does not copy anything. Both names now point at the same array. Push through `squad` and `party` grows, because there is only one array and two names for it. That second name is an **alias**. Every method that mutates, `push`, `pop`, `splice`, `sort`, changes the one array that both names share.

A real copy is made with `slice()`, with `[party...]`, or with `Array.from party`. Each of those builds a new array and fills it with the same elements. Push into the copy and the original is unchanged. Sort the copy and the original keeps its order. That is what 3.2's last Run block meant by "copy first, then sort the copy."

The copy is one level deep. If the elements are objects, the new array holds the same objects, not copies of them. `copy = {original...}` has the same limit for objects: the top-level properties are copied, and a nested object such as `original.gear` is shared between the two. Change `copy.gear.weapon` and `original.gear.weapon` changes too. That is what **shallow** means. For these plain nested records, `_.cloneDeep original` copies their nested data. Do not infer that it safely duplicates every browser element or special host object. You will not need it often. You need to know it exists so that the day a nested object changes behind your back, you reach for it instead of staring at the screen.

Second miniature. Before you run it, write down two predictions: the length of `party` after the `push` through `squad`, and what `original.gear.weapon` is on the output line that starts with `Aria |`.

```mamba run=copy
party = ['Aria', 'Bron', 'Cass']
squad = party
squad.push 'Dev'
present 'party after push through squad:', party.length, squad is party
bySlice = party.slice()
bySpread = [party...]
byFrom = Array.from party
bySlice.push 'Eve'
bySpread.pop()
byFrom.sort()
present 'party still:', party
present bySlice.length, bySpread.length, byFrom

spells = [{name: 'Ember', manaCost: 10}]
spellsCopy = [spells...]
spellsCopy[0].manaCost = 99
present 'the spell inside the original now costs', spells[0].manaCost

original =
  name: 'Aria'
  gear:
    weapon: 'staff'
copy = {original...}
copy.name = 'Bron'
copy.gear.weapon = 'axe'
present original.name, '| but original.gear.weapon is now', original.gear.weapon

deep = _.cloneDeep original
deep.gear.weapon = 'bow'
present 'after _.cloneDeep, original keeps', original.gear.weapon
present 'ok: copy'
```

`party` has four elements after the push, because `squad` was never a second array. `original.gear.weapon` is `axe`, because spread copied the top level and `gear` was shared. The `_.cloneDeep` line is the fix for that case and only that case. Our queries only read the spell properties, so they do not need a deep copy. `filter` and `map` produce new arrays, but their callbacks can still mutate shared objects; `reduce` follows whatever mutation its callback performs. Read the callback before assuming a query leaves its input untouched. The trouble starts when a method that mutates meets a name that was an alias all along, and that is the first diagnosis below.

### Count: the frequency counter

We will implement a frequency counter to understand its accumulator, then compare it with `_.countBy`, the helper to use for ordinary grouping counts. The third `reduce` shape, after the running total and the best-so-far comparison from 3.2, is the one you will write most for the rest of your life. It answers the question "how many of each?" The accumulator is an object that starts empty. Each pass reads one key from the element, looks up the current count for that key, adds one, and stores it back. The lookup is the only line with any subtlety: the first time a key appears, `counts[key]` is `missing`, which is falsy, so `or 0` steps in and the count starts at zero before the one is added.

Build it by hand first. Third miniature, and the prediction this time is the value of `counts` after the three manual lines, written as an object literal on paper.

```mamba run=frequency
counts = {}
counts['fire'] = (counts['fire'] or 0) + 1
counts['ice'] = (counts['ice'] or 0) + 1
counts['fire'] = (counts['fire'] or 0) + 1
present 'by hand:', counts

countKey = (counts, key) ->
  counts[key] = (counts[key] or 0) + 1
  counts

elements = ['fire', 'ice', 'fire', 'earth', 'fire']
tally = elements.reduce countKey, {}
present 'reduce:', tally

roster = [
  {name: 'Aria', role: 'Mage'}
  {name: 'Bron', role: 'Warrior'}
  {name: 'Cass', role: 'Mage'}
]
countRole = (counts, hero) -> countKey counts, hero.role
byRole = roster.reduce countRole, {}
present 'by role:', byRole

characters = 'mississippi'.split ''
letters = characters.reduce countKey, {}
present 'letters:', letters
libraryTally = _.countBy elements, _.identity
panic 'count helper disagrees' unless _.isEqual libraryTally, tally
panic 'empty tally changed' unless _.isEqual (_.countBy [], _.identity), {}
present 'library:', libraryTally
present 'ok: frequency'
```

The by-hand object is `{ fire: 2, ice: 1 }`, and the `reduce` version is the same three lines wrapped in a callback and run once per element. The final `counts` expression matters: MambaScript implicitly returns it. If the callback ends at `counts[key] = ...` instead, it returns the assigned number rather than the accumulator object. The next pass then receives the wrong kind of value. An explicit `return counts` also works, but is unnecessary at the end of this function. That is 3.2's costume three wearing a different hat. The letters example is there to show that the counter does not care what it counts. Our element names are controlled domain values. Both this manual counter and the shipped `_.countBy` use ordinary objects; inherited names such as `constructor` are not safe arbitrary user-selected bucket keys. Validate the allowed element vocabulary at the input boundary. For ordinary counts within that vocabulary, use `_.countBy elements, _.identity` or `_.countBy roster, 'role'`; keep the manual reducer as an explanation of the algorithm.

What you should be able to draw on a napkin: braces on the left unpack by name, brackets by position. Three dots in a literal spread a copy; three dots in a pattern gather the rest. A copy is one level deep, an alias is no copy at all, and `_.cloneDeep` separates the nested plain records in this example. A counter is `reduce` with `{}` as the start and one line per pass.


## The demonstration

One file, `spellbook.mamba` in `~/projects/mamba-fundamentals`, continuing exactly where Session 3.2 left it. Open it in VS Code with `code ~/projects/mamba-fundamentals` and run it once with `mamba --strict spellbook.mamba` to see that the pool and the two `filter` queries still print what they printed when you committed them. Nothing is running between sessions, so nothing needs stopping. This section finishes the four remaining queries with a worked example, then sets the three proving problems.

The page cannot read your file, so every Run block below works on a proving set of six spells with the same five properties as yours. The numbers are chosen so that every answer can be checked by hand on paper. When you move a function into your own file, your output will differ, because your ten spells differ. The shape of each function does not.

### The four remaining queries, worked

Your book already has `getSpellsByElement` and `getAffordableSpells`. The next four queries are `getSpellNames` with `_.pluck`, `getTotalManaCost` with `_.reduce` and a running total, `getMostExpensiveSpell` with `_.max`, and `getElementBreakdown` with `_.countBy`. Before you press Run, predict the total mana cost of the proving set by adding the six costs on paper, and predict which spell is the most expensive.

```mamba run=queries
struct Spell
  name :: String
  element :: String
  manaCost :: Number
  damage :: Number
  level :: Number

spells :: Spell[] = [
  {name: 'Ember', element: 'fire', manaCost: 10, damage: 25, level: 1}
  {name: 'Frost Bite', element: 'ice', manaCost: 15, damage: 30, level: 2}
  {name: 'Spark', element: 'lightning', manaCost: 8, damage: 18, level: 1}
  {name: 'Inferno', element: 'fire', manaCost: 40, damage: 80, level: 6}
  {name: 'Stone Skin', element: 'earth', manaCost: 20, damage: 0, level: 3}
  {name: 'Flame Wall', element: 'fire', manaCost: 25, damage: 45, level: 4}
]

getSpellsByElement = (list :: Spell[], element :: String) :: Spell[] ->
  _.filter list, (spell) -> spell.element is element
getAffordableSpells = (list :: Spell[], currentMana :: Number) :: Spell[] ->
  _.filter list, (spell) -> spell.manaCost <= currentMana
getSpellNames = (list :: Spell[]) :: String[] -> _.pluck list, 'name'
present 'names:', getSpellNames spells

getTotalManaCost = (list :: Spell[]) :: Number ->
  addCost = (sum :: Number, spell :: Spell) :: Number -> sum + spell.manaCost
  _.reduce list, addCost, 0
present 'total mana:', getTotalManaCost spells

getMostExpensiveSpell = (list :: Spell[]) :: Spell? ->
  unless list.length then nothing otherwise _.max list, (spell) -> spell.manaCost
mostExpensive = getMostExpensiveSpell spells
present 'most expensive:', mostExpensive.name
present 'most expensive of none:', getMostExpensiveSpell []

getElementBreakdown = (list :: Spell[]) ->
  _.countBy list, 'element'
present 'breakdown:', getElementBreakdown spells
fireSpells = getSpellsByElement spells, 'fire'
affordableSpells = getAffordableSpells spells, 25
present 'fire names:', getSpellNames fireSpells
present 'affordable at 25:', getSpellNames affordableSpells
present 'spells still has', spells.length, 'entries'
panic 'empty names' unless getSpellNames([]).length is 0
panic 'empty total' unless getTotalManaCost([]) is 0
panic 'empty maximum' unless getMostExpensiveSpell([]) is nothing
panic 'unknown element' unless getSpellsByElement(spells, 'water').length is 0
zeroCost = [{name: 'Gift', manaCost: 0, element: 'light', damage: 0, level: 0}]
panic 'zero cost rejected' unless getAffordableSpells(zeroCost, 0).length is 1
ties :: Spell[] = [{name: 'First', manaCost: 5, element: 'fire', damage: 1, level: 1}, {name: 'Last', manaCost: 5, element: 'ice', damage: 1, level: 1}]
panic 'maximum tie policy changed' unless getMostExpensiveSpell(ties).name is 'Last'
present 'ok: queries'
```

The total is `118`, and if your paper says something else, add again; the arithmetic is the trace. The most expensive spell is Inferno at 40. The breakdown is `{ fire: 3, ice: 1, lightning: 1, earth: 1 }`, and the keys appear in the order the elements were first seen, which is why `fire` is first. The labeled query results demonstrate the point of the whole unit: you can pass one query’s result to another. A selected spell still refers to an original record, and the original array still has six entries at the end.

Notice the one guard. `getMostExpensiveSpell` selects `nothing` for an empty list before calling `_.max`, making our query’s absence policy explicit. With a criterion callback, this runtime’s `_.max` returns `missing` for an empty list and picks the last item when maxima tie; our assertions cover that tie policy. `getTotalManaCost` does not need the guard, because it has a starting value, `0`, and `0` is the right answer for the cost of no spells. Each of the four queries is one of the shapes from 3.2 and from the idea section above. Put all four into your `spellbook.mamba` now, under the two you already have, and call each one on your own spells with a label. Then come back for the proving grounds.

### The proving grounds

Three problems. They are set on the proving set of six spells above, so that the answers can be checked exactly, and then you repeat each one on your own ten spells. Do them in order, on paper for the first and in your file for the other two, with the Run blocks above scrolled out of view. Write your answers before you read past the line that says stop.

**Problem one, a trace.** On paper, trace `getElementBreakdown getAffordableSpells spells, 25` on the proving set. Write one row per pass of the inner `filter`, saying which spells survive. Then trace the increments performed by `_.countBy`, showing the count record after each spell. Use the manual reducer from the frequency miniature as a model of those increments. Finish by writing the exact object the call returns.

**Problem two, a new query from one sentence.** Write `getAverageDamage spells, element`: it returns the average `damage` of the spells of that element, and `0` when there are none. Write down what it returns for `'fire'` and for `'dark'` on the proving set before you run it.

**Problem three, a changed rule.** A spell is castable only when the caster can afford it and is at least the spell's `level`. Change `getAffordableSpells` so that it takes a third argument, `casterLevel`, and keeps only the spells that pass both tests. A call with two arguments must still work exactly as before. Write down the names it returns for mana `25` and caster level `2`.

**Stop here and try. Do not read on until your three answers are written down.**

Here are the worked answers, after the line, in the same order.

Problem one. `getAffordableSpells spells, 25` keeps a spell when `manaCost <= 25`. Ember 10, yes. Frost Bite 15, yes. Spark 8, yes. Inferno 40, no. Stone Skin 20, yes. Flame Wall 25, yes, because the test is at-or-below. Five spells survive, in their original order. Then the counter: start with `{}`. After Ember, `{ fire: 1 }`. After Frost Bite, `{ fire: 1, ice: 1 }`. After Spark, `{ fire: 1, ice: 1, lightning: 1 }`. After Stone Skin, `{ fire: 1, ice: 1, lightning: 1, earth: 1 }`. After Flame Wall, `{ fire: 2, ice: 1, lightning: 1, earth: 1 }`. That last object is the answer. If your paper has `fire: 3`, you let Inferno through; check the comparison. Check the counts by key. These element names normally appear in insertion order, but a console may display them differently.

Problem two. Filter to the element, map to the damage, reduce to a sum, divide by the count, and guard the empty case before the division, because `0 / 0` is `NaN`, not `0`.

```mamba
struct Spell
  name :: String
  element :: String
  manaCost :: Number
  damage :: Number
  level :: Number

getAverageDamage = (list :: Spell[], element :: String) :: Number ->
  chosen = _.filter list, (spell) -> spell.element is element
  if chosen.length
    damage :: Number[] = _.pluck chosen, 'damage'
    addDamage = (sum :: Number, amount :: Number) :: Number -> sum + amount
    total :: Number = _.reduce damage, addDamage, 0
    total / chosen.length
  otherwise
    0
```

For `'fire'` the chosen spells are Ember 25, Inferno 80 and Flame Wall 45, the total is 150, and the average is `50`. For `'dark'` nothing is chosen and the guard returns `0`. A version without the guard returns `NaN` for `'dark'`, and `NaN` is the second diagnosis below arriving early.

Problem three. The changed rule is one more condition in the same callback, and the default parameter from 3.2 is what keeps the two-argument call working: `Infinity` is higher than every level, so with no third argument the level test always passes.

```mamba
struct Spell
  name :: String
  element :: String
  manaCost :: Number
  damage :: Number
  level :: Number

getAffordableSpells = (list :: Spell[], currentMana :: Number, casterLevel :: Number = Infinity) :: Spell[] ->
  _.filter list, (spell) ->
    spell.manaCost <= currentMana and spell.level <= casterLevel
```

For mana 25 and level 2: Ember 10 and level 1, yes. Frost Bite 15 and level 2, yes. Spark 8 and level 1, yes. Inferno fails on mana. Stone Skin 20 but level 3, no. Flame Wall 25 but level 4, no. The answer is `[ 'Ember', 'Frost Bite', 'Spark' ]`, three names where problem one had five. The two that dropped out are the ones the level rule caught.

Here are all three answers together as a block you can run. It is a small model, not a proof: it checks the three functions against the proving set in the page's worker. It cannot see your file. The lines it prints are what `mamba --strict spellbook.mamba` should print for the same six spells, and your own ten spells are the real test.

```mamba run=proving
struct Spell
  name :: String
  element :: String
  manaCost :: Number
  damage :: Number
  level :: Number

check = (condition :: Boolean, message :: String) :: () ->
  panic "FAIL: #{message}" unless condition
  present 'PASS:', message

spells :: Spell[] = [
  {name: 'Ember', element: 'fire', manaCost: 10, damage: 25, level: 1}
  {name: 'Frost Bite', element: 'ice', manaCost: 15, damage: 30, level: 2}
  {name: 'Spark', element: 'lightning', manaCost: 8, damage: 18, level: 1}
  {name: 'Inferno', element: 'fire', manaCost: 40, damage: 80, level: 6}
  {name: 'Stone Skin', element: 'earth', manaCost: 20, damage: 0, level: 3}
  {name: 'Flame Wall', element: 'fire', manaCost: 25, damage: 45, level: 4}
]

getSpellNames = (list :: Spell[]) :: String[] -> _.pluck list, 'name'
getAffordableSpells = (list :: Spell[], currentMana :: Number, casterLevel :: Number = Infinity) :: Spell[] ->
  _.filter list, (spell) ->
    spell.manaCost <= currentMana and spell.level <= casterLevel

getElementBreakdown = (list :: Spell[]) ->
  _.countBy list, 'element'

getAverageDamage = (list :: Spell[], element :: String) :: Number ->
  chosen = _.filter list, (spell) -> spell.element is element
  if chosen.length
    damage :: Number[] = _.pluck chosen, 'damage'
    addDamage = (sum :: Number, amount :: Number) :: Number -> sum + amount
    total :: Number = _.reduce damage, addDamage, 0
    total / chosen.length
  otherwise
    0

affordable = getAffordableSpells spells, 25
traced = getElementBreakdown affordable
present 'problem one:', traced
check traced.fire is 2 and traced.ice is 1 and traced.lightning is 1 and traced.earth is 1, 'the trace ends at fire 2, ice 1, lightning 1, earth 1'
check Object.keys(traced).length is 4, 'the trace contains exactly four elements'

fireAverage = getAverageDamage spells, 'fire'
darkAverage = getAverageDamage spells, 'dark'
present 'problem two:', fireAverage, darkAverage
check fireAverage is 50, 'fire averages 50'
check darkAverage is 0, 'an element with no spells averages 0, not NaN'

castableSpells = getAffordableSpells spells, 25, 2
castable = getSpellNames castableSpells
present 'problem three:', castable
check castable.join(',') is 'Ember,Frost Bite,Spark', 'mana 25 and level 2 keeps three spells'
check affordable.length is 5, 'the two-argument call still keeps five'
check spells.length is 6, 'the original length is unchanged'
present 'ok: proving'
```

### The slower route

If one of the three did not come out, that is information, not a verdict. Here is the route, and it is short. For problem one, reread the "Array methods are combo attacks" paragraph in [Session 3.2](/learn/3-2-spell-crafting/) and run its `arrays` block again with your finger on the `filter` line, then redo the `frequency` miniature above and write the by-hand object on paper before you press Run. For problem two, reread the paragraph under 3.2's `arrays` block about the chain, the one that reads "five objects in, three after filter", then write the chain for average damage one method per line with a `present` after each line so you can see the shape change. For problem three, reread "One spell, one clear result" in 3.2, especially the default-parameter sentence, and run its `three-ways` block once more; then redo the `unpack` miniature here, because a default in a pattern and a default in a parameter list are the same idea.

Then come back and do the three problems again, on your own ten spells this time, with the answers above scrolled out of view. The second attempt is the one that counts. Only when the three come out on your own spells should you move on to Your turn. The Monster Manual in [Session 3.4](/learn/3-4-objects-and-orcs/) assumes these three moves, and it is kinder to spend twenty minutes here than two hours there.

## Where it breaks


The first two mistakes change values quietly. The third throws a TypeError, which the example catches so you can inspect it. Run them together, then read the three diagnoses.

```mamba run=breaks
spells = [
  {name: 'Inferno', manaCost: 40}
  {name: 'Ember', manaCost: 10}
  {name: 'Spark', manaCost: 8}
]
cheapestFirst = spells
cheapestFirst.sort (a, b) -> a.manaCost - b.manaCost
present 'spells[0] is now', spells[0].name, '| same array:', cheapestFirst is spells
fixedOrder = [spells...].sort (a, b) -> b.manaCost - a.manaCost
present 'copy sorted the other way:', fixedOrder[0].name, '| original still starts with', spells[0].name

spell =
  name: 'Ember'
  manaCost: 10
{mana} = spell
present 'mana is', mana, '| 100 - mana is', 100 - mana
{manaCost: manaCost = 0} = spell
present 'manaCost is', manaCost, '| 100 - manaCost is', 100 - manaCost
{cooldown: cooldown = 0} = spell
present 'cooldown defaults to', cooldown

chooseExpensive = (best, spell) ->
  if spell.manaCost > best.manaCost then spell otherwise best
addCost = (sum, spell) -> sum + spell.manaCost
attempt
  [].reduce chooseExpensive
onFail error
  present 'reduce on [] with no start:', error.constructor.name
present 'with a start, the empty sum is', [].reduce addCost, 0

safest = (list) ->
  if list.length then list.reduce chooseExpensive otherwise nothing
present 'guarded best of none:', safest []
present 'ok: breaks'
```

### Mutating a shared array through an alias

The symptom is an array that changes when you did not touch it. You sorted `cheapestFirst` and `spells` came out sorted too, or you pushed into a party list inside a function and the caller's list grew. The cause is that `cheapestFirst = spells` made a second name, not a second array, and `sort` mutates the one array both names share. Assignment does not make a copy or promise immutability. The two names still refer to one mutable array.

The fix is to copy before you mutate: `[spells...].sort comparator`, or `spells.slice().sort(...)`. Then the sort lands on the copy and the original keeps its order. If the elements are objects and you change a property on one of them, the copy does not help, because both arrays hold the same objects. Then you either build a new object with spread, `{s..., manaCost: 5}`, inside a `map`, or you reach for `_.cloneDeep` when the nesting is deep. The habit that catches this early is the one 3.2 gave you: after every array method, log the original once.

### Destructuring a missing key as undefined

The symptom is `NaN` three lines after a destructuring, or `undefined` printed where a name or a number should be, with no error anywhere. The cause is that a pattern asking for a property the object does not have does not throw. It assigns `missing`. `{ mana } = spell` is legal when the property is called `manaCost`, and `mana` is simply `missing`. Then `100 - mana` is `NaN`, and `NaN` goes on being `NaN` through every calculation after it, so the number you finally see is three steps away from the typo.

The fix is to read the object's real keys. `present Object.keys spell` prints them, and `Object.keys` is a method you will use again in 3.4. Match the name in the pattern to the name in the object exactly, including case. When a property is genuinely optional, give the pattern a default, `{cooldown: cooldown = 0}`, so the absence becomes a value you chose instead of `missing`. A default is for a key that may be missing on purpose. It is not a way to paper over a typo, because then `manaCost` would be silently `0` for every spell and the total would be wrong without ever looking wrong.

### reduce without an initial value on an empty array

The symptom is `TypeError: Reduce of empty array with no initial value`, usually from a query that worked fine all session and then met a list that happened to be empty: the affordable spells when the pool is drained, the spells of an element you do not have. The cause is that `reduce` with one argument uses the first element as the starting accumulator, and an empty array has no first element to use. You met this as costume five in 3.2. Here it is in the wild, inside a function that worked on every test you tried.

There are two fixes and they are for two different shapes. For a running total, pass the starting value: `_.reduce list, addCost, 0` returns `0` on an empty list, which is the honest cost of no spells. For a best-so-far comparison, there is no sensible starting value, because the best of nothing is not a spell, so guard before the call: `return nothing unless list.length` (an early exit), or use an `if`/`otherwise` expression as the examples do. Decide what the empty answer is, write it down in the function, and test the function on `[]` once before you call it done. Every query in your book should survive an empty array without throwing.

## Your turn

Finish the book. Every step runs from inside `~/projects/mamba-fundamentals`, and the file is the `spellbook.mamba` you committed in 3.2.

1. Open the folder and prove the starting state: `code ~/projects/mamba-fundamentals`, then `mamba --strict spellbook.mamba`. The last line is `undefined` (the printed form of `missing`), from the `pool.currentMana` check at the end of part one. If the file is not there, go back to 3.2's quest and build part one first; this session adds to it and does not replace it.
2. Add `getSpellNames` under the two `filter` queries and log it: `present 'names:', getSpellNames spells`. Run `mamba --strict spellbook.mamba` and read a line that starts with `names: [` and lists your ten names in the order you wrote them.
3. Add `getTotalManaCost` with `0` as the starting value and log it. Before you run, add your ten costs on paper. The line `total mana: ` followed by your number should match the paper. If it does not, one spell has a `manaCost` spelled differently or stored as a string.
4. Add `getMostExpensiveSpell` with the empty guard, and log both `getMostExpensiveSpell(spells).name` and `getMostExpensiveSpell([])`. The empty call prints `null`, the runtime representation of `nothing`, rather than throwing an error.
5. Add `getElementBreakdown` and log it. The line should show one key per element, with the counts adding up to `spells.length`. An unexpected key can point to a misspelled `element` value.
6. Add `getAverageDamage` and the three-argument `getAffordableSpells` from the proving grounds, and log each one on your own spells, including a call for an element you did not use. The average for that element is `0`, not `NaN`.
7. Log `spells.length` as the last line before the pool tests. It should match the starting length. Compare the original names and order too, since an in-place sort would preserve the length.
8. Commit and push: `git add spellbook.mamba`, `git commit -m "spellbook: all six queries, average damage, castable rule"`, `git push`. The last line of the push ends with `main -> main`.

If `mamba` reports a syntax error after an addition, inspect the indicated line and the line above it. Check indentation, matching brackets in a destructuring pattern, and that a function arrow is `->`. Function bodies are indented expressions, not JavaScript blocks wrapped in braces. A function that prints its result instead of leaving that result as its final expression can compile and still return `missing`: `present` prints but does not supply your query's answer. Put the answer expression last. In a counting callback, finish with the accumulator object, not the assignment that increments one property. Trace the value passed to the next iteration before adding an explicit `return`.

## The quest


**PROVING.md.** Write it in `~/projects/mamba-fundamentals` beside `spellbook.mamba`, and keep it to one page. It holds the three proving answers, done on your own ten spells, in your own words.

- Problem one: the trace. Which spells survived the `filter` at mana 25 on your book, one per line, then the accumulator after each pass of the counter, then the final object. Paste the line `mamba` printed for the same call under your trace and say in one sentence whether they match.
- Problem two: the new query. Paste your `getAverageDamage`, the value it returns for your most common element, and the value for an element you did not use. Say in one sentence why the guard comes before the division.
- Problem three: the changed rule. Paste the three-argument `getAffordableSpells`, the names it returns for mana 25 and level 2 on your book, and the names the two-argument call returns. Say which spells the level rule removed.
- One line naming which of the three, if any, you had to take the slower route for, and which 3.2 section you reread.

Once you’ve pushed the book in step 8, commit `PROVING.md` and push again. The evidence that the book is finished is three things you can point at: `mamba --strict spellbook.mamba` ends with `undefined` for `pool.currentMana` and no `TypeError` anywhere above it; the GitHub page for `mamba-fundamentals` shows both files; and `PROVING.md` has a trace whose final object matches the line `mamba` printed.

## Side quests

The [arrays reference](/docs/basics/arrays-and-slicing/) covers the sequence operations behind the alias diagnosis. Read [objects](/docs/basics/objects/) and [destructuring](/docs/basics/destructuring/) beside it to compare property lookup, copying and binding patterns.

### Build a count under a key from the data

A computed object key uses square brackets around the expression: `{[element]: count}` takes the key from the value of `element`. Rewrite one step of your element counter with a computed key, then compare it with assigning through `counts[element]`. Include two spells of the same element and explain why a later assignment to the same key replaces its previous value. If you spread an earlier record into a new one, test both spread orders before choosing which value should win. Read [build a count under a key from the data](/docs/fancy/computed-keys/) and save the result with this session’s artifact.

## Before next session

The repeated `struct Spell` definitions make each independent panel complete. In your file define the struct once. The fields and typed function parameters describe the spellbook contract; `Spell?` permits an absent result. Types are checked before execution and erased afterward. `_.pluck` extracts names, `_.countBy` accepts the property string `element`, and `_.max` needs the criterion callback shown here. Use `is` for identity and `_.isEqual` for the supported nested value comparison; neither one turns malformed input into a valid spell.

Three things, in this order.

First, finish the Spell Book if it did not get done in the session. It is the artifact for this session, and Session 3.4 assumes `filter`, `map` and `reduce` are in your hands, not just in your notes. Nothing stays running between sessions; `node` exits when the file ends, and the push is the last thing that happens.

Second, do the three proving problems once more after a break, on paper, without opening this page. Ten minutes. If the trace comes out and the two functions come out, you have the move. If one of them does not, take the slower route again. The Monster Manual gives you nothing to copy, and that is the point of it.

Third, read MDN's [Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring) page down to the end of the object section. Compare the property renaming and default examples with your MambaScript patterns. Use the MambaScript reference when the two languages spell a pattern differently.

Session 3.4 is called [Objects and Orcs](/learn/3-4-objects-and-orcs/). The `createManaPool` you wrote in 3.2 is already an object with methods and private state; next session you meet the `blueprint` keyword, which is the other way to build that, and the word `@`, which is why choosing `->` or `=>` changes how a method receives its caller. Our query callbacks use `->` because they do not capture a surrounding receiver. The spells you catalogued are about to become characters that cast them.

> **Say:** "Braces on the left unpack by name, brackets by position. Three dots in a literal spread a copy; three dots in a pattern gather the rest. A copy is one level deep and an alias is no copy at all. The counter is reduce with an empty object and one line per pass. Each query leaves the spells alone. The most expensive spell can still be a reference to an existing record."

Say it once more without reading it. If it comes out in your own words, you have passed the yard.
