---
title: consider without a subject
section: docs
tier: fancy
description: Write a consider with no value after it, so each when is a yes-or-no test and the first one that passes wins; it replaces a ladder of if and else if.
sessions: [3.1, 3.8]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: switch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch", "Book: 02 Basic MambaScript", "Reference: consider → switch"]
---
# consider without a subject

A normal `consider` names a value and each `when` offers something to compare it with. Leave the value out,
and `consider` becomes a list of tests: each `when` holds a condition that is either true or false, the
conditions are checked from the top, and the first true one picks the branch. It reads like a table of rules
("when the score is 90 or more, an A; when 80 or more, a B; otherwise an F") and it is a value, so it can sit
on the right of an `=` or be the last line of a function. The cost is that the shape looks like a value
comparison and is not one, so a reader has to notice the missing subject.

> **If you already know JavaScript:** it compiles to `switch (false) { case !(cond1): …; case !(cond2): … }`,
> a known idiom that turns `switch` into an if/else-if chain. Each `case` still ends in a `break` or a
> `return`, so there is no fallthrough.

## Syntax

```mamba fragment
consider
  when condition1 then result1
  when condition2
    several lines
    result2
  otherwise fallback
```

| Rule | What happens |
|---|---|
| tests run top to bottom | the first condition that is true picks the branch and the rest are not evaluated |
| truthiness counts | a condition is tested the way `if` tests it: `0`, `''`, `nothing` and `missing` are false |
| `otherwise` is optional | with no match and no `otherwise`, the value is `missing` |
| it is a value | `grade = consider …` and `present consider …` work |

## Readable alternative

The plain form is an `if` / `otherwise if` / `otherwise` ladder. The subject-less `consider` is the readable one
only when every branch is a single rule and the branches line up as a table.

```mamba
score = 85
# fancy: consider-without-subject: each when is a test, the first true one wins (https://mambascript.org/docs/fancy/consider-without-subject)
grade = consider
  when score >= 90 then 'A'
  when score >= 80 then 'B'
  otherwise 'F'

# the plain form
gradePlain =
  if score >= 90 then 'A'
  otherwise if score >= 80 then 'B'
  otherwise 'F'
present [grade, gradePlain]
```
It prints `[ 'B', 'B' ]`.

## Examples

```mamba
grade = (score) ->
  consider
    when score >= 90 then 'A'
    when score >= 80 then 'B'
    when score >= 70 then 'C'
    otherwise 'F'
present (grade s forEvery s in [95, 85, 72, 10])
```
It prints `[ 'A', 'B', 'C', 'F' ]`. The order of the tests is the logic: 95 passes the first test and never
reaches the second.

```mamba
n = 15
present consider
  when n % 15 is 0 then 'fizzbuzz'
  when n % 3 is 0 then 'fizz'
  when n % 5 is 0 then 'buzz'
  otherwise n
```
It prints `fizzbuzz`. The whole `consider` is the argument of `present`, because it is a value.

```mamba
order = {paid: yes, shipped: no}
status = consider
  when order.shipped then 'on its way'
  when order.paid then 'packing'
  otherwise 'waiting for payment'
present status
```
It prints `packing`. Each `when` tests a different fact about the order, which is exactly what a subject
`consider` cannot do.

```mamba
calls = []
check = (name, result) -> calls.push name; result
r = consider
  when check('first', no) then 'a'
  when check('second', yes) then 'b'
  when check('third', yes) then 'c'
present [r, calls]
```
It prints `[ 'b', [ 'first', 'second' ] ]`. The third test was never run: once a branch is chosen, the
remaining conditions are skipped, so a condition with a side effect only runs if everything above it failed.

## Where it breaks

**No match and no `otherwise` gives `missing`.** A function that ends in a subject-less `consider` with no
fallback returns `undefined` for the cases nobody listed. Add `otherwise`, even if it only panics.

```mamba
present (consider
  when no then 1)
```
It prints `undefined`.

**The tests are truthiness tests, not comparisons with anything.** `when v` with `v = 0` is false, the same
way `if v` is. When you mean "is `v` zero", say so.

```mamba
v = 0
present consider
  when v then 'truthy'
  when v is 0 then 'zero'
```
It prints `zero`.

**Forgetting the subject by accident silently changes the meaning.** `consider x` followed by `when 1`
compares `x` with `1`; `consider` followed by `when 1` tests whether `1` is true (it always is) and takes
the first branch every time. If a `consider` always picks its first branch, check the line with the keyword.

**`bail` inside a `consider` leaves the `consider`, not the loop around it.** This is true for every
`consider`; see [labeled loops](/docs/fancy/labeled-loops/) for the fix.

## In the course

- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): how a program picks a road, with
  `if` ladders first and `consider` next.
- 3.8 Everything is an expression ([/learn/3-8-everything-is-an-expression/](/learn/3-8-everything-is-an-expression/)):
  `consider` on the right side of an `=`.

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
