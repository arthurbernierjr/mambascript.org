---
title: Macros
section: docs
tier: fancy
description: Mark a source line or record when a program was built. Compare that fixed information with what the program sees when it runs.
sessions: [3.18]
go-deeper: ["MDN: Error.prototype.stack — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack", "Book: 05 Error Handling", "Reference: Comments, embedded JavaScript and macros"]
---
# Macros

A log says every order came from line 1. How can that happen if the calls sit on different lines? A **macro** is a name that the compiler replaces with a number or string while building your program. Put `__LINE__` inside a logging function and it identifies the line inside that function every time.

> **If you already know JavaScript:** Open the compiled output and look for the literal number or string where you wrote the macro. Reading that value requires no stack inspection or clock lookup at runtime.

## Syntax

| Macro | Value embedded in the program |
|---|---|
| `__LINE__` | Source line number, starting at 1 |
| `__FILENAME__` | Source name supplied to the compiler, possibly including a path |
| `__MAMBA_VERSION__` | Version string for the compiler that produced this build |
| `__DATE__` | Date on the build machine, as text |
| `__TIME__` | Local time on the build machine, as text in hours, minutes and seconds |
| `__DATETIMEMS__` | Timestamp in milliseconds since the start of 1970 UTC, as a number |

Use these names to identify which build or source line produced a message. If you need one timestamp across several messages, assign `__DATETIMEMS__` to a variable once. The compiler reads the clock as it expands each occurrence.

## Readable alternative

To record when an order arrives, read the clock inside the function. A program can take orders long after the build finishes.

```mamba
orderTime = -> (make Date).toISOString()
present typeof orderTime()
```

This prints `string`. Remove `typeof` to see the current UTC timestamp. Each call reads the clock again, even if two quick calls happen in the same millisecond.

## Examples

### Locate the caller

Run this block by itself with `where` on line 1. Count source lines, including any blank lines you add.

```mamba
where = -> "line #{__LINE__}"
present where()
present where()
stamp = (line, message) -> "line #{line} #{message}"
present stamp __LINE__, "first order"
present stamp __LINE__, "second order"
```

The output is `line 1` twice, then `line 5 first order` and `line 6 second order`. Both calls to `where` use the one number embedded in its body. Passing the macro as an argument gives each call to `stamp` its own source location.

### Identify the build

```mamba
built = __DATETIMEMS__
present "Compiler #{__MAMBA_VERSION__}"
present __DATE__, __TIME__
present typeof built, built > 0
```

With compiler 2.0.4, the first line reads `Compiler 2.0.4`. The second gives the build date and local time. The last prints `number true`. Running the same compiled file tomorrow keeps all three lines unchanged. Running the source through the compiler again can change the stamps.

## Where it breaks

**A file name can reveal more than expected.** `__FILENAME__` can include directories or just a label, depending on the tool that sent the source to the compiler. Inspect the generated text before sharing it. Use a public build label if readers only need to identify a release.

**A macro is a name in code.** A quoted string such as `'__LINE__'` prints the letters. Use the bare macro, or interpolate it as in `where`, to get the number.

**Check the spelling.** An unknown uppercase macro such as `__NOPE__` fails compilation. The default parser gives MS1115. The PEG parser can point to the end of the line instead. The six names above are the available macros.

## Your turn

Insert a blank line immediately before the second call to `stamp`. Predict which outputs change. Then replace the first argument of both `stamp` calls with `1` and run again.

**Check your answer.** The blank line moves only the second stamp from line 6 to line 7. Passing the literal `1` fixes both stamps at line 1, regardless of where the calls move. Look in the compiled output to see the same kind of number the macro supplied.

## In the course

- [3.18 Reading Your Compiled JavaScript](/learn/3-18-reading-your-compiled-javascript/) follows a value from source to generated output. Try following a line number through the same steps.

## Go deeper

- MDN: [Error.prototype.stack](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack),
  the run-time way to find out where a line is.
- Smooth MambaScript, chapter 05 Error Handling ([/book/05-error-handling/](/book/05-error-handling/)):
  messages that say where things went wrong.
- Reference: [Comments, embedded JavaScript and macros](/docs/reference/#comments-embedded-javascript-and-macros);
  [Error messages](/docs/reference/errors/#ms1115) for MS1115.
