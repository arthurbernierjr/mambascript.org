---
title: Start here
section: docs
tier: basics
description: What MambaScript is, how to run your first program, and how to read the rest of these pages.
sessions: [3.1]
go-deeper: ["YDKJS: Get Started ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md", "MDN: JavaScript first steps — https://developer.mozilla.org/en-US/docs/Web/JavaScript", "Book: 01 Introduction"]
---
# Start here

MambaScript is a programming language that reads like short English sentences: `forEvery order in orders`, `panic 'no port given'`, `if user exists then welcome user`. You write a `.mamba` file, the `mamba` command turns it into JavaScript (the language every web browser and the Node runtime already understand) and runs it. You never have to look at the JavaScript, but it is always there, and these pages show it next to every example so nothing is hidden.

> **If you already know JavaScript:** every construct on these pages compiles to plain JavaScript you can read; the "If you already know JavaScript" aside on each page names the equivalent in one or two sentences, and the compiled output sits beside each example.

## Syntax

The whole language rests on four habits. Each has its own page; this one shows them together.

| Habit | What it means | Page |
|---|---|---|
| Indentation makes blocks | the lines indented under `if`, `forEvery` or a function belong to it; there are no braces | [Indentation](/docs/basics/indentation/) |
| Words instead of symbols | `is`, `and`, `not`, `yes`, `nothing` where other languages use `===`, `&&`, `!`, `true`, `null` | [Words instead of symbols](/docs/basics/words-instead-of-symbols/) |
| First assignment declares | `score = 0` creates `score`; there is no declaration keyword | [Variables](/docs/basics/variables-and-assignment/) |
| Everything is an expression | an `if`, a loop or an `attempt` can be the value you assign or return | [if, unless, otherwise](/docs/basics/if-unless-otherwise/) |

How to read these docs: the docs come in three tiers. **Language Basics** (this tier, 31 pages) covers everything you need to write a complete program; read them in order the first time, then use them as a lookup. **The Hard Parts** are the places where a sentence has to slow down: scope, `this`, coercion, asynchrony, generators. **Fancy Stuff** holds the powerful forms that are harder to read; the style guide asks you to put a comment above each one. Every page has the same shape: a plain summary, the syntax, runnable examples with their compiled JavaScript, the ways it breaks, the course sessions that use it, and where to go deeper.

Save the first example below as `hello.mamba`. Install the compiler, then try the commands that follow.

```bash
npm install -g mambascript     # needs Node 18 or newer, nothing else
mamba hello.mamba              # run a file
mamba -c -p hello.mamba        # print the JavaScript it becomes
mamba init my-app              # start a project
mamba                          # an interactive prompt (type a line, see its value)
```

## Examples

```mamba
present "Hello, Mamba"
```
Prints `Hello, Mamba`. `present` is the word for "show this on the screen"; it takes any number of values.

```mamba
player = "Ava"
level = 3
present "#{player} is level #{level}"
```
Prints `Ava is level 3`. A name becomes a variable the first time you give it a value, and `#{…}` inside double quotes drops a value into the text.

```mamba
forEvery n in [1..5]
  if n % 2 is 0
    present "#{n} is even"
  otherwise
    present "#{n} is odd"
```
Prints `1 is odd`, `2 is even`, `3 is odd`, `4 is even`, `5 is odd`, one per line. `[1..5]` counts from 1 to 5, `%` gives the remainder of a division, and the indented lines belong to the line above them.

```mamba
blueprint Player
  constructor: (@name, @hp = 100) ->
  hit: (damage) ->
    @hp -= damage
    @
  alive: -> @hp > 0

ava = make Player "Ava"
ava.hit(30).hit 80
present ava.name, ava.hp, ava.alive()
```
Prints `Ava -10 false`. A `blueprint` describes what every player has and can do; `make` builds one; `@name` is "this player's name".

```mamba
grab {readFile} from "fs/promises"

loadMenu = (file) ->
  attempt
    text = waitForIt readFile file, "utf8"
    text.split "\n"
  onFail err
    complain "no menu: #{err.code}"
    []

menu = waitForIt loadMenu "menu-that-does-not-exist.txt"
present menu.length
```
Prints a warning `no menu: ENOENT` and then `0`. `grab` pulls a function in from a library, `waitForIt` pauses until a slow operation finishes, and `attempt` / `onFail` handles what goes wrong. This is a realistic shape for a real program, and every word in it is on one of the pages below.

## Where it breaks

**Indentation is the syntax.** Two lines indented differently are in different blocks. A line indented where nothing opened a block is an error, not a style problem:

```text
app.mamba:2:3  SyntaxError  this line is indented but nothing opened a block
```

The fix is to line the second line up with the first, or to end the first line with something that opens a block (`->`, `then`, `:`, `if …`). The [Indentation](/docs/basics/indentation/) page has the full rules.

**Reading a local variable before its first assignment gives `missing`.** Reading a completely undeclared name directly can throw a `ReferenceError`. Variables exist from the top of the function they are assigned in, so reading one before its first assignment gives `missing` (undefined) rather than stopping the program:

```mamba
present typeof total
total = 5
present total
```
Prints `undefined` then `5`. Assign before you read; the [Variables](/docs/basics/variables-and-assignment/) page explains why this happens.

**The words are reserved.** `share`, `make`, `bail`, `consider` and the other sentence words cannot be variable names. `share = 1` is an error that tells you `share` must be followed by a value. The full list is in [Reserved words](/docs/reference/reserved-words/).

**Only double quotes interpolate.** `'hi #{name}'` with single quotes prints the text `hi #{name}` exactly as written; use `"hi #{name}"`. See [Strings](/docs/basics/strings/).

## In the course

- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)

## Go deeper

- You Don't Know JS: Get Started, chapter 1 "What Is JavaScript?" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: JavaScript — https://developer.mozilla.org/en-US/docs/Web/JavaScript
- Smooth MambaScript: 01 Introduction (/book/01-introduction/)
- Reference: Program structure (/docs/reference/#program-structure)
