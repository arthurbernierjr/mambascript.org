---
title: when lists
section: docs
tier: fancy
description: Group several choices under one branch, trace the first match and decide when to use an array instead.
sessions: [3.1, 3.8]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: switch — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch", "Book: 02 Basic MambaScript", "Reference: consider → switch"]
---
# when lists

The commands `'quit'` and `'exit'` both close a menu. In a `consider` with a subject, one `when` can handle both commands. Separate the alternatives with commas and write the action once. This is a **when list**.

> **If you already know JavaScript:** Each alternative becomes a case label in a switch. The labels share a body. After the chosen body runs, execution cannot fall through to the next branch.

## Syntax

| Form | What it means |
|---|---|
| `consider command` | Evaluate the subject once |
| `when 'quit', 'exit' then 'close'` | Choose the same result for either exact match |
| `when a, b` followed by an indented block | Run several steps for either value |
| `when f(), g()` | Try the first result and call `g` only if needed |
| `otherwise fallback` | Choose a result when no value matched |

Use a list for a few fixed alternatives that share an action. Comparison is strict. The number `2` and the text `'2'` are separate choices. When a rule asks a question such as whether a value falls in a range, use [consider without a subject](/docs/fancy/consider-without-subject/).

## Readable alternative

If the choices already live in an array, ask whether the input is `in` that array. This keeps the choices in one place when several parts of a program use them.

```mamba
exits = ["quit", "exit"]
action = (command) ->
  if command in exits then "close" otherwise "stay"

present action "quit"
present action "help"
```

This prints `close`, then `stay`. Adding another exit command to the array updates the membership test.

## Examples

### Group commands by action

```mamba
action = (command) ->
  consider command
    when "quit", "exit" then "close"
    when "help", "?"
      present "Showing commands"
      "stay"
    otherwise "unknown"

forEvery command in ["exit", "?", "EXIT"]
  present action(command)
```

You see `close`, `Showing commands`, `stay` and `unknown`. The question mark selects the whole indented body. Its first line prints a message and its last expression returns the result to the loop. Uppercase `"EXIT"` has no exact match.

### Watch the first match stop the search

```mamba
probe = (value) ->
  present "trying #{value}"
  value

result = consider probe(2)
  when probe(1), probe(2), probe(3) then "small"
  when 2, 4 then "even"
  otherwise "other"
present result
```

This prints `trying 2`, `trying 1`, `trying 2`, then `small`. The first message comes from reading the subject. The next two come from checking choices. Once the second choice matches, the program skips `probe(3)` and the later branch that also lists `2`.

## Where it breaks

**An array counts as one choice.** With `consider command`, the line `when exits` compares the subject with the array itself. It cannot match a string inside the array. Spreading it as `when exits...` fails to compile. Use `command in exits` as in the first example.

**Repeated values can hide a branch.** In the probe example, `4` still reaches the second branch, but `2` always chooses the first. If you want two actions for one input, put both in a single indented body.

**A plain `bail` inside a `consider` statement exits that decision.** If the decision sits in a loop, the loop can still visit the next item. Use [labeled loops](/docs/fancy/labeled-loops/) when you need to leave the surrounding loop.

## Your turn

Change only the subject in the probe example to `probe(4)`. Predict all the messages before you run it. Then try `probe("2")`. The first message looks familiar. Does the result match the original?

**Check your answer.** For `4` the trace visits `4`, `1`, `2` and `3`, then prints `even`. For `"2"` it visits the text `"2"` followed by the numbers `1`, `2` and `3`, then prints `other`. Interpolation displays the same digit for the text and number, but strict comparison keeps them distinct.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces a dialogue choice using `consider`.
- [3.8 Everything Is an Expression](/learn/3-8-everything-is-an-expression/) shows how a function returns the value of a branch.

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
