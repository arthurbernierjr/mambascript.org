---
title: consider without a subject
section: docs
tier: fancy
description: Choose the first rule that passes, put overlapping rules in order and decide what happens when none pass.
sessions: [3.1, 3.8]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: switch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch", "Book: 02 Basic MambaScript", "Reference: consider → switch"]
---
# consider without a subject

A library can lend a book only if a copy is available and the reader has a current card. Which message should the desk show when both checks fail? A `consider` with nothing after the keyword lets you put the most important rule first. Each `when` asks its own question. The first truthy answer chooses the branch.

> **If you already know JavaScript:** The compiler switches on `false` and negates each condition. A truthy condition becomes a matching case. The next branch cannot run by falling through.

## Syntax

| Part | Job |
|---|---|
| `consider` alone on its line | Start a set of conditions |
| `when condition then value` | Choose a value if the condition passes |
| `when condition` followed by an indented block | Run several steps and use the last expression as the result |
| `otherwise fallback` | Supply a value if every condition fails |

Use this form when different rules inspect different facts or when several thresholds overlap. To match one value against a list of exact choices, put that value after `consider` and use [when lists](/docs/fancy/when-lists/).

## Readable alternative

With just one question, an `if` is enough. For a small sequence, use `otherwise if` if that makes the order easier to follow.

```mamba
borrow = (copies, current) ->
  if copies is 0 then "join waiting list"
  otherwise if not current then "renew card"
  otherwise "borrow"

present borrow 0, no
present borrow 2, no
```

This prints `join waiting list`, then `renew card`. The first call fails both requirements. The order of the branches decides which message appears.

## Examples

### Set the priority at the desk

```mamba
borrow = (copies, current) ->
  consider
    when copies is 0 then "join waiting list"
    when not current then "renew card"
    otherwise "borrow"

present borrow 0, no
present borrow 2, no
present borrow 2, yes
```

The first two results match the earlier version. The last prints `borrow`. The function returns the selected message because `consider` is its final expression.

### Watch the conditions run

```mamba
score = 85
reached = (cutoff) ->
  present "checking #{cutoff}"
  score >= cutoff

medal = consider
  when reached(90) then "gold"
  when reached(80) then "silver"
  when reached(70) then "bronze"
  otherwise "none"
present medal
```

You see `checking 90`, `checking 80` and `silver`. A score of 85 also qualifies for bronze. Once silver wins, the program skips the call to `reached(70)`. Put any work that must happen every time before or after the whole decision.

## Where it breaks

**Zero can be a meaningful answer.** The condition `when copies` fails for zero and passes for any positive count. Use `when copies is 0` to ask whether the shelf is empty. Empty text, `nothing` and `missing` also fail a plain truthiness check.

**A missing subject can hide a mistake.** In `consider copies`, the branch `when 1` matches exactly one copy. Remove `copies` and `when 1` always passes because `1` is truthy.

**A missing fallback can leave a result empty.** Delete `otherwise "none"` from the medal example and set `score = 60`. All three checks run and `present medal` prints `undefined`, the JavaScript value for `missing`.

**Loop exits have a separate rule.** A plain `bail` in a `consider` statement inside a loop exits that decision. See [labeled loops](/docs/fancy/labeled-loops/) to end the surrounding loop.

## Your turn

Move the bronze rule to the top. Predict the medal and the number of checks for a score of 90. Run it, then restore the original order and try 90 again.

**Check your answer.** Both runs make one check. Bronze wins in the first run because 90 reaches 70. Gold wins in the second because 90 reaches 90. Start with the highest threshold when the goal is to award the highest qualifying medal.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces conditional dialogue. Check which line a player hears when two rules apply.
- [3.8 Everything Is an Expression](/learn/3-8-everything-is-an-expression/) shows how to save the chosen result.

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 5
  ([Grammar](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md)), on
  statements, expressions and `switch`. You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [switch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch).
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)).
- Reference: [`consider` → `switch`](/docs/reference/#consider-switch-when-case-otherwise-default); the
  Basics page [consider / when](/docs/basics/consider-when/); the sibling Fancy page
  [when lists](/docs/fancy/when-lists/); the Hard Parts page
  [Everything is an expression](/docs/hard-parts/everything-is-an-expression/).
