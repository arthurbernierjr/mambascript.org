---
title: Sequences with semicolons
section: docs
tier: fancy
description: Put two or three short statements on one line with a semicolon between them, and learn which statement the semicolon actually belongs to.
sessions: [3.1, 3.2]
go-deeper: ["MDN: Lexical grammar, automatic semicolon insertion — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion", "Book: 02 Basic MambaScript", "Reference: Indentation and lines"]
---
# Sequences with semicolons

MambaScript ends a statement at the end of its line, so you almost never type a semicolon. The one place a
semicolon has a job is between two statements that share a line: `a = 1; b = 2`. That is a *sequence*. It
is handy for a two-step helper written on one line, or a counter that bumps and then reports. It is also the
easiest way to write code that does something other than what it looks like, because the semicolon joins
statements inside the *innermost* open construct, which is often a function body you did not mean to
extend.

> **If you already know JavaScript:** `a = 1; b = 2` compiles to the same two statements on two lines.
> MambaScript has no automatic semicolon insertion to worry about; a newline always ends a statement unless
> the line ends with an operator, a bracket is still open, or the next line starts with a dot.

## Syntax

| Form | Meaning |
|---|---|
| `statement; statement` | two statements on one line, run in order |
| `f = -> step; result` | a one-line function body with two statements; the last one is returned |
| `if c then a; b` | *both* `a` and `b` are the body of the `if` |
| `when v then a; b` | both are the body of that `when` |
| `statement;` | a trailing semicolon is allowed and does nothing |
| `a;; b` | an empty statement is an error (`unexpected ';'`) |

The rule to remember: a semicolon never closes a function body or a `then` body. Whatever comes after it is
still inside.

## Readable alternative

The plain form is one statement per line. Use a sequence only when the two statements are one idea, short
enough to read as a single sentence, and inside a one-line function.

```mamba
# fancy: sequences: the semicolon joins a push and a return on one line (https://mambascript.org/docs/fancy/sequences)
push = (list, item) -> list.push item; list

# the plain form
pushPlain = (list, item) ->
  list.push item
  list

present push [1], 2
present pushPlain [1], 2
```
It prints `[ 1, 2 ]` twice.

## Examples

```mamba
a = 1; b = 2; present a + b
```
It prints `3`. Three statements, one line, run left to right.

```mamba
n = 0
step = -> n += 1; n
present [step(), step()]
```
It prints `[ 1, 2 ]`. The body of `step` is both statements; the last one, `n`, is the value returned.

```mamba
swap = (pair) -> [x, y] = pair; [y, x]
present swap [1, 2]
```
It prints `[ 2, 1 ]`. Taking the pair apart and handing back the reversed pair reads as one move.

```mamba
blueprint Stack
  constructor: -> @items = []
  push: (x) -> @items.push x; @
  pop: -> @items.pop()
s = make Stack
present s.push(1).push(2).pop()
```
It prints `2`. A method that does its work and then returns `this` so calls can be chained is the classic
place for a sequence: without the semicolon, `@items.push x` alone would return the new length.

## Where it breaks

**A semicolon after a one-line function stays inside the function.** `g = -> 1; h = -> 2` does not define
two functions in the same scope. The `;` continues the body of `g`, so `h` is assigned *inside* `g` every time `g` runs, and
outside it does not exist.

```mamba
g = -> 1; h = -> 2
present [typeof g, typeof h]

k = -> 1
m = -> 2
present [typeof k, typeof m]
```
It prints `[ 'function', 'undefined' ]` and then `[ 'function', 'function' ]`. Give each definition its own
line.

**A semicolon after `then` stays inside the body.** `if yes then present 'one'; present 'two'` runs both
prints when the condition holds and neither when it does not. The same is true after `forEvery … then` and
`when … then`.

```mamba
forEvery i in [1, 2] then present i; present 'tail'
present 'after'
```
It prints `1`, `tail`, `2`, `tail`, `after`: the word `tail` was printed inside the loop, twice, not once
after it. Put the statement that belongs outside on its own line.

**Two semicolons in a row are an error.** `a = 1;; b = 2` is rejected with `unexpected ';'`, and so is a
semicolon with nothing before it. A single trailing `;` is tolerated, but there is no reason to write one.

**A sequence hides the postfix form's target.** `x = 5; present x if x > 3; present 'end'` works, and the
`if` guards only `present x`, but the reader has to work out where each statement starts and ends. The
style guide's rule is one idea per line, and a sequence counts as one idea only when the line is a one-line
function body.

## In the course

- 3.1 Mana Basics ([/learn/3-1-mana-basics/](/learn/3-1-mana-basics/)): where a statement ends, and why
  you do not type semicolons.
- 3.2 Spell Crafting ([/learn/3-2-spell-crafting/](/learn/3-2-spell-crafting/)): one-line functions, and the
  moment a second statement wants to join them.

## Go deeper

- MDN: [Automatic semicolon insertion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion),
  the rule the compiled output has to live with and the source never does.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  statements, expressions and lines.
- Reference: [Indentation and lines](/docs/reference/#indentation-and-lines); the Basics page
  [Indentation](/docs/basics/indentation/); [the style guide](/docs/reference/style-guide/) on one idea
  per line.
