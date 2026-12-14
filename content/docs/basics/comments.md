---
title: Comments
section: docs
tier: basics
description: Notes for the people reading a program, on one line or many, and the one comment the style guide asks you to write.
sessions: [3.1]
go-deeper: ["YDKJS: Get Started ch2 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md", "MDN: Lexical grammar (comments) — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar", "Book: 02 Basic MambaScript"]
---
# Comments

A comment is a note in the source that the computer ignores and a person reads. `#` starts one that runs to the end of the line; `###` on a line of its own opens a block comment that runs until the next `###`, however many lines that takes. Comments are dropped completely when the program is compiled, so they cost nothing at run time. They are for saying *why* the code is the way it is; the code itself should already say *what*.

> **If you already know JavaScript:** `#` is `//` and `### … ###` is `/* … */`; both are removed from the output rather than translated; backtick literals (embedded JavaScript) and the `__LINE__`-style macros live in the same corner of the language but are Fancy-tier features.

## Syntax

| Form | Meaning |
|---|---|
| `# text` | a comment to the end of the line |
| `code # text` | a trailing comment after code on the same line |
| `###` … `###` | a block comment, usually on its own lines |
| `"# not a comment"`, `/#tag/` | a `#` inside a string or a regular expression is just a character |
| `# fancy: <slug>: <sentence> (https://mambascript.org/docs/fancy/<slug>)` | the comment the style guide asks for above a Fancy-tier form |
| `# differs from JavaScript: …` | the comment the course corpora use where the language behaves differently on purpose |

A comment-only line does not count for indentation: it may sit at any depth without opening or closing a block.

## Examples

```mamba
# Count how many orders are still open.
open = 0
orders = [{paid: yes}, {paid: no}, {paid: no}]
forEvery order in orders
  open += 1 unless order.paid   # unpaid means open
present open
```
Prints `2`. One comment before the block says what it is for; one trailing comment explains a word that might surprise.

```mamba
###
Dues are charged monthly. The first payment is prorated,
so a member who joins mid-month pays for the days left.
###
daysLeft = 10
daysInMonth = 30
monthly = 30
present monthly * daysLeft / daysInMonth
```
Prints `10`. A block comment holds the paragraph that would not fit on one line.

```mamba
present "# this is text, not a comment"
present "#tag".match(/#\w+/)[0]
tags = [
  "hot"    # spicy dishes
  "sweet"  # desserts
]
present tags.length
```
Prints `# this is text, not a comment`, `#tag`, `2`. Inside quotes and slashes `#` is a character; trailing comments inside a list are fine.

```mamba
# fancy: labeled loops: bail rows leaves both loops at once (https://mambascript.org/docs/fancy/labeled-loops)
grid = [[1, 2], [3, 4]]
target = 3
found = nothing
rows: forEvery row, r in grid
  forEvery cell, c in row
    if cell is target
      found = [r, c]
      bail rows
present found
```
Prints `[ 1, 0 ]`. When a program uses a Fancy-tier form, the comment above it names the form, says what it does in one sentence and links its page, so the next reader learns it instead of guessing.

```mamba
# Order totals for the cafe. Prices are in dollars; quantities are whole numbers.
# A line with no quantity means one.
prices = {tea: 2.5, cake: 4.75}

lineTotal = (line) ->
  quantity = line.quantity orElse 1    # orElse keeps a real 0, `or` would not
  prices[line.item] * quantity

order = [{item: "tea", quantity: 2}, {item: "cake"}]

### Only the totals are printed; the per-line breakdown is kept for the receipt
    page, which is not written yet. ###
present (lineTotal line forEvery line in order).reduce ((a, b) -> a + b), 0
```
Prints `9.75`. A header comment states the units and the one rule a reader could not guess; a trailing comment explains a choice; a block comment records what is deliberately left out.

## Where it breaks

**A `#` inside a string does not start a comment, and `#{` in double quotes starts an interpolation.** Both are easy to misread when skimming:

```mamba
count = 3
present "#{count} items"
present '#{count} items'
present "# heading"
```
Prints `3 items`, `#{count} items`, `# heading`. If you want a literal `#{` in double quotes, escape it: `"\#{count}"`. See [Strings](/docs/basics/strings/).

**A block comment needs its closing `###`.** An unclosed one swallows the rest of the file and the compiler reports MS1014 (unclosed block comment) at the opener. Keep the closing marker on its own line so it is easy to spot.

**Comments do not survive compilation.** The compiler drops comments from generated JavaScript. Source maps, published source files and compiler diagnostics can still reveal them. Keep secrets out of comments. A note the program must carry at run time (a version, a licence banner) has to be a string value, not a comment.

**An indented comment does not open a block, and an outdented one does not close it.** This is what you want, but it means a comment cannot stand in for a body:

```mamba
ready = no
if ready
  # nothing to do yet
  present "never"
present "the if body above is only the present line"
```
Prints `the if body above is only the present line`. An `if` with only a comment under it has no body and is an error (MS1119: expected an indented block); put a real statement there, or remove the `if`.

**Comments go stale.** A comment that explains *what* a line does repeats the line and drifts out of date when the line changes. Write the *why* (a rule, a unit, a reason for an odd choice) and let the code say the what. The one comment that should always be written is the `# fancy:` line above a Fancy-tier form, because it is a link as much as a note.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)

## Go deeper

- You Don't Know JS: Get Started, chapter 2 "Surveying JS" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Lexical grammar, comments — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- Fancy Stuff: Embedded JavaScript (/docs/fancy/embedded-javascript/); Macros (/docs/fancy/macros/); Style guide (/docs/reference/style-guide/)
- Reference: Comments, embedded JavaScript and macros (/docs/reference/#comments-embedded-javascript-and-macros)
