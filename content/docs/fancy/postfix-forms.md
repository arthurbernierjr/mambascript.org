---
title: Postfix forms
section: docs
tier: fancy
description: Put the condition or the loop after the action, so a one-line rule reads the way you would say it, and learn the two places where that order fools the compiler.
sessions: [3.1, 3.8]
go-deeper: ["MDN: if...else — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else", "Book: 02 Basic MambaScript", "Reference: Conditionals"]
---
# Postfix forms

A *postfix form* puts the action first and the condition or the loop after it: `save order if order.paid`
instead of a two-line `if` with an indented body. MambaScript lets `if`, `unless`, `while`, `until` and
`forEvery` all trail a statement this way. One trailing condition on a short line reads like speech. Two
trailing conditions, or a trailing condition after an object written without braces, read like a riddle,
and the compiler answers the riddle differently from the way you probably read it.

> **If you already know JavaScript:** `go() if ready` is `if (ready) go();`, and `x += 1 while x < 5` is a
> `while` loop whose body is the statement in front of it. There is no JavaScript equivalent to the trailing
> form itself; the compiler produces the ordinary statement.

## Syntax

| Form | Meaning |
|---|---|
| `action if condition` | run `action` only when `condition` is true |
| `action unless condition` | run `action` only when `condition` is false |
| `action while condition` | repeat `action` as long as `condition` holds (tested first) |
| `action until condition` | repeat `action` until `condition` becomes true |
| `action forEvery item in list` | run `action` once per item; `when` may follow to filter |
| `return value if condition`, `bail if …`, `keepGoing unless …` | the control words take a trailing condition too |
| `(value if condition)` | used as a value: `value`, or `missing` when the condition fails |

A trailing `if` has no `otherwise`. When you need both branches on one line, write the prefix form:
`label = if n > 3 then 'big' otherwise 'small'`.

## Readable alternative

The plain form is the block: condition first, body indented. It is what you write when the line is long,
when the condition has an `and` or an `or` in it, or when a second reader will have to find the condition.

```mamba
total = 120
# fancy: postfix-forms: the if trails the statement it guards (https://mambascript.org/docs/fancy/postfix-forms)
present 'free shipping' if total > 100

# the plain form says the same thing
if total > 100
  present 'free shipping'
```

The agent skill writes the comment above exactly as shown whenever it uses a trailing form that is not a
single short `if` or `unless`.

## Examples

```mamba
ready = yes
paused = no
present 'tick' if ready
present 'this line never prints' unless ready
present 'still going' unless paused
```
It prints `tick` and then `still going`: the middle line is skipped because `ready` is already true.

```mamba
countdown = 5
countdown -= 1 while countdown > 2
level = 10
level -= 1 until level is 7
present [countdown, level]
```
It prints `[ 2, 7 ]`. The condition is tested before every repeat, so a `while` whose condition is false
from the start runs its action zero times.

```mamba
menu = ['rice', 'cheese', 'beans']
present food.toUpperCase() forEvery food in menu when food isnt 'cheese'
```
It prints `RICE` and `BEANS`. The `when` filter skips cheese. The loop variable `food` remains in the surrounding scope after the loop.

```mamba
shippingFor = (order) ->
  return 0 if order.total > 100
  return 5 if order.country is 'US'
  15

orders = [
  {customer: 'Ada', total: 120, country: 'US'}
  {customer: 'Bo', total: 40, country: 'US'}
  {customer: 'Cy', total: 60, country: 'NG'}
]
forEvery order in orders
  present "#{order.customer} pays #{shippingFor order} for shipping"
```
It prints `Ada pays 0 for shipping`, `Bo pays 5 for shipping` and `Cy pays 15 for shipping`. Early
returns guarded by a trailing `if` are the most common postfix form in real programs: each line is one rule,
read top to bottom, and the last line is what happens when no rule matched.

## Where it breaks

**Stacked conditions apply from the last one inward.** `out.push 'b' if yes unless yes` does not test the
two conditions left to right. The compiler wraps the statement in the *last* condition first, then the
one before it, so the line means "unless yes, then if yes, push". That happens to give the same answer here,
but with side effects in the conditions the order matters, and nobody can read it at a glance. The style
guide forbids stacking; use `and`.

```mamba
out = []
out.push 'a' if yes if yes
out.push 'b' if yes unless yes
out.push 'c' if yes and not no
present out
```
It prints `[ 'a', 'c' ]`. The final push shows how to combine conditions with `and`. It uses different values, so it succeeds while the preceding push is skipped.

The 2.0.2 candidate warns with MS2011 for an ambiguous trailing condition on a call. Strict mode stops the build. Put the call on the next indented line under `unless` to skip the entire call. Wrap just the value in parentheses if only the value should change.

**A trailing `if` after a brace-less object binds to the last value, not to the call.** This is the trap
that bites Express code: `res.json msg: 'nope' unless ok` always responds. The object `msg: 'nope'` has no
braces, so the compiler reads `'nope' unless ok` as the value of `msg`, and the call runs every time with
either `'nope'` or `missing` inside. Braces make the object one unit, and then the condition guards the
whole statement.

```mamba
save = (record) -> present record
ready = no
save name: ('x' if ready)
if ready
  save name: 'y'
present 'done'
```
It prints `{ name: undefined }` and then `done`. The parentheses explicitly make the first field conditional. The indented guard skips the second call. `save {name: 'y'} if ready` also guards the whole call.

**A trailing `if` has no `otherwise`.** `present 'x' if yes else 'y'` is a syntax error (`else cannot be
used here`). Either the prefix form with `then`, or two lines.

```mamba
n = 7
size = if n > 3 then 'big' otherwise 'small'
present size
```
It prints `big`.

**A trailing condition can skip the assignment.** When `n` is 7, `w = 'big' if n > 50` leaves `w` unchanged. A new variable starts as `missing`, while a previously assigned one keeps its earlier value. When the variable must always hold
something, give it the other branch.

```mamba
n = 7
w = 'big' if n > 50
present w
w = if n > 50 then 'big' otherwise 'not big'
present w
```
It prints `undefined` and then `not big`.

**A trailing `of` loop is a statement, never a value.** `(key forEvery key, value of inventory)` is
rejected (MS1121), because a trailing key-value loop would be ambiguous with a comprehension over values.
Write the loop as a block when you walk an object's keys and want to collect them.

## In the course

- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): the first `if`, and the trailing
  `if` as the one-line rule.
- 3.8 Everything is an expression ([/learn/3-8-everything-is-an-expression/](/learn/3-8-everything-is-an-expression/)):
  a trailing `if` used as a value, and why it can leave `missing` behind.

## Go deeper

- MDN: [if...else](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else)
  and [while](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while), the
  statements every trailing form compiles to.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  control flow from the start, with the trailing forms introduced where the text first needs a one-liner.
- Reference: [Conditionals](/docs/reference/#conditionals) and [Loops](/docs/reference/#loops) in the long
  reference page; [the style guide](/docs/reference/style-guide/) on stacked conditions and braces.
- Basics: [if, unless, otherwise](/docs/basics/if-unless-otherwise/) and
  [while, until, loop](/docs/basics/while-until-loop/) for the block forms; the Hard Parts page
  [Everything is an expression](/docs/hard-parts/everything-is-an-expression/) for why a trailing `if`
  can be a value at all.
