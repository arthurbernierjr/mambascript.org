---
title: Tagged templates
section: docs
tier: fancy
description: Give a function the fixed text and the original values of a message separately, then use those parts to format a receipt or build a query.
sessions: [3.7, 3.18]
go-deeper: ["YDKJS: ES6 & Beyond ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md", "MDN: Template literals — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates", "Book: 04 Data Structures", "Reference: Tagged templates"]
---
# Tagged templates

A receipt says “Table 4 owes 12.5.” Only the price needs two decimal places. Once you have the whole message, how can you tell which number was the price? A **tagged template** lets your function see the fixed words and the original values before anyone joins them.

Put a function name right against a quoted string, as in `priced"Table 4 owes #{price}"`. The function is the **tag**. Its first argument is an array of text pieces. Each interpolation, the expression inside `#{}`, supplies another argument. A tag can return a string, an object or any other value.

## Syntax

| Form | What reaches the function |
|---|---|
| `tag"text #{value} more"` | The pieces `['text ', ' more']` followed by the original `value`. |
| `tag'plain text'` | One array with a single piece. Single quotes keep interpolation markers literal. |
| `tag"""…"""` | The text of a multiline string with the usual indentation removed, split at interpolations. |
| `obj.tag"…"`, `obj[key]"…"`, `pick()"…"` | The same arguments go to a method, a selected property or the function returned by `pick()`. |
| `tag "text"` | The space makes an ordinary [implicit call](/docs/fancy/implicit-calls/) with one finished string. |

For two interpolations, draw three gaps around them. Each gap contributes one text piece, even when there’s no text in it. In the JavaScript tab, `priced"Total #{price}"` becomes the native tagged template `` priced`Total ${price}` ``.

## Readable alternative

For one number, call a formatter inside an ordinary string. Compare that with a tag for a receipt where every inserted value represents money.

```mamba
money = (n :: Number) :: String -> "$#{n.toFixed 2}"
price = 12.5
fee = 1
present "Table 4 owes #{money price} plus #{money fee}"

priced = (pieces, values...) ->
  out = pieces[0]
  forEvery value, i in values
    out += money value
    out += pieces[i + 1]
  out

# fancy: tagged-templates: format only the inserted prices (https://mambascript.org/docs/fancy/tagged-templates/)
present priced"Table 4 owes #{price} plus #{fee}"
```

Both lines print `Table 4 owes $12.50 plus $1.00`. The four stays in the first piece. The loop appends each formatted price and the piece immediately after it. The final piece is empty. Try making the table number an interpolation too. The formatter treats that number as money because the tag has no rule for table numbers. For mixed data, the first form makes it easy to choose what to format.

## Examples

### Inspect the arguments

```mamba
show = (pieces, values...) ->
  {text: Array.from(pieces), values}
present show"a #{1} b #{2} c"
present show'#{1}'
```

The first result has `text: [ 'a ', ' b ', ' c' ]` and `values: [ 1, 2 ]`. The numbers still have their numeric type. In the second result, `text` contains the literal `'#{1}'` and `values` is empty. The rest parameter `values...` collects every argument following the pieces into a list.

### Change just the inserted words

```mamba
upper = (pieces, values...) ->
  out = pieces[0]
  forEvery value, i in values
    out += String(value).toUpperCase()
    out += pieces[i + 1]
  out
name = 'ada'
guild = 'night owls'
present upper"welcome #{name} of the #{guild}"
```

You get `welcome ADA of the NIGHT OWLS`. Even if a player’s name is “welcome,” the opening word of the greeting stays lowercase. Try that change. The tag never has to search the completed message for a word to replace.

### Return a query and values separately

```mamba
sql = (pieces, values...) ->
  text = pieces[0]
  forEvery value, i in values
    text += "$#{i + 1}#{pieces[i + 1]}"
  {text, values}
id = 7
status = 'paid'
present sql"""
  SELECT * FROM orders
  WHERE id = #{id} AND status = #{status}
  """
```

The `text` field contains `SELECT * FROM orders` on the first line and `WHERE id = $1 AND status = $2` on the second. The `values` field holds `[ 7, 'paid' ]`. Change `status` and see which field changes.

This example just builds a record. A database driver that supports this placeholder syntax must receive the query and its values separately to bind them. Keep column and table names in the fixed text. A tag name alone does no validation or escaping.

### Choose a tag at runtime

```mamba
show = (pieces) -> Array.from pieces
formatters = {quiet: show, loud: show}
pick = -> show
which = 'loud'
present [formatters.quiet"a", formatters[which]"b", pick()"c"]
```

The result is `[ [ 'a' ], [ 'b' ], [ 'c' ] ]`. All three expressions find the same function. The last one calls `pick` first and then uses its result as the tag.

## Where it breaks

### One space changes the first argument

```mamba
describe = (first) -> Array.isArray first
present describe "x"
present describe"x"
```

The first result is `false`. The second is `true`. The ordinary call got a string, while the tag got an array of pieces. A check with `typeof` alone would tell you only that the array is an object.

### Backticks have another job in the source

Writing `` tag`abc` `` gives [MS1132](/docs/reference/errors/#ms1132) with the fast parser. MambaScript uses backticks for [embedded JavaScript](/docs/fancy/embedded-javascript/). Use ordinary quotes for the tag, even when the JavaScript tab shows backticks.

```mamba
tag = (pieces) -> "tag saw #{pieces[0]}"
present tag"abc"
```

This prints `tag saw abc`. With no insertions there’s still one text piece to read.

### Empty pieces still count

```mamba
show = (pieces, values...) -> {text: Array.from(pieces), values}
present show"#{1}#{2}"
present show""
```

The first result has `text: [ '', '', '' ]` and `values: [ 1, 2 ]`. The second has `text: [ '' ]` and `values: []`. Filtering out empty pieces would lose the correspondence between the pieces and the values.

### Raw text belongs to the generated template

```mamba
lengths = (pieces) -> [pieces[0].length, pieces.raw[0].length]
present lengths"\\"
present lengths"\n"
```

The first result is `[ 1, 2 ]`. Two backslashes reach the generated template. JavaScript interprets them as one in the first piece and keeps both in `pieces.raw[0]`. The second result on MambaScript 2.0.4 is `[ 1, 1 ]`. Look at the JavaScript tab. The compiler already turned `\n` into a line break. The tag sees the raw text of that generated template, so it can’t recover every character of the original source.

## In the course

- [3.7 Words Instead of Symbols](/learn/3-7-words-instead-of-symbols/) introduces readable expressions inside strings.
- [3.18 Reading Your Compiled JavaScript](/learn/3-18-reading-your-compiled-javascript/) compares ordinary interpolation with a tagged message.

## Go deeper

- Kyle Simpson’s [You Don’t Know JS, ES6 & Beyond, chapter 2](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch2.md) covers tagged template literals. First edition, CC BY-NC-ND 4.0.
- Read [MDN on tagged templates](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#tagged_templates) for the JavaScript calling convention.
- Explore [Smooth MambaScript, chapter 4](/book/04-data-structures/), the [tagged template reference](/docs/reference/#tagged-templates) and [strings](/docs/basics/strings/).
