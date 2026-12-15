---
title: Command line
section: docs
tier: basics
description: Run a MambaScript program, inspect the JavaScript without running it, pass arguments and check a project with both parsers.
sessions: [1.1, 3.1, 3.18, 4.1, 6.4]
go-deeper: ["YDKJS: Get Started ch1 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md", "MDN: Command line crash course — https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line", "Book: 01 Introduction"]
---
# Command line

You have a file called `hello.mamba`. Do you want to see the greeting, read the JavaScript that produces it or save that JavaScript for later? The same command can do all three. The options you type before the filename choose the job.

Follow [Start here](/docs/basics/start-here/) to install `mambascript@2.0.4` and save `hello.mamba`. Work in that practice folder in Bash. Each time you open a terminal, run the first line below from the folder with your local installation. It tells Bash where to find the two commands that come with MambaScript.

```bash
export PATH="$PWD/node_modules/.bin:$PATH"
mamba -v
mamba hello.mamba
mamba -c -p hello.mamba
mamba -c hello.mamba
```

After the version number, look for `Hello, Mamba`, then a JavaScript listing, then a new file named `hello.js`. Run `node hello.js` to check that the saved program prints the same greeting.

**Working on a server?** Use `./node_modules/.bin/mamba --strict -c -p server.mamba` in your project to read the generated JavaScript while the server runs in another terminal. Leave out `-c -p` and you’ll try to start another server. To check the imported files too, list them explicitly. Try **Which process got the setting?** below.

> **If you already know JavaScript**, `mamba` runs the translation in Node.js. CommonJS is the default unless you select ES modules with `--esm` or your package declares `"type": "module"`. A type mismatch normally produces a warning. Use `--strict` to stop on type errors.

## Syntax

### Run, inspect or build with `mamba`

| Command | What happens |
|---|---|
| `mamba app.mamba` | Run the file. `-e` requests execution explicitly. |
| `mamba app.mamba Ava Bo` | Pass two arguments to the program through `process.argv`. |
| `mamba -c -p app.mamba` | Print the generated JavaScript without running it or saving a file. |
| `mamba -c app.mamba` | Write `app.js` beside the source. |
| `mamba -c src/*.mamba -o lib` | Compile the matching files into `lib`. |
| `mamba -c -j bundle.js a.mamba b.mamba` | Concatenate the two translations in that order. Imports still need to resolve. |
| `mamba -c --bare app.mamba` | Accept the older wrapper option. Ordinary 2.0 output already omits the outer wrapper. |
| `mamba -c --esm app.mamba` | Emit `import` and `export`. Choose `--cjs` to force CommonJS output. See [Modules](/docs/basics/modules/). |
| `mamba --strict app.mamba` | Stop on type errors in the entry file. Imported CommonJS files have their own loader setting. |
| `mamba --no-typecheck app.mamba` | Skip type checks for the CLI inputs. |
| `mamba --parser peg app.mamba` | Run using the PEG parser. Use `--parser fast` to select the default explicitly. |
| `mamba -p --json app.mamba` | Print generated JavaScript on standard output and compile diagnostics on standard error. |
| `mamba -d app.mamba` | **Run the program** and show generated JavaScript on standard error. |
| `mamba --csast app.mamba` | Print the syntax tree as JSON and stop. |
| `mamba init my-app` | Create a command-line project with a greeting and a test. |
| `mamba` | Start an interactive prompt, also called a REPL. Exit with `.exit`. |
| `mamba -v`, `mamba -h` | Show the version or the command options. |

### Send source through `mambascript`

Use the second command when a tool needs to supply source text or inspect the steps in compilation. **Standard input** carries text into a command. **Standard output** carries the result back. **Standard error** is a separate channel for diagnostics, so you can save generated code without mixing error messages into it.

| Command | What happens |
|---|---|
| `mambascript --js < in.mamba > out.js` | Read the source from standard input and redirect the generated code to a file. |
| `mambascript --js -i in.mamba -o out.js` | Name both files explicitly. Add `--source-map-file out.js.map` to produce a source map. |
| `mambascript --cli "present 1 + 1" --js` | Compile a line supplied directly in the command. |
| `mambascript --parse -i app.mamba` | Inspect the parsed tree in the terminal. |
| `mambascript --tokens -i app.mamba` | Inspect the fast parser’s tokens, including positions. |

For the CommonJS loading hook and the MambaScript Jest transform, choose `MAMBA_TYPECHECK=off`, `warn` or `error`. The loader defaults to `warn` and the Jest transform defaults to `off`. Use `MAMBA_PARSER=peg` to select PEG. Use `NODE_DISABLE_COLORS=1` when you need plain diagnostic text.

## Examples

### Pass arguments

Save **`greet.mamba`** in your CommonJS practice folder. Try predicting which words the program receives when you run `mamba greet.mamba Ava Bo`.

```mamba
grab {basename} from 'node:path'
[runtime, script, args...] = process.argv
present basename(script), args
name = _.first(args) orElse 'world'
present "hello, #{name}"
```

The first two entries in `process.argv` identify the runtime and the script. The rest pattern collects everything after them in `args`. The built-in path helper keeps just the filename. The [standard library](/docs/basics/standard-library/) helper `_.first` picks the first argument. If it’s missing, `orElse` supplies the greeting’s fallback.

| Run | First line | Second line |
|---|---|---|
| `mamba greet.mamba` | `greet.mamba []` | `hello, world` |
| `mamba greet.mamba Ava Bo` | `greet.mamba [ 'Ava', 'Bo' ]` | `hello, Ava` |
| `mamba greet.mamba "Ava Bo"` | `greet.mamba [ 'Ava Bo' ]` | `hello, Ava Bo` |

Try an empty argument with `mamba greet.mamba ""`. The empty string is present, so the fallback stays unused. That’s a useful test when a program treats a blank answer differently from a skipped one.

### Read settings

Save **`settings.mamba`** beside the greeting. This program reports a setting without opening a network connection.

```mamba
port = Number(process.env.PORT or '3000')
quiet = process.env.QUIET exists
present "configured port #{port}" unless quiet
present typeof port, port > 0
```

Use a fresh practice shell and run `unset PORT QUIET`. With neither variable set, `mamba settings.mamba` prints `configured port 3000` and `number true`. Run `PORT=8080 mamba settings.mamba` to try a different value for one command. Now run `QUIET=no mamba settings.mamba`. Why does the first line disappear? The program tests whether the variable exists. Even the text `no` counts as a supplied value.

### Which process got the setting?

You’re reading a startup report. One person says “I ran the compiler in strict mode.” Another says “The worker printed a warning and kept going.” Let’s see how both can be right.

Stay in the **CommonJS** practice folder. Save `seats.mamba`.

```mamba
seats :: Int = 2
showSeats = ->
  room = process.env.PRACTICE_ROOM orElse 'courtyard'
  present "#{room} has #{seats} seats"
share {showSeats}
```

Save `entrance.mamba` beside it.

```mamba
grab {showSeats} from './seats.mamba'
showSeats()
```

Predict the three room names. Which line prints the translation without calling `showSeats`?

```bash
unset PRACTICE_ROOM MAMBA_TYPECHECK MAMBA_PARSER
mamba --strict -c -p entrance.mamba
PRACTICE_ROOM=gallery mamba --strict entrance.mamba
PRACTICE_ROOM=porch MAMBA_TYPECHECK=error node --require mambascript/register entrance.mamba
mamba entrance.mamba
```

The first `mamba` command prints the translation. Look for the path to `seats.mamba`. The compiler kept that path for later. The next three commands **run** the program. Expect `gallery`, `porch` and `courtyard`, each with two seats. The temporary assignments on one Bash command don’t carry over to the next. `PRACTICE_ROOM` is an application setting. `MAMBA_TYPECHECK` tells the loader how to handle type errors.

Now change just `2` in `seats.mamba` to `'two'`, including the quotes. In MambaScript 2.0.4, try each command separately. After each one, run `echo $?` immediately to read its exit status. Zero means the command reported success.

| Command | Prediction to check |
| --- | --- |
| `mamba --strict -c -p entrance.mamba` | Clean translation. You only asked to compile the entry. |
| `mamba --strict entrance.mamba` | The entry passes. Its CommonJS loader warns about `seats.mamba` and the program prints `courtyard has two seats`. |
| `mamba --strict -c -p entrance.mamba seats.mamba` | Both files are explicit inputs. The compiler stops at the mismatch with status 1. |
| `MAMBA_TYPECHECK=error node --require mambascript/register entrance.mamba` | Node installs the loader first. Loading the imported file fails before the room announcement. |

Put the number back. Use `MAMBA_PARSER=peg MAMBA_TYPECHECK=error node --require mambascript/register entrance.mamba` and expect `courtyard has 2 seats`. The [environment reference](/docs/reference/environment/) lists the loader’s options. For a strict compile of both files with both parsers, use the commands below. They leave the program stopped.

```bash
mamba --strict --parser fast -c -p entrance.mamba seats.mamba
mamba --strict --parser peg -c -p entrance.mamba seats.mamba
```

**Taking this to the hall?** Node’s `--require mambascript/register` installs the compiler before it loads `server.mamba`. The hall’s first import, `grab 'dotenv/config'`, then reads the application settings from the working directory. A compiler setting inside that file arrives too late to change how the entry was compiled. Check the launch command, then the working directory. In a service log, report only whether a required setting was present. Keep the values private.

### Run a file or import it

Save **`main.mamba`** in the same CommonJS folder. A program that doubles as a library often needs to keep its demonstration quiet when another file loads it.

```mamba
greet = (name :: String) -> "hi #{name}"
present greet 'cli' if require.main is module
share {greet}
```

Run `mamba main.mamba` and look for `hi cli`. Now save **`guest.mamba`** beside it.

```mamba
grab {greet} from './main.mamba'
present greet 'Ava'
```

Run `mamba guest.mamba`. You should see only `hi Ava`. The guard in `main.mamba` checks whether Node started with that file. This time the entry file is `guest.mamba`, so the guard skips the demonstration. The function is still shared.

### Build a command-line project

In the practice folder, use `mamba init cafe`, then `cd cafe`. If you already made `my-app` with [Start here](/docs/basics/start-here/), you can use `cd my-app` instead. The generator creates `package.json`, `src/index.mamba`, `src/greeter.mamba`, `tdd/index.spec.mamba`, `.gitignore` and `README.md`.

```bash
npm install
export PATH="$PWD/node_modules/.bin:$PATH"
npm start
npm test -- --runInBand
mamba -c src/*.mamba -o lib
mamba --strict -c src/*.mamba -o lib && echo "types ok"
```

Look for `Hello, world!`, a passing test and `types ok`. Bash expands `src/*.mamba` to the two source filenames. The compile commands write `lib/index.js` and `lib/greeter.js`. Open `package.json` and look for `mambascript/jest`. That transform tells Jest how to compile the test you just ran. Projects created with MambaScript 2.0.4 use Jest 30.5.2. The `overrides` section pins the packages that match test files. Updating the compiler leaves the settings in existing projects alone. See [Testing with Jest](/docs/hard-parts/testing-with-jest/).

### Compile a line of text

```bash
echo 'present [1..3]' | mambascript --js --bare
```

The pipe carries the text from `echo` into the compiler. Look for the three numbers inside a JavaScript array. You can practice [reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) without saving a source file.

### Run the compiler from a program

Stay in a CommonJS project with MambaScript installed locally. Save **`tally.mamba`** beside `package.json`. Run `mamba tally.mamba 2 3 4` and check that you get `9`. Converting the arguments to numbers before adding them keeps the result from turning into the string `234`.

```mamba
values = _.map process.argv.slice(2), Number
add = (total :: Number, value :: Number) -> total + value
present _.reduce values, add, 0
```

Now save **`tally-driver.mamba`** beside it. This program starts a new Node process for each command and waits for the output. The final comparison checks whether both parsers produce the same answer on another input.

```mamba
grab {execFileSync} from 'node:child_process'

cli = require.resolve 'mambascript/bin/mamba'
run = (args...) ->
  output = execFileSync process.execPath, [cli, args...], {encoding: 'utf8'}
  output.trim()

present run 'tally.mamba', '2', '3', '4'
js = run '-c', '-p', 'tally.mamba'
present _.first js.split '\n'
fast = run '--strict', '--parser', 'fast', 'tally.mamba', '10', '5'
peg = run '--strict', '--parser', 'peg', 'tally.mamba', '10', '5'
present fast is peg
```

Run `mamba tally-driver.mamba`. Expect `9`, a `// Generated by MambaScript` header with your installed version and `true`. The driver uses `require.resolve` to locate the compiler in the project and `process.execPath` to run the same Node executable. A shell command on your path alone won’t satisfy that module lookup.

## Where it breaks

**The command is missing.** Run `pwd` and look for the folder containing `package.json`. Check `npm ls mambascript`, then repeat the Bash `export` command from the top of this page. You can also run `npx mamba -v` from a project with a local installation.

**A syntax error stops the program.** Save `present (1 +` in a scratch file called `bad.mamba`. Run `mamba bad.mamba` and look for the first two lines.

```text
Error in bad.mamba
bad.mamba:1:9  SyntaxError  unclosed (: the ( on line 1, column 9 is never closed
```

The numbers point to line 1, column 9. Finish the expression as `present (1 + 2)` and run again. Expect `3`. The original diagnostic links to [MS1108 in the error reference](/docs/reference/errors/#ms1108).

**A type error appears and the program still runs.** Try `seats :: Int = "two"` in a scratch file. The default checker warns about MS2001. With `--strict`, the same mismatch stops compilation with exit code 1. Use the number `2` if you meant to count seats.

For tools that consume diagnostics, MambaScript 2.0.4 sends compile warnings and errors as a JSON array on standard error with `mamba -p --json`. A clean compile leaves that stream empty. Check the `severity` field for `warning` or `error`. Version 2.0.1 still prints warnings as text. Strict mode also catches ambiguous field guards (MS2011) and reversed loop dependencies (MS2013). The [2.0.4 web starters](/docs/basics/project-templates/) include `npm run check` for strict checks with both parsers.

**Generated files land beside the source.** Add `-o lib` to the compile command to choose a directory. Keep `lib/` in `.gitignore` if your project rebuilds those files. The project created by `mamba init` already does this.

**An option reaches the wrong program.** Put compiler options before the filename. The first `--` immediately after the filename separates the script from its arguments. Try `mamba greet.mamba -- -x` to pass `-x`. Try `mamba greet.mamba -- -- -x` to pass both `--` and `-x`.

**Node cannot load a module.** In an ES module project, choose paths for the files you plan to run. When running the source with `mamba index.mamba`, use `grab {add} from './math.mamba'`. When running generated JavaScript directly with Node, use `'./math.js'` in the source and compile both files with `mamba -c index.mamba math.mamba -o dist`. Then run `node dist/index.js`. The compiler keeps the path you wrote. See [Modules in depth](/docs/hard-parts/modules-in-depth/).

For a CommonJS file named `app.js` that loads MambaScript source, run `node -r mambascript/register app.js` or load `require('mambascript')` first. The `mamba` command installs that loading hook for you.

**The prompt gives `_` a different job.** In the REPL enter `1 + 1`, then `_ * 10`. You’ll see `20` because `_` holds the last value. Use `stdlib.first [7, 8, 9]` to call the library at the prompt. In a CommonJS file, write `_.first [7, 8, 9]`.

**You want to run the file as a command.** In Bash, put `#!/usr/bin/env mamba` on the first line of `tally.mamba` and run `chmod +x tally.mamba`. With `mamba` on the path, `./tally.mamba 2 3` should print `5`.

### MS2011 and a call that still runs

A shop records one order even though the payment failed. Save this deliberately ambiguous program as `order.mamba` in the practice folder.

```text
orders = []
add = (order) -> orders.push order
paid = no
add customer: 'Bo' if paid
present orders.length
```

Run each command separately. Watch both the output and the exit status.

| Command | What to check |
|---|---|
| `mamba order.mamba` | A warning and the count `1`. The call ran. |
| `mamba -p order.mamba` | Look for `add({ customer: paid ? 'Bo' : void 0 })`. The question sits inside the argument. |
| `mamba --strict --json -p order.mamba` | Exit status 1, no JavaScript and a diagnostic on standard error with code `MS2011`, severity `error` and line 4. |

The parser reads the final `if` as part of the value for `customer`. An unpaid order still reaches `add`, with `missing` as the customer’s name. [MS2011](/docs/reference/errors/#ms2011) flags that ambiguity. A fix depends on the shop’s rule.

**Should only paid orders enter the list?** Put the entire call under the condition.

```mamba
orders = []
add = (order) -> orders.push order
paid = no
if paid
  add {customer: 'Bo'}
present orders.length
```

**Should every order enter the list, with a name recorded only after payment?** Make the field’s condition explicit.

```mamba
orders = []
add = (order) -> orders.push order
paid = no
add {customer: ('Bo' if paid)}
present orders.length
present orders[0].customer
```

Run each replacement with `mamba --strict order.mamba`. The first prints `0`. The second prints `1` and `undefined`. Change `paid` to `yes` and try both again. Both now report one order, and the second prints `Bo`. Testing only a successful payment would have hidden the difference. See [decisions](/docs/basics/if-unless-otherwise/) for more examples.

## In the course

- Set up a terminal in [1.1 Welcome to the New World](/learn/1-1-welcome-to-the-new-world/).
- Run your first calculations in [3.1 Mana Basics](/learn/3-1-mana-basics/).
- Inspect generated code in [3.18 Reading your compiled JavaScript](/learn/3-18-reading-your-compiled-javascript/).
- Start an Express server in [4.1 The Runtime Beyond the Browser](/learn/4-1-the-runtime-beyond-the-browser/).
- Check a worker’s launch settings in [6.4 Opening the World Gate](/learn/6-4-opening-the-world-gate/).

## Go deeper

- Kyle Simpson, *You Don’t Know JS*, [Get Started, chapter 1, What Is JavaScript?](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/get-started/ch1.md), CC BY-NC-ND 4.0.
- Learn shell navigation with MDN’s [Command line crash course](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line).
- Read [Introduction](/book/01-introduction/) in *Smooth MambaScript*.
- Look up [command options](/docs/reference/cli/), [environment variables](/docs/reference/environment/) and [error messages](/docs/reference/errors/).
