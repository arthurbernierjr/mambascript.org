---
title: Trial of Blades
subtitle: Arrays, objects, Big O, and core data structures
hook: "Bran’s job leaves the printer. Why should everyone else in line have to move? Build two queues that give the same answers, then count the work each one does."
read: 60
artifact: "A stack, queue and linked list in mambascript-practice, with sequence tests, checked timings and a complexity table tied to the code"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/data-structures-and-algorithms/
  - /docs/hard-parts/performance-and-big-o/
say:
  - "Which operation will we repeat, and how often?"
  - "A queue promises who goes next. The code tells us what that costs."
  - "When you change the tail, test the next append."
---

## The hook

Bran, Sera and Ivo have jobs waiting at the guild printer. Bran collects his pages. Nia sends hers in. Who prints next?

If you said Sera, you can already write the first test. Now imagine the clerk has written the jobs on a long strip of paper. Every time someone collects a job, the clerk copies the remaining names up one line. The printer whirs, the clerk scribbles and the line gets longer.

Give the clerk a pencil. Mark the front of the line. When Bran leaves, move the mark down to Sera and leave the names alone.

Both clerks call Sera next. A test that checks the order will pass for both of them. How would you convince the guild to change the way it handles a busy afternoon?

In [Ancient Runes](/learn/9-1-ancient-runes/) you wrote down what belongs in a record. Today you’ll decide how to keep a collection of those records. We’ll work through the queue together. You’ll adapt it to support Undo, then build a list where a missing link can make an entire job disappear. Keep `mambascript-practice` open. You’ll want a pencil too.

## The idea

### One pile of jobs, four different questions

Take three job tickets. This time Bran has sent two jobs. Before you read the last line, predict the name at the front, whether Ivo has anything waiting and how many pages belong to Bran.

```mamba
struct Job
  name :: String
  pages :: Int

jobs :: Job[] = [
  {name: 'Bran', pages: 3}
  {name: 'Sera', pages: 2}
  {name: 'Bran', pages: 4}
]
names = _.map jobs, (job) -> job.name
waiting = make Set names
totals = make Map()
forEvery job in jobs
  pages = totals.get(job.name) ? 0
  totals.set job.name, pages + job.pages
present jobs[0].name, waiting.has('Ivo'), totals.get('Bran')
```

You get `Bran false 7`. The **object** holds the fields for one job. An **array** holds the jobs in order, including both of Bran’s. A **Set** keeps each name once, which is handy for “Are you already waiting?” A **Map** associates a key with a value. Our map keeps a running total of pages. On a first visit, `get` gives us `missing` and `? 0` starts the sum at zero.

Cover the example. How would you count **jobs** per person? Change the amount added on each visit to `1`. Bran’s result should drop from seven to two. Keep the array for the printer. Sending only the map to the printer loses the fact that Sera’s job belongs between Bran’s two jobs.

Use an object for a record with known fields. Reach for a `Map` when keys arrive as data or when you need `.size`, frequent additions and deletions, or keys like objects. A map iterates in insertion order, but getting the fifth entry takes a walk. An array takes you straight to index 4.

### How much work did you ask for?

Suppose the clerk checks a list of `n` approved names before accepting a job. If the first name matches, `names.includes(name)` can stop after one check. If nobody matches, the clerk reads all `n` names. Ask about `m` people who aren’t on the list and you’ve asked for `n × m` checks. When both lists have length `n`, that’s `n²`.

**Big O** gives an upper bound on how work grows. Here we aim for a close bound and give worst-case costs unless we say otherwise. A count of `3n + 40` is linear, O(n). We drop the fixed cost and the multiplier to concentrate on what happens as the input grows. We still pay for both on the clock.

| Work | Example | If the input grows fivefold |
|---|---|---|
| O(1), constant | Read `jobs[0]` on a dense array | Same number of reads |
| O(log n), logarithmic | Halve a sorted search interval at each step | About two or three more halvings |
| O(n), linear | Read every ticket once | Five times the visits |
| O(n log n) | Merge sort | A little over five times the work for large inputs |
| O(n²), quadratic | Scan all n names for each of n misses | Twenty-five times the checks |

A million sorted numbers take about twenty halvings to narrow down to one. A binary search tree can make a similar bargain. Follow smaller keys left and larger keys right. A balanced tree keeps that path short. Insert increasing keys into a simple unbalanced tree and you can end up walking a chain of a million nodes. Database indexes often use related trees with many branches. An in-memory array gets no such index for free.

### What do you pay for a faster answer?

A scan needs only a cursor, O(1) extra space. Build a set of approved names once and the membership tests become cheap. With ordinary fixed-size keys and a typical hash table, allow expected O(n) time to build it, O(n) space and expected O(1) time per question. Across `m` questions that’s expected O(n + m) time. If you only need one answer, building the set can cost more than scanning once.

The same trade appears in a duplicate check. You could compare each ticket number with all the later numbers. Or keep a set of numbers already seen and stop at the first repeat. Sketch the worst case with four **different** numbers. The first plan makes `3 + 2 + 1` comparisons. The second makes four membership checks and stores four numbers.

Count memory you cannot see too. An array slice copies references. A recursive walk may keep one call frame per node until it returns. When you write a space bound, say whether you’re counting the structure itself, temporary storage, or the result you hand back.

### Where is the next item?

**A stack takes the newest item first.** For Undo, push an edit onto the end of an array. `peek` reads the top and `pop` removes it. That’s last in, first out, or LIFO. The same rule closes nested brackets and keeps track of unfinished calls.

**A queue takes the oldest item first.** Enqueue at the back and dequeue at the front. That’s first in, first out, or FIFO. Printers and breadth-first searches both need it. Follow the pencil mark through these arrivals.

![](diagram:session-9-2/fig1-model)

![](trace:bladesQueue)

| After this action | Array on the clerk’s desk | Head | Live jobs |
|---|---|---|---|
| Add three jobs | Bran, Sera, Ivo | 0 | 3 |
| Serve Bran | Bran, Sera, Ivo | 1 | 2 |
| Add Nia | Bran, Sera, Ivo, Nia | 1 | 3 |
| Serve Sera, before copying | Bran, Sera, Ivo, Nia | 2 | 2 |
| Copy the live part | Ivo, Nia | 0 | 2 |

The row just before copying matters. You can still read Bran’s name even though he left. The rule that stays true, our **invariant**, is that the live jobs start at `head` and run to the end. So `size()` is always `items.length - head`, and `head` lies between zero and `items.length` inclusive. Copy when the consumed prefix reaches at least half the array. The copy reclaims those slots and resets the mark to zero.

**A linked list follows a chain.** Each node holds a value and a reference to the next node. The list remembers its first node, the head, and its last, the tail. To insert after a known node you only need to change links. To reach the fifth node you have to follow four links. Removing the last node in a singly linked list still takes a search for its predecessor, even if you know the tail.

### Read the bill for an array method

We’ll use an ordinary dense array as our model. Engines can optimize particular cases. The following costs help you reason about code without relying on one engine’s shortcuts.

- `push` and `pop` at the end are amortized O(1). A growing array can occasionally need a larger backing store. Spread the cost across many pushes.
- `includes`, `indexOf` and `find` may visit every entry. Allow O(n) for a miss with a constant-time comparison.
- `shift`, `unshift` and a length-changing `splice` in the middle can reposition O(n) entries. [Read what shift does to the indexes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift).
- For a typical efficient comparison sort, budget O(n log n). General comparison sorting needs at least that order of work in the worst case. JavaScript leaves the exact algorithm and complexity of `sort` to the engine.

Try a four-item drain on paper. Closing up the gap after each removal changes `3 + 2 + 1 + 0 = 6` positions. For `n` items the sum is `n(n - 1)/2`. A single visible loop calling `shift()` can therefore do quadratic work. We’ll count positions in this model separately from measuring how an engine actually runs it.

## The demonstration

### Make the simplest queue pass first

From the practice project you created in 9.1, run `npm test`. Keep that baseline. We’ll use the existing CommonJS setup, compiler and Node test runner. No new dependency is needed.

Put this first version in `src/queue.mamba`.

```mamba
blueprint Queue
  constructor: ->
    @items = []
  enqueue: (item) -> @items.push item
  dequeue: -> @items.shift()
  peek: -> @items[0]
  size: -> @items.length

share {Queue}
```

Write `tests/queue.test.mamba`. We reserve `missing`, JavaScript’s `undefined`, for “no item.” The exercise accepts values like `0` and `no` and assumes callers never enqueue `missing`. A caller that needs to store it would need a separate way to signal an empty queue.

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {Queue} from '../src/queue'

test 'the front survives a late arrival and a copy', ->
  q = make Queue()
  assert.equal q.dequeue(), missing
  assert.equal q.peek(), missing
  q.enqueue name forEvery name in ['Bran', 'Sera', 'Ivo']
  assert.equal q.dequeue(), 'Bran'
  assert.equal q.peek(), 'Sera'
  assert.equal q.enqueue('Nia'), 3
  assert.equal q.dequeue(), 'Sera'
  assert.equal q.size(), 2
  assert.equal q.peek(), 'Ivo'
  assert.deepEqual [q.dequeue(), q.dequeue()], ['Ivo', 'Nia']
  assert.equal q.dequeue(), missing
  assert.equal q.size(), 0
  q.enqueue 0
  assert.equal q.dequeue(), 0
```

Run `npm test`. If your runner prints only filenames, use `npx mamba --strict tests/queue.test.mamba` for the named test and assertion details. It should already pass. Notice what the last two lines do. They ask the queue to work again after it was completely drained, with a value that would fail a simple truth check.

### Predict a batch, then time it

In `src/bench.mamba` we’ll ask two questions. How long does it take to check `n` requests against `n` IDs? How long to put `n` jobs in and take `n` jobs out? We’ll use the integers from zero up to, but excluding, `n`. Multiply each by four to get the requested IDs. At `n = 8` the requests would be `0, 4, 8, 12, 16, 20, 24, 28`. Only `0` and `4` match.

Write down your prediction for 1,000 IDs. Then predict what happens to the scan work when both inputs grow fivefold. Keep that prediction for comparison.

```mamba
grab {Queue} from './queue'

time = (label :: String, work, expected :: Int) ->
  start = performance.now()
  result = work()
  ms = performance.now() - start
  panic "Wrong answer for #{label}" unless result is expected
  present "#{label}  #{ms.toFixed(2)} ms  checked #{result}"

forEvery n in [1000, 5000, 25000]
  numbers = [0...n]
  wanted = _.map numbers, (x) -> 4 * x
  present "n = #{n}"

  scan = ->
    hits = 0
    hits += 1 forEvery x in wanted when numbers.includes x
    hits

  indexed = ->
    members = make Set numbers
    hits = 0
    hits += 1 forEvery x in wanted when members.has x
    hits

  shiftJobs = ->
    items = []
    items.push x forEvery x in numbers
    correct = 0
    correct += 1 forEvery x in numbers when items.shift() is x
    correct

  queueJobs = ->
    queue = make Queue()
    queue.enqueue x forEvery x in numbers
    correct = 0
    correct += 1 forEvery x in numbers when queue.dequeue() is x
    correct

  time 'includes', scan, n / 4
  time 'build Set + has', indexed, n / 4
  time 'push + shift', shiftJobs, n
  time 'enqueue + dequeue', queueJobs, n
```

The four functions finish with counts, so the timer can check each return value. A final loop used as an expression in MambaScript can collect an array of results. Returning a counter keeps that extra allocation out of our measurements. `when` filters which visits increment the count. Each queue must deliver every number in the right position. All three sizes are multiples of four, so the two lookup counts must equal `n / 4`.

The set is **built inside** its timed function. It pays the setup cost once per batch. Creating the common inputs, checking the result and printing happen outside the timed interval. Subtract two readings of [performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) to get elapsed milliseconds.

```bash
npx mamba --strict src/bench.mamba
git add src/queue.mamba tests/queue.test.mamba src/bench.mamba
git commit -m "Measure the shift queue and check FIFO order"
```

Look at the last two lines for 25,000 jobs. My first run took 29.32 ms for the plain array and 28.88 ms through the blueprint. Both paths still call `shift`. A difference that small on one run gives me little reason to pick either one.

![](checkpoint:before)

### Move the mark

Replace `src/queue.mamba` with the next version. Keep the test and the benchmark exactly as they were.

```mamba
blueprint Queue
  constructor: ->
    @items = []
    @head = 0
  enqueue: (item) ->
    @items.push item
    @size()
  dequeue: ->
    return missing if @size() is 0
    item = @items[@head]
    @head += 1
    # Live items start at head. Copy only when at least half is spent.
    if @head * 2 >= @items.length
      @items = @items[@head..]
      @head = 0
    item
  peek: -> @items[@head]
  size: -> @items.length - @head

share {Queue}
```

Start with the last method. When Bran leaves, `@items.length` stays at three and `@head` becomes one. Subtract and you get two. When Sera leaves after Nia arrives, `@head * 2` reaches four. The slice `@items[@head..]` makes a fresh array beginning at Ivo. The old head would now point **past** both jobs. That’s why we reset it.

The early `return missing` protects the empty case. The final `item` returns the saved job even when we’ve replaced its array. These `->` methods use the queue that received the call as `@`. You’ll see `=>` elsewhere for a callback that must retain its original receiver.

Here’s the argument for **amortized** constant time. Suppose a copy moves `k` live jobs. At least `k` jobs have left since the last copy, because the consumed prefix is at least as long as the live part. Charge one copied slot to each of those departures. Resetting the head starts the count over. No departure gets charged twice, even though one long-waiting job can move several times. A single dequeue can cost O(n). A sequence of `n` dequeues starting from a freshly filled queue costs O(n) in total.

```bash
npm test
npx mamba --strict src/bench.mamba
git add src/queue.mamba
git commit -m "Advance the queue head and compact at half"
```

Here’s one run after the change.

```text
n = 1000
includes  0.61 ms  checked 250
build Set + has  0.07 ms  checked 250
push + shift  0.10 ms  checked 1000
enqueue + dequeue  0.22 ms  checked 1000
n = 5000
includes  16.38 ms  checked 1250
build Set + has  0.44 ms  checked 1250
push + shift  0.44 ms  checked 5000
enqueue + dequeue  0.37 ms  checked 5000
n = 25000
includes  349.00 ms  checked 6250
build Set + has  1.36 ms  checked 6250
push + shift  29.69 ms  checked 25000
enqueue + dequeue  0.41 ms  checked 25000
```

The first lookup count was 250. Going from 5,000 to 25,000, the scan took about 21 times as long. We expected about 25 times the work. The set took about three times as long. Look at the two biggest queue rows too. The time for `enqueue + dequeue` barely changed in this run. Did we just discover how to do 25,000 operations in constant time?

Count the calls. Both queues do 25,000 additions and 25,000 removals in the last round. A full drain still takes at least one step per item. Tiny times, engine warm-up and other work on the machine all affect the ratios. Run it again. Trust a count for the growth argument and use the timings to judge whether the change helps at the size you care about.

![](checkpoint:after)

### Check the pencil mark here

Predict which dequeue triggers the first copy. This check deliberately looks inside the queue so you can see the exact moment. The project test only needs the public methods.

```mamba run=checkpoint-9-2
check = (condition :: Boolean, message :: String) ->
  panic "FAIL: #{message}" unless condition
  present 'PASS:', message

blueprint Queue
  constructor: ->
    @items = []
    @head = 0
  enqueue: (item) ->
    @items.push item
    @size()
  dequeue: ->
    return missing if @size() is 0
    item = @items[@head]
    @head += 1
    # Live items start at head. Copy only when at least half is spent.
    if @head * 2 >= @items.length
      @items = @items[@head..]
      @head = 0
    item
  peek: -> @items[@head]
  size: -> @items.length - @head

q = make Queue()
q.enqueue name forEvery name in ['Bran', 'Sera', 'Ivo']
check q.dequeue() is 'Bran', 'oldest first'
check q.head is 1 and q.size() is 2, 'skip one slot'
q.enqueue 'Nia'
check q.dequeue() is 'Sera', 'a late arrival waits'
check q.head is 0 and q.items.length is 2, 'compact at half'
check q.peek() is 'Ivo' and q.size() is 2, 'peek leaves the front alone'
check q.dequeue() is 'Ivo' and q.dequeue() is 'Nia', 'finish in order'
check q.dequeue() is missing and q.size() is 0, 'empty again'

countShiftMoves = (n :: Int) :: Int ->
  moves = 0
  moves += remaining - 1 forEvery remaining in [n..1] by -1
  moves

check countShiftMoves(10) is 45 and countShiftMoves(100) is 4950, 'dense shift model'
present 'ok: checkpoint-9-2'
```

![](checkpoint:checkpoint-9-2)

Expect eight passes and `ok: checkpoint-9-2`. In a scratch copy change `>=` to `>`. Sera still comes out second. The first failure is `compact at half`, because two consumed slots out of four now fall just short of the new rule. Restore `>=`. The last check counts the positions that change in the dense shift model. It can’t tell you how many bytes a particular engine moved.

## Where it breaks

![](diagram:session-9-2/fig2-diagnosis)

### The missing job appears one operation late

Draw `2 → 4` and put your finger on the tail. Remove 4 by setting the next link of 2 to `nothing`. A walk from the head now gives `[2]`. Did you move your finger? If you left it on 4 and append 5 there, a walk still gives `[2]`. You’ve attached the new node to a detached chain. Move the tail back to 2 during removal. Test **the next append**.

### The queue passes, but the printer waits

A correct FIFO test accepts both implementations. If draining a large batch takes too long, look for `shift` inside the loop. If the process keeps old jobs long after they leave, check whether the head advances without compaction. One bug costs time and the other keeps references alive.

### One lookup got slower

Look for `make Set` inside the per-request loop. Building a set for every question repeats the entire scan and adds an allocation. Move construction outside when the source stays the same. For one lookup on fifty values, time a plain scan first. Write down how many requests you expect before the data changes.

### A constant-time claim needs a qualifier

The queue’s occasional copy can be accounted for across a sequence. That’s **amortized**. A hash table works well when keys spread out across buckets. Collisions can put many entries together, and a long key itself may take time to hash. That’s why we say **expected** O(1) for a lookup with ordinary fixed-size keys. The [Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) and [Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) references describe the platform’s weaker average sublinear requirement.

## Your turn

### Imitate the queue with an Undo stack

Start `src/stack.mamba` with the first queue blueprint. Rename the blueprint and export to `Stack`. Keep the top at the **end** of the array. Replace `enqueue` with `push` returning the new size, `dequeue` with `pop` and the first-item read with a last-item read. Keep `size()`. Empty `peek()` and `pop()` return `missing`. Add a comment explaining the amortized O(1) push.

In `tests/stack.test.mamba`, adapt the queue test. Push `a, b, c`, pop `c`, then push `d`. Check that peeking shows `d` and leaves three items. Drain and expect `d, b, a` in that order. Check the empty pop and size. Run `npm test`. A stack that accidentally kept `shift` should fail on the very first pop.

### Build a chain you can inspect

Create `src/linked-list.mamba`. Start with this working append and a way to inspect the result. The nodes remain internal. Export only `LinkedList`.

```mamba
blueprint ListNode
  constructor: (@value, @next = nothing) ->

blueprint LinkedList
  constructor: ->
    @head = nothing
    @tail = nothing
    @count = 0

  size: -> @count

  append: (value) ->
    node = make ListNode value
    if @tail?
      @tail.next = node
    otherwise
      @head = node
    @tail = node
    @count += 1

  toArray: ->
    values = []
    current = @head
    while current?
      values.push current.value
      current = current.next
    values

share {LinkedList}
```

Trace the first two appends. The first makes one node serve as both head and tail. The second changes one link and moves the tail. Neither append walks the list. In contrast, `toArray` follows every link and builds an output array. Make a row for each operation in `COMPLEXITY.md` now.

Add the remaining methods **inside** the blueprint, before `share`. Work through one row at a time in `tests/linked-list.test.mamba`. Use integers and strings for this exercise.

| Method | Rule | Check it |
|---|---|---|
| `prepend(value)` | Point the new head at the old one. Set the tail on an empty list. Return the new count. | Prepend 0, append 2, prepend 2 to get `[2, 0, 2]`. |
| `find(predicate)` | Return the first matching value or `missing`. | Find 0 with `(x) -> x is 0`, then search for 7. |
| `remove(value)` | Remove only the first match. Return `yes` on removal and `no` on a miss. | Remove 2 to get `[0, 2]`. A second request for 7 leaves the size alone. |
| `reverse()` | Reverse links in place, update both ends and return the list itself. | Reverse an empty list. Then reverse `a, b, c` and append `d` to get `c, b, a, d`. |

For removal, walk with `previous` and `current`. If you have a previous node, point it past the match. Otherwise the head becomes the next node. If the match was the tail, move the tail to `previous`. Decrease the count exactly once. An internal `unlink(previous, current)` method will save you doing that work twice in the quest.

For reversal, draw `a → b → c`. Save `b` as `next` **before** you change the arrow out of `a`. Turn that arrow toward `previous`, initially `nothing`. Move `previous` to `a` and `current` to the saved `b`. Repeat. The original head becomes the tail and the final `previous` becomes the head. You need three references however long the chain gets.

![](trace:bladesTail)

### Reproduce the missing job

Add this sequence to `tests/linked-list.test.mamba`. Keep the imports only once.

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {LinkedList} from '../src/linked-list'

test 'append after removing the tail and after emptying the list', ->
  list = make LinkedList()
  list.append x forEvery x in [1..4]
  assert.equal list.remove(x), yes forEvery x in [1, 3, 4]
  assert.deepEqual list.toArray(), [2]
  assert.equal list.append(5), 2
  assert.deepEqual list.toArray(), [2, 5]
  list.remove x forEvery x in [2, 5]
  assert.equal list.size(), 0
  list.append 7
  assert.deepEqual list.toArray(), [7]
  assert.equal list.size(), 1
```

Run `npm test`. When it passes, temporarily remove the line that moves the tail back during removal. Run `npx mamba --strict tests/linked-list.test.mamba`. Find the assertion asking for `[2, 5]`. The walk still sees only `[2]`, even though the count says two. Restore the line and run the test again.

![](checkpoint:tail)

This is a good place to pause. Commit the stack, list and their tests. When you come back, run `npm test` before opening the challenges.

## The quest

![](diagram:session-9-2/fig3-evidence)

You have three tools. Now use each one where its rule earns its keep. Put the functions in `src/challenges.mamba` and the tests in `tests/challenges.test.mamba`. The list method belongs with the list. Put a time and space comment above each solution. Assume fixed-size integers and short names and tokens.

1. **Calculate with a stack.** In reverse Polish notation an operator comes after its operands. `['3', '4', '+', '2', '*']` means “add 3 and 4, then multiply by 2.” Make `evaluateRpn(tokens)` return 14. Support `+ - * /`. Check `7 2 -` gives 5 and `7 2 /` gives 3.5. Accept nonblank numeric strings that convert to finite numbers. Throw on a missing operand, an extra result, an empty expression, a blank or invalid token, or a nonfinite result such as division by zero. Use `assert.throws -> evaluateRpn ['+']` for one rejection.
2. **Run the printer.** `runPrintQueue(jobs)` takes records like `{name: 'Bran', pages: 3}`. Enqueue all jobs and return an array of lines in arrival order. Use the fixed format `Bran: 3 pages`. Check five jobs, including one with the same name as an earlier job, and check an empty queue.
3. **Remove repeated values.** Add `removeDuplicates()` to `LinkedList`. Keep the first occurrence, return the same list and use a set for expected O(n) time. `1, 2, 1, 3, 2` should give `[1, 2, 3]` with size 3. Try two repeated values together at the tail. Append 4 and check the full list.
4. **Find common IDs.** `intersection(a, b)` returns each shared integer once in first-seen order from `a`. `[1, 2, 2, 3]` with `[2, 3, 4]` gives `[2, 3]`. Reverse the order in the first input and check that 3 comes first. Write `intersectionSlow` with repeated scans first. Then use a set for expected O(n + m) time. Compare both with `intersectionWithLibrary` using `_.intersect a, b`.

Add this last test with the three functions imported. The ten cases are reproducible. The first has an empty left side and the last has an empty right side. The explicit example catches two implementations that agree on the wrong order.

```mamba
test 'intersection keeps the first occurrence in left-hand order', ->
  assert.deepEqual intersection([3, 2, 2, 1], [2, 3, 4]), [3, 2]
  forEvery n in [0...10]
    a = (i % 4 forEvery i in [0...n])
    b = ((i + n) % 5 forEvery i in [0...9 - n])
    expected = intersectionSlow a, b
    assert.deepEqual intersection(a, b), expected, "case #{n}"
    assert.deepEqual intersectionWithLibrary(a, b), expected, "case #{n}"
  return
```

### Leave evidence someone else can check

Run the source program and the compiled program. Keep the `checked` counts from both. Timings will vary.

```bash
npm test
npx mamba --strict tests/challenges.test.mamba
npx mamba --strict src/bench.mamba
npx mamba --strict --cjs -c -p src/*.mamba tests/*.mamba > /dev/null
npm run build
node dist/bench.js
```

![](checkpoint:challenges)

The strict print command redirects generated JavaScript and should exit successfully. If an import fails, check that tests use `../src/queue` and siblings use `./queue`. The `mambascript/register` hook handles source during tests. In `dist`, CommonJS resolves the same extensionless import to `queue.js`.

Save your output in `COMPLEXITY.md` under “Measured on my machine.” Include your Node version, input sizes and one size you haven’t tried. Explain one result that surprised you. Finish the table with a row per method and challenge. Point to the expression that justifies the cost. These two rows show how to count a one-time allocation.

| Structure | Operation | Time | Extra space for one call | Evidence |
|---|---|---|---|---|
| Queue | `dequeue` | O(1) amortized, O(n) worst | O(n) during a copy | `src/queue.mamba` slices at half |
| LinkedList | `append` | O(1) | O(1) for one node | `src/linked-list.mamba` assigns `@tail.next` |

Keep the passing test summary and the two queue commits. Some Node versions count files in the suite summary. Check that the individual tests ran and that there are zero failures. Commit the challenges, list changes, tests and table. If you set up a remote in 9.1, push the commit there. Otherwise your local commit is enough.

### What did the printer do?

Try **Whose turn is it to print?** in [Kofu components](https://kofu.codecomeup.com/docs/components/). Start with three jobs and click once. Which name should appear in the receipt? Which two should still be waiting?

![](checkpoint:first)

Click twice more. The button should stop accepting jobs. This desk copies the waiting list on every click. How could you tell it apart from the head-index queue if all you had were the two pictures?

![](checkpoint:empty)

## Side quests

- Just before copying, suppose `k` jobs are live. On an even-length array at the threshold there are also `k` consumed slots. How many old records can those slots still reference? Try assigning `missing` to a consumed slot after saving its item. Repeat the tests. Distinguish the number of slots from the amount of job data still reachable.
- Use [Performance and Big O](/docs/hard-parts/performance-and-big-o/) to repeat each batch several times and compare the middle times. Try building a set once **outside** the timed function. Write down the different question that version answers.
- In [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/) find the queue in the quest dependency example. Why is a head index enough when the whole queue goes away at the end of the function? For a longer exercise, build a binary search tree and count the visits after sorted insertions.

## Before next session

Keep your two intersections side by side. When you replaced the repeated searches, what information did the set remember for you? In [Trial of Wits](/learn/9-3-trial-of-wits/) you’ll keep a simpler solution as a reference again. This time you’ll move the two ends of a window across an array and explain exactly when it’s safe to leave a value behind. Nothing needs to stay running.

### The answer key, for after you have tried

Try your own tests against these versions. If you got a different answer, first find the smallest input where the two disagree.

Here’s `src/stack.mamba`. The top lives at `length - 1`. Reading that index on an empty stack gives `missing` for this ordinary array.

```mamba
# Push is amortized O(1). Pop, peek and size use the end or length.
blueprint Stack
  constructor: -> @items = []
  push: (item) -> @items.push item
  pop: -> @items.pop()
  peek: -> @items[@items.length - 1]
  size: -> @items.length

share {Stack}
```

Here’s the complete `src/linked-list.mamba`. Trace two consecutive duplicates. Only a node you keep gets to become `previous`. The helper leaves the removed node’s own `next` intact so the walk can continue.

```mamba
blueprint ListNode
  constructor: (@value, @next = nothing) ->

blueprint LinkedList
  constructor: ->
    @head = nothing
    @tail = nothing
    @count = 0

  size: -> @count

  append: (value) ->
    node = make ListNode value
    if @tail?
      @tail.next = node
    otherwise
      @head = node
    @tail = node
    @count += 1

  prepend: (value) ->
    @head = make ListNode value, @head
    @tail = @head unless @tail?
    @count += 1

  find: (predicate) ->
    current = @head
    while current?
      return current.value if predicate current.value
      current = current.next
    missing

  unlink: (previous, current) ->
    if previous?
      previous.next = current.next
    otherwise
      @head = current.next
    @tail = previous if current is @tail
    @count -= 1

  remove: (value) ->
    previous = nothing
    current = @head
    while current?
      if current.value is value
        @unlink previous, current
        return yes
      previous = current
      current = current.next
    no

  reverse: ->
    @tail = @head
    previous = nothing
    current = @head
    while current?
      next = current.next
      current.next = previous
      previous = current
      current = next
    @head = previous
    @

  toArray: ->
    values = []
    current = @head
    while current?
      values.push current.value
      current = current.next
    values

  # Expected O(n) time, O(n) space. Only retained nodes become previous.
  removeDuplicates: ->
    seen = make Set()
    previous = nothing
    current = @head
    while current?
      if seen.has current.value
        @unlink previous, current
      otherwise
        seen.add current.value
        previous = current
      current = current.next
    @

share {LinkedList}
```

Finally, `src/challenges.mamba`. The first pop gives the **right** operand. The fast intersection starts with all the eligible IDs from `b`. A successful `delete` both confirms a match and makes another copy of that ID ineligible. The slow version scans at most `m` entries in `b` and at most `m` distinct results for each of `n` inputs. It still visits `a` when `b` is empty.

```mamba
grab {Stack} from './stack'
grab {Queue} from './queue'

# O(n) time and space for n bounded-length tokens.
evaluateRpn = (tokens :: String[]) :: Number ->
  stack = make Stack()
  forEvery token in tokens
    if token in ['+', '-', '*', '/']
      panic 'Missing operand' if stack.size() < 2
      right = stack.pop()
      left = stack.pop()
      value = consider token
        when '+' then left + right
        when '-' then left - right
        when '*' then left * right
        otherwise left / right
    otherwise
      panic 'Blank token' unless token.trim().length
      value = Number token
    panic 'Expected a finite number' unless Number.isFinite value
    stack.push value
  panic 'Expected one result' unless stack.size() is 1
  stack.pop()

struct Job
  name :: String
  pages :: Int

# O(n) time and space for n jobs with bounded-length names.
runPrintQueue = (jobs :: Job[]) :: String[] ->
  queue = make Queue()
  queue.enqueue job forEvery job in jobs
  lines = []
  while queue.size() > 0
    job = queue.dequeue()
    lines.push "#{job.name}: #{job.pages} pages"
  lines

# Expected O(n + m) time, O(m) space including output.
intersection = (a :: Int[], b :: Int[]) :: Int[] ->
  remaining = make Set b
  (x forEvery x in a when remaining.delete x)

# O(n + n*m) time, O(1) extra space beyond output.
intersectionSlow = (a :: Int[], b :: Int[]) :: Int[] ->
  out = []
  forEvery x in a
    out.push x if x in b and x not in out
  out

# Convenience version. It can scan for each candidate.
intersectionWithLibrary = (a :: Int[], b :: Int[]) :: Int[] -> _.intersect a, b

share {evaluateRpn, runPrintQueue, intersection, intersectionSlow, intersectionWithLibrary}
```

The library version expresses the same operation for our integers. MambaScript 2.0.3’s `_.intersect` uses searches internally. Give the expected linear bound to the version whose set you can point to.
