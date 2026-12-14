---
title: Regular expressions
section: docs
tier: hard-parts
description: Patterns that describe text, the handful of pieces that cover most jobs, the methods that apply them, the heregex that lets a pattern breathe, and the traps that make a pattern lie.
sessions: [3.3, 4.3, 10.1]
go-deeper: ["MDN: Regular expressions guide — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions", "MDN: RegExp — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp", "Book: 09 Regular Expressions"]
---
# Regular expressions

A regular expression ("regex") is a small language for describing a shape of text: three digits, a dash, four digits; a word followed by a colon; anything between angle brackets. You write the pattern once and ask three questions with it: does this text match, where are the matches, and what should replace them. Most of the power sits in a dozen pieces that combine freely, and most of the pain sits in five traps that are the same in every language. MambaScript adds one thing of its own, the *heregex*, a pattern spread across lines with comments, so that a serious pattern can be read as well as run.

> **If you already know JavaScript:** `/pattern/flags` literals, every flag (`g i m s u y d v`), named groups, lookaround, `match`/`matchAll`/`replace`/`split`/`test`/`exec` and the `lastIndex` state are JavaScript's. The heregex `///…///` strips whitespace and `#` comments and allows `#{}` interpolation; it compiles to a `RegExp` call. Division and a regex literal are told apart by context, as in JavaScript.

## Syntax

| Piece | Matches |
|---|---|
| `\d` `\w` `\s`, `\D` `\W` `\S` | a digit, a word character, whitespace; their opposites |
| `.` | any character except a newline (with `s`, newlines too) |
| `[a-z]`, `[^abc]` | one character from a set; one not in the set |
| `*` `+` `?` `{n}` `{n,}` `{n,m}` | zero or more, one or more, optional, exact and ranged counts |
| `*?` `+?` `??` | the same, but lazy (as few as possible) |
| `^` `$` `\b` | start, end, word boundary (with `m`, `^`/`$` work per line) |
| `(x)`, `(?:x)`, `(?<name>x)`, `\1` | capture, group without capturing, named capture, back-reference |
| `(?=x)` `(?!x)` `(?<=x)` `(?<!x)` | lookahead, negative lookahead, lookbehind, negative lookbehind |
| `a\|b` | either |
| `/…/g` `i` `m` `s` `u` `y` | all matches; ignore case; per-line anchors; dot matches newline; code points; sticky |
| `/// pattern ///i` | heregex: whitespace and comments ignored, `#{expr}` interpolated |
| `make RegExp text, flags` | a pattern built from a string (double the backslashes) |

## Examples

```mamba
# test, match and matchAll: the three ways to ask
present /^\d{3}-\d{4}$/.test '555-1234'
present 'x=1, y=22'.match /\d+/g
present 'abc'.match /\d/g
m = 'key: value'.match /^(\w+): (\w+)$/
present m[0], m[1], m[2], m.index
named = '2024-01-31'.match(/(?<y>\d{4})-(?<mo>\d{2})-(?<d>\d{2})/).groups
present named.y, named.mo, named.d
pairs = Array.from('a=1;b=2'.matchAll /(\w)=(\d)/g).map (hit) -> [hit[1], Number hit[2]]
present pairs
```
Prints `true`, `[ '1', '22' ]`, `null`, `key: value key value 0`, `2024 01 31` and `[ [ 'a', 1 ], [ 'b', 2 ] ]`. With `g`, `match` returns every whole match and no groups; without it, the first match with its groups and `index`; `matchAll` gives every match with groups and needs `g`.

```mamba
# replace with a template or a function
present 'John Smith'.replace /(\w+) (\w+)/, '$2, $1'
present '2024-01-31'.replace /(?<y>\d+)-(?<m>\d+)-(?<d>\d+)/, '$<d>/$<m>/$<y>'
present 'a1b22'.replace /\d+/g, (digits) -> "[#{digits.length}]"
present 'snake_case_name'.replace /_(\w)/g, (unusedMatch, letter) -> letter.toUpperCase()
present 'camelCaseName'.replace /[A-Z]/g, (letter) -> "_#{letter.toLowerCase()}"
present '  a   b  '.trim().replace /\s+/g, ' '
```
Prints `Smith, John`, `31/01/2024`, `a[1]b[2]`, `snakeCaseName`, `camel_case_name` and `a b`.

```mamba
# greedy versus lazy, and lookaround that matches position without consuming text
present '<b>x</b><b>y</b>'.match(/<b>.*<\/b>/)[0]
present '<b>x</b><b>y</b>'.match(/<b>.*?<\/b>/)[0]
present 'price: $42, cost: $7'.match /(?<=\$)\d+/g
present '1234567'.replace /\B(?=(\d{3})+(?!\d))/g, ','
present /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/.test 'Passw0rdX'
```
Prints `<b>x</b><b>y</b>`, `<b>x</b>`, `[ '42', '7' ]`, `1,234,567` and `true`. `.*` eats as much as it can and backs off only when forced; `.*?` stops at the first closing tag. The password check is three lookaheads, each scanning from the start, followed by the length rule.

```mamba
# a heregex spreads a pattern over lines with comments, and interpolates
word = 'Script'
plural = ///
  ^ #{word}   # the word itself
  s? $        # optional plural
///i
present plural.test 'scripts'
present plural.source

phone = ///
  ^ \(? (\d{3}) \)?   # area code, parentheses optional
  [\s.-]?             # separator
  (\d{3}) [\s.-]? (\d{4}) $
///
present phone.exec('(555) 123-4567')[1..3]
```
Prints `true`, `^Scripts?$` and `[ '555', '123', '4567' ]`. The whitespace and the comments vanish in the compiled pattern; what remains is exactly the one-line regex, but you can read it.

```mamba
# a realistic one: validating and tokenising order lines from a text file
lineShape = ///
  ^ (?<qty>\d+) \s* x \s*     # "3 x"
  (?<item>[a-z][a-z ]*?) \s*  # the item, lazily, so trailing spaces stay out
  @ \s* \$ (?<price>\d+(?:\.\d{2})?) $
///i

parseLine = (line) ->
  hit = lineShape.exec line.trim()
  return nothing unless hit?
  {qty, item, price} = hit.groups
  {qty: Number(qty), item: item.toLowerCase(), cents: Math.round Number(price) * 100}

lines = ['3 x Coffee @ $3.50', '2x bagel @ $2.75', 'free soup', '1 x soup @ $6']
orders = (parseLine line forEvery line in lines)
present orders
good = (order forEvery order in orders when order?)
present good.reduce ((sum, order) -> sum + order.qty * order.cents), 0
```
Prints the four parse results, `{ qty: 3, item: 'coffee', cents: 350 }`, `{ qty: 2, item: 'bagel', cents: 275 }`, `null`, `{ qty: 1, item: 'soup', cents: 600 }`, and then `2200`. Named groups make the destructuring read like a sentence, and the bad line becomes `nothing` rather than an exception.

## Reading a pattern

A regex is read left to right, one piece at a time, and the engine tries to make the whole thing match starting at each position in the text in turn. Four ideas cover most of what happens:

1. **Characters and classes** match one character each. `\d` is `[0-9]`, `\w` is `[A-Za-z0-9_]`, `\s` is any whitespace. A set `[aeiou]` matches one of its members; `[^…]` one character not in it. `.` matches anything but a newline.
2. **Quantifiers** repeat the piece before them: `\d+` is one or more digits, `\d{3}` is exactly three, `s?` is an optional `s`. They are *greedy*: they take as much as possible and give back only when the rest of the pattern cannot match. A trailing `?` makes them *lazy*: as little as possible.
3. **Anchors** match a position, not a character: `^` the start, `$` the end, `\b` the edge of a word. A pattern without anchors matches anywhere in the text, which is the most common cause of a validator accepting bad input.
4. **Groups** `(…)` bundle pieces so a quantifier applies to all of them, and *capture* what they matched into numbered slots (`$1`, `hit[1]`) or named ones (`(?<year>…)`, `hit.groups.year`). `(?:…)` groups without capturing. `\1` inside the pattern means "the same text group 1 matched", which is how a doubled letter (`(\w)\1`) or matching quotes (`^(['"]).*\1$`) are written. Lookaround `(?=…)`, `(?!…)`, `(?<=…)`, `(?<!…)` tests what comes next or before without including it in the match.

The flags change the rules for the whole pattern: `g` finds every match instead of the first; `i` ignores case; `m` makes `^` and `$` work at each line break; `s` lets `.` match a newline; `u` works in code points so that `/^.$/u` matches a single code point, including some emoji and `\p{L}` means "any letter"; `y` ("sticky") matches only at `lastIndex`, the tool for tokenisers.

## The methods

`re.test text` answers yes or no. `text.match re` returns the first match as an array with groups and `index`, or every whole match with `g`, or `nothing` when there is none (guard with `? []`). `text.matchAll re` (needs `g`) returns an iterator of full match objects; `Array.from` collects them. `text.replace re, replacement` replaces the first match (every match with `g`); the replacement is a template using `$1`, `$<name>`, `$&` (the whole match) and `$$`, or a function receiving the match and its groups. `text.split re` splits at matches, and keeps the separators when the pattern has a capture group. `re.exec text` is the low-level form: it starts at `lastIndex` when `g` or `y` is set, otherwise at the beginning.

A pattern built at run time uses `make RegExp text, flags`; backslashes in the string must be doubled (`'\\d+'`), and text that came from a user must be escaped first, or its `.` and `(` become pattern pieces:

```mamba
escapeRe = (text) -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
present make RegExp(escapeRe 'a.b').test 'axb'
present make RegExp(escapeRe 'a.b').test 'a.b'
present make RegExp("^#{escapeRe '(x)'}$").test '(x)'
```
Prints `false`, `true`, `true`.

## Where it breaks

**A `g` or `y` pattern remembers where it stopped.** A successful `test` or `exec` sets `lastIndex` to the end of the match. A failed search resets it to zero. Repeating a test on the same text can therefore change the answer. For validation, leave off `g` and `y` or reset `lastIndex` before each independent check.

```mamba
g = /a/g
present g.test 'a'
present g.test 'a'
g.lastIndex = 0
present g.test 'a'
```
Prints `true`, `false`, `true`.

**No anchors means "somewhere inside".** `/\d{3}-\d{4}/.test 'call 555-1234 now'` is `yes`. A validator needs `^…$`; with `m`, `^` and `$` match at every line, so omit `m` when validating a whole string.

**Greedy `.*` crosses boundaries.** It matches across the second `<b>` in the example above and across newlines only with `s`. Prefer a negated class (`[^<]*`) or the lazy form (`.*?`) when the stopping point is a specific character.

**`match` without `g` returns groups; with `g` it returns matches.** Code that reads `hit[1]` after a `g` match gets the second whole match, not the first group. Use `matchAll` or `exec` when you want both.

**Escaping.** `.`, `*`, `+`, `?`, `(`, `)`, `[`, `]`, `{`, `}`, `|`, `^`, `$`, `\` and `/` need a backslash in a literal; in a string handed to `make RegExp` every backslash is doubled. `escapeRe` above handles user text.

**Catastrophic backtracking.** Nested quantifiers over overlapping classes, such as `/(a+)+$/` or `/(\w+\s?)*$/`, can take exponential time on a non-matching input and freeze a server (a "ReDoS"). Anchor the pattern, keep adjacent classes disjoint, avoid quantifying a group that itself ends in a quantifier, and never run a user-supplied pattern.

**`.groups` has no prototype.** The object returned for named groups is created with a null prototype, so `toEqual` and some serialisers treat it differently from a plain object; spread it (`{hit.groups...}`) when you need an ordinary one.

**A regex in a heregex comment is not a comment in a plain regex.** `#` only starts a comment inside `///…///`; in `/…/` it matches a hash sign. Inside a heregex, write `\#` to match a literal hash, and `\s` or `[ ]` to match a space, because bare whitespace is ignored.

**Email, URL and name validators lie.** `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` is a reasonable shape check and no more; a complete address grammar is not a regex job. Validate the shape, then confirm by sending the mail.

## In the course

- 3.3 The Proving Grounds (Destructuring, copying, counting, and three problems without a net): the first string problems, where `split` and `replace` with a pattern are the right tools — /learn/3-3-the-proving-grounds/
- 4.3 The Listening Door (Create a server with Express): route paths are patterns, and request validation is the first real regex you ship — /learn/4-3-the-listening-door/
- 10.1 Barrier Magic (OWASP, Input Validation, and Secrets Management): shape checks at the edge, and why a user-supplied pattern is a denial-of-service waiting to happen — /learn/10-1-barrier-magic/
- Unit 3 addition, "Regular expressions" (`/re/g`, heregex with comments and interpolation): this page is its reading.

## Go deeper

- MDN: Regular expressions guide, and the `RegExp` reference — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp
- Smooth MambaScript, chapter 9, Regular Expressions — /book/09-regular-expressions/
- Reference: Strings, ranges and regular expressions — /docs/reference/#strings-ranges-and-regular-expressions
- Related pages: /docs/basics/strings/, /docs/fancy/heregex/, /docs/hard-parts/types-and-coercion/
