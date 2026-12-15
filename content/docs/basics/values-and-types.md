---
title: Values and types
section: docs
tier: basics
description: Recognize text, numbers, booleans, absent values, lists, records and functions. Find out what typeof can tell you and when to ask a second question.
sessions: [3.1, 3.15]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "YDKJS: Types & Grammar ch1 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md", "MDN: JavaScript data types — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures", "Book: 02 Basic MambaScript"]
---
# Values and types

Your ticket says seat `012`. The usher has sold twelve tickets. Which of those two values should go up by one when another fan walks in? Which one needs to keep its leading zero?

A **value** is a piece of data your program can use. Its **type** tells you what kind of data you have. Keep a seat label as text so you can print it exactly. Keep a count as a number so you can add to it. Use a boolean for a question with two answers, such as “Has the ticket been scanned?”

> **If you already know JavaScript** — `yes` and `no` are JavaScript’s `true` and `false`. `nothing` is `null`, and `missing` is `undefined`. Functions are callable objects. They get their own `typeof` result.

## Syntax

| Kind | Example | What `typeof` returns |
|---|---|---|
| Number | `42`, `3.5`, `1_000_000`, `0xFF` | `number` |
| Big whole number | `9_007_199_254_740_993n` | `bigint` |
| Text (string) | `'single'`, `"double with #{value}"`, `"""heredoc"""` | `string` |
| Answer (boolean) | `yes`, `no` (also `on`, `off`, `true`, `false`) | `boolean` |
| Null | `nothing` (also `null`) | `object` |
| Undefined | `missing` (also `undefined`) | `undefined` |
| Symbol | `Symbol 'ticket'` | `symbol` |
| List (array) | `[1, 2, 3]` | `object` |
| Record (object) | `{name: 'Ava', seat: '012'}` | `object` |
| Function | `(a, b) -> a + b` | `function` |

The first seven kinds are called **primitives**. Lists, records and functions are all kinds of object. `typeof value` gives you a string at runtime. An annotation such as `age :: Int` lets the compiler check your code before execution. See [Structs and types](/docs/basics/structs-and-types/) for annotations.

## Examples

### Keep a label and a count

```mamba
seat = '012'
tickets = 12
present seat, seat.length
present tickets + 1
present typeof seat, typeof tickets
```

[`present`](/docs/basics/present-and-complain/) prints `012 3`, `13` and `string number`. Try changing the seat to `'A12'`. The label changes, but its length and type stay the same.

### Inspect one ticket

A **record** keeps related values under names. Each named field can hold a different type. This ticket has a seat, a price in cents, a flag that tells us whether it’s been scanned and an empty note.

```mamba
ticket =
  seat: '012'
  cents: 500
  scanned: no
  note: nothing

present typeof ticket
present typeof ticket.seat, typeof ticket.cents, typeof ticket.scanned
present ticket.note is nothing, ticket.coupon is missing
present ticket.scanned, ticket.scanned exists
```

You get `object`, `string number boolean`, `true true` and `false true`. The runtime prints `yes` as `true` and `no` as `false`. Look at that last pair. The ticket has a recorded answer to the scan question, even though the answer is no.

We chose `nothing` to mark an empty note. Reading a field that doesn’t exist, such as `ticket.coupon`, gives `missing`. An author could also assign `missing` explicitly. If you need to know whether a record owns a field, ask `Object.hasOwn ticket, 'coupon'`.

### Tell lists apart from records

```mamba
seats = ['012', '013']
ticket = {seat: '012'}
present typeof seats, typeof ticket, typeof nothing
present Array.isArray(seats), Array.isArray(ticket)
present seats areYouA Array
```

This prints `object object object`, `true false` and `true`. Use `Array.isArray` when you need to know whether you have a list. To ask whether a value is an instance of a particular [blueprint](/docs/basics/blueprints/), write `value areYouA Blueprint`.

### Make a field report

The arena receives a report with seat labels and round scores. One score arrived as text. Find it without checking the ticket by hand.

```mamba
kind = (value) ->
  if value is nothing then 'nothing'
  otherwise if Array.isArray value then 'list'
  otherwise typeof value

report =
  seat: '012'
  scores: [0, '20', 37]
  paid: yes
  note: nothing

forEvery own key, value of report
  present key, kind value

forEvery score, index in report.scores when typeof score isnt 'number'
  present "Check score at index #{index}", kind score
```

The first loop prints `seat string`, `scores list`, `paid boolean` and `note nothing`. The last expression that runs inside `kind` supplies the answer. That’s how the helper can give the list and the empty note more useful labels than `object`.

The second loop prints `Check score at index 1 string`. Index zero belongs to the first item, so look at the second score. Remove the quotes from `'20'` and run again. The warning goes away. This check only catches a wrong type. It would still let a negative number or `NaN` through.

## Where it breaks

**An empty note looks like an object.** The runtime gives `typeof nothing` the historical answer `'object'`. Ask about the value directly when the distinction matters.

```mamba
note = nothing
coupon = missing
present typeof note, typeof coupon
present note is nothing, note is coupon
present note exists, coupon exists
present (note orElse 'none'), (coupon orElse 'none')
```

This prints `object undefined`, `true false`, `false false` and `none none`. `exists` and `orElse` treat both values as absent. Try setting `note` to `''`. An empty string exists, so the fallback will leave it alone. See [Comparisons](/docs/basics/comparisons/) and [Booleans](/docs/basics/booleans/) for when to test existence or truthiness.

**Two values print alike.** The quotes disappear when you print a string on its own. Check the types before using `+`.

```mamba
label = '12'
count = 12
present label, count
present label is count
present label + 1, count + 1
present Number(label) is count
```

You get `12 12`, `false`, `121 13` and `true`. The first addition joins text. The second adds numbers. `Number` gives you a converted value and leaves the original label intact.

**Two reports contain the same scores.** Use `is` to ask whether two names refer to one list. Use `_.isEqual` from the [standard library](/docs/basics/standard-library/) to compare the contents of these lists.

```mamba
scores = [0, 20, 37]
same = scores
saved = [0, 20, 37]
present scores is saved, scores is same
present _.isEqual scores, saved
same[1] = 25
present scores[1], saved[1]
present _.isEqual scores, saved
```

Expect `false true`, `true`, `25 20` and `false`. Both `same` and `scores` reach the list you edited. The saved report has its own list. Replace `saved = [0, 20, 37]` with `saved = scores`. Can that version tell you what the score was before the edit?

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces values, variables and operators.
- [3.15 Types and Coercion](/learn/3-15-types-and-coercion/) protects a scoreboard from bad form entries.

## Go deeper

- You Don't Know JS, [Get Started, chapter 2, Surveying JS](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md) and [Types & Grammar, chapter 1, Types](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch1.md). You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- [MDN on JavaScript data types and data structures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures)
- [Smooth MambaScript, chapter 2](/book/02-basic-mambascript/)
- [Types and coercion](/docs/hard-parts/types-and-coercion/) and [Values in the reference](/docs/reference/#values)
