---
title: Resources
section: resources
description: The books, references and projects this site draws on, each with its licence and how it is used here.
---
# Resources

mambascript.org borrows and expands, and never shrinks: the Super Coder course is the base and the voice,
and the depth of *You Don't Know JS*, the quirks of *Smooth CoffeeScript* and the coffeescript.org
reference are added in that voice. The rule for each source is set by its licence. This page lists them,
with what the licence allows and how the site uses each one, so that every borrowed idea can be traced to
where it came from.

## You Don't Know JS, by Kyle Simpson

<https://github.com/getify/You-Dont-Know-JS>. Licence: Creative Commons Attribution-NonCommercial-NoDerivs
4.0 (CC BY-NC-ND 4.0).

The most careful explanation of how JavaScript actually works, and the topic list behind every page of
[The Hard Parts](/docs/hard-parts/). Because the licence forbids derivative works, the site **cites and
links** the series and **never reproduces its text or code**. Every page that draws on it carries the
line "You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0" in its **Go deeper** block with a link to the
chapter, and the explanation on the page is written from scratch in MambaScript's own words, with
MambaScript's own examples. The compiler's test corpus `tdd/ydkjs` does the same: original tests, one
per topic, with the chapter linked in a comment.

The books, first edition: *Up & Going*, *Scope & Closures*, *this & Object Prototypes*, *Types &
Grammar*, *Async & Performance*, *ES6 & Beyond*. Second edition: *Get Started* and *Scope & Closures*
(published), *Objects & Classes* and *Types & Grammar* (drafts). Where a second-edition chapter covers
the same ground as a first-edition one, the pages link both.

## coffeescript.org, by Jeremy Ashkenas and contributors

<https://coffeescript.org>. Licence: MIT.

CoffeeScript is the language MambaScript's syntax descends from (through CoffeeScript Redux; see
[Credits](/credits/)), and its Language Reference is the clearest existing description of indentation
blocks, comprehensions, splats, soaks, heregexes and the other shared forms. The MIT licence allows
adaptation with attribution, so the docs adapt its explanations where MambaScript behaves the same way and
say so, and the [Migrating from CoffeeScript](/docs/hard-parts/migrating-from-coffeescript/) page lists
where MambaScript deliberately differs. MambaScript is not a CoffeeScript superset: CoffeeScript 2 input
is not required to be valid MambaScript.

## MDN Web Docs, by Mozilla and contributors

<https://developer.mozilla.org>. Licence: text under Creative Commons Attribution-ShareAlike 2.5 (CC
BY-SA 2.5); code samples in the public domain (CC0).

The reference for the JavaScript the compiler produces and the web platform it runs on. Every docs page's
**Go deeper** block links the MDN page for the JavaScript statement or operator its MambaScript form
compiles to, so a reader who meets plain JavaScript later has the bridge. The site links MDN rather than
quoting it.

## Eloquent JavaScript, by Marijn Haverbeke

<https://eloquentjavascript.net>. Licence: the first edition, on which Smooth CoffeeScript is based, is
Creative Commons Attribution 3.0 (CC BY 3.0); later editions are Creative Commons
Attribution-NonCommercial 3.0.

The book that taught a generation to program in JavaScript, and the ancestor of the book on this site.
Its structure (values, functions, data structures, error handling, functional programming, searching,
object orientation, regular expressions, modularity) is the structure of Smooth MambaScript.

## Smooth CoffeeScript, by E. Hoigaard

Licence: Creative Commons Attribution 3.0 Unported (CC BY 3.0).

A CoffeeScript rewrite of Eloquent JavaScript, with its own additions (QuickCheck testing, CoffeeKup
templates, WebSockets, a binary heap, the eight queens). [Smooth MambaScript](/book/) is its MambaScript
2.0 port, made under the same licence with attribution to both authors: the code moved to the sentence
keywords, the callback chains became `waitForIt`, and every chapter prints what the text says it prints,
checked on every build. Where MambaScript differs from JavaScript on purpose, the chapter says so in a
comment that starts with `# differs from JavaScript:`, and those lines feed the docs.

## The Super Coder course, by Arthur Bernier Jr

"I Respawned As A Super Coder In A World With AI": 80 sessions, 12 units, 27 suggested weeks, written by the
author of the language and owned by him. The JavaScript edition will never be released; the MambaScript
edition on this site is the only one. Every session's `run=` blocks compile with `--strict` and print
`ok:`, and its 226-page library of algorithms, data structures, patterns, security and system design
became the compiler's `tdd/course` test corpus and the [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/)
and [Design patterns](/docs/hard-parts/design-patterns/) pages.

## The compiler repository

<https://github.com/arthurbernierjr/mambascript>. The project uses MIT for new work and retains the original BSD notices.

The source of truth for every docs page: `docs/reference.md` (every construct next to its JavaScript),
the `README.md` keyword table, `docs/coverage.md` (the matrix that proves every feature has a test, a
page and a session), `docs/vs-typescript.md`, and the conformance suites under `tdd/lang`, each `it` of
which is a verified fact about the language. The vendored libraries the compiler carries (escodegen,
estraverse, source-map, mambacodegen, all BSD; pegjs, MIT) keep their licences under `vendor/`.

## How attribution appears on the site

- A **Go deeper** block on a docs page: YDKJS chapter with the attribution line, then MDN, then the book
  chapter, then the reference entry.
- A book chapter: the Smooth CoffeeScript and Eloquent JavaScript attribution in its front matter and
  footer.
- An adapted coffeescript.org explanation: "adapted from the CoffeeScript Language Reference (MIT)" in the
  paragraph that uses it.
- The people behind these works are on the [Credits](/credits/) page.
