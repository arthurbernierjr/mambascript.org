---
title: Regular Expressions
subtitle: /re/g, heregex with comments and interpolation
hook: "Patterns that read like a paragraph: a heregex with comments beside each piece, interpolating the words you already have."
read: 55
artifact: "command-parser.mamba: readable patterns, escaped interpolation and adversarial cases"
docs:
  - /docs/hard-parts/regular-expressions/
  - /docs/fancy/heregex/
  - /docs/basics/strings/
say:
  - "A regex is a pattern with flags and stateful behavior in some modes."
  - "A successful pattern match is only one part of validation; anchors, captures and stateful flags change what the result means."
---

## The hook

The arena accepts a command such as “cast ember”, and your first parser splits on a space. Now the input contains extra spaces, mixed case, an empty argument and a skill name with punctuation. A regular expression can describe a text shape precisely, but only if you know whether you are matching the whole input, searching part of it or extracting groups. This workshop builds a small command grammar, then attacks it with near misses before trusting it in the game.

## The idea

A regex is a pattern with flags and stateful behavior in some modes. Anchors constrain where a match begins and ends; character classes describe accepted characters; quantifiers describe repetition; groups retain submatches. A heregex changes how you write the pattern, allowing whitespace and comments, but it does not change the runtime regex engine. Interpolated text becomes pattern text unless escaped. That is a useful feature for controlled fragments and a trap for literal user-supplied names.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Predict the results of a whole-command pattern on a valid command, a valid prefix followed by junk, an empty argument and a mixed-case command. Then test a literal skill name containing a dot and predict the difference between escaped and unescaped interpolation. Finally call a global pattern’s test method twice on the same text and inspect lastIndex. A pattern can be correct while repeated use of the same stateful object changes the result.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: regular expressions

A regular expression ("regex") is a small language for describing a shape of text: three digits, a dash, four digits; a word followed by a colon; anything between angle brackets. You write the pattern once and ask three questions with it: does this text match, where are the matches, and what should replace them? Most of the power sits in a dozen pieces that combine freely, and the tricky part is knowing how those pieces behave together. MambaScript adds one thing of its own, the *heregex*, a pattern spread across lines with comments, so that a serious pattern can be read as well as run.

> **If you already know JavaScript:** `/pattern/flags` literals, every flag (`g i m s u y d v`), named groups, lookaround, `match`/`matchAll`/`replace`/`split`/`test`/`exec` and the `lastIndex` state are JavaScript's. The heregex `///…///` strips whitespace and `#` comments and allows `#{}` interpolation; an interpolated pattern compiles to a `RegExp` call. Division and a regex literal are told apart by context, as in JavaScript.

### Syntax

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
| `///  pattern  # comment  ///flags` | heregex: whitespace and comments ignored, `#{expr}` interpolated |
| `make RegExp text, flags` | a pattern built from a string (double the backslashes) |

### Examples

```mamba
# test, match and matchAll: the three ways to ask
present /^\d{3}-\d{4}$/.test '555-1234'
present 'x=1, y=22'.match /\d+/g
present 'abc'.match /\d/g
m = 'key: value'.match /^(\w+): (\w+)$/
present m[0], m[1], m[2], m.index
named = '2024-01-31'.match(/(?<y>\d{4})-(?<mo>\d{2})-(?<d>\d{2})/).groups
present named.y, named.mo, named.d
hits = Array.from 'a=1;b=2'.matchAll /(\w)=(\d)/g
pairs = _.map hits, (hit) -> [hit[1], Number hit[2]]
present pairs
```
Prints `true`, `[ '1', '22' ]`, `null`, `key: value key value 0`, `2024 01 31` and `[ [ 'a', 1 ], [ 'b', 2 ] ]`. With `g`, `match` returns every whole match and no groups; without it, the first match with its groups and `index`; `matchAll` gives every match with groups and needs `g`.

```mamba
# replace with a template or a function
present 'John Smith'.replace /(\w+) (\w+)/, '$2, $1'
present '2024-01-31'.replace /(?<y>\d+)-(?<m>\d+)-(?<d>\d+)/, '$<d>/$<m>/$<y>'
present 'a1b22'.replace /\d+/g, (digits) -> "[#{digits.length}]"
present 'snake_case_name'.replace /_(\w)/g, (wholeMatch, letter) -> letter.toUpperCase()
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
  (?<item>[a-z]+(?:[ ]+[a-z]+)*) \s*  # words with spaces between them
  @ \s* \$ (?<price>\d+(?:\.\d{2})?) $
///i

parseLine = (line :: String) ->
  hit = lineShape.exec line.trim()
  return nothing unless hit?
  {qty, item, price} = hit.groups
  {qty: Number(qty), item: item.toLowerCase(), cents: Math.round Number(price) * 100}

lines = ['3 x Coffee @ $3.50', '2x bagel @ $2.75', 'free soup', '1 x soup @ $6']
orders = _.map lines, parseLine
present orders
good = _.filter orders, (order) -> order exists
present _.reduce good, ((sum, order) -> sum + order.qty * order.cents), 0
```
Prints the four parse results, `{ qty: 3, item: 'coffee', cents: 350 }`, `{ qty: 2, item: 'bagel', cents: 275 }`, `null`, `{ qty: 1, item: 'soup', cents: 600 }`, and then `2200`. Named groups make the destructuring read like a sentence, and the bad line becomes `nothing` rather than an exception.

### Reading a pattern

A regex is read left to right, one piece at a time, and the engine tries to make the whole thing match starting at each position in the text in turn. Four ideas cover most of what happens:

1. **Characters and classes** match one character each. `\d` is `[0-9]`, `\w` is `[A-Za-z0-9_]`, `\s` is any whitespace. A set `[aeiou]` matches one of its members; `[^…]` one character not in it. `.` matches anything but a newline.
2. **Quantifiers** repeat the piece before them: `\d+` is one or more digits, `\d{3}` is exactly three, `s?` is an optional `s`. They are *greedy*: they take as much as possible and give back only when the rest of the pattern cannot match. A trailing `?` makes them *lazy*: as little as possible.
3. **Anchors** match a position, not a character: `^` the start, `$` the end, `\b` the edge of a word. A pattern without anchors matches anywhere in the text, which is the most common cause of a validator accepting bad input.
4. **Groups** `(…)` bundle pieces so a quantifier applies to all of them, and *capture* what they matched into numbered slots (`$1`, `hit[1]`) or named ones (`(?<year>…)`, `hit.groups.year`). `(?:…)` groups without capturing. `\1` inside the pattern means "the same text group 1 matched", which is how a doubled letter (`(\w)\1`) or matching quotes (`^(['"]).*\1$`) are written. Lookaround `(?=…)`, `(?!…)`, `(?<=…)`, `(?<!…)` tests what comes next or before without including it in the match.

The flags change the rules for the whole pattern: `g` finds every match instead of the first; `i` ignores case; `m` makes `^` and `$` work at each line break; `s` lets `.` match a newline; `u` works in code points so that `/^.$/u` matches a single code point, including some emoji, and `\p{L}` means "any letter"; `y` ("sticky") matches only at `lastIndex`, the tool for tokenisers.

### The methods

`re.test text` answers yes or no. `text.match re` returns the first match as an array with groups and `index`, or every whole match with `g`, or `nothing` when there is none (guard with `? []`). `text.matchAll re` (needs `g`) returns an iterator of full match objects; `Array.from` collects them. `text.replace re, replacement` replaces the first match (every match with `g`); the replacement is a template using `$1`, `$<name>`, `$&` (the whole match) and `$$`, or a function receiving the match and its groups. `text.split re` splits at matches, and keeps the separators when the pattern has a capture group. `re.exec text` is the low-level form: it starts at zero unless `g` or `y` is set. Those flags use `lastIndex` and update it after each call.

A pattern built at run time uses `make RegExp text, flags`; backslashes in the string must be doubled (`'\\d+'`), and text that came from a user must be escaped first, or its `.` and `(` become pattern pieces:

```mamba
escapeRe = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
present make RegExp(escapeRe 'a.b').test 'axb'
present make RegExp(escapeRe 'a.b').test 'a.b'
present make RegExp("^#{escapeRe '(x)'}$").test '(x)'
```
Prints `false`, `true`, `true`.

### Where it breaks

**A `g` or `y` pattern remembers where it stopped.** A successful `test` or `exec` sets `lastIndex` to the end of the match. A failed search resets it to zero. Repeating a test on the same text can therefore change the answer. For validation, leave off `g` and `y` or reset `lastIndex` before each independent check.

```mamba
g = /a/g
present g.test 'a'
present g.test 'a'
g.lastIndex = 0
present g.test 'a'
```
Prints `true`, `false`, `true`.

**No anchors means "somewhere inside".** `/\d{3}-\d{4}/.test 'call 555-1234 now'` is `yes`. A validator needs `^…$`; with `m`, `^` and `$` match at every line, so leave off `m` to check the whole string.

**Greedy `.*` crosses boundaries.** It matches across the second `<b>` in the example above and across newlines only with `s`. Prefer a negated class (`[^<]*`) or the lazy form (`.*?`) when the stopping point is a specific character.

**`match` without `g` returns groups; with `g` it returns matches.** Code that reads `hit[1]` after a `g` match gets the second whole match, not the first group. Use `matchAll` or `exec` when you want both.

**Escaping.** `.`, `*`, `+`, `?`, `(`, `)`, `[`, `]`, `{`, `}`, `|`, `^`, `$`, `\` and `/` need a backslash in a literal; in a string handed to `make RegExp` every backslash is doubled. `escapeRe` above handles user text.

**Catastrophic backtracking.** Nested quantifiers over overlapping classes, such as `/(a+)+$/` or `/(\w+\s?)*$/`, can take exponential time on a non-matching input and freeze a server (a "ReDoS"). Anchor the pattern, keep adjacent classes disjoint, avoid quantifying a group that itself ends in a quantifier, and never run a user-supplied pattern.

**`.groups` has no prototype.** The object returned for named groups is created with a null prototype, so `toEqual` and some serialisers treat it differently from a plain object; spread it (`{hit.groups...}`) when you need an ordinary one.

**A regex in a heregex comment is not a comment in a plain regex.** `#` only starts a comment inside `///…///`; in `/…/` it matches a hash sign. Inside a heregex, write `\#` to match a literal hash, and `[ ]` to match a literal space or `\s` for any whitespace, because bare whitespace is ignored.

**Email, URL and name validators lie.** `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` is a reasonable shape check and no more; a complete address grammar is not a regex job. Validate the shape, then confirm by sending the mail.

### Reading laboratory: heregex

A *regular expression* is a pattern for matching text, written between slashes: `/cats?/i` matches "cat" or
"cats" in either case. Real patterns grow long, and a long pattern on one line is unreadable by anyone,
including the person who wrote it. A *heregex* (a "here regex", after heredoc strings) is the same pattern
between triple slashes, `///…///`, where spaces and line breaks are ignored and `#` starts a comment. You
can lay the pattern out one piece per line, say what each piece is for, and interpolate values with `#{}`.
It is still a regular expression underneath, with all the subtlety that implies.

> **If you already know JavaScript:** a heregex without interpolation compiles to an ordinary regex
> literal with the whitespace and comments stripped; with interpolation it compiles to
> `RegExp('…' + value + '…', 'flags')`.

### Syntax

| Form | Meaning |
|---|---|
| `/// pattern ///flags` | a regex; whitespace between pieces is dropped |
| `# comment` inside | ignored up to the end of the line |
| `#{expr}` inside | the value is spliced into the pattern text |
| `\ ` (backslash, space) | a space that is part of the pattern |
| flags `g i m s u y d v` | every JavaScript flag is accepted, on heregexes and plain regexes alike |

### Readable alternative

For a short pattern the plain `/…/` literal is shorter and just as clear. The heregex is for the pattern
that needs explaining, and the comments are the explanation.

```mamba
# a plain literal for a short pattern
present /^cats?$/i.test 'Cats'

# fancy: heregex: the pattern is laid out one piece per line, with comments and an interpolated word (https://mambascript.org/docs/fancy/heregex)
word = 'cat'
plural = ///
  ^ #{word}   # the word itself
  s? $        # an optional plural
///i
present [plural.test('Cats'), plural.test 'dog']
```
It prints `true` and then `[ true, false ]`. The comment explains why this pattern needs a heregex.

### Examples

```mamba
word = 'cat'
plural = ///
  ^ #{word}   # the word itself
  s? $        # an optional s
///i
present plural.source
```
It prints `^cats?$`: this is the pattern the engine actually sees, with every space and comment gone.

```mamba
email = ///
  ^ [^@\s]+     # the local part: anything but @ and whitespace
  @             # the at sign
  [^@\s]+       # the domain
  \. [a-z]{2,}  # a dot and a top-level domain
  $
///i
present (email.test addr forEvery addr in ['ada@guild.org', 'not an email'])
```
It prints `[ true, false ]`. Each line of the pattern is one idea, and the comment beside it is what a
reader needs.

```mamba
price = ///
  \$ (\d+) \. (\d{2})   # dollars, a dot, exactly two cents digits
///
present '$12.50'.match(price)[1..2]
date = ///
  ^ (\d{4})  # year
  - (\d{2}) $  # month
///
present '2026-12'.match(date)[1..2]
```
It prints `[ '12', '50' ]` and then `[ '2026', '12' ]`: the capture groups work as in any regex.

```mamba
units = ['kg', 'lb']
weight = ///^ (\d+) \s* (#{units.join '|'}) $///
present '12 kg'.match(weight)[1..2]
```
It prints `[ '12', 'kg' ]`. The list of units is interpolated into the pattern, so adding a unit means
adding to the list, not editing the pattern.

### Where it breaks

**A space is not a space.** Whitespace is dropped, so `/// hello world ///` matches "helloworld". A space
that belongs in the pattern is written `\ ` or `[ ]`. Use `\s` if a tab or line break should match as well.

```mamba
spaced = /// ^ hello \  world $ ///
present [spaced.test('hello world'), spaced.source]
```
It prints `[ true, '^hello\\ world$' ]`.

**`#` starts a comment, even when you meant the character.** To match a literal `#`, escape it: `\#`. The
same goes for `#{`, which would start an interpolation.

```mamba
hashtag = /// \# (\w+) ///
present '#mamba'.match(hashtag)[1]
```
It prints `mamba`.

**Interpolated text is pattern text, not literal text.** A value spliced in is read by the regex engine, so a
`.` or `+` in it means what it means in a pattern. Escape user-supplied text before interpolating it.

```mamba
escape = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
raw = 'a.b'
loose = ///^ #{raw} $///
exact = ///^ #{escape raw} $///
present [loose.test('axb'), exact.test('axb'), exact.test 'a.b']
```
It prints `[ true, false, true ]`: the unescaped `.` matched any character.

**Every flag works, and only real flags.** `s` lets `.` cross a line break, `u` reads Unicode code points,
`d` records match indices; an unknown letter after the closing slashes is MS1017.

```mamba
present [///a . b///.test('a\nb'), ///a . b///s.test('a\nb'), ///^ . $///u.test '😀']
```
It prints `[ false, true, true ]`.

### Reading laboratory: strings

A string is a piece of text: a name, a message, the contents of a file. You write one between quotes. Double quotes let you drop a value into the text with `#{…}`, so `"hello #{name}"` becomes `hello Ava` when `name` is `"Ava"`; single quotes skip interpolation but still process backslash escapes. Three quotes in a row start a heredoc, a block of text that can run over several lines and keeps its shape.

> **If you already know JavaScript:** `"a #{b}"` compiles to `'a ' + b`, not to a template literal; `"""…"""` heredocs strip the common indentation; a string glued to a name with no space (`tag"…"`) is a tagged template.

### Syntax

| Form | Example | Notes |
|---|---|---|
| Single quotes | `'tea'` | literal; `#{}` is just text |
| Double quotes | `"#{quantity} x #{item}"` | any expression inside `#{…}` |
| Heredoc | `"""` … `"""` (or `'''`) | multi-line; common indentation removed; quotes inside need no escaping |
| Escapes | `"\n"`, `"\t"`, `"\""`, `"\#{not interpolated}"` | the usual backslash escapes |
| Joining | `first + " " + last` | `+` with a string on either side joins text |

Everyday properties and methods include `.length` (a property, no parentheses), `.toUpperCase()`, `.toLowerCase()`, `.trim()`, `.split ","`, `.includes "x"`, `.startsWith "x"`, `.replace "a", "b"`, `.repeat 3`, `.padStart 5, "0"`. `text[0]` gives the first UTF-16 code unit. Some emoji use two or more units, so indexing can split one. Use `text[1..3]` for a slice (see [Arrays and slicing](/docs/basics/arrays-and-slicing/)).

### Examples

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

### Where it breaks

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
present "3" + String 2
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

**Strings cannot be changed in place.** Methods such as `toUpperCase` return a new string and leave the original alone.

```mamba
word = "mamba"
word.toUpperCase()
present word
word = word.toUpperCase()
present word
present word[0], word[-1], word[word.length - 1]
```
Prints `mamba`, `MAMBA`, `M undefined A`. Assign the result back to keep it, and remember that `word[-1]` is `missing`: use a slice (`word[-1..]`) or `word.at -1` for the last character.

**`.length` is a property, not a method.** `name.length()` throws "not a function" when the program runs. Write `name.length`.

### Checkpoint: command-parser

The parser accepts one verb and one alphabetic target. The dotted name is a separate test of literal interpolation. Before pressing Run, predict which examples each pattern accepts and why.

```mamba run=command-parser
commandPattern = ///
  ^ \s*
  (cast|inspect)
  \s+
  ([a-z]+)
  \s* $
///i
parseCommand = (text :: String) ->
  match = text.match commandPattern
  if match then {ok: yes, verb: match[1].toLowerCase(), target: match[2].toLowerCase()} otherwise {ok: no}
panic 'valid command rejected' unless parseCommand(' CAST ember ').target is 'ember'
forEvery text in ['', 'cast', 'dance ember', 'cast ember junk']
  panic 'invalid command accepted' if parseCommand(text).ok
escapePattern = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
name = 'a.b'
exact = ///^ #{escapePattern name} $///
panic 'literal interpolation failed' unless exact.test 'a.b'
panic 'interpolation treated dot as wildcard' if exact.test 'axb'
present 'ok: command-parser'
```

## Where it breaks

A search pattern is not automatically a validator: without anchors it may accept a valid substring inside invalid input. A dot in interpolated text means any character unless escaped. A global or sticky regex maintains lastIndex, which can surprise repeated boolean checks. Complex nested repetition can perform badly on long near matches. Keep validation patterns simple, limit input length according to the application and test failure cases as seriously as accepted commands.

## Your turn

Write a pattern for two allowed verbs and one alphabetic target, with optional surrounding whitespace but no trailing junk. Extract the verb and target only after checking that a match exists. Rewrite the pattern as a commented heregex and prove both versions accept the same fixture set. Then add a literal target containing punctuation and escape it before interpolation. Keep that literal-matching task separate from the command grammar.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Build a command parser returning a tagged success or failure record. Accept cast and inspect with a target name drawn from a documented character set. Normalize case only where your command language intends it; do not silently change a display name that should preserve spelling. Reject empty input, missing targets, unknown verbs, trailing junk and excessively long input. Keep the raw command separate from the parsed fields. Your evidence includes a table of accepted and rejected examples, a heregex with a comment beside each important piece, an escaped literal interpolation test and a repeated-test experiment showing why a global validator is inappropriate. Integrate the parser into the arena through one input handler; only validated commands may mutate game state. End Unit 3 by rerunning the game’s win, lose and restart checks, then add the parser’s contract to the README so the next unit can expose the same rules through an API.

## Side quests

Read [Regular expressions](/docs/hard-parts/regular-expressions/), [Heregex](/docs/fancy/heregex/), [Strings](/docs/basics/strings/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

String replacement calls the callback with the whole match before captured groups, so the unused first parameter is named `wholeMatch`. Binding `_` there would collide with the library namespace elsewhere in the same source. `matchAll` produces an iterator; materialize its finite matches with `Array.from`, then use `_.map` to build your records. The command tests retain invalid and unmatched input cases instead of assuming every match succeeds.

Explain whether each pattern validates a whole string or searches for a part. State which flags you chose and whether the regex object keeps progress between calls. Keep the rejected examples in your verification file. You now have a browser project and a language toolkit deep enough to move into Unit 4: the same MambaScript rules will run in Node.js, while request and persistence boundaries add new responsibilities.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
