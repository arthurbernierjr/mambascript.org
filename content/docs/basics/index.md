---
title: Language Basics
section: docs
tier: basics
description: The readable core of MambaScript, the forms that read like a sentence, in the order to learn them.
---
# Language Basics

Language Basics is the tier to learn first. Every feature here is the readable form of something a program
needs: a value, a decision, a repetition, a named piece of work, a blueprint for many similar things, a
way to wait, a way to fail safely, a way to split a program into files. The words were chosen to be read
out loud (`forEvery order in orders`, `unless user exists`, `attempt` … `onFail`), so after these pages
you can read any MambaScript program even where you could not yet write it.

Each page is 600 to 1200 words plus examples, and every example is a complete program with its output.
Read them in order the first time; the later pages lean on the earlier ones. The
[course](/learn/) teaches the same material in Unit 3, so each page says which session it belongs to.

## The pages

| Page | One line |
|---|---|
| [Start here](/docs/basics/start-here/) | install, run a first program, and how the docs, the course and the book fit together |
| [Values and types](/docs/basics/values-and-types/) | the kinds of value a program holds, and the words `yes`, `no`, `nothing`, `missing` |
| [Numbers](/docs/basics/numbers/) | whole numbers, decimals, `1_000_000` separators, hex and binary, BigInt |
| [Strings](/docs/basics/strings/) | text in quotes, `"#{name}"` interpolation, heredocs that span lines |
| [Booleans](/docs/basics/booleans/) | `yes`/`no` and `on`/`off`, truthiness, `and`/`or`/`not` |
| [Variables and assignment](/docs/basics/variables-and-assignment/) | the first assignment declares; every variable belongs to its function |
| [Words instead of symbols](/docs/basics/words-instead-of-symbols/) | `is`, `isnt`, `and`, `or`, `not`, `has`, `areYouA`, `thanos`, `make` and what each becomes |
| [Comparisons](/docs/basics/comparisons/) | `is` is always strict; `<`, `>` and the simple chained form `1 < x < 10` |
| [if, unless, otherwise](/docs/basics/if-unless-otherwise/) | decisions with `then` on one line or a block below |
| [consider / when](/docs/basics/consider-when/) | one value, several cases, no fallthrough |
| [forEvery](/docs/basics/forevery/) | `in` over a list, `of` over an object's keys, `from` over anything iterable |
| [while, until, loop](/docs/basics/while-until-loop/) | repeat while a condition holds, with `bail` and `keepGoing` |
| [Ranges](/docs/basics/ranges/) | `[1..5]`, `[1...5]`, `by` steps, counting down |
| [Arrays and slicing](/docs/basics/arrays-and-slicing/) | lists, indexes, `list[1..3]` copies, the everyday array methods |
| [Objects](/docs/basics/objects/) | key-value records, with braces and without, nested |
| [Functions and defaults](/docs/basics/functions-and-defaults/) | `->`, parameters, default values, implicit return, calling without parentheses |
| [Rest and spread](/docs/basics/rest-and-spread/) | `rest...` collects, `list...` spreads, in calls, lists and objects |
| [Destructuring](/docs/basics/destructuring/) | take a value apart into names, with defaults |
| [Comments](/docs/basics/comments/) | `#` lines and `###` blocks, dropped from the output |
| [Indentation](/docs/basics/indentation/) | the rules the lexer enforces and the shapes it accepts |
| [Blueprints](/docs/basics/blueprints/) | `blueprint`, the constructor, methods, `@` for the current object |
| [inheritsFrom and super](/docs/basics/inheritsfrom-and-super/) | one blueprint built on another |
| [Structs and types](/docs/basics/structs-and-types/) | `x :: Int`, `struct`, nullable and array types, `--strict` |
| [attempt / onFail](/docs/basics/attempt-onfail/) | `attempt`, `onFail`, `regardless`, `panic` |
| [waitForIt](/docs/basics/waitforit/) | wait for a result; the function becomes async by itself; `waitForAll` |
| [Modules](/docs/basics/modules/) | `grab` and `share`, CommonJS and ES modules from the same source |
| [present and complain](/docs/basics/present-and-complain/) | printing values and warnings |
| [Standard library](/docs/basics/standard-library/) | `_`, Underscore ported to MambaScript, available when used |
| [MambaView](/docs/basics/mambaview/) | HTML from nested tag functions |
| [Command line](/docs/basics/command-line/) | `mamba` to run, compile, print and scaffold |
| [Project templates](/docs/basics/project-templates/) | `create-mamba-app`: static site, API and full-stack starters |

## How to read this tier

Run every example. Each one is a complete program: copy it into a file ending in `.mamba` and run it with
`mamba file.mamba`, or press Run on the page. Change one thing and run it again; the compiled JavaScript
beside it changes too, which is the fastest way to learn what a word does. When a page sends you to a
Hard Parts page, finish the Basics page first; the Hard Parts explain *why*, the Basics explain *how*.

```mamba
guild = ['Ada', 'Bo', 'Cy']
forEvery member, i in guild
  present "#{i + 1}. #{member}"
```
It prints `1. Ada`, `2. Bo` and `3. Cy`: a list, a loop with an index, and a string with values inside
it, which is most of what the first ten pages teach.
