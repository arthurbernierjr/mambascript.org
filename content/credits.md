---
title: Credits
section: credits
description: The people and projects MambaScript and this site stand on, from CoffeeScript Redux to the sister projects that prove the compiler.
---
# Credits

MambaScript is Arthur Bernier Jr's language, built on a lineage he names every time he tells
[the story](/story/). This page is the long form of that gratitude: who built what, and where it shows
up in the compiler and on this site.

## Michael Ficarra and CoffeeScript Redux

In his mid twenties Arthur came across CoffeeScript Redux, Michael Ficarra's project to rebuild the
CoffeeScript compiler from scratch, and the idea that one person could build a language from nothing
stayed with him. It was over his head then. Years later, with more understanding in hand, he found Redux
had been scrapped, forked a fork of it, and kept changing it until it was no longer a fork of anything.
The 2.0 compiler still carries the Redux shape in places: the node classes, the compile pipeline from a
syntax tree to a JavaScript tree, the printer. The `tdd/legacy` suites are the Redux-era tests, 695 of
them, still running under both parsers. Michael Ficarra is credited for the ground MambaScript stands on.

Along the same branch: **TypedCoffeeScript** by mizchi, where the type annotation syntax (`x :: Int`,
`struct`, `implements`) and the first type walker came from.

## Jeff Nelson

In his late twenties Arthur was introduced to Jeff Nelson, who built the database Concourse DB, with its
own query language, from scratch. Arthur got to pick his brain, read his code and learn the way he thinks
about a problem, and says he grew more as an engineer under that guidance than at any other time in his
life. Watching someone build a database and a language is what made him want to build a framework and
then a language of his own. Without Jeff Nelson there is no second look at CoffeeScript Redux.

## Kyle Simpson

Author of *You Don't Know JS*. The Hard Parts tier of the docs covers every topic of the series, in
original words, because it is the best map of what a JavaScript programmer has to understand underneath
the syntax. The books are licensed CC BY-NC-ND 4.0, so the site cites and links them and never
reproduces their text or code; every page that draws on them says "You Don't Know JS by Kyle Simpson,
CC BY-NC-ND 4.0" and links the chapter.

## E. Hoigaard

Author of *Smooth CoffeeScript*, a free book that teaches programming with CoffeeScript, licensed CC BY
3.0. [Smooth MambaScript](/book/) is its MambaScript 2.0 port, chapter for chapter, including the
QuickCheck appendix, the binary heap, the micro benchmarks and the eight queens. The prelude the chapters
load (`show`, `prompt`, `confirm`, the HTML templates, the WebSocket server) is Hoigaard's design.

## Marijn Haverbeke

Author of *Eloquent JavaScript*, the book Smooth CoffeeScript is based on and therefore the grandparent of
the book on this site. The chapter order, the running examples (the cat emails, the recluse's file, the
terrarium) and the exercises descend from his first edition (CC BY 3.0).

## Jeremy Ashkenas and the CoffeeScript contributors

CoffeeScript gave MambaScript its indentation, its comprehensions, its splats, its soaks and its
heregexes. The coffeescript.org Language Reference (MIT) is adapted with attribution where MambaScript
behaves the same way.

## Kobe Bryant

The language was going to be called KofuScript. Right as Arthur was finishing it, Kobe Bryant died, and
he felt moved to call it MambaScript. The name fit what he wanted from the type system: strict and
disciplined when you ask it to be, flexible and adaptable when you do not, never in your way.

## Libraries the compiler carries

MambaScript 2.0 has zero npm runtime dependencies; the third-party code it needs lives in `vendor/` at
pinned versions, patched in-house, with its licences kept: **escodegen** 0.0.28 and **estraverse** 1.3.2
(Yusuke Suzuki, BSD-2-Clause), **source-map** 0.1.11 (Mozilla, BSD-3-Clause), **mambacodegen** 0.1.1
(BSD-3-Clause), and **pegjs** (David Majda, MIT) as the build tool for the fallback parser. The `_`
standard library is **Underscore** (Jeremy Ashkenas, MIT) ported to MambaScript. MambaView descends from
**CoffeeKup** (Maurice Machado) and **Markaby**. Decision builds elements for **React**, **Preact** or any
`createElement` pragma.

## The sister projects

The compiler is proven by the applications written in it. Each is compiled on every build of the
compiler (the compatibility gate), under both parsers, and its own test suite runs last.

| Project | What it is |
|---|---|
| [mamba-cookout](/examples/cookout-api/) | an Express 5 API with JWT auth, bcrypt passwords, an in-memory Mongoose-shaped store, MambaView pages and a supertest suite; a rewrite of the production private reference `private-reference-api`, 43 files of 0.5.x code, which is also in the corpus |
| [mamba-goat-cafe](/examples/mambascript-cafe/) | MambaScript Cafe, the full-stack reference: Express, Mongoose, JWT, a Decision/React client, built chapter by chapter from the goat-cafe course guide |
| [mamba-sites](/examples/) | three styled static sites rebuilt with full parity of design and function: [kingchrissy](/examples/kingchrissy/), [Eleven28](/examples/eleven28/) and [Devonie's trip](/examples/devonie/) |
| mamba-playground | an Express server with a MambaView page, a Decision + React page and a 0.5.x legacy page, for trying the compiler by hand |
| [create-mamba-app](/ecosystem/create-mamba-app/) | the generator: static, full-stack and API templates extracted from the three projects above |
| [mamba-loader and the Vite plugin](/ecosystem/bundlers/) | `.mamba` files in webpack and Vite builds |
| [language-mambascript and the VS Code extension](/ecosystem/editors/) | highlighting, snippets and inline diagnostics for Atom and VS Code |

## The students

Arthur kept thinking about his students while he built the language: early on, new to tech, they
struggled with the symbols, not the ideas. The sentence keywords, the words-over-symbols style guide, the
three-tier docs that assume no JavaScript, and the course that carries the whole site exist for them.

## This site

Written in MambaScript, built by the course's own static generator ported to the language, and checked by
the same gates the course had: every page in the registry and no page outside it, every code block
compiled strictly under both parsers, every `run=` block printing `ok:`, every link alive, every page
responsive and accessible. The source is in the `mambascript.org` repository next to the compiler.
