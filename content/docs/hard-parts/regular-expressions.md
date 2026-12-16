---
title: Regular expressions
section: docs
tier: hard-parts
description: Choose a pattern and a matching method, read captures and positions, and check how flags change repeated searches.
sessions: [3.3, 3.19, 4.3, 10.1]
go-deeper: ["MDN: Regular expressions guide — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions", "MDN: RegExp — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp", "Book: 09 Regular Expressions"]
---
# Regular expressions

A regular expression describes text to find. The method you call determines what you get back. Given `'A7 B12'`, you might need to know whether there’s a number, collect both numbers, or keep each number beside its letter. Start with the shape of the answer.

```mamba
row = 'A7 B12'
present /\d/.test row
present row.match /\d+/g
hits = Array.from row.matchAll /([A-Z])(\d+)/g
present _.map hits, (hit) -> [hit[1], Number hit[2]]
```

You get `true`, `[ '7', '12' ]` and `[ [ 'A', 7 ], [ 'B', 12 ] ]`. Matched digits are strings until you convert them.

**Running the examples.** The match examples use the standard library to turn captures into rows. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

Write a pattern between slashes and put flags after the last slash. The slash in `total / count` means division. A [heregex](/docs/fancy/heregex/) uses triple slashes and lets you lay out a pattern with comments. Both forms use the JavaScript regex engine.

| Piece | Meaning |
|---|---|
| `\d`, `\w`, `\s` | ASCII digit, word character, whitespace including line breaks |
| `\D`, `\W`, `\S` | One character outside the corresponding set |
| `.` | Any character except a line terminator by default |
| `[a-z]`, `[^,]` | One lowercase ASCII letter, one character other than a comma |
| `*`, `+`, `?` | Zero or more, one or more, zero or one of the preceding piece |
| `{3}`, `{2,}`, `{2,4}` | Exactly three, at least two, two through four |
| `*?`, `+?`, `??` | Prefer the smallest count that lets the rest match |
| `^`, `$`, `\b` | Start, end, boundary between word and nonword positions |
| `(x)`, `(?:x)`, `(?<key>x)` | Capture, group without a capture, named capture |
| `\1` | Match the text captured by group one |
| `(?=x)`, `(?!x)` | Require or rule out what follows, without consuming it |
| `(?<=x)`, `(?<!x)` | Require or rule out what precedes this position |
| `a\|b` | Choose either branch |

By default `\w` covers ASCII letters, digits and underscore. It misses many letters in people’s names. Unicode-aware case folding can add characters when combined with `i`. Use `\p{L}` in Unicode mode to ask specifically for a Unicode letter.

| Flag | Effect |
|---|---|
| `i` | Ignore case during comparison |
| `g` | Search globally with string methods, or keep a cursor across individual `test` and `exec` calls |
| `y` | Match only at the cursor |
| `m` | Let `^` and `$` match at line boundaries as well |
| `s` | Let a dot match line terminators too |
| `d` | Add ranges for the match and captures to individual match results |
| `u` | Interpret the pattern in Unicode mode and consume code points |
| `v` | Use Unicode sets mode, with additional character class operations |

Use each flag at most once. Choose at most one of `u` and `v`. The runtime executing your code must support the flags and syntax you choose.

## Examples

**Extract fields and positions.** An unnumbered label from the archive shouldn’t stop the whole import. Leave a missing result for the caller to handle.

```mamba
seat = /^(?<section>[A-Z])-(?<number>\d{2})$/d
readSeat = (label :: String) ->
  hit = seat.exec label
  return nothing unless hit?
  {section, number} = hit.groups
  [start, end] = hit.indices.groups.number
  {section, number, start, end}

present readSeat 'B-07'
present readSeat 'old B-07'
```

The first result is `{ section: 'B', number: '07', start: 2, end: 4 }`. The second is `null`. The digit range starts at offset 2 and stops **before** 4. Offsets count UTF-16 code units. Keeping `'07'` as text preserves the leading zero on the ticket.

**Transform matches.** A replacement template can reuse captures by number or name. A callback can compute the new text.

```mamba
present 'Ada Finch'.replace /(\w+) (\w+)/, '$2, $1'
present 'B-07'.replace /(?<row>[A-Z])-(?<seat>\d+)/, '$<row> / $<seat>'
present 'A7 B12'.replace /([A-Z])(\d+)/g, (wholeMatch, row, digits) ->
  "#{row}-#{digits.padStart 2, '0'}"
```

The lines are `Finch, Ada`, `B / 07` and `A-07 B-12`. The callback receives the entire match first, then captures, then the offset and input, followed by the named groups object when present. The first parameter keeps the later arguments in their proper places. Leave `_` available for library calls. In templates, `$&` inserts the whole match and `$$` inserts a dollar sign.

## Reading a pattern

Compare the first closing bracket with the last. A **greedy** quantifier tries the largest count first. A **lazy** one tries the smallest first. Both can reconsider that count if the rest of the pattern fails.

```mamba
log = '[red][blue]'
present log.match /\[.*\]/g
present log.match /\[.*?\]/g
present log.match /\[[^\]]*\]/g
present 'A-07 B-12'.match /(?<=-)\d+/g
present /^([a-z]+) \1$/.test 'echo echo'
```

The greedy pattern finds one string, `'[red][blue]'`. The next two find `'[red]'` and `'[blue]'`. The third pattern forbids a closing bracket inside the repeated part. That directly expresses the stopping rule. The lookbehind checks for a preceding dash while returning only `'07'` and `'12'`. The last test prints `true` because the second word repeats the first.

Parentheses also control where a choice ends. `/^red|blue$/` permits any text starting with `red` or ending with `blue`. To require exactly one of those words use `/^(?:red|blue)$/`. The group keeps the choice inside both anchors without using a capture slot.

## The methods

| Call | Result |
|---|---|
| `re.test text` | Boolean |
| `re.exec text` | One match with captures and `index`, or `nothing` |
| `text.match re` | Without `g`, one match with captures. With `g`, a list of whole matches. Either returns `nothing` if none match |
| `text.matchAll re` | Iterator of individual matches, empty on failure. A regex argument needs `g` |
| `text.replace re, value` | New string with the first match replaced, or all matches with `g` |
| `text.split re` | List of fields with captured parts of the separator included |

```mamba
present 'A,B C'.split /[, ]/
present 'A,B C'.split /([, ])/
present 'empty'.match(/\d+/g) ? []
```

The first split gives `[ 'A', 'B', 'C' ]`. The second gives `[ 'A', ',', 'B', ' ', 'C' ]`. The fallback supplies `[]` so you can iterate even when no digits were found.

**Build a pattern from text.** A string literal gets read once before the regex engine sees it. Write two backslashes to pass one through. Interpolating a label requires a separate decision about which characters should have special meaning.

```mamba
number = make RegExp '^\\d+$'
present number.test '42'
escapeLabel = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
label = 'B(7).'
pattern = make RegExp "^#{escapeLabel label}$"
present pattern.test 'B(7).'
present pattern.test 'B7x'
```

This prints `true`, `true` and `false`. The helper quotes special characters for a whole label between these anchors. For plain equality, compare the strings directly. For other insertion points use a dedicated escaper such as `RegExp.escape` where available. In a slash-delimited literal, escape the delimiter too, as in `/a\/b/`.

### What can the pattern actually promise?

The guild wants a quick check before accepting an email address. Write down your prediction for a blank string, a name with two at signs and a name with a one-letter domain.

```mamba
looksLikeEmail = (value) ->
  return no unless typeof value is 'string'
  /^[^@\s]+@[^@\s]+$/.test value.trim()

inspect = (value) -> present looksLikeEmail value
inspect value forEvery value in ['', 'a@@b', 'a@b', 'sera@example.org', nothing]
```

The results are `false`, `false`, `true`, `true`, `false`. Both sides need at least one character. Neither side can include whitespace or another at sign. The pattern has no dot rule. It also has no way to tell who owns a mailbox. [Barrier Magic](/learn/10-1-barrier-magic/) checks the input type and length separately. Which of these examples never reaches the regular expression?

## Where it breaks

**Repeating a search changes the answer.** Each `test` or `exec` with `g` or `y` uses the current `lastIndex`. A success stores the end of the match. A failure resets it to zero.

```mamba
find = /\d/g
sticky = /\d/y
forEvery pattern in [find, sticky]
  forEvery turn in [1..3]
    found = pattern.test '1a2'
    present pattern.flags, turn, found, pattern.lastIndex
```

The global search succeeds at the first digit, skips the letter to find the second digit, then fails. Its cursor reads `1, 3, 0`. The sticky search stops at the letter on turn two and starts over on turn three. Its cursor reads `1, 0, 1`. For an independent check, omit those flags or set `lastIndex` to zero first. `matchAll` makes a copy starting at the current cursor, so start with a fresh pattern for a complete scan. A zero-length `exec` match can leave a manual loop at the same position. Prefer `matchAll` for collecting a finite string’s matches.

**Checking the wrong boundary.** `/^A$/m` accepts `'A\nB'`. Leave off `m` for whole-input checks and look for pieces like `\s` that can still consume line breaks. A successful shape check alone cannot tell you whether a seat exists or a mailbox can receive mail.

**A slow near miss.** When nested repetitions can divide the same run of letters many ways, a failed search may have to reconsider a large number of choices. Replace `/^(a+)+$/` with `/^a+$/`. Limit the input before searching and keep the pattern under your control.

**Named groups have a null prototype.** Use `hit.groups.key` after checking for a match and defining the named group. Copy with `{hit.groups...}` if the next operation needs an ordinary object.

## In the course

- [3.3 The Proving Grounds](/learn/3-3-the-proving-grounds/) uses string operations to solve short problems.
- [3.19 Regular Expressions](/learn/3-19-regular-expressions/) builds and tests an arena parser.
- [4.3 The Listening Door](/learn/4-3-the-listening-door/) takes input at a server boundary.
- [10.1 Barrier Magic](/learn/10-1-barrier-magic/) revisits input validation.

## Go deeper

- MDN’s [regular expressions guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) and [RegExp reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp)
- Smooth MambaScript, [chapter 9, Regular Expressions](/book/09-regular-expressions/)
- [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions)
- [Strings](/docs/basics/strings/), [Heregex](/docs/fancy/heregex/) and [Types and coercion](/docs/hard-parts/types-and-coercion/)
