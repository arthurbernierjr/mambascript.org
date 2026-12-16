---
title: if, unless, otherwise
section: docs
tier: basics
description: Making a program choose between two or more roads, in block form, on one line, or as a value you assign.
sessions: [3.1, 3.8, 12.4]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "MDN: if...else — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else", "Book: 02 Basic MambaScript"]
---
# if, unless, otherwise

`if` asks a question and runs the indented lines under it only when the answer is `yes`; `otherwise` gives the lines to run when it is `no`; `otherwise if` adds another question in between. `unless` is `if not`, for the times a negative question reads better. A short body can sit on the same line after `then`, or the whole thing can be turned around: `present "ready" if ready`. An `if` can also choose a value to assign to a variable or return from a function.

> **If you already know JavaScript:** `if`/`else if`/`else` with `otherwise` as a synonym for `else`; `unless c` is `if (!c)`; the postfix forms compile to a plain `if`; an `if` used as a value becomes a ternary or an immediately-invoked function.

## Syntax

| Form | Meaning |
|---|---|
| `if question` + indented body | run the body when the answer is `yes` |
| `otherwise` (or `else`) + indented body | what to do when it is `no` |
| `otherwise if question` + body | another question, tried in order |
| `if question then action` | one-line body |
| `if a then x otherwise y` | one line, both roads |
| `action if question` | postfix: the question comes after the action |
| `unless question` + body, `action unless question` | run when the answer is `no` |
| `value = if a then x otherwise y` | the `if` is a value |

Any value can be the question: a comparison, a boolean, or any other value judged by the `yes`-like / `no`-like rule from [Booleans](/docs/basics/booleans/).

## Examples

```mamba
hp = 20
if hp > 0
  present "still standing"
otherwise
  present "down"
```
Prints `still standing`. The indented lines are the body; `otherwise` starts the other road.

```mamba
score = 72
if score >= 90
  present "gold"
otherwise if score >= 70
  present "silver"
otherwise if score >= 50
  present "bronze"
otherwise
  present "keep going"
```
Prints `silver`. A score of `72` also clears `50`, but the first `yes` wins. If we tested for bronze first, every silver and gold score would get bronze.

```mamba
score = 72
if score >= 70
  present "silver"
if score >= 50
  present "unlocked the next round"
present "round over"
```
Prints `silver`, `unlocked the next round`, then `round over`. Give each reward its own `if` when a player can earn both. The last line is back at the left edge and runs whatever the score.

```mamba
ready = no
present "go" if ready
present "waiting" unless ready
if ready then present "go" otherwise present "wait"
```
Prints `waiting` and then `wait`. The postfix form puts the action first; `unless` turns the question around; `then` keeps a short `if` on one line.

```mamba
hp = 20
status = if hp > 50 then "healthy" otherwise if hp > 0 then "hurt" otherwise "down"
present status

describe = (player) ->
  if player.hp > 0
    "#{player.name} has #{player.hp} hp"
  otherwise
    "#{player.name} is down"

present describe {name: "Ava", hp: 20}
present describe {name: "Bo", hp: 0}
```
Prints `hurt`, `Ava has 20 hp`, `Bo is down`. An `if` used as a value gives the value of the road that ran; a function whose last line is an `if` returns that value.

```mamba
orders = [
  {id: 1, total: 12.5, paid: yes, rush: no}
  {id: 2, total: 80, paid: no, rush: yes}
  {id: 3, total: 45, paid: yes, rush: yes}
  {id: 4, total: 40, paid: yes, rush: no}
]

shippingFor = (order) ->
  unless order.paid
    "hold"
  otherwise if order.rush
    "overnight"
  otherwise if order.total >= 40
    "free"
  otherwise
    "standard"

forEvery order in orders
  present "order #{order.id}: #{shippingFor order}"
  complain "order #{order.id} is unpaid" unless order.paid
```
Prints `order 1: standard`, `order 2: hold` (plus a warning `order 2 is unpaid`), `order 3: overnight`, then `order 4: free`. Even a rush order has to be paid first. Order 3 qualifies for free shipping too, but the rush check comes first. Order 4 gets free shipping right at the cutoff.

### Does zero mean the work is done?

A new tutor and a returning tutor both have zero lessons to check. Only one of them has ever saved a lesson. Decide which question to ask first.

```mamba
summary = (total :: Int, open :: Int) :: String ->
  return 'No lessons yet' unless total
  return 'All checked' unless open
  if open is 1 then 'One to check' otherwise "#{open} to check"

present summary 0, 0
present summary 1, 0
present summary 2, 1
present summary 2, 2
```

Read the four answers as a new tutor, someone caught up, someone with one lesson left and someone with two. Swap the first two checks. Now the new tutor sees `All checked`. Both conditions were true. The first return decided the answer.

Use these branches after a successful read with valid counts. If the request failed, the program doesn’t know either count. [Sprint 4](/learn/12-4-sprint-4-polish/) gives that reader a way to retry.

## Where it breaks

**An `if` without an `otherwise`, used as a value, is `missing` when the answer is `no`.**

```mamba
hp = 0
label = if hp > 0 then "alive"
present label
label = if hp > 0 then "alive" otherwise "down"
present label
```
Prints `undefined` then `down`. When you assign an `if`, give it both roads.

**Decide whether to skip the call or just leave one field empty.** A trailing `if` after a record written without braces belongs to the last field. Make the choice explicit.

```mamba
saved = []
save = (record) -> saved.push record
valid = no
save name: "Ava", age: (30 if valid)
save {name: "Ava", age: 30} if valid
present saved
```
Prints `[ { name: 'Ava', age: undefined } ]`: the first call explicitly groups the conditional field. The second skips the whole call. Removing the parentheses around `30 if valid` triggers MS2011 in version 2.0.4 and stops a strict build. See the [style guide](/docs/reference/style-guide/).

**`else` binds to the nearest `if`.** Indentation decides which `if` an `otherwise` belongs to; keep them aligned:

```mamba
a = yes
b = no
if a
  if b
    present "both"
  otherwise
    present "a only"
otherwise
  present "not a"
```
Prints `a only`. The inner `otherwise` lines up with the inner `if`.

**Use `unless` for a clear negative condition.** In `shippingFor`, an unpaid order goes straight to `"hold"`. For a choice between two short results, try `unless ready then "wait" otherwise "go"`. When a compound condition is hard to negate aloud, lead with the positive case.

**Stacked postfix conditions apply inside out.** In `tick() if ready unless paused`, the outer `unless` checks `paused` first. Expand these [postfix forms](/docs/fancy/postfix-forms/) in the same order.

```mamba
paused = no
ready = yes
tick = -> present 'tick'
if not paused and ready
  tick()
```

Run this example on its own. It prints `tick` once. Change `paused` to `yes` or `ready` to `no` and the program finishes quietly.

When `paused` is true, the check stops there. Only an unpaused, ready program calls `tick()`.

**The condition may be an assignment, which is useful and easy to misread.** `if match = text.match /\d+/` stores the match and tests it in one line; `if match is text.match …` would compare. Both compile, so read carefully:

```mamba
text = "level 42"
if match = text.match /\d+/
  present "found #{match[0]}"
```
Prints `found 42`.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) — Variables, Data Types, Operators, and Control Flow
- [3.8 Everything is an expression](/learn/3-8-everything-is-an-expression/) — `if`/`consider`/`attempt` as values, loops that collect, implicit return

## Go deeper

- You Don't Know JS: Get Started, chapter 2 "Surveying JS" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: if...else — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else
- Smooth MambaScript: [02 Basic MambaScript](/book/02-basic-mambascript/)
- Fancy Stuff: [Postfix forms](/docs/fancy/postfix-forms/)
- The Hard Parts: [Everything is an expression](/docs/hard-parts/everything-is-an-expression/)
- Reference: [Conditionals](/docs/reference/#conditionals)
