---
title: Variables and assignment
section: docs
tier: basics
description: How a name comes to hold a value, how to change it, and where in a program that name can be seen.
sessions: [3.1, 3.13, 11.3]
go-deeper: ["YDKJS: Scope & Closures ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch1.md", "MDN: var — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var", "Book: 02 Basic MambaScript"]
---
# Variables and assignment

You earn ten points, spend three and earn five more. A **variable** gives you a name for the changing total. Write `score = 0` to start. Write `score = score + 10` to change it. Read that second line from the right. Find the old score, add ten, then store the result under the same name.

To *ask* whether the score is ten, use `score is 10`. To *set* the score to ten, use `score = 10`. If a scoreboard jumps to ten whenever you check it, look closely at that one word.

> **If you already know JavaScript** — A new local in these examples compiles to a function-scoped `var`. For a plain `=` inside a nested function, the compiler can reuse an outer variable it already knows about. Compare the two reset examples below before moving any assignments.

## Syntax

| Form | Meaning |
|---|---|
| `name = value` | store a value, creating a local if needed |
| `a = b = 0` | several names, one value |
| `total += 5`, `hp -= 1`, `n *= 2`, `n /= 2`, `n %= 3` | calculate and store an updated value |
| `name or= "anon"` | assign only when the current value is falsy, including `0`, `no` and `""` |
| `options ?= {}` | assign only when the current value is `nothing` or `missing` |
| `flag and= ready` | assign `ready` only if the current `flag` is truthy |
| `[a, b] = pair`, `{name, level} = player` | take a value apart into names ([Destructuring](/docs/basics/destructuring/)) |

Pick a name like `roundScore` or `player2`. Letters, digits, `_` and `$` can appear in a name. Reserve `_` on its own for the standard library. Start with something other than a digit. Words such as `share`, `make` and `bail` are [reserved](/docs/reference/reserved-words/).

## Examples

```mamba
score = 0
score = score + 10
score -= 3
score += 5
present score
present score is 12
```
You get `12` and `true`. The total goes from zero to ten to seven to twelve. The short form `score += 5` works like `score = score + 5` here because we already gave `score` a starting value.

```mamba
a = b = 3
present a, b
present (c = 4) + 1
present c
```
You get `3 3`, `5` and `4`. An assignment itself has a value. The first line stores three in `b` and gives the same three to `a`. The parentheses on the third line store four in `c`. Adding one changes what you print. What would you have to move inside the parentheses to store five instead?

```mamba
title = ""
title or= "untitled"
volume = 0
volume ?= 5
present title, volume
volume or= 5
present volume
```
Prints `untitled 0` then `5`. A blank title can use a name, so `or=` makes sense there. A listener who chose zero wanted silence. Use `?=` for that setting so only `nothing` and `missing` get the default. The last two lines show what `or=` would do to the same zero. See [Comparisons](/docs/basics/comparisons/) to check which values count as absent.

```mamba
canPlay = yes
hasTicket = no
canPlay and= hasTicket
present canPlay
canPlay and= yes
present canPlay
```
Prints `false` twice. Use `and=` to add a requirement. Once a check has failed, passing a later check can’t turn the answer back into `yes`.

```mamba
count = 0
bump = -> count += 1
bump()
bump()
present count

reset = -> count = 0
reset()
present count
```
Prints `2` then `0`. We set up `count` before writing the two functions. Both can change the same counter.

```mamba
inventory = {potion: 2, sword: 1}

take = (item) ->
  stock = inventory[item] orElse 0
  unless stock > 0
    present "no #{item} left"
    return no
  inventory[item] = stock - 1
  present "took a #{item}, #{inventory[item]} left"
  yes

take "potion"
take "potion"
take "potion"
take "shield"
present typeof stock
```
You get `took a potion, 1 left`, `took a potion, 0 left`, `no potion left`, `no shield left` and finally `undefined`. The last two requests fail for different reasons. We used up the potions and we never had a shield. `orElse 0` lets us handle both the same way. Each call gets a fresh `stock`. Only the change to `inventory[item]` persists between calls.

### Which twenty did you count?

Bran writes “20 tutors” on a slide. Twenty people fit in the first workshop. He expects five of those seats to be in use in December. If he reuses the same name for both quantities, he can erase the comparison in one line.

```mamba
seats :: Int = 20
expected :: Int = 5
unfilled = seats - expected
present seats, expected, unfilled
expected = 2
present seats, expected, unfilled
```

The second line says `20 2 15`. The calculation ran once, while the forecast was five. Assignment stores its result. It doesn’t install a rule that runs whenever an input changes.

Add `unfilled = seats - expected` just before the last print. Look for `20 2 18`. Now try making the subtraction a function of the current values. In [The Royal Court](/learn/11-3-the-royal-court/), keep capacity, the forecast and actual sales in separate columns. Which of the three would a receipt change?

## Where it breaks

**Reading a local too early can hide a bug.** A declared local starts out holding `missing` at the top of its function.

```mamba
present hoisted is missing
hoisted = 5
present hoisted
```
Prints `true` then `5`. Assign a variable before the code that reads it, and read [Scope and closures](/docs/hard-parts/scope-and-closures/) for why the language works this way.

**An update needs a starting value.** If you begin a file with `coins += 1`, it compiles but fails when it tries to read `coins`. Start with `coins = 0`. The compiler catches `or=` and `and=` on a new name. You can use `?=` on a new name.

**A branch or loop can leave a name behind.** A new local inside an `if` or `forEvery` belongs to the surrounding function.

```mamba
if yes
  stays = "set inside the if"
present stays

forEvery score in [5, 8, 0] when score > 0
  lastPositive = score
present score, lastPositive
```
The first line prints `set inside the if`. The next prints `0 8`. The loop receives zero before checking the condition. The body skips that turn, so `lastPositive` still holds eight. Try a list containing only zero. Why is the second answer now `undefined`?

**Source order can change the target of a plain assignment.** Run each of these examples in a separate file. Start by predicting the two numbers you’ll get after a reset.

```mamba
score = 100
reset = -> score = 0
present reset(), score
```

Both numbers are zero. The compiler has already seen `score = 100` by the time it reaches `reset`. The function changes the outer score. Now move the first line below the function.

```mamba
reset = -> score = 0
score = 100
present reset(), score
```

This time you get `0 100`. The compiler first encounters `score` inside `reset` and creates a local variable there. Calling `reset` after setting the outer score leaves the two scores separate.

**A parameter gives you a local name even when the outer name came first.**

```mamba
score = 100
award = (score :: Number) -> score += 5
present award 10
present score
```

You get `15` and `100`. The function updates its parameter. If you want a function to share a counter with its neighbours, set up the counter before the functions and give their parameters different names.

**Stored callbacks can share a loop variable.**

```mamba
shared = []
captured = []
forEvery round in [1, 2, 3]
  shared.push -> round
  do (round) ->
    captured.push -> round

press = (button) -> button()
present _.map shared, press
present _.map captured, press
```

You get `[ 3, 3, 3 ]` and `[ 1, 2, 3 ]`. The first list reads the same variable after the loop finishes. In the second list, [do](/docs/fancy/do/) immediately passes the current round to a fresh parameter on every visit. Each button reads its own parameter.

**A keyword or a literal cannot be assigned to.** The default parser rejects `share = 1` (MS1107), `yes = 2` (MS1106) and `5 = x` (MS1105). Pick a name you can assign to, then put it on the left of `=`.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) uses assignments to track a player’s resources.
- [3.13 Scope and closures](/learn/3-13-scope-and-closures/) traces shared variables through two announcers and three buttons.

## Go deeper

- You Don't Know JS, Scope & Closures, [chapter 1](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch1.md) and [chapter 5](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch5.md). You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- [MDN on `var`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var)
- [Smooth MambaScript, chapter 2](/book/02-basic-mambascript/)
- [Scope and closures](/docs/hard-parts/scope-and-closures/)
- [Program structure](/docs/reference/#program-structure)
