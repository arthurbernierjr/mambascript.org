---
title: Fancy Stuff
section: docs
tier: fancy
description: The powerful forms that are harder to read, each with its plain alternative and the comment the agent skill writes above it.
---
# Fancy Stuff

Fancy Stuff is the tier of forms that do a lot in little space: a condition after the statement it
guards, a chain of `?.` that survives a missing value anywhere along it, a loop that collects its results
in one line, a `yield` used as a value, a label that leaves two loops at once. They are all part of the
language and all compile to ordinary JavaScript. They are here, apart from the Basics, because the
readable form exists for every one of them, and the [style guide](/docs/reference/style-guide/) says to
prefer it unless the fancy form reads as one sentence.

These pages are 500 to 900 words plus examples. Each one adds a section the other tiers do not have,
**Readable alternative**, which shows the plain form side by side with the fancy one and the exact comment
the MambaScript agent skill writes above a fancy form so the next reader learns it instead of guessing:

```mamba
grid = [[1, 2], [3, 4]]
target = 3
# fancy: labeled-loops: bail rows leaves both loops at once (https://mambascript.org/docs/fancy/labeled-loops)
rows: forEvery row, r in grid
  forEvery cell, c in row
    if cell is target
      present "found at row #{r}, column #{c}"
      bail rows
present 'search over'
```
It prints `found at row 1, column 0` and then `search over` (a labeled loop needs a line after it, or
it is read as an object; the page explains). The comment names the page, says what the line does, and links
here, which is the whole rule: a fancy form may be used when it is the right tool, and it gets a comment.

## The pages

| Page | One line |
|---|---|
| [Postfix forms](/docs/fancy/postfix-forms/) | `action if c`, `action while c`, `action forEvery x in xs`; stacking, and the brace-less object trap |
| [Implicit calls](/docs/fancy/implicit-calls/) | calls without parentheses across lines, trailing implicit objects, callbacks as the last argument |
| [Soak chains](/docs/fancy/soak-chains/) | `a?.b?.c`, `a?[i]`, `f?()`, `?=` and `orElse` together |
| [Comprehensions](/docs/fancy/comprehensions/) | nested, filtered and stepped collecting loops; key-value loops as statements; `from` |
| [Slices](/docs/fancy/slices/) | `list[1..3]`, open and negative ends, slices as copies, `splice` to change in place |
| [Chained comparisons](/docs/fancy/chained-comparisons/) | `1 < x < 10`, mixed and negated chains, each operand evaluated once, and the `is` trap |
| [do](/docs/fancy/do/) | call a function immediately: loop capture, private scope, the module pattern |
| [yield expressions](/docs/fancy/yield-expressions/) | `yield` as an operand, inside `consider` and `attempt`, `yield from` as a value, bound generators |
| [Tagged templates](/docs/fancy/tagged-templates/) | `tag"text #{value}"`: the pieces, the raw pieces and the values |
| [Computed keys](/docs/fancy/computed-keys/) | `{[expr]: value}` in literals and patterns |
| [Labeled loops](/docs/fancy/labeled-loops/) | `name: forEvery …`, `bail name`, `keepGoing name`, and the object-versus-label reading |
| [Embedded JavaScript](/docs/fancy/embedded-javascript/) | backtick literals evaluated in place, and the few times they are the right tool |
| [Heregex](/docs/fancy/heregex/) | `///…///` regular expressions with whitespace, comments and interpolation |
| [Macros](/docs/fancy/macros/) | `__LINE__`, `__FILENAME__`, `__DATE__`, `__TIME__`, `__MAMBA_VERSION__` replaced at compile time |
| [Blueprint bodies](/docs/fancy/blueprint-bodies/) | the body runs as code: generated methods, private helpers, `@` statics |
| [Prototype patching](/docs/fancy/prototype-patching/) | `Blueprint::method = ->`, extending built-ins, `Symbol.iterator` by hand |
| [Sequences](/docs/fancy/sequences/) | several statements on one line with `;` |
| [consider without a subject](/docs/fancy/consider-without-subject/) | each `when` is a test; the first true one wins |
| [when lists](/docs/fancy/when-lists/) | `when 1, 2 then …`: several values per branch, no fallthrough |
| [Generics at call sites](/docs/fancy/generics-at-call-sites/) | `map<Int, String> list, fn`, `make Cell<Int> 5`, `Box<Int>` |
| [MambaView hardcode](/docs/fancy/mambaview-hardcode/) | compile a template once with values and helpers inlined |
| [Decision](/docs/fancy/decision/) | React elements from tag functions, without JSX |

## How to read this tier

Come here when you meet a fancy form in someone else's code, or when a Basics page says "there is a
shorter way". Read the **Readable alternative** first, then the examples, then **Where it breaks**, which
is longer on these pages than elsewhere because the forms have more edges. When you write one yourself,
copy the comment from the page. The agent skill, the prompts and every example repository on this site
follow the same rule, so a fancy form without its comment is a review finding.
