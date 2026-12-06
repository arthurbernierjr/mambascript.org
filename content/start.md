---
title: Start here
section: start
description: Install MambaScript 2.0, run a first program, and pick one of the three ways to learn the language, the course, the docs or the book.
---
# Start here

MambaScript is a language that compiles to JavaScript and reads like a sentence: `forEvery order in
orders`, `unless user exists`, `attempt` … `onFail`. It was built by a coding instructor for students who
understood the ideas but tripped over the symbols, and it has run production code at a startup, for
clients, and at a space company. [The story](/story/) tells why in the author's own words.

This site covers **MambaScript 2.0**. This page gets you from nothing to a running program in a few minutes, then points you at the three ways
to learn the rest.

## Install

You need Node.js 18 or newer (`node -v` shows your version). MambaScript itself has no other
dependencies: the compiler, its JavaScript printer, source maps, the standard library, the MambaView HTML
renderer and the Decision element builder all ship in one package.

```text
npm install -g mambascript
mamba -v
```

The second command prints `2.0.0`. Two commands are installed: `mamba`, the everyday one, and
`mambascript`, the fine-grained compiler that works on standard input and output. You will almost only
use `mamba`.

## A first program

Make a file called `hello.mamba` with these three lines:

```mamba
name = 'Mamba'
present "hello, #{name}"
present 1 + 1
```

`present` shows a value. A word that is followed by `=` becomes a variable the first time it appears;
there is no declaration keyword. Inside double quotes, `#{…}` puts a value into the text. Run it:

```text
mamba hello.mamba
```

It prints `hello, Mamba` and then `2`. To see the JavaScript the compiler produced instead of running
it, ask it to print:

```text
mamba -c -p hello.mamba
```

That is the whole loop of learning MambaScript: write a line, run it, look at the JavaScript it became.
Every example on this site shows the compiled JavaScript beside it for that reason.

## A second program, with the words that matter

```mamba
blueprint Order
  constructor: (@customer, @total) ->
  freeShipping: -> @total > 100

orders = [make Order('Ada', 120), make Order('Bo', 40)]

forEvery order in orders
  if order.freeShipping()
    present "#{order.customer} gets free shipping"
  otherwise
    present "#{order.customer} pays for shipping"

unless orders.length > 0
  panic 'no orders to ship'
```
It prints `Ada gets free shipping` and `Bo pays for shipping`. A `blueprint` describes what every order
has; `make` builds one; `forEvery` walks the list; `if`/`otherwise` picks a branch; `unless` reads as "if
not"; `panic` stops the program with an error (it does not fire here, because there are orders). If you
can read that program, you can read MambaScript; the rest of this site takes you from reading it to
building with it.

## Start a project

```text
mamba init my-app
cd my-app
npm install
npm test
```

`mamba init` scaffolds `package.json`, `src/index.mamba`, a first module, a jest spec written in
MambaScript and the jest configuration that compiles `.mamba` files on the fly. For a real application,
the generator [`create-mamba-app`](/ecosystem/create-mamba-app/) starts a static site, an API or a
full-stack app from templates extracted from the reference projects on this site, each with its
`check.js` (every file compiles strictly under both parsers) and its tests.

Editors: the `language-mambascript` package highlights `.mamba` files in Atom (version 0.2.0 knows every
2.0 word), and the [VS Code extension](/ecosystem/editors/) provides highlighting and snippets. It does not yet show compiler diagnostics inline. The compiler's `--json` flag feeds any other editor.

## Three ways to learn

**The course** ([Learn](/learn/)). Seventy-nine planned sessions in the Super Coder voice, from a blinking cursor to a
deployed, tested, paid-for product, with MambaScript as the language throughout. Unit 3 teaches the
language itself, session by session, and every session links the docs pages it uses. Start at
[1.1 Welcome to the New World](/learn/1-1-welcome-to-the-new-world/) if you have never programmed; start at
Unit 3 if you have.

**The docs** ([Docs](/docs/)). One page per feature in three tiers: [Language Basics](/docs/basics/) (the
readable core, learn first), [The Hard Parts](/docs/hard-parts/) (scope, `@`, coercion, asynchrony, the
deep pages) and [Fancy Stuff](/docs/fancy/) (the powerful forms that are harder to read, each with its
plain alternative). No JavaScript is assumed; a boxed aside gives the JavaScript equivalent for those who
know it. The [Reference](/docs/reference/) has the tables. Start at [Start here](/docs/basics/start-here/).

**The book** ([Smooth MambaScript](/book/)). A free book about programming itself, with MambaScript as the
language: values, functions, data structures, error handling, functional programming, searching, object
orientation, regular expressions and modularity, with exercises and their solutions behind a toggle. Every
chapter is a program that prints what the text says it prints. Start at the [Foreword](/book/00-foreword/).

Pick one and let the links carry you to the other two; they are built to be read together.

## When something goes wrong

Every error the compiler prints has the same shape: the file, line and column, a headline that names the
construct, the line with the problem underlined, a paragraph on why, a `Fix:` with the corrected code,
and a `See` link to the entry for that error on [Error messages](/docs/reference/errors/). Do what the
`Fix:` says. If the message is about a type (`age is declared as Int, but this value is String`), you can
also run with `--no-typecheck` to silence the checker while you learn, or with `--strict` to make it fail
the build once you trust your annotations.

## The next five minutes

1. Run the two programs above and change one line in each.
2. Read [Words instead of symbols](/docs/basics/words-instead-of-symbols/): the whole vocabulary on one page.
3. Open the [playground](/examples/playground/) and watch the JavaScript change as you type.
4. Pick your way to learn and bookmark its first page.
