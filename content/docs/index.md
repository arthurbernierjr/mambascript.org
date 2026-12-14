---
title: Docs
section: docs
description: The MambaScript language documentation in three tiers, Language Basics, The Hard Parts and Fancy Stuff, plus the Reference, written for a reader who has never seen JavaScript.
---
# Docs

Start with a question. How do you print a value, give a function a name or wait for a request? These pages show how to write each idea in MambaScript 2.0. You can start without knowing JavaScript. If you already use it, look for the comparison near the top of a page.

For a guided project, follow the [course](/learn/). To work through programming concepts chapter by chapter, open [Smooth MambaScript](/book/). Come back here when you want to look up one feature.

## The tiers

| Section | What you’ll find | Where to begin |
|---|---|---|
| [Language Basics](/docs/basics/) | Values, functions, loops, blueprints, modules and optional types | Read in order. Change a value in a short example and predict the result. |
| [The Hard Parts](/docs/hard-parts/) | Scope, closures, prototypes, asynchronous work, algorithms and testing | Pick the concept behind a problem you’re solving. |
| [Fancy Stuff](/docs/fancy/) | Chained conditions, comprehensions, tagged templates and other compact forms | Compare a compact expression with the longer version before choosing one. |
| [Visual guides](/docs/reference/#visual-guides) | The compiler, UI frameworks and Kofu | Follow a calculation or a click in an interactive diagram. |
| [Reference](/docs/reference/) | Keywords, operators, diagnostics, command-line options and the compiler API | Look up a word or paste an error code into search. |

## The shape of a page

Start with the summary, then read the syntax and examples. **Where it breaks** explains common mistakes. **In the course** points to lessons that use the feature, and **Go deeper** collects related reading.

The site checks MambaScript examples with both parsers in strict mode. Some excerpts need surrounding code. Examples of invalid syntax show what to avoid.

## Reading the examples

Read the program from top to bottom. `present` displays a value. The spaces before it matter. They put it inside the `if ready` block, so it runs only when `ready` is true.

```mamba
ready = yes
if ready
  present 'the docs start here'
```
It prints `the docs start here`. Change `yes` to `no` and run it again. This time the program skips the indented line.

## Where to start

- Never programmed: [Start here](/docs/basics/start-here/), then the [course](/learn/) from session 1.1,
  with the Basics pages as side quests.
- Programmed before, new to MambaScript: [Words instead of symbols](/docs/basics/words-instead-of-symbols/),
  then straight through the Basics, then [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/).
- Coming from CoffeeScript or TypeScript: [Migrating from CoffeeScript](/docs/hard-parts/migrating-from-coffeescript/),
  [Migrating from TypeScript](/docs/hard-parts/migrating-from-typescript/), and the
  [vs TypeScript](/docs/reference/vs-typescript/) reference page.
- Writing code with an AI editor: the [style guide](/docs/reference/style-guide/) and the
  [writing prompts](/prompts/) explain the conventions the agent skill follows.
