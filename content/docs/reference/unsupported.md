---
title: Unsupported features
section: docs
tier: reference
description: What MambaScript deliberately does not have, what the compiler says when you write it anyway, and the MambaScript form to write instead.
---
# Unsupported features

MambaScript compiles to JavaScript and has its own syntax and vocabulary. Some
JavaScript forms are spelled differently, some are left out on purpose, and a few are on the roadmap. This
page lists all three kinds, with the message the compiler prints and the form to write instead. Every
"write instead" snippet compiles under `--strict`; every rejected spelling is shown as plain text, because
it does not.

The compiler repository’s `tdd/course` and `tdd/ydkjs` tests include more examples of differences from JavaScript.

## Spelled differently: the compiler names the MambaScript word

These forms are rejected with a message of the shape `<word> is JavaScript; MambaScript spells it
differently` (MS1124) or a pointed syntax error, and the `Fix:` line gives the replacement.

| JavaScript spelling | What the compiler says | Write instead |
|---|---|---|
| `const x = 1`, `let x = 1`, `var x = 1` | `const is JavaScript; MambaScript spells it differently` | `x = 1` (the first assignment declares; see [Variables](/docs/basics/variables-and-assignment/)) |
| `function f() { … }` | `function is JavaScript …` | `f = -> …` |
| `import x from 'm'`, `export x` | `import is JavaScript …` | `grab x from 'm'`, `share x` |
| `a === b`, `a !== b` | `=== is JavaScript; MambaScript spells it is` | `a is b`, `a isnt b` (`a == b` and `a != b` are accepted and compile strict too) |
| `a ?? b` | `unexpected '?'` | `a orElse b` or `a ? b` |
| `x ??= v` | `unexpected '?='` | `x ?= v` |
| `cond ? a : b` | compiles, but as something else (see below) | `if cond then a otherwise b` |
| `[a, , b]` | `unexpected ','` | `[a, unusedItem, b]` (name the slot) |
| `.5` | `unexpected '.'` | `0.5` |
| `void 0` | `void is JavaScript; MambaScript spells it differently` | `missing` |
| `do { … } while (c)` | `the line ended before this statement was complete` | `loop` with `bail unless c` at the end to run the body at least once |
| `if (x) { y() }` | `expected } to close the {` | `if x then y()` |
| `yield* other()` | `expected the indented block to end here, found '*'` | `yield from other()` |
| `a?.()` | `expected a property name after the dot` | `a?()` |
| `f(...args)`, `{...a}`, `(a, ...rest) ->` | `write the spread as name... (the dots go after the expression)` (MS1128) | `f args...`, `{a...}`, `(a, rest...) ->` |
| `static count = 0` in a class | `static is JavaScript …` | `@count = 0` in the blueprint body |
| `super.method()` | `super followed by a property access is not supported` (MS1117) | `Parent::method.call this` (see [Prototype patching](/docs/fancy/prototype-patching/)) |
| `new.target` | `expected a class or constructor after make, found '.'` | `@constructor is A` inside the constructor |
| `with (obj) { … }` | `with is JavaScript …` | there is no replacement; name the object |
| `switch … case 1:` | `expected when or otherwise inside the consider block, found 'case'` | `consider x` / `when 1 then …` |
| `a[1..2] = x` (splice assignment) | `the left side of = is not something that can be assigned to` (MS1105) | `a.splice 1, 2, x...` |
| `` `hello ${x}` `` as a string | compiles as embedded JavaScript (see below) | `"hello #{x}"` |
| `/* comment */`, `// comment` | neither opens a comment, and `//` is rejected as an empty regex | `# comment`, `### block ###` |

```mamba
grab {join} from 'path'
greet = (name) -> "hello #{name}"
total = 0
total ?= 10
label = if total is 0 then 'empty' otherwise 'has items'
[first, unusedItem, third] = [1, 2, 3]
hand = ['A', 'K', 'Q', 'J']
hand.splice 1, 2, 'X'
present [greet('Ada'), total, label, first, third, hand, join 'a', 'b']
```
It prints `[ 'hello Ada', 0, 'empty', 1, 3, [ 'A', 'X', 'J' ], 'a/b' ]`: the MambaScript spelling of
seven rows of the table in one program (`total ?= 10` leaves `0` alone, because `0` is neither `nothing`
nor `missing`).

## Compiles, but means something else

These JavaScript habits are not errors. They parse as valid MambaScript with a different meaning, so they
are the ones to know by heart.

| You wrote | What it means in MambaScript | Write instead |
|---|---|---|
| `x = await p` | a call to a function named `await` (a ReferenceError at run time) | `x = waitForIt p`; the enclosing function becomes async by itself |
| `f = async -> 1` | a call to a function named `async` | drop the word: a function is async when its body has `waitForIt` |
| `cond ? a : b` | the existential default `cond ? {a: b}`: when `cond` is not `nothing`/`missing` you get `cond`, otherwise the object `{a: b}` | `if cond then a otherwise b` |
| `'k' in o` | array membership: is the value `'k'` one of the elements of `o`? | `'k' of o` or `o has 'k'` for key membership |
| `` `hello ${x}` `` | a backtick literal is JavaScript evaluated in place; here the text inside the backticks is invalid JavaScript | `"hello #{x}"`; backticks are for [embedded JavaScript](/docs/fancy/embedded-javascript/) |
| `get x: -> 1` in a blueprint | an implicit call `get({x: …})` to whatever `get` is | a method `x: ->`, or `Object.defineProperty` for a real accessor |
| `#secret = 1` in a blueprint | a comment: everything after `#` is ignored | `@_secret = 1` in the constructor; `_name` is the privacy convention |
| `count = 0` as a line of a blueprint body | a local variable of the body (the body runs as code), not a field | `@count = 0` for a static; `constructor: -> @count = 0` for a field |
| `@decorator` on its own line above a method | the expression `A.decorator;`, which does nothing | wrap the function: `m: logged -> …` |
| `throw 'text'` | throws the string itself | `panic 'text'` throws `Error('text')`; `panic err` rethrows a value |
| `x => x * 2` | a call to `x` with a bound zero-parameter function as its argument | `(x) -> x * 2` unless `@` must be kept |
| `a if b unless c` | the conditions nest from the last one inward | `a if b and not c` |
| `f a: 1 if c` | `f({a: c ? 1 : missing})`: the `if` binds to the last value of a brace-less object | `f {a: 1} if c` |

```mamba
compact = (text) -> text.replace /\s+/g, ' '
decorated = (fn) ->
  (args...) ->
    present "argument count: #{args.length}"
    fn.apply @, args

blueprint Report
  constructor: (@lines) ->
    @_cache = nothing
  render: decorated (sep) -> compact @lines.join sep

Object.defineProperty Report.prototype, 'size', {get: -> @lines.length}

r = make Report ['a  b', 'c']
present r.render ' | '
present r.size
present 'size' of r
present 'c' in ['a  b', 'c']
```
It prints `argument count: 1`, `a b | c`, `2`, `true` and `true`: a wrapped method instead of a
decorator, a descriptor instead of a getter, `_cache` instead of a private field, `of` for key membership
and `in` for list membership.

## Not in the language, on purpose

| Feature | Why it is out | What to write |
|---|---|---|
| Loose equality `==` | `==` compiles to `===`; there is no loose comparison at all. The coercion table that `==` needs is the single largest source of beginner bugs | `is`, and convert explicitly: `Number(text) is 1` |
| `let`/`const` and block scope | every variable belongs to its function and is declared once at the top (`var`); there is no temporal dead zone, no block-scoped `let` inside `if` or a loop, and a `catch` name is function scoped | `do (x) -> …` to capture a value per loop turn; a function for a private scope |
| Function declarations and hoisting | `f = -> …` is the only form; a function is usable after the line that assigns it, not before | define before use |
| Getters and setters (`get x()`, `set x(v)`) in blueprints and literals | the blueprint body is executable code, so there is no accessor grammar | a method, or `Object.defineProperty` |
| `#private` fields and methods, `#x in o` brand checks | `#` starts a comment | `_name` properties by convention; `x areYouA Blueprint` |
| Class fields (`count = 0`, `children = new Map()`) | the body runs as code | assign in the constructor |
| Decorators | out of scope | wrap the function value |
| `new.target` | `make` is the only constructor call syntax | `@constructor is A` |
| `super.method()` | `super` is a call; the parser rejects an access after it | `Parent::method.call this` |
| `'use strict'` in the output | CommonJS output has no strict-mode directive by default. ES modules always run in strict mode | avoid detached methods (`=>` or `.bind`); do not rely on strict-mode throws |
| BigInt powers in 2.0.0 and 2.0.1 | These versions emit `Math.pow`, which requires Numbers | Use repeated multiplication. The 2.0.2 candidate supports `2n ** 3n`. |
| `[iterable...]` of a sparse array | spreads compile to `Array.from`, which keeps the holes as `missing` | fill the array first |
| Trailing key-value comprehensions `(k forEvery k, v of o)` | ambiguous with a comprehension over values (MS1121) | a `forEvery k, v of o` block that pushes |
| Interpolation in single quotes | `'#{x}'` is literal text | double quotes |
| A trailing comma continuing an implicit call (`f 1,` newline `2`) | the next line has no opener (MS1101) | parentheses, or one line |

```mamba
fns = []
forEvery n in [1, 2, 3]
  do (n) -> fns.push -> n * 10
present (f() forEvery f in fns)

counter = do ->
  count = 0
  bump: -> count += 1
  peek: -> count
counter.bump()
present [counter.peek(), typeof count]

present [Number('1') is 1, '1' is 1]
```
It prints `[ 10, 20, 30 ]`, `[ 1, 'undefined' ]` and `[ true, false ]`: `do` as the block scope the language
does not have, and an explicit conversion where JavaScript would have used `==`.

## What the compiler emits

Local variables use function-scoped `var`. A default such as `a ? b` checks whether
`a` is null or undefined. For a method chain that must run on 2.0.0 or 2.0.1,
write `.map((x) -> x * 2)` before the next leading dot. The 2.0.2 candidate also
accepts bare callbacks on successive indented lines.

## Type checker gaps

MambaScript checks explicit annotations. For example, `xs :: Int[] = [1, 'two']`
fails a strict build. Some unannotated values are treated as `Any`, so the checker
cannot prove that every branch produces the result you expect. Test both sides
of a conditional, the empty case of a loop and the shape of data from an API.
Use runtime checks for data that enters your program from outside.

## The fallback parser

Use `--parser peg` to compare a program with the default parser. The 2.0.2 candidate
checks both parsers against the same examples, including grouped calls, continued
strings and chained methods. They can still report invalid input at different
locations. Start with the default parser's diagnostic for a suggested fix.

## Where each of these is explained

- Variables, hoisting and `do`: [Scope and closures](/docs/hard-parts/scope-and-closures/).
- `is`, truthiness and why `==` compares strictly: [Types and coercion](/docs/hard-parts/types-and-coercion/).
- Blueprints without getters, fields or private members: [Blueprints](/docs/basics/blueprints/),
  [Blueprint bodies](/docs/fancy/blueprint-bodies/), [Prototype patching](/docs/fancy/prototype-patching/).
- The sloppy-mode `this`: [this](/docs/hard-parts/this/).
- Backticks: [Embedded JavaScript](/docs/fancy/embedded-javascript/).
- The whole JavaScript-to-MambaScript table: [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/).
- What changed from 0.5: [Breaking changes](/docs/reference/breaking-changes/).
- Every error code: [Error messages](/docs/reference/errors/).
