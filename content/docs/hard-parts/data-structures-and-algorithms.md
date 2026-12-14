---
title: Data structures and algorithms
section: docs
tier: hard-parts
description: The structures you build yourself in MambaScript, the algorithm patterns the course corpus proves, how to recognise which one a problem wants, and the traps the language sets on the way.
sessions: [9.2, 9.3, 9.4]
go-deeper: ["MDN: Indexed collections — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections", "MDN: Keyed collections — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections", "Book: A2 Binary Heap"]
---
# Data structures and algorithms

A data structure is a way of arranging values so that the questions you ask most are cheap to answer: an array answers "what is at position 7" instantly and "is 42 in here" slowly; a Set answers the second instantly. An algorithm is a recipe for a question, and most recipes you will ever need are instances of about twenty *patterns*: two pointers, a sliding window, binary search, a hash map, a stack, a queue, a heap, recursion with a base case, breadth-first and depth-first search, dynamic programming. The course corpus, nineteen spec files under `tdd/course/algorithms-*`, proves every one of them in MambaScript; this page is the map: what each pattern is for, the words in a problem that give it away, the complexity you should be able to say, and the structures you have to build yourself because the platform does not ship them.

> **If you already know JavaScript:** everything here is the same algorithms on the same `Array`, `Map` and `Set`, with `blueprint` for the structures JavaScript lacks (heap, trie, linked list, deque). Language-level details that matter: `Array::shift` is O(n), so a queue needs a head index; bitwise operators are 32-bit; `x in list` is linear array membership; ranges `[0...n]` and `by -1` replace counting loops; `forEvery x from` walks a Map or Set.

## Syntax

| Form | Use |
|---|---|
| `[0...n]`, `[n - 1..0] by -1` | counting up and down |
| `forEvery x, i in list` | value with index |
| `forEvery [k, v] from map` | walk a Map's entries |
| `map.get(k) ? 0` | a frequency map's default |
| `list[lo...hi]`, `list[-k..]` | slices (copies) |
| `[a, b] = [b, a]` | swap |
| `blueprint Node` with `constructor: (@value, @next = nothing) ->` | a node |
| `(i - 1) >> 1`, `2 * i + 1`, `2 * i + 2` | heap parent and children |
| `Math.floor (lo + hi) / 2` | a midpoint |
| `n & (n - 1)`, `n & -n`, `1 << i` | power-of-two test, lowest set bit, a bit flag |

## Examples

```mamba
# Two pointers: a sorted array and a target sum, O(n) instead of O(n^2)
pairWithSum = (sorted, target) ->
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
Prints `[ 4, 6 ]` and `null`. The two indices move toward each other and each step rules out a whole row or column of pairs; the words "sorted" and "pair that sums to" are the tell.

```mamba
# Sliding window: the longest stretch with no repeated character, each index enters and leaves once
longestUnique = (text) ->
  lastSeen = make Map
  best = 0
  left = 0
  forEvery ch, right in text.split ''
    left = Math.max left, lastSeen.get(ch) + 1 if lastSeen.has ch
    lastSeen.set ch, right
    best = Math.max best, right - left + 1
  best

present longestUnique 'abcabcbb'
present longestUnique 'bbbbb'
present longestUnique 'pwwkew'
```
Prints `3`, `1` and `3`. "Contiguous substring" plus "longest" or "at most k" is the tell; the window's left edge only ever moves right.

```mamba
# Binary search on a monotonic predicate: the first version that is bad, O(log n) checks
firstBad = (versions, isBad) ->
  lo = 0
  hi = versions.length
  while lo < hi
    mid = Math.floor (lo + hi) / 2
    if isBad versions[mid] then hi = mid otherwise lo = mid + 1
  lo

checks = 0
isBad = (v) -> checks += 1; v >= 1377
versions = [1...2000]
present versions[firstBad versions, isBad]
present checks
```
Prints `1377` and `11`. Eleven checks for 1,999 versions; the shape is "find the first index where a yes/no question flips", and the same loop answers "minimum speed that finishes in time" when the predicate is a feasibility test.

```mamba
# A heap, because the platform has none: O(log n) push and pop, O(1) peek, and the k-largest idiom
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
      parent = (i - 1) >> 1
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

kthLargest = (nums, k) ->
  heap = make MinHeap
  forEvery n in nums
    heap.push n
    heap.pop() if heap.size() > k
  heap.peek()

present kthLargest [3, 2, 1, 5, 6, 4], 2
scores = make MinHeap (a, b) -> b.score - a.score
scores.push({name: 'Sera', score: 90}).push({name: 'Bran', score: 72}).push {name: 'Kestrel', score: 95}
present scores.pop().name, scores.pop().name
```
Prints `5` and `Kestrel Sera`. A min-heap of size k keeps the k largest seen so far; passing `(a, b) -> b - a` (here on a field) turns it into a max-heap. The array layout, parent at `(i - 1) >> 1`, children at `2i + 1` and `2i + 2`, is the whole data structure.

```mamba
# A realistic one: a guild's quest dependencies, as a graph; breadth-first for the order, a cycle check for safety
quests = {
  'gather herbs': []
  'brew potion': ['gather herbs']
  'cross swamp': ['brew potion']
  'rescue bard': ['cross swamp', 'learn song']
  'learn song': []
}

topoOrder = (graph) ->
  indegree = make Map
  dependents = make Map
  forEvery name, needs of graph
    indegree.set name, needs.length
    forEvery need in needs
      dependents.set need, [] unless dependents.has need
      dependents.get(need).push name
  queue = []
  forEvery name, needs of graph when needs.length is 0
    queue.push name
  head = 0
  order = []
  while head < queue.length
    current = queue[head]
    head += 1
    order.push current
    forEvery next in dependents.get(current) ? []
      indegree.set next, indegree.get(next) - 1
      queue.push next if indegree.get(next) is 0
  panic 'the quest graph has a cycle' if order.length isnt Object.keys(graph).length
  order

present topoOrder quests
quests['gather herbs'] = ['rescue bard']
attempt
  topoOrder quests
onFail e
  present e.message
```
Prints `[ 'gather herbs', 'learn song', 'brew potion', 'cross swamp', 'rescue bard' ]` and then `the quest graph has a cycle`. "Prerequisites" and "dependencies" are the tell for a topological sort; the queue uses a head index instead of `shift`, so the whole thing is O(V + E).

## The patterns, and the words that give them away

Each entry names the corpus file that proves it (`tdd/course/algorithms-<name>.spec.mamba`), the tell, and the complexity to say out loud.

**Arrays** (`arrays`). Single-pass and in-place techniques: prefix sums for range queries, Kadane for the best subarray, triple reverse to rotate, the Dutch flag to partition into three zones, cyclic sort when the values are 1..n, Boyer-Moore voting for a majority, Floyd's cycle trick to find a duplicate without extra space. *Tell:* "subarray", "in place", "O(1) extra space", "numbers 1..n". *Say:* O(n) time, O(1) or O(n) space.

**Two pointers** (`two-pointers`). Converging pointers on sorted input, fast/slow for cycles and middles, read/write pointers for in-place compaction, Lomuto partition. *Tell:* "sorted", "pair with sum", "remove duplicates in place", "container with most water". *Say:* O(n) per pass; three-sum is O(n²); sorting first costs O(n log n).

**Sliding window** (`sliding-window`). A contiguous `[left, right]` range with running state: fixed size for "window of k", variable size for "longest/shortest with at most k", a frequency map for anagrams, a monotonic deque for window maxima. *Tell:* "contiguous substring", "at most k distinct", "minimum window". *Say:* O(n), because each index enters and leaves once. Needs non-negative or monotone state; negatives in "subarray sum equals k" want a prefix-sum map instead.

**Hash maps** (`hash-maps`). Trade O(n) space for O(1) lookups: frequency counting (`map.set k, (map.get(k) ? 0) + 1`), complement lookup for two-sum, a count signature as a key for anagram groups, a prefix-sum map for "subarray sum equals k", insertion order for an LRU cache. *Tell:* "count", "seen before", "group by", "O(n) required". *Say:* O(1) average per operation, O(n) worst case.

**Stacks and queues** (`stacks-queues`). A stack for nesting and "most recent unresolved" (balanced brackets, reverse Polish, a monotonic stack for next-greater and histogram problems); a queue for order and breadth-first search. *Tell:* "balanced", "nested", "next greater", "level by level". *Say:* O(1) push and pop; a monotonic stack is O(n) total. A JavaScript array's `shift` is O(n), so a real queue keeps a head index or uses a linked list.

**Linked lists** (`linked-lists`). Pointer surgery with `prev`/`cur`/`next`, a dummy head, fast and slow pointers, a two-pointer gap for "nth from the end", reversal in place, k-group reversal, the doubly linked list under an LRU cache. *Tell:* "ListNode", "in place", "cycle", "middle". *Say:* O(n) time, O(1) space for almost everything.

**Binary search** (`binary-search`). Halve a monotonic search space: the classic template, lower and upper bound, rotated arrays, a peak, and "binary search on the answer" when a feasibility predicate is monotone (minimum capacity, minimum speed, split into k parts). *Tell:* "sorted", "O(log n)", "minimum X such that". *Say:* O(log n); on the answer, O(n log range).

**Sorting** (`sorting`). Merge sort (stable, O(n log n), O(n) space), quick sort and quickselect (O(n) average for the kth element), counting and bucket sort (linear on constrained keys), insertion sort for nearly sorted input, heap sort. *Tell:* "kth smallest", "small integer range", "nearly sorted", "stable". `Array::sort` is stable, and its default comparator is *string* order: always pass `(a, b) -> a - b` for numbers.

**Heaps** (`heaps`). The structure above: top-k, kth largest, merging k sorted lists, a running median with two heaps, scheduling by priority, meeting rooms. *Tell:* "k largest", "top k", "merge k sorted", "running median". *Say:* O(log n) push and pop, O(n) to build, top-k in O(n log k).

**Intervals** (`intervals`). Sort by start to merge; sort by end for the greedy maximum of non-overlapping intervals; a min-heap of end times for rooms. *Tell:* "intervals", "meetings", "overlap", "rooms". *Say:* O(n log n) for the sort, O(n) for the sweep. For closed intervals the overlap test is `a.start <= b.end and b.start <= a.end`.

**Strings** (`strings`). Character-code arithmetic (`'a'.charCodeAt(0)` is 97), a frequency array of 26, expand-around-centre for palindromes, run-length compression, a sorted key for anagrams, the KMP failure table. *Tell:* "palindrome", "anagram", "lowercase letters only" (which means an array of 26). *Say:* O(n) scans, O(n²) for expand-around-centre.

**Matrices** (`matrices`). Row-major indexing, a directions array with an in-bounds check, transpose then reverse rows to rotate, spiral order with four shrinking bounds, grid-as-graph search for islands and flood fill, multi-source breadth-first search for "minutes until all". *Tell:* "m x n grid", "rotate image", "islands", "neighbours". *Say:* O(mn) for any full traversal; staircase search is O(m + n).

**Recursion** (`recursion`). A base case and a smaller instance you trust: exponentiation by squaring, flattening, deep clone, Tower of Hanoi, naive versus memoised Fibonacci, converting recursion to an explicit stack. *Tell:* "nested", "tree-shaped", "defined in terms of itself". *Say:* time is calls times work per call, space is the maximum depth. Node has no tail-call optimisation, and the default stack holds roughly ten thousand frames.

**Backtracking** (`backtracking`). Depth-first search over a decision tree: choose, explore, un-choose. Subsets, permutations, combinations, combination sum, parentheses, N-Queens, word search, palindrome partitioning, Sudoku. *Tell:* "all possible", "generate all", "place N", small constraints. *Say:* output-sensitive: subsets O(2ⁿ·n), permutations O(n!·n).

**Dynamic programming** (`dynamic-programming`). Overlapping subproblems solved once: a state, a recurrence, a base case; top-down with a memo or bottom-up with a table, often rolled to one row. Climbing stairs, house robber, coin change (coins outer for combinations), longest increasing and common subsequence, edit distance, 0/1 knapsack (capacity descending so each item is used once), grid paths, word break, partition equal subset sum. *Tell:* "number of ways", "minimum cost", "longest … subsequence", "can you reach". *Say:* number of states times the total work per state.

**Graphs** (`graphs`). An adjacency list from an edge list; breadth-first search for shortest unweighted paths; depth-first search for components and cycles (three colours for directed graphs, a parent check for undirected); topological sort by Kahn's queue or depth-first post-order; Dijkstra with a min-heap for non-negative edge weights; union-find with path compression; Kruskal; two-colouring for bipartite checks; word ladder on an implicit graph. *Tell:* "edges", "prerequisites", "shortest path", "islands", "can reach". *Say:* O(V + E) for traversals, O((V + E) log V) for Dijkstra.

**Trees and binary search trees** (`trees-bst`). Preorder, inorder and postorder (recursive and with an explicit stack), level order, views, depth and height, shape questions (invert, same, symmetric), path sums, lowest common ancestor, validate with bounds (checking only children is the classic wrong answer), kth smallest through "inorder is sorted", serialise with a sentinel for `nothing`. *Tell:* "root", "leaf", "ancestor", "sorted order with inserts". *Say:* O(n) traversals, O(h) for search in a balanced tree.

**Tries** (`tries`). A tree keyed by characters with a terminal flag: insert, search, `startsWith`, delete with pruning, a per-node counter for prefix counts, wildcard search, word search II on a grid. *Tell:* "prefix", "autocomplete", "dictionary of words". *Say:* O(L) per operation for a word of length L.

**Bit manipulation** (`bit-manipulation`). Test, set, clear and toggle a bit; the lowest set bit; Kernighan's popcount; XOR cancellation for "appears once"; a bitmask as a visited set for n ≤ 20. *Tell:* "without using +", "appears once", "power of two", "subsets of a small set". *Say:* O(1) per operation on 32-bit integers, and wrong above 2³¹.

## Where it breaks

**`shift` as a queue.** `queue.shift()` can move every remaining element. Repeated shifts can turn a linear traversal into quadratic work. Keep a `head` index and read `queue[head]`, as the quest example does, or use a linked-list deque.

```mamba
drainWithShift = (n) ->
  q = [0...n]
  q.shift() while q.length
  return
drainWithHead = (n) ->
  q = [0...n]
  head = 0
  head += 1 while head < q.length
  return
time = (fn) -> start = performance.now(); fn(); performance.now() - start
present time(-> drainWithShift 20_000) > time(-> drainWithHead 20_000)
```
Typically prints `true`. The exact gap depends on the engine and system load.

**The default `sort`.** `[10, 9, 1].sort()` is `[1, 10, 9]`, because the comparator compares strings. Pass `(a, b) -> a - b`, and for objects compare the field.

**`in` is a linear search.** `x in list` compiles to a scan (or a chain of `===` for a literal). For repeated membership tests build a `Set` once and ask `set.has x`.

```mamba
list = [0...50_000]
wanted = [49_999, 25_000, -1]
present (x in list forEvery x in wanted)
set = make Set list
present (set.has x forEvery x in wanted)
```
Prints `[ true, true, false ]` twice; the second form is O(1) per question instead of O(n).

**Bitwise operators are 32-bit.** `1 << 31` is negative and `2 ** 31 | 0` wraps. Use them for flags and small masks; use `Math.floor` or BigInt above 2³¹. See [Numbers and precision](/docs/hard-parts/numbers-and-precision/).

**A range with a variable upper bound follows its bounds.** `forEvery i in [1...n]` with `n = 0` would count *down* and visit `1` once; write `by 1` when the loop must only go up, and the loop then runs zero times. `[n - 1..0] by -1` is the idiom for counting down.

**Recursion depth.** Depth-first search on a long chain or a recursive list reversal panics with a `RangeError` past roughly ten thousand frames. Convert to an explicit stack when the input can be deep; a trampoline turns tail recursion into a loop.

**Closures over the loop variable.** Callbacks created in a loop share the loop variable. Wrap each callback creation in `do (n) ->` to capture the current value. See [Scope and closures](/docs/hard-parts/scope-and-closures/).

**A function that ends in a loop returns the collected list.** A `buildGraph` or `siftDown` whose last statement is a loop returns an array of body values, which is why the heap's methods end with `return`. See [Everything is an expression](/docs/hard-parts/everything-is-an-expression/).

**Slices copy.** `list[1..]` is a new array, O(n) in time and space, which is fine once and ruinous inside a loop; pass indices instead, as binary search does.

**Measure before you believe.** A pattern is chosen by the shape of the input, and a claim about speed is checked with a timer: write the slow version first, keep it as the oracle, and compare answers before comparing times. See [Performance and Big O](/docs/hard-parts/performance-and-big-o/).

## In the course

- 9.2 Trial of Blades (Arrays, Objects, Big O, and Core Data Structures): a lookup that takes a millisecond at a thousand rows takes six seconds at a hundred thousand; the three structures that make the growth a choice — /learn/9-2-trial-of-blades/
- 9.3 Trial of Wits (Algorithm Patterns and Whiteboard Practice): the slow version as the oracle, then the pattern the input allows — /learn/9-3-trial-of-wits/
- 9.4 Trial of Patience (Attacking a Problem You Have Not Seen): six problems, one method, from a restatement to a bench line — /learn/9-4-trial-of-patience/

## Go deeper

- The course corpus: `tdd/course/algorithms-*.spec.mamba` in the compiler repository, one verified `it` per technique, with the WHAT / TELL / SAY / BIG-O header on each file
- MDN: Indexed collections, and Keyed collections — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections, https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections
- Smooth MambaScript, appendix A2, Binary Heap (a heap built step by step, with its tests) — /book/a2-binary-heap/
- Reference: Loops, Comprehensions, Values — /docs/reference/#loops, /docs/reference/#comprehensions, /docs/reference/#values
- Related pages: /docs/basics/arrays-and-slicing/, /docs/basics/ranges/, /docs/basics/forevery/, /docs/hard-parts/performance-and-big-o/, /docs/hard-parts/iterators-and-generators/, /docs/hard-parts/design-patterns/
