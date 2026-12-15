---
title: Start here
section: docs
tier: basics
description: What MambaScript is, how to run your first program, and how to read the rest of these pages.
sessions: [3.1]
go-deeper: ["YDKJS: Get Started ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md", "MDN: JavaScript first steps — https://developer.mozilla.org/en-US/docs/Web/JavaScript", "Book: 01 Introduction"]
---
# Start here

MambaScript lets you write instructions such as `forEvery order in orders` and `if user exists then welcome user`. The compiler turns those instructions into JavaScript. The `mamba` command can run that JavaScript with Node.js or show you what it generated.

## Your first program

Open the [playground](/examples/playground/), replace the sample with this line and select **Run**.

```mamba
present "Hello, Mamba"
```

Look for `Hello, Mamba` in the output. Change the greeting and run it again. `present` displays one or more values.

### Run a file on your computer

The compiler needs Node.js 18 or newer. Choose Node.js 22.11 or newer if you plan to try the [web starters](/docs/basics/project-templates/) too. Check your version with `node -v`. The terminal commands here use Bash.

Open a terminal in the folder where you keep your projects. If you already used [Start here](/start/), return to `mamba-practice` and run just the final line below. Otherwise make a new practice folder and install MambaScript 2.0.4 there. The last command lets this Bash session find the project's `mamba` and `mambascript` commands.

```bash
mkdir mamba-practice
cd mamba-practice
npm init -y
npm install --save-exact mambascript@2.0.4
export PATH="$PWD/node_modules/.bin:$PATH"
```

When you open a new Bash terminal, return to `mamba-practice` and repeat the `export` line. You can also use `npx mamba` inside the folder. If you prefer the browser, the first four programs work in the playground.

Save the greeting above as `hello.mamba` in your practice folder. Run these commands there.

```bash
mamba -v
mamba hello.mamba
```

Expect `MambaScript 2.0.4` and then `Hello, Mamba`. To see the generated JavaScript without running the file, use `mamba -c -p hello.mamba`.

> **If you already know JavaScript**, select the JavaScript tab beside a MambaScript example to see what the compiler generated.

### Two optional next steps

- Type `mamba` to open an interactive prompt. Try `1 + 1`, then type `.exit` to return to the shell.
- Run `mamba init my-app` to create a command-line project in a new folder. Follow the [command line guide](/docs/basics/command-line/) for dependency setup before starting a project.

## Syntax

These four patterns help you read the examples below.

| Habit | What it means | Page |
|---|---|---|
| Indentation makes blocks | lines indented under `if`, `forEvery` or a function form its body | [Indentation](/docs/basics/indentation/) |
| Words instead of symbols | `is`, `and`, `not`, `yes`, `nothing` where other languages use `===`, `&&`, `!`, `true`, `null` | [Words instead of symbols](/docs/basics/words-instead-of-symbols/) |
| First assignment declares | `score = 0` creates `score` without a declaration keyword | [Variables](/docs/basics/variables-and-assignment/) |
| Blocks can produce values | an `if`, a loop or an `attempt` can be the value you assign or return | [if, unless, otherwise](/docs/basics/if-unless-otherwise/) |

Start with [Language Basics](/docs/basics/). The Hard Parts covers topics such as scope and asynchronous work. Fancy Stuff collects more advanced forms. Each page links to related course sessions and further reading.

## Examples

Try one program at a time. In the terminal, replace the contents of `hello.mamba`, save it and run `mamba hello.mamba` again.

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

Use Node.js for this last program. It asks the operating system to read a file that does not exist.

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
Prints a warning `no menu: ENOENT` and then `0`. `grab` pulls a function in from a library, `waitForIt` pauses until a slow operation finishes, and `attempt` / `onFail` handles what goes wrong. The empty list `[]` lets the program print a length even when reading fails.

## Where it breaks

**Indentation is the syntax.** Two lines indented differently are in different blocks. A line indented where nothing opened a block is an error, not a style problem:

```text
app.mamba:2:3  SyntaxError  this line is indented but nothing opened a block
```

Line the second line up with the first if both should always run. For a condition, put the body under `if` like this.

```mamba
if yes
  present 2
```

This prints `2`. To write it on one line, use `if yes then present 2`. A line ending in `then` needs a statement on that same line. The [Indentation](/docs/basics/indentation/) page has the full rules.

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
