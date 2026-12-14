---
title: MambaScript field guide
section: docs
tier: reference
description: Start with the words you write, then meet the tools that turn them into JavaScript. Each section includes a call from the implementation and a way to check your understanding.
---
# MambaScript field guide

A **language** gives you the words and rules for expressing an idea. A **library** gives you ready-made operations. An **API** is the set of calls that another program can rely on. In the examples below, `M` means the package imported from `mambascript`. The short “Example in context” lines come directly from reviewed source comments. Internal calls assume the surrounding compiler code. Use the complete examples when trying a program yourself.

## Language syntax

MambaScript uses indentation to show what belongs together. An arrow introduces a function. Its last expression supplies the result. An indented block can contain several steps. A short choice can fit on one line.

```mamba
foods :: String[] = ['lettuce', 'burger', 'pork chop']
label = (food :: String) -> if food is 'burger' then 'special' otherwise food
printFood = (food :: String) -> present label food
printFood food forEvery food in foods when food isnt 'lettuce'
```

Expect `special` and `pork chop` on separate lines. `when` filters the loop. `is` compares for equality. Prefer `isnt` for inequality. `aint` is its equivalent alias. `unless available` reads as “if available is false” for a Boolean. Both branches of a conditional can return values.

REFERENCE-syntax

Read the [keyword table](/docs/reference/keywords/), [operators](/docs/reference/operators/) and [reserved names](/docs/reference/reserved-words/) when a name or grouping surprises you.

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
| `M.register` | no arguments → Node loader setup | Load trusted MambaScript through CommonJS. |

```mamba
grab M from 'mambascript'
source = 'square = (n) -> n * n'
code = M.cs2js source, {bare: yes, typeCheck: 'error'}
present code
```

Look for a function that returns the product. A printed function does not call itself. Read the [compiler API](/docs/reference/api/) for options and entry points.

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

## Type system

`::` connects a name to a type. `String[]` means a list of strings. A `struct` describes fields that must exist together. A nullable type such as `String?` allows an absent value. An annotation helps the checker reason about a program. It does not convert incoming text to a number.

REFERENCE-types

```mamba
struct LineItem
  name :: String
  cents :: Int

describe = (item :: LineItem) -> "#{item.name} costs #{item.cents} cents"
present describe {name: 'Tea', cents: 250}
```

Change `250` to `'250'` and compare warning mode with strict mode. Keep values in cents until you need to display a price. See [structs and types](/docs/basics/structs-and-types/).

## Parser and lexer

REFERENCE-lexer

The default fast parser reads that stream. The PEG fallback uses a preprocessor to express indentation before its grammar runs. Select `parser: 'fast'` or `parser: 'peg'` when comparing a program. Compare observable behavior and expected output as well as the generated text. Two implementations can agree on the same mistake.

Try the [interactive tree](/docs/reference/inside-the-compiler/) to see why moving a parenthesis changes the program.

## MambaView

A template is a reusable description of a document with spaces for data. The output here is a string a server could send as HTML. A string has no live click handlers.

REFERENCE-html

```mamba
grab {MambaView} from 'mambascript'
page = MambaView.render 'p @body', {body: 'Coffee is ready'}
present page
```

Check for a paragraph containing the message. A template can execute code. Treat template source like program source. Read [MambaView](/ecosystem/mambaview/) for helpers and formatting.

## Decision

Sometimes the consumer expects an element object instead of HTML. A **pragma** here is an object that knows how to create and recognize elements. Decision binds its tag functions to that object. This is the optional React or Preact integration. Kofu has its own view package.

REFERENCE-decision

With a compatible library in `Pragma`, use `tags = Decision Pragma` and then `tags.h1 'Today’s menu'`. Check the resulting element's type before passing it to the library's renderer. See [Decision](/docs/fancy/decision/) for nested calls and handlers.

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

## Diagnostics

A diagnostic is a message about your program. Start with the first reported location, read the surrounding expression, fix one cause and run the same command again. A missing quote on an earlier line may cause the parser to stop later.

REFERENCE-diagnostic

Use `--json` for editor integration. Look up the diagnostic identifier in the [error catalog](/docs/reference/errors/). When reporting a problem, pare the file down to the smallest fictional example that still produces it.

## Compiler internals

REFERENCE-internals

A useful way to track a translation bug is to ask where the result first diverges from your prediction. Inspect the original token positions, then `toBasicObject()` on the source tree, then the JavaScript tree, then the printed file. Compare optimized and unoptimized output before deciding the parser is at fault. Test the same input with a known answer.

Follow [the compiler walkthrough](/docs/reference/inside-the-compiler/) for the visual version or move on to [Kofu](/docs/reference/kofu-guide/) to build the interface.
