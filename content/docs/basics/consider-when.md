---
title: consider and when
section: docs
tier: basics
description: Choosing one of many roads by looking at a single value, with no fall-through and no break to forget.
sessions: [3.1, 3.8, 12.2]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: switch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch", "Book: 02 Basic MambaScript"]
---
# consider and when

When a program has to pick one of several roads by looking at one value, a ladder of `if` / `otherwise if` repeats that value on every line. `consider` names the value once, then lists the cases: `when 1 then …`, `when 2, 3 then …`, `otherwise …`. The first matching branch runs. If none matches, `otherwise` runs when present. Execution never falls through into a second branch. Like `if`, a `consider` can be a value.

> **If you already know JavaScript:** `consider` is `switch`, `when` is `case` (several values become stacked cases), `otherwise` is `default`, and every branch gets its `break` for free; `switch` and `else` still work as synonyms.

## Syntax

| Form | Meaning |
|---|---|
| `consider value` + indented `when` lines | compare `value` with each `when`, using `is` |
| `when a then action` | one-line branch |
| `when a, b, c` + indented body | several values share a branch |
| `otherwise` (or `else`) + body | runs when nothing matched |
| `result = consider value` … | the `consider` is a value: each branch's last expression |
| `consider` with no value + `when question` lines | The first truthy test wins, including a test such as `1`. |

When you give `consider` a value, each `when` compares with `is`, so `when "1"` does not match the number `1`. A `consider` with no `otherwise` and no matching `when` does nothing (and is `missing` as a value).

## Examples

```mamba
rank = 3
consider rank
  when 1 then present "gold"
  when 2, 3 then present "silver or bronze"
  otherwise present "no medal"
```
Prints `silver or bronze`. `when 2, 3` is one branch for two values.

```mamba
command = "look"
consider command
  when "look"
    present "You see a dark cave."
    present "A torch flickers."
  when "north", "n"
    present "You walk north."
  when "quit", "q"
    present "Bye."
  otherwise
    present "I do not understand '#{command}'."
```
Prints `You see a dark cave.` and `A torch flickers.`. A branch body may be as long as it needs, indented under its `when`.

```mamba
day = 6
kind = consider day
  when 0, 6 then "weekend"
  when 1, 2, 3, 4, 5 then "weekday"
  otherwise "not a day"
present kind
```
Prints `weekend`. As a value, the `consider` gives the result of the branch that ran.

```mamba
price = (item) ->
  consider item
    when "tea" then 2.5
    when "cake", "pie" then 4.75
    when "soup" then 3.2
    otherwise panic "unknown item: #{item}"

present price("tea") + price("cake")
attempt
  price "stone"
onFail err
  present err.message
```
Prints `7.25` and then `unknown item: stone`. A function whose body is a `consider` returns the matching branch, and the `otherwise` is a good place to refuse what you do not recognise.

```mamba
orders = [
  {id: 1, status: "new"}
  {id: 2, status: "paid"}
  {id: 3, status: "shipped"}
  {id: 4, status: "returned"}
]

nextStep = (order) ->
  consider order.status
    when "new" then "send invoice"
    when "paid" then "pack and ship"
    when "shipped", "delivered" then "nothing to do"
    otherwise "ask a human"

forEvery order in orders
  present "order #{order.id} (#{order.status}): #{nextStep order}"
```
Prints `order 1 (new): send invoice`, `order 2 (paid): pack and ship`, `order 3 (shipped): nothing to do`, `order 4 (returned): ask a human`. Here every decision depends on the same field, `order.status`. The last order shows why it pays to have an `otherwise` for a status you haven’t handled yet.

### Which button belongs on this row?

The tutor pressed **Mark paid**. While the reply is on its way, a second click could send the same request again. If the reply disappears, the tutor needs a different action. Write the words for each phase on a slip of paper before running the program.

```mamba
labelFor = (phase :: String) :: String ->
  consider phase
    when 'idle' then 'Mark paid'
    when 'marking', 'reading' then 'Wait'
    when 'uncertain' then 'Check again'
    otherwise 'Review the state'

phases = ['idle', 'marking', 'uncertain', 'reading']
present labelFor phase forEvery phase in phases
```

Read the lines in order. You should get `Mark paid`, `Wait`, `Check again`, then `Wait`. The two waits share a label. One is waiting for a change, the other for a fresh read.

Add `'paid'` to the list. You’ll reach `Review the state`. In [Sprint 2](/learn/12-2-sprint-2-build/), `Paid` describes a saved lesson. The phase describes the request. Once the lesson is paid, it leaves this queue.

## Where it breaks

**`when` compares exactly.** A number does not match a text that spells it:

```mamba
input = "2"
consider input
  when 2 then present "number two"
  when "2" then present "the text two"
consider Number(input)
  when 2 then present "converted to two"
```
Prints `the text two` and `converted to two`. Convert the value before the `consider` when it comes in as text.

**`bail` inside a `consider` leaves the `consider`, not the loop around it.** The loop carries on with the next item:

```mamba
forEvery n in [1, 2, 3]
  consider n
    when 2 then bail
  present n
```
Prints `1`, `2`, `3`: the `bail` left the `consider` on `2`, and `present` ran anyway. To leave the loop from inside a `consider`, give the loop a label and bail to it; that is a [Fancy form](/docs/fancy/labeled-loops/):

```mamba
# fancy: labeled-loops: bail items leaves the loop from inside the consider (https://mambascript.org/docs/fancy/labeled-loops/)
items: forEvery n in [1, 2, 3]
  consider n
    when 2 then bail items
  present n
present "done"
```
Prints `1` and then `done`. A labeled loop needs a line after it, or the label is read as an object key; the compiler says so if you forget.

**No match and no `otherwise` gives `missing`.** As a statement that is harmless; as a value it is a quiet bug:

```mamba
code = 99
label = consider code
  when 1 then "one"
present label
```
Prints `undefined`. Add an `otherwise` whenever the `consider` is a value.

**A `consider` with no value tests each `when` as a question.** The first truthy test wins. With no subject, `when 1` runs because 1 is truthy. Under `consider "1"`, the number 1 doesn’t match the string. With only that case, `otherwise` runs.

Use the [Fancy tier](/docs/fancy/consider-without-subject/) comment to explain why this example can ask a different question on each line.

```mamba
hp = 20
# fancy: consider-without-subject: the first truthy test wins (https://mambascript.org/docs/fancy/consider-without-subject/)
consider
  when hp > 50 then present "healthy"
  when hp > 0 then present "hurt"
  otherwise present "down"
```
Prints `hurt`.

**A range is a question.** You can’t write `when 1..5`. Use `if` or `unless` for the range and save `consider` for the exact choices.

```mamba
medal = (place) ->
  return "outside the final" unless 1 <= place <= 5
  consider place
    when 1 then "gold"
    when 2 then "silver"
    when 3 then "bronze"
    otherwise "finalist"

present medal(1), medal(5), medal(6)
```
Prints `gold finalist outside the final`. The function expects a whole-number place. Its first line turns away anyone outside the top five. By the time we reach `otherwise`, the only places left are fourth and fifth.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) — Variables, Data Types, Operators, and Control Flow
- [3.8 Everything is an expression](/learn/3-8-everything-is-an-expression/) — `if`/`consider`/`attempt` as values, loops that collect, implicit return

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 5 "Grammar" (the switch statement) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: switch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch
- Smooth MambaScript: [02 Basic MambaScript](/book/02-basic-mambascript/)
- Fancy Stuff: [consider without a subject](/docs/fancy/consider-without-subject/)
- [when lists](/docs/fancy/when-lists/)
- [Labeled loops](/docs/fancy/labeled-loops/)
- Reference: [`consider` → `switch`](/docs/reference/#consider-switch-when-case-otherwise-default)
