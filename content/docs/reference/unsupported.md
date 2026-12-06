---
title: Unsupported features
section: docs
tier: reference
description: What MambaScript deliberately does not have, what the compiler says when you write it anyway, and the MambaScript form to write instead.
---
# Unsupported features

MambaScript compiles to JavaScript, but it is not JavaScript with the braces removed, and it is not a
CoffeeScript superset either (the owner's principle, 2026-12-05: the resemblance is historical). Some
JavaScript forms are spelled differently, some are left out on purpose, and a few are on the roadmap. This
page lists all three kinds, with the message the compiler prints and the form to write instead. Every
"write instead" snippet compiles under `--strict`; every rejected spelling is shown as plain text, because
it does not.

Sources: `todos.md` (the roadmap and the open findings), the legacy triage in the CHANGELOG's Breaking
section, and the `# differs from JavaScript` comments in the course and You Don't Know JS test corpora
(`tdd/course`, `tdd/ydkjs`), where each difference is pinned by a test.

## Spelled differently: the compiler names the MambaScript word

These forms are rejected with a message of the shape `<word> is JavaScript; MambaScript spells it
differently` (MS1124) or a pointed syntax error, and the `Fix:` line gives the replacement.

| JavaScript spelling | What the compiler says | Write instead |
|---|---|---|
| `const x = 1`, `let x = 1`, `var x = 1` | `const is JavaScript; MambaScript spells it differently` | `x = 1` (the first assignment declares; see [Variables](/docs/basics/variables-and-assignment/)) |
| `function f() { … }` | `function is JavaScript …` | `f = -> …` |
| `import x from 'm'`, `export x` | `import is JavaScript …` | `grab x from 'm'`, `share x` |
| `a === b`, `a !== b` | `unexpected '='` | `a is b`, `a isnt b` (`a == b` and `a != b` are accepted and compile strict too) |
| `a ?? b` | `unexpected '?'` | `a orElse b` or `a ? b` |
| `x ??= v` | `unexpected '?='` | `x ?= v` |
| `cond ? a : b` | compiles, but as something else (see below) | `if cond then a otherwise b` |
| `[a, , b]` | `unexpected ','` | `[a, unusedItem, b]` (name the slot) |
| `.5` | `unexpected '.'` | `0.5` |
| `void 0` | `There is no void operator; use missing (undefined)` | `missing` |
| `do { … } while (c)` | `the line ended before this statement was complete` | `loop` with `bail unless c` at the end, or `until not c` |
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
| `/* comment */`, `// comment` | `/*` is read as a regex, `//` as an empty regex | `# comment`, `### block ###` |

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
| `` `hello ${x}` `` | a backtick literal is JavaScript evaluated in place; here `eval('hello ${1}')` | `"hello #{x}"`; backticks are for [embedded JavaScript](/docs/fancy/embedded-javascript/) |
| `get x: -> 1` in a blueprint | an implicit call `get({x: …})` to whatever `get` is | a method `x: ->`, or `Object.defineProperty` for a real accessor |
| `#secret = 1` in a blueprint | a comment: everything after `#` is ignored | `@_secret = 1` in the constructor; `_name` is the privacy convention |
| `count = 0` as a line of a blueprint body | a local variable of the body (the body runs as code), not a field | `@count = 0` for a static; `constructor: -> @count = 0` for a field |
| `@decorator` on its own line above a method | the expression `A.decorator;`, which does nothing | wrap the function: `m: logged -> …` |
| `throw 'text'` | throws the string itself | `panic 'text'` throws `Error('text')`; `panic err` rethrows a value |
| `x => x * 2` | a function with `this` captured (`=>` is the bound form, not an arrow) and its own `arguments` | `(x) -> x * 2` unless `@` must be kept |
| `a if b unless c` | the conditions nest from the last one inward | `a if b and not c` |
| `f a: 1 if c` | `f({a: c ? 1 : missing})`: the `if` binds to the last value of a brace-less object | `f {a: 1} if c` |

```mamba
compact = (text) -> text.replace /\s+/g, ' '
decorated = (fn) ->
  (args...) ->
    present "calling with #{args.length} arguments"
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
It prints `calling with 1 arguments`, `a b | c`, `2`, `true` and `true`: a wrapped method instead of a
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
| `'use strict'` in the output | the output is sloppy-mode JavaScript, so a bare call's `this` is the global object and a write to a frozen property is silent instead of a TypeError | avoid detached methods (`=>` or `.bind`); do not rely on strict-mode throws |
| `**` on BigInt | `**` compiles to `Math.pow`, which rejects BigInt (a TypeError at run time); mixing BigInt and Int is a type error (MS2007) | multiply, or an embedded-JavaScript literal `` `2n ** 64n` `` |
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

## Output limitations (the roadmap)

These are not language gaps but things the generated JavaScript does not yet use. They are listed in
`todos.md` in the order the compiler team intends to do them.

| Today | Planned |
|---|---|
| Every variable is a hoisted `var` | `let`/`const` emission behind an output-target option |
| `a ? b` compiles to a `null !=` test, `a?.b` to a guarded chain | native `??` and `?.` (ES2020) behind the same option |
| `a ** b` compiles to `Math.pow(a, b)` | native `**`, so BigInt exponents work |
| `list` newline `.map (x) -> x` newline `.filter …` attaches `.filter` to the callback body | chain like CoffeeScript (both parsers); today wrap the callback: `.map((x) -> x)` |
| `mamba` and `mambascript` are two commands | one command with sub-commands |
| no `--watch` | `mamba --watch` |
| the style guide is enforced by review | `mamba lint` |
| the compiler's own source avoids the 2.0 keywords | one more bootstrap, then `src/` uses them |

## Type checker gaps

The checker is gradual: anything untyped is `Any` and never complained about. The 0.x type suites found
nine cases the 2.0 checker accepts and should not (`tdd/legacy/type-walker.spec.mamba`, marked
`TODO(type-checker)` in `todos.md`):

- an `if`, `consider` or comprehension used as a value whose branches disagree (`n :: Int = if c then 1
  else ''`) is not checked against the annotation;
- `return` statements inside nested blocks are not checked against the declared return type;
- a member read on a variable declared as a parent blueprint is accepted even when the parent has no such
  member;
- a method whose declared member type is `Number -> Number` may return a `String`;
- a `constructor :: String -> ()` annotation is not compared with the constructor's parameters;
- a mixed array literal is accepted for a typed array (`xs :: Int[] = [1, 'two']`);
- `implements` compares only the members a blueprint declares, so a blueprint that declares none passes;
- destructuring an instance whose fields come from `constructor: (@x, @y) ->` is rejected under `--strict`
  (the instance type does not yet carry the `@` assignments);
- richer call-site generics, struct literal checking and `Promise<T>` through `waitForIt` are roadmap
  items.

## The fallback parser

`--parser peg` and `MAMBA_PARSER=peg` select the previous PEG.js parser, kept for one release as the test
oracle. It deviates from the default parser in a few places, all listed in
`tdd/parser/parity-exceptions.txt`; the default parser is right in each case:

- an implicit call on a leading-dot continuation line (`list` newline `.join ', '`) is rejected: write
  `.join(', ')`;
- a statement that starts with `(` (`(f)()`, `(d) = 4`) fails with an internal error;
- a call-free indented chain (`x = o` newline `.a` newline `.b`) keeps only the first access;
- `super('x').length` keeps only the call;
- a file whose last line is whitespace with no final newline is rejected;
- an unknown macro such as `__NOPE__` is read as a plain identifier instead of the MS1115 error.

## Where each of these is explained

- Variables, hoisting and `do`: [Scope and closures](/docs/hard-parts/scope-and-closures/).
- `is`, truthiness and why there is no `==`: [Types and coercion](/docs/hard-parts/types-and-coercion/).
- Blueprints without getters, fields or private members: [Blueprints](/docs/basics/blueprints/),
  [Blueprint bodies](/docs/fancy/blueprint-bodies/), [Prototype patching](/docs/fancy/prototype-patching/).
- The sloppy-mode `this`: [this](/docs/hard-parts/this/).
- Backticks: [Embedded JavaScript](/docs/fancy/embedded-javascript/).
- The whole JavaScript-to-MambaScript table: [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/).
- What changed from 0.5: [Breaking changes](/docs/reference/breaking-changes/).
- Every error code: [Error messages](/docs/reference/errors/).
