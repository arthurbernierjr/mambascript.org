---
title: Trial of Patience
subtitle: Attacking a problem you have not seen
hook: "Buy at zero and sell at nine. Easy money, until the quartermaster asks what day you sold. Can you find the best trade you could actually make?"
read: 55
artifact: "Six tested solutions in mambascript-practice, each with a slow oracle, a prediction, a loop invariant, 400 seeded comparisons and a boundary report in ALGORITHMS.md."
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/data-structures-and-algorithms/
  - /docs/basics/standard-library/
  - /docs/hard-parts/performance-and-big-o/
say:
  - "Which two days would I need to make that trade?"
  - "What can I forget about yesterday and still answer the question tomorrow?"
  - "I’ll write down what I expect before I run the test."
---

## The hook

A traveling merchant posts a price for one rune each morning. The guild kept six days of prices.

**6 · 9 · 5 · 6 · 0 · 4**

You can buy one rune and sell it on a **later** day. You can also keep your coins. Looking back over the week, how much could you have made?

“Nine,” says your partner. “Pick it up for free. Sell it for nine.”

The quartermaster slides the ledger across the desk. “Put the dates on the receipt.”

Try it. Now cover the last two days and find a receipt the quartermaster would sign. Uncover the fifth day. The rune is free. **Has your best profit changed?**

We’ll come back to that free rune three times. First with a pencil, then with two short functions, then with the very first case our test generates. Your partner from [Trial of Wits](/learn/9-3-trial-of-wits/) gets a hearing too. We still owe them a run of the window that shrinks only once.

Today, solve the trade with me and take on one new problem yourself. Schedule the other four in pairs or one at a time. You’ll have six answers by the time you open [Grand Architecture](/learn/9-5-grand-architecture/).

## The idea

### What does the receipt promise?

I can make three coins by buying at six on day one and selling at nine on day two. I can make another four by taking the free rune on day five and selling on day six. Can I claim seven?

Read “one rune” as **at most one purchase and one later sale**. That rules out combining the receipts. The quartermaster wants one number, the best profit. Dates will help us check our reasoning. The function can leave them out.

Try the smallest ledger where the dates matter. Write the answers to `[1, 5]` and `[5, 1]`. Now sort both lists. Can anyone tell which was worth four coins and which was worth zero? A clue like “lowest price” can lead you straight to a sort. A two-day example can bring you straight back.

### Give every sale a chance

Imagine it’s day four. A rune sells for six. Which earlier purchase would you most like to have made?

| Bought on | Paid | Sold on day 4 for | Profit |
|---|---|---|---|
| Day 1 | 6 | 6 | 0 |
| Day 2 | 9 | 6 | −3 |
| Day 3 | 5 | 6 | 1 |

You’d pick day three. Change today’s sale price to eight. Which purchase wins now? The same one. Every candidate earned two more coins. **For a fixed sale, the cheapest earlier purchase always wins.**

![](diagram:session-9-4/fig1-model)

We can forget most of those receipts. Keep the cheapest purchase available for tomorrow. Keep the best completed deal too. Those are different jobs. The price of five on day three helps us plan day four’s sale. It can’t take away the three coins we could have earned on day two.

### Seven lines for a blank page

In the last session the word “window” was already on the board. This time, fold a page down the middle. On the left put the seven prompts below. On the right fill in one answer at a time. Leave room for the little table you’ll draw in step five.

1. **Restate.** What comes in, what goes out and what may I change?
2. **Try two.** Work the smallest example where a wrong reading changes the answer.
3. **Go slowly.** Write a direct solution you can check by hand. Keep it as an oracle, a second way to get the answer.
4. **Find the repeat.** What did you keep looking up? Which fact lets you save that work?
5. **Defend the shortcut.** Write what’s true before each step. Walk a small case through both versions.
6. **Predict and test.** Write an answer and the mistake most likely to spoil it. Then run the examples and compare the two solutions on generated inputs.
7. **Count.** How much work and extra space does each version need? Predict what happens on a larger input before you time it.

If you get stuck on line four, go back to line three and circle the thing you did over and over. For the trade, draw a circle around the column headed “Paid.”

## The demonstration

Open `mambascript-practice`. Run `npm test` from the project root. Check that the tests from 9.3 pass and write down whether your runner lists test names or filenames. Leave `src/patterns.mamba` alone for now.

### Problem 1 · Find the best single trade

Create `src/answers.mamba`. We’ll use nonnegative safe integer prices in coins. An empty ledger and a single price both earn zero. As in [Structs and types](/docs/basics/structs-and-types/), `Int[]` describes an array of integers. We still rely on the caller to supply sensible prices and keep them in date order.

Start with this function. Read the second range aloud before you go on.

```mamba
# At most one trade. Sell on a later day. Leave prices alone.
maxProfitSlow = (prices :: Int[]) :: Int ->
  best = 0
  forEvery buy in [0...prices.length]
    forEvery sell in [buy + 1...prices.length]
      best = Math.max best, prices[sell] - prices[buy]
  best
```

“Start on the day after I bought the rune. Stop before the length.” The last buy index is already the last day. On that pass the two ends of the inner range coincide and we get no sales. Both loops leave `best` alone on an empty input. Its final value is the function’s implicit return.

On our six days, buying on day one gives five choices of sale. Day two gives four. Cover the last two rows of this table and work them out yourself.

| Buy day | Profits from each later sale, in order | Best so far, including skipping the trade |
|---|---|---|
| 1 | 3, −1, 0, −6, −2 | 3 |
| 2 | −4, −3, −9, −5 | 3 |
| 3 | 1, −5, −1 | 3 |
| 4 | −6, −2 | 3 |
| 5 | 4 | 4 |
| 6 | No later day | 4 |

We counted every legal pair exactly once. Fifteen here, `n(n − 1) / 2` in general. That’s O(n²) time with O(1) extra space. We can keep this oracle for small ledgers even if it loses every race.

### Try to beat yesterday’s record

Write the **invariant** for the next loop on your paper. Before today, `lowest` is the cheapest earlier price, or `Infinity` if there’s no earlier day. And `best` is the greatest profit already possible, including zero for skipping the trade. Read those two sentences before each price and fill in a row. The last two columns show the values **after** that day.

| Day | Price | What you can do today | lowest | best |
|---|---|---|---|---|
| 1 | 6 | First possible purchase | 6 | 0 |
| 2 | 9 | Sell for a gain of 3 | 6 | 3 |
| 3 | 5 | Remember a cheaper purchase | 5 | 3 |
| 4 | 6 | Sell for a gain of 1 | 5 | 3 |
| 5 | 0 | Remember a free purchase | 0 | 3 |
| 6 | 4 | Sell for a gain of 4 | 0 | 4 |

Stop on day five. If you wrote zero in both columns, point to the receipt you just threw away. Day one to day two still earns three. If you wrote nine under `best`, show me the day you sold. Tomorrow is the first time we can use today’s free rune.

![](trace:patienceTrade)

Finish `src/answers.mamba` by appending this function and the export. Keep the two comments immediately above the loop.

```mamba
maxProfit = (prices :: Int[]) :: Int ->
  lowest = Infinity
  best = 0
  # Before today, lowest is the cheapest earlier price (or Infinity).
  # best is the greatest profit already possible, including no trade.
  forEvery price from prices
    if price < lowest
      lowest = price
    otherwise
      best = Math.max best, price - lowest
  best

share {maxProfitSlow, maxProfit}
```

**Before the first day** there’s no purchase to choose. `Infinity` makes the first actual price cheaper. The empty deal is worth zero.

**On each day** a new low can’t beat the record as a sale. Every earlier purchase would lose money. Save the low for later and leave the record intact. Otherwise the cheapest earlier purchase gives today’s best possible sale. Keep whichever is better, that sale or the previous record. An equal price gives zero and does no harm.

**When the loop ends** every possible sale has had its chance. We’ve consumed one price per step. The function takes O(n) time and O(1) extra space. Count the two numbers it keeps, even if your paper table took a whole page.

### Pause before you press Enter

The pair table and the one-pass table both end at four. Write a prediction in `ALGORITHMS.md` under a new heading for the trade. We’ll write one test for known examples and one for generated cases. Predict how many of those two named tests will pass, which example is most likely to catch a mistake and how the work should grow when the input quadruples. Include your answer for the six-day ledger.

Here’s mine. “I expect four coins and two passing tests. If I use the week’s cheapest price for every sale, `[5, 1]` will pay me four coins I never earned. Four times the days should mean about sixteen times the pairs and four times the visits in the short version.”

Keep your original prediction even if you change your mind. Write what happened underneath once you’ve seen the results.

### Give each problem its own sequence

Remember the five lengths from 9.3? The old test asked for lengths from zero to eleven and got only `0, 1, 4, 5, 8` across 500 rounds. We’ll make two changes.

First, `seeded 7` returns a function with its own copy of the starting state. Calling `random 10` advances that state. Calling `seeded 7` again gives a fresh function starting from the beginning. That’s a [closure](/docs/hard-parts/scope-and-closures/). Start one **per test**. Put it inside the loop by mistake and you’ll do the same case 400 times.

Second, we divide by 65,536 and round down before taking the remainder. This drops the low 16 bits that gave us so little variety. The multiplication can still round in JavaScript’s number arithmetic. We want a sequence we can replay and inspect. We’ll measure its coverage in a moment.

Create `tests/answers.test.mamba`. The two imports at the top should look familiar. `_.times` from the [standard library](/docs/basics/standard-library/) calls our price function once per requested day. We draw the length first, then all the prices.

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {maxProfitSlow, maxProfit} from '../src/answers'

seeded = (seed) -> (limit :: Int) :: Int ->
  seed = (seed * 1103515245 + 12345) % 2147483648
  Math.floor(seed / 65536) % limit

test 'one trade, later sale or no deal', ->
  forEvery solve from [maxProfitSlow, maxProfit]
    assert.equal solve([]), 0
    assert.equal solve([5]), 0
    assert.equal solve([1, 5]), 4
    assert.equal solve([5, 1]), 0
    assert.equal solve([5, 5]), 0
    assert.equal solve([6, 9, 5, 6, 0, 4]), 4
  return

test 'one trade agrees over 400 rounds', ->
  random = seeded 7
  forEvery round in [1..400]
    prices = _.times 2 + random(5), -> random 10
    if round is 1
      assert.deepEqual prices, [6, 9, 5, 6, 0, 4]
    message = JSON.stringify {round, prices}
    slowInput = prices[..]
    fastInput = prices[..]
    assert.equal maxProfit(fastInput), maxProfitSlow(slowInput), message
    assert.deepEqual slowInput, prices, message
    assert.deepEqual fastInput, prices, message
  return
```

`prices[..]` copies the whole array. Each function gets a fresh ledger, and the original is still there when we check for changes. `assert.equal` works for the profit. `assert.deepEqual` checks the contents of the arrays. The final `return` in each test keeps the loop from quietly collecting a list of results.

Run the file directly, then run the suite.

```bash
npx mamba --strict tests/answers.test.mamba
npm test
```

![](checkpoint:pass)

Check the two names in the direct run. If the suite lists filenames, you added one file. It can keep showing the same pass count as you add more tests to that file. Compare the direct result with your prediction. Tell me which line checks the answer on paper and which one checks that we drew the expected ledger.

### Count the ledgers

Try the standalone checkpoint on this page. How many different arrays would you expect from 400 rounds? Could one of them be empty? Could all of them have different prices on day one?

The `Set` holds a string for each different ledger. Two arrays with the same numbers can still be two separate objects. Writing each as the same JSON string lets us count the contents once. In `counts`, slot zero stands for length two, slot one for length three and so on.

```mamba run=checkpoint-9-4
# At most one trade. Sell on a later day. Leave prices alone.
maxProfitSlow = (prices :: Int[]) :: Int ->
  best = 0
  forEvery buy in [0...prices.length]
    forEvery sell in [buy + 1...prices.length]
      best = Math.max best, prices[sell] - prices[buy]
  best

maxProfit = (prices :: Int[]) :: Int ->
  lowest = Infinity
  best = 0
  # Before today, lowest is the cheapest earlier price (or Infinity).
  # best is the greatest profit already possible, including no trade.
  forEvery price from prices
    if price < lowest
      lowest = price
    otherwise
      best = Math.max best, price - lowest
  best

seeded = (seed) -> (limit :: Int) :: Int ->
  seed = (seed * 1103515245 + 12345) % 2147483648
  Math.floor(seed / 65536) % limit

random = seeded 7
counts = [0, 0, 0, 0, 0]
distinct = make Set()
forEvery round in [1..400]
  prices = _.times 2 + random(5), -> random 10
  key = JSON.stringify prices
  counts[prices.length - 2] += 1
  distinct.add key
  slow = maxProfitSlow prices
  fast = maxProfit prices
  panic "Mismatch on #{key}" if slow isnt fast
  if round is 1
    panic 'Check the first draw' unless key is '[6,9,5,6,0,4]' and fast is 4
  present "Round #{round}  #{key} -> #{fast}" if round <= 3

present "Lengths 2 to 6  #{counts.join ', '}"
present "#{distinct.size} distinct arrays in 400 rounds"
panic 'Check the draw order' unless _.isEqual counts, [64, 99, 83, 61, 93]
panic 'Check the distinct inputs' if distinct.size isnt 376
present 'PASS: both answers agree in all 400 rounds'
present 'ok: checkpoint-9-4'
```

![](checkpoint:checkpoint-9-4)

I got 64 two-day ledgers, 99 three-day ledgers, 83 four-day ledgers, 61 five-day ledgers and 93 six-day ledgers. All five lengths turned up. Only 376 arrays were distinct. There are just ten possible prices on day one.

The expression `2 + random(5)` rules out zero and one day before the first draw. Keep those two boundary cases in the named test. Four hundred agreements tell you what we checked. The argument about the cheapest earlier purchase explains why the shortcut works beyond those checks.

### Put a price on the extra work

Set a time budget for one call. I’ll keep the 20 ms practice budget from 9.3. Put this in `src/bench-profit.mamba`. The prices follow the same pattern for both functions. We make them outside the timers.

```mamba
grab {maxProfitSlow, maxProfit} from './answers'

forEvery n from [1000, 4000, 16000]
  prices = _.times n, (i) -> i * 7919 % 1000
  start = performance.now()
  slow = maxProfitSlow prices
  slowMs = performance.now() - start
  start = performance.now()
  fast = maxProfit prices
  fastMs = performance.now() - start
  panic "Mismatch at #{n}" if fast isnt slow
  present "n = #{n}  slow #{slowMs.toFixed(2)} ms  fast #{fastMs.toFixed(2)} ms  agree #{slow is fast}"
```

Run `npx mamba --strict src/bench-profit.mamba` and save your three lines. Here’s one run.

![](checkpoint:bench)

At 4,000 days I count 7,998,000 legal pairs. At 16,000 I get 127,992,000. I measured about 25 ms and 422 ms for the slow version. My first measured size over budget was 4,000. We know very little about 3,999 from this run.

The faster function visits 4,000 and 16,000 prices. My times were 0.23 ms and 0.66 ms. I can explain the exact factor of four in visits. Timing one very short call also picks up noise from the machine and the runtime. Did any of your sizes cross your budget? Which size would you measure next?

## Where it breaks

### A bargain that requires time travel

![](diagram:session-9-4/fig2-diagnosis)

For `[9, 0, 4]`, sorting gives `[0, 4, 9]`. Subtracting the ends gives nine. On the real dates only the free rune can earn a profit, and it earns four.

Try shrinking this failure. Remove the four. We still disagree on `[9, 0]`. Remove either remaining day and the disagreement disappears. That’s a useful case to keep. With a longer input, try removing one element at a time and keep a shorter input whenever **it still fails**. If one deletion makes it pass, try another. Preserve the problem’s rules as you go.

### Give your partner the keyboard

Open `src/patterns.mamba` from 9.3. Make sure your working window is saved. Change just `while sum >= target` to `if sum >= target` in the fast function. On day five of the guild’s tally you’ll stop at exactly seven. Predict the final length. Then run the file directly so you can read the first failing round even if the suite only reports a filename.

```bash
npx mamba --strict tests/patterns.test.mamba
```

![](checkpoint:broken)

Two tests fail. The first disagreement in the generated test is round four, target `5`, with `[0, 8, 4, 0, 0, 6, 0, 2]`. Cover everything after the eight. On `[0, 8]` the first drop removes a zero. Eight marks remain. A second measurement would give one day. Your partner’s loop reports two. The other failure is the six-day tally from last session, four days against the correct two.

Put the `while` back **now**. Run the direct command again and then `npm test`. Check both are green before you change anything else.

What if the loop is correct and the inputs break its promise? Put this in a temporary `check-window.mamba` at the project root.

```mamba
grab {minSubarrayLen, minSubarrayLenSlow} from './src/patterns'

present minSubarrayLen 4, [2, 3, -5, 4]
present minSubarrayLenSlow 4, [2, 3, -5, 4]
```

Run `npx mamba --strict check-window.mamba`. I get `2` and `1`. After the fast loop finds `[2, 3]` it drops the two. It later carries `3, -5, 4` for a total of two and never looks at the four alone. A negative day lets a shorter suffix have a larger sum. Add this counterexample to the window entry in `ALGORITHMS.md` and set the scratch file aside.

### Two correct numbers can hide a broken promise

Imagine a function that pushes all the zeroes to the end of `[0, 1, 0, 3, 12]`. You check that the result has length five and ends with two zeroes. Your partner hands back `[12, 3, 1, 0, 0]`. Both checks pass. What did you forget to ask for?

Write “keep the nonzero values in their original order” in your own words. Check the whole result. In a moment you’ll have to decide **where** to look for that result too.

## Your turn

### Problem 2 · Have we seen this rune?

The guild issues each rune a number. A clerk reads you the numbers one at a time. Return `yes` as soon as you know two different positions carry the same number. Return `no` if you reach the end without a match. Leave the list alone.

Try `[1, 2, 3, 1]`. At what point can you give the clerk a definite answer? How early could you say `no` on `[1, 2, 3]`? Work `[]`, `[2]`, `[2, 2]` and `[2, 3]` too.

Cover the next paragraph for five minutes. Write the first three lines of your notebook entry. Put `containsDuplicateSlow` in `src/answers.mamba`. A pair of positions should feel familiar after the trade. Force yourself to say why the second position starts **after** the first.

Back? Underline the question you asked about each new number. If you asked “Have I seen this one?” try the structure you used to check membership in [Trial of Blades](/learn/9-2-trial-of-blades/). If you’d rather start with another idea, try it. Make a prediction and put the invariant above the loop in `containsDuplicate`. Export the two functions together, just as you did with the trade.

Add `grab {containsDuplicateSlow, containsDuplicate} from '../src/answers'` beside the other imports. Write one named test with the five examples above. Check both versions. For the second test, start a fresh `random = seeded 7` and draw `nums = _.times random(9), -> random 7` inside a loop over `[1..400]`. Compare the two Boolean answers with `assert.equal` and pass `JSON.stringify {round, nums}` as the message. Use the two copies from the trade test to check that the input stayed the same.

My first draw is `[6, 3, 5, 4, 1, 0, 5]`. Cover the final `5` with your thumb. Now reveal it. Which earlier position settles the answer? What would happen if you marked each number as seen **before** checking it?

Run `npx mamba --strict tests/answers.test.mamba`. You should now have four named passes. Run `npm test` too. Keep one sentence about the first boundary you missed. If you missed none, list the examples you tried before the generated run.

### Stop after two problems

Finish today’s three entries in `ALGORITHMS.md`. The window already has one. Add the trade and the duplicate check using the seven prompts. Include each hand table, a prediction and its result, the invariant, the boundary report and the cost of both versions. For each, choose a budget in milliseconds, comparisons or extra storage. Name the first measured size over it, or estimate a size from your count and label it an estimate.

For example, if every rune is different, a pair check on 1,000 numbers needs 499,500 comparisons. How many on 2,000? Would you let a clerk do a million comparisons? How much space would you need to spare to avoid making them?

Add a **Scheduled** section. Put “Trade and duplicate check complete. Four problems scheduled.” at the top once that’s true. Write a date for each of the four problems below. Try one or two per sitting. Do the checks under **The quest** before you close the editor today. Come back here on your first scheduled date.

### When you come back

Start each problem with a fresh notebook page and the same seven prompts. Append both functions to `src/answers.mamba`, export the pair and import them in `tests/answers.test.mamba`. For each problem write one test of known examples and a second test with its own generator and 400 comparisons. Run the file directly after every pair. You’ll see six, eight, ten and finally twelve named passes as you go.

### Problem 3 · Merge two sorted lists

The quartermaster brings two lists of rune numbers. Each is already in increasing order, with ties allowed. Return one new sorted list with every rune, including repeats. Leave both inputs untouched.

Work `mergeSorted([2, 10], [2, 9])` on paper. I get `[2, 2, 9, 10]`. Now put `[5]` on the left and `[1, 2]` on the right. Which list runs out first? Where does the five go? Try each list empty and then both empty.

For `mergeSortedSlow`, concatenate the lists and sort the result with a numeric comparison. Imagine two fingers on the first unread numbers. Before you move either one, which of those two numbers could you safely write next? What fact about every number **behind** that one makes it safe? Write the answer beside your invariant for `mergeSorted`.

For your generated test, start a new `seeded 7`. Define `draw = -> _.times(random(9), -> random 15).sort (a, b) -> a - b`. Call `draw()` twice per round. Compare whole answers with `assert.deepEqual`. Keep copies so you can check that both inputs stayed put. In your cost argument, count both lists and separate the space for the required result from the work of producing it.

### Problem 4 · Move zeroes to the end

Move the zeroes in `[0, 1, 0, 3, 12]` to the back. The caller must see `[1, 3, 12, 0, 0]` in **that same array**. Keep every other number in its original order. Use constant extra space in `moveZeroes`. Use ordinary integer zero throughout these exercises, leaving signed negative zero outside the problem.

First write `moveZeroesSlow`. You can afford a spare list here. Collect the nonzero numbers, then copy them back and fill the other slots with zero. Both functions should change their argument and finish with a bare `return`. The result lives in the caller’s array. Comparing two `Void` return values would tell you nothing about it.

On paper, put one finger on the number you’re reading. Put the other where the next nonzero belongs. After reading `0, 1, 0, 3`, what belongs in the first two slots? Can the writing finger ever reach past the reading finger? Explain why before you write the loop.

Test empty, single, all-zero and no-zero lists alongside the worked example. For the second test, add the imports for the two functions and use this pattern. Negative numbers are ordinary values here.

```mamba
test 'moving zeroes agrees over 400 rounds', ->
  random = seeded 7
  forEvery round in [1..400]
    nums = _.times random(9), -> random(5) - 2
    expected = nums[..]
    actual = nums[..]
    moveZeroesSlow expected
    moveZeroes actual
    assert.deepEqual actual, expected, JSON.stringify {round, nums}
  return
```

Which version needs a spare list? If both take linear time, what exactly did you improve? Include that answer in your notebook.

### Problem 5 · Close the right bracket

A spell may contain only `()`, `[]` and `{}` pairs. They can nest or sit side by side. An empty spell passes. Any other character fails. `isBalanced('([]{})')` should give `yes`. `isBalanced('([)]')` should give `no`, even though the counts match.

Work `([)]` one character at a time. After `([`, put your pencil on the opener that has to close next. What do you need to remember about the other one?

For `isBalancedSlow`, erase adjacent matching pairs until a whole pass changes nothing. Check whether anything remains. Every nonempty balanced spell has an innermost pair. Erasing one leaves a balanced spell, and inserting one back into a balanced spell keeps it balanced. That’s why this makes a useful oracle. For `isBalanced`, try your stack from 9.2 or use an array with `push` and `pop`.

Check an extra closer, an opener left at the end, a crossed pair, a valid nested spell, the empty string and a stray letter. Generate cases with `s = _.times(random(9), -> '()[]{}x'[random(7)]).join ''`. Give this test its own `seeded 7` too. How often do you get a nonempty valid spell?

I counted 35 empty strings. Only two other draws passed, and both were `()`. Without our handwritten cases the test would never see a successful match inside another pair. Add `[{}]` and `()[]` and explain what each one checks.

### Problem 6 · Rotate the watch

Five guards stand in order `[1, 2, 3, 4, 5]`. Every turn the last guard moves to the front. After two turns the order should be `[4, 5, 1, 2, 3]`. Change the original array in place. `k` is a nonnegative safe integer. The watch can be empty. The fast version should use constant extra space.

For the oracle, call `pop` and `unshift` once per turn on a nonempty array. Keep `k` small for this version. Record both turns by hand. For `rotateRight`, divide the line into the group that stays behind and the group that will move to the front. Reverse the whole line. Where did the two groups land? Which way is each one facing?

| Move | Line |
|---|---|
| Start | `[1, 2, 3, 4, 5]` |
| Reverse the whole line | `[5, 4, 3, 2, 1]` |
| Reverse the first two | `[4, 5, 3, 2, 1]` |
| Reverse the other three | `[4, 5, 1, 2, 3]` |

Seven turns have the same effect here as two. For a nonempty line use `shift = k % nums.length`. Handle an empty line first because `k % 0` gives `NaN`. Also try no turns, a full circuit, one guard and a turn count larger than the line.

Give the test its own `seeded 7`. In each round draw `nums = _.times random(9), -> random 10`, then `k = random 17`. Adapt the test for moving zeroes. Call `rotateRightSlow expected, k` and `rotateRight actual, k`, and include `k` in the failure message.

What happens if you write `expected = nums` and `actual = nums`? Walk through both calls with the five guards. After the first call the second one starts with guard four at the front. Even if the second function does nothing at all, comparing the arrays will pass. You gave two names to the same line of guards.

![](trace:patienceCopies)

With two independent copies, a function that does nothing leaves guard one at the front, while the oracle puts guard four there. Your test can finally tell them apart.

### Answer key · compare after your own attempt

Compare one pair at a time with `src/answers.mamba`. If yours differs, look for an input where the difference matters. Keep your version if you can defend the result and the costs. These pairs follow the trade functions in the same file. Each `share` adds two names. Bring the matching pair into your test file with `grab`.

**Duplicates.** In the worst case the pair scan checks every pair, O(n²) time and O(1) extra space. A set holds at most n numbers, giving expected O(n) time and O(n) extra space with ordinary hash lookups.

```mamba
containsDuplicateSlow = (nums :: Int[]) :: Boolean ->
  forEvery i in [0...nums.length]
    forEvery j in [i + 1...nums.length]
      return yes if nums[i] is nums[j]
  no

containsDuplicate = (nums :: Int[]) :: Boolean ->
  seen = make Set()
  # seen holds exactly the values before this position.
  forEvery n from nums
    return yes if seen.has n
    seen.add n
  no

share {containsDuplicateSlow, containsDuplicate}
```

**Merge.** Let n count all the numbers on both lists. Budget O(n log n) for a typical comparison sort, though the built-in sort’s actual work and scratch space depend on the engine. Both functions return O(n) numbers. The walk takes O(n) time and O(1) space besides its output. A tie goes to the left list first. With equal numbers you won’t see that choice, but with labeled records you could.

```mamba
mergeSortedSlow = (a :: Int[], b :: Int[]) :: Int[] ->
  a.concat(b).sort (x, y) -> x - y

mergeSorted = (a :: Int[], b :: Int[]) :: Int[] ->
  out = []
  i = 0
  j = 0
  # out holds the first i + j values in order.
  while i < a.length or j < b.length
    if j is b.length or (i < a.length and a[i] <= b[j])
      out.push a[i]
      i += 1
    otherwise
      out.push b[j]
      j += 1
  out

share {mergeSortedSlow, mergeSorted}
```

**Zeroes.** Both versions take O(n) time. The oracle stores up to n spare values. The write index needs O(1) space. `kept[i] ? 0` supplies zero once we’ve exhausted the spare list.

```mamba
moveZeroesSlow = (nums :: Int[]) :: Void ->
  kept = (n forEvery n in nums when n isnt 0)
  forEvery i in [0...nums.length]
    nums[i] = kept[i] ? 0
  return

moveZeroes = (nums :: Int[]) :: Void ->
  write = 0
  # Everything before write is the nonzero part read so far, in order.
  forEvery n from nums
    if n isnt 0
      nums[write] = n
      write += 1
  while write < nums.length
    nums[write] = 0
    write += 1
  return

share {moveZeroesSlow, moveZeroes}
```

**Brackets.** On deeply nested input the oracle can make a linear number of passes over shrinking strings. Budget O(n²) work and O(n) live string space when each pass scans and copies. The stack takes O(n) time and up to O(n) space. A closing character must be recognized and match the last opener. A final check catches any openers still waiting.

```mamba
isBalancedSlow = (s :: String) :: Boolean ->
  loop
    next = s.replace('()', '').replace('[]', '').replace('{}', '')
    bail if next is s
    s = next
  s is ''

isBalanced = (s :: String) :: Boolean ->
  openFor = {')': '(', ']': '[', '}': '{'}
  stack = []
  # stack holds the unmatched openers, newest last.
  forEvery ch from s
    if ch in ['(', '[', '{']
      stack.push ch
    otherwise
      return no unless openFor has ch
      return no if stack.pop() isnt openFor[ch]
  stack.length is 0

share {isBalancedSlow, isBalanced}
```

**Rotation.** For a nonempty line, each front insertion can move n entries. Budget O(kn) work for k turns, with O(1) auxiliary values. The three reversals touch each position a bounded number of times, O(n) work and O(1) extra space. The helper’s bounds include both ends. When `shift` is zero, the middle call has nothing to do and the last reversal undoes the first.

```mamba
rotateRightSlow = (nums :: Int[], k :: Int) :: Void ->
  return if nums.length is 0
  forEvery i in [0...k]
    nums.unshift nums.pop()
  return

rotateRight = (nums :: Int[], k :: Int) :: Void ->
  return if nums.length is 0
  shift = k % nums.length
  reverse = (left, right) ->
    # The outer pairs in this range have already traded places.
    while left < right
      [nums[left], nums[right]] = [nums[right], nums[left]]
      left += 1
      right -= 1
    return
  reverse 0, nums.length - 1
  reverse 0, shift - 1
  reverse shift, nums.length - 1
  return

share {rotateRightSlow, rotateRight}
```

## The quest

![](diagram:session-9-4/fig3-evidence)

At the end of **each sitting**, make sure `src/patterns.mamba` still uses `while`. Run these commands from the root of `mambascript-practice`.

```bash
npx mamba --strict tests/answers.test.mamba
npm test
npx mamba --strict --cjs -c -p src/*.mamba tests/*.mamba > /dev/null
npx mamba --strict --cjs -c -o dist src/*.mamba
node dist/bench-profit.js
```

The first command should report two named tests per completed problem and zero failures. Each generated test runs at least 400 rounds. The suite should still pass. The third command checks the sources and tests, sending the compiled text out of view. Look for any errors before you continue. The compiled benchmark should print `agree true` three times.

| When | What to keep |
|---|---|
| Today | Four named passes in the answers file, the suite result, three trade timings beside the window timings, three notebook entries and four dated plans |
| After each later sitting | Two more tests per problem, the suite result, an entry with all seven answers and “done” beside each completed date |
| At the finish | Six solution pairs, twelve named passes in the answers file, at least 2,400 generated comparisons there and seven notebook entries including the window |

Open a notebook entry at random. Can you point to the example that settled the meaning of the question? Show me the prediction you wrote before running anything. Show me the invariant in the code, the hand table, the cost of each version and the first boundary the generated test caught, or the boundaries you’d already checked. If you also measured search in 9.3, keep those lines with the earlier timings.

Review what you’re saving. Leave out the temporary window check, generated files, dependencies and private terminal details.

```bash
git status --short --branch
git add src/answers.mamba src/bench-profit.mamba tests/answers.test.mamba ALGORITHMS.md
git diff --cached --name-only
git diff --cached
```

When the staged changes match your work, commit them. Use a message that describes the problems you finished. Here’s one for today.

```bash
git commit -m "Check one trade and duplicate runes against slow oracles"
git status --short --branch
```

If you’re sharing your practice repository, push the reviewed commit to `mambascript-practice` using the Unit 1 workflow.

## Side quests

Return to the two-column table from the last side quest, or start one with [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/). Choose one rule you used today. On the left, write the words in the question that made it safe. On the right, change one word and find an example where the old answer fails.

Try this change to the receipt. The guild now requires **exactly** one trade and promises at least two days of prices. How much do you earn on `[5, 1]`? Which line in each version of `maxProfit` quietly gave you permission to walk away?

### Can you buy today and keep yesterday’s record?

Try **What did the cheapest day earn?** in [Kofu components](https://kofu.codecomeup.com/docs/components/#trade-days). Press **Next day** four times. You’ve reached a price of zero. Cover the profit line with your thumb. What number should still be there?

![](checkpoint:low)

Advance once. If the button stops here, which two days would you circle on the receipt?

![](checkpoint:gain)

Now read **Before you believe a fast trade** in [Performance and Big O](/docs/hard-parts/performance-and-big-o/). For eight prices, how many possible pairs did you avoid visiting?

## Before next session

Finish the scheduled problems before moving on. Close the practice project with the original window restored, the tests passing and your notebook saved. Nothing needs to stay running.

Open the capstone repository from Unit 8. Have `docs/product-spec.md` and `docs/user-stories.md` handy. In [Grand Architecture](/learn/9-5-grand-architecture/) you’ll write `docs/system-design.md`. Reread the budget decisions in `COMPLEXITY.md` and `ALGORITHMS.md` first. Suppose a tutor marks Finch’s lesson Paid in two tabs. How many requests reach the server? How many payments should the ledger record?
