---
title: Chained comparisons
section: docs
tier: fancy
description: Test a range with one expression, choose which endpoints count and predict which calls run.
sessions: [3.1, 3.7, 3.15]
go-deeper: ["MDN: Comparison operators — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#relational_operators", "Book: 02 Basic MambaScript", "Reference: Operators"]
---
# Chained comparisons

A room reserved from hour 9 until hour 12 should be free for the next group at 12. Write `9 <= hour < 12`. A **chained comparison** tests each neighbouring pair, so the opening hour counts and the closing hour does not. Every pair must pass.

> **If you already know JavaScript:** JavaScript would compare the boolean result of `9 <= hour` with `12`. MambaScript compares `hour` with both limits and joins the checks with logical AND.

## Syntax

| Form | Test |
|---|---|
| `low < x < high` | Both endpoints excluded |
| `low <= x <= high` | Both endpoints included |
| `high >= x > low` | Descending order, only the high endpoint included |
| `a < b < c < d` | Three adjacent pairs in increasing order |
| `a is b is c` | All equal by strict comparison |
| `a isnt b isnt c` | Each adjacent pair differs. The ends can still match. |
| `not (low <= x < high)` | Outside the whole range |

Use a chain for ordered values. Check the units and types first. Two strings use text order, so `'10' < '2'` is true. See [types and coercion](/docs/hard-parts/types-and-coercion/) before using values from a text field.

## Readable alternative

For a peak in a series, the middle value must exceed both neighbours. A chain like `before < peak > after` works, but two comparisons make it easier to identify the value under test.

```mamba
isPeak = (before, peak, after) ->
  peak > before and peak > after

present isPeak 3, 8, 5
present isPeak 3, 8, 8
```

This prints `true`, then `false`. A tie with either neighbour rules out a peak. The two outside readings can be in either order.

## Examples

### Share a boundary between two bookings

```mamba
room = (hour) ->
  consider
    when 9 <= hour < 12 then "music"
    when 12 <= hour < 15 then "art"
    otherwise "free"

forEvery hour in [8, 9, 11, 12, 15]
  present hour, room(hour)
```

This prints `8 free`, `9 music`, `11 music`, `12 art` and `15 free`. At noon the first range ends exactly where the second begins.

### Count how often a reading is taken

```mamba
readings = [7, 20]
read = -> readings.shift()
limit = ->
  present "checked limit"
  10

present 0 < read() < limit()
present readings
```

The output is `checked limit`, `true`, then `[ 20 ]`. The call to `read()` removed just one value. Both comparisons used that same `7`. Writing `0 < read() and read() < limit()` would consume a second reading for the upper check. To expand this chain safely, store the reading in a variable first.

## Where it breaks

**An extra comparison changes the question.** In `1 < x < 10 is yes`, the last test is `10 is yes`, which fails. Drop `is yes`. To reverse the whole answer, use `not (1 < x < 10)`. Without parentheses, `not` applies to the first operand.

**Check the spelling of inequality.** In MambaScript 2.0.3, `2 isnt 3 isnt 3` gives `false` because the last pair matches. Repeating `aint` instead gives `true`. The second comparison compares the first boolean result with `3`. Use `isnt` for chains. The symbolic spellings `==` and `!=` also chain and use strict comparison.

**Pairwise inequality can miss a repeat.** The test `2 isnt 3 isnt 2` passes. To check that three values are all different, also compare the first and third.

## Your turn

Change the readings to `[0, 7]`. Will the message from `limit()` appear? Run the example, then change only the first `<` to `<=` and run it again.

**Check your answer.** With zero excluded, the first comparison fails and the chain stops. You see `false` and `[ 7 ]`. Including zero lets the upper check run, so you see `checked limit`, `true` and `[ 7 ]`.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) gives you a reputation ladder. Try a score on each side of a threshold.
- [3.7 Words Instead of Symbols](/learn/3-7-words-instead-of-symbols/) covers the words for equality and inequality.
- [3.15 Types and Coercion](/learn/3-15-types-and-coercion/) explains why converting score text matters before comparing it.

## Go deeper

- MDN: [Relational operators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators#relational_operators)
  and [Equality comparisons](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness),
  the single comparisons every chain is built from.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  comparisons and boolean logic.
- Reference: [Operators](/docs/reference/#operators), including the chained-comparison row and the
  precedence table.
- Basics: [Comparisons](/docs/basics/comparisons/) for the single comparison and the simple range chain;
  Hard Parts: [Types and coercion](/docs/hard-parts/types-and-coercion/) for how two different types are
  compared.
