---
title: MambaScript field guide
section: docs
tier: reference
description: Start with the words you write, then meet the tools that turn them into JavaScript. Each section includes a call from the implementation and a way to check your understanding.
---
# MambaScript field guide

A **language** gives you the words and rules for expressing an idea. A **library** gives you ready-made operations. An **API** is the set of calls that another program can rely on. In the examples below, `M` means the package imported from `mambascript`. The short “Example in context” lines come directly from reviewed source comments. Internal calls assume the surrounding compiler code. Use the complete examples when trying a program yourself.

## Before you type

Try the first example in the [playground](/examples/playground/). To use the examples that import packages, open a terminal with Node.js 24 and npm installed. Create one folder for your experiments.

```bash
mkdir cafe-notes
cd cafe-notes
npm init -y
npm install --save-exact mambascript@2.0.4
```

Save one complete example at a time in `bill.mamba`. Run `npx mamba bill.mamba` from that folder. The command uses the compiler installed in this project. Choose a topic below, predict its result, then try the small change before you open the answer.

## Language syntax

MambaScript uses indentation to show what belongs together. An arrow introduces a function. Its last expression supplies the result. An indented block can contain several steps. A short choice can fit on one line.

```mamba
foods :: String[] = ['lettuce', 'burger', 'pork chop']
label = (food :: String) -> if food is 'burger' then 'special' otherwise food
printFood = (food :: String) -> present label food
printFood food forEvery food in foods when food isnt 'lettuce'
```

Expect `special` and `pork chop` on separate lines. `when` filters the loop. `is` compares for equality. Prefer `isnt` for inequality. `aint` also compares two values, but repeating it changes how a [chain of comparisons](/docs/fancy/chained-comparisons/) works. `unless available` reads as “if available is false” for a Boolean. Both branches of a conditional can return values.

REFERENCE-syntax

Read the [keyword table](/docs/reference/keywords/), [operators](/docs/reference/operators/) and [reserved names](/docs/reference/reserved-words/) when a name or grouping surprises you.

PRACTICE-syntax

## Compiler API

For a build script that needs a string, call `M.cs2js(source, options)`. For an editor that wants to inspect a program, pause between stages.

REFERENCE-api

| Call | Input → result | Use it when |
|---|---|---|
| `M.parse` | source text → MambaScript tree | Inspect structure or diagnostics. |
| `M.compile` | MambaScript tree → plain JavaScript tree | Analyze the translation before printing. |
| `M.js` | JavaScript tree → source text | Choose compact or formatted output. |
| `M.jsWithSourceMap` | JavaScript tree and source name → code and map | Keep debugging locations alongside emitted code. |
| `M.smoothCompile` | source text → ES module text | Preserve imports and exports for an ES module host. |
| `M.createProject` | options → a reusable build session | Rebuild a small group of related modules after editing one file. |
| `M.register` | no arguments → Node loader setup | Load trusted MambaScript through CommonJS. |

```mamba
grab M from 'mambascript'
source = 'square = (n) -> n * n'
code = M.cs2js source, {bare: yes, typeCheck: 'error'}
present code
```

Look for a function that returns the product. A printed function does not call itself. Read the [compiler API](/docs/reference/api/) for options and entry points.

### What happens when one file changes?

A module is a file that offers values to other files. An import such as `grab {cost} from './price'` says that this file needs the value called `cost` in the price module. When a compiler remembers earlier work and repeats only the necessary parts, we call that **incremental compilation**.

```mamba
grab {createProject} from 'mambascript'
files = make Map [
  ['price.mamba', 'cost = (n :: Int) :: Int -> n * 4\nshare {cost}']
  ['app.mamba', "grab {cost} from './price'\npresent cost 3"]
]
project = createProject()
first = project.build files
present first.output.size
files.set 'price.mamba', 'cost = (n :: Int) :: Int -> n * 5\nshare {cost}'
present project.build(files).emitted.join ', '
present project.build(files).emitted.length
```

Expect `2`, `price.mamba`, then `0`. These are file counts and a filename. Building writes nothing to disk and never runs the app. The `files` map supplies the complete project on every call. The `output` map contains JavaScript text keyed by the source filename. The `emitted` list tells you what changed. A failed build leaves the previous successful result available. [Change the return type and recover a failed build](/docs/hard-parts/modules-in-depth/#check-the-files-together) to see which caller needs attention.

FIGURE-REBUILD

The diagram adds a receipt module and opening hours. The receipt calls `cost`, then converts the result to a string. Changing 4 to 5 preserves the **signature**, the types the function accepts and returns. Changing the return type can affect its caller. If files import one another in a circle, the compiler checks that group together. A circle can still read a value too early when the program runs. Keep initialization order explicit.

PRACTICE-api

## Standard library

The name `_` already refers to the standard library in ordinary MambaScript programs. Keep it free, including in parameter lists. A callback is a function you give to another function to call later or repeatedly.

REFERENCE-map

```mamba
prices :: Int[] = [4, 2, 4]
double = (price :: Int) -> price * 2
add = (sum, price) -> sum + price
present _.map prices, double
present _.reduce prices, add, 0
```

Expect a list containing 8, 4 and 8, then a total of 10. The starting value 0 also defines the total of an empty list.

| Question | Calls to look up |
|---|---|
| Which rows qualify? | `_.filter` keeps matches. `_.reject` removes them. `_.find` stops at the first match. |
| Is a rule true? | `_.some` needs one match. `_.every` needs all of them. |
| How do I organize records? | `_.groupBy` keeps the records per key. `_.countBy` keeps their counts. `_.sortBy` orders by a computed value. |
| Do I need a separate object? | `_.clone` copies the outer container. Check `_.cloneDeep` for nested data and `_.isEqual` for comparisons. |

The [standard library reference](/ecosystem/stdlib/) covers additional names and aliases.

PRACTICE-map

## Type system

`::` connects a name to a type. `String[]` means a list of strings. A `struct` describes fields that must exist together. A nullable type such as `String?` allows an absent value. An annotation helps the checker reason about a program. An incoming string still needs to be converted before you use it as a number.

REFERENCE-types

```mamba
struct LineItem
  name :: String
  cents :: Int

describe = (item :: LineItem) -> "#{item.name} costs #{item.cents} cents"
present describe {name: 'Tea', cents: 250}
```

Change `250` to `'250'` and compare `npx mamba -p bill.mamba` with `npx mamba --strict -p bill.mamba`. The first warns but prints JavaScript. The second stops at the mismatch. Keep values in cents until you need to display a price. See [structs and types](/docs/basics/structs-and-types/).

PRACTICE-types

## Parser and lexer

A **lexer** recognizes the pieces of a program, called tokens. A **parser** uses the language’s rules to connect those tokens into a tree. For `price = 4`, the pieces are a name, an assignment sign and a number. The tree records which name receives which value.

REFERENCE-lexer

The default fast parser reads that stream. The PEG fallback uses a preprocessor to express indentation before its grammar runs. Select `parser: 'fast'` or `parser: 'peg'` when comparing a program. Compare observable behavior and expected output as well as the generated text. Two implementations can agree on the same mistake.

Try the [interactive tree](/docs/reference/inside-the-compiler/) to see why moving a parenthesis changes the program.

PRACTICE-lexer

## MambaView

A template is a reusable description of a document with spaces for data. The output here is a string a server could send as HTML. A string has no live click handlers.

REFERENCE-html

```mamba
grab {MambaView} from 'mambascript'
page = MambaView.render 'p @body', {body: 'Coffee is ready'}
present page
```

Check for a paragraph containing the message. A template can execute code. Treat template source like program source. Read [MambaView](/ecosystem/mambaview/) for helpers and formatting.

PRACTICE-html

## Decision

Sometimes the consumer expects an element object instead of HTML. A **pragma** here is an object that knows how to create and recognize elements. Decision binds its tag functions to that object. This is the optional React or Preact integration. Kofu has its own view package.

REFERENCE-decision

Use this small stand-in to see the shape of the result without installing a renderer.

```mamba
grab {Decision} from 'mambascript'
Pragma =
  createElement: (type, props, children...) -> {type, props, children}
  isValidElement: (item) -> item exists and item.type exists
tags = Decision Pragma
title = tags.h1 'Lunch'
present title.type
present title.children[0]
```

Expect `h1` and `Lunch`. The stand-in lets you inspect an object. It has no browser rendering behavior.

With a compatible library in `Pragma`, use `tags = Decision Pragma` and then `tags.h1 'Today’s menu'`. Check the resulting element's type before passing it to the library's renderer. See [Decision](/docs/fancy/decision/) for nested calls and handlers.

PRACTICE-decision

## CLI

The command-line interface, or CLI, lets you use the compiler from a terminal. In a project with the compiler installed and a file named `bill.mamba`, choose the result you want.

REFERENCE-cli

| Command | Expected effect |
|---|---|
| `npx mamba bill.mamba` | Run the program. |
| `npx mamba -p bill.mamba` | Inspect emitted JavaScript on standard output. |
| `npx mamba -c bill.mamba -o dist` | Write generated code to the output directory. |
| `npx mamba --strict -p bill.mamba` | Stop on type errors while preparing output. |

Use the [command-line reference](/docs/reference/cli/) for module formats, input and output flags.

PRACTICE-cli

## Diagnostics

A diagnostic is a message about your program. Start with the first reported location, read the surrounding expression, fix one cause and run the same command again. A missing quote on an earlier line may cause the parser to stop later.

Try replacing the contents of `bill.mamba` with this deliberately inconsistent declaration.

```text
price :: Int = 'Tea'
present price
```

Run `npx mamba --strict -p bill.mamba`. The compiler points to line 1, column 1. The headline says `price is declared as Int, but this value is String`. Its identifier is [MS2001](/docs/reference/errors/#ms2001). If this field is the price in cents, change `'Tea'` to `250`. Repeat the command. You should now see JavaScript. Run the file without `-p` to see its result.

Without `--strict`, the default warning can appear alongside usable JavaScript. A syntax error still stops translation. A warning gives you a chance to correct an assumption before it becomes a bad total.

REFERENCE-diagnostic

### Which part of the program should I change?

Try one row at a time in `bill.mamba`. For MS2011 and MS2013, include the setup described below the table. Use `npx mamba --strict --json -p bill.mamba` to read the code, location and severity without running the file. The table uses MambaScript 2.0.4’s default parser.

| Code | Source to inspect | What to change |
|---|---|---|
| [MS1108](/docs/reference/errors/#ms1108) | `present (1 + 2` | Look at column 9. The opening parenthesis needs a partner. Try `present (1 + 2)`. |
| [MS1124](/docs/reference/errors/#ms1124) | `const total = 3` | The first assignment introduces the variable. Write `total = 3`. It can be reassigned later. |
| [MS2001](/docs/reference/errors/#ms2001) | `total :: Int = '3'` | Use `3` for a count. Keep the quotes and choose `String` if the digits identify an item. |
| [MS2011](/docs/reference/errors/#ms2011) | `add customer: 'Bo' if paid` | Choose whether the condition controls the call or the value. [Run both repairs](/docs/basics/command-line/#ms2011-and-a-call-that-still-runs). |
| [MS2013](/docs/reference/errors/#ms2013) | `(cell forEvery row in grid forEvery cell in row)` | Write the outer loop last. See the example below. |
| [MS3004](/docs/reference/errors/#ms3004) | `grab * from './price'` | Give the imported group a local name with `grab * as prices from './price'`. Running the program also requires the module. |

For MS2011, use the complete order example linked above. For MS2013, put `grid = [[1, 2], [3]]` on the first line and `present` followed by the expression on the second. The compiler points to the final `row`. Read the loops from right to left. Which one gives `row` a value?

Try the corrected second line, `present (cell forEvery cell in row forEvery row in grid)`. Run `npx mamba --strict bill.mamba`. Expect `[ [ 1, 2 ], [ 3 ] ]`. Each inner loop collects a row. The outer loop collects those lists. See [comprehensions](/docs/fancy/comprehensions/) to compare this order with an indented loop.

Add `--parser peg` before the filename to compare diagnostics. For the unmatched parenthesis, `const` and missing `as` above, PEG reports [MS1900](/docs/reference/errors/#ms1900). For the three type-checking examples, both parsers report the same code. When sharing a diagnostic, include the compiler version, parser and the smallest input that reproduces the issue.

PRACTICE-diagnostic

## Compiler internals

A **syntax tree** is a nested description of your program. A **compiler pass** reads or changes that description. Different passes check the types, simplify expressions, translate to JavaScript and print the result. Inspecting the tree between passes helps isolate a change.

REFERENCE-internals

A useful way to track a translation bug is to ask where the result first diverges from your prediction. Inspect the original token positions, then `toBasicObject()` on the source tree, then the JavaScript tree, then the printed file. Compare optimized and unoptimized output before deciding the parser is at fault. Test the same input with a known answer.

Follow [the compiler walkthrough](/docs/reference/inside-the-compiler/) for the visual version or move on to [Kofu](/docs/reference/kofu-guide/) to build the interface.

PRACTICE-internals
