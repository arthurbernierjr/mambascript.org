---
title: Strings
section: docs
tier: basics
description: Writing text, dropping values into it with interpolation, multi-line text with heredocs, and the everyday things you do to a string.
sessions: [3.1, 3.19]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: String — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String", "Book: 02 Basic MambaScript"]
---
# Strings

A string is a piece of text: a name, a message, the contents of a file. You write one between quotes. Double quotes let you drop a value into the text with `#{…}`, so `"hello #{name}"` becomes `hello Ava` when `name` is `"Ava"`; single quotes keep `#{…}` literal but still recognize escape sequences. Three quotes in a row start a heredoc, a block of text that can run over several lines and keeps its shape.

> **If you already know JavaScript:** `"a #{b}"` compiles to `'a ' + b`, not to a template literal; `"""…"""` heredocs strip the common indentation; a string glued to a name with no space (`tag"…"`) is a tagged template.

## Syntax

| Form | Example | Notes |
|---|---|---|
| Single quotes | `'tea'` | literal; `#{}` is just text |
| Double quotes | `"#{quantity} x #{item}"` | any expression inside `#{…}` |
| Heredoc | `"""` … `"""` (or `'''`) | multi-line; common indentation removed; quotes inside need no escaping |
| Escapes | `"\n"`, `"\t"`, `"\""`, `"\#{not interpolated}"` | the usual backslash escapes |
| Joining | `first + " " + last` | `+` with a string on either side joins text |

Everyday methods: `.length` (a property, no parentheses), `.toUpperCase()`, `.toLowerCase()`, `.trim()`, `.split ","`, `.includes "x"`, `.startsWith "x"`, `.replace "a", "b"`, `.repeat 3`, `.padStart 5, "0"`. The first UTF-16 code unit is `text[0]`. An emoji can span multiple code units. To read a slice, use `text[1..3]` (see [Arrays and slicing](/docs/basics/arrays-and-slicing/)).

## Examples

```mamba
name = "Ava"
present "hello #{name}"
present 'hello #{name}'
```
Prints `hello Ava` and then `hello #{name}`. Only double quotes interpolate.

```mamba
item = "tea"
quantity = 2
price = 2.5
present "#{quantity} x #{item} = $#{(quantity * price).toFixed 2}"
present "#{item.toUpperCase()} has #{item.length} letters"
```
Prints `2 x tea = $5.00` and `TEA has 3 letters`. Anything goes inside `#{…}`: arithmetic, method calls, even an `if`.

```mamba
receipt = """
  Night Owls Cafe
    tea      2.50
    cake     4.75
  total      7.25
  """
present receipt
```
Prints the four lines with the two-space indentation of the source removed, so the first line is `Night Owls Cafe` and the item lines keep their extra two spaces. A heredoc strips only the indentation every line shares.

```mamba
line = "  Ava, 3, Night Owls  "
[player, level, guild] = line.trim().split ", "
present player, Number(level), guild
present line.trim().toLowerCase().includes "night"
present "-".repeat 10
present "7".padStart 3, "0"
```
Prints `Ava 3 Night Owls`, `true`, `----------`, `007`. Splitting a line of text into fields and cleaning it up is most of what programs do with strings.

```mamba
players = [{name: "Ava", level: 3}, {name: "Bo", level: 12}]

row = (player) ->
  "#{player.name.padEnd 6}| level #{String(player.level).padStart 2}"

present (row player forEvery player in players).join "\n"
present "#{players.length} players, top level #{Math.max (p.level forEvery p in players)...}"
```
Prints two aligned rows, `Ava   | level  3` and `Bo    | level 12`, then `2 players, top level 12`. Building a line per record and joining them with `"\n"` is how a text table or a report is made.

## Where it breaks

**Single quotes never interpolate.** The most common string mistake is `'hi #{name}'`, which prints the braces. The compiler cannot know you meant otherwise, because sometimes you do:

```mamba
name = "Ava"
present 'hi #{name}'
present "hi #{name}"
present "literal \#{name} with a backslash"
```
Prints `hi #{name}`, `hi Ava`, `literal #{name} with a backslash`. To put a real `#{` in a double-quoted string, escape it with a backslash.

**A string plus a number joins text; a string times a number does arithmetic.** `"3" + 2` is `"32"`, `"3" * 2` is `6`. Convert on purpose:

```mamba
present "3" + 2
present "3" * 2
present Number("3") + 2
present "3" + String(2)
```
Prints `32`, `6`, `5`, `32`. When a value came in as text (from a form, a file, the command line) turn it into a number with `Number` before doing arithmetic.

**A string that spans lines without heredoc quotes keeps the line break but not the shape.** A plain double-quoted string may continue onto the next line; the newline is kept and the indentation of the continuation is dropped:

```mamba
long = "first line
second line"
present long
present long.split("\n").length
```
Prints `first line`, `second line`, `2`. Use a heredoc when the layout of the text matters.

**Strings cannot be changed in place.** Methods such as `toUpperCase()` return a string and leave the original alone:

```mamba
word = "mamba"
word.toUpperCase()
present word
word = word.toUpperCase()
present word
present word[0], word[-1], word[word.length - 1]
```
Prints `mamba`, `MAMBA`, `M undefined A`. Assign the result back to keep it, and remember that `word[-1]` is `missing`: use `word.at(-1)` or `word[-1..]` for the final code unit.

**`.length` is a property, not a method.** `name.length()` throws "not a function" when the program runs. Write `name.length`.

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.19 Regular expressions: `/re/g`, heregex with comments and interpolation (/learn/3-19-regular-expressions/)

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 2 "Syntax" (template literals) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: String — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String
- Smooth MambaScript: 02 Basic MambaScript (/book/02-basic-mambascript/)
- Fancy Stuff: Tagged templates (/docs/fancy/tagged-templates/); Heregex (/docs/fancy/heregex/)
- Reference: Strings, ranges and regular expressions (/docs/reference/#strings-ranges-and-regular-expressions)
