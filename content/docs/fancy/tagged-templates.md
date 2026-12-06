---
title: Tagged templates
section: docs
tier: fancy
description: Glue a string to a function name and the function receives the text in pieces, with every interpolated value handed over separately, so it can escape, translate or format them before they are joined.
sessions: [3.7, 3.18]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Template literals — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates", "Book: 04 Data Structures", "Reference: Tagged templates"]
---
# Tagged templates

A *tagged template* is a string written directly after a value, with no space between them:
`upper"hello #{name}"`. Instead of building the string, MambaScript calls the value (the *tag*) with the
fixed pieces of text and, after them, each interpolated value on its own. The tag decides what to do:
upper-case the values, escape them for HTML, turn them into database placeholders, or build an object
instead of a string. It is a small feature with a large reach, and it is easy to miss when reading,
because the only signal is the missing space.

> **If you already know JavaScript:** `upper"hello #{name}"` compiles to the tagged template literal
> `` upper`hello ${name}` ``. The tag receives the same `strings` array (with its `raw` property) and the
> same `...values`.

## Syntax

| Form | Meaning |
|---|---|
| `tag"text #{value} more"` | call `tag` with `strings` (`['text ', ' more']`, plus `strings.raw`) and then `value` |
| `tag'plain text'` | single quotes work too; there is nothing to interpolate, so `strings` has one piece |
| `tag"""` … `"""` | a heredoc tag: indentation is stripped exactly as for a plain heredoc |
| `obj.tag"…"`, `obj[key]"…"`, `f()"…"` | the tag may be a member, an index or the result of a call |
| `tag "text"` (with a space) | not a tag: an ordinary call with one string argument |

Inside the tag, `strings` always has one more piece than there are values, even when a piece is empty:
`tag"#{a}#{b}"` gives `strings` of `['', '', '']` and two values.

## Readable alternative

Most of the time a plain interpolated string, or a named function taking the finished string, says the same
thing and everybody can read it. Reach for a tag when the function needs the *values separately* from the
text around them.

```mamba
money = (n) -> "$#{n.toFixed 2}"
price = 12.5
present "Jollof costs #{money price}"

# fancy: tagged-templates: priced"…" receives the text pieces and the numbers apart, and formats the numbers (https://mambascript.org/docs/fancy/tagged-templates)
priced = (strings, values...) ->
  out = ''
  forEvery piece, i in strings
    out += piece
    out += money values[i] if i < values.length
  out
present priced"Jollof costs #{price}"
```
Both lines print `Jollof costs $12.50`. The agent skill writes the comment above whenever it uses a tag.

## Examples

```mamba
show = (strings, values...) -> {strings: Array.from(strings), raw: Array.from(strings.raw), values}
present show"a #{1} b #{2} c"
```
It prints `{ strings: [ 'a ', ' b ', ' c' ], raw: [ 'a ', ' b ', ' c' ], values: [ 1, 2 ] }`: three pieces of
text around two values.

```mamba
upper = (strings, values...) ->
  out = ''
  forEvery piece, i in strings
    out += piece
    out += String(values[i]).toUpperCase() if i < values.length
  out
name = 'ada'
guild = 'night owls'
present upper"welcome #{name} of the #{guild}"
```
It prints `welcome ADA of the NIGHT OWLS`. Only the interpolated values are shouted; the fixed text is left
alone, which a plain string could not do.

```mamba
sql = (strings, values...) ->
  text = strings.reduce ((query, piece, i) -> query + piece + (if i < values.length then "$#{i + 1}" otherwise '')), ''
  {text, values}
id = 7
status = 'paid'
present sql"""
  SELECT * FROM orders
  WHERE id = #{id} AND status = #{status}
  """
```
It prints `{ text: 'SELECT * FROM orders\nWHERE id = $1 AND status = $2', values: [ 7, 'paid' ] }`. The
values never touch the query text, which is how a database library keeps user input from being read as a
command. The heredoc lost its indentation as usual.

```mamba
show = (strings, values...) -> Array.from strings
formatters = {quiet: show, loud: show}
pick = -> show
which = 'loud'
present [formatters.quiet"a", formatters[which]"b", pick()"c"]
```
It prints `[ [ 'a' ], [ 'b' ], [ 'c' ] ]`: a member, an index and a call result can all be tags.

## Where it breaks

**A space turns the tag into a call.** `f "x"` is `f` called with the string `'x'`; `f"x"` is `f` called
with a `strings` array. The two look alike and behave differently, which is the main reason the agent skill
comments every tag.

```mamba
describe = (first) -> typeof first
present describe "x"
present describe"x"
```
It prints `string` and then `object`: the second call received the array of pieces.

**Backticks are not templates.** `` tag`abc` `` is a syntax error with a hint (MS1132), because in
MambaScript a backtick literal is [embedded JavaScript](/docs/fancy/embedded-javascript/). Write the string
with double quotes.

```mamba
tag = (strings) -> "tag saw #{strings[0]}"
present tag"abc"
```
It prints `tag saw abc`. The same line with backticks around `abc` stops the compiler with MS1132 and the
hint to write `tag"…"`.

**Adjacent values leave empty pieces behind.** A tag that joins `strings` and `values` by index must not
skip empty strings: `tag"#{1}#{2}"` has three pieces, two of them empty.

```mamba
show = (strings, values...) -> {strings: Array.from(strings), values}
present show"#{1}#{2}"
present show""
```
It prints `{ strings: [ '', '', '' ], values: [ 1, 2 ] }` and then `{ strings: [ '' ], values: [] }`: even
the empty template has one piece.

**`raw` keeps the backslashes.** A tag that needs the text exactly as typed reads `strings.raw`; the cooked
`strings` have already turned `\\` into one backslash.

```mamba
show = (strings) -> [strings[0], strings.raw[0]]
present show"back\\slash"
```
It prints `[ 'back\\slash', 'back\\\\slash' ]`: the cooked piece holds one backslash, the raw piece holds
two.

## In the course

- 3.7 Words instead of symbols ([/learn/3-7-words-instead-of-symbols/](/learn/3-7-words-instead-of-symbols/)):
  strings and interpolation, where the tag form is first mentioned as the one to look up here.
- 3.18 Reading your compiled JavaScript ([/learn/3-18-reading-your-compiled-javascript/](/learn/3-18-reading-your-compiled-javascript/)):
  the compiled tagged template is the one place `#{}` becomes `${}`.

## Go deeper

- You Don't Know JS: ES6 & Beyond, chapter 2 "Syntax" (tagged template literals) —
  https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md. You Don't Know JS by
  Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [Template literals, tagged templates](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates).
- Smooth MambaScript, chapter 04 Data Structures ([/book/04-data-structures/](/book/04-data-structures/)):
  strings and the functions that take them apart.
- Reference: [Tagged templates](/docs/reference/#tagged-templates); Basics:
  [Strings](/docs/basics/strings/).
