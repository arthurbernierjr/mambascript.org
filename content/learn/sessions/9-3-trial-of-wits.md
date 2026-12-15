---
title: Trial of Wits
subtitle: Algorithm patterns and whiteboard practice
hook: "You drop a number from the left. The sum falls to exactly seven. Do you reach for the next number, or drop another one? The answer turns a four-day run into two."
read: 55
artifact: "A sliding window and its slow oracle in mambascript-practice, with a hand trace, 500 seeded comparisons, three benchmark lines and the first entry in ALGORITHMS.md."
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/data-structures-and-algorithms/
say:
  - "Which fact about the input lets me skip work?"
  - "Before I add the next value, what exactly does my sum cover?"
  - "I can check both answers against a case I worked on paper."
---

## The hook

A guild earns `[2, 3, 1, 2, 4, 3]` marks over six days. The quartermaster wants to put a streak on the noticeboard. What’s the **shortest stretch of consecutive days** in which the guild earned at least seven marks?

I put my finger on the first day and count. Two, five, six, eight. Four days will do. I start crossing out the first day when someone points at the end of the board. Four and three. Two days. Can anybody beat that?

Look at the biggest number. No single day earned seven. We have a winner and a reason to stop looking. Keep those two parts of the answer together.

In [Trial of Blades](/learn/9-2-trial-of-blades/) you paid once to build a `Set` so you could stop searching the same array with `includes`. What could you keep from one streak to the next? A `Set` would forget that the guild earned two marks twice. It would also tell you nothing about which days were neighbors.

Today we’ll keep a sum. We’ll take the long way around once, on purpose, so we have an independent way to check the shortcut. Finish this one pair in `mambascript-practice`. The six problems in [Trial of Patience](/learn/9-4-trial-of-patience/) can wait.

## The idea

### Ask what you can throw away

Draw a box around the first four days. The total is eight. Slide the left edge over the first two marks. Six remain. Can you get back to seven by taking away another day?

You can’t. A day earns zero marks or more, so taking a day away can only lower the total or leave it alone. If the box falls short, you need another day on the right. If the box qualifies, write down its length while you still have it, then see how much of the beginning you can spare.

That box is a **sliding window**. You’ll do one addition when a day enters and one subtraction if it leaves. A day can sit inside a dozen streaks while you add it only once.

Now change the story. The quartermaster records gains and losses. The entries are `[-3, 7]`. You get four when you add both days. Cross out the first day and you have seven. Our rule would stop at four and miss the answer entirely. We can still update a running sum. What we lost is the right to stop shrinking as soon as we fall short.

![](diagram:session-9-3/fig1-model)

### A routine you can use at a whiteboard

1. **Understand.** Restate the question. Work a tiny example. Are gaps allowed? Do we need exactly seven? Do we return a length, a pair of dates or the marks themselves?
2. **Match.** Name the fact that lets you discard a possibility. Try to break it by changing one input.
3. **Plan.** Describe how you’d solve it with all afternoon to spare. What work would you repeat? What would you keep between steps?
4. **Implement.** Write the simple version first. Keep it available when you write the shortcut. Put a sentence above the loop that says what’s true every time you get there.
5. **Review.** Trace the shortcut on paper. Check that sentence at the start, after a step and when you run out of input. Explain why the loop must finish.
6. **Evaluate.** Count the work and extra space. Test the two versions against each other, then time them on the same input.

That sentence above the loop is an **invariant**. “I’m looking for a short streak” gives you very little to check. “Before I add day 5, my sum covers days 3 and 4” lets you look at two actual numbers and do the addition. We’ll write the general version with indexes in a minute.

### The oracle needs a check too

Call the straightforward version your **oracle**. You can ask it for the expected answer on an input too tedious to work out by hand. The trick is to write it in a way that’s unlikely to share the shortcut’s mistakes. Start from every possible day. Forget the running total between starts. If we’re wrong about when to shrink a window, this version will still have tried every start.

There’s one mistake both programs could easily share. Suppose we each heard “more than seven.” Both programs could return zero on `[7]` and agree beautifully. Work a few examples from the question itself and check each program against them. Then let the programs check one another on hundreds more.

### Recognize the other patterns

Try the same question, “What can I safely discard?”, on four other problems. Each comes back in an optional exercise.

**Counting.** Do `'aab'` and `'abb'` contain the same letters in some order? A `Set` says both contain `a` and `b`. A `Map` can tell you there’s only one `b` to spend. Count the first word with `counts.set letter, (counts.get(letter) ? 0) + 1`. Spend one count per letter in the second. If the lengths match and you never run out, every letter has a partner. For a total of `n` letters, that’s O(n) expected time and O(k) space for `k` different letters. If you only want to know whether two numbers add up to a target, look for `target - value` in a set of earlier numbers before adding `value`. Why check first? Take a single `3` and a target of `6`. Adding too early would let the three pair with itself.

**Two pointers.** Look for six in the sums of pairs from `[1, 2, 3, 4, 6]`. Start at the ends. One plus six is too big. Even the smallest partner was too big, so rule out the six. One plus four is too small. Even the largest remaining partner was too small, so rule out the one. Two plus four works. Each move rules out an entire group of pairs and depends on sorted input. In the worst case that’s O(n) time and O(1) extra space. You can also keep two indexes moving in the same direction. To remove duplicates from sorted input in place, let one read every value and the other point to the next free spot in the unique prefix. If you sorted first, you owe the cost of the sort, and the original indexes may be gone.

**Binary search.** Where does another `3` belong if it goes before the existing threes in `[1, 3, 3, 7]`? Ask for the **lower bound**, the first index holding at least the target, or the length if there’s none. You can discard half the remaining candidates because “at least three” stays true once it becomes true.

Keep the unexamined elements in `[lo, hi)`. The square bracket includes `lo`. The round one excludes `hi`. Everything before `lo` is too small. Everything from `hi` onward qualifies. The insertion position itself can equal `hi`.

| lo | hi | mid | What did we learn? | Next move |
|---|---|---|---|---|
| 0 | 4 | 2 | The 3 here qualifies. An earlier 3 might too. | `hi = 2` |
| 0 | 2 | 1 | This 3 qualifies too. | `hi = 1` |
| 0 | 1 | 0 | The 1 falls short. | `lo = 1` |

Start at zero and the length. While `lo < hi`, use `mid = lo + Math.floor((hi - lo) / 2)`. On a miss below the target, set `lo = mid + 1`. Otherwise set `hi = mid`. Each move shortens the interval, even when only one element remains. When the boundaries meet, the answer is `lo`. In this example it’s 1. On an empty array it’s 0. Halving takes O(log n) comparisons and two moving bounds need O(1) extra space. To check membership afterward, check the position is in bounds and the value there actually equals the target.

**Memoized recursion.** Draw `fib(5)` with children `fib(4)` and `fib(3)`. Give `fib(4)` its two children. You’ve already drawn `fib(3)` twice. Stop at `fib(0) = 0` and `fib(1) = 1`. Each other call adds the previous two results. The argument gets smaller on every branch, but you can still do exponentially much work. O(2ⁿ) is an upper bound.

Save each result in a `Map` under its argument. That’s **memoization**. The next call with that argument can use the answer straight away, provided nothing else affects the result. If a price depends on both a product and a discount, a product alone makes a poor key. For Fibonacci you need only `n`. Counting each addition and lookup as constant time, the memo takes you to O(n) expected work with O(n) storage including the call stack. Deep recursion can exhaust that stack. An iterative Fibonacci can keep just the last two numbers.

### What a sort buys you

Predict this once, then run it in a terminal.

```bash
node -p '[10, 9, 1].sort()'
```

I get `[ 1, 10, 9 ]`. The [default array sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) compares strings. In MambaScript, use `values.slice().sort (a, b) -> a - b` for ascending numbers when the caller needs the original order. `slice()` buys a copy. `sort` rearranges whichever array you hand it. You can also use `toSorted` with a comparator. Equal keys keep their relative order in a stable sort.

A comparison sort often costs O(n log n). The built-in method leaves the algorithm and its costs to the engine. To see where that estimate comes from, split eight cards in half until you have single cards. Merge neighboring piles in order, taking the smaller front card and favoring the left pile on a tie. You touch all eight cards at each of three merge levels. That’s **divide and conquer**. A standard array merge sort uses O(n) extra space.

Quicksort partitions around a pivot. Balanced partitions give logarithmic depth. If each split peels off just one card, straightforward recursion can reach O(n) stack space and O(n²) work. With random pivots the expected time is O(n log n). Bubble sort can also take O(n²) time. When you say “I’ll just sort first,” include that work in your answer.

## The demonstration

Open the `mambascript-practice` project from [Ancient Runes](/learn/9-1-ancient-runes/). Run `npm test` from its root and make a note of the starting result. Keep the existing CommonJS setup and the `src` and `tests` directories. We’re adding files alongside your structures.

### Start with the contract

Given a positive integer target and an array of non-negative integers, return the length of the shortest **nonempty, contiguous** run whose sum is **at least** the target. Return `0` when no such run exists. Leave the input alone. Use safe integers throughout this calculation, including the total of the array.

We’ll use `Int` and `Int[]` to describe the inputs. Like the [types in 9.1](/docs/basics/structs-and-types/), those annotations leave some promises to us. Our callers supply valid inputs. A target of zero would let even an empty window qualify and the loop could try to drop a day that isn’t there.

Before typing, try `7` with `[]`, `[7]` and `[3, 5]`. I get `0`, `1` and `2`. The last one qualifies even though the total is eight.

### Try every start

On `[2, 3, 1, 2, 4, 3]`, start at index 0 and stop at the first total of seven or more. You’ve used four days. Starting at index 1 you need `[3, 1, 2, 4]`, also four days. Finish the other four starts. I get lengths 3, 3, 2 and no match. Once a start qualifies, extending it can only make the run longer. That’s why we can `bail` out of the inner loop.

Create `src/patterns.mamba`. Put this first function at the top.

```mamba
minSubarrayLenSlow = (target :: Int, nums :: Int[]) :: Int ->
  best = Infinity
  forEvery start in [0...nums.length]
    sum = 0
    forEvery end in [start...nums.length]
      sum += nums[end]
      if sum >= target
        best = Math.min best, end - start + 1
        bail
  if best is Infinity then 0 otherwise best
```

The three dots in `[start...nums.length]` stop before the length. Both `start` and `end` point at actual days when we measure. Subtract the indexes and add one. A single day starts and ends at the same index. `Infinity` lets the first qualifying length win automatically. Only when we return do we translate “never found one” to zero.

### Keep one window

Append this function and the shared export to the same file. Read the two lines about `sum` and `best` aloud before you type the loop.

```mamba
minSubarrayLen = (target :: Int, nums :: Int[]) :: Int ->
  left = 0
  sum = 0
  best = Infinity
  # Positive target, non-negative values.
  # Before adding, sum covers [left, right) and is below target.
  # best is the shortest qualifying length so far, or Infinity.
  forEvery value, right in nums
    sum += value
    while sum >= target
      best = Math.min best, right - left + 1
      sum -= nums[left]
      left += 1
  if best is Infinity then 0 otherwise best

share {minSubarrayLenSlow, minSubarrayLen}
```

The indexed `forEvery` gives us the value and its zero-based position. Think of `right` as the day you’re about to put in the box. Before the addition, `[left, right)` excludes that day. After the addition the box includes it, so the length is `right - left + 1`. The inner loop measures that length **before** it subtracts anything.

### The hand table

Cover the last two rows. Start with `left = 0`, `sum = 0` and `best = Infinity`. Take a fresh row for each day. In the last column write four numbers for **every** drop in that row. First write the length you measured. Then write the new left index, remaining sum and best length so far.

| Row | right | Added | Sum after adding | Each drop (length, new left, remaining sum, best) |
|---|---|---|---|---|
| 1 | 0 | 2 | 2 | None |
| 2 | 1 | 3 | 5 | None |
| 3 | 2 | 1 | 6 | None |
| 4 | 3 | 2 | 8 | `(4, 1, 6, 4)` |
| 5 | 4 | 4 | 10 | `(4, 2, 7, 4)` then `(3, 3, 6, 3)` |
| 6 | 5 | 3 | 9 | `(3, 4, 7, 3)` then `(2, 5, 3, 2)` |

Read row 5 with your finger on the board. You had `[3, 1, 2]` left from yesterday. Add four and you have ten. Record four days. Drop the three. Seven remain. **Do you turn the page to day six?**

Stay here. `[1, 2, 4]` qualifies too. Record three days and drop the one. You’re left with `[2, 4]`. Only now, at six marks, do you turn the page. Row 6 starts by adding three to six. The winning streak is `[4, 3]` at indexes 4 and 5. The final box contains just `[3]`. How do we remember the winner after we’ve dismantled it? That’s `best`’s entire job.

![](trace:witsWindow)

### A trace with one mistake

A partner reads you their notes.

> I got to eight on day four. I wrote four and dropped the first two marks, leaving six. On day five I got ten, wrote four and dropped three, leaving seven. On day six I got ten, wrote four and dropped one, leaving nine. My answer is four.

Point at the **first** cell where their notes and yours part company. What single word would you have to change in our code to make it follow their notes?

The missing entry is the second drop in row 5. Their addition is fine. They’ve acted out `if sum >= target`. One chance to shrink on each day leaves them at seven when they should already be at six. Tomorrow’s starting position is now wrong too. Keep `while` in your file. You’ll put your partner’s version on trial next session.

### Defend the loop

**At the start** the window is empty and the total is zero, below our positive target. There’s no winner yet.

**At each step** the addition brings the total up to date. For every qualifying start we record the length before we discard that start. Any future run beginning there would be longer. As soon as the sum falls short, every later start ending today must fall short too, since all the values are non-negative. We’ve considered or ruled out every way to improve `best` today. The sum we carry forward covers precisely the days still in the box.

**At the end** every possible last day has had its turn. `best` holds the shortest qualifying length, or it’s still `Infinity`. Each drop advances `left`, even if the value dropped is zero. An empty window sums to zero and stops the drops. Each outer step consumes one day. Both loops finish.

Now count moves. In the slow version an impossible target costs `n + (n - 1) + … + 1` additions, or `n(n + 1) / 2`. That’s O(n²) worst-case time. The window admits each day once and drops it at most once. Even with a loop inside a loop, that’s O(n) time. Both use O(1) extra space. We’ll keep a whole table in the lesson’s runnable example so we can inspect it. Neither solution in `src/patterns.mamba` has to store one.

### Run round two on paper

We’ll make the same cases each time by starting a little number generator at `7`. Each call changes the seed and takes a remainder. `random(12)` gives us a length from 0 through 11. We’ll ask the [standard library](/docs/basics/standard-library/) to run `-> random 10` that many times with `_.times`. Then we draw the target with `1 + random(30)`. The order of the draws matters. A debugging call to `random` uses up a number too.

The first draw of a case gives `[]` with target `1`. We can do better with a pencil. The second gives `[2, 0, 6, 6]` with target `27`. Draw four rows before reading on. Leave room for the drops. Then try each of the four starting indexes the slow way. Write both answers.

I get running totals `2, 2, 8, 14`. I never moved my left finger. The best length stayed at infinity, so I returned zero. Starting fresh four times, I ended at totals `14, 12, 12, 6`. None of the earlier totals could have been bigger. Same answer, ten additions against four. Keep your paper for `ALGORITHMS.md`.

### Test the two functions

Create `tests/patterns.test.mamba`. The seed lives inside the test so it starts fresh on every run. The explicit `return` lines let the test callbacks finish without collecting a list of loop results.

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {minSubarrayLen, minSubarrayLenSlow} from '../src/patterns'

test 'shortest run agrees with the oracle over 500 rounds', ->
  seed = 7
  random = (limit :: Int) :: Int ->
    seed = (seed * 1103515245 + 12345) % 2147483648
    seed % limit

  forEvery round in [1..500]
    nums = _.times random(12), -> random 10
    target = 1 + random(30)
    message = JSON.stringify {target, nums, round}
    assert.equal minSubarrayLen(target, nums), minSubarrayLenSlow(target, nums), message
  return

test 'empty, exact, impossible and repeated shrinks', ->
  forEvery solve from [minSubarrayLenSlow, minSubarrayLen]
    assert.equal solve(7, []), 0
    assert.equal solve(7, [7]), 1
    assert.equal solve(11, [1, 1, 1, 1, 1]), 0
    assert.equal solve(7, [2, 3, 1, 2, 4, 3]), 2
  return
```

Run both commands from the project root.

```bash
npm test
npx mamba --strict tests/patterns.test.mamba
```

You added two named tests. Depending on your runner, the suite may report individual tests or just a passing file. The second command shows the two names directly and can recover a detailed failure message when the suite only tells you the file failed. Expect both to pass with zero failures. The first test supplies a message to `assert.equal`. If you get a mismatch, read the target, array and round right out of that message. If you want to see the first two draws, add `present message if round <= 2` just below the assignment to `message`, run the file again and remove the line.

![](checkpoint:pass)

Our generator is intentionally simple. The large multiplication can round in JavaScript number arithmetic, and taking a remainder can give a very uneven mix. We care that you can replay this exact sequence. How many of the twelve possible lengths do you suppose we actually drew? Write your guess. We’ll count in the checkpoint.

### Measure the work you just counted

Give yourself a time budget for one call before you look at the clock. Try 20 ms as a practice budget, or pick another and write down why. How many additions will the slow version do when `n` goes from 4,000 to 16,000 and the target is impossible?

Put this in `src/bench-window.mamba`. Each entry is at most nine. Even the whole array can’t reach ten times its length. Building the input happens outside both timers.

```mamba
grab {minSubarrayLen, minSubarrayLenSlow} from './patterns'

forEvery n from [1000, 4000, 16000]
  nums = _.times n, (i) -> i * 7919 % 10
  target = 10 * n
  start = performance.now()
  slow = minSubarrayLenSlow target, nums
  slowMs = performance.now() - start
  start = performance.now()
  fast = minSubarrayLen target, nums
  fastMs = performance.now() - start
  panic 'Expected two zeroes' if slow isnt 0 or fast isnt 0
  present "n = #{n}  slow #{slowMs.toFixed(2)} ms  window #{fastMs.toFixed(2)} ms  agree #{slow is fast}"
```

Run `npx mamba --strict src/bench-window.mamba`. Here’s one run with [`performance.now()`](https://nodejs.org/api/perf_hooks.html).

```text
n = 1000  slow 1.03 ms  window 0.04 ms  agree true
n = 4000  slow 11.77 ms  window 0.03 ms  agree true
n = 16000  slow 187.46 ms  window 0.05 ms  agree true
```

I counted 8,002,000 additions at 4,000 and 128,008,000 at 16,000 in the slow version. Four times the input, about sixteen times the additions. At 16,000 the window does just 16,000 additions and no drops. A timer can wobble even as that count rises steadily. Setup in the engine, other work and the cost of timing a very short call can all show up in those small numbers.

With my 20 ms budget the first size I measured over budget was 16,000. I can’t tell you the exact size where the slow version crossed it. I didn’t time 8,000. Which row would you add if you needed a tighter estimate? Keep your three lines and say which solution you’d ship for this workload. If none of your runs went over budget, say that.

![](checkpoint:bench)

### Check the rows as well as the answer

Run this on the page. It stands alone. The little `trace` function remembers each row, and it adds the remaining values again to check the running sum. Passing `yes` for `once` lets it play your partner’s version. Only that version may end a row still at or above the target.

Each entry in `hand` begins with `right`, the value added and the sum after adding. The final list holds every drop. Row numbers come from the positions in the list, starting at one on paper. To audit the sum, `_.reduce` adds up a fresh slice of what’s left, starting at zero even if the slice is empty.

```mamba run=checkpoint-9-3
check = (condition :: Boolean, message :: String) ->
  panic make Error "FAIL: #{message}" unless condition
  present 'PASS:', message

minSubarrayLenSlow = (target :: Int, nums :: Int[]) :: Int ->
  best = Infinity
  forEvery start in [0...nums.length]
    sum = 0
    forEvery end in [start...nums.length]
      sum += nums[end]
      if sum >= target
        best = Math.min best, end - start + 1
        bail
  if best is Infinity then 0 otherwise best

trace = (target :: Int, nums :: Int[], once = no) ->
  rows = []
  left = 0
  sum = 0
  best = Infinity
  forEvery value, right in nums
    sum += value
    addedTotal = sum
    drops = []
    while sum >= target
      size = right - left + 1
      best = Math.min best, size
      sum -= nums[left]
      left += 1
      drops.push [size, left, sum, best]
      bail if once
    rows.push [right, value, addedTotal, drops]
    direct = _.reduce nums[left..right], ((a, b) -> a + b), 0
    panic "Bad sum at #{right}" if sum isnt direct
    panic "Still qualifies at #{right}" if sum >= target and not once
  rows: rows
  answer: if best is Infinity then 0 otherwise best

values = [2, 3, 1, 2, 4, 3]
demo = trace 7, values
hand = [
  [0, 2, 2, []]
  [1, 3, 5, []]
  [2, 1, 6, []]
  [3, 2, 8, [[4, 1, 6, 4]]]
  [4, 4, 10, [[4, 2, 7, 4], [3, 3, 6, 3]]]
  [5, 3, 9, [[3, 4, 7, 3], [2, 5, 3, 2]]]
]
check demo.rows.length is hand.length, 'one row per addition'
forEvery row, i in hand
  check _.isEqual(demo.rows[i], row), "row #{i + 1} matches"
check demo.answer is 2, 'the shortest run is [4, 3]'
check trace(7, values, yes).answer is 4, 'one drop per row gives 4'

seed = 7
random = (limit :: Int) :: Int ->
  seed = (seed * 1103515245 + 12345) % 2147483648
  seed % limit

caught = 0
lengths = make Set()
forEvery round in [1..500]
  nums = _.times random(12), -> random 10
  target = 1 + random(30)
  lengths.add nums.length
  expected = minSubarrayLenSlow target, nums
  if trace(target, nums).answer isnt expected
    panic JSON.stringify {target, nums, round}
  caught += 1 if trace(target, nums, yes).answer isnt expected
  if round is 2
    check target is 27 and _.isEqual(nums, [2, 0, 6, 6]), 'round two matches the paper exercise'
check caught > 0, "500 agreements with the oracle, #{caught} misses with one drop"
present 'Lengths tested', Array.from(lengths).sort((a, b) -> a - b).join(', ')
present 'ok: checkpoint-9-3'
```

![](checkpoint:checkpoint-9-3)

Expect eleven passes, `Lengths tested 0, 1, 4, 5, 8` and `ok: checkpoint-9-3`. The one-drop version missed 114 of the 500 rounds. How close was your guess about the lengths? We didn’t see a single length of two. Even the six-day board only appears because we put it in the examples ourselves.

Try changing just the `7` in `[4, 2, 7, 4]` to `6` in the copy of the table on the page. Predict the first failing row, then run it. The answer is still two, yet the fifth row fails. Restore the seven. The extra rows and the direct sum check cost memory and work, so keep this teaching version out of the benchmark.

## Where it breaks

![](diagram:session-9-3/fig2-diagnosis)

### A word in the problem picked the pattern for you

You heard “consecutive” and chose a window. Ask whether removing the leftmost value could rescue a total that falls short. Try the target `7` and `[-3, 7]` from the board. The slow search finds a single day. Our shortcut never gets a chance to shrink. That’s a useful counterexample to extending the contract.

Now ask for the sum of **exactly two** consecutive days instead. Negative entries pose no problem. Add the incoming day and subtract the outgoing one. The size tells you when to move. Say which fact you’re relying on each time you recommend a window.

![](trace:witsFail)

### One day disappears

If `[7]` gives zero for target `7`, trace just that row. After the addition, `left` and `right` are both zero. A length of `right - left` would be zero too. Our day is inside both boundaries, so include the one. If you never enter the inner loop at all, check whether you wrote `>` where the contract says “at least.”

For a new boundary test, try `[]`, `[7]`, `[3, 4]`, `[7, 0]` and `[0, 7]` with the same target. Predict `0, 1, 2, 1, 1`. Where does the last case need the second drop?

### The programs disagree

Copy the exact input out of the message. First check the contract. If the input is legal, work it by hand and compare **both** results to yours. Try removing one item. Keep the shorter input only if it still fails in the same way. Otherwise put the item back and try a different one. Repeat until no single deletion keeps the failure.

Try a deliberate failure in your practice copy of `src/patterns.mamba`. In the fast function only, change `while sum >= target` to `if sum >= target`. Run `npx mamba --strict tests/patterns.test.mamba`. Find the first failing round of the seeded test.

![](checkpoint:round)

The 8 by itself is enough. Why did the program count two days? Put the `while` back and check both tests pass before you continue.

For instance, try your partner’s one-drop rule on `[0, 7, 0]` with target `7`. Drop the last zero from the example and the failure remains. Drop the first instead and it vanishes. `[0, 7]` fits on a sticky note. You need to record two days, drop zero, then notice you still have seven and record one day. Keep a small case like that as a regression test when you fix a real bug.

## Your turn

### Make the zero earn its place

Take `[0, 2, 0, 5]` with target `7`. Without running anything, fill the four rows and predict both answers. Which two lengths do you record on the last day? Check by adding `assert.equal solve(7, [0, 2, 0, 5]), 3` inside the second test’s loop and running `npx mamba --strict tests/patterns.test.mamba`.

The totals after adding are `0, 2, 2, 7`. Record four, drop zero and you’re still at seven. Record three and drop two. Five remain. You can’t skip the zero in the middle, so `[2, 5]` is an illegal shortcut. Remove the temporary assertion once you’ve checked it. Keep the four original examples for next session’s experiment.

Now make your own example with a target smaller than ten and a winner that touches the left or right edge. Trade it with a partner or put a sheet of paper over the worked example. Do the two searches independently. If a length surprises you, leave yourself a note about which value entered or left.

### Start your algorithm notebook

Create `ALGORITHMS.md` at the project root. Give the shortest run one entry. Use these six prompts as headings. Answer them in your own words.

| Heading | What goes underneath |
|---|---|
| Understand | Inputs, output, promises, empty case, a single day and an impossible target |
| Match | The fact about the marks that tells you when you can stop shrinking, plus an input that breaks it |
| Plan | How to try every start and what to remember between days instead |
| Implement | Names of both functions and the invariant you put above the loop |
| Review | Your six-row table, why both edges finish moving, the result of the test on the board and both answers from round two |
| Evaluate | Time and extra space for both, test results, your three measured lines, your budget and your choice |

Run the whole project once more, then check the compiled version.

```bash
npm test
npm run build
node dist/bench-window.js
```

The build uses the strict CommonJS command from 9.1. The compiled benchmark should report the same sizes with `agree true` on every line. The timings can change. If you get an import error, check that the tests reach `'../src/patterns'` and the benchmark reaches `'./patterns'`. With those extensionless imports, the source runner and compiled program can each find the matching file.

**You can go straight to the quest now.** Today’s work is one finished pair. The following exercises are for another sitting if you want more whiteboard practice.

### Optional practice with the other patterns

Add functions to `src/patterns.mamba`, include their names in `share` and add them to the `grab` in `tests/patterns.test.mamba`. Keep each exercise’s tests separate. Run `npm test` after each step. A test needing its own draws can copy the seed and `random` definition inside its own callback. Next session you’ll turn that into a reusable factory.

1. Write `lowerBound = (values :: Int[], target :: Int) :: Int ->` using the half-open interval from the table. Put the invariant above the loop. Check `([], 3)` gives 0, `([1, 3, 3, 7], 3)` gives 1 and `([1, 3, 7], 9)` gives 3. Include a target below the first item. Then run the search benchmark below. Keep the three lines.
2. For lowercase English letters, write `areAnagrams(a, b)` with a `Map`. Reject unequal lengths and stop as soon as a letter has no remaining count. Try `'listen'` with `'silent'`, `'aab'` with `'abb'` and two empty strings. Expect `yes`, `no` and `yes`. Write `areAnagramsSlow` by splitting each word into letters, sorting and joining. Compare the two on generated pairs from `'abc'`. Include rearrangements as well as unrelated pairs. Count the time and space you spend sorting.
3. Write `pairWithSum(sorted, target)` with two pointers. Return **indexes** here. The [guide’s example](/docs/hard-parts/data-structures-and-algorithms/) returns values. On `[1, 2, 3, 4, 6]` with target `6` you want `[1, 3]`. An empty input gives `nothing`. Use nested loops as an oracle for whether a pair exists. Generate numerically sorted arrays, compare existence, then check every returned pair has two distinct in-bounds indexes with the right sum. Multiple pairs can work. For a deliberate violation of the contract, try `[3, 4, 1]` with target `7`. Which move loses the valid pair?
4. Start `fibMemo = (n, memo = make Map()) ->`. Use non-negative integers through 50 for practice. Pass the **same** memo to both recursive calls. Check `fibMemo(10)` is `55` and `fibMemo(50)` is `12586269025`. Try a plain recursive `fibSlow` too. In a scratch file use `performance.now()` to time both on 30, starting with an empty memo. Keep the timing out of your tests.
5. Put the result of the `[10, 9, 1]` experiment in a comment near your sort. Give every numeric sort a numeric comparator. For single lowercase letters you can compare `a.charCodeAt(0) - b.charCodeAt(0)`. Check that the oracle still agrees.
6. Check the sources with `npx mamba --strict --cjs -c -p src/*.mamba > /dev/null`. The redirect discards the generated code, so check for a successful exit with no diagnostics. Run `npm run build` and `node dist/bench-window.js`. If you did step 1, run `node dist/bench-search.js` too. Check agreement again.

### Optional search benchmark for step 1

After you’ve exported `lowerBound`, save this as `src/bench-search.mamba`. The linear scan stops at the first qualifying value. Both searches see the same ten thousand targets at each size. If one search is off by one on Monday and off by one the other way on Tuesday, the sum of their answers could still match. Compare every position.

```mamba
grab {lowerBound} from './patterns'
grab assert from 'node:assert/strict'

linearBound = (values :: Int[], target :: Int) :: Int ->
  i = 0
  while i < values.length and values[i] < target
    i += 1
  i

forEvery n from [1000, 10000, 100000]
  values = _.times n, (i) -> i * 2
  targets = _.times 10000, (i) -> i * 7919 % (n * 2)
  start = performance.now()
  expected = (linearBound values, t forEvery t in targets)
  linearMs = performance.now() - start
  start = performance.now()
  actual = (lowerBound values, t forEvery t in targets)
  binaryMs = performance.now() - start
  assert.deepEqual actual, expected
  present "n = #{n}  linear #{linearMs.toFixed(2)} ms  binary #{binaryMs.toFixed(2)} ms  agree true"
```

Run `npx mamba --strict src/bench-search.mamba`. Each row should reach `agree true`. The two answer arrays belong to the benchmark. Each search itself uses constant extra space. A scan may compete on small inputs. What happens to each time when the array grows a hundredfold? Count how many times you can halve 100,000 before you reach one. Compare that count to walking past 100,000 entries.

## The quest

![](diagram:session-9-3/fig3-evidence)

Imagine I’m pointing at the seven in row 5 and asking why you didn’t move on. Show me the three days that still qualify. Then show me which line measures them, which test checks the final answer and what makes it safe to stop after the next drop.

Open your entry in `ALGORITHMS.md` and check it against your working files.

- `src/patterns.mamba` has both solutions and the invariant. `tests/patterns.test.mamba` checks both against the board and compares them over 500 seeded rounds. Keep the latest pass and fail totals. If your runner groups by file, keep the two names from the direct run too.
- The entry includes the six-row table with both drops on rows 5 and 6, the tested answer `2` and the second generated input with your answers from both methods. Add one sentence about the first cell you corrected, or say the table matched on the first pass.
- Keep all three lines from `src/bench-window.mamba`, the growth arguments and your decision against a stated budget. Include the search lines only if you ran that exercise.

Save the work locally. Review the list first. Keep generated files, dependencies, scratch experiments and private terminal details out of the commit.

```bash
git status --short --branch
git add src/patterns.mamba src/bench-window.mamba tests/patterns.test.mamba ALGORITHMS.md
git diff --cached --name-only
git diff --cached
```

If you also wrote the search benchmark, use `git add src/bench-search.mamba` and review the staged changes again. When only the work you intend to save is staged, commit it.

```bash
git commit -m "Check the shortest run against a slow oracle"
git status --short --branch
```

If you’re sharing your practice repository, push the reviewed commit to `mambascript-practice` using the Unit 1 workflow.

### Can you stop on seven?

Try **One click, one move** in [Kofu events and reactivity](https://kofu.codecomeup.com/docs/events/). The lesson table uses `right` for the day just added. The component keeps its right edge one position beyond that day so it can slice out the active values. Stop after seven clicks. Name the next move before you take it.

![](checkpoint:equal)

Keep going until the button stops. The sum on the screen is three. Where did the record of two come from? Step back through the last two rows in the diagram to find the pair.

![](checkpoint:end)

## Side quests

Make a two-column table for the patterns in [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/). On the left put a technique and the condition it needs. On the right put a small input that takes that condition away. For a fixed-size window, would a negative day really break the method? What if the requested width were zero and you promised a nonempty result?

## Before next session

Leave `src/patterns.mamba` and `tests/patterns.test.mamba` handy. [Trial of Patience](/learn/9-4-trial-of-patience/) opens with the best single trade. You’ll put the solutions in `src/answers.mamba` and reuse the test imports in `tests/answers.test.mamba`. You’ll give each problem its own generator and draw from a different part of the seed. Remember those five lengths.

You’ll also come back to the partner who wanted to move on at seven. Leave the `while` intact, your first notebook entry complete and `npm test` passing. Nothing needs to stay running.
