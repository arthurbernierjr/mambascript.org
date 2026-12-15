---
title: Heregex
section: docs
tier: fancy
description: Write a pattern across multiple lines, keep meaningful spaces and hashes, and interpolate fixed choices or literal labels.
sessions: [3.19]
go-deeper: ["MDN: Regular expressions — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions", "Book: 09 Regular Expressions", "Reference: Strings, ranges and regular expressions"]
---
# Heregex

A **heregex** is a regular expression between triple slashes. Use the extra room to put a rule and its explanation on the same line. A shelf label like `BK-042` has two useful parts, the department and a three-digit number. Keep the leading zero so you can print the label again.

```mamba
shelf = ///
  ^ ([A-Z]{2})   # department code
  -              # printed separator
  (\d{3}) $      # keep all three digits
///
present shelf.source
hit = shelf.exec 'BK-042'
present hit[1], hit[2] if hit?
```

The output is `^([A-Z]{2})-(\d{3})$` followed by `BK 042`. The layout and comments have gone, and the two pairs of parentheses still capture the fields in order.

## Syntax

| Form | Meaning |
|---|---|
| `/// pattern ///i` | Lay out a pattern and match without regard to case |
| `# comment` outside a character class | Ignore the rest of this line |
| `#{expression}` | Insert a value into the pattern when it is built |
| `[ ]` or `\x20` | Match one ordinary space |
| `\t`, `\s` | Match one tab, or any one whitespace character |
| `\x23` | Match a literal hash |

Between pieces, ordinary spaces and line breaks are formatting. Spaces inside a character class count. A literal tab in the pattern can also count, so use spaces to lay it out and spell a required tab as `\t`. Put the closing `///` on a new line after a comment. Anything on the same line after the comment marker belongs to the comment.

## Readable alternative

The plain regex for the shelf is short enough to read at a glance. Use the same examples to compare both versions when you change the layout.

```mamba
plain = /^([A-Z]{2})-(\d{3})$/
spread = ///
  ^ ([A-Z]{2}) -
  (\d{3}) $
///
present plain.source is spread.source
present plain.flags is spread.flags
forEvery label in ['BK-042', 'bk-042', 'BK-42']
  present label, plain.test(label), spread.test label
```

The first two lines are `true`. Both forms accept only `BK-042`. Add `i` to the end of one pattern. The bodies still match, but the flags differ and the lowercase example now separates them.

## Examples

**Build a choice from known fragments.** Two departments share a shelf. Their codes are controlled by the program.

```mamba
codes = ['BK', 'AR']
shelf = ///
  ^ (#{codes.join '|'})   # one of our two codes
  - (\d{3}) $             # fixed-width number
///i
present shelf.source, shelf.flags
present _.map ['BK-042', 'ar-010', 'ZZ-001'], (label) -> shelf.test label
```

You’ll see `^(BK|AR)-(\d{3})$ i` and `[ true, true, false ]`. The vertical bar is meant to be active pattern syntax. The parentheses keep both choices subject to the same anchors and number rule. Changing `codes` later won’t change this regex. Build it again to use the new codes.

A fixed pattern like the first shelf example compiles to a regex literal. With a runtime value like `codes.join '|'`, MambaScript builds the pattern using `RegExp`. In either case `.source` shows the body, and `.flags` shows the options.

**Keep punctuation literal.** A visiting department has the printed code `A+B`. Here the plus belongs to the label.

```mamba
code = 'A+B'
escapeCode = (text :: String) :: String -> text.replace /[.*+?^${}()|[\]\\]/g, '\\$&'
loose = /// ^ #{code} - \d{3} $ ///
exact = /// ^ #{escapeCode code} - \d{3} $ ///
forEvery label in ['A+B-042', 'AAAB-042']
  present label, loose.test(label), exact.test label
```

The rows end in `false true` and `true false`. The raw plus repeats the preceding `A`. The helper adds a backslash before each regex metacharacter for this position, between an anchor and a dash. Inserting inside a character class has different rules. If you only need to check two codes for equality, use `is` directly.

## Where it breaks

**The label lost a space.** A space in the layout disappears. A space in the value inserted later survives. The same timing explains why an inserted hash can survive as well.

```mamba
label = '# Art'
joined = /// ^ \x23 Art $ ///
printed = /// ^ \x23 [ ] Art $ ///u
inserted = /// ^ #{label} $ ///
present joined.test label
present printed.test label
present inserted.test label
present joined.test '#Art'
```

The results are `false`, `true`, `true` and `true`. In a plain regex you can write `/# Art/` directly. In a heregex `\#` and a backslash followed by a space work without Unicode mode, but those escapes are invalid with `u` or `v`. The hex forms `\x23` and `\x20` work across these modes.

**A flag changed what the dots match.** Compare a line break and an emoji.

```mamba
present /// ^ a . b $ ///.test 'a\nb'
present /// ^ a . b $ ///s.test 'a\nb'
present /// ^ . $ ///.test '😀'
present /// ^ . $ ///u.test '😀'
```

The results are `false`, `true`, `false` and `true`. The `s` flag allows a dot to cross a line break. The `u` flag lets a dot consume a whole Unicode code point. This emoji uses two UTF-16 code units.

Both literal forms recognize `d g i m s u v y`. The JavaScript runtime must also support the option. Use each letter only once and choose at most one of `u` and `v`. Duplicate flags such as `gg` can produce MS1017. An unknown letter may instead be reported as an unexpected token after the closing slashes.

## In the course

[3.19 Regular Expressions](/learn/3-19-regular-expressions/) tests a one-line command pattern and its commented equivalent against the same inputs.

## Go deeper

- MDN’s [regular expressions guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) and [flag reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/flags)
- Smooth MambaScript, [chapter 9, Regular Expressions](/book/09-regular-expressions/)
- [Strings, ranges and regular expressions](/docs/reference/#strings-ranges-and-regular-expressions), [Regular expressions](/docs/hard-parts/regular-expressions/) and [Strings](/docs/basics/strings/)
