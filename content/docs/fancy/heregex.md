---
title: Heregex
section: docs
tier: fancy
description: A regular expression written between triple slashes may be spread over several lines with spaces and comments, and may have values interpolated into it, so a long pattern can be read one piece at a time.
sessions: [3.19]
go-deeper: ["MDN: Regular expressions — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions", "Book: 09 Regular Expressions", "Reference: Strings, ranges and regular expressions"]
---
# Heregex

A *regular expression* is a pattern for matching text, written between slashes: `/cats?/i` matches "cat" or
"cats" in either case. Real patterns grow long, and a long pattern on one line is unreadable by anyone,
including the person who wrote it. A *heregex* (a "here regex", after heredoc strings) is the same pattern
between triple slashes, `///…///`, where spaces and line breaks are ignored and `#` starts a comment. You
can lay the pattern out one piece per line, say what each piece is for, and interpolate values with `#{}`.
It is still a regular expression underneath, with all the subtlety that implies.

> **If you already know JavaScript:** a heregex without interpolation compiles to an ordinary regex
> literal with the whitespace and comments stripped; with interpolation it compiles to
> `RegExp('…' + value + '…', 'flags')`.

## Syntax

| Form | Meaning |
|---|---|
| `/// pattern ///flags` | a regex; whitespace between pieces is dropped |
| `# comment` inside | ignored up to the end of the line |
| `#{expr}` inside | the value is spliced into the pattern text |
| `\ ` (backslash, space) | a space that is part of the pattern |
| flags `g i m s u y d v` | every JavaScript flag is accepted, on heregexes and plain regexes alike |

## Readable alternative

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
present [plural.test('Cats'), plural.test('dog')]
```
It prints `true` and then `[ true, false ]`. The agent skill writes the comment shown above every heregex.

## Examples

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
  - (\d{2})  # month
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

## Where it breaks

**A space is not a space.** Whitespace is dropped, so `/// hello world ///` matches "helloworld". A space
that belongs in the pattern can be written `\ ` for a literal space or `\s` for any whitespace character.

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
escape = (text) -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
raw = 'a.b'
loose = ///^ #{raw} $///
exact = ///^ #{escape raw} $///
present [loose.test('axb'), exact.test('axb'), exact.test('a.b')]
```
It prints `[ true, false, true ]`: the unescaped `.` matched any character.

**Every flag works, and only real flags.** `s` lets `.` cross a line break, `u` reads Unicode code points,
`d` records match indices; an unknown letter after the closing slashes is MS1017.

```mamba
present [///a . b///.test('a\nb'), ///a . b///s.test('a\nb'), ///^ . $///u.test('😀')]
```
It prints `[ false, true, true ]`.

## In the course

- 3.19 Regular expressions ([/learn/3-19-regular-expressions/](/learn/3-19-regular-expressions/)): patterns
  from the first `/…/` to a commented heregex with interpolation.

## Go deeper

- MDN: [Regular expressions guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
  and the [flags](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/flags).
- Smooth MambaScript, chapter 09 Regular Expressions ([/book/09-regular-expressions/](/book/09-regular-expressions/)).
- Reference: [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions);
  Hard Parts: [Regular expressions](/docs/hard-parts/regular-expressions/); Basics: [Strings](/docs/basics/strings/).
