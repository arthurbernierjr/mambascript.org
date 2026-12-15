---
title: The Proving Grounds
subtitle: Destructuring, copying, counting, and three problems without a net
hook: "Flame Wall costs exactly 25 mana. Can a level-two caster use it? Trace the answer, then change the rule without breaking an older call."
read: 45
artifact: "spellbook.mamba with six core queries and an average damage query, plus PROVING.md with three worked answers"
docs:
  - /docs/basics/destructuring/
  - /docs/basics/rest-and-spread/
  - /docs/basics/standard-library/
  - /docs/fancy/comprehensions/
  - /docs/fancy/computed-keys/
say:
  - "Braces on the left unpack fields by name. The dots spread values in a literal and gather them in a parameter list."
  - "A copy made with spread or slice is one level deep. Share a nested object and you share its changes."
  - "The counter is reduce with an empty object and one line: counts[key] = (counts[key] or 0) + 1."
---

## The hook

The librarian hands you a ticket. “I’ve got 25 mana. Can I cast Flame Wall?”

It costs exactly 25, so your filter from [Session 3.2](/learn/3-2-spell-crafting/) says yes. Then you notice the caster is level 2 and Flame Wall requires level 4. You need a new rule, and the librarian still wants to ask the old question about cost alone.

Open `~/projects/mamba-fundamentals` and run `npx mamba --strict spellbook.mamba` there. Check your prediction from 3.2. A cost of 25 passes, 26 fails and 0 passes even with an empty pool. The final line should still be `undefined` for the private `pool.currentMana`.

Today you’ll trace a count, write an average and change that filter. Try each on a six-spell practice list before you touch your own book.

## The idea

Write down a prediction before each Run. To try an edit, copy a panel’s MambaScript into `practice.mamba` in the same folder and run `npx mamba --strict practice.mamba`. Each panel starts fresh.

### Unpack: destructuring pulls values out by name

To print a character’s name and level, you can read `hero.name` and `hero.level`. **Destructuring** lets you take both at once. In `{name, level} = hero` the left side is a pattern. It reads the two matching keys into local names.

- `{role: heroRole} = hero` gives the local name `heroRole` the value of `hero.role`.
- `{guild = 'Unaffiliated'} = hero` uses the fallback for `missing` or `nothing`. An empty string stays empty.
- `({name, level}) -> "#{name} (Lv.#{level})"` takes the pattern as a parameter and returns a label.

Brackets match by position. In `[firstItem, secondItem] = loot`, the names receive positions 0 and 1. If only the third item matters, write `thirdItem = loot[2]`. Empty slots between commas are invalid here. Keep `_` free for the standard library.

### Pack and unpack: spread and rest are the same dots

**Spread** puts three dots after a value inside a literal or call: `[oldParty..., "Cass"]` or `{baseStats..., mp: 80}`. A literal reads these into a new container. A call such as `Math.max scores...` passes each score as a separate argument. Later properties win, so the explicit `mp: 80` replaces the copied mana value. The original remains unchanged at the top level. Read the dots as “unpack this value here,” and remember that MambaScript writes them after the name, unlike JavaScript.

**Rest** puts the dots after a binding in a parameter list or destructuring pattern: `(leader, members...) -> members.length` gathers the remaining arguments, and `[mvp, benchwarmers...] = party` gathers the remaining elements. Context decides whether the dots gather or unpack. A rest parameter receives an array even when there is only one remaining argument; when there are no remaining arguments, it receives an empty array. Ask whether the name receives the remaining values or supplies values to unpack.

3.2 used spread to copy an array before sorting. Now predict three things. What will the first `present` print? Who ends up on the bench? Will `oldParty` have two members or three?

```mamba run=unpack
hero =
  name: 'Aria'
  level: 12
  role: 'Mage'
{name, level} = hero
{role: heroRole} = hero
{guild = 'Unaffiliated'} = hero
present name, level, heroRole, guild

loot = ['sword', 'shield', 'potion']
[firstItem, secondItem] = loot
thirdItem = loot[2]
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
  "#{leader} leads #{members.length} companions"
present partyUp 'Aria', 'Bron', 'Cass', 'Dev'
[mvp, benchwarmers...] = ['Aria', 'Bron', 'Cass']
present mvp, benchwarmers
present 'ok: unpack'
```

![](checkpoint:unpack)

Look for `Aria 12 Mage Unaffiliated`. The last word comes from the default. The bench holds Bron and Cass, and `oldParty` still has two names. In your copy, try `present partyUp 'Aria'`. What happens to `members.length`?

### Copy: one level deep, and the alias that is not a copy

When the librarian asks for a cheaper edition of the book, which edits will reach the original? Follow the references in this sketch.

| Assignment | Array used | First spell used |
| --- | --- | --- |
| `spells = [{name: 'Ember', manaCost: 10}]` | A | Ember |
| `alias = spells` | A | Same Ember |
| `spellsCopy = [spells...]` | B | Same Ember |
| `independent = _.cloneDeep spells` | C | Separate Ember |

An **alias** gives one array two names. Sorting through either name changes that same array. A **shallow copy** such as `spells.slice()`, `[spells...]` or `Array.from spells` gives you a new array. Reordering it leaves the first array alone. Both arrays still hold references to the same spell, so changing its cost reaches both.

Object spread has the same limit. For the plain nested records here, `_.cloneDeep` gives you independent nested data too. Use it when those nested values must change independently.

Before Run, predict the length after the push through `squad`, the cost of Ember in the first array and the weapon on the line starting with `Aria |`.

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

![](trace:gear)

![](checkpoint:copy)

The push makes four, Ember costs 99 in both arrays and the original weapon becomes `axe`. The deep copy happens **after** the switch to the axe. Only the copy gets the bow. Which assignment would you move if you wanted to preserve the staff?

### Count: the frequency counter

“How many spells of each element?” calls for one running count per key. Use an empty record as the starting accumulator. For our known element names, the first read of `counts[key]` gives `missing`. The expression `(counts[key] or 0) + 1` starts that bucket at one. Each later visit adds one to the previous count.

Predict the first three assignments by hand. Then follow the longer list into `reduce`. When does the fire count change for the last time?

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

The first three assignments give `{fire: 2, ice: 1}`. The five-item list adds earth, then visits fire one more time. Read `countKey` from the bottom up. Its last expression is `counts`, so each pass hands the whole record to the next. If you stop at the assignment, the next pass receives a number.

`_.identity` gives back its input, so `_.countBy elements, _.identity` counts the element strings themselves. For records, use `_.countBy roster, 'role'`. The manual version explains the steps. Stick to the six element names from 3.2 for your book. An ordinary empty object already inherits names like `constructor`, which can trip up the manual lookup.

## The demonstration

Use `practice.mamba` for the six-spell list. Save your ten or more original records and pool tests for **Your turn**. The page runs its own examples and cannot read your files.

The `struct Spell` block describes the five fields from 3.2. Read `Spell[]` as a list of spells and `Spell?` as a result that can be absent. These annotations help the compiler check your code. They disappear before it runs. [Structs and types](/docs/basics/structs-and-types/) covers the notation in detail.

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

The six costs add to `118`. Inferno costs the most at 40. The breakdown is `{fire: 3, ice: 1, lightning: 1, earth: 1}`. Count by key even if your console lists them in another order.

Why is there a guard on the maximum? The sum of zero costs is 0, so `_.reduce` already has the right start. There’s no spell to name on an empty list. The query deliberately returns `nothing` there. Calling this version of `_.max` directly with a criterion and an empty list gives `missing`. When two spells tie, the last one wins. Swap First and Last in your practice file and predict which check will fail.

### The proving grounds

Restore the complete **queries** panel in `practice.mamba`. Work on paper first, then place your new query beneath the others. Edit the existing affordability function in place so the earlier checks will exercise it too. Run `npx mamba --strict practice.mamba`. Keep the worked answers out of view until you have a prediction and a first attempt.

**Problem one, a trace.** On paper, trace `getElementBreakdown (getAffordableSpells spells, 25)` on the proving set. Write one row per pass of the inner `filter`, saying which spells survive. Then trace the increments performed by `_.countBy`, showing the count record after each spell. Use the manual reducer from the frequency miniature as a model of those increments. Finish by writing the exact object the call returns.

**Problem two, a new query from one sentence.** Write `getAverageDamage spells, element`: it returns the average `damage` of the spells of that element, and `0` when there are none. Write down what it returns for `'fire'` and for `'dark'` on the proving set before you run it.

**Problem three, a changed rule.** A spell is castable only when the caster can afford it and is at least the spell's `level`. Change `getAffordableSpells` so that it takes a third argument, `casterLevel`, and keeps only the spells that pass both tests. A call with two arguments must still work exactly as before. Write down the names it returns for mana `25` and caster level `2`.

**Stop here and try. Do not read on until your three answers are written down.**

Here are the worked answers, after the line, in the same order.

**1. Follow each pass.** Here’s the trace for 25 mana. Each accepted spell gets compared with the same budget. The query spends nothing.

| Spell | Cost | Kept? | Fire | Ice | Lightning | Earth |
| --- | --- | --- | --- | --- | --- | --- |
| Ember | 10 | Yes | 1 | — | — | — |
| Frost Bite | 15 | Yes | 1 | 1 | — | — |
| Spark | 8 | Yes | 1 | 1 | 1 | — |
| Inferno | 40 | No | 1 | 1 | 1 | — |
| Stone Skin | 20 | Yes | 1 | 1 | 1 | 1 |
| Flame Wall | 25 | Yes | 2 | 1 | 1 | 1 |

A dash means the key has yet to appear. Inferno skips the counter entirely. The five kept records give `{fire: 2, ice: 1, lightning: 1, earth: 1}`. If you got only one fire spell, did you exclude the exact budget?

**2. Average the damage.** Filter, extract the damage numbers, total them and divide by the number chosen. Check for an empty list before dividing. Each answer panel repeats the struct so it can stand alone. Define it only once in your file.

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

For `'fire'` the chosen spells are Ember 25, Inferno 80 and Flame Wall 45, the total is 150, and the average is `50`. For `'dark'` nothing is chosen and the guard returns `0`. Without the guard, dividing zero by zero would give `NaN`.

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

Here are all three answers together as a block you can run. It is a small model, not a proof: it checks the three functions against the proving set in the page's worker. It cannot see your file. The lines it prints are what `npx mamba --strict spellbook.mamba` should print for the same six spells, and your own ten spells are the real test.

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

originalNames = getSpellNames spells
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
check _.isEqual(getSpellNames(spells), originalNames), 'the original names remain in order'
present 'ok: proving'
```

![](checkpoint:proving)

### The slower route

Use the first mismatch to decide where to restart in [3.2](/learn/3-2-spell-crafting/).

- **Trace off by one?** Reread “Array methods are combo attacks.” Circle every cost at or below 25. Run just those elements through the frequency example.
- **Average wrong?** Trace `strongTotal` in “Arrays, mutating and not, and the combo chain.” Print the chosen records, damage numbers and sum on separate lines. Which stage first disagrees?
- **Two arguments stopped working?** Revisit `calculateCrit` in “One spell, one clear result.” Test the default by omitting the third argument, then supply 0. Which call should use the default?

Try the failed problem again on your own spells with the worked answer out of view.

## Where it breaks

Predict the first name after sorting and the result of subtracting a missing property. The first two mistakes change values quietly. The third throws a TypeError, which the example catches so you can inspect it. Run them together, then read the three diagnoses.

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
{manaCost} = spell
present 'manaCost is', manaCost, '| 100 - manaCost is', 100 - manaCost
{cooldown = 0} = spell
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

The first spell became Spark when `cheapestFirst.sort` ran. Both names pointed to one array. Run the sort on `[spells...]` instead. For a change to an individual record, create a replacement too, for example `{spell..., manaCost: 5}`. Check both the sequence of names and the values that matter.

### Destructuring a missing key

`{mana} = spell` looks for the wrong key. It gives you `missing`, printed as `undefined`. Subtracting it produces `NaN`. Use `present Object.keys spell` to find the required key `manaCost`. Save defaults such as `{cooldown = 0}` for genuinely optional fields.

### Reducing an empty array

The array method `[].reduce chooseExpensive` raises a TypeError because there is no first item to use as a starting value. Supply 0 for a sum. For a maximum, handle the empty list before trying to pick a winner. Check each query with `[]` and explain which answer makes sense.

## Your turn

Return to `spellbook.mamba` in `~/projects/mamba-fundamentals`. Run `npx mamba --strict spellbook.mamba` after each change. Keep the pool tests last.

1. If you’re using the typed examples, place a single `struct Spell` above your own list. Keep your spells and two existing queries. Add `getSpellNames` and capture `before = getSpellNames spells` before you run the other queries.
2. Add `getTotalManaCost`, `getMostExpensiveSpell` and `getElementBreakdown`. Predict your total by hand, identify the last spell with the top cost and add up the counts. Do they equal the number of spells? Check that the empty maximum prints `null`, the runtime spelling of `nothing`.
3. Those are the six core queries. Add the seventh, `getAverageDamage`. Try the most common element and an absent one. If your book uses all six elements, use `'water'` as the absent lookup. Expect 0.
4. Update `getAffordableSpells` **where it is defined**. Save `affordable = getAffordableSpells spells, 25` and print `present getElementBreakdown affordable`. Compare the names in that list with the names from `getAffordableSpells spells, 25, 2`. If they match, try a lower level until you can explain a difference.
5. Compare `before` with `getSpellNames spells` using `_.isEqual`. Check that the spell costing 25 passed the two-argument filter and the spell costing 26 stayed out. Finish with the original pool tests. The last line should still be `undefined`.

## The quest

Write **PROVING.md** beside the book. Use your own records to answer three questions in one page.

- Which spells survived the 25-mana filter? Show the counts after each accepted spell and compare the final record with the one your program printed.
- What did `getAverageDamage` return for the common element and the absent element? Include the function and explain why it checks the count before dividing.
- Which names disappeared at level 2? Include the revised function and both lists of names. Explain one exclusion or why none changed.

Name one prediction you corrected or one edge case that surprised you. Then run `git add spellbook.mamba PROVING.md`, `git commit -m "Finish the spellbook and trace three queries"` and `git push -u origin main`. Verify that both files appear on your repository page.

## Side quests

The [arrays reference](/docs/basics/arrays-and-slicing/) covers the sequence operations behind the alias diagnosis. Read [objects](/docs/basics/objects/) and [destructuring](/docs/basics/destructuring/) beside it to compare property lookup, copying and binding patterns.

### Build a count under a key from the data

A computed object key uses square brackets around the expression: `{[element]: count}` takes the key from the value of `element`. Rewrite one step of your element counter with a computed key, then compare it with assigning through `counts[element]`. Include two spells of the same element and explain why a later assignment to the same key replaces its previous value. If you spread an earlier record into a new one, test both spread orders before choosing which value should win. Start with `counts = {fire: 1}` and `element = 'fire'`. Which order gives you 2? Compare your answer with [computed keys](/docs/fancy/computed-keys/).

## Before next session

After a break, try the three questions once more with a budget of 26. Which counts change? Does the average change if it still runs on the full book?

In [3.4, Objects and Orcs](/learn/3-4-objects-and-orcs/), compare your `createManaPool` factory with a `blueprint`. Both produce objects with methods. The new question is how one shared method can tell which character should lose HP.

> **Say:** "Braces on the left unpack by name, brackets by position. Three dots in a literal spread a copy; three dots in a pattern gather the rest. A copy is one level deep and an alias is no copy at all. The counter is reduce with an empty object and one line per pass. Each query leaves the spells alone. The most expensive spell can still be a reference to an existing record."

Say it once more without reading it. If it comes out in your own words, you have passed the yard.
