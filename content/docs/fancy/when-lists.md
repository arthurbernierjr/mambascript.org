---
title: when lists
section: docs
tier: fancy
description: Give one when several values separated by commas, so a consider branch answers for all of them at once without any fallthrough.
sessions: [3.1, 3.8]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: switch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch", "Book: 02 Basic MambaScript", "Reference: consider → switch"]
---
# when lists

Inside a `consider`, a `when` normally names one value: `when 1 then 'one'`. A *when list* names several,
separated by commas: `when 1, 2 then 'small'`. The branch runs if the subject equals any one of them. It is
the compact way to say "these three days are the weekend" or "these codes all mean success", and the branch
still ends where it ends: there is no falling through into the next `when`, ever. The list is a list of
literal values or expressions written out in the line; it is not a way to test membership in an array you
already have.

> **If you already know JavaScript:** `when 1, 2 then x` compiles to `case 1: case 2: x; break;`, stacked
> cases with one body and an automatic `break`. The forgotten-`break` bug cannot happen.

## Syntax

| Form | Meaning |
|---|---|
| `when a, b then result` | the branch for subject `is a` or subject `is b`, on one line |
| `when a, b, c` followed by an indented block | the same with a longer body |
| `when f(), g()` | each value is an expression, evaluated when its turn comes |
| `otherwise` | the branch when no list contained the subject |

Comparison is strict: `consider '2'` does not match `when 2`. The subject is evaluated once; the values are
compared in order and the first match wins, even when a later `when` lists the same value again.

## Readable alternative

The plain form repeats the branch, or tests membership with `in` against a named list. When the values have
a name (`weekend`), the name reads better than the list.

```mamba
day = 'sat'
# fancy: when-lists: one branch answers for several values of the subject (https://mambascript.org/docs/fancy/when-lists)
kind = consider day
  when 'sat', 'sun' then 'weekend'
  otherwise 'weekday'

# the plain form: name the list and test membership
weekend = ['sat', 'sun']
kindPlain = if day in weekend then 'weekend' otherwise 'weekday'
present [kind, kindPlain]
```
It prints `[ 'weekend', 'weekend' ]`.

## Examples

```mamba
kind = (x) ->
  consider x
    when 1, 2 then 'small'
    when 3, 4, 5
      'medium'
    otherwise 'large'
present (kind n forEvery n in [1, 2, 3, 5, 9])
```
It prints `[ 'small', 'small', 'medium', 'medium', 'large' ]`. A list may have a one-line `then` body or
an indented block, like any `when`.

```mamba
describe = (status) ->
  consider status
    when 200, 201, 204 then 'success'
    when 301, 302 then 'redirect'
    when 400, 404 then 'client error'
    otherwise 'something else'
present (describe code forEvery code in [201, 302, 404, 500])
```
It prints `[ 'success', 'redirect', 'client error', 'something else' ]`. Response codes come in families,
and a when list is the family.

```mamba
few = [3, 4]
label = (n) ->
  consider n
    when 1, 2 then 'one or two'
    when few[0], few[1] then 'three or four'
    otherwise 'more'
present (label n forEvery n in [1, 3, 4, 9])
```
It prints `[ 'one or two', 'three or four', 'three or four', 'more' ]`. The values in a list may be
expressions; each is evaluated when the comparison reaches it.

## Where it breaks

**A list is written out; it cannot be an array.** `when weekend... then` is not supported: the compiler stops
with `expected an indented block or then` (MS1119), because a spread is not a `when` value. To test against an
array, drop the subject and use `in` (see [consider without a subject](/docs/fancy/consider-without-subject/)).

```mamba
day = 'sat'
weekend = ['sat', 'sun']
present consider
  when day in weekend then 'rest'
  otherwise 'work'
```
It prints `rest`. The compiled program carries a small `in$` helper for the membership test.

**The subject is compared strictly.** A number and the string of that number are different values.

```mamba
x = '2'
present consider x
  when 2 then 'number'
  when '2' then 'string'
```
It prints `string`.

**The first match wins, and the branch never falls through.** Listing a value twice does not run two
branches; the later `when` is dead for that value. If two branches should share work, give them the work in
one branch or call a shared function.

```mamba
x = 2
consider x
  when 1 then present 'one'
  when 2 then present 'two'
  when 2 then present 'second two'
  when 3 then present 'three'
```
It prints `two` only.

**`bail` inside a `consider` leaves the `consider`, not the loop around it.** Inside a loop, `when 3 then
bail` skips the rest of that iteration's `consider` and the loop carries on. To leave the loop, label it.

```mamba
seen = []
forEvery n in [1, 2, 3, 4]
  consider n
    when 3 then bail
    otherwise seen.push n
present seen
```
It prints `[ 1, 2, 4 ]`: the `4` was still visited. The fix is on [labeled loops](/docs/fancy/labeled-loops/).

## In the course

- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): `consider` as the many-roads
  branch, first with one value per `when`.
- 3.8 Everything is an expression ([/learn/3-8-everything-is-an-expression/](/learn/3-8-everything-is-an-expression/)):
  a `consider` with lists as the body of a function.

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 5
  ([Grammar](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md)), on
  `switch` and the fallthrough the compiler removes. You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [switch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch).
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)).
- Reference: [`consider` → `switch`](/docs/reference/#consider-switch-when-case-otherwise-default); the
  Basics page [consider / when](/docs/basics/consider-when/); the Fancy pages
  [consider without a subject](/docs/fancy/consider-without-subject/) and
  [labeled loops](/docs/fancy/labeled-loops/).
