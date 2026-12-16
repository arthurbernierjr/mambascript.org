---
title: Migrating from JavaScript
section: docs
tier: hard-parts
description: The whole translation from JavaScript to MambaScript, construct by construct and topic by topic, with every place the two languages genuinely behave differently pinned by the test corpora and shown as a runnable before and after.
sessions: [3.1, 3.2, 3.4, 9.6]
go-deeper: ["YDKJS: Scope & Closures (2nd ed.) — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/README.md", "YDKJS: Types & Grammar (1st ed.) — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/README.md", "MDN: JavaScript reference — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference", "Book: 01 Introduction"]
---
# Migrating from JavaScript

MambaScript compiles to JavaScript and calls the libraries you already use. Some translations only change the spelling, like `present` for `console.log`. Others change how your code runs. Compare the examples below, paying particular attention to variable scope, equality, default arguments and method calls.

> **If you already know JavaScript:** this whole page is for you. The short version: `is` is `===` and there is no loose equality; variables are hoisted `var`s with no `let`, `const` or block scope; `=>` is a bound function with its own `arguments`, not an arrow; non-strict CommonJS gives plain calls a global `this`, while ES modules run in strict mode; `panic 'text'` throws an `Error`; there are no getters, private fields, class fields, decorators, `new.target` or `super.method()`; `#{}` interpolates only in double quotes and asks `valueOf` first; spreads put the dots after.

## Syntax

The construct-by-construct table, from the compiler's corpus-authoring guide (`tdd/AUTHORING.md`). Each row gives the closest MambaScript idiom. Check the notes for differences in behaviour.

| JavaScript | MambaScript |
|---|---|
| `const x = 1; let y = 2;` | `x = 1`, `y = 2`: the first assignment declares; function scoped, hoisted |
| `===` / `!==` | `is` / `isnt` (`==` also compares strictly) |
| `&&` `\|\|` `!` | `and` `or` `not` (the symbols also work) |
| `null` / `undefined` | `nothing` / `missing` (`null`/`undefined` also work) |
| `true` / `false` | `yes` / `no` (also `on`/`off`, `true`/`false`) |
| `new C(a)` | `make C a` (`new` also works) |
| `x instanceof C` | `x areYouA C` |
| `delete o.k` | `thanos o.k` |
| `'k' in o` | `'k' of o` or `o has 'k'`; `x in list` is array membership |
| `class A extends B { constructor(a) { super(a); this.a = a } m() {} static s() {} }` | `blueprint A inheritsFrom B` / `  constructor: (@a) ->` / `    super a` / `  m: ->` / `  @s: ->` |
| `this.x` | `@x` |
| `throw new Error('m')` | `panic make Error 'm'`, or `panic 'm'` (a string literal becomes an Error) |
| `try {} catch (e) {} finally {}` | `attempt` / `onFail e` / `regardless` |
| `switch (x) { case 1: case 2: …; default: }` | `consider x` / `  when 1, 2 then …` / `  otherwise …` (no fallthrough, no `break`) |
| `if` / `else if` / `else` | `if` / `else if` / `otherwise` (or `else`); `unless`; postfix `x if c` |
| `for (let i = 0; i < n; i++)` | `forEvery i in [0...n] by 1` for an integer bound. For the reverse direction use `forEvery i in [n - 1..0] by -1` |
| `for (const x of arr)` | `forEvery x in arr`; with index `forEvery x, i in arr` |
| `for (const k in obj)` | `forEvery k, v of obj` (`forEvery own k of obj` for own keys) |
| `for (const x of map)`, iterators, generators | `forEvery x from iterable`; `forEvery [k, v] from map` |
| `for (;;)` | `loop` |
| `while (c)` / `do {} while (c)` | `while c` for a pre-test, `loop` with `bail unless c` at the end for a post-test |
| `break` / `continue` / labels | `bail` / `keepGoing` / `outer: forEvery …` then `bail outer` |
| `async function f() { return await p }` | `f = -> waitForIt p` (the function becomes async by itself) |
| `await Promise.all(xs)` | `waitForAll xs` |
| `a?.b`, `a ?? b` | `a?.b`, `a ? b` or `a orElse b`; `x?` tests not nothing or missing |
| `(...args) =>`, `f(...xs)` | `(args...) ->`, `f xs...` (the dots go after) |
| `{...a, b: 1}`, `const {a, b = 1, ...rest} = o` | `{a..., b: 1}`, `{a, b = 1, rest...} = o` |
| `[x, , y] = arr` | `[x, unusedItem, y] = arr` (no holes) |
| `` `a ${b}` `` | `"a #{b}"` (double quotes only); tagged: `tag"a #{b}"` (no space) |
| `function* g() { yield 1; yield* other() }` | `g = ->` / `  yield 1` / `  yield from other()` |
| `arr.slice(1, 3)` | `arr[1...3]` (or `.slice`); `arr[1..]`, `arr[-2..]`, `str[1..2]` |
| `x => x * 2` | `(x) -> x * 2`; `=>` keeps `this` (it compiles to a function, so `arguments` is its own) |
| `Math.pow(a, b)`, `a ** b` | `a ** b` uses native exponentiation in version 2.0.4. Versions 2.0.0 and 2.0.1 use `Math.pow` |
| `#private` fields, `get x()`, `static x = 1` in a class | not supported: `_private` properties, a method, and `@x = 1` in the blueprint body |
| `f({a: 1})` | `f {a: 1}` with braces, or `f a: 1` for a trailing implicit object |
| `import x from 'm'`, `export default x`, `export {a}` | `grab x from 'm'`, `share x`, `share {a}` |
| `console.log(x)`, `console.warn(x)` | `present x`, `complain x` |

The translation of a whole file follows: drop the braces and semicolons, indent the bodies, replace the symbols with the words, and then read the sections below for the places where the meaning moves.

## Variables and scope

JavaScript has three declaration keywords and two kinds of scope. MambaScript has none and one: a name is declared by its first assignment, belongs to the nearest enclosing function from top to bottom, and is hoisted as a `var`. The corpus pins the consequences (`tdd/ydkjs/scope-closures`, `tdd/course/javascript-closures-scope-hoisting`): there is no `let` or `const` in the output; there is no block scope, so a name assigned inside an `if` or a loop is readable after it; there is no temporal dead zone, so a variable read before its line is `missing` instead of a `ReferenceError`; `k = {}` after `k = 1` is allowed because nothing is `const`; a sloppy `x = 1` with no declaration would make a global in JavaScript, but MambaScript declares the name in the function; `let name = …` inside a function would make a new variable, but a MambaScript assignment reuses an outer binding only if the compiler has already encountered it. Move the first outer assignment below the function and the inner name can become local. Try the example in [Scope and closures](/docs/hard-parts/scope-and-closures/); there are no function declarations or named function expressions, so a function is callable only after the line that assigns it; and the `onFail` name is function scoped where a `catch (err)` name is block scoped.

```js
let total = 0;
for (const amount of [5, 10, 20]) {
  total += amount;
  if (amount > 15) { var biggest = amount; }
}
console.log(total, biggest);
console.log(typeof declaredLater);   // ReferenceError with let; 'undefined' with var
var declaredLater = 'set now';
```

```mamba
# variables: no keyword, one kind, function scoped
total = 0
forEvery amount in [5, 10, 20]
  total += amount
  biggest = amount if amount > 15
present total, biggest
present typeof declaredLater
declaredLater = 'set now'
present declaredLater
```
Prints `35 20`, `undefined` and `set now`. `biggest` leaks out of the loop body because the function (here the file) owns it, and `declaredLater` exists, holding `missing`, before its line.

The loop-closure case is the one that bites. A `let` loop variable in JavaScript is fresh per turn; a `forEvery` variable is one variable, and it holds the *last value visited*, not the exit value, because `forEvery` copies its own counter into the name on each pass.

```js
const plain = [], captured = [];
for (var i = 0; i < 3; i++) { plain.push(() => i); }         // [3, 3, 3]
for (let j = 0; j < 3; j++) { captured.push(() => j); }      // [0, 1, 2]
```

```mamba
# closures in a loop: the shared variable, and the two fixes
plain = []
captured = []
forEvery i in [0, 1, 2]
  plain.push -> i
  captured.push do (i) -> -> i
present (f() forEvery f in plain)
present (f() forEvery f in captured)
present [0, 1, 2].map((n) -> -> n).map (f) -> f()
```
Prints `[ 2, 2, 2 ]`, `[ 0, 1, 2 ]` and `[ 0, 1, 2 ]`. `do (i) ->` is the immediately-invoked function spelled as a keyword, and a callback parameter (`.map (n) ->`) is already fresh per call. The whole topic is [Scope and closures](/docs/hard-parts/scope-and-closures/).

## Equality and coercion

There is no loose `==` in MambaScript. `is` is always `===`, and the `==` spelling compiles to `===` too; `===` itself is an error with a hint. The juggling rules that make `'1' == 1` true do not exist, so you convert on purpose (`tdd/course/javascript-equality-coercion-gotchas`, `tdd/ydkjs/types-grammar`). Two more differences in the same family: a chained comparison `3 > 2 > 1` means `3 > 2 and 2 > 1` (true) where JavaScript evaluates `(3 > 2) > 1` as `1 > 1` (false); and `"#{x}"` compiles to `'' + x`, which asks the object for a primitive with the hint `default` (`valueOf` first), where a template literal asks with the hint `string` (`toString` first). `.5` is a syntax error (write `0.5`) and array holes `[, ,]` are a syntax error.

```js
'1' == 1;            // true
'1' === 1;           // false
3 > 2 > 1;           // false
`${{valueOf: () => 42, toString: () => 'x'}}`;   // 'x'
```

```mamba
# equality: is compares strictly; convert on purpose
present '1' is 1
present Number('1') is 1
present 0 is -0, Number.isNaN NaN
present 1 < 2 < 3, 3 > 2 > 1
label = if '' then 'truthy' otherwise 'falsy'
present label
present nothing is missing, nothing? , missing?
```
Prints `false`, `true`, `true true`, `true true`, `falsy` and `false false false`. Truthiness is unchanged (`''`, `0`, `0n`, `NaN`, `nothing`, `missing` and `no` are the falsy values), `nothing` and `missing` are different values under `is`, and `x?` is true for anything that is neither. See [Types and coercion](/docs/hard-parts/types-and-coercion/).

## Control flow

`consider` is `switch` without the sharp edges: a `when` branch never falls through, so there is no `break` to forget, and `when 200, 201` lists the values that would have been stacked `case` labels. The bigger change is that `if`, `consider`, `attempt` and loops are expressions, so they can be the right side of `=`; a statement's completion value is not reachable in JavaScript. A statement ends at the end of its line unless an operator, an open bracket or a leading `.` continues it, which removes the automatic-semicolon-insertion trap where `a = 1 [b] = [2]` is read as one statement.

```js
function describe(code) {
  switch (code) {
    case 200: case 201: return 'ok';
    case 404: return 'not found';
    default: return `other (${code})`;
  }
}
let parsed;
try { parsed = JSON.parse('{"ok": true}'); } catch (e) { parsed = {ok: false}; }
const doubled = [1, 2, 3].filter(n => n !== 2).map(n => n * 2);
```

```mamba
# control flow: consider never falls through; everything is an expression
describe = (code) ->
  consider code
    when 200, 201 then 'ok'
    when 404 then 'not found'
    otherwise "other (#{code})"
present describe(201), describe(404), describe(500)

grade = (score) ->
  if score >= 90 then 'A' otherwise if score >= 80 then 'B' otherwise 'C'
present grade 85

parsed = attempt
  JSON.parse '{"ok": true}'
onFail e
  {ok: no}
present parsed
doubled = (n * 2 forEvery n in [1, 2, 3] when n isnt 2)
present doubled
```
Prints `ok not found other (500)`, `B`, `{ ok: true }` and `[ 2, 6 ]`. The last expression of a function is its return value, which is why `describe` has no `return`. See [Everything is an expression](/docs/hard-parts/everything-is-an-expression/).

## Loops

One keyword, three prepositions: `forEvery x in list` walks an array (with `x, i` for the index), `forEvery k, v of obj` walks keys, `forEvery x from iterable` walks anything with an iterator (a `Map`, a `Set`, a generator, a string). `bail` is `break`, `keepGoing` is `continue`, a label is a name and a colon on the loop's own line, and `loop` is `for (;;)`. Inside a `consider`, `bail` leaves the `consider`, not the loop around it: label the loop.

```js
for (const [i, hero] of heroes.entries()) console.log(`${i + 1}. ${hero}`);
for (const key in stats) console.log(key, stats[key]);
for (const [k, v] of new Map([['gold', 7]])) console.log(k, v);
grid: for (const row of rows) { for (const cell of row) { if (cell === 2) continue; if (cell === 3) break grid; } }
```

```mamba
# loops: forEvery for arrays, keys and iterables; bail, keepGoing, labels
heroes = ['Sera', 'Bran', 'Kestrel']
forEvery hero, i in heroes
  present "#{i + 1}. #{hero}"
stats = {hp: 10, mp: 4}
forEvery key, value of stats
  present key, value
forEvery [k, v] from make Map [['gold', 7]]
  present k, v
grid: forEvery row, r in [[1, 2], [3, 4]]
  forEvery cell, c in row
    keepGoing if cell is 2
    bail grid if cell is 3
    present "cell #{r},#{c} = #{cell}"
n = 0
loop
  n += 1
  bail if n >= 3
present n
```
Prints `1. Sera`, `2. Bran`, `3. Kestrel`, `hp 10`, `mp 4`, `gold 7`, `cell 0,0 = 1` and `3`. A counting loop is a range (`forEvery i in [0...n]`), which builds no array; write `by 1` when the upper bound could be smaller than the starting value, because a range without a step follows its bounds at run time and `[1...0]` counts down.

## Functions

`->` is a plain function. `=>` is *not* an arrow function: it compiles to a plain function with `this` bound to the enclosing one, so `arguments` inside it is its own, where a JavaScript arrow borrows the outer `arguments`; use `(args...) ->` for a variable argument list. A parameter default also replaces `nothing`, not only `missing`, because the compiled check is `== null`. Spread and rest put the dots after the name (`f xs...`, `(args...) ->`, `{a, rest...} = o`), a skipped slot in a pattern is named `unusedItem` because holes are a syntax error, and the last expression is returned.

```js
function greet(name = 'stranger', ...titles) { return `hello ${name}${titles.length ? ', ' + titles.join(' ') : ''}`; }
greet(null);                    // 'hello null': a default only replaces undefined
const howMany = () => arguments.length;   // the enclosing arguments, or a ReferenceError
const [first, , third] = [1, 2, 3];
const {name, level = 1, ...rest} = hero;
```

```mamba
# functions: thin arrow, bound arrow, defaults that also replace nothing, rest and spread with the dots after
greet = (name = 'stranger', titles...) -> "hello #{name}#{if titles.length then ', ' + titles.join ' ' otherwise ''}"
present greet()
present greet nothing
present greet 'Sera', 'the', 'Bold'
parts = ['Bran', 'of', 'Hollow']
present greet parts...
counter = {count: 0, tick: -> @count += 1}
bumpLater = (obj) -> [1, 2].forEach => obj.tick()
bumpLater counter
present counter.count
howMany = -> arguments.length
present howMany 1, 2, 3
[first, unusedItem, third] = [1, 2, 3]
hero = {name: 'Sera', guild: 'Ravens', gold: 4}
{name, level = 1, rest...} = hero
present first, third, name, level, rest
```
Prints `hello stranger` twice (the second for `nothing`), `hello Sera, the Bold`, `hello Bran, of Hollow`, `2`, `3` and `1 3 Sera 1 { guild: 'Ravens', gold: 4 }`.

## Blueprints

`blueprint` is `class`, `inheritsFrom` is `extends`, `@` is `this`, `make` is `new`, `@name: ->` in the body is a static method and `@count = 0` is a static field, and `constructor: (@owner) ->` assigns the parameter to `this.owner` for you. The blueprint body is executable code, which is why the class-syntax features that JavaScript added later are absent and the corpus says so in six files: no `#private` fields or methods (`#` starts a comment; `_name` properties are the convention and stay reachable), no getters or setters (`get size()` becomes a method, so call it: `q.size()`), no class fields (`children = new Map()` is a local of the body; set instance fields in the constructor), no `new.target` (compare `@constructor` with the blueprint), no `#x in o` brand check (`x areYouA C` is the check), and no `super.method()` (use `Parent::method.call this`). Extending a native is partial: `blueprint Stack inheritsFrom Array` inherits the methods but the instance is an ordinary object, so `length` does not track indexed writes.

```js
class Account {
  static opened = 0;
  #balance = 0;
  constructor(owner, balance = 0) { this.owner = owner; this.#balance = balance; Account.opened++; }
  get balance() { return this.#balance; }
  deposit(amount) { if (!(amount > 0)) throw new Error('deposit must be positive'); this.#balance += amount; return this; }
  static audit() { return `${Account.opened} accounts opened`; }
}
class Savings extends Account { constructor(owner, rate = 0.02) { super(owner); this.rate = rate; } addInterest() { return this.deposit(this.balance * this.rate); } }
```

```mamba
# blueprints: @ for this, no private fields, no getters, statics through @
blueprint Account
  @opened = 0
  constructor: (@owner, @_balance = 0) ->
    Account.opened += 1
  balance: -> @_balance
  deposit: (amount) ->
    panic 'deposit must be positive' unless amount > 0
    @_balance += amount
    @
  @audit: -> "#{Account.opened} accounts opened"

blueprint Savings inheritsFrom Account
  constructor: (owner, @rate = 0.02) ->
    super owner
  addInterest: -> @deposit @balance() * @rate

acct = make Savings 'Ada'
acct.deposit 100
acct.addInterest()
present acct.balance(), acct._balance, acct areYouA Account, Account.audit()
present Object.keys acct
```
With MambaScript 2.0.1, use the two calls above. In version 2.0.4, you can also write `acct.deposit(100).addInterest()`. The last line of `deposit` returns `@`, the same object that received the call. Because `acct` is a `Savings` instance, the checker keeps `addInterest` available. A method that creates a new `Account` or declares an `Account` result exposes only the methods available on `Account`.

Prints `102 102 true 1 accounts opened` and `[ 'rate', 'owner', '_balance' ]`: the balance is a method, the underscore property is visible, and a `@param` in a subclass constructor is assigned before `super` runs (the output is ES5, so there is no "must call super first" rule). See [Blueprints](/docs/basics/blueprints/), [this](/docs/hard-parts/this/) and [Prototype patching](/docs/fancy/prototype-patching/).

## Errors

`attempt` / `onFail` / `regardless` are `try` / `catch` / `finally`, and `regardless` only runs: its last expression does not become the value of the `attempt`. `panic` is `throw` with one difference the corpus pins twice: `panic 'text'` wraps a string literal in an `Error`. With a variable, `panic err` throws the value as given, even when it holds text. A blueprint that inherits from `Error` gets a compiled `super` of `Error.call(this, message)`, which sets nothing on the new object in ES5, so `message` (and `cause`, and the stack with `Error.captureStackTrace`) are set by hand.

```js
class ValidationError extends Error { constructor(field, message) { super(message); this.field = field; this.name = 'ValidationError'; } }
try { throw 'order has no items'; } catch (e) { typeof e; }   // 'string'
```

```mamba
# errors: attempt / onFail / regardless; panic with a string literal throws an Error
blueprint ValidationError inheritsFrom Error
  constructor: (@field, message) ->
    super message
    @message = message
    @name = 'ValidationError'

check = (order) ->
  panic make ValidationError 'total', 'total must be positive' unless order.total > 0
  panic 'order has no items' if order.items.length is 0
  'ok'

forEvery order in [{total: -1, items: []}, {total: 5, items: []}, {total: 5, items: ['tea']}]
  attempt
    present check order
  onFail e
    present e.name, e.message, e areYouA Error
  regardless
    present 'checked'
```
Prints `ValidationError total must be positive true`, `checked`, `Error order has no items true`, `checked`, `ok` and `checked`. Without the `@message = message` line the first message would be empty. See [Error handling design](/docs/hard-parts/error-handling-design/).

## Async, generators and spreads

There is no `async` keyword: a function that contains `waitForIt` is async, and `waitForAll` is `await Promise.all`. There is no `function*`: a function that contains `yield` is a generator, `yield from` is `yield*`, and a generator that ends in a loop can collect a separate final result array, which is why the one below ends with `return`. A spread (`[gen()...]`, `f iterable...`, `Math.max set...`) compiles to `Array.from`, so it walks any iterable, including a `Map`'s views and a generator; a spread of a sparse array keeps the holes as `missing`.

```js
async function total() { const prices = await Promise.all(items.map(fetchPrice)); const one = await fetchPrice('cake'); return prices.reduce((a, b) => a + b, 0) + one; }
function* countdown(n) { while (n > 0) { yield n; n -= 1; } }
[...countdown(3)];
```

```mamba
# async and generators: no async keyword, no function star
fetchPrice = (item) -> make Promise (resolve) -> setTimeout (-> resolve item.length), 5
total = ->
  prices = waitForAll (fetchPrice item forEvery item in ['tea', 'scone'])
  one = waitForIt fetchPrice 'cake'
  prices.reduce(((a, b) -> a + b), 0) + one
total().then (sum) -> present sum

countdown = (n) ->
  while n > 0
    yield n
    n -= 1
  return
present [countdown(3)...]
present (x forEvery x from countdown 2)
```
Prints `[ 3, 2, 1 ]`, `[ 2, 1 ]` and then `12` once the timers fire. See [Asynchrony](/docs/hard-parts/asynchrony/) and [Iterators and generators](/docs/hard-parts/iterators-and-generators/).

## Strings

Interpolation is `#{}` inside double quotes and `"""` heredocs; single quotes are literal, always. A tagged template is the tag glued to the string with no space (`upper"…"`); with a space it is an ordinary call. Backticks are not strings at all: they hold embedded JavaScript, evaluated in place, which is also the only way to reach `eval` and `with`, neither of which is a MambaScript keyword.

```js
`hello ${name}`;
upper`hello ${name}`;
```

```mamba
# strings: interpolation in double quotes only; "#{x}" asks valueOf first
name = 'Sera'
present "hello #{name}", 'hello #{name}'
money = {valueOf: -> 42, toString: -> 'forty-two'}
present "#{money}", String(money), "#{money}".length
upper = (strings, values...) -> strings.reduce(((out, s, i) -> out + s + (if i < values.length then String(values[i]).toUpperCase() otherwise "")), "")
present upper"hello #{name} of #{'ravens'}"
```
Prints `hello Sera hello #{name}`, `42 forty-two 2` and `hello SERA of RAVENS`. See [Strings](/docs/basics/strings/) and [Tagged templates](/docs/fancy/tagged-templates/).

## The output is not strict mode

These examples assume ordinary CommonJS output without a `'use strict'` directive. ES modules run in strict mode automatically. The compiler’s `--strict` flag concerns type checking. Three behaviours follow, each pinned in `tdd/course/javascript-classes-this` and `javascript-objects-destructuring`: an unbound `this` (a plain call, a `->` callback inside a method) is the global object rather than `undefined`; a detached method that writes `@n` bumps `globalThis.n` to `NaN` instead of throwing a `TypeError`; and a write to a frozen or getter-only property is a silent no-op instead of a `TypeError`. The lessons that need strict mode or accessors in the corpus run as embedded JavaScript.

```js
'use strict';
(function () { return this; })();        // undefined
Object.freeze({theme: 'dark'}).theme = 'light';   // TypeError
```

```mamba
# the output is not strict mode: an unbound this is the global object and a frozen write is silent
whoAmI = -> @ is globalThis
present whoAmI()
settings = Object.freeze {theme: 'dark'}
settings.theme = 'light'
present settings.theme
counter = {n: 0, inc: -> @n += 1}
detached = counter.inc
detached()
present counter.n, Number.isNaN globalThis.n
thanos globalThis.n
bound = counter.inc.bind counter
bound()
present counter.n
```
Prints `true`, `dark`, `0 true` and `1`. The fix for the detached method is the same as in JavaScript: `=>` in the blueprint, or `.bind`. See [this](/docs/hard-parts/this/).

## Where it breaks

**Waiting for a promise.** Both parsers reject `x = await p` at compile time. The default parser reports MS1124. Write `x = waitForIt p`.

**JavaScript that compiles and means something else.** `cond ? a : b` is the existential default `cond ? {a: b}`; `'k' in o` asks whether the *value* `'k'` is an element of `o`; `` `hello ${x}` `` is evaluated as JavaScript; `get x: -> 1` in a blueprint is a call to `get`; `#secret = 1` is a comment; `x => x * 2` calls `x` with a bound function argument. The full list, with what the compiler says for each, is on [Unsupported features](/docs/reference/unsupported/).

**The `===` habit.** `a === b` is rejected with "=== is JavaScript; MambaScript spells it is". `==` is accepted and compiles strict, but the [style guide](/docs/reference/style-guide/) asks for `is`.

**Spreads in front.** `f(...xs)` and `{...a}` are rejected with a hint (MS1128): the dots go after.

**BigInt powers.** Version 2.0.4 accepts `2n ** 3n`. Mixing a BigInt and an Int still produces MS2007. Use repeated multiplication in 2.0.0 and 2.0.1.

**A trailing comma does not continue a call.** `f 1,` then an indented `2` is "this line is indented but nothing opened a block". Use parentheses across lines, or one line.

**Chained callbacks.** In version 2.0.4, a leading dot on the next indented line continues the chain. To support 2.0.0 and 2.0.1 too, write `.map((x) -> x * 2)` before `.filter((x) -> x > 2)`.

**`or=` on a fresh name.** `x or= v` and `x and= v` need `x` assigned earlier in the file; `x ?= v` declares it.

**Comments.** Use `#` for one line or `###` around a block. JavaScript’s `//` and `/* … */` do not begin MambaScript comments.

## In the course

- 3.1 Mana Basics (Variables, Data Types, Operators, and Control Flow): the first aside that shows the JavaScript next to each construct, `is` from the first line — /learn/3-1-mana-basics/
- 3.2 Spell Crafting (Functions, Scope, Closures, and Array Methods): `->` against `=>`, the loop that remembers — /learn/3-2-spell-crafting/
- 3.4 Objects and Orcs (Object-Oriented Programming): `blueprint` against `class`, and why there are no private fields — /learn/3-4-objects-and-orcs/
- Keep one test for an accepted request and one for a refusal as you change each handler. In [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/), compare the fields that survive both versions of a message parser.

## Go deeper

- The corpora this page is drawn from: `tdd/course/javascript-*.spec.mamba` and `tdd/ydkjs/*.spec.mamba` in the compiler repository; every `# differs from JavaScript:` comment there is a test that pins one line of this page
- You Don't Know JS: Scope & Closures, 2nd edition — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/README.md — and Types & Grammar, 1st edition — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/types%20%26%20grammar/README.md — You Don't Know JS by Kyle Simpson, CC BY-NC-ND 4.0. The differences above are stated in MambaScript's own words; the books are the deep account of the JavaScript side.
- MDN: JavaScript reference — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference
- Smooth MambaScript, chapter 1, Introduction — /book/01-introduction/
- Reference: the whole construct-by-construct reference with the JavaScript beside each form — /docs/reference/; [Unsupported features](/docs/reference/unsupported/); [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/)
- Related pages: /docs/hard-parts/scope-and-closures/, /docs/hard-parts/types-and-coercion/, /docs/hard-parts/this/, /docs/hard-parts/everything-is-an-expression/, /docs/hard-parts/migrating-from-coffeescript/, /docs/hard-parts/migrating-from-typescript/
