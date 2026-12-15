---
title: Sparring Grounds
subtitle: Jest, unit tests and the red-green-refactor loop
hook: "Sera’s refund reads $-5.50. Bran points at eight passing tests. Which of those tests could have caught the mistake?"
read: 60
artifact: "A local testing-dojo repository with a failing receipt, the repair, a refactor, a matcher sheet and a coverage check you’ve seen fail"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/testing-with-jest/
  - /docs/basics/modules/
say:
  - "Put your finger on the two characters you want to trade places."
  - "Did the test get far enough to print what it received?"
  - "I’ve got every line covered. Can you still hand me a bad receipt?"
---

## The hook

Sera slides a receipt across the counter.

> Refund for lamp oil   $-5.50

“Put the minus sign first,” she says. “Like this.   -$5.50.”

Bran runs the shop’s tests again. All eight pass. He’s willing to run them a third time if that would help.

I’ll give you those eight tests. Find the one that could settle the argument. Then write the one you wish you’d found.

You can do this on your laptop even if you rehearsed all of Unit 6 on paper. Leave both hall projects closed. You need no account, server or database. If you’re reading on a phone, predict the two bad receipts and run the checkpoint here. Save the Jest runs for a terminal.

## The idea

### Who could see the mistake?

You can ask whether splitting a bill of ten between two people gives five. You can also ask whether the receipt prints `$5.00`. The first question takes two numbers and returns a number. What kind of value would let you check the dollar sign?

A **unit test** can call the printing function directly. Give it an amount. Compare the returned string with the exact label Sera asked for. That comparison is an **assertion**. A **test runner** like Jest finds the tests, runs them and reports which assertions failed.

![](diagram:session-7-1/fig1-model)

In [The Guild Hall](/learn/4-15-the-guild-hall/) you wrote down what happened when Ivo asked for Sera’s letter. A small function can decide whether two IDs match. It can’t tell you whether the route ever asks. We’ll send a real request in an **integration test** next session. In 7.3 a **browser test** will tell us what the person using the page can see. That’s the point of the testing pyramid. Keep lots of quick checks close to the rule and follow a few important journeys all the way through.

![](trace:dojoClaims)

### What would count as red?

Write the expected label before you write the formatter. Run the test. If the runner stops because it can’t find a file, you’ve learned something about the folder. Keep going until it can show you **the wrong label**.

That’s **red**. Now make a small change that gets the right result, **green**. Then **refactor**, improving the code while keeping the same promises. Rerun the tests after each change. That order is called **test-driven development**, or TDD.

## The demonstration

### Find the eight witnesses

Use Bash on the laptop. Check `node --version` for Node 24 and `npm view mambascript@2.0.3 version` for `2.0.3`. If you can’t get this compiler yet, do the checkpoint and mark terminal results unverified. Use a fresh folder beside your hall projects. Stop if that name is taken.

```bash
mkdir -p ~/projects
mkdir ~/projects/testing-dojo && cd ~/projects/testing-dojo
```

Check `pwd` ends in `testing-dojo`. Install the same version of Jest we’ll use for the route tests. `--save-dev` puts the test tool in the project’s development dependencies.

```bash
git init
mkdir utils
printf 'node_modules/\ncoverage/\n.env\n' > .gitignore
npm init -y
npm pkg set type=commonjs
npm install --save-exact mambascript@2.0.3
npm pkg set overrides.glob=14.0.6 overrides.minimatch=11.0.13
npm install --save-dev --save-exact jest@30.5.2
npm pkg set scripts.test='jest --runInBand'
npm pkg set scripts.test:watch='jest --watchAll --runInBand'
npm pkg set scripts.test:coverage='jest --runInBand --coverage --no-cache'
```

`npm pkg set` edits `package.json` for you. The two `overrides` pin the tools that match file names against patterns like `*.test.mamba`. `--runInBand` runs the files in one process. Save this [Jest configuration](https://jestjs.io/docs/configuration) in `jest.config.cjs` at the project root. It’s JavaScript because Jest needs these instructions before it can read any MambaScript.

```js
module.exports = {
  testEnvironment: 'node',
  moduleFileExtensions: ['mamba', 'js', 'json', 'node'],
  transform: { '\\.mamba$': 'mambascript/jest' },
  testMatch: ['<rootDir>/**/*.test.mamba', '<rootDir>/**/*.spec.mamba'],
  collectCoverageFrom: ['utils/**/*.mamba', '!utils/**/*.test.mamba', '!utils/**/*.spec.mamba'],
  coverageThreshold: {
    global: { statements: 90, branches: 80, functions: 90, lines: 90 }
  }
}
```

Read `testMatch` first. Files ending in `.test.mamba` or `.spec.mamba` contain tests. `transform` tells Jest how to compile each MambaScript file it loads, including the code under test. The last two settings apply when we ask for coverage. We’ll try them shortly.

Save `utils/math.mamba`. What should happen if nobody shows up to split the bill?

```mamba
add = (a :: Number, b :: Number) -> a + b
subtract = (a :: Number, b :: Number) -> a - b
multiply = (a :: Number, b :: Number) -> a * b

divide = (a :: Number, b :: Number) ->
  panic make Error 'Cannot divide by zero' if b is 0
  a / b

share {add, subtract, multiply, divide}
```

Save `utils/math.test.mamba` beside it. Read one check aloud. “I expect dividing ten by two to give five.”

```mamba
grab {add, subtract, multiply, divide} from './math.mamba'

describe 'math', ->
  it 'adds two prices', ->
    expect(add 2, 3).toBe 5
  it 'adds two debts', ->
    expect(add(-1, -1)).toBe -2
  it 'keeps the total when adding zero', ->
    expect(add 5, 0).toBe 5
  it 'subtracts a payment', ->
    expect(subtract 10, 4).toBe 6
  it 'prices four packs of three', ->
    expect(multiply 4, 3).toBe 12
  it 'charges nothing for zero packs', ->
    expect(multiply 0, 3).toBe 0
  it 'splits a bill in two', ->
    expect(divide 10, 2).toBe 5
  it 'refuses a split between zero people', ->
    expect(-> divide 10, 0).toThrow /Cannot divide by zero/
```

Run `npm test -- --verbose`. The second pair of dashes passes the option along to Jest. Find the group called `math`, eight test names and `Tests: 8 passed, 8 total`.

- `describe` groups the checks. Its callback runs while Jest is collecting tests.
- `it` registers a name and a function to run later. You’ll also see it spelled `test`.
- `expect` takes the value you got. A **matcher** like `toBe` compares it with the value you predicted.

MambaScript returns the last expression. End a synchronous test with a matcher or a bare `return`. Ending with `receipts.push label` would return a number, which Jest won’t accept as a test result.

Take the arrow out of the last assertion. Leave `expect(divide 10, 0).toThrow /Cannot divide by zero/`. Predict what Jest will print, then run `npm test`.

The words are right and the test fails. Why? The call throws while you’re still preparing the argument to `expect`. Put the arrow back. Now Jest gets a function it can call and catch. Get all eight passing again.

Which check even looks at a receipt? Bran could run this file all night.

### Write Sera’s half of the argument

Save `utils/currency.test.mamba`. We’re practicing how a few ordinary numbers should look on a US receipt. The amounts are in dollars. We won’t do accounting or settle rounding rules here.

```mamba
grab {formatCurrency} from './currency.mamba'

describe 'formatCurrency', ->
  it 'shows two decimal places', ->
    expect(formatCurrency 10).toBe '$10.00'
  it 'keeps the cents', ->
    expect(formatCurrency 9.99).toBe '$9.99'
  it 'shows a zero balance', ->
    expect(formatCurrency 0).toBe '$0.00'
  it 'puts the sign first', ->
    expect(formatCurrency(-5.5)).toBe '-$5.50'
  it 'groups thousands', ->
    expect(formatCurrency 1000).toBe '$1,000.00'
```

Run `npm test`. Look for `Cannot find module './currency.mamba'`. Did you get a received value? How many of the five new tests actually ran?

Give Jest something to call. Save this first attempt as `utils/currency.mamba`.

```mamba
formatCurrency = (amount :: Number) :: String ->
  "$#{amount.toFixed 2}"

share {formatCurrency}
```

`toFixed` gives us two decimal places. We’ve put a dollar sign in front of whatever it returns. Write down all five labels. Circle the two where you think Sera will send you back to the counter.

### Red

Run `npm test -- --noStackTrace`. This [reporting option](https://jestjs.io/docs/cli) leaves out the call stack so the differences are easy to see.

![](checkpoint:red)

Find `puts the sign first`. Read `Expected` from your test, then `Received` from the function. Slide the minus sign one place to the left. What’s still wrong with the thousand-dollar receipt?

You should have **2 failed, 11 passed, 13 total**. Keep a cropped `red-run.png` in private notes showing the two pairs and the count. Leave out prompts, names and paths. You can also record the two pairs as plain text.

### Green

Replace `utils/currency.mamba`. Keep all thirteen tests exactly as they are.

```mamba
formatCurrency = (amount :: Number) :: String ->
  options = {style: 'currency', currency: 'USD'}
  amount.toLocaleString 'en-US', options

share {formatCurrency}
```

Run `npm test`. Find **13 passed, 13 total**. The [currency options](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat) give the formatter the currency and a locale, the regional convention for writing it. We chose `en-US` explicitly so the result doesn’t depend on your laptop’s default.

### Refactor

What stays the same across a hundred receipts? The currency and locale. Build a formatter once when the module loads. Use it on each amount. Replace the same file.

```mamba
dollars = make Intl.NumberFormat 'en-US', {style: 'currency', currency: 'USD'}

formatCurrency = (amount :: Number) :: String ->
  dollars.format amount

share {formatCurrency}
```

Run `npm test` again. Still thirteen. Look back at your test names. Did any of them need to know whether you built the formatter once or a hundred times?

Try a change Sera **would** care about. Replace `dollars.format amount` with `dollars.format Math.abs(amount)`. Predict which label loses a character. Run `npm test -- --noStackTrace`, find the single failure, restore the line and run again. A test that catches a lost minus sign might still miss other mistakes.

### Can a bad receipt have full coverage?

Run `npm run test:coverage`. Read across `All files`. The **statements** column counts instructions reached. **Branches** count paths through decisions, **functions** count bodies entered and **lines** count executable lines reached. The percentages tell you how much of each ran.

![](checkpoint:coverage)

On this two-module example we saw 100 in all four columns. Bring back the `Math.abs` mistake for one run. Predict what will happen to the percentages and what will happen to the tests. Run coverage, compare, then repair and rerun. You can execute every line while printing the wrong sign.

One detail matters in this setup. With MambaScript 2.0.3 and Jest 30.5.2 we saw **13 passes and zero coverage** when a coverage run reused files from a previous ordinary run. Our `test:coverage` command uses `--no-cache` so Jest compiles fresh with the extra counting code. Use that command before chasing missing tests. The report and stack can also point at lines of generated JavaScript. Look up the test by name if the line looks wrong.

![](checkpoint:cached)

![](trace:dojoCounts)

Now check the floor we set in `coverageThreshold`. Change `describe 'math'` to `describe.skip 'math'`. Run `npm run test:coverage`, then immediately run `echo $?` in Bash. The five receipt tests pass. The eight math checks were skipped. `collectCoverageFrom` includes the utility modules, with `!` patterns to leave out the tests. Look for a missed threshold and a nonzero exit status. Remove `.skip`. Run coverage again, then `echo $?`. Expect zero. Stop here if any tests are still skipped.

### Try the receipts on this page

This model gives two formatters the same three receipts. It runs here without Jest and knows nothing about the files on your laptop. Predict the two counts before you press Run.

```mamba run=checkpoint-7-1
predict = (format) ->
  failures = []
  forEvery [amount, label] in [[10, '$10.00'], [-5.5, '-$5.50'], [1000, '$1,000.00']]
    actual = format amount
    if actual isnt label
      present "Expected #{label}, received #{actual}"
      failures.push amount
  failures

plain = (amount) -> "$#{amount.toFixed 2}"
dollars = make Intl.NumberFormat 'en-US', {style: 'currency', currency: 'USD'}
fixed = (amount) -> dollars.format amount

red = predict plain
green = predict fixed
present 'misses', red.length, green.length
panic 'Which two amounts should fail?' unless red.join(',') is '-5.5,1000'
panic 'Check the receipt' unless green.length is 0
present 'ok: checkpoint-7-1'
```

![](checkpoint:checkpoint-7-1)

Change the expected `'$10.00'` to `'$10'`. Which formatter will complain? Read the differences **above** the first panic. Both formatters disagreed with the new instruction. Check Sera’s request before changing either one. Restore the cents and run again.

## Where it breaks

![](diagram:session-7-1/fig2-diagnosis)

### I see red but no comparison

Run `npm test -- --listTests` from the project root. If the file is missing, check the suffix and `testMatch`. If it’s listed, read the first error. Compare the `grab` path with the file beside the test. A syntax error, a missing import and an exception before `expect` each need a different repair.

### Both objects look identical

Try `expect({qty: 1}).toBe({qty: 1})` inside a test. The two objects hold the same data but live in different places. `toBe` uses `Object.is`, so it checks identity for objects. Switch to `toEqual` for contents. Use `toMatchObject` if a receipt can have other fields you don’t care about.

### It passes even after I break it

Run `npm test -- currency --verbose`. Is your test listed? Is the module you edited the one you imported? A test like `expect(label).toBeDefined()` accepts both receipts. Ask for the exact label. If the test fails when you rename a private helper, look for an assertion about **how** it worked instead of what the customer got.

For a promise, return it or use `waitForIt` in the test itself. An assertion inside a later callback can arrive after Jest finishes. Try [Wait for a refusal](/docs/hard-parts/testing-with-jest/) for both outcomes.

### It only passes alone

Make each starting value, or **fixture**, fresh. Try an empty list inside each test or use `beforeEach` to create one. Use `afterEach` to restore a clock you replaced. `beforeAll` and `afterAll` are for work shared across the group, like opening and closing a connection. [Jest’s setup guide](https://jestjs.io/docs/setup-teardown) explains the order. Prefer a fixed date you supply to the function when you can. Midnight is an awkward time to debug yesterday’s test.

## Your turn

### Make a matcher sheet

Try these two tests in `practice/matchers.spec.mamba` after creating `practice`. Run `npm test -- matchers`. Keep them as a [matcher reference](https://jestjs.io/docs/expect) or move the examples into `README.md` afterward. The counts below exclude these two.

```mamba
it 'compares two receipts', ->
  expect({qty: 1}).toEqual {qty: 1}
  expect({qty: 1, item: 'oil'}).toMatchObject {qty: 1}
  expect({qty: 1}).toHaveProperty 'qty'
  expect(['oil', 'tea']).toContain 'tea'
  expect(['oil', 'tea']).toHaveLength 2
  expect('lamp oil').toMatch /oil/
  expect(0.1 + 0.2).toBeCloseTo 0.3
  expect(3).toBeGreaterThan 2
  expect(3).toBeGreaterThanOrEqual 3
  expect(1).toBeLessThan 2
  expect(nothing).toBeNull()
  expect(missing).toBeUndefined()
  expect(0).toBeDefined()
  expect(1).toBeTruthy()
  expect(0).toBeFalsy()
  expect(5).not.toBe 3

deliver = (name, send) ->
  send name, 'A letter arrived'

it 'sends one notice to the recipient', ->
  send = jest.fn()
  deliver 'Sera', send
  expect(send).toHaveBeenCalledTimes 1
  expect(send).toHaveBeenCalledWith 'Sera', 'A letter arrived'
```

`0.1 + 0.2` comes out slightly above `0.3`. `toBeCloseTo` allows a small difference. Would you accept a “close enough” sign on a receipt?

The second test passes a [recording function](https://jestjs.io/docs/mock-function-api) in place of a mail service. A **mock** lets us inspect the address and number of calls without sending anything. Make `deliver` call `send` twice. Which assertion fails? Restore it. Keep `deliver` real because that’s the decision we’re checking. We still have no evidence a mailbox received the notice.

### Try ten new claims

Save `utils/strings.mamba`. Use simple English letters, digits, spaces and punctuation for this exercise. `truncate` keeps up to the given number of characters **before** adding dots when needed. Give it a nonnegative whole number.

```mamba
capitalize = (text) :: String ->
  return '' unless typeof text is 'string' and text.length > 0
  text.charAt(0).toUpperCase() + text.slice 1

reverseString = (text :: String) ->
  text.split('').reverse().join ''

isPalindrome = (text :: String) ->
  clean = text.toLowerCase().replace /[^a-z0-9]/g, ''
  clean is reverseString clean

truncate = (text :: String, limit :: Number) ->
  return text if text.length <= limit
  text.slice(0, limit) + '...'

countWords = (text :: String) ->
  words = text.trim().split /\s+/
  nonempty = _.filter words, (word) -> word.length > 0
  nonempty.length

share {capitalize, reverseString, isPalindrome, truncate, countWords}
```

Write `utils/strings.test.mamba` with a normal case and an edge case for each function. Try an empty string, only spaces, an exact fit and a non-string for `capitalize`. Include `'guild hall'` as a counterexample to a palindrome. Use five different matchers across these tests and your sheet. Run the suite. You now have at least 23 tests. Make `isPalindrome` return `yes` for everything. Catch it, fix it and rerun.

### Decide what an address means

Our toy rule accepts a string with exactly one `@`, some text on both sides and no whitespace. A single letter on each side is enough. This doesn’t check whether an address exists or can receive mail.

Start `utils/validators.test.mamba` with these five. Add three cases that force the rest of the rule.

```mamba
grab {isValidEmail} from './validators.mamba'

describe 'address exercise', ->
  it 'accepts a plain address', ->
    expect(isValidEmail 'sera@example.test').toBe yes
  it 'requires an at sign', ->
    expect(isValidEmail 'seraexample.test').toBe no
  it 'requires a domain', ->
    expect(isValidEmail 'sera@').toBe no
  it 'rejects the empty string', ->
    expect(isValidEmail '').toBe no
  it 'rejects null and undefined', ->
    expect(isValidEmail nothing).toBe no
    expect(isValidEmail missing).toBe no
```

Run the tests. After the missing file message, create `utils/validators.mamba` with `isValidEmail = (value) -> yes` and then `share {isValidEmail}` on its own line. Look for the first wrong answer. Replace the constant with the smallest useful check and keep going. Test the type before checking the characters. Run `npm run test:coverage`. For any gap, name an input that could reach it.

## The quest

![](diagram:session-7-1/fig3-evidence)

Bran wants five tools to sort the shop’s stock. Build `utils/arrayHelpers.mamba` one export at a time. Write the next tests in `utils/arrayHelpers.test.mamba` **first**. Use small arrays of numbers. For each helper, cover an ordinary input, a tricky one and the empty list.

| Helper | Deal with Bran | Try this |
| --- | --- | --- |
| `unique(values)` | Keep first appearances in order. | `[3, 1, 3]` becomes `[3, 1]`. |
| `flatten(values)` | Open one layer. | `[[1, [2]]]` becomes `[1, [2]]`. |
| `chunk(values, size)` | Keep a short final group. Throw for a size that isn’t a positive safe integer. | Split three items into pairs. Also try size zero. |
| `shuffle(values, draw)` | Return a fresh array with the same members and counts. Leave the original alone. | Include two identical cards. |
| `intersection(left, right)` | Keep shared values once each in left-hand order. | Reverse the right-hand list. |

Use the built-in `_.uniq` and `_.intersect` where their rules match. `_.flatten` opens every layer in this runtime. Try `values.flat 1` for just one. For `chunk`, check the size **before** starting any loop.

For a shuffle, copy the list. Choose a random card from the unplaced part and swap it into the last unfilled slot. Shrink that part by one and repeat. Give `draw` a default of `Math.random`. To pick an index from zero up to but excluding `remaining`, use `Math.floor(draw() * remaining)`.

A real shuffle can leave the order unchanged. Check the length, compare sorted **copies** including duplicates, check the input against its original contents and use `.not.toBe` to check the result is a new array. A function that just copies would pass all four. Beat it with `expect(shuffle([1, 2], -> 0)).toEqual [2, 1]`. Why does drawing zero put the first card last?

For `unique`, save the test before creating the module. Review and commit just that file. Then try an implementation that returns its input. See the duplicate survive, fix it and commit both the implementation and any new checks. Repeat the red and green runs as you add each helper. Keep the commits local.

```bash
git add -- utils/arrayHelpers.test.mamba
git diff --cached
git commit -m "Ask for first appearances in order"
```

When the tools are ready, run the whole suite with both parsers. These commands turn type errors into failures and force a fresh compile.

```bash
MAMBA_PARSER=fast MAMBA_TYPECHECK=error npm test -- --no-cache
MAMBA_PARSER=peg MAMBA_TYPECHECK=error npm test -- --no-cache
npm run test:coverage
```

Keep `README.md` with installation and run commands, the two red pairs in text, the final test totals and coverage table in a fenced block. Explain how you proved the thresholds worked. Keep the matcher sheet and a note about what a copy-only shuffle would get away with. Leave terminal images private.

```bash
git status --short
git add -- .gitignore package.json package-lock.json jest.config.cjs README.md utils
git diff --cached --stat
git diff --cached
```

If you kept the practice tests, stage that file too. Check for stray files and private details. Commit with `git commit -m "Check the receipts and stock tools"`. Verify `git status --short` is empty and `git log --oneline -- utils` shows a test before its implementation.

### What stayed on the shopping list?

In [Kofu models and collections](https://kofu.codecomeup.com/docs/models/), try **Did a rejected edit change the list?** Give the task a blank title. Which assertion tells you the edit failed? Which one tells you you can still see Milk? Then try a title that should work. A model that rejects every change would pass only the first test.

![](checkpoint:tasks)

## Side quests

Try `npm run test:watch`. Change one expected label, save, then restore it. Press **q** to quit. In [Modules](/docs/basics/modules/) trace an exported name back to the file the test loads. In [Testing with Jest](/docs/hard-parts/testing-with-jest/) predict which test would catch a shop that accepted the string `'1'` for a bottle count.

## Before next session

Leave the dojo with the tests restored and watch mode closed. Find the inbox checks in your local `HALL.md`. Who can read the letter? Who gets refused? What should happen if the letter doesn’t exist? Bring your four predictions and the local `hall-api` project to [Dungeon Trials](/learn/7-2-dungeon-trials/). The lesson sets up a disposable database. Leave live services and their settings alone.
