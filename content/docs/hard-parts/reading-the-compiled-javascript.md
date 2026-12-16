---
title: Reading the compiled JavaScript
section: docs
tier: hard-parts
description: Print the JavaScript for a MambaScript file, trace what it returns and find the generated code behind a surprising result.
sessions: [3.1, 3.4, 3.18, 5.3, 9.6]
go-deeper: ["YDKJS: ES6 & Beyond (1st ed.) ch1 ES? Now & Future (transpiling) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch1.md", "MDN: JavaScript reference — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference", "Book: 01 Introduction"]
---
# Reading the compiled JavaScript

A shop sends one free-shipping notice. Its report returns two. Before changing the filter, find the line that decides what to count. You can print the translation of any local file with `mamba -c -p file.mamba`. On this page, open the **JavaScript** tab of an example to follow the same trail.

**Running the examples.** When you run the orders example, check which module loader resolves `_.reject`. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename.

## Syntax

Use the commands below with the compiler on your path. For a local npm installation, prefix each command with `npx`. These examples use MambaScript 2.0.4.

| Goal | Command |
|---|---|
| Check the version | `mamba --version` |
| Print JavaScript without writing a file | `mamba -c -p --strict file.mamba` |
| Choose CommonJS or ES modules explicitly | `mamba -c -p --cjs file.mamba` or `mamba -c -p --esm file.mamba` |
| Turn off type checking for an inspection | `mamba -c -p --no-typecheck file.mamba` |
| Write a JavaScript file into a directory | `mamba -c file.mamba -o lib` |
| Send diagnostics as JSON to standard error | `mamba -c -p --json --strict file.mamba` |
| Inspect the fine-grained compiler’s unwrapped output | `mambascript --js --bare -i file.mamba` |
| Read the fast parser’s tokens or inspect the parsed tree | `mambascript --tokens -i file.mamba` or `mambascript --parse -i file.mamba` |
| Print a source map by itself | `mambascript --source-map -i file.mamba` |
| Write JavaScript and link it to a map | `mambascript --js -i file.mamba -o file.js --source-map-file file.js.map` |

A source map connects locations in generated code with locations in your source. To try the last row in a CommonJS project, run `node --enable-source-maps file.js`. Keep the map beside the generated file. If the program throws, look for the original filename in the stack. Regenerate both files after a source edit.

## Examples

### Count orders or count notices?

```mamba
struct Order
  customer :: String
  total :: Float
  shipped :: Boolean

report = (orders :: Order[]) :: Int ->
  pending = _.reject orders, (order :: Order) -> order.shipped
  forEvery order in pending when order.total > 100
    present "#{order.customer} gets free shipping"
  present 'everything has shipped' unless pending.length
  pending.length

orders = [
  {customer: 'Sera', total: 160, shipped: no}
  {customer: 'Bran', total: 40, shipped: no}
  {customer: 'Kestrel', total: 500, shipped: yes}
]
present report orders
present report []
```

The first call prints `Sera gets free shipping` and returns `2`, which the caller prints. Start at `return pending.length;` and work backwards. `_.reject` drops Kestrel’s shipped order, leaving Sera and Bran. Inside the loop, `continue` skips the notice for Bran. There’s no operation removing Bran from `pending`. Both customers still count.

The second call prints `everything has shipped` and the caller prints `0`. Look for `if (!pending.length)`. The condition came from `unless`. The type checker used the `Order` description, but the JavaScript contains no runtime test for the shape of an order.

### Which line gives the caller a value?

```mamba
greet = (name :: String) :: String ->
  message = "hello #{name}"
  message += '!' if name.length > 4
  message
present greet 'Sera'
present greet 'Kestrel'
```

You get `hello Sera` and `hello Kestrel!`. Find `var greet;` outside the function and `var message;` inside. The compiler groups local declarations near the top of each scope. This makes JavaScript’s `var` hoisting visible. The assignment `message = 'hello ' + name;` still runs each time you call `greet`. The last expression becomes `return message;` whether the condition ran its body or skipped it.

### Does zero mean you can send?

A guild hall letter can use 1 through 2,000 units after trimming. One reviewer suggests disabling **Send** when the counter reaches zero. Try the first call on paper. Which draft would that change turn away?

```mamba
canSend = (raw) ->
  body = if typeof raw is 'string' then raw.trim() otherwise ''
  left = 2000 - body.length
  0 <= left < 2000

full = 'a'.repeat 2000
present canSend "  #{full}  "
present canSend full + 'a'
present canSend '  '
present canSend 27
present canSend '🦊'.repeat 1000
```

Read the translation from the return back to the input.

1. `return 0 <= left && left < 2e3;` keeps zero in the range. `2e3` means 2,000. The upper bound excludes a blank letter with its whole allowance left.
2. `left = 2e3 - body.length;` counts [UTF-16 code units](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length). The fox uses two. A thousand foxes fill the allowance exactly.
3. `typeof raw === 'string' ? raw.trim() : ''` calls `trim` only on a string. Walk through the fourth call. What would happen if you moved `raw.trim()` above this check?

The five answers are `true`, `false`, `false`, `false` and `true`. Change `0 <= left` to `0 < left`. Which two answers change? Restore the comparison and try `left <= 2000` at the other end. Two different bad inputs now pass for the same reason.

In [Summoned Familiars](/learn/5-3-summoned-familiars/), the Kofu method calls `@remaining()` in the middle of the comparison. Print `src/Hall.mamba` and count how often `this.remaining()` runs in **that comparison**. Look for the assignment to a name like `cache$1`. The generated code saves the result for the second test. The counter displayed on screen makes its own call. A compiler inspection answers the first question. You still need to submit a real form to check that a refused message stays in the box.

### Where did the array come from?

```mamba
squares = (n * n forEvery n in [1, 2, 3])
tens = (xs :: Number[]) :: Number[] ->
  forEvery x in xs
    x * 10
present squares
present tens [1, 2]
```

The results are `[ 1, 4, 9 ]` and `[ 10, 20 ]`. The first loop supplies an assignment. The second occupies the last position in a function and supplies its return value. Both start with an empty array passed through `.call(this, [])`. Follow `push` to the return that sends the array back. Compare those loops with the notice loop above. Its job finishes when the last notice goes out, and a later expression supplies the count.

### Which value was missing?

```mamba
reportName = (user) ->
  name = user?.profile?.name ? 'anon'
  "#{name} is #{if user? then 'known' otherwise 'unknown'}"
present reportName {profile: {name: 'Sera'}}
present reportName {}
present reportName nothing
```

You get `Sera is known`, `anon is known` and `anon is unknown`. The middle case separates two questions. The optional accesses check the user and profile before reading deeper. The fallback chooses `'anon'` when the resulting name is null or undefined. The final `user?` checks the user independently. An empty object passes that last check. Find `null != user` in the output.

### How does a child reach its parent?

```mamba
blueprint Animal
  constructor: (@name) ->
  speak: -> "#{@name} makes a sound"
blueprint Dog inheritsFrom Animal
  speak: -> super() + ' (woof)'
present (make Dog 'Rex').speak()
```

You get `Rex makes a sound (woof)`. Follow the constructor’s `this.name = param$;` to the method on `Animal.prototype`. In `Dog`, look for `Dog.__super__.speak.apply(this, arguments)`. It calls the parent method with Rex as the receiver. To find out how `__super__` got there, scan below the program for the definition of `extends$`.

## The generated names

Dollar signs are legal in your own identifiers too. Use the operation around a name to identify its job. A suffix such as `1` often distinguishes a second temporary in the same output.

| Name you might see | What to look for |
|---|---|
| `cache$` | An assignment followed by another use of the saved value. A chained comparison can reuse a call’s result this way. |
| `i$`, `length$` | An index and a saved list length. A range loop can use its endpoints directly. |
| `accum$` | An array passed in empty, filled by `push` and returned. |
| `param$` | An incoming argument copied to a property for a parameter such as `@name`. |
| `ref$` | A property read once, then tested for a destructuring default. |
| `e$` | A JavaScript `catch` parameter copied to your `onFail` name. |
| `this$`, `instance$` | A receiver captured for a bound callback, or an instance saved by a constructor for a bound method. |
| `super$`, `Child.__super__` | The parent passed to the blueprint wrapper and the parent prototype used by a child method. |
| `PORT$` | A local name used for an export such as `share {PORT: 3000}` in ES module output. |

Look near the bottom for function definitions and near the top for library bindings. You can recognize the feature that brought each one into the file.

| Helper or binding | Source feature |
|---|---|
| `isOwn$(o, p)` | `forEvery own k of obj` checks that the property belongs directly to the object. |
| `extends$(child, parent)` | `inheritsFrom` copies enumerable own statics, links prototypes and sets `__super__`. Its own-property check can appear inline. |
| `objectWithoutKeys$(obj, keys)` | `{a, rest...} = obj` copies the remaining own enumerable string keys and their values. |
| `_module_` | The `mamba` command can prepend support for the `module Name` namespace form. |
| `_` | An unbound use such as `_.reject` brings in `mambascript/stdlib` via `require` in CommonJS or `import` in ES modules. |
| `present`, `complain` | Output bindings to `console.log` and `console.warn` when used as built-ins. |

Save the complete “Count orders or count notices?” example as `orders.mamba`. Run `npx mamba -p --esm orders.mamba` to inspect the translation. Printing JavaScript stops before Node loads the imports. In 2.0.4 the implicit ES import names `mambascript/stdlib`. Node needs the extension here. In an ES module project, add `grab _ from 'mambascript/stdlib.js'` at the top of `orders.mamba`, then run `npx mamba --strict orders.mamba`.

Some translations use JavaScript directly. In 2.0.4 a plain spread call like `show xs...` can become `show.apply(void 0, Array.from(xs))`. A trailing rest parameter can slice `arguments`. An inclusive `xs[1..2]` can print as `xs.slice(1, 3)` because the JavaScript end index is exclusive. The power operator `**` can stay in the output.

## Reading a whole file

Check the version comment, module imports and top-level bindings. Start at the operation you care about and follow each argument back to its assignment. For a final conditional, inspect both branches for returns. For a conditional inside a larger expression, look for the JavaScript choice operator `test ? a : b`. A loop or a multi-statement expression can introduce a small function that runs immediately. That explains why a stack can contain a function you didn’t name.

The two commands have different defaults. For an ordinary script, `mamba -c` prints a bare body when paired with `-p`. The longer `mambascript --js` normally adds an outer function unless you pass `--bare`. A top-level `waitForIt` introduces an async wrapper in CommonJS output. In ES modules it can become top-level `await`. Seeing `var` and constructor functions elsewhere in the file doesn’t mean an older JavaScript engine can run every feature.

## Using the output to debug

**An outer variable changed.** Check the inner function’s parameters and declarations. If a name was already in scope, the assignment can update that outer binding. Give the inner function a parameter when you need a separate local value.

**A callback lost its receiver.** Find the actual call site. A bare `f()` supplies no explicit receiver. A callback API may supply its own. Read [the rules for @](/docs/hard-parts/this/). A bound arrow may introduce `this$` or `instance$`. An explicit `bind` can stay a method call.

**A save happened too early.** In `save name: n if ok`, the condition belongs to the field. The compiler warns with [MS2011](/docs/reference/errors/#ms2011) and strict checking rejects this spelling. Use `save {name: n} if ok` to guard the call.

**Two translations differ.** Repeat `mamba -c -p --strict --cjs --parser fast file.mamba` with `--parser peg`. Compare text and behavior separately. Keep the smallest source that still differs, both commands and the compiler version. A diagnostic like [MS1101](/docs/reference/errors/#ms1101) can point to the first unexpected indentation, so check what opened the block above it too.

## Where it breaks

- `--strict` controls compiler checks. JavaScript modules execute in strict mode independently of those checks. Validate incoming data where your program receives it.
- A MambaScript backtick expression can become direct `eval`. Keep generated names out of [embedded JavaScript](/docs/fancy/embedded-javascript/). A compiler change can rename them.
- `=>` preserves a receiver while the generated function still has its own `arguments`. Name a rest parameter for the arguments you intend to use.
- Blueprints use constructor functions and [prototypes](/docs/hard-parts/prototypes/). Inheriting from `Array` this way doesn’t produce a native array.
- A number such as `3000` can print as `3e3`. Check the value before treating a formatting difference as a bug.

## In the course

- [3.1 Mana Basics](/learn/3-1-mana-basics/) introduces the print command.
- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) traces methods through a blueprint.
- [3.18 Reading Your Compiled JavaScript](/learn/3-18-reading-your-compiled-javascript/) tests a replay booth one generated operation at a time.
- [5.3 Summoned Familiars](/learn/5-3-summoned-familiars/) checks the guard for a full letter in both the API and the Kofu form.
- [9.6 The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) lets you compare a `struct` with the generated function. Find the check for an empty body, then look for the line that chooses which keys go into the result.

## Go deeper

- Kyle Simpson’s [You Don’t Know JS, ES6 & Beyond, chapter 1](https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/es6%20%26%20beyond/ch1.md) covers transpiling. First edition, CC BY-NC-ND 4.0.
- Use the [MDN JavaScript reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference) to look up an unfamiliar output operation.
- Compare [Why MambaScript](/prompts/why-mambascript/) with [Smooth MambaScript, chapter 1](/book/01-introduction/).
- The [language reference](/docs/reference/) covers the [command line](/docs/reference/#command-line), [API](/docs/reference/#api) and [parsers](/docs/reference/#parsers).
- Review [command-line basics](/docs/basics/command-line/), [expressions](/docs/hard-parts/everything-is-an-expression/) and [scope and closures](/docs/hard-parts/scope-and-closures/).
