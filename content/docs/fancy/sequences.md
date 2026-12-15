---
title: Sequences with semicolons
section: docs
tier: fancy
description: Read two statements on one line and work out which ones belong to a function, condition or loop.
sessions: [3.1, 3.2]
go-deeper: ["MDN: Lexical grammar, automatic semicolon insertion — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion", "Book: 02 Basic MambaScript", "Reference: Indentation and lines"]
---
# Sequences with semicolons

A semicolon separates statements that share a line. In `a = 1; b = 2`, the program assigns `a` first and `b` second. That ordered pair of statements is a **sequence**. If the line starts a function or a `then` body, a semicolon keeps the next statement inside that body.

> **If you already know JavaScript:** Look for the closing brace in the compiled output. In `step = -> advance(); report()`, both calls appear inside the function and the function returns the result of `report()`.

## Syntax

| Form | What runs |
|---|---|
| `first(); second()` | Both calls in order |
| `f = -> first(); second()` | Both calls each time `f()` runs |
| `if ready then start(); log()` | Both calls only when `ready` is truthy |
| `when 1 then start(); log()` | Both calls in that branch of a `consider` |
| `forEvery x in xs then show(x); count()` | Both calls for each item |

Use a sequence for a short helper whose final expression gives the caller a useful result. Give each step a separate line when you need to show where a condition stops applying or where a loop ends.

## Readable alternative

A list’s `push` method returns its new length. To return the list itself, make the list the last expression in the function.

```mamba
append = (list, item) ->
  list.push item
  list

compact = (list, item) -> list.push item; list

present append [1], 2
present compact [1], 2
```

Both calls print `[ 1, 2 ]`. Each helper changes the list it receives. Neither makes a copy. Removing the final `list` from either function would give the caller the number `2`.

## Examples

### Return a label after updating a counter

```mamba
ticket = 0
issue = -> ticket += 1; "Ticket #{ticket}"
present ticket
present issue()
present issue()
```

This prints `0`, `Ticket 1` and `Ticket 2`. Defining the function leaves the counter at zero. Each call increments it before building the label.

### Find the end of a loop

```mamba
forEvery item in ["tea", "cake"] then present item; present "packed"
present "ready"
```

This prints `tea`, `packed`, `cake`, `packed`, then `ready`. The semicolon keeps the packing message inside the loop. The new line aligned with `forEvery` places the final message outside.

## Where it breaks

**A second function may be nested by accident.** In `g = -> 1; h = -> 2`, the assignment to `h` happens inside `g` when you call it. For two independent functions, start `h = -> 2` on a new line aligned with `g`.

**A condition can guard more than you expect.** If `ready` is `no`, the line `if ready then start(); log()` skips both calls. If logging must always happen, move `log()` to its own line aligned with the `if`.

**A separator needs a following statement.** In MambaScript 2.0.4, ending a file with `a = 1;` fails under both parsers, even with a final newline. The default parser reports MS1102. Two semicolons in a row, as in `a = 1;; b = 2`, also fail. Omit the punctuation at the end of a line.

## Your turn

Rewrite the packing loop with an indented body and put `present "packed"` on a line aligned with `forEvery`. Predict the output. Then replace the list with `[]` and compare the two versions.

**Check your answer.** The rewrite prints `tea`, `cake`, `packed` and `ready`. With an empty list the rewrite still prints `packed` and `ready`. The original prints only `ready`. Choose the version that matches whether you mean one message per item or one per order.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces statements and conditional blocks.
- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) introduces functions and the values they return.

## Go deeper

- MDN: [Automatic semicolon insertion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion),
  the rule the compiled output has to live with and the source never does.
- Smooth MambaScript, chapter 02 Basic MambaScript ([/book/02-basic-mambascript/](/book/02-basic-mambascript/)):
  statements, expressions and lines.
- Reference: [Indentation and lines](/docs/reference/#indentation-and-lines); the Basics page
  [Indentation](/docs/basics/indentation/); [the style guide](/docs/reference/style-guide/) on one idea
  per line.
