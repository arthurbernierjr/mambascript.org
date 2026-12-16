---
title: Data structures and algorithms
section: docs
tier: hard-parts
description: Choose a structure for the operation you repeat. Trace a search, window, heap and dependency queue, then check the assumptions behind nineteen common algorithm patterns.
sessions: [9.2, 9.3, 9.4, 9.5]
go-deeper: ["MDN: Indexed collections — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections", "MDN: Keyed collections — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections", "Book: A2 Binary Heap"]
---
# Data structures and algorithms

Who prints next? How many pages has Sera sent? Which job has the highest priority? All three questions concern the same jobs. Each rewards a different way of storing them.

A **data structure** organizes values for a set of operations. An **algorithm** describes the steps that answer a question. Start by writing down the operation you expect to repeat, then identify what should stay true after every step. That rule is your **invariant**. A good test tries to break it at the boundary, when a queue empties, a window shrinks or a search runs out of candidates.

| Repeated question | Structure and rule | Cost to budget |
|---|---|---|
| What’s at position 7? | Dense array, read `items[7]` | O(1) |
| Have I seen this ID? | `Set` of distinct IDs already seen | Expected O(1) lookup |
| How many pages per person? | `Map` from name to running total | Expected O(1) update |
| Which edit do I undo? | Stack, newest edit at the end of the array | Amortized O(1) push and pop |
| Who prints next? | FIFO queue, live items begin at `head` | Amortized O(1) enqueue and dequeue with occasional compaction |
| Where does the next node go? | Singly linked list, `tail` points to the last node | O(1) append with a tail, O(n) search by value |
| Which job has highest priority? | Heap, highest priority at the root | O(1) peek, O(log n) removal |

These estimates assume ordinary arrays and bounded key and comparison costs. A hash table can suffer collisions. An array may occasionally grow or copy. [Performance and Big O](/docs/hard-parts/performance-and-big-o/) explains how to qualify the estimates and time a representative batch.

> **If you already know JavaScript**, you can use its `Array`, `Map` and `Set` directly. Use `blueprint` to package the rules of a queue, heap, trie or linked list. Pay particular attention to loops. The same loop that visits values as a statement can collect results when used as an expression.

**Running the examples.** The queue test uses `_.isEqual` to compare the two sequences. Use a CommonJS project with MambaScript 2.0.4. In an [ES module project](/docs/hard-parts/modules-in-depth/), start each file that uses `_` with `grab _ from 'mambascript/stdlib.js'` so Node can resolve the filename. Save one example at a time as `example.mamba` in that project. Run `npx mamba --strict example.mamba` before replacing it with the next example.

## Syntax

| Form | What to check |
|---|---|
| `forEvery i in [0...n]` | Visits indices 0 through n − 1 for nonnegative n |
| `forEvery i in [n - 1..0] by -1` | Walks backward, with zero iterations at n = 0 |
| `forEvery x, i in list` | Reads a value and its index |
| `forEvery [k, v] from map` | Iterates over entries in insertion order |
| `map.get(k) ? 0` | Starts a count at zero for a missing or null value |
| `list[lo...hi]`, `list[-k..]` | Copy a half-open interval or the last k items for positive k |
| `[a, b] = [b, a]` | Swap using the original values |
| `constructor: (@value, @next = nothing) ->` | Initialize a node with an optional link |
| `Math.floor (i - 1) / 2` | Find the parent of a non-root heap node |
| `2 * i + 1`, `2 * i + 2` | Find child candidates, then check their bounds |
| `Math.floor (lo + hi) / 2` | Midpoint for ordinary array indices |
| `n & (n - 1)`, `n & -n`, `1 << i` | Clear the lowest set bit, isolate it, or make a flag on 32-bit values |

## Examples

### Two pointers on sorted values

Can two **different positions** sum to 10? In a sorted array, if even the largest partner makes a sum too small, every smaller partner will fail too. You can discard the smallest candidate. If the sum is too large, discard the largest candidate for the same reason.

```mamba
pairWithSum = (sorted :: Int[], target :: Int) ->
  lo = 0
  hi = sorted.length - 1
  while lo < hi
    sum = sorted[lo] + sorted[hi]
    return [sorted[lo], sorted[hi]] if sum is target
    if sum < target then lo += 1 otherwise hi -= 1
  nothing

present pairWithSum [1, 3, 4, 6, 8, 11], 10
present pairWithSum [1, 3, 4, 6, 8, 11], 100
```

This prints `[ 4, 6 ]` and `null`. The function returns **values**. If a caller needs **indices**, return `[lo, hi]` instead. Sorting an unsorted input would cost extra and change the original positions, so decide which answer you owe the caller first.

The walk uses O(n) time and O(1) extra space. Try `[5]` and `[5, 5]` with target 10. Only the second input contains two positions. The strict `lo < hi` is doing real work.

### A window that never backs up

The longest stretch of distinct characters in `abba` has length two. After the second `b`, the window starts at index 2. When the final `a` appears, its earlier occurrence at index 0 is already outside the window. Moving left back to index 1 would invite a duplicate `b` inside.

```mamba
longestUnique = (text :: String) :: Int ->
  lastSeen = make Map()
  best = 0
  left = 0
  forEvery ch, right in Array.from text
    left = Math.max left, lastSeen.get(ch) + 1 if lastSeen.has ch
    lastSeen.set ch, right
    best = Math.max best, right - left + 1
  best

present longestUnique 'abcabcbb'
present longestUnique 'bbbbb'
present longestUnique 'pwwkew'
present longestUnique 'abba'
present longestUnique ''
```

The answers are `3, 1, 3, 2, 0`. `Math.max` keeps the left edge from going backward. `Array.from text` gives us Unicode code points, so a single supplementary character occupies one position. A user-perceived character can still contain multiple code points. With n code points, the array and map together take O(n) space and the walk takes expected O(n) time.

A fixed-size running sum can add the incoming value and subtract the outgoing one even when values are negative. A **variable-size** window needs a reason to discard candidates. In [Trial of Wits](/learn/9-3-trial-of-wits/), removing a nonnegative number cannot increase the sum. Try `[1, -1, 5]` with target 5. A loop that stops shrinking as soon as it drops below 5 misses `[5]`. For an exact sum with mixed signs, consider a map of prefix sums.

### Binary search for the first change

Imagine a list of builds where every version from the first broken one onward fails. We want the first failing **index**. The interval `[lo, hi)` contains the candidates still to check. Every earlier version passed. Every version from `hi` onward failed. At the start both outside regions are empty.

```mamba
firstBad = (versions, isBad) :: Int ->
  lo = 0
  hi = versions.length
  while lo < hi
    mid = Math.floor (lo + hi) / 2
    if isBad versions[mid] then hi = mid otherwise lo = mid + 1
  lo

checks = 0
isBad = (v :: Int) :: Boolean ->
  checks += 1
  v >= 1377
versions = [1...2000]
present versions[firstBad versions, isBad]
present checks
present firstBad [1, 2, 3], isBad
```

The first two lines are `1377` and `11`. The range `[1...2000]` contains 1,999 versions. A failed midpoint can be the first failure, so keep it as the upper boundary. A passing midpoint rules itself out. At convergence `lo` is the first failing index, or the length if all passed. The last line prints `3`, the length of the all-good input. Check that sentinel before indexing. The same rule gives 0 for an empty input.

This takes O(log n) predicate evaluations and O(1) working space. If each check walks a file, include that cost. If a later build can pass again, the predicate no longer changes just once.

### Keep the k largest scores

You have room to remember two scores and want the second largest. Keep the two largest seen so far, with the **smaller** of the pair easiest to remove. On `3, 2, 1, 5` the retained pairs go from `[2, 3]` to `[2, 3]` to `[3, 5]`. A min-heap puts that expendable score at the root.

```mamba
blueprint MinHeap
  constructor: (@compare = (a, b) -> a - b) -> @items = []
  size: -> @items.length
  peek: -> @items[0]
  push: (value) ->
    @items.push value
    @siftUp @items.length - 1
    @
  pop: ->
    top = @items[0]
    last = @items.pop()
    if @items.length
      @items[0] = last
      @siftDown 0
    top
  siftUp: (i) ->
    while i > 0
      parent = Math.floor (i - 1) / 2
      bail if @compare(@items[parent], @items[i]) <= 0
      [@items[parent], @items[i]] = [@items[i], @items[parent]]
      i = parent
    return
  siftDown: (i) ->
    n = @items.length
    loop
      smallest = i
      forEvery child in [2 * i + 1, 2 * i + 2]
        smallest = child if child < n and @compare(@items[child], @items[smallest]) < 0
      bail if smallest is i
      [@items[smallest], @items[i]] = [@items[i], @items[smallest]]
      i = smallest
    return

kthLargest = (nums :: Int[], k :: Int) :: Int ->
  panic 'Check k' if not Number.isInteger(k) or k < 1 or k > nums.length
  heap = make MinHeap()
  forEvery n in nums
    heap.push n
    heap.pop() if heap.size() > k
  heap.peek()

present kthLargest [3, 2, 1, 5, 6, 4], 2
scores = make MinHeap (a, b) -> b.score - a.score
scores.push {name: 'Sera', score: 90}
scores.push {name: 'Bran', score: 72}
scores.push {name: 'Kestrel', score: 95}
present scores.pop().name, scores.pop().name
```

This prints `5` and `Kestrel Sera`. A heap orders each parent relative to its children. Siblings can appear in either order. `push` moves a new value upward until it fits. `pop` moves the final element to the root, then swaps it down with the better child as needed. Empty `peek` and `pop` return `missing`. The comparator on `score` reverses priority for the second example.

Budget O(log n) per push or pop with amortized array growth and O(1) for peek. The selection function holds at most `k + 1` entries during an insertion. It needs O(k) space and O(n log(k + 1)) time, including the case `k = 1`. Equal scores occupy separate places. Try `[5, 5, 4]` with `k = 2`, then try `k = 0`. The first answer is 5 and the second request fails the guard.

### Queue the quests whose prerequisites are done

A rescue requires crossing the swamp and learning a song. Which quest can you offer first? For each quest count its outstanding prerequisites, called its **indegree**. Also keep a reverse list of the quests that depend on it. Queue every quest with zero outstanding requirements. Finishing one quest can unlock several more.

```mamba
quests =
  'gather herbs': []
  'brew potion': ['gather herbs']
  'cross swamp': ['brew potion']
  'rescue bard': ['cross swamp', 'learn song']
  'learn song': []

topoOrder = (graph) ->
  names = Object.keys graph
  indegree = make Map()
  dependents = make Map()
  forEvery name in names
    needs = graph[name]
    indegree.set name, needs.length
    forEvery need in needs
      panic "Unknown quest #{need}" unless Object.hasOwn graph, need
      dependents.set need, [] unless dependents.has need
      dependents.get(need).push name
  queue = (name forEvery name in names when indegree.get(name) is 0)
  head = 0
  order = []
  while head < queue.length
    current = queue[head]
    head += 1
    order.push current
    forEvery next in dependents.get(current) ? []
      indegree.set next, indegree.get(next) - 1
      queue.push next if indegree.get(next) is 0
  panic 'The quest graph has a cycle' if order.length isnt names.length
  order

present topoOrder quests
quests['gather herbs'] = ['rescue bard']
attempt
  topoOrder quests
onFail e
  present e.message
```

One valid order here is `gather herbs`, `learn song`, `brew potion`, `cross swamp`, `rescue bard`. After the first step, brewing is available. Learning the song was already waiting, so it goes first. Other valid topological orders exist. A good test checks every prerequisite comes earlier than the task that needs it.

The final assignment makes gathering herbs depend on the rescue. The program prints `The quest graph has a cycle`. Remove that assignment and replace a prerequisite with an unknown name. The earlier guard tells you which quest is missing. Without it, a missing dependency would look just like a cycle.

For a plain record of named quests and arrays of prerequisite names, Kahn’s algorithm visits each vertex and edge a bounded number of times. Budget expected O(V + E) time and O(V + E) space. The queue uses a head index. It needs no compaction because each quest enters only once and the array goes away when the function returns.

## The patterns, and the words that give them away

Use the words in the question as clues. Then check the condition in the middle column. An example can suggest a pattern without satisfying its assumptions.

### Sequences and lookups

| Pattern and clue | Rule to check | Typical cost |
|---|---|---|
| **Arrays** · range totals, rotation, partition | Prefix sums reuse earlier totals. Kadane’s algorithm keeps the best sum ending here. Triple reversal rotates in place. A Dutch flag partition maintains three regions. | O(n) preprocessing and space for prefix sums, O(1) per range. The other three can use O(n) time and O(1) space. |
| **Two pointers** · pair sum, cycle, duplicate | Sorted values justify eliminating an endpoint. Fast and slow pointers can meet on a cycle. A write pointer can compact retained elements. | O(n) per pass. Three-sum commonly fixes one value and repeats the pass for O(n²). |
| **Sliding window** · contiguous, at most k | Each boundary moves one way. Keep frequencies for anagrams or a monotonic deque for window maxima. | O(n) total when each index enters and exits once with constant work per change, expected with hashing. |
| **Hash maps** · counts, complements, grouping | A key captures exactly what a later step needs. Store a frequency, a complement, an anagram signature or a prefix sum. | Expected O(1) per ordinary key lookup, O(n) space for n distinct keys. Include the cost of building compound keys. |
| **Stacks and queues** · nesting, next greater, level order | A stack resolves the newest unmatched bracket or operand. A monotonic stack holds unresolved indices. A FIFO queue serves older work first. | O(n) total for n pushes and at most n pops. Front removal needs a suitable representation. |
| **Linked lists** · reverse, middle, nth from end | Preserve the next link before redirecting the current one. A dummy head simplifies deletion. A fixed gap between two walkers finds an offset from the end. | O(n) time and O(1) extra space for an iterative reversal or two-walker pass. |

When an array problem promises values in `1..n`, look at whether each value has a natural index for cyclic placement. Some duplicate problems can treat values as links and use Floyd’s cycle detection. If a majority is guaranteed, Boyer–Moore voting can cancel unequal pairs. Without that guarantee, verify the candidate in a second pass.

### Ordering and selection

| Pattern and clue | Rule to check | Typical cost |
|---|---|---|
| **Binary search** · first, last, minimum feasible | Check that truth changes at most once. Use lower and upper bounds for duplicates. A rotated array needs a separate argument about which side is sorted. | O(log n) checks. Searching a range of R possible capacities with an O(n) feasibility test costs O(n log R) for R ≥ 2. |
| **Sorting** · stable order, nearly sorted, small keys | Merge sort preserves ties when the left run wins an equal comparison. Insertion sort exploits near-order. Counting and bucket methods need constraints on keys or distribution. | Merge and heap sort take O(n log n) worst case. Randomized quicksort averages O(n log n), worst O(n²). Quickselect averages O(n) for a single rank. |
| **Heaps** · top k, next available, running median | Keep the next priority at the root. Merge k sorted streams by keeping one candidate per stream. Two heaps can split the lower and upper halves. | Bottom-up heap construction takes O(n). Repeated ordinary insertion can take O(n log n). |
| **Intervals** · meetings, overlaps, rooms | Sort by start to merge, by end to choose the maximum number of nonoverlapping meetings. Track room end times with a heap. | O(n log n) for a typical sort followed by an O(n) merge pass, or O(n log n) for the room heap work. |

For closed intervals, `a.start <= b.end and b.start <= a.end` includes a shared endpoint. For nonempty half-open intervals use strict inequalities. Ask whether one booking may begin the instant another ends before writing the test.

### Text, grids and choices

| Pattern and clue | Rule to check | Typical cost |
|---|---|---|
| **Strings** · anagram, palindrome, repeated text | A 26-slot frequency array assumes lowercase English letters. Expand around centers for palindromes. KMP reuses a pattern’s matching prefixes. | O(n) for a frequency pass, O(n²) worst case for expansion, O(n + m) for KMP on text and pattern. |
| **Matrices** · islands, rotate, minutes until all | Bound each neighbor. Mark cells visited when queued. Start a multi-source search with all sources. Transpose and reverse rows for a clockwise quarter-turn of a square matrix. | O(rows × columns) for a full traversal. Staircase search on sorted rows and columns can take O(rows + columns). |
| **Recursion** · nested values, smaller instance | Give the base case and show progress toward it. Exponentiation by squaring halves an exponent. A tree walk may need an explicit stack. | Sum the work over all calls. Live call frames cost O(depth) for constant-size frames. |
| **Backtracking** · all arrangements, valid placements | Choose, explore and undo. Try subsets, permutations, balanced parentheses, word search, N-Queens or Sudoku. | Materializing all subsets costs O(n × 2ⁿ) and all permutations O(n × n!) for n distinct elements. |
| **Dynamic programming** · ways, minimum cost, longest subsequence | Reuse overlapping states with a memo or table. Choose base cases and an order that supplies every dependency. | Sum the work across states. A table of n × m constant-cost states takes O(nm) time. |

In coin change, iterating coins on the outside can count combinations without counting every ordering. In a one-dimensional 0/1 knapsack table, descending capacity prevents one item from being used twice. Try drawing a two-row table before reducing it to a single row. Other useful exercises include climbing stairs, edit distance, grid paths, partitioning into equal sums and word break.

### Connections and representation

| Pattern and clue | Rule to check | Typical cost |
|---|---|---|
| **Graphs** · dependencies, paths, connected groups | Use adjacency lists, breadth-first search for shortest unweighted paths and depth-first search for components. Check directed cycles with visiting states. Dijkstra requires nonnegative edge weights. | O(V + E) for a full adjacency-list traversal. A binary heap with updates gives O((V + E) log V) for Dijkstra. |
| **Trees and binary search trees** · ancestor, height, sorted traversal | Choose preorder, inorder, postorder or level order. Carry ancestor bounds when validating a search tree. Checking only immediate children can miss a misplaced grandchild. | O(n) for a traversal and O(h) for search by key at height h, logarithmic when balanced and possibly linear otherwise. |
| **Tries** · prefix, autocomplete, spelling | A character path marks a prefix. A terminal flag marks a complete word. Delete by pruning only unused branches. | O(L) for a word of length L with constant-time child access. Returning completions adds output work. |
| **Bit manipulation** · flags, parity, small subsets | Test, set or clear bits. XOR cancels pairs. Repeatedly clearing the lowest set bit counts the set bits. | O(1) per fixed-width operation. Visiting every subset is still exponential. |

For undirected connections, union-find with path compression and union by rank or size is useful for Kruskal’s algorithm. Two-coloring tests whether a graph is bipartite. A word ladder can generate neighbors as needed. A cache that promotes recently used entries can combine a map with a doubly linked list.

### Can you reuse yesterday’s sale?

Write the prices 9, 0, 4 on three cards. Keep them in order. A cheap purchase is only useful if you can point to a **later** sale. Before you read a card, keep the lowest price to its left and the best profit you could already have taken.

```mamba
bestSale = (prices :: Int[]) :: Int ->
  return 0 if prices.length < 2
  low = prices[0]
  best = 0
  forEvery price, day in prices when day > 0
    best = Math.max best, price - low
    low = Math.min low, price
  best

present bestSale [9, 0, 4]
present bestSale [9, 4, 0]
```

You should see `4` and `0`. The second list contains the same numbers. You can decline to trade, so a falling price never forces a negative answer. Sort either input and you lose the very fact that distinguishes them. In [Trial of Patience](/learn/9-4-trial-of-patience/), test this shortcut against every legal pair on small inputs.

## Where it breaks

### A hidden scan or copy

`shift` can change every remaining index. Compare these two drains. The count models changed positions, independent of engine optimizations.

```mamba
drain = (jobs :: Int[]) ->
  queue = jobs[..]
  moved = 0
  shifted = []
  while queue.length
    shifted.push queue.shift()
    moved += queue.length

  indexed = []
  head = 0
  while head < jobs.length
    indexed.push jobs[head]
    head += 1

  panic 'Order changed' unless _.isEqual shifted, indexed
  present "#{moved} index changes, #{head} head advances"

drain [1..4]
drain [1..10]
```

Four jobs give six index changes and four head advances. Ten give 45 and ten. For a long-lived queue, reclaim consumed slots periodically as in [Trial of Blades](/learn/9-2-trial-of-blades/). A slice such as `list[1..]` also copies. Doing that every turn reintroduces the growing bill.

`x in list` scans until a match or the end. A small literal can compile to a chain of comparisons. With repeated membership questions, build the set once.

```mamba
list = [0...50]
wanted = [49, 25, -1]
present (x in list forEvery x in wanted)
set = make Set list
present (set.has x forEvery x in wanted)
```

Both lines print `[ true, true, false ]`. Building the set takes expected O(n) time. Each later query costs expected O(1) with these keys. For just three requests against fifty values, measure before assuming a win.

### A default you didn’t intend

- `[10, 9, 1].sort()` compares strings and produces `[1, 10, 9]`. For ascending numbers pass `(a, b) -> a - b`. Sort a copy if you need the original order.
- `forEvery i in [1...n]` counts down when `n = 0` and visits 1. Specify `by 1` when you mean increasing indices only.
- Numeric bitwise operations use 32-bit representations. `1 << 31` is negative. The test `(n & (n - 1)) is 0` also accepts zero, so check for a positive integer in range first. See [Numbers and precision](/docs/hard-parts/numbers-and-precision/).

### State that outlives a step

- Recursing down a long chain can exhaust the call stack. The limit depends on the runtime and frame size. Switch to a loop with an explicit stack for unbounded depth.
- For callbacks that run later, capture the current value with `do (n) ->` when the loop variable would otherwise be shared. See [Scope and closures](/docs/hard-parts/scope-and-closures/).
- A function ending in a loop can return a collected array. The heap’s sifting methods end in `return` because they only rearrange entries. See [Everything is an expression](/docs/hard-parts/everything-is-an-expression/).

## In the course

- [9.2 Trial of Blades](/learn/9-2-trial-of-blades/) builds a stack, queue and linked list. Compare shifting with a moving head at three sizes.
- [9.3 Trial of Wits](/learn/9-3-trial-of-wits/) tests a sliding window against a simple reference solution.
- [9.4 Trial of Patience](/learn/9-4-trial-of-patience/) applies the same habit to six new problems.

## Go deeper

- [MDN on indexed collections](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections) and [keyed collections](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections)
- [Binary Heap](/book/a2-binary-heap/) in *Smooth MambaScript* builds the structure step by step with tests.
- [Loops](/docs/reference/#loops), [comprehensions](/docs/reference/#comprehensions) and [values](/docs/reference/#values)
- [Arrays and slicing](/docs/basics/arrays-and-slicing/), [ranges](/docs/basics/ranges/) and [forEvery](/docs/basics/forevery/)
- [Iterators and generators](/docs/hard-parts/iterators-and-generators/) and [design patterns](/docs/hard-parts/design-patterns/)
- In a checkout of the compiler, the nineteen `tdd/course/algorithms-*.spec.mamba` files provide more examples. Start with `algorithms-stacks-queues.spec.mamba` or `algorithms-binary-search.spec.mamba` and predict the result of a test before reading its assertion.
