---
title: Docs
section: docs
description: The MambaScript language documentation in three tiers, Language Basics, The Hard Parts and Fancy Stuff, plus the Reference, written for a reader who has never seen JavaScript.
---
# Docs

These pages describe MambaScript 2.0, the whole language, for a reader who may never have written a
program before. Nothing on a page assumes JavaScript. Where a JavaScript reader would want the
equivalent, it sits in a boxed aside that starts **If you already know JavaScript**, and the compiled
JavaScript is shown beside every example, so a learner who later meets JavaScript recognises it.

The docs are one of three ways to learn the language. The [course](/learn/) teaches it in order, session
by session, in the Super Coder voice. The [book](/book/), Smooth MambaScript, teaches programming itself
with MambaScript as the language. The docs are the map: one page per feature, each linking to the
sessions that teach it and the book chapter that uses it, and each linked back from them.

## The tiers

Readability is the selling point of the language, so the docs sort every feature by how readable it is,
not by how advanced it is.

| Tier | What is in it | How to read it |
|---|---|---|
| [Language Basics](/docs/basics/) (31 pages) | the forms that read like a sentence: words instead of symbols, `forEvery`, `blueprint`, `attempt`/`onFail`, `waitForIt`, modules, the type annotations | in order, from Start here; every example is runnable and short |
| [The Hard Parts](/docs/hard-parts/) (20 pages) | what a sentence has to slow down for: scope and closures, `@`, prototypes, coercion, asynchrony, generators, modules in depth, the type system, patterns, algorithms, the compiled output, testing, migration | one at a time, with the You Don't Know JS chapter open beside it; these are the deep pages |
| [Fancy Stuff](/docs/fancy/) (22 pages) | the powerful forms that are harder to read: stacked postfix conditions, soak chains, comprehension tricks, labeled loops, tagged templates, computed keys, embedded JavaScript, prototype patching | when you meet one in code; every page shows the plain alternative and the comment the agent skill writes above the fancy form |
| [Reference](/docs/reference/) (13 pages) | tables: keywords, operators, error codes, the command line, the API, reserved words, what is unsupported, what broke from 0.5, the style guide, the TypeScript comparison, the coverage matrix | by lookup; the long reference page lists every construct next to the JavaScript it becomes |

## The shape of a page

Every Basics, Hard Parts and Fancy page has the same sections, in the same order, so you always know
where to look:

1. a plain-English summary, two to four sentences;
2. the **If you already know JavaScript** aside;
3. **Syntax**, the forms as a list or table;
4. (Fancy only) **Readable alternative**, the plain form side by side with the fancy one;
5. **Examples**, two to five complete programs, simplest first, each with the JavaScript it compiles to
   and the real output under it;
6. **Where it breaks**, the quirks and traps, each with a runnable example of the trap and its fix;
7. **In the course**, the sessions that teach the feature;
8. **Go deeper**, the You Don't Know JS chapter, the MDN page, the book chapter and the reference entry.

Every example on every page compiles with `--strict` under both of the compiler's parsers, and every
example that prints shows what it actually printed; the site build fails otherwise.

## Reading the examples

`present` is how a program shows a value; it is the first word to learn. Code reads top to bottom, and
indentation (the spaces at the start of a line) says what belongs to what: the lines indented under `if
ready` run only when `ready` is true. Words such as `is`, `and`, `not`, `yes` and `nothing` mean what they
say. When a page uses a term for the first time, it defines it.

```mamba
ready = yes
if ready
  present 'the docs start here'
```
It prints `the docs start here`.

## Where to start

- Never programmed: [Start here](/docs/basics/start-here/), then the [course](/learn/) from session 1.1,
  with the Basics pages as side quests.
- Programmed before, new to MambaScript: [Words instead of symbols](/docs/basics/words-instead-of-symbols/),
  then straight through the Basics, then [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/).
- Coming from CoffeeScript or TypeScript: [Migrating from CoffeeScript](/docs/hard-parts/migrating-from-coffeescript/),
  [Migrating from TypeScript](/docs/hard-parts/migrating-from-typescript/), and the
  [vs TypeScript](/docs/reference/vs-typescript/) reference page.
- Writing code with an AI editor: the [style guide](/docs/reference/style-guide/) and the
  [prompts](/prompts/); the agent skill follows the same rules.
