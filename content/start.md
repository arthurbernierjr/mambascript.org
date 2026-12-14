---
title: Start here
section: start
description: Run a tiny MambaScript program in a browser or on your computer, change its output, and choose a lesson, topic or book chapter.
---
# Start here

Imagine a shop with two customers. One order qualifies for free shipping. The other doesn’t. How would you explain the rule to the person at the register? In **MambaScript**, you can write that rule with words like `if`, `otherwise` and `unless`.

A **compiler** translates what you write into JavaScript. Browsers and a program called Node.js can run that JavaScript. You can start without knowing either language.

## Choose where to run it

**In your browser**, open the [playground](/examples/playground/). Replace the sample with the three lines below and press Run. You can skip the installation steps while you explore.

**On your computer**, install [Node.js](https://nodejs.org/) if you need it. Use Node.js 24 for the full course. The compiler itself supports Node.js 18 and later. Open a terminal, the window where you type commands. Run these lines one at a time. The first checks Node.js. The second uses its package manager, npm, to install the compiler. The last checks the installed version.

```text
node -v
npm install --global mambascript@2.0.2
mamba -v
```

Look for `2.0.2`. If the command is missing, reopen the terminal and try `mamba -v` again. You can also [install the compiler in a project](/docs/reference/mambascript-guide/) and use `npx mamba` inside it.

## A first program

Paste these lines into the playground, or save them in a plain text file called `hello.mamba`.

```mamba
name = 'Mamba'
present "hello, #{name}"
present 1 + 1
```

`present` displays a value. The first line gives the text `'Mamba'` a name so we can use it again. Inside double quotes, `#{name}` inserts that value. If you saved the file, open a terminal in its folder and run the command below.

```text
mamba hello.mamba
```

It prints `hello, Mamba` and then `2`. To see the JavaScript the compiler produced instead of running
it, ask it to print:

```text
mamba -c -p hello.mamba
```

**Your turn.** Replace `'Mamba'` with `'Ari'`. Predict both lines before you run it. You should get `hello, Ari` and `2`. Changing the name has no effect on the calculation.

## Who gets free shipping?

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
You should see `Ada gets free shipping` and `Bo pays for shipping`. A `blueprint` describes an order. `make` builds one. `forEvery` visits each order and `if` chooses a message. The `unless` at the end raises an error if the list is empty.

**Try the boundary.** Change Bo’s total to 100. Does Bo qualify? The rule says “more than 100”, so Bo still pays. If the shop promises free shipping at 100 or more, change `>` to `>=`. Check both 99 and 100.

## Start a project

```text
mamba init my-app
cd my-app
npm install
npm test
```

`mamba init` creates a small project with a program and a test. A test compares what a program does with what you expect. For a website or API, choose a [MambaScript template](/docs/basics/project-templates/). For a page that handles clicks, navigation and server requests together, try [Kofu](/ecosystem/kofujs/).

[Set up your editor](/ecosystem/editors/) or see [how the compiler works](/docs/reference/inside-the-compiler/).

## Three ways to learn

**The course** ([Learn](/learn/)). Seventy-nine lessons in the Super Coder voice, from a blinking cursor to a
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

Read the first message and find the line it points to. If the cause is unclear, check the line just above it. For example, an opening quote can change how the next line is read. When a message includes a suggested fix, compare it with your intent before you edit. Run the same command again after one change.

Try `mamba --strict -p hello.mamba` to check types and inspect the generated code without running it. [Work through a real type warning](/docs/reference/mambascript-guide/#diagnostics) or [look up a diagnostic code](/docs/reference/errors/).

## The next five minutes

1. Run the two programs above and change one line in each.
2. Read [Words instead of symbols](/docs/basics/words-instead-of-symbols/): the whole vocabulary on one page.
3. Open the [playground](/examples/playground/) and watch the JavaScript change as you type.
4. Pick your way to learn and bookmark its first page.
