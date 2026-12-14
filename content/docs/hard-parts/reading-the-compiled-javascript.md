---
title: Reading the compiled JavaScript
section: docs
tier: hard-parts
description: How to look at what the compiler made of your program, what every generated name means, which constructs become helpers, and how to use the output to understand a bug or a surprise.
sessions: [3.1, 3.4, 5.3, 9.6]
go-deeper: ["YDKJS: ES6 & Beyond (1st ed.) ch1 ES? Now & Future (transpiling) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch1.md", "MDN: JavaScript reference — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference", "Book: 01 Introduction"]
---
# Reading the compiled JavaScript

MambaScript does not run by itself. The compiler turns each `.mamba` file into a JavaScript file that the browser or Node actually executes, and that file is yours to read: `mamba -c -p app.mamba` prints it. The output is deliberately plain and regular, so that once you know a dozen generated names and the handful of helpers, you can read any of it, which is the fastest way to answer "what does this construct really do", to understand a stack trace, and to see why a surprise happened. Every docs page on this site shows the compiled JavaScript next to its examples; this page is the key to reading it.

> **If you already know JavaScript:** the output is ES5-style: `var` declarations hoisted to the top of each function, `function` expressions (no arrows, no `class`, no `let`/`const`), prototype chains for blueprints, loops for comprehensions and null checks for existence tests, with native `async`/`await`, generators, template literals (for tagged templates only), `import`/`export` (in ESM mode), BigInt and `Map`/`Set` left as they are. Helpers (`extends$`, `isOwn$`, `objectWithoutKeys$`) are emitted once per file, only when used.

## Syntax

| Command | What it shows |
|---|---|
| `mamba -c -p file.mamba` | the JavaScript, printed instead of written |
| `mamba -c -p --esm file.mamba` | the same with `import`/`export` output |
| `mamba -c -p --no-typecheck file.mamba` | without the type walk (same output, no warnings) |
| `mamba -c file.mamba -o lib` | write `.js` files into a folder |
| `mamba -c --json file.mamba` | diagnostics as JSON on standard error, for editors |
| `mambascript --js --bare -i file.mamba` | the fine-grained compiler; `--parser peg` for the fallback parser |
| `mambascript --tokens -i file.mamba` | the token stream |
| `mambascript --parse -i file.mamba` | the syntax tree |
| `--source-map`, `--source-map-file FILE` | a source map, for stack traces that point at `.mamba` lines |

## Examples

```mamba
# declarations are collected at the top of each function; the first assignment is the declaration
greet = (name) ->
  message = "hello #{name}"
  if name.length > 4 then message += '!'
  message
present greet 'Sera'
present greet 'Kestrel'
```
Prints `hello Sera` and `hello Kestrel!`. In the output, `var greet;` sits at the top of the file and `var message;` at the top of `greet`; the interpolation is `'hello ' + name`, and the trailing `message` has become `return message;`.

```mamba
# a comprehension and a tail-position loop compile to the same collecting function
squares = (n * n forEvery n in [1, 2, 3])
present squares
tens = (xs) ->
  forEvery x in xs
    x * 10
present tens [1, 2]
```
Prints `[ 1, 4, 9 ]` and `[ 10, 20 ]`. Both become `function (accum$) { for (…) { accum$.push(…); } return accum$; }.call(this, [])`: `accum$` is the array being built.

```mamba
# existence checks and soaks become typeof guards and null checks
reportName = (user) ->
  name = user?.profile?.name ? 'anon'
  "#{name} is #{if user? then 'known' otherwise 'unknown'}"
present reportName {profile: {name: 'Sera'}}
present reportName nothing
```
Prints `Sera is known` and `anon is unknown`. `user?` is `null != user` (with a `typeof` guard when the name might be undeclared), `?.` chains into nested `null !=` tests, and `? 'anon'` is a conditional expression on the same test.

```mamba
# a blueprint is a constructor function and prototype assignments; inheritsFrom adds extends$ and __super__
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"
blueprint Dog inheritsFrom Animal
  speak: -> super() + ' (woof)'
present (make Dog 'Rex').speak()
```
Prints `Rex makes a sound (woof)`. The output has `function Animal(param$) { this.name = param$; }`, `Animal.prototype.speak = function () {…}`, and for `Dog` a call to the `extends$` helper followed by `Dog.__super__.speak.apply(this, arguments) + ' (woof)'`.

```mamba
# a realistic one: an order report, with every kind of lowering in a dozen lines
struct Order
  customer :: String
  total :: Float
  shipped :: Boolean

report = (orders :: Order[]) ->
  pending = (order forEvery order in orders when not order.shipped)
  forEvery order in pending when order.total > 100
    present "#{order.customer} gets free shipping"
  unless pending.length
    present 'everything has shipped'
  pending.length

orders = [
  {customer: 'Sera', total: 160, shipped: no}
  {customer: 'Bran', total: 40, shipped: no}
  {customer: 'Kestrel', total: 500, shipped: yes}
]
present report orders
```
Prints `Sera gets free shipping` and `2`. In the output: the `struct` has vanished; `pending` is an `accum$` function with `if (order.shipped) continue;` as the filter; the `forEvery … when` is an indexed `for` with `cache$`, `i$` and `length$` and `if (!(order.total > 100)) continue;`; `unless` is `if (!pending.length)`; `present` is declared once as `var present = console.log` at the top of the file.

## The generated names

The compiler often uses `$` in generated names and may append a number. Your own identifiers can include `$` too. Follow where each name is assigned and read to understand its role.

| Name | Meaning |
|---|---|
| `cache$`, `cache$1`, … | a value the compiler had to read more than once, stored so that it is evaluated only once: the array of a `forEvery`, the object of a destructuring, a soak's base |
| `i$`, `length$` | the index and the length of an indexed `for` loop over a list or a range |
| `accum$` | the array a comprehension or collected loop pushes into |
| `param$` | a parameter written as `@name`, assigned to `this.name` on entry |
| `ref$` | the temporary of a destructuring default (`null != (ref$ = o.a) ? ref$ : 1`) |
| `e$` | the `catch` parameter; your `onFail e` name is assigned from it so that it is function scoped |
| `this$`, `instance$` | the captured `this` of a `=>` function; `instance$` for a bound method in a constructor |
| `super$` | the parent passed into a blueprint's wrapping function |
| `name$` | a renamed export in ESM output (`share {PORT: 3000}` becomes `PORT$ = 3000; export {PORT$ as PORT}`) |
| `Child.__super__` | the parent prototype, set by `extends$`; `super` calls go through it |

Look for these helpers and bindings when the program uses the corresponding features.

| Helper | Emitted for |
|---|---|
| `isOwn$(o, p)` | `forEvery own k of obj`, and inside `extends$` |
| `extends$(child, parent)` | `inheritsFrom`: copies statics, links prototypes, sets `__super__` |
| `objectWithoutKeys$(obj, keys)` | `{a, rest...} = obj` (object rest) |
| `_module_` | the `module Name` namespace form (prepended by `mamba`) |
| `var _ = require('mambascript/stdlib')` | any use of the `_` standard library |
| `var present = console.log, complain = console.warn` | `present` / `complain`, unless you define them yourself |

Spread and rest use the platform: `f xs...` is `f.apply(null, Array.from(xs))`, `(first, rest...) ->` slices `arguments`, `{a..., b: 1}` is `Object.assign({}, a, {b: 1})`, powers use `Math.pow(a, b)` in 2.0.0 and 2.0.1 or native `a ** b` in the 2.0.2 candidate, `x in [1, 2]` is `x === 1 || x === 2`, `list[1..2]` is `list.slice(1, +2 + 1 || 9e9)` (the `9e9` stands in for "to the end" when the upper bound is `-1`), and `"a #{b}"` is `'a ' + b`.

Two commands, two wrappers. `mamba -c` emits a bare file (its top-level `var`s are module-scoped in Node anyway) and wraps only a program with a top-level `waitForIt`, in `(async function () { … }.call(this))`. The fine-grained `mambascript --js` wraps every program in `void function () { … }.call(this);` unless you pass `--bare`, which is how the compiler guarantees that a script's top-level names cannot leak into the global object when the file is loaded as a plain script.

## Reading a whole file

Start at the header comment to identify the compiler version. In ES module output, look for imports. Next find any variable declarations and output bindings such as `present`. Follow the program body and look below it for helper functions. A program with a top-level `waitForIt` is wrapped in `(async function () { … }.call(this))` in CommonJS output and left flat, with a real top-level `await`, in ESM output.

Inside a function the same pattern repeats: one `var` line for the function's names, then the body, with `return` placed on the last expression (pushed into each branch of a trailing `if`, each `case` of a trailing `consider`, both blocks of a trailing `attempt`). A statement in value position (`x = if …`, `x = consider …`, `x = attempt …`) becomes either a conditional expression or the construct wrapped in `function () { … }.call(this)` so that it can return. That wrapper, and the `accum$` one, are the two places where a stack trace will show an anonymous function you did not write.

Compiled line numbers do not match source lines, because declarations move up and single lines expand. A source map (`--source-map-file`) fixes stack traces in Node and the browser; `mamba app.mamba` installs one for the running process.

## Using the output to debug

**"My function returned an array."** Look for `accum$`: a loop was in tail position and got collected. Add `return`.

**"The variable kept its old value."** Look at the `var` line of the enclosing function: if the name is not there, the assignment wrote to an outer variable (no shadowing). A parameter or `do (x) ->` puts it on the inner line.

**"`@` was undefined / was the global object."** Find the call. A bare `f()` or a method handed to another function compiles to a call with no receiver; the [`@` rules page](/docs/hard-parts/this/) explains, and the fix (`=>`, `bind`) shows up as `this$` or `instance$` in the output.

**"The postfix `if` did not guard the call."** `save name: n if ok` compiles to `save({name: ok ? n : void 0})`: the condition went into the value. Braces move it back out.

**"Two parsers disagree."** `mambascript --js --bare --parser peg -i file.mamba` compiles with the fallback parser; identical output is the parity the project guarantees, and a difference is a bug worth reporting with the smallest file that shows it.

**"The error message points at the wrong place."** Read the frame in the diagnostic (`file:line:col`, the underlined span, the paragraph, the `Fix:` block and the `See` link to `/docs/reference/errors#msNNNN`). An MS1101 ("indented line without an opener") almost always means the previous line's indentation, not this one's.

## Where it breaks

**Type checking and strict execution are separate.** The compiler’s `--strict` flag controls type errors. ES modules always execute in strict mode. CommonJS output does not automatically add a strict-mode directive. A backtick literal becomes a call to `eval`, so it cannot switch the enclosing function into strict mode.

**Backtick literals are `eval`.** `` `0xFF & ~0x0F` `` compiles to `eval('0xFF & ~0x0F')`: a direct eval that sees your locals and defeats optimisation. A function expression inside needs parentheses. Use it for a lesson about a JavaScript-only behaviour, not for speed.

**Blueprints are ES5 constructors, not `class`.** That is why `inheritsFrom Array` does not give a real array, why there are no `#private` fields or `get`/`set`, and why `new.target` has no spelling. See [Prototypes](/docs/hard-parts/prototypes/).

**`=>` is a function, not an arrow.** `arguments` inside it is its own; the `this` is captured through `this$`. Use `(args...) =>` for the rest.

**Types leave no trace, including their checks.** An annotation is verified at compile time only; the output has no run-time guard. Validate input at the boundary if the shape matters at run time.

**Numbers may print differently.** `3000` can appear as `3e3`, `1_000_000` as `1000000`; hex and binary literals become decimal. The values are identical.

**Generated names are not stable across edits.** `cache$1` can become `cache$2` when a line is added. Never reference a generated name from a backtick literal.

## In the course

- 3.1 Mana Basics (Variables, Data Types, Operators, and Control Flow): the first `mamba -c -p`, and the aside that shows the JavaScript next to each construct — /learn/3-1-mana-basics/
- 3.4 Objects and Orcs (Object-Oriented Programming): what `blueprint` becomes, and why a method lives once — /learn/3-4-objects-and-orcs/
- 5.3 Summoned Familiars (Claude Code, Cursor, and Agentic Workflows): reviewing an agent's MambaScript line by line, with the output as the second opinion — /learn/5-3-summoned-familiars/
- 9.6 The Runesmith's Forge (TypeScript Conversion and Design Doc): the output of the two compilers side by side — /learn/9-6-the-runesmiths-forge/
- Unit 3 addition, "Reading your compiled JavaScript" (`mamba -c -p`, `var` hoisting, `cache$`, `accum$`, `this$`, the helpers): this page is its reading.

## Go deeper

- You Don't Know JS: ES6 & Beyond, 1st edition, chapter 1 (transpiling, shims and polyfills) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch1.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The topic follows its chapter; the explanations and code here are original.
- MDN: JavaScript reference, for every construct the output uses — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference
- Why MambaScript: one program and its output, side by side — /prompts/why-mambascript/
- Smooth MambaScript, chapter 1, Introduction — /book/01-introduction/
- Reference: the whole reference shows each construct beside its JavaScript; Command line; API; Parsers — /docs/reference/, /docs/reference/#command-line, /docs/reference/#api, /docs/reference/#parsers
- Related pages: /docs/basics/command-line/, /docs/hard-parts/everything-is-an-expression/, /docs/hard-parts/scope-and-closures/, /docs/fancy/embedded-javascript/
