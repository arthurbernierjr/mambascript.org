---
title: Performance and Big O
section: docs
tier: hard-parts
description: How to say how a program's cost grows as its input grows, how to measure that growth on your own machine without fooling yourself, what each MambaScript construct costs once it is compiled, and what the compiler itself costs.
sessions: [9.2, 9.3, 9.4]
go-deeper: ["MDN: performance.now() — https://developer.mozilla.org/en-US/docs/Web/API/Performance/now", "MDN: Array.prototype.sort() — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort", "Book: A2 Binary Heap"]
---
# Performance and Big O

A program that answers in a millisecond for a thousand rows can take six seconds for a hundred thousand, or six milliseconds, and nothing on the screen tells you which until the rows arrive. *Big O* is the vocabulary for saying which, before they arrive: it names the shape of the growth (constant, logarithmic, linear, quadratic) and ignores everything else. This page teaches that vocabulary with the course's algorithms corpus, shows how to measure growth on your own machine in a way you can trust, and then turns the question on the language itself: what each MambaScript construct costs once it has been compiled, and what the compiler costs to run.

> **If you already know JavaScript:** nothing here is MambaScript-specific except the last section. The compiled code is plain ES5 loops over the same `Array`, `Map` and `Set`, so every rule of thumb you know about V8 holds. The constructs with a hidden cost are `x in list` (a linear scan through an `in$` helper), slices (`.slice` copies), comprehensions (an accumulator array), `=>` methods (a wrapper per instance) and `forEvery … from` (the iterator protocol). `forEvery x in list` compiles to an indexed `for` with a cached length, which is as fast as a loop gets.

## Syntax

The language has no performance syntax; these are the forms the measuring code on this page uses, and the forms whose cost you should know by heart.

| Form | What it costs, once compiled |
|---|---|
| `performance.now()` | a timestamp in milliseconds with a fractional part; subtract two of them |
| `forEvery x in list` | an indexed `for` loop with the length cached: one array read per turn |
| `forEvery i in [0...n]` | a counting loop; no array is built |
| `forEvery k, v of obj` | `for … in` over the keys, one property read per turn |
| `forEvery x from iterable` | the iterator protocol: a `next()` call per turn, slower than `in` on an array |
| `x in list` | a scan of the whole list (`in$`), or a chain of `===` when the list is written out |
| `set.has x`, `map.get k` | a hash lookup: the same cost at any size |
| `list[1..]`, `list[a...b]` | `.slice`: a new array, proportional to the length copied |
| `(f x for x in list when c)` | one loop that pushes into a fresh array |
| `list.shift()` | moves every remaining element: proportional to the length |
| `a ? b`, `a?.b`, `x?` | one `null !=` test each |
| `"#{a} and #{b}"` | string concatenation |
| `a ** b` | `Math.pow` |

## Examples

```mamba
# the same question, two structures: how long does "is this id in the list" take as the list grows?
time = (fn) ->
  start = performance.now()
  fn()
  performance.now() - start

lookups = (ids, wanted) ->
  found = 0
  forEvery id in wanted
    found += 1 if id in ids
  found

lookupsWithSet = (ids, wanted) ->
  set = make Set ids
  found = 0
  forEvery id in wanted
    found += 1 if set.has id
  found

forEvery n in [1_000, 10_000, 100_000]
  ids = [0...n]
  wanted = [0...n]
  linear = time -> lookups ids, wanted
  hashed = time -> lookupsWithSet ids, wanted
  present "n = #{n}: list scan #{Math.round linear} ms, Set #{Math.round hashed} ms"
```
Prints, on one desktop, `n = 1000: list scan 1 ms, Set 0 ms`, `n = 10000: list scan 29 ms, Set 1 ms` and `n = 100000: list scan 1577 ms, Set 6 ms`. Your numbers will differ; the shape will not: ten times the rows cost the scan about a hundred times the time (it is n lookups of n items each, n²) and cost the Set about ten times (n lookups of constant cost, n).

```mamba
# count the steps instead of the seconds: the count is the same on every machine
steps = 0

pairSlow = (nums, target) ->
  forEvery a, i in nums
    forEvery b, j in nums when j > i
      steps += 1
      return [a, b] if a + b is target
  nothing

pairFast = (nums, target) ->
  seen = make Map
  forEvery n in nums
    steps += 1
    return [seen.get(target - n), n] if seen.has target - n
    seen.set n, yes
  nothing

forEvery n in [10, 100, 1000]
  nums = [1..n]
  target = n + (n - 1)
  steps = 0
  pairSlow nums, target
  slow = steps
  steps = 0
  pairFast nums, target
  present "n = #{n}: nested loops #{slow} steps, one pass with a Map #{steps} steps"
```
Prints `n = 10: nested loops 45 steps, one pass with a Map 10 steps`, `n = 100: nested loops 4950 steps, one pass with a Map 100 steps` and `n = 1000: nested loops 499500 steps, one pass with a Map 1000 steps`. The nested version does n(n − 1)/2 steps, which is O(n²); the Map version does n, which is O(n). A step counter is the honest way to compare two algorithms in a test, because it does not depend on the machine, the warm-up or what else is running.

```mamba
# halving: binary search asks about log2(n) questions, so doubling n adds one question
guesses = 0
indexOf = (sorted, target) ->
  lo = 0
  hi = sorted.length - 1
  while lo <= hi
    guesses += 1
    mid = Math.floor (lo + hi) / 2
    return mid if sorted[mid] is target
    if sorted[mid] < target then lo = mid + 1 otherwise hi = mid - 1
  -1

forEvery size in [16, 1024, 65_536, 1_048_576]
  guesses = 0
  indexOf [0...size], size - 1
  present "#{size} items: #{guesses} guesses"
```
Prints `16 items: 5 guesses`, `1024 items: 11 guesses`, `65536 items: 17 guesses` and `1048576 items: 21 guesses`. A million items, twenty-one questions: that is what O(log n) feels like, and it is why "sorted" in a problem statement is an invitation.

```mamba
# the sort that the orders report needs: counting comparisons, n log n against n squared
compares = 0
byTotal = (a, b) -> compares += 1; a.total - b.total

bubble = (orders) ->
  list = orders[..]
  forEvery pass in [0...list.length]
    forEvery i in [0...list.length - 1 - pass]
      [list[i], list[i + 1]] = [list[i + 1], list[i]] if byTotal(list[i], list[i + 1]) > 0
  list

orders = ({id: i, total: (i * 7919) % 1000} forEvery i in [1..2000])
compares = 0
bubble orders
present "bubble sort, 2000 orders: #{compares} comparisons"
compares = 0
orders[..].sort byTotal
present "built-in sort, 2000 orders: #{compares} comparisons"
present Math.round 2000 * Math.log2 2000
```
Prints `bubble sort, 2000 orders: 1999000 comparisons`, `built-in sort, 2000 orders: 19014 comparisons` and `21932`. The built-in sort is a merge sort (TimSort), and its count lands just under n log₂ n, which is the floor for any sort that works by comparing; the bubble sort does n(n − 1)/2, a hundred times more at this size and a thousand times more at the next.

```mamba
# a realistic one: the guild's daily report, written twice; the second keeps every step linear
members = ({name: "hero#{i}", guild: "guild#{i % 500}", gold: i % 97} forEvery i in [1..20_000])

reportSlow = (members) ->
  guilds = []
  forEvery m in members
    guilds.push m.guild unless m.guild in guilds
  rows = []
  forEvery g in guilds
    own = (m forEvery m in members when m.guild is g)
    rows.push {guild: g, members: own.length, gold: own.reduce ((sum, m) -> sum + m.gold), 0}
  rows

reportFast = (members) ->
  totals = make Map
  forEvery m in members
    row = totals.get(m.guild) ? {guild: m.guild, members: 0, gold: 0}
    row.members += 1
    row.gold += m.gold
    totals.set m.guild, row
  [totals.values()...]

time = (fn) -> start = performance.now(); fn(); performance.now() - start
slow = time -> reportSlow members
fast = time -> reportFast members
present reportFast(members)[0]
present JSON.stringify(reportSlow members) is JSON.stringify(reportFast members)
present "quadratic #{Math.round slow} ms, linear #{Math.round fast} ms"
```
Prints `{ guild: 'guild1', members: 40, gold: 1846 }`, `true` and then something like `quadratic 38 ms, linear 1 ms`. The slow version has two hidden scans: `m.guild in guilds` walks the guild list for every member, and the comprehension walks every member for every guild. The fast version visits each member once and asks a Map, and the `true` line is the part that matters most: it is the slow version, kept as the oracle, proving the fast one gives the same answer.

## The shapes of growth

Big O describes how the number of steps grows with the size of the input, written n. It keeps only the fastest-growing term and drops constants: 3n + 40 is O(n), n²/2 is O(n²). Two programs with the same Big O can differ by a constant factor of ten; two with different Big O will, at some size, differ by any factor you like. These are the shapes the course's corpus proves, from cheapest to most expensive, with the `BIG-O` line of the spec file that states each one.

| Shape | Name | Doubling n… | Where the corpus shows it |
|---|---|---|---|
| O(1) | constant | changes nothing | a hash lookup (`hash-maps`: "O(1) average per op"), a bit test (`bit-manipulation`), heap `peek` |
| O(log n) | logarithmic | adds one step | `binary-search` ("O(log n) time, O(1) space"), one heap push or pop |
| O(n) | linear | doubles the steps | one pass over an array (`arrays`, `two-pointers`, `sliding-window`: "each index enters and leaves once"), a linked-list walk |
| O(n log n) | linearithmic | a little more than doubles | sorting by comparison (`sorting`: "merge/heap O(n log n) always"), `intervals` ("sort first, then sweep"), top-k with a heap of size k is O(n log k) |
| O(n²) | quadratic | quadruples | nested loops over the same list; three-sum after sorting (`two-pointers`); expand-around-centre (`strings`) |
| O(V + E) | linear in a graph | | breadth-first and depth-first search (`graphs`); Dijkstra is O((V + E) log V) |
| O(2ⁿ), O(n!) | exponential, factorial | more than doubles | every subset, every permutation (`backtracking`: "output-sensitive") |

Two refinements the corpus insists on. *Average against worst:* quick sort is O(n log n) on average and O(n²) on a bad pivot; a hash map is O(1) on average and O(n) when every key collides. Say both. *Amortised:* a monotonic stack is O(n) *total* although one step may pop many items, because each item is pushed and popped at most once; `Array::push` is amortised O(1) for the same reason (the array grows by doubling).

Space has a Big O too, counted in extra memory beyond the input. The two-pointer and in-place array techniques are O(1) space; a frequency map is O(n) or O(alphabet); recursion costs O(depth) on the call stack, which is why the `recursion` file says "space = max depth of the call stack" and why a list reversed recursively costs O(n) stack where the loop costs O(1).

## Reading a Big O off the code

You can usually read the shape without running anything.

- A loop over the input is O(n). A loop inside a loop over the same input is O(n²). A loop whose variable halves or doubles (`mid`, `i *= 2`, `n >> 1`) is O(log n).
- A call to a method is not free: `list.indexOf`, `list.includes`, `x in list`, `list.shift()`, `list.splice`, `list.slice`, `str.split`, `JSON.stringify` and `Object.keys` are each O(n) in the thing they are called on. A method call inside a loop multiplies.
- `sort` is O(n log n), and sorting inside a loop is the single most common way to turn a linear program into a quadratic one.
- Recursion: count the calls and multiply by the work in each. Fibonacci written naively makes about 1.6ⁿ calls; with a memo it makes n.
- Dynamic programming is "number of states times work per transition" (`dynamic-programming`): a table of n × m cells each filled in O(1) is O(nm).

Then check your reading with a step counter, as the second example does, before you check it with a clock.

## Measuring without fooling yourself

A clock is the final word, and it lies easily. The rules the course's benches follow:

1. **Measure growth, not a number.** Run the same code at n, 10n and 100n and look at the ratio. A single timing is a fact about one machine on one afternoon; the ratio is a fact about the algorithm.
2. **Warm up.** The first run of any function includes the engine compiling it; run it once untimed, or time the best of several runs.
3. **Keep the oracle.** Write the slow version first, keep it, and assert that the fast version returns the same answer (`JSON.stringify a is JSON.stringify b`, or `expect(fast input).toEqual slow input` in a test) before you compare times. A fast wrong answer is worse than a slow right one.
4. **Measure the thing, not the printing.** `present` inside a timed loop measures the terminal. Collect, then print once.
5. **Use `performance.now()`.** It has sub-millisecond resolution; `Date.now()` has a millisecond and a clock that can jump.
6. **Prefer a counter in tests.** The corpus's specs assert counts (`expect(checks).toBe 11` for binary search over two thousand versions), never milliseconds, because a test that depends on the clock fails on a slow continuous-integration runner.

## What the compiler costs

MambaScript's words are free: `is` compiles to `===`, `and` to `&&`, `nothing` to `null`, `make C x` to `new C(x)`, `forEvery x in list` to an indexed `for` loop with a cached length, `if … then … otherwise` to `if`/`else` or a conditional expression. Nothing on this page would run faster if you had written the JavaScript by hand, with the exceptions below, each of which is a convenience with a visible cost in the output (see [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/)):

- `x in list` compiles to `in$(x, list)`, a scan, or to `x === a || x === b` when the list is a literal. It is the right spelling for three or four values and the wrong one inside a loop over a large list, where a `Set` belongs.
- A slice (`list[1..]`) is `list.slice(1)`: a copy. Binary search passes indices for exactly this reason.
- A comprehension is a function that pushes into an accumulator and returns it. It is one pass, which is fine; a comprehension inside a loop is a copy inside a loop.
- A `=>` method in a blueprint is bound in the constructor, so every instance carries its own wrapper function. For a class with a million instances, use `->` and bind at the one place that needs it.
- `forEvery x from iterable` uses the iterator protocol and is the right loop for a `Map`, a `Set` or a generator; on a plain array `forEvery x in` is the faster form.
- Object rest and spread (`{a..., b: 1}`, `{safe...} = o`) are `Object.assign` and a small helper: a shallow copy of every key, each time.

The compiler's own speed is measured in the repository's `docs/perf.md` (`npm run profile`, `npm run bench`, one desktop, Node 24): the hand-written parser reads source at about 15 MB/s, roughly 155 times the speed of the PEG fallback, and parsing is now about 3% of a full compile. The rest is the back end: the optimiser (28%), the scope and lowering pass that turns the syntax tree into ES5 (38%), the type walk (14%) and code generation with source maps (17%). The whole corpus of 55 files compiles at about 584 KB/s, up from 183 KB/s before three structural fixes, each of which was the same shape as this page's lessons: a per-node scan of a whole subtree repeated at every level of a tree walk (quadratic in depth), replaced by a cached result, or a deep copy of a structure that was never mutated, replaced by sharing it. Against TypeScript on the same 110-program corpus the two parsers run at the same speed (19.5 MB/s against 17.8 MB/s), TypeScript's type-stripping transpile is about five times faster than a MambaScript compile with the checker off, and about 2.4 times faster with checking on; the honest summary in `docs/vs-typescript.md` is that TypeScript is the faster compiler and MambaScript is fast enough that a real application (the fifteen files of the Cookout API) builds in a fraction of a second. Compile time is not where either language is chosen; see [Migrating from TypeScript](/docs/hard-parts/migrating-from-typescript/) and the benchmark page at /benchmarks/vs-typescript/.

## Where it breaks

**`shift` as a queue.** `queue.shift()` moves every element left, so a breadth-first search that drains a queue with it is O(n²). Keep a head index and read `queue[head]`, as the topological sort in [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/) does.

**`in` on a large list.** `id in ids` is a scan, and inside a loop over `wanted` it is the n² of the first example. Build a `Set` once; `set.has` is O(1).

**Slices in recursion.** `rest = list[1..]` on every call copies the tail, so a recursive sum over a list of n items copies n(n + 1)/2 elements. Pass a start index instead.

```mamba
sumFrom = (list, start) ->
  return 0 if start >= list.length
  list[start] + sumFrom list, start + 1
sumSliced = (list) ->
  return 0 if list.length is 0
  list[0] + sumSliced list[1..]
list = [1..3000]
present sumFrom(list, 0) is sumSliced(list)
present "slices copy #{(3000 * 3001) / 2} elements for a 3000-item list; indices copy none"
```
Prints `true` and `slices copy 4501500 elements for a 3000-item list; indices copy none`.

**Recursion depth.** The call stack is memory, and it is finite: a few thousand frames are fine, a million are not. Convert deep recursion to a loop with an explicit stack, as `recursion` and `trees-bst` do for their iterative traversals.

```mamba
deep = (n) -> if n is 0 then 0 otherwise 1 + deep n - 1
present deep 5_000
attempt
  deep 1_000_000
onFail e
  present e.constructor.name
```
Prints `5000` and then `RangeError`.

**The default `sort`.** `[10, 9, 1].sort()` compares as strings and gives `[1, 10, 9]`. Always pass a comparator for numbers; and remember that a comparator that allocates (building a key string on every call) is called n log n times.

**Sorting inside a loop.** Sorting once and sweeping is O(n log n); re-sorting after every insert is O(n² log n). A heap gives O(log n) inserts with the minimum always on top (`heaps`).

**Bitwise tricks stop at 32 bits.** `1 << 31` is negative and `n | 0` wraps above 2³¹; a bitmask as a visited set works for n ≤ 30. See [Numbers and precision](/docs/hard-parts/numbers-and-precision/).

**Timing a single run.** The first call of a function is slower than the tenth, a garbage collection can land inside your window, and a background process can double a number. Measure the growth across sizes and the best of several runs, never one timing.

**Optimising what does not matter.** A report that runs once a day in 38 ms needs no Map. The order is: correct, then clear, then measured, then fast where the measurement says so. The constant factors the compiler adds (an `in$` call, a `cache$` array) are invisible next to a wrong Big O and irrelevant next to a network request.

## In the course

- 9.2 Trial of Blades (Arrays, Objects, Big O, and Core Data Structures): a lookup that takes a millisecond at a thousand rows takes six seconds at a hundred thousand, measured on your own machine, and the three structures that make the growth a choice — /learn/9-2-trial-of-blades/
- 9.3 Trial of Wits (Algorithm Patterns and Whiteboard Practice): the slow version first, kept as the oracle; the pattern the input allows; the Big O said out loud — /learn/9-3-trial-of-wits/
- 9.4 Trial of Patience (Attacking a Problem You Have Not Seen): six problems, one method, from a restatement to a bench line — /learn/9-4-trial-of-patience/

## Go deeper

- The course corpus: `tdd/course/algorithms-*.spec.mamba` in the compiler repository, nineteen files, each with a `BIG-O` line in its header and a verified `it` per technique; and [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/), the map of those patterns
- The compiler's own numbers: `docs/perf.md` (where the time goes, the rules for the next round) and `docs/vs-typescript.md` in the compiler repository; the site's benchmark page at /benchmarks/vs-typescript/
- MDN: performance.now() — https://developer.mozilla.org/en-US/docs/Web/API/Performance/now; Array.prototype.sort() — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
- Smooth MambaScript, appendix A2, Binary Heap (O(log n) insert and remove, built step by step) — /book/a2-binary-heap/
- Reference: Loops, Comprehensions, Operators — /docs/reference/#loops, /docs/reference/#comprehensions, /docs/reference/#operators
- Related pages: /docs/hard-parts/reading-the-compiled-javascript/, /docs/hard-parts/numbers-and-precision/, /docs/basics/arrays-and-slicing/, /docs/basics/ranges/, /docs/hard-parts/testing-with-jest/
