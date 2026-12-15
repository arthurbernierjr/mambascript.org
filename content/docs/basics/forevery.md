---
title: forEvery
section: docs
tier: basics
description: Choose in, of or from to walk a collection. Filter items with when, exit early with bail or collect a new list.
sessions: [3.1, 3.2, 3.4, 3.5, 3.9, 11.4]
go-deeper: ["YDKJS: ES6 & Beyond ch3 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md", "MDN: for...of — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of", "Book: 02 Basic MambaScript"]
---
# forEvery

`forEvery hero in party` gives you one hero at a time, in order. Indent the work to do for each hero. To collect answers, put the expression first, as in `names = (hero.name forEvery hero in party)`.

## When to use a loop

Use `forEvery` when you already know which items or rounds to visit. It helps when you need to skip a turn, stop early or update several things in order. Use [while](/docs/basics/while-until-loop/) when a condition decides how long to continue. A fight might last any number of turns. A three-round tournament fits `forEvery round in [1..3]`.

Choose the loop by the data you have. A party list takes `in`, an inventory record takes `of` and a Set of unique names takes `from`.

> **Coming from JavaScript?** `in` uses numeric positions and saves the length at the start. `of` enumerates string keys like JavaScript’s `for…in`. `from` uses the iterable protocol like JavaScript’s `for…of`.

## Syntax

| Form | What you get |
|---|---|
| `forEvery item, index in list` | The value and its optional position, starting at zero |
| `forEvery key, value of record` | Each enumerable string key and its optional value, including inherited entries |
| `forEvery own key, value of record` | Only entries belonging directly to the record |
| `forEvery value from iterable` | The values supplied by a Set, string, generator or other iterable |
| `forEvery [key, value] from pairs` | A Map entry unpacked into two names |
| `forEvery n in [1..3]` | The numbers 1, 2 and 3. `[1...3]` stops before 3 |
| `forEvery item in list by -1` | The list from last to first. Use `by 2` for every other item from the start |
| `forEvery item in list when test` | Only run the body for items passing the test |
| `action item forEvery item in list` | A one-line action with the loop at the end |
| `results = (expr forEvery item in list)` | A new list containing each result |

## Examples

### Number the party and stop at the gate

```mamba
party = ["Ava", "Bo", "Cy", "Dee"]
forEvery name, index in party
  keepGoing if name is "Bo"
  bail if name is "Cy"
  present "#{index + 1}. #{name} enters"
present "Gate closed"
```

This prints `1. Ava enters` and `Gate closed`. `keepGoing` skips the rest of Bo’s turn. `bail` ends the loop at Cy, so Dee never gets a turn. Remove both lines to number the whole party.

### Count the items in an inventory

```mamba
inventory = {potion: 3, map: 1, torch: 0}
total = 0
forEvery own item, quantity of inventory when quantity > 0
  present "#{item} x#{quantity}"
  total += quantity
present "Total #{total}"
```

This prints `potion x3`, `map x1` and `Total 4`. The first name gets the key and the second gets its value. `own` keeps inherited entries out of the count. `when` skips the empty stock.

### Read a Set and a Map

```mamba
tags = make Set ["easy", "hard", "easy"]
forEvery tag from tags
  present tag

stock = make Map [["tea", 10], ["cake", 0]]
forEvery [item, count] from stock when count > 0
  present "#{item} has #{count} left"
```

The output is `easy`, `hard` and `tea has 10 left`. A Set yields each distinct value once. A Map yields a pair for each entry. `[item, count]` gives the two parts names before `when` tests the count.

### Keep only active quests

```mamba
quests = [
  {name: "Find the map", completed: yes}
  {name: "Gather herbs", completed: no}
  {name: "Light the tower", completed: no}
]

active = (quest forEvery quest in quests when not quest.completed)
present quests.length, active.length
present quest.name forEvery quest in active
```

This prints `3 2`, `Gather herbs` and `Light the tower`. The comprehension builds a fresh list and keeps the original quest objects. The last line prints one name per pass. To clear completed quests from your state, assign `quests = active`.

In the Quest Log, `document.querySelectorAll ".completed"` also gives you a collection you can walk with `in`. Its result is a static NodeList. You can call `card.remove()` for each matching card without shifting the positions in that snapshot.

### When did the money run out?

The treasurer has $36 and three bills of $12. There’s enough for all three. A fourth bill arrives before the first deposit. Stop at the first month the balance goes below zero.

```mamba
balance :: Int = 36
changes = [-12, -12, -12, -12, 20]
forEvery change, index in changes
  balance += change
  present index + 1, balance
  bail if balance < 0
```

The final pair is `4 -12`. Month three ended at exactly zero. The index starts at zero, so the first bill belongs to month one.

Remove the `bail` line. The fifth pair is `5 8`. Have you solved the problem that stopped you in month four? [War Council](/learn/11-4-war-council/) keeps both answers by recording the first gap and continuing the forecast.

## Where it breaks

**The order of names matters.** `in` gives value then index. `of` gives key then value. An ordinary inventory record has no `length`, so an indexed `in` loop over it runs zero times. Using `of` on an array can give you keys such as `"0"` and `"1"`.

**A key-value loop needs an indented body.** The default parser reports `MS1121` for `present key forEvery key, value of record`. Use the inventory example’s layout.

**Removing items can skip a neighbour.** If you remove the current array item, the next one slides into the position you just visited. Collect the entries to keep in a separate list as in the quest example. Use a nonzero step with `by` so the index advances.

**A function ending in a loop can return a list.** If you want the answers, use that result. For a function that only announces names, end with a bare `return` to avoid building the list.

```mamba
labelsFor = (names) ->
  forEvery name in names
    "Welcome, #{name}"

announce = (names) ->
  forEvery name in names
    present "Welcome, #{name}"
  return

present (labelsFor ["Ava", "Bo"]).join " / "
present announce ["Cy"]
```

This prints `Welcome, Ava / Welcome, Bo`, then `Welcome, Cy` and `undefined`. The final `present` makes the return value of `announce` visible.

**Callbacks can all see the last item.** The loop reuses a variable in the surrounding scope. Even an item skipped by `when` can become its last value. A helper call gives each callback a separate parameter to remember.

```mamba
makeGreeter = (name :: String) ->
  -> "Hi #{name}"

greeters = []
forEvery name in ["Ava", "Bo"]
  greeters.push makeGreeter name

present (greet() forEvery greet in greeters).join " / "
```

This prints `Hi Ava / Hi Bo`. If the loop pushed `-> "Hi #{name}"` directly, both functions would read the loop’s final `name` and greet Bo. See [Scope and closures](/docs/hard-parts/scope-and-closures/).

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) and [3.2 Spell Crafting](/learn/3-2-spell-crafting/) introduce control flow and callbacks.
- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) uses `keepGoing` and `bail` during turns.
- [3.5 Casting on the World](/learn/3-5-casting-on-the-world/) visits matching elements and clears completed quests.
- [3.9 Comprehensions, ranges and slices](/learn/3-9-comprehensions-ranges-and-slices/) collects and filters results.

## Go deeper

- [Ranges](/docs/basics/ranges/), [Comprehensions](/docs/fancy/comprehensions/), [Labeled loops](/docs/fancy/labeled-loops/), [Iterators and generators](/docs/hard-parts/iterators-and-generators/) and the [loop reference](/docs/reference/#loops)
- [Smooth MambaScript, chapter 2, Basic MambaScript](/book/02-basic-mambascript/)
- Kyle Simpson, [You Don’t Know JS, ES6 & Beyond, chapter 3](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch3.md) (CC BY-NC-ND 4.0)
- [MDN on for…of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of)
