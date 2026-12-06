---
title: Reading Your Compiled JavaScript
subtitle: mamba -c -p, var hoisting, cache$, accum$, this$, the helpers
hook: "Open the JavaScript your program became and read it line by line; nothing in it is magic."
read: 55
artifact: "compiled-reading.md plus source/output fixtures with annotated helper behavior"
docs:
  - /docs/hard-parts/reading-the-compiled-javascript/
  - /docs/fancy/implicit-calls/
  - /docs/fancy/tagged-templates/
  - /docs/reference/api/
say:
  - "Start with a small source fixture and its output from the same compiler version."
  - "Compare both parsers with identical options, then connect the generated assignments and returns to observable source behavior."
---

## The hook

A stack trace points at an accum$ array you never wrote. Another function contains this$ and a helper whose name looks generated. The compiler has not hidden a second program from you; it has made your source semantics explicit in JavaScript. Today you read that translation without treating every generated temporary as a new language feature. You will connect source expressions to assignments, returns, cached evaluations and bound receivers, then use that map to explain an actual result.

## The idea

Start with a small source fixture and its output from the same compiler version. Identify user names first, generated names second and runtime operations third. Ask what semantic problem each generated piece solves: collecting values, evaluating an operand once, preserving a receiver or linking prototypes. Generated spelling is an implementation detail, so do not assert exact temporary names in application tests. Assert behavior, then use the output to understand why that behavior occurs.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Before compiling, mark every source expression that can have a side effect. Predict how many times it should execute. Mark the final value of each function and every place @ must remain stable. Now inspect the output and locate the assignments or helper calls that preserve those promises. If a temporary appears, explain what would go wrong if the original expression were repeated instead. That explanation matters more than memorizing a helper name.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: reading the compiled javascript

MambaScript does not run by itself. The compiler turns each `.mamba` file into a JavaScript file that the browser or Node actually executes, and that file is yours to read: `mamba -c -p app.mamba` prints it. The output is deliberately plain and regular, so that once you know a dozen generated names and the handful of helpers, you can read any of it, which is the fastest way to answer "what does this construct really do", to understand a stack trace, and to see why a surprise happened. Every docs page on this site shows the compiled JavaScript next to its examples; this page is the key to reading it.

> **If you already know JavaScript:** the output is ES5-style: `var` declarations hoisted to the top of each function, `function` expressions (no arrows, no `class`, no `let`/`const`), a CoffeeScript-style lowering of classes, comprehensions and existence checks, with native `async`/`await`, generators, template literals (for tagged templates only), `import`/`export` (in ESM mode), BigInt and `Map`/`Set` left as they are. Helpers (`extends$`, `isOwn$`, `objectWithoutKeys$`) are emitted once per file, only when used.

### Syntax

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

### Examples

```mamba
# declarations are collected at the top of each function; the first assignment is the declaration
greet = (name :: String) :: String ->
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
tens = (xs :: Number[]) :: Number[] ->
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

report = (orders :: Order[]) :: Int ->
  pending = _.reject orders, (order :: Order) -> order.shipped
  printShipping = (order :: Order) :: () -> present "#{order.customer} gets free shipping"
  printShipping order forEvery order in pending when order.total > 100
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
Prints `Sera gets free shipping` and `2`. In the output: the `struct` has vanished; `pending` is an `_.reject` call with a predicate that reads `order.shipped`; free use of `_` adds a module binding for the bundled library; the `forEvery … when` is an indexed `for` with `cache$`, `i$` and `length$` and `if (!(order.total > 100)) continue;`; `unless` is `if (!pending.length)`; `present` is declared once as `var present = console.log` at the top of the file.

### The generated names

Every name the compiler invents ends in `$`, which no MambaScript identifier can, so they never collide with yours. The ones you will meet:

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

And the helpers, written out at the bottom of the file only when a construct needs them:

| Helper | Emitted for |
|---|---|
| `isOwn$(o, p)` | `forEvery own k of obj`, and inside `extends$` |
| `extends$(child, parent)` | `inheritsFrom`: copies statics, links prototypes, sets `__super__` |
| `objectWithoutKeys$(obj, keys)` | `{a, rest...} = obj` (object rest) |
| `_module_` | the `module Name` namespace form (prepended by `mamba`) |
| `var _ = require('mambascript/stdlib')` | any use of the `_` standard library |
| `var present = console.log, complain = console.warn` | `present` / `complain`, unless you define them yourself |

Spread and rest use the platform: `f xs...` is `f.apply(null, Array.from(xs))`, `(first, rest...) ->` slices `arguments`, `{a..., b: 1}` is `Object.assign({}, a, {b: 1})`, `a ** b` is `Math.pow(a, b)`, `x in [1, 2]` is `x === 1 || x === 2`, `list[1..2]` is `list.slice(1, +2 + 1 || 9e9)` (the `9e9` stands in for "to the end" when the upper bound is `-1`), and `"a #{b}"` is `'a ' + b`.

Two commands, two wrappers. `mamba -c` emits a bare file (its top-level `var`s are module-scoped in Node anyway) and wraps only a program with a top-level `waitForIt`, in `(async function () { … }.call(this))`. The fine-grained `mambascript --js` wraps every program in `void function () { … }.call(this);` unless you pass `--bare`, which is how the compiler guarantees that a script's top-level names cannot leak into the global object when the file is loaded as a plain script.

### Reading a whole file

The shape of a compiled file is always the same. First the header comment, `// Generated by MambaScript 2.0.0`. Then, in ESM output, every `import`. Then one `var` line listing every top-level name in alphabetical order, then the `present`/`complain` line if used, then the code in source order, then the helpers. A program with a top-level `waitForIt` is wrapped in `(async function () { … }.call(this))` in CommonJS output and left flat, with a real top-level `await`, in ESM output.

Inside a function the same pattern repeats: one `var` line for the function's names, then the body, with `return` placed on the last expression (pushed into each branch of a trailing `if`, each `case` of a trailing `consider`, both blocks of a trailing `attempt`). A statement in value position (`x = if …`, `x = consider …`, `x = attempt …`) becomes either a conditional expression or the construct wrapped in `function () { … }.call(this)` so that it can return. That wrapper, and the `accum$` one, are the two places where a stack trace will show an anonymous function you did not write.

Compiled line numbers do not match source lines, because declarations move up and single lines expand. A source map (`--source-map-file`) fixes stack traces in Node and the browser; `mamba app.mamba` installs one for the running process.

### Using the output to debug

**"My function returned an array."** Look for `accum$`: a loop was in tail position and got collected. Add `return`.

**"The variable kept its old value."** Look at the `var` line of the enclosing function: if the name is not there, the assignment wrote to an outer variable (no shadowing). A parameter or `do (x) ->` puts it on the inner line.

**"`@` was undefined / was the global object."** Find the call. A bare `f()` or a method handed to another function compiles to a call with no receiver; the [`@` rules page](/docs/hard-parts/this/) explains, and the fix (`=>`, `bind`) shows up as `this$` or `instance$` in the output.

**"The postfix `if` did not guard the call."** `save name: n if ok` compiles to `save({name: ok ? n : void 0})`: the condition went into the value. Braces move it back out.

**"Two parsers disagree."** `mambascript --js --bare --parser peg -i file.mamba` compiles with the fallback parser; identical output is the parity the project guarantees, and a difference is a bug worth reporting with the smallest file that shows it.

**"The error message points at the wrong place."** Read the frame in the diagnostic (`file:line:col`, the underlined span, the paragraph, the `Fix:` block and the `See` link to `/docs/reference/errors#msNNNN`). An MS1101 ("indented line without an opener") almost always means the previous line's indentation, not this one's.

### Where it breaks

**The output is not strict.** No `'use strict'` is emitted, so a bare call's `this` is the global object, a write to a frozen property fails silently, and `arguments` stays linked to parameters. To opt in, put a backtick literal `` `'use strict'` `` as the first line of a function, or wrap the project in a module (ESM output is strict by nature).

**Backtick literals are `eval`.** `` `0xFF & ~0x0F` `` compiles to `eval('0xFF & ~0x0F')`: a direct eval that sees your locals and defeats optimisation. A function expression inside needs parentheses. Use it for a lesson about a JavaScript-only behaviour, not for speed.

**Blueprints are ES5 constructors, not `class`.** That is why `inheritsFrom Array` does not give a real array, why there are no `#private` fields or `get`/`set`, and why `new.target` has no spelling. See [Prototypes](/docs/hard-parts/prototypes/).

**`=>` is a function, not an arrow.** `arguments` inside it is its own; the `this` is captured through `this$`. Use `(args...) =>` for the rest.

**Types leave no trace, including their checks.** An annotation is verified at compile time only; the output has no run-time guard. Validate input at the boundary if the shape matters at run time.

**Numbers may print differently.** `3000` can appear as `3e3`, `1_000_000` as `1000000`; hex and binary literals become decimal. The values are identical.

**Generated names are not stable across edits.** `cache$1` can become `cache$2` when a line is added. Never reference a generated name from a backtick literal.

### Reading laboratory: implicit calls

An *implicit call* is a function call written without parentheses: `present total` instead of
`present(total)`. The function name comes first, a space, then the arguments separated by commas, and the
call runs to the end of the line. Objects passed this way may drop their braces too (`listen port: 3000`),
and the arguments may continue on indented lines below the call. The result reads like an instruction:
`save order`, `greet 'Ada', '?'`. The cost is that the compiler, not you, decides where the call ends,
and it always decides "as far as possible".

> **If you already know JavaScript:** `greet 'Ada', '?'` is `greet('Ada', '?')`; `listen port: 3000` is
> `listen({port: 3000})`; a function name on its own, `present greet`, passes the function as a value, as it
> would in JavaScript, and never calls it.

### Syntax

| Form | Meaning |
|---|---|
| `f a, b` | `f` called with `a` and `b`; the arguments run to the end of the line |
| `f a, key: 1, other: 2` | a trailing object without braces becomes the last argument |
| `f` then indented `key: value` lines | the object continues below the call |
| `f(` then indented arguments then `)` | arguments one per line, no commas needed |
| `list.sort (a, b) -> a - b` | a function written last is the last argument |
| `f (g 2), 3` | parentheses around one argument keep it one argument |
| `f` on its own | not a call: the function itself, as a value |
| `f()` | a call with no arguments; without the parentheses nothing is called |

A string glued to a name with no space, `tag"text"`, is not an implicit call but a
[tagged template](/docs/fancy/tagged-templates/).

### Readable alternative

Whitespace calls are the everyday form. Add parentheses when a nested call needs a visible boundary,
when you chain beyond a callback, or when the unwrapped version would make a reader count arguments.
Keep braces around object arguments so a later postfix condition cannot silently change their meaning.

```mamba
listen = (options) -> "listening on #{options.host}:#{options.port}"
# fancy: implicit-calls: the object has no braces and the call has no parentheses (https://mambascript.org/docs/fancy/implicit-calls)
present listen host: 'localhost', port: 3000

# the plain form says the same thing
present listen({host: 'localhost', port: 3000})
```
It prints `listening on localhost:3000` twice. The agent skill writes the comment above when it leaves
a call brace-less and parenthesis-free in a place where a reader would have to stop and count.

### Examples

```mamba
greet = (name :: String, punctuation :: String = '!') :: String -> "hello #{name}#{punctuation}"
present greet 'Ada'
present greet 'Ada', '?'
present Math.max 3, 9, 4
```
It prints `hello Ada!`, `hello Ada?` and `9`. Each call runs to the end of its line, so
`present greet 'Ada', '?'` is one `present` call whose single argument is one `greet` call with two
arguments.

```mamba
present [3, 1, 2].sort (a, b) -> a - b
present [1, 2, 3].map (n) -> n * 2
total = [1, 2, 3].reduce ((sum, n) -> sum + n), 0
present total
```
It prints `[ 1, 2, 3 ]`, `[ 2, 4, 6 ]` and `6`. A function written as the last argument needs no
parentheses; a function that is *not* the last argument (the `reduce` callback, followed by the `0`)
uses a pair here to make the end of its body explicit to the reader.

```mamba
listen = (options) -> "#{options.host}:#{options.port}"
present listen
  host: 'localhost'
  port: 3000
present listen host: 'guild.example', port: 80
```
It prints `localhost:3000` and `guild.example:80`. The object continues below the call on indented lines,
one member per line, no braces and no commas, and the brace-less object on one line is the other spelling
of the same call.

```mamba
blueprint Order
  constructor: (@customer, @items = []) ->
  add: (name :: String, price :: Number) ->
    @items.push {name, price}
    @
  total: -> _.reduce @items, ((sum, item) -> sum + item.price), 0

order = make Order 'Ada'
order.add 'rice', 12
order.add 'beans', 8
present "#{order.customer} owes #{order.total()}"
```
It prints `Ada owes 20`. `make Order 'Ada'`, `order.add 'rice', 12` and the string in `present` are all
implicit calls; this is the everyday shape, where the arguments are short values and the line ends where
the thought ends.

### Where it breaks

**A call inside a call swallows every argument after it.** `f g 2, 3` means `f(g(2, 3))`: the inner call
takes the `3`, because an implicit call runs to the end of the line, and the outer call receives one
argument. Parenthesise the inner call, or its arguments, to keep the `3` for `f`.

```mamba
f = (a, b) -> [a, b]
g = (x :: Number) :: Number -> x * 10
present f g 2, 3
present f g(2), 3
present f (g 2), 3
```
It prints `[ 20, undefined ]`, then `[ 20, 3 ]` twice. `g(2)` with no space is a complete value;
`(g 2)` with the space is the same value in parentheses.

**A name alone is a value, not a call.** `present h` prints the function; `present h()` prints what it
returns. Forgetting the parentheses on a call with no arguments does not call anything, and the
program carries on with a function where it expected a result.

```mamba
h = -> 'ran'
present h
present h()
```
It prints `[Function: h]` and then `ran`.

**A space before a minus turns subtraction into a call.** `x -1` is read as `x(-1)`, because a name
followed by a space and an argument-shaped thing is an implicit call. `x - 1` and `x-1` are both
subtraction. Keep the spaces on both sides of an operator, or on neither.

```mamba
x = 5
present x - 1
present x-1
attempt
  present x -1
onFail e
  present e.message
```
It prints `4`, `4` and then `x is not a function`.

**A chain after a brace-less callback attaches to the callback's body.** `.map (n) -> n * 2` followed by
an indented `.filter` line attaches the `.filter` to `2`, so the program fails with `2.filter is not a
function`. Wrap the callback in parentheses to chain past it (the compiler repository lists this as the
next grammar fix).

```mamba
doubled = [1, 2, 3]
  .map((n) -> n * 2)
  .filter((n) -> n > 2)
present doubled
```
It prints `[ 4, 6 ]`.

**A trailing comma does not continue a call.** `f 1,` with the `2` on the next indented line is an
error (`this line is indented but nothing opened a block`, MS1101). Put the arguments on one line or
inside parentheses, one per line.

```mamba
f = (a, b) -> [a, b]
present f(
  1
  2
)
```
It prints `[ 1, 2 ]`.

**A trailing condition after a brace-less object guards the value, not the call.** `save name: 'x' if
ready` always calls `save`. The rule and its fix (braces) are on the
[postfix forms](/docs/fancy/postfix-forms/) page.

### Checkpoint: compiled-reading

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=compiled-reading
calls = 0
nextValue = ->
  calls += 1
  3
inside = 1 < nextValue() < 5
panic 'comparison wrong' unless inside
panic 'operand repeated' unless calls is 1
squares = (n * n forEvery n in [1..3])
panic 'collection wrong' unless squares.join(',') is '1,4,9'
receiver =
  label: 'arena'
  callback: -> => @label
callback = receiver.callback()
panic 'receiver lost' unless callback() is 'arena'
present 'ok: compiled-reading'
```

## Where it breaks

Editing generated JavaScript repairs only the output copy and is lost on the next compile. Reading output from a different source revision can make a correct compiler look wrong. Optimization can remove obvious temporary values, so a missing helper is not automatically a missing behavior. Keep the exact source, compiler version and command together. When debugging a semantic mismatch, reduce the fixture until it proves one rule without the rest of the application around it.

## Your turn

Compile a conditional-valued function, a collecting loop and a bound callback. Annotate the generated return, accumulator and receiver preservation in a separate note. Add a function call inside a chained comparison and count its executions with an event array. Compare the count before and after a refactor of the source. Use the compiler’s print option so you can inspect output without modifying the original source file.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Create a four-fixture reading packet. Fixture one returns different values from branches. Fixture two collects transformed values from a loop. Fixture three preserves @ in a callback. Fixture four contains an expression whose evaluation must not be duplicated. For each fixture, include source, the command used, a short generated excerpt and a behavior assertion. Explain the generated mechanism in your own words. Then take one helper from the arena, reduce it to a standalone fixture and inspect it the same way. Do not paste a whole generated application and call it an explanation. Your evidence must let another learner reproduce the same behavior with the current compiler while tolerating harmless changes in temporary names. If you believe you found a compiler bug, record the minimal source and expected result first; a stack trace alone does not establish which semantics should have occurred.

## Side quests

Read [Reading the compiled javascript](/docs/hard-parts/reading-the-compiled-javascript/), [Implicit calls](/docs/fancy/implicit-calls/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

### Trace the pieces of a tagged string

A tag touches its string with no intervening space: it receives the fixed string pieces and each interpolated value separately. An ordinary call with a space receives the completed string instead. Compile both forms from the tagged-template reference and annotate their different arguments. Test adjacent interpolations, where empty text pieces still count, and explain why a tag can implement escaping only when its implementation deliberately does so. Read [trace the pieces of a tagged string](/docs/fancy/tagged-templates/) and save the result with this session’s artifact.

### Compare the compiler through its programmatic API

The compiler API lets a tool compile source without launching a command for every change. Use the documented `cs2js(source, options)` whole-pipeline entry point on the same small fixture with the fast parser and PEG parser, preserving all other options, including strict type checking and optimization. Compare the emitted strings and then run the output with an assertion on its result. Record the compiler version and options alongside your fixture: identical behavior on one example is useful evidence, while identical emitted text is the stricter parity check used throughout this course. Read [compare the compiler through its programmatic api](/docs/reference/api/) and save the result with this session’s artifact.

## Before next session

This laboratory intentionally retains native array call/chaining examples when call-boundary parsing is the subject. For ordinary data work, use `_.map`, `_.filter` and `_.reduce` with the collection first; the order report already uses `_.reject` and a named printing action. Free `_` use adds the standard-library module binding. Compare both parser outputs with identical options and execute the result; generated identifiers alone do not prove behavior.

Explain one generated temporary by the source-level promise it preserves. State why byte identity between parsers is useful for compiler verification but brittle as an application assertion. Save your fixtures with source as the editable authority and generated output clearly marked as inspection evidence. The final language workshop applies the same careful reading to regular-expression patterns.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
