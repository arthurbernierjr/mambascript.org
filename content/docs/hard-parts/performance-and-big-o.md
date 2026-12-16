---
title: Performance and Big O
section: docs
tier: hard-parts
description: Count the work in a MambaScript program, check its answers, time a realistic batch and read the generated JavaScript for hidden scans and copies.
sessions: [9.2, 9.3, 9.4]
go-deeper: ["MDN: performance.now() — https://developer.mozilla.org/en-US/docs/Web/API/Performance/now", "MDN: Array.prototype.sort() — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort", "Book: A2 Binary Heap"]
---
# Performance and Big O

“How long does a lookup take?” is an incomplete question. Are you finding one name among fifty, checking 25,000 requests against 25,000 names, or building an index that will serve requests all afternoon?

Give the input a size, specify the operation and say how often you repeat it. Then you can make two useful claims. **Big O** bounds how the work grows. A **measurement** records the elapsed time for a particular workload and environment. Keep both, along with the answer you expected the program to produce.

> **If you already know JavaScript**, the same `Array`, `Map` and `Set` run the examples below. Inspect the generated loops and allocations when estimating what a MambaScript expression costs. For example, a range used directly as a loop bound can become a counter, while the same range assigned to a variable creates an array.

**Running the examples.** Save one program at a time as `example.mamba` beside `package.json` in a CommonJS project with MambaScript 2.0.4 installed locally. Run `npx mamba --strict example.mamba` from that directory.

In an [ES module project](/docs/hard-parts/modules-in-depth/) with `"type": "module"`, start the scan, pair, sort and guild files with `grab _ from 'mambascript/stdlib.js'`. Node needs the filename extension. Keep the calls to `_` as written. The benchmark builds its input with `_.map` before the clock starts.

## Syntax

The middle column describes code you can inspect with `npx mamba --strict --cjs -c -p example.mamba`. The last column gives a useful first estimate for ordinary inputs.

| Form | Generated behavior | Budget |
|---|---|---|
| `performance.now()` | Read an elapsed-time clock in milliseconds | Subtract two readings outside your inner loop |
| `forEvery x in list` | Indexed loop with cached length | One array read per visit |
| `forEvery i in [0...n]` | Counting loop | O(n) iterations for nonnegative n, no input range array |
| `forEvery k, v of obj` | Enumerate keys and read values | Include inherited enumerable properties unless you filter them |
| `forEvery x from iterable` | Use the iterator protocol | Include the work of producing each value |
| `x in list` | Search via a helper or comparisons for a small literal | O(n) for a miss in an array of length n |
| `set.has x`, `map.get k` | Lookup by value or key | Expected O(1) for common hash tables and fixed-size keys |
| `list[a...b]`, `list[1..]` | Slice into a fresh array | O(k) time and space for k copied entries |
| `(f x forEvery x in list when c)` | Visit the list and collect matching results | Budget for the predicate, selected calls and output |
| `list.shift()` | Remove the front and change later indices | Allow O(n) on a dense array |
| `a ? b`, `a?.b`, `x?` | Test for null or undefined | Include any expression evaluated after the test |
| `"#{a} and #{b}"` | Convert and combine values | Include conversion and the eventual string length |
| `a ** b` | Exponentiation in MambaScript 2.0.4 output | Consider operand types and sizes, especially for BigInt |

## Examples

### Measure an entire batch of questions

The IDs here run from zero through `n - 1`. The requests are multiples of four starting at zero. Exactly a quarter match at these sizes. Each miss makes a scan read the whole list. The index version builds a new set for each batch and reuses it within that batch.

Predict the number of hits at 5,000. Then predict the change in work if **both** the list and the batch grow fivefold.

```mamba
scan = (ids :: Int[], wanted :: Int[]) :: Int ->
  hits = 0
  hits += 1 forEvery id in wanted when id in ids
  hits

indexed = (ids :: Int[], wanted :: Int[]) :: Int ->
  members = make Set ids
  hits = 0
  hits += 1 forEvery id in wanted when members.has id
  hits

medianTime = (work, expected :: Int) :: Number ->
  panic 'Warm-up failed' unless work() is expected
  samples = []
  forEvery trial in [1..3]
    start = performance.now()
    result = work()
    elapsed = performance.now() - start
    panic "Trial #{trial} failed" unless result is expected
    samples.push elapsed
  samples.sort (a, b) -> a - b
  samples[1]

forEvery n in [1000, 5000, 25000]
  ids = [0...n]
  wanted = _.map ids, (x) -> 4 * x
  plain = medianTime (-> scan ids, wanted), n / 4
  built = medianTime (-> indexed ids, wanted), n / 4
  present "n = #{n}  scan #{plain.toFixed(2)} ms  build + query #{built.toFixed(2)} ms"
```

There are 1,250 hits at 5,000. Each timed function runs once to warm up and three more times to measure. The median is the middle of the three sorted samples. We check the count before accepting a sample. The measured region includes the work and its counter, while input construction and printing stay outside.

One run gave the following middle times.

| IDs and requests | Scan with `in` | Build and query a set |
|---|---|---|
| 1,000 | 2.63 ms | 0.05 ms |
| 5,000 | 6.93 ms | 0.23 ms |
| 25,000 | 173.99 ms | 1.24 ms |

From the second row to the third, the scan took about 25 times as long, and building and querying the set took about five times as long. Look at the first step up in size too. The scan time grew less than threefold. Small measurements can vary considerably even with a warm-up. The argument for quadratic work comes from the three quarters of the requests that examine all `n` entries.

Now move `members = make Set ids` into the size loop, above the call to `medianTime`, and pass that set to an adjusted `indexed` function. You’re asking about repeated queries on an existing index. Record the build time separately if it matters to your application. Try a single request with its own expected count. Which version would you choose if the IDs changed after every request?

### Count pairs before timing them

In `[1, 2, 3, 4]` the only pair that sums to 7 is the last possible one, 3 and 4. Draw a row for each possible first number. The rows contain three, two, one and zero pairs. The number of comparisons is `4 × 3 / 2`. A second approach remembers earlier numbers and asks one membership question for each new number.

```mamba
steps = 0

pairSlow = (nums, target) ->
  forEvery a, i in nums
    forEvery j in [i + 1...nums.length] by 1
      b = nums[j]
      steps += 1
      return [a, b] if a + b is target
  nothing

pairFast = (nums, target) ->
  seen = make Map()
  forEvery n in nums
    steps += 1
    return [seen.get(target - n), n] if seen.has target - n
    seen.set n, n
  nothing

forEvery n in [10, 100, 1000]
  nums = [1..n]
  target = n + (n - 1)
  steps = 0
  expected = pairSlow nums, target
  slow = steps
  steps = 0
  actual = pairFast nums, target
  panic 'pair mismatch' unless _.isEqual actual, expected
  present "n = #{n}: #{slow} pairs, #{steps} membership checks"
```

| Numbers | Pairs checked | Membership checks |
|---|---|---|
| 10 | 45 | 10 |
| 100 | 4,950 | 100 |
| 1,000 | 499,500 | 1,000 |

The first counter records additions and comparisons of candidate pairs. The second counts calls to `has`. The map version also stores values and fetches a match. A pair check and a map lookup needn’t cost the same number of nanoseconds. The counts let you explain the growth independently of those costs.

The nested version examines `n(n - 1)/2` pairs on these inputs and keeps O(1) working space. With ordinary keys and a typical hash map, the second uses expected O(n) time and O(n) space. It checks for a partner **before** inserting the current element so one position cannot pair with itself.

These targets have a unique solution. If several pairs are valid, different search orders may find different ones. Decide whether the contract requires a particular pair. If any pair is acceptable, check the sum and that both values occur at distinct positions.

### Halve the candidate interval

This search uses an inclusive upper bound. We ask for the last value in a sorted range whose length is a power of two. Count how many midpoints the search reads.

```mamba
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
  result = indexOf [0...size], size - 1
  panic 'Wrong index' unless result is size - 1
  present "#{size} items: #{guesses} guesses"
```

The counts are 5, 11, 17 and 21. On these inputs, doubling the length adds one guess. Each step removes roughly half the remaining candidates, so the search on an existing sorted array takes O(log n) time and O(1) extra space. Creating `[0...size]` in the example takes O(n) time and space. The counter intentionally covers the search alone. Include preparation if the real program has to create or sort the input first.

### Compare two sorts on the same orders

A report needs 2,000 orders arranged by total, preserving the original order of ties. Here’s a bubble sort that does every pass. Each pass leaves its largest remaining item at the right end. Both versions sort a copy so the second receives the same input as the first.

```mamba
compares = 0
byTotal = (a, b) ->
  compares += 1
  a.total - b.total

bubble = (orders) ->
  list = orders[..]
  forEvery pass in [0...list.length]
    forEvery i in [0...list.length - 1 - pass]
      [list[i], list[i + 1]] = [list[i + 1], list[i]] if byTotal(list[i], list[i + 1]) > 0
  list

orders = ({id: i, total: (i * 7919) % 1000} forEvery i in [1..2000])
compares = 0
expected = bubble orders
present "bubble sort, 2000 orders: #{compares} comparisons"
compares = 0
actual = orders[..].sort byTotal
panic "Sort mismatch" unless _.isEqual expected, actual
present "built-in sort, 2000 orders: #{compares} comparisons"
present Math.round 2000 * Math.log2 2000
```

The bubble sort makes exactly 1,999,000 comparisons. On one run the built-in sort made 19,014. The last line prints 21,932, the rounded value of `2000 × log₂(2000)`. That number helps you picture the scale of n log n. The built-in count depends on the input order and the engine. The language specifies a stable [Array sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort), leaving the particular algorithm and complexity open.

For a general comparison sort, the worst-case number of comparisons must grow at least as quickly as n log n. A counting sort can exploit a small known range of integer keys because it has extra information about the input.

### Check a guild report end to end

The guild wants one row per guild in first-seen order, with a member count and a gold total. Suppose there are `n` members in `g` guilds. Before reading the faster version, find two places where the first version repeats a search.

```mamba
members = ({name: "hero#{i}", guild: "guild#{i % 500}", gold: i % 97} forEvery i in [1..20_000])

reportSlow = (members) ->
  guilds = []
  forEvery m in members
    guilds.push m.guild unless m.guild in guilds
  rows = []
  forEvery g in guilds
    own = (m forEvery m in members when m.guild is g)
    gold = _.reduce own, ((sum, m) -> sum + m.gold), 0
    rows.push {guild: g, members: own.length, gold}
  rows

reportFast = (members) ->
  totals = make Map()
  forEvery m in members
    row = totals.get(m.guild) ? {guild: m.guild, members: 0, gold: 0}
    row.members += 1
    row.gold += m.gold
    totals.set m.guild, row
  [totals.values()...]


time = (work) ->
  start = performance.now()
  rows = work()
  ms = performance.now() - start
  {rows, ms}

slow = time -> reportSlow members
fast = time -> reportFast members
panic 'Report mismatch' unless _.isEqual slow.rows, fast.rows
present fast.rows[0]
present "Matched #{fast.rows.length} guilds"
present "Repeated scans #{slow.ms.toFixed(2)} ms, one pass #{fast.ms.toFixed(2)} ms"
```

The first row is `{ guild: 'guild1', members: 40, gold: 1846 }`. The next line reports `Matched 500 guilds`. The guard compares **every** row from the timed calls. One sample took 38.76 ms for the scans and 0.99 ms for the map. Repeat the comparison before using it to make a decision.

First, `m.guild in guilds` may scan up to `g` names per member. Then the comprehension walks all `n` members for each guild. That’s O(ng) time overall, quadratic if the number of guilds grows in proportion to the member count. This fixture caps `g` at 500. Increasing the member count alone after that point keeps the number of full passes fixed.

The map stores one running record per guild. With ordinary short keys, expected time is O(n + g) including the final walk through the map, and space is O(g). Try 20 guilds and then 2,000. Rerun the same equality check each time. Which input dimension changed the cost of the old report?

## The shapes of growth

Big O is an asymptotic upper bound. A useful estimate names a close bound, what the variables count and which case you mean. For example, `3n + 40` is O(n) and `n² / 2 + n` is O(n²). The constants still influence the time for a real batch. The table describes how the **representative work** changes when the size doubles.

| Shape | Name | Change in representative work | Example |
|---|---|---|---|
| O(1) | Constant | Stays fixed | Read a heap’s root |
| O(log n) | Logarithmic | One more halving for log base two | Binary search |
| O(n) | Linear | Doubles | Walk every node of a list |
| O(n log n) | Linearithmic | A little more than doubles for large n | Merge sort |
| O(n²) | Quadratic | Quadruples | Compare every pair |
| O(V + E) | Linear in vertices and edges | Doubles if both double | Traverse an adjacency-list graph |
| O(2ⁿ) | Exponential | Squares the count of possibilities | Visit every subset |
| O(n!) | Factorial | Multiplies by the product from n + 1 to 2n | Visit every permutation of distinct values |

Writing each subset or permutation out adds the cost of its contents. If a problem asks you to return every result, include the space those results consume.

**Expected, worst-case and amortized costs answer different questions.** Randomized quicksort takes expected O(n log n) time and can take O(n²) with consistently poor pivots. Ordinary hash tables can give expected constant-time lookup with well-distributed bounded keys. Collisions can make a particular lookup much more expensive.

An amortized argument accounts for expensive calls across a sequence. A stack can pop many entries in one turn of an algorithm, but if every entry is pushed once and popped at most once, the total number of stack operations is at most twice the number of entries. A dynamic array with geometric growth similarly pays for occasional larger copies across many appends.

**Space** needs a unit too. Count the input, extra working storage and returned output separately. A two-pointer scan with a few counters needs O(1) extra space. A frequency map may hold one entry per distinct key. With constant-size frames, recursive reversal uses O(depth) stack space while iterative reversal can hold just three references.

## Reading a Big O off the code

1. **Name the inputs.** A list of `n` IDs and `m` queries are two sizes. Repeated scans can take O(nm). Only substitute `m = n` when that matches the workload.
2. **Count visits.** A full walk with constant work per visit is linear. Two nested loops visiting every pair are quadratic. In a sliding window both pointers only advance, so even an inner `while` can contribute just O(n) visits in total.
3. **Open the method calls.** `includes` and `indexOf` can scan to the end. `shift` and `splice` can reposition a suffix. A slice copies the selected portion. Account for the size of the strings, keys and values that `split`, `Object.keys` or serialization must process.
4. **Count repeated subproblems.** Naive Fibonacci revisits the same arguments exponentially often. A memo can limit it to a linear number of states. With dynamic programming, sum the work for each state. A grid of `n × m` constant-cost cells takes O(nm) time.
5. **Look for preparation.** Sorting once and sweeping once typically takes O(n log n). Repeating a full O(n log n) sort after each insertion can cost O(n² log n) in total. If you only need the next minimum, a heap can support insertion and removal in O(log n).

## Measuring without fooling yourself

- **Check the output.** Keep a simple solution as an oracle. Use hand-worked examples too. Two implementations can share a mistake.
- **Write down the workload.** Record the input sizes, data distribution, hit rate, runtime version and whether construction is included. Compare the same input for both algorithms. Copy mutable input when needed.
- **Measure several sizes.** Predict the change before running. Pick values small enough that you can repeat the slow version. Try a realistic case and a deliberately difficult one.
- **Collect several samples.** For steady-state work warm up first, rotate the order of the alternatives and compare medians and spread. If startup is what matters, measure fresh starts separately. A ratio from one machine remains a measurement of that machine.
- **Keep printing outside the timer.** Use [performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) for elapsed time. For tiny operations, time a large batch and check its result. A display of `0.00 ms` can simply mean the rounded interval was too short.
- **Test the claim you can reproduce.** A test can assert a returned result or how many comparisons a particular search made. A deadline in milliseconds can fail because the runner was busy. Use a controlled benchmark to evaluate a timing budget.

## What the compiler costs

There are two separate questions. How much time does the generated program spend running? How much time does the compiler spend producing it?

For the first, [read the generated JavaScript](/docs/hard-parts/reading-the-compiled-javascript/). `is` becomes `===`, `and` becomes `&&` and `nothing` becomes `null`. `make C x` constructs an instance. Inspect these other forms for work that can add up.

- `x in list` can call a search helper. For a short literal, the compiler can emit direct comparisons. For many membership queries on an unchanged collection, consider indexing once.
- `list[1..]` produces a slice. Passing indices avoids repeated copies in a search.
- A comprehension collects results in an array. A loop used as the last expression in a function may do the same. Return a counter explicitly as the final expression or finish with `return` if the function only mutates data.
- A bound `=>` method creates a per-instance wrapper. Use `->` for ordinary receiver calls and bind when a callback needs the receiver later.
- `forEvery x from iterable` works with a map, set or generator. `forEvery x in list` is indexed. The faster choice for a particular array and engine is a measurement question.
- Object spread such as `{item..., a: 2}` makes a shallow copy. Object rest such as `{a, rest...} = item` enumerates the remaining properties. Copying a growing record inside a loop can dominate the loop itself.

For the second question, a timer inside a program starts after the compiler has already processed it. In a checkout of the compiler, `npm run profile` separates parsing, checking, optimization and code generation. The compiler’s `docs/perf.md` explains the measurements. See [the TypeScript comparison](/docs/hard-parts/migrating-from-typescript/#speed) for the difference between a small service and a larger compilation workload.

### Before you believe a fast trade

How many pairs can a slow solver check? With four prices, there are three sales after the first purchase, two after the second and one after the third. Write down the count for eight prices before you run this.

```mamba
work = (days :: Int) ->
  pairs = days * (days - 1) / 2
  laterDays = Math.max 0, days - 1
  present days, pairs, laterDays

work days forEvery days in [4, 8, 1000, 4000]
```

Read each row as days, legal pairs and days after the first. The eight-day row says `8 28 7`. At 4,000 days the slow solver can visit 7,998,000 pairs. The one-pass solver visits 3,999 later prices. These counts predict a difference in growth. A clock also sees things like compilation and garbage collection. Generate the prices once, check both answers, then time the solvers separately on those same prices.

## Where it breaks

### A queue or a membership test hides a scan

Repeated `queue.shift()` can turn a wide traversal into quadratic work. Keep a moving head, as in the dependency queue in [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/). For a long-lived queue, reclaim consumed slots. For repeated `id in ids` queries, build the index once and decide how to keep it current when the data changes.

### A recursive slice copies every suffix

```mamba
sumFrom = (list, start) ->
  return 0 if start >= list.length
  list[start] + sumFrom list, start + 1
sumSliced = (list) ->
  return 0 if list.length is 0
  list[0] + sumSliced list[1..]
list = [1..300]
present sumFrom(list, 0) is sumSliced(list)
present "slices copy #{(300 * 299) / 2} elements for a 300-item list, indices copy none"
```

This prints `true`. Slicing copies 44,850 entries across all calls for 300 items. That’s `299 + 298 + … + 1`. Passing an index avoids those copies. Both versions still make a recursive call for each element.

### The stack fills up

```mamba
deep = (n) -> if n is 0 then 0 otherwise 1 + deep n - 1
present deep 50
attempt
  deep 1_000_000
onFail e
  present e.constructor.name
```

A typical Node run prints `50` and then `RangeError`. The depth at which calls exhaust the stack depends on the runtime and each frame. Use a loop or an explicit stack when the input can contain a very long chain.

### The comparator and the input disagree

`[10, 9, 1].sort()` gives `[1, 10, 9]` using string order. Pass `(a, b) -> a - b` for ascending numbers. If comparing two records requires an expensive conversion, consider computing the comparison key once per record. Include the memory cost of storing those keys.

### A short expression changes the answer

Numeric bitwise operations use 32-bit representations. `1 << 31` is negative, and converting a large index with a bitwise operation can wrap it. Use `Math.floor` to round an ordinary positive midpoint. See [Numbers and precision](/docs/hard-parts/numbers-and-precision/).

### A faster report solves the wrong problem

A report that occupies 40 ms once a day may already meet its budget. If a request takes several seconds, measure the database, network and computation separately before changing a loop. Record the current size and the threshold that would make a change worth revisiting.

## In the course

- [9.2 Trial of Blades](/learn/9-2-trial-of-blades/) compares lookup batches and two FIFO implementations at 1,000, 5,000 and 25,000 entries.
- [9.3 Trial of Wits](/learn/9-3-trial-of-wits/) compares a sliding window with a simpler reference implementation.
- [9.4 Trial of Patience](/learn/9-4-trial-of-patience/) takes six problems from a worked example to a tested timing claim.

## Go deeper

- [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/) maps nineteen patterns to their assumptions and costs. The compiler’s `tdd/course/algorithms-*.spec.mamba` files supply additional tests.
- [Compiler benchmarks](/benchmarks/vs-typescript/) and [reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/)
- [Binary Heap](/book/a2-binary-heap/) in *Smooth MambaScript*
- [Loops](/docs/reference/#loops), [comprehensions](/docs/reference/#comprehensions) and [operators](/docs/reference/#operators)
- [Arrays and slicing](/docs/basics/arrays-and-slicing/), [ranges](/docs/basics/ranges/) and [testing with Jest](/docs/hard-parts/testing-with-jest/)
