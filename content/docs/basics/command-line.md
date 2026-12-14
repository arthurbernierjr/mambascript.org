---
title: Command line
section: docs
tier: basics
description: The mamba command that runs a file, turns it into JavaScript, checks its types, starts a project and answers questions at a prompt.
sessions: [1.1, 3.1, 3.18]
go-deeper: ["YDKJS: Get Started ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md", "MDN: Command line crash course — https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line", "Book: 01 Introduction"]
---
# Command line

The command line is the window where you type a command and the machine answers in text. `mamba` is the command that runs MambaScript: `mamba app.mamba` runs a file, `mamba -c app.mamba` writes the JavaScript it becomes next to it, `mamba -c -p app.mamba` prints that JavaScript instead, `mamba init my-app` lays out a new project, and `mamba` on its own opens a prompt where you type one line at a time and see each value. Words after the file name reach the program as its arguments. A second command, `mambascript`, is the compiler itself for scripts and build tools: it reads from the standard input and writes to the standard output.

> **If you already know JavaScript:** `mamba` compiles to plain JavaScript and runs it under Node with a `require` hook for `.mamba` files; `-c` is like `tsc`/`coffee -c`; output is CommonJS unless `--esm` or a `"type": "module"` package; type checking is on by default as warnings, `--strict` makes it fail; `--json` prints diagnostics for editors; `node -r mambascript app.js` or `require 'mambascript'` installs the hook without the CLI.

## Syntax

| Command | What it does |
|---|---|
| `mamba app.mamba` | run the file (`-e` says so explicitly) |
| `mamba app.mamba Ava Bo` | run it with two arguments, found in `process.argv` |
| `mamba -c app.mamba` | write `app.js` beside it |
| `mamba -c src/*.mamba -o lib` | write the JavaScript into the `lib` directory |
| `mamba -c -p app.mamba` | print the JavaScript instead of writing it |
| `mamba -c -j bundle.js a.mamba b.mamba` | join several files into one |
| `mamba -c --bare app.mamba` | accepted for 0.5 scripts and browser builds; 2.0 output has no top-level wrapper to omit, so it changes nothing |
| `mamba --strict app.mamba` | a type error stops the run instead of printing a warning |
| `mamba --no-typecheck app.mamba` | no type checking at all |
| `mamba -c --esm app.mamba`, `--cjs` | `import`/`export` output, or `require` output in a `"type": "module"` package ([Modules](/docs/basics/modules/)) |
| `mamba --parser peg app.mamba` | use the fallback parser (the result must be the same) |
| `mamba -p --json app.mamba` | print JavaScript and send diagnostics to the editor on standard error |
| `mamba -d app.mamba`, `--csast`, `--tokens` | show the compiled code, the syntax tree or the token stream |
| `mamba init my-app` | create a project: `package.json`, `src/index.mamba`, `src/greeter.mamba`, `tdd/index.spec.mamba`, `.gitignore`, `README.md` |
| `mamba` | the prompt (REPL): `present` and `complain` are there, and `_` holds the last value |
| `mamba -v`, `mamba -h` | the version, the help |
| `mambascript --js < in.mamba > out.js` | compile standard input to standard output |
| `mambascript --js -i in.mamba -o out.js` | compile one file to one file; `--source-map-file out.js.map` adds a map |
| `mambascript --cli "present 1 + 1" --js` | compile a string |
| `mambascript --parse -i in.mamba` | print the syntax tree as JSON |
| `MAMBA_TYPECHECK=off\|warn\|error`, `MAMBA_PARSER=peg`, `NODE_DISABLE_COLORS=1` | the same choices for the `require` hook and for Jest, and plain error output |

Inside a project, `require 'mambascript'` once (or `node -r mambascript app.js`) lets Node load `.mamba` files directly, and the `package.json` that `mamba init` writes tells Jest to compile `.spec.mamba` files with `mambascript/jest` ([Testing with Jest](/docs/hard-parts/testing-with-jest/)).

## Examples

```mamba
[runtime, script, args...] = process.argv
present script.split('/').pop(), args
name = args[0] orElse "world"
present "hello, #{name}"
```
Run as `mamba greet.mamba`, prints `greet.mamba []` and `hello, world`; run as `mamba greet.mamba Ava Bo`, prints `greet.mamba [ 'Ava', 'Bo' ]` and `hello, Ava`. The first two entries of `process.argv` are the runtime and the script; the words typed after the file name follow, including ones that start with `-`.

```mamba
port = parseInt (process.env.PORT orElse "3000"), 10
quiet = process.env.QUIET exists
present "listening on #{port}" unless quiet
present typeof port, port > 0
```
Prints `listening on 3000` and `number true`. Settings come from environment variables, each with a fallback, so `PORT=8080 mamba server.mamba` changes the port without changing the file.

```mamba
greet = (name) -> "hi #{name}"
present greet "cli" if require.main is module
share {greet}
```
Prints `hi cli` when run with `mamba`; when another file grabs it, the line is skipped and only `greet` is shared. `require.main is module` asks whether this file is the one the command started, which lets one file be both a program and a module (the `src/index.mamba` that `mamba init` writes ends this way).

```bash
mamba -c -p hello.mamba          # read the JavaScript; nothing is written
mamba -c src/*.mamba -o lib      # lib/<name>.js for each file
mamba --strict -c src/*.mamba -o lib && echo "types ok"
mamba init cafe && cd cafe && npm install && npm start && npm test
echo 'present [1..3]' | mambascript --js --bare
```
The last line prints the compiled JavaScript of a one-line program, which is the quickest way to see what a construct becomes ([Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/)).

```mamba
grab {execFileSync} from "child_process"
grab {join} from "path"
grab {writeFileSync, mkdtempSync} from "fs"
grab {tmpdir} from "os"

dir = mkdtempSync join tmpdir(), "mamba-cli-"
file = join dir, "tally.mamba"
writeFileSync file, 'present process.argv.slice(2).map(Number).reduce ((a, b) -> a + b), 0\n'

mamba = require.resolve "mambascript/bin/mamba"
run = (args...) -> execFileSync("node", [mamba, args...], {encoding: "utf8"}).trim()

present run file, "2", "3", "4"
present run("-c", "-p", "--bare", file).split("\n")[0]
present run("--parser", "peg", file, "10", "5") is run(file, "10", "5")
```
The program prints `9`, a `// Generated by MambaScript` header with your installed version, and `true`. It writes a file, runs it with arguments, prints the first line of generated JavaScript and checks that both parsers agree. `require.resolve` finds the `mamba` script inside the installed package.

## Where it breaks

**A syntax error prints a frame and exits with 1.** The message names the line and column, says why, and suggests the fix; nothing runs:

```text
Error in bad.mamba
bad.mamba:1:9  SyntaxError  unclosed (: the ( on line 1, column 9 is never closed

> 1 | present (1 +
    |         ^

  Brackets must be balanced; this ( is still open when its block or the file ends.

  Fix: add the matching ) where the expression ends, or remove this (.

  See https://mambascript.org/docs/reference/errors#ms1108
```
The `See` link lands on the [error reference](/docs/reference/errors/). In the 2.0.2 candidate, `mamba -p --json` collects compile diagnostics from the input files into one JSON array on standard error. A clean compile leaves that stream empty. Check `severity` to decide what to underline. For example, assigning text to an `Int` gives MS2001 with `"severity":"warning"` by default. With `--strict` the same mismatch has `"severity":"error"` and stops the build. Strict mode also stops on ambiguous field guards (MS2011) and reversed loop dependencies (MS2013).

**A type error is a warning unless you ask for more.** By default `mamba` prints the frame and runs the program anyway (exit 0); `--strict` stops with exit 1; `--no-typecheck` says nothing. The reference projects run `--strict` under both parsers before every commit ([Project templates](/docs/basics/project-templates/)), so a warning never lingers.

**`-c` writes next to the source unless you say where.** `mamba -c src/app.mamba` creates `src/app.js`; with `-o lib` it creates `lib/app.js`. Add `lib/` to `.gitignore` (as `mamba init` does) so compiled files are never committed.

**Arguments are not options, but they look alike.** Everything after the file name goes to the program, `-x` included, and so does a literal `--`: `mamba app.mamba -- -x` gives `process.argv.slice 2` as `[ '--', '-x' ]`. Options for `mamba` itself go before the file name.

**In a `"type": "module"` project, relative paths need their extension.** `grab {add} from "./math"` fails with `Cannot find module` when the output is ES modules; write `"./math.mamba"`. The CommonJS default resolves the bare path ([Modules in depth](/docs/hard-parts/modules-in-depth/)).

**The prompt's `_` is the last value, not the standard library.** In the REPL `1 + 1` then `_ * 10` prints `20`; in a file `_` is the [standard library](/docs/basics/standard-library/). Use `stdlib`, which the prompt predefines, when you want the library there.

**A script needs the hook before it can load `.mamba` files.** When `app.js` loads `./lib.mamba`, Node needs the compiler hook to interpret MambaScript. Without it, Node may try to parse the source as JavaScript. Start with `require('mambascript')` or run `node -r mambascript/register app.js`. `mamba app.mamba` installs the hook for you.

**A shebang line makes a file its own command.** A first line `#!/usr/bin/env mamba` plus `chmod +x tally.mamba` lets `./tally.mamba 2 3` run without typing `mamba`; the line is ignored by the compiler.

## In the course

- 1.1 Welcome to the New World: Terminal, Shell, and Your Dev Environment (/learn/1-1-welcome-to-the-new-world/)
- 3.1 Mana Basics: Variables, Data Types, Operators, and Control Flow (/learn/3-1-mana-basics/)
- 3.18 Reading your compiled JavaScript: `mamba -c -p`, `var` hoisting, `cache$`, `accum$`, `this$`, the helpers (/learn/3-18-reading-your-compiled-javascript/)

## Go deeper

- You Don't Know JS: Get Started, chapter 1 "What Is JavaScript?" — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md (You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0)
- MDN: Command line crash course — https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line
- Smooth MambaScript: 01 Introduction (/book/01-introduction/)
- Basics: Start here (/docs/basics/start-here/); Project templates (/docs/basics/project-templates/); The Hard Parts: Reading the compiled JavaScript (/docs/hard-parts/reading-the-compiled-javascript/); Testing with Jest (/docs/hard-parts/testing-with-jest/)
- Reference: Command line (/docs/reference/cli/); Environment variables (/docs/reference/environment/); Error messages (/docs/reference/errors/)
