---
title: Embedded JavaScript
section: docs
tier: fancy
description: Read a backtick literal, trace where it runs and check the value it returns to MambaScript.
sessions: [3.15, 3.18]
go-deeper: ["YDKJS: Scope & Closures ch2 — https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch2.md", "MDN: eval — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval", "Book: A1 Language Extras", "Reference: Comments, embedded JavaScript and macros"]
---
# Embedded JavaScript

Why does the text `'1'` sometimes compare equal to the number `1` in JavaScript? A **backtick literal** lets you run a small piece of JavaScript inside MambaScript to study exactly that kind of difference. The compiler passes the text to JavaScript’s `eval` when execution reaches the line. The result becomes a value you can print, store or pass to a function.

> **If you already know JavaScript:** This is a direct call to `eval` in the surrounding scope. It can read local variables and inherits the surrounding JavaScript strictness. A backtick here does not create a template string.

## Syntax

| Form | What runs |
|---|---|
| `` result = `rate * 2` `` | The JavaScript expression reads the local variable `rate` |
| `` bump = `(function (n) { return n + 1 })` `` | The parentheses make the function an expression. Its value goes into `bump`. |
| `bump 41` | MambaScript calls the stored function |

Reserve this feature for a specific JavaScript behaviour you need to examine. Use fixed source that you have read. Keep input from a form or file as data. The embedded code can change the surrounding program, and some environments block `eval` entirely.

## Readable alternative

If a form gives you a string and you expect the exact label `'1'`, compare two strings. If you need a numeric comparison, convert the text explicitly and decide which inputs you accept.

```mamba
label = "01"
present label is "1"
present Number(label) is 1
```

The first line of output is `false` because the labels differ. The second is `true` because both represent the same number. Converting to a number loses the leading zero, which may matter for an identifier.

## Examples

### Compare the same pair under two sets of rules

```mamba
present 1 is '1'
present 1 == '1'
present `1 == '1'`
```

This prints `false`, `false`, then `true`. Both MambaScript spellings require the types to match. Inside the backticks JavaScript applies loose equality and converts this string to a number for the comparison.

### Trace a local value

```mamba
double = (rate) ->
  present `rate * 2`

double 3
double 5
```

The output is `6`, then `10`. Each call supplies a new local `rate`. The compiler preserves the expression as text and the engine evaluates it again on each call. For everyday use, simply write `present rate * 2`.

### Inspect the result before trusting it

```mamba
count :: Int = `'not a number'`
present typeof count
present Number.isInteger count
```

This prints `string` and `false`, even under `--strict`. The type checker treats the embedded result as `Any`. A type annotation cannot convert it to an integer. Check the value before using it in arithmetic.

## Where it breaks

**Distinguish compilation from execution.** A missing closing backtick stops MambaScript compilation (MS1015). A typo inside a closed literal can survive compilation and fail only when the line runs. If an error mentions an unknown name, check what is in scope at that line.

**Wrap an anonymous function.** The parentheses around the function in the syntax table matter. Without them JavaScript tries to parse an anonymous function declaration, which raises a `SyntaxError` during evaluation.

**Leave space after a name.** Writing `` tag`x` `` can trigger MS1132 in the default parser. Use [tagged templates](/docs/fancy/tagged-templates/) with quotes when you intend to call a tag.

**Separate two meanings of strict.** The compiler flag `--strict` checks MambaScript types. JavaScript strict mode controls runtime rules such as what `this` means inside a plain function call. ES modules run in strict mode.

## Your turn

Return to the comparison example. Replace the quoted `'1'` with `'01'` in all three lines. Predict the last answer. Then try `'one'` instead. Which comparison changes?

**Check your answer.** With `'01'` the answers stay `false`, `false`, `true`. With `'one'` all three are `false`. JavaScript’s loose comparison can convert the digits to 1, but the word produces `NaN`.

## In the course

- [3.15 Types and Coercion](/learn/3-15-types-and-coercion/) explains why MambaScript compares text and numbers strictly.
- [3.18 Reading Your Compiled JavaScript](/learn/3-18-reading-your-compiled-javascript/) teaches you to trace a value through generated code. Use the same approach to find the call to `eval` here.

## Go deeper

- You Don't Know JS: Scope & Closures, chapter 2 "Lexical Scope" (cheating lexical scope with `eval`) —
  https://github.com/getify/You-Dont-Know-JS/blob/1st-ed/scope%20%26%20closures/ch2.md. You Don't Know JS
  by Kyle Simpson, CC BY-NC-ND 4.0.
- MDN: [eval](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval), with
  its warnings; they apply here.
- Smooth MambaScript, appendix A1 Language Extras ([/book/a1-language-extras/](/book/a1-language-extras/)).
- Reference: [Comments, embedded JavaScript and macros](/docs/reference/#comments-embedded-javascript-and-macros);
  [Unsupported features](/docs/reference/unsupported/) for the list of things the hatch is used for.
