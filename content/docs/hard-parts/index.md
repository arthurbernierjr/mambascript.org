---
title: The Hard Parts
section: docs
tier: hard-parts
description: The parts of the language a sentence has to slow down for, explained at You Don't Know JS depth in MambaScript's own words.
---
# The Hard Parts

A sentence can say `forEvery order in orders` and be understood on sight. It cannot say, in one line, why a
function remembers the variables around it after that function has returned, why `@` means one thing when
a method is called on its object and another when it is handed to a timer, or why `0.1 + 0.2` is not
`0.3`. Those are the Hard Parts: the ideas underneath the readable words. They are the same ideas
JavaScript programmers meet, because MambaScript compiles to JavaScript, and this tier covers every topic
of Kyle Simpson's *You Don't Know JS* series, in original words, with the chapter linked for depth.

These are the long pages, 1200 to 2500 words plus examples. Each one is written for a learner who has
finished the [Basics](/docs/basics/) and wants to understand what is happening, not only what to type.
The course teaches them in Unit 3 at the same depth; each page says which session.

## The pages

| Page | One line |
|---|---|
| [Scope and closures](/docs/hard-parts/scope-and-closures/) | where a name lives, how MambaScript declares it, hoisting as compiled, closures in loops, `do`, the module pattern |
| [this](/docs/hard-parts/this/) | the four rules that decide what `@` is at a call site; detached methods; `=>` |
| [Prototypes](/docs/hard-parts/prototypes/) | what a blueprint compiles to, `::`, delegation versus copying |
| [Types and coercion](/docs/hard-parts/types-and-coercion/) | `is` is strict, truthiness, `NaN`, `Object.is`, and why there is no `==` |
| [Numbers and precision](/docs/hard-parts/numbers-and-precision/) | floating point, integers that are not, BigInt, rounding money |
| [Asynchrony](/docs/hard-parts/asynchrony/) | the event loop, promises, what `waitForIt` compiles to, errors in async code, sequential versus concurrent |
| [Iterators and generators](/docs/hard-parts/iterators-and-generators/) | the iteration protocol, `yield`, `yield from`, `forEvery x from`, async generators |
| [Error handling design](/docs/hard-parts/error-handling-design/) | what to `panic` on, what to return, `attempt` as a value, custom error blueprints |
| [Modules in depth](/docs/hard-parts/modules-in-depth/) | CommonJS and ES modules from one source, the loader, cycles, `import()` |
| [Types in depth](/docs/hard-parts/types-in-depth/) | nullable, arrays, function types, generics, `struct` and `implements`, the strict-mode strategy |
| [Design patterns](/docs/hard-parts/design-patterns/) | the course's 23 patterns in MambaScript |
| [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/) | the course corpus: arrays to graphs, each with its Big O |
| [Regular expressions](/docs/hard-parts/regular-expressions/) | `/re/g`, the flags, heregex with comments and interpolation |
| [Everything is an expression](/docs/hard-parts/everything-is-an-expression/) | `if`, `consider`, `attempt` and loops as values; implicit return; when to write `return` |
| [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) | `mamba -c -p`, `var` hoisting, `cache$`, `accum$`, `this$`, the helpers |
| [Testing with jest](/docs/hard-parts/testing-with-jest/) | `mambascript/jest`, specs in MambaScript, both parsers, the strict mode |
| [Performance and Big O](/docs/hard-parts/performance-and-big-o/) | measuring growth, the compiler's own numbers |
| [Migrating from JavaScript](/docs/hard-parts/migrating-from-javascript/) | the whole translation table and every `# differs from JavaScript` line from the test corpora |
| [Migrating from CoffeeScript](/docs/hard-parts/migrating-from-coffeescript/) | what carried over, what did not, and why MambaScript is not a superset |
| [Migrating from TypeScript](/docs/hard-parts/migrating-from-typescript/) | annotations that warn, structural types, what TypeScript does that MambaScript does not |

## How to read this tier

One page at a time, with the examples run and changed. Each page's **Go deeper** block links the *You
Don't Know JS* chapter on the same topic with the line "You Don't Know JS by Kyle Simpson, CC BY-NC-ND
4.0"; the book is cited and linked, never copied, so read it there. Where MambaScript's output differs
from strict-mode JavaScript (there is no `'use strict'`, every variable is a hoisted `var`, there is no
`==`), the page says so in the words the test corpus uses, because each of those differences is pinned by
a test in the compiler repository.

```mamba
makeCounter = ->
  count = 0
  -> count += 1

tick = makeCounter()
tick()
tick()
present tick()
present typeof count
```
It prints `3` and then `undefined`: the inner function kept `count` alive after `makeCounter` returned,
and nothing outside can see it. That is a closure, and the first Hard Part.
