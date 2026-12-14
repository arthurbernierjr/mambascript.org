---
title: Macros
section: docs
tier: fancy
description: A handful of double-underscore names are replaced by the compiler while it compiles, so a program can carry its own line number, file name, build time and compiler version.
sessions: [3.18]
go-deeper: ["MDN: Error.prototype.stack — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack", "Book: 05 Error Handling", "Reference: Comments, embedded JavaScript and macros"]
---
# Macros

A *macro* here is a name the compiler replaces with a value before the program ever runs. `__LINE__` becomes
the number of the line it is written on, `__FILENAME__` the name of the file being compiled, `__DATE__` and
`__TIME__` the moment of compilation, `__MAMBA_VERSION__` the compiler's version. They cost nothing at run
time, because by then they are plain numbers and strings. They are useful for log lines and build stamps, and
confusing when a reader does not know that the value was fixed at compile time, which is why the tier is
Fancy.

> **If you already know JavaScript:** there is no JavaScript equivalent; the compiled output simply
> contains the literal (`present('line ' + 3 + ' of ' + 'app.mamba')`). The C preprocessor's `__LINE__` and
> `__FILE__` are the ancestors.

## Syntax

| Macro | Replaced by |
|---|---|
| `__LINE__` | the line number where it is written (a number) |
| `__FILENAME__` | the path of the file as given to the compiler (a string) |
| `__DATE__`, `__TIME__` | the date and the time of compilation (strings) |
| `__DATETIMEMS__` | the compilation moment in milliseconds since 1970 (a number) |
| `__MAMBA_VERSION__` | the compiler's version string |

Any other `__NAME__` is an error (MS1115, "`__NAME__` is not a macro"), so the double-underscore shape is
reserved.

## Readable alternative

Most programs want the run-time facts, not the compile-time ones: a timestamp from `make Date`, a location
from an error's stack. Macros are for the few lines where the compile-time value is the point: a build
stamp, or a diagnostic that must name the source file.

```mamba
# a run-time stamp: when this line ran
present typeof (make Date).toISOString()

# fancy: macros: __LINE__ and __FILENAME__ are replaced by the compiler, so the message names this exact source line (https://mambascript.org/docs/fancy/macros)
present "compiled from line #{__LINE__} of #{__FILENAME__}"
```
It prints `string` and then `compiled from line 5 of <file>`, where `<file>` is the path the compiler was
given. The agent skill writes the comment above every macro it uses.

## Examples

```mamba
present "line #{__LINE__}"
present "line #{__LINE__}"
```
It prints `line 1` and then `line 2`: each occurrence is replaced with its own line number.

```mamba
present __MAMBA_VERSION__
```
It prints the version of the compiler that built the program. If you run the generated JavaScript with a different compiler installed, the embedded version stays the same.

```mamba
present [typeof __DATE__, typeof __TIME__, typeof __DATETIMEMS__, __DATETIMEMS__ > 0]
```
It prints `[ 'string', 'string', 'number', true ]`. The actual date and time change with every compile, so
they are not quoted here.

```mamba
checkpoint = (message) -> present "#{__FILENAME__}:#{__LINE__}  #{message}"
checkpoint 'loaded the menu'
checkpoint 'took the first order'
```
It prints two lines of the shape `<file>:1  loaded the menu` and `<file>:1  took the first order`. Both say
line 1, which is the trap explained below.

## Where it breaks

**The value is fixed where the macro is written, not where it is used.** A helper that embeds `__LINE__`
always reports the line of the helper's own definition, because the replacement happened there, once. To
stamp the caller's line, pass `__LINE__` in at the call.

```mamba
where = -> "line #{__LINE__}"
present where()
present where()
stamp = (line, message) -> "line #{line}: #{message}"
present stamp __LINE__, 'first order'
present stamp __LINE__, 'second order'
```
It prints `line 1` twice, then `line 5: first order` and `line 6: second order`.

**`__DATE__` and `__TIME__` are the compile time, not the run time.** A program compiled once and run for a
year keeps saying the day it was built. That is right for a build stamp and wrong for a clock.

```mamba
built = __DATE__
now = (make Date).toDateString()
present typeof built is typeof now
```
It prints `true` because both values are strings. This compares their types, so the result stays true even when the dates differ.

**An unknown double-underscore name is an error.** The 2.0.2 candidate rejects `present __NOPE__` under both parsers. The default parser identifies the invalid macro directly. The PEG parser may report a syntax error at the end of the line.

**The file name is whatever the compiler was handed.** `mamba src/app.mamba` stamps `src/app.mamba`; the
same file compiled from another directory stamps another path. Programs that compare `__FILENAME__` to a
fixed string break when the build moves.

## In the course

- 3.18 Reading your compiled JavaScript ([/learn/3-18-reading-your-compiled-javascript/](/learn/3-18-reading-your-compiled-javascript/)):
  the macro is the clearest demonstration that compiling happens before running, because the literal is
  right there in the output.

## Go deeper

- MDN: [Error.prototype.stack](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/stack),
  the run-time way to find out where a line is.
- Smooth MambaScript, chapter 05 Error Handling ([/book/05-error-handling/](/book/05-error-handling/)):
  messages that say where things went wrong.
- Reference: [Comments, embedded JavaScript and macros](/docs/reference/#comments-embedded-javascript-and-macros);
  [Error messages](/docs/reference/errors/#ms1115) for MS1115.
