---
title: while, until, loop
section: docs
tier: basics
description: Repeating something as long as a condition holds, until it holds, or until you say bail; and skipping ahead with keepGoing.
sessions: [3.1]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "MDN: while — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while", "Book: 02 Basic MambaScript"]
---
# while, until, loop

`forEvery` is for when you know what you are walking through. When you only know when to stop, use `while question` (keep going as long as the answer is `yes`), `until question` (keep going as long as it is `no`), or plain `loop` (keep going until a `bail` inside says stop). Inside any loop, `bail` leaves it at once and `keepGoing` skips the rest of this round and starts the next.

> **If you already know JavaScript:** `while` is `while`, `until c` is `while (!c)`, `loop` is `while (true)`, `bail` is `break` and `keepGoing` is `continue` (the JavaScript words also work); there is no `do … while`, so write `loop` with a `bail` at the bottom.

## Syntax

| Form | Meaning |
|---|---|
| `while question` + body | repeat while the answer is `yes`; checks before every round |
| `until question` + body | repeat while the answer is `no` |
| `loop` + body | repeat forever, until a `bail` |
| `action while question`, `action until question` | one-line postfix forms |
| `bail` | leave the loop now |
| `bail if question`, `bail unless question` | leave when a test says so |
| `keepGoing` | skip to the next round |
| `results = (expr while question)` | collect `expr` each round |

`bail` and `keepGoing` work in `forEvery` too. A `bail` inside a `consider` leaves the `consider`, not the loop; see [consider and when](/docs/basics/consider-when/).

## Examples

Copy this example into the [playground](/examples/playground/). Before you select Run, find the line that lowers `hp`. How many times will it run?

```mamba
hp = 10
while hp > 0
  present "hp is #{hp}"
  hp -= 4
present "down"
```
Prints `hp is 10`, `hp is 6`, `hp is 2`, `down`. The question is asked before each round; when it fails the loop ends.

```mamba
n = 20
steps = 0
until n is 1
  n = if n % 2 is 0 then n / 2 otherwise 3 * n + 1
  steps += 1
present steps
```
Prints `7`. `until` reads as the stopping condition rather than the continuing one.

```mamba
rolls = [3, 5, 6, 2, 6]
i = 0
loop
  bail if i >= rolls.length
  roll = rolls[i]
  i += 1
  keepGoing if roll < 4
  present "rolled #{roll}"
  bail if roll is 6
present "stopped after #{i} rolls"
```
Prints `rolled 5`, `rolled 6`, `stopped after 3 rolls`. `keepGoing` skips the low rolls; `bail` stops at the first six.

```mamba
count = 0
count += 1 while count < 4
present count
countdown = (count -= 1 until count is 0)
present countdown
```
Prints `4` and then `[ 3, 2, 1, 0 ]`. The postfix forms fit on one line, and an `until` in parentheses collects one value per round.

```mamba
queue = ["order 1", "order 2", "order 3", "order 4"]
served = 0
cash = 40
prices = {"order 1": 12, "order 2": 15, "order 3": 20, "order 4": 5}

until queue.length is 0
  order = queue[0]
  price = prices[order]
  if price > cash
    present "#{order} costs #{price}, only #{cash} left: stop"
    bail
  queue.shift()
  cash -= price
  served += 1
  present "served #{order}, #{cash} left"

present "#{served} served, #{queue.length} waiting"
```
Prints `served order 1, 28 left`, `served order 2, 13 left`, `order 3 costs 20, only 13 left: stop`, `2 served, 2 waiting`. Read the first order before removing it. When the cash runs out, both unserved orders stay in the queue.

## Where it breaks

**A loop can run forever if it never reaches an exit.** Before you press Run in the playground, point to the line that brings the test closer to stopping. A `while` stops when its test becomes false. An `until` stops when its test becomes true. If a retry can fail indefinitely, give it a limit.

```mamba
tries = 0
loop
  tries += 1
  bail if tries >= 3
present tries
```
Prints `3`. This limit works because `tries` changes before the exit test.

**`bail` inside a `consider` leaves the `consider`, not the loop.** The loop around it goes on:

```mamba
n = 0
while n < 3
  n += 1
  consider n
    when 2 then bail
  present n
```
Prints `1`, `2`, `3`. Use an `if` instead of a `consider` for the test, or label the loop ([Labeled loops](/docs/fancy/labeled-loops/)).

**Can a skipped turn stop your countdown?** The guild skips the unlucky number but still counts the turn. Predict which two numbers the guard will call out.

```mamba
turns :: Number = 3
until turns is 0
  current = turns
  turns -= 1
  keepGoing if current is 2
  present current
```

You should hear `3`, then `1`. Trace the turn that starts at two. By the time `keepGoing` jumps back to the test, the counter has already dropped to one. If you moved the subtraction below the skip, every following turn would start at two.

**A `while` used as a value collects.** When a function ends with a loop, the loop's results are returned. Add `return` when that list is not wanted:

```mamba
drain = (items) ->
  while items.length > 0
    present "handled #{items.pop()}"

present drain ["a", "b"]
```
Prints `handled b`, `handled a`, `[ undefined, undefined ]`. See [forEvery](/docs/basics/forevery/) for the same trap and the `return` fix.

**There is no "run the body first, then check" loop.** Write `loop` with the test at the bottom:

```mamba
attempts = 0
loop
  attempts += 1
  bail unless attempts < 2
present attempts
```
Prints `2`. The body always runs at least once.

**`until not x` reads backwards.** `until not ready` means `while ready`; just write that. Use `until` only for a plain stopping condition (`until done`, `until queue.length is 0`).

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) — Variables, Data Types, Operators, and Control Flow

## Go deeper

- You Don't Know JS: Get Started, chapter 2 "Surveying JS" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: while — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while
- Smooth MambaScript: [02 Basic MambaScript](/book/02-basic-mambascript/)
- Fancy Stuff: [Labeled loops](/docs/fancy/labeled-loops/)
- [Postfix forms](/docs/fancy/postfix-forms/)
- Reference: [`until`, `loop`](/docs/reference/#until-while-loop-while-true)
- [`keepGoing`, `bail`](/docs/reference/#keepgoing-continue-bail-break)
