---
title: Embedded JavaScript
section: docs
tier: fancy
description: A backtick literal drops a piece of JavaScript into a MambaScript program, evaluated where it stands with the surrounding variables in reach; it is the escape hatch for the few things the language leaves out on purpose.
sessions: [3.15, 3.18]
go-deeper: ["YDKJS: Scope & Closures ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch2.md", "MDN: eval — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval", "Book: A1 Language Extras", "Reference: Comments, embedded JavaScript and macros"]
---
# Embedded JavaScript

MambaScript compiles to JavaScript, the language browsers and Node run. A *backtick literal* lets you write a
piece of that target language directly inside a MambaScript program: `` mask = `0xFF & ~0x0F` ``. The text
between the backticks is handed to the JavaScript engine where the line stands, and whatever it produces is
the value of the expression. Local variables are visible to it. This is the hatch for the handful of things
MambaScript deliberately does not have, such as loose equality, and for demonstrating how JavaScript itself behaves. It is not a way to write faster code, and a
program full of backticks is no longer MambaScript.

> **If you already know JavaScript:** the literal compiles to a direct `eval('…')` call, so it sees the
> enclosing function's variables and inherits the surrounding strictness. A function expression inside it
> must be wrapped in parentheses, or `eval` reads it as a declaration.

## Syntax

| Form | Meaning |
|---|---|
| `` `expression` `` | evaluate the JavaScript text; the result is the value |
| `` `(function () { … })`() `` | a function expression needs parentheses, then it can be called like any value |
| `` `2n ** 64n` `` | anything the engine understands, including syntax MambaScript has no spelling for |

A backtick that is never closed is an error (MS1015). A backtick glued to a name (`` tag`x` ``) is MS1132,
because that spot belongs to [tagged templates](/docs/fancy/tagged-templates/) written with quotes.

## Readable alternative

Almost everything a backtick does has a MambaScript spelling. Use it, and keep the backtick for the lesson
that is *about* JavaScript.

```mamba
# the MambaScript way: words, strict comparison, Math
present 1 is 1
present Math.pow 2, 10

# fancy: embedded-javascript: the backtick runs JavaScript's loose == to show what MambaScript left out (https://mambascript.org/docs/fancy/embedded-javascript)
present `1 == '1'`
```
It prints `true`, `1024` and then `true`. The agent skill writes the comment above every backtick literal.

## Examples

```mamba
mask = `0xFF & ~0x0F`
present mask
```
It prints `240`: the expression is computed by the engine and the result stored like any other number.

```mamba
rate = 3
present `rate * 2`
```
It prints `6`. The literal sees `rate` because it is evaluated where it stands, not in some separate room.

```mamba
bump = `(function (n) { return n + 1 })`
present bump 41
```
It prints `42`. The parentheses turn the function into an expression; without them the engine would read
`function` as the start of a declaration and return nothing.

```mamba
# This example also works with 2.0.0 and 2.0.1, which use Math.pow for powers.
present 1 is '1'
present `1 == '1'`
huge = `2n ** 64n`
present huge
present `(() => { let x = 1; { let x = 2; } return x })()`
```
It prints `false`, `true`, `18446744073709551616n` and then `1`. The last line shows block scoping, which
MambaScript variables do not have; the BigInt example uses embedded JavaScript for compatibility with 2.0.0 and 2.0.1. The 2.0.2 candidate supports native BigInt powers directly.

## Where it breaks

**A function needs parentheses.** The engine evaluates the text as a *statement*, and a statement that starts
with `function` is a declaration with no value.

```mamba
good = `(function () { return 'js' })`
present good()
```
It prints `js`. Without parentheses, this anonymous function is invalid as a declaration and raises a `SyntaxError` during evaluation.

**The surrounding mode matters.** This example uses the default CommonJS output. ES modules run in strict mode, where a plain function call has an undefined receiver. Keep embedded JavaScript limited to trusted source.

```mamba
present `(function () { return typeof this })`()
```
It prints `object`, where strict code would print `undefined`.

**The type checker cannot see inside.** Whatever a backtick returns is `Any`. An annotation on the variable
is kept, but nothing checks that the JavaScript honours it.

```mamba
count :: Int = `'not a number'`
present typeof count
```
It prints `string`, and `--strict` has nothing to say.

**An unclosed backtick stops the compiler.** `` x = `1 + 1 `` with no closing backtick is MS1015, "unclosed
JavaScript literal"; the message points at the opening backtick.

**The fallback parser treats the text the same way.** Both parsers emit the same `eval`; there is nothing
to choose. The text itself is never checked at compile time, so a typo inside the literal is a run-time
error at the line that evaluates it.

## In the course

- 3.15 Types and coercion ([/learn/3-15-types-and-coercion/](/learn/3-15-types-and-coercion/)): the one
  place the course runs loose `==`, through a backtick, to show why `is` is strict.
- 3.18 Reading your compiled JavaScript ([/learn/3-18-reading-your-compiled-javascript/](/learn/3-18-reading-your-compiled-javascript/)):
  what the `eval` in the output is and why it is rare.

## Go deeper

- You Don't Know JS: Scope & Closures, chapter 2 "Lexical Scope" (cheating lexical scope with `eval`) —
  https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch2.md. You Don't Know JS
  by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [eval](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval), with
  its warnings; they apply here.
- Smooth MambaScript, appendix A1 Language Extras ([/book/a1-language-extras/](/book/a1-language-extras/)).
- Reference: [Comments, embedded JavaScript and macros](/docs/reference/#comments-embedded-javascript-and-macros);
  [Unsupported features](/docs/reference/unsupported/) for the list of things the hatch is used for.
