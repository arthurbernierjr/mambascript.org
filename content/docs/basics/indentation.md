---
title: Indentation
section: docs
tier: basics
description: How the shape of the lines tells MambaScript where a block begins and ends, where a statement stops, and how a long line continues.
sessions: [3.1]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: Lexical grammar — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar", "Book: 02 Basic MambaScript"]
---
# Indentation

In MambaScript the layout of the code is the structure of the code. The lines indented under `if ready` are what runs when `ready` is `yes`; the lines indented under `greet = (name) ->` are the function's body; stepping back out ends the block. A statement ends at the end of its line, unless the line clearly is not finished: it ends with an operator, a bracket is still open, or the next line starts with a dot. Those three rules replace braces, semicolons and `end` keywords.

> **If you already know JavaScript:** indentation compiles to braces and newlines to semicolons; a leading `.` continues a member chain; an operator at the end of a line continues the expression on the next line at the same indentation; `;` still separates statements on one line.

## Syntax

| Rule | What it means |
|---|---|
| A deeper indent opens a block | only after a line that can take one: `->`, `if`, `forEvery`, `blueprint`, `attempt`, a key with `:` and nothing after it, `then`-less headers |
| A shallower indent closes it | several blocks may close at once |
| Any width, consistently | two spaces is the convention; tabs work; never mix within a block |
| Blank and comment-only lines do not count | they may sit at any depth |
| A statement ends with its line | unless one of the next three rules applies |
| A line ending with an operator continues | the right side follows on the next line **at the same indentation** |
| A line starting with `.` continues | the method chain goes on (`.map(…)` then `.filter(…)`) |
| An open bracket continues | `(`, `[`, `{` may hold indented lines until they close |
| An implicit object may continue under its call | `server.listen` then indented `port: 3000` lines |
| `then` puts a body on the same line | `if ready then go()` |
| `;` separates statements on one line | `a = 1; b = 2` |

The first line of the file sets the base indentation; every top-level statement must start there.

## Examples

```mamba
hp = 20
if hp > 0
  present "standing"
  if hp < 50
    present "but hurt"
present "done"
```
Prints `standing`, `but hurt`, `done`. Each deeper indent is a block inside the one above; `present "done"` is back at the top.

```mamba
total = [3, 1, 2]
  .sort((a, b) -> a - b)
  .map((n) -> n * 10)
  .reduce(((sum, n) -> sum + n), 0)
present total
```
Prints `60`. Lines that start with a dot continue the chain; each callback is wrapped in parentheses so the next dot attaches to the whole call.

```mamba
sum = 1 +
2 +
3
present sum
long = Math.max(
  4
  9
  2
)
present long
```
Prints `6` then `9`. After a trailing operator the next line continues at the same indentation (not deeper); inside open parentheses the arguments may sit on indented lines without commas.

```mamba
server = {listen: (options) -> present "listening on #{options.host}:#{options.port}"}
server.listen
  port: 3000
  host: "localhost"
a = 1; b = 2; present a + b
if a is 1 then present "one" otherwise present "not one"
```
Prints `listening on localhost:3000`, `3`, `one`. An object passed to a call may continue underneath it; `;` and `then` keep short things on one line.

```mamba
menu =
  tea:
    price: 2.5
    tags: ["hot"]
  cake:
    price: 4.75
    tags: ["sweet", "baked"]

describe = (name, item) ->
  tags = item.tags
    .map((tag) -> tag.toUpperCase())
    .join("/")
  "#{name.padEnd 5} $#{item.price.toFixed 2}  #{tags}"

forEvery name, item of menu
  present describe name, item
```
Prints `tea   $2.50  HOT` and `cake  $4.75  SWEET/BAKED`. Nested data without a brace in sight, a chain continued across lines inside a function, and a loop body, all told apart by indentation alone.

## Where it breaks

**An indented line under a line that did not open a block is an error.** The compiler says exactly that (MS1101) and points at the line:

```text
app.mamba:2:3  SyntaxError  this line is indented but nothing opened a block
```

The usual cause is a call whose arguments spilled onto a new line with only a comma to carry them. A trailing comma does **not** continue an implicit call:

```mamba
f = (a, b) -> a + b
present f(
  1
  2
)
present f 1, 2
```
Prints `3` twice. Put the arguments inside parentheses, or keep them on one line.

**The right side of an operator continues at the same indentation, not deeper.** Indenting it is reported as "the right side of + is indented":

```mamba
sum = 1 +
2
present sum
```
Prints `3`. This looks odd at first; the reason is that an indented line always means "a block starts here", and `+` does not take a block. Put the whole expression on one line when it fits.

**A line between two indentation levels is ambiguous.** If a block is indented four spaces and the next line is indented two, the compiler cannot tell which block it belongs to (MS1021):

```text
app.mamba:3:3  SyntaxError  this line is indented more than the block it ends and less than the block above it
```

Line it up with one of the open blocks. Configuring your editor to insert two spaces for a tab helps keep levels consistent.

**A continued chain needs an unambiguous end to each callback.** The 2.0.2 candidate accepts this pattern without wrapping the callback. For earlier compilers, wrap it to keep the next method on the list.

```mamba
right = [1, 2, 3]
  .map((x) -> x * 2)
  .filter((x) -> x > 2)
present right
```
Prints `[ 4, 6 ]`. Wrap each callback in parentheses when the chain continues on the next line.

**Mixing tabs and spaces in one block is an error.** Two lines that look aligned may not be: a tab is one character, however wide the editor draws it. The compiler reports mixed indentation rather than guessing. Pick spaces (two is the convention) and let the editor convert tabs.

**The file may end inside a block, but a block may not be empty.** Ending the file while a function body is still open is fine. An `if` or `forEvery` with nothing indented under it (or only a comment) is an error (MS1119: expected an indented block or `then`). Put a statement there, or delete the header.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)

## Go deeper

- You Don't Know JS: Types & Grammar, chapter 5 "Grammar" (statements and expressions) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Lexical grammar — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- Fancy Stuff: Implicit calls (/docs/fancy/implicit-calls/); Sequences (/docs/fancy/sequences/); Reference: Error messages (/docs/reference/errors/)
- Reference: Indentation and lines (/docs/reference/#indentation-and-lines)
