---
title: Indentation
section: docs
tier: basics
description: Use indentation to decide which lines run together, where a block ends and how a long expression continues.
sessions: [3.1]
go-deeper: ["YDKJS: Types & Grammar ch5 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md", "MDN: Lexical grammar — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar", "Book: 02 Basic MambaScript"]
---
# Indentation

When a cart is empty, should the shop print a receipt? What about a closing message? In MambaScript you can answer both questions by looking at the left edge of each line. A **block** is a group of lines that belongs to a function, condition or loop. Indent to enter a block. Move back to the previous level to leave it.

> **If you already know JavaScript:** The compiler uses indentation to place braces around a block. Most statements end at a newline. A leading dot can continue the same expression.

## Syntax

Start top-level lines at the left margin. Use two spaces for each new level. Other widths work when the lines agree. Blank lines and comment-only lines leave the current level alone.

| What you want | Where the next line goes |
|---|---|
| Run several steps after `if ready`, `forEvery item in cart` or a function arrow `->` | One level deeper |
| Run a second step in the same block | Directly under the first step |
| Finish one or more blocks | Back to an earlier indentation level |
| Give a key like `price:` a nested object | Indent its fields under the key |
| Pass an object to a call without braces | Indent the key and value pairs under the call |
| Continue a method chain | Begin the next line with a dot |
| Continue a sum after `+` | Keep the next operand at the same level as the line ending in `+` |
| Split a list or call over several lines | Open `[` or `(`, indent the items and line the closing bracket up with the start |

For a single short action, `if ready then serve()` keeps the body on the same line. Use a block when you want to see which steps depend on the condition.

## Examples

### Follow a receipt through three levels

```mamba
receipt = (cart) ->
  if cart.length > 0
    present "Receipt"
    forEvery item in cart
      present item
  present "Thank you"

receipt ["tea", "cake"]
receipt []
```

The first call prints `Receipt`, `tea`, `cake` and `Thank you` on separate lines. The second prints only `Thank you`. That last print lines up with `if`, so it runs once per call, even for an empty cart. The two calls themselves start at the left margin, outside the function.

### Continue a calculation

```mamba
subtotal = 8 +
4
largest = Math.max(
  8
  4
)
present subtotal, largest
```

This prints `12 8`. The plus sign still needs its second number. The open parenthesis gives the call room for a whole list of arguments. Each argument occupies a line of its own.

### Read data and a method chain

```mamba
menu =
  tea:
    tags: ["hot", "iced"]
  cake:
    tags: ["sweet"]

labels = menu.tea.tags
  .map((tag) -> tag.toUpperCase())
  .join(" / ")
present labels
```

This prints `HOT / ICED`. The two `tags` lists belong to different items because `cake` lines up with `tea`. The leading dots extend one expression. Each closing parenthesis finishes a method call before the next dot.

## Where it breaks

**Start with the line above the error.** If an ordinary statement like `present 1` is followed by a more deeply indented `present 2`, the default parser reports MS1101. Align the two statements. A call split after a comma can also be confusing. Put the arguments inside parentheses as in the `Math.max` example.

**Check which levels are open.** If a block starts four spaces in from the left margin, stepping back to two spaces skips the only valid outer level. The default parser reports MS1021. Choose four spaces to stay inside or zero to leave. Convert tabs to spaces if the lines look aligned but still fail.

**Check what needs to follow.** Indenting the `4` under `8 +` gives MS1107. Align it with `subtotal` or write the sum on one line. An `if` followed only by a comment has the opposite problem. It needs a real body (MS1119). The PEG parser may report a general syntax error in these cases.

## Your turn

Move `present "Thank you"` two spaces to the right so it lines up with `forEvery`. Predict the output for each cart, then run both calls. Move the line two more spaces so it lines up with `present item`. How many times does the message appear now?

**Check your answer.** The first change prints the message once after the cake and skips it for the empty cart. The second prints it after each item, twice in total. The only change was which block owned the line.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) asks you to write an NPC’s dialogue. Align the final message with its condition if every player should see it.

## Go deeper

- [Grammar](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/ch5.md), chapter 5 of *You Don't Know JS: Types & Grammar* by Kyle Simpson, CC BY-NC-ND 4.0.
- [Lexical grammar on MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar)
- [Basic MambaScript](/book/02-basic-mambascript/) in *Smooth MambaScript*
- [Implicit calls](/docs/fancy/implicit-calls/) and [sequences](/docs/fancy/sequences/)
- [Indentation and lines](/docs/reference/#indentation-and-lines) and [error messages](/docs/reference/errors/)
