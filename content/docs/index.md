---
title: Docs
section: docs
description: The MambaScript language documentation in three tiers, Language Basics, The Hard Parts and Fancy Stuff, plus the Reference, written for a reader who has never seen JavaScript.
---
# Docs

Start with a question. How do you print a value, give a function a name or wait for a request? These pages show how to write each idea in MambaScript 2.0.4. You can start without knowing JavaScript. If you already use it, look for the comparison near the top of a page.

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

## Read one program

A café has three orders. One already shipped. How much are the unshipped orders worth? Before you run the program, cross out that order and add up the other two by hand.

```mamba
orders = [
  {item: 'tea', cents: 250, shipped: no}
  {item: 'juice', cents: 400, shipped: yes}
  {item: 'cake', cents: 325, shipped: no}
]

outstanding = (rows) ->
  total = 0
  forEvery order in rows when not order.shipped
    total += order.cents
  total

present outstanding orders
present outstanding []
```

Expect `575` and `0`. Each call starts a new total. Only orders still waiting to ship contribute to it. With an empty list the loop has no work to do and the initial zero becomes the answer.

Open the **JavaScript** tab. Find these four details in the translated program.

| In MambaScript | In the translation | Read more |
|---|---|---|
| `shipped: no` | `shipped: false` | [Booleans](/docs/basics/booleans/) |
| `outstanding = (rows) ->` | A function that accepts `rows` | [Functions](/docs/basics/functions-and-defaults/) |
| `when not order.shipped` | A check before the addition | [Filtering a loop](/docs/basics/forevery/) |
| The final `total` inside the function | `return total` | [Expressions](/docs/hard-parts/everything-is-an-expression/) |

Change the tea order’s `shipped` flag to `yes`. The first answer should decrease by 250. Now move `total = 0` above the function and align it with `outstanding`. Why does the second answer change? Both calls now use the same variable. Put it back inside the function and follow [Scope and closures](/docs/hard-parts/scope-and-closures/) to learn when sharing a value is useful.

## Find the right reference

| If you’re asking… | Open… |
|---|---|
| Which word or operator do I need? | [Keywords](/docs/reference/keywords/), [operators](/docs/reference/operators/) and [reserved words](/docs/reference/reserved-words/) |
| Why did the compiler warn but still run my code? | [An MS2011 example](/docs/basics/command-line/#ms2011-and-a-call-that-still-runs) and the [error catalog](/docs/reference/errors/) |
| How do I run a file or build a project? | [Command options](/docs/reference/cli/), [environment settings](/docs/reference/environment/) and [web starters](/ecosystem/create-mamba-app/) |
| How do I check a change across several files? | [Project builds](/docs/hard-parts/modules-in-depth/#check-the-files-together) and the [compiler API](/docs/reference/api/) |
| Can I use a familiar JavaScript feature? | [Unsupported syntax and alternatives](/docs/reference/unsupported/) and [migration from JavaScript](/docs/hard-parts/migrating-from-javascript/) |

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
