---
title: Reference
section: docs
tier: reference
description: The lookup tables: every keyword, operator, error code, command-line flag, API member and reserved word, plus what is unsupported, what broke from 0.5, the style guide and the TypeScript comparison.
---
# Reference

Use these tables to look up syntax, check a command or understand an error. The keyword and diagnostic tables come from the compiler. The migration guides explain what to change in older programs.

## Visual guides

- [Inside the compiler](/docs/reference/inside-the-compiler/) — change the order of a calculation and explore its syntax tree.
- [How frameworks work](/docs/reference/how-frameworks-work/) — compare six ways of updating a counter and three ways of delivering HTML.
- [Inside Kofu](/docs/reference/inside-kofu/) — follow a Todo from the database to a checkbox and back.

For individual calls, open the [MambaScript guide](/docs/reference/mambascript-guide/) or the [Kofu guide](/docs/reference/kofu-guide/).

## The pages

| Page | One line |
|---|---|
| [Reference](/docs/reference/) (this page) | below this list, the long reference: every construct next to the JavaScript it compiles to, section by section |
| [Keywords](/docs/reference/keywords/) | every MambaScript word, its JavaScript and an example, generated from the syntax tables |
| [Operators](/docs/reference/operators/) | the operators and their precedence, word forms included |
| [Error messages](/docs/reference/errors/) | every diagnostic code `MS1001` to `MS4003`, its headline, why, and fix; the compiler's `See` links land here |
| [Command line](/docs/reference/cli/) | every flag of `mamba` and `mambascript` |
| [API](/docs/reference/api/) | `parse`, `compile`, `js`, `cs2js`, source maps, the two parsers, the package entry points |
| [Environment variables](/docs/reference/environment/) | `MAMBA_TYPECHECK`, `MAMBA_PARSER`, `MAMBA_MODULES`, `NODE_DISABLE_COLORS` |
| [Reserved words](/docs/reference/reserved-words/) | the names a variable cannot have, classic and new in 2.0 |
| [Unsupported features](/docs/reference/unsupported/) | the JavaScript forms the language leaves out, what the compiler says, and what to write instead |
| [Breaking changes](/docs/reference/breaking-changes/) | everything that changed from 0.5.5 that can break a program, with its fix |
| [Style guide](/docs/reference/style-guide/) | how to write MambaScript that reads well; the rules every example repository follows |
| [vs TypeScript](/docs/reference/vs-typescript/) | types, syntax, output, tooling and speed, honest about where TypeScript wins |
| [Coverage matrix](/docs/reference/coverage/) | one row per language feature: reference heading, specs, example, docs page, course session, book chapter; verification |
| [Features](/docs/reference/features/) | Examples and explanations grouped by language feature |
| [Tests](/docs/reference/tests/) | How the compiler and language tests are organized |
| [vs CoffeeScript](/docs/reference/vs-coffeescript/) | Compare syntax and behavior |
| [vs IcedCoffeeScript](/docs/reference/vs-iced-coffeescript/) | Compare asynchronous control flow |

## How to read this tier

Press the slash key to search, or jump to a topic using “On this page”. When a
compiler message ends in `See https://mambascript.org/docs/reference/errors#ms1107`, that link opens the
entry for the code with the same `Fix:` the terminal printed. When you want to know what a line compiles
to, find the construct in the long reference below or paste the line into the
[playground](/examples/playground/), which shows the JavaScript as you type.

```mamba
word = 'unless'
present "Look up #{word} in the keyword table."
```
It prints `Look up unless in the keyword table.` Check [Keywords](/docs/reference/keywords/) for its meaning and [Reserved words](/docs/reference/reserved-words/) before choosing a variable name.

## The long reference

The sections below reproduce `docs/reference.md` from the compiler repository, the file every construct
is documented in first: program structure, classes, loops, conditionals, operators, values, existence,
generators, async, errors, output, error messages, modules, types, the standard library, MambaView,
Decision, the API, the command line, environment variables and reserved words. Each heading is linkable
(`/docs/reference/#loops`), and the docs pages link into them from their **Go deeper** blocks.
