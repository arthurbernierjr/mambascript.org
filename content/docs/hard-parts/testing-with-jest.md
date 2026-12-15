---
title: Testing with Jest
section: docs
tier: hard-parts
description: Catch the difference between a number and a string, check a rejected promise, test two competing spends and decide what a sprint total can prove.
sessions: [5.4, 7.1, 7.2, 7.4, 8.3, 12.3]
go-deeper: ["Jest: Getting started — https://jestjs.io/docs/getting-started", "Jest: Expect — https://jestjs.io/docs/expect", "MDN: Testing — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing", "Book: 10 Modularity"]
---
# Testing with Jest

Sera types `1` in a box. Her form sends `"1"`. The shop accepts the order. Is that a bug?

Look up the promise the shop made. Our hall accepts a positive whole **number** of bottles. A string that looks like a number should be refused. The two inputs might print the same way in a log. Can you get the name of a failing test to tell you which one got through?

A **test** supplies a known input and checks a prediction. An **assertion** expresses one such prediction. **Jest** finds the tests, runs them and reports what happened. Both sides of the comparison can live in MambaScript.

If you came from [Cheat Skill Trials](/learn/5-4-cheat-skill-trials/), choose a row below before you look at the code. Keep your hall repositories unchanged during the timed comparison. If you came from [Sparring Grounds](/learn/7-1-sparring-grounds/), keep the dojo as it is. This page uses a separate project called `spend-lab`.

| Question | What has to be real? | What would convince you? |
|---|---|---|
| Does the amount rule reject a string? | The function that checks the value | A call with `"1"` fails for the expected reason and a call with `1` succeeds. |
| Can two requests spend the same bottles? | The route and the database that decides which write succeeds | Check the two replies together, then read the stored quantity. Also inspect the write. |

Here from [Guild Operations](/learn/8-3-guild-operations/)? Skip to [Can we take one more card?](#can-we-take-one-more-card) and try the arithmetic on the page. Save a Jest test only if you want to run the experiment locally.

> **If you already know JavaScript**, Jest’s `describe`, `it` and `expect` work as usual. The `mambascript/jest` transform compiles a `.mamba` file when Jest loads it. A `waitForIt` in the test body makes that function asynchronous. Pay particular attention to the return value of a synchronous body.

## Syntax

| Form | Meaning |
|---|---|
| `describe 'spend', -> …` | Group related tests. |
| `it 'refuses zero', -> …` | Name a behavior and supply a function to run later. |
| `expect(actual).toBe expected` | Compare with `Object.is`. Use this for a number, a status or an exact string. |
| `expect(actual).toEqual expected` | Compare the contents of objects or arrays. |
| `expect(actual).toMatchObject expected` | Check selected fields. With arrays, match the length and compare corresponding entries. |
| `expect(-> risky()).toThrow /message/` | Give Jest a function to call and check what it throws. |
| `waitForIt expect(promise).rejects.toThrow /message/` | Wait for an expected rejection and check its message. |
| `beforeEach -> …`, `afterEach -> …` | Set up and clean up each test. |
| `beforeAll -> …`, `afterAll -> …` | Set up and clean up once for the enclosing group or file. |
| `return` | End a block without returning the value of its last operation. |

## Examples

### Give Jest a folder to search

Use Bash and Node 24. Check `npm view mambascript@2.0.3 version` for `2.0.3` first. If it’s unavailable, skip the install. Both the [bottle race](#decide-what-a-passing-race-looks-like) and the [sprint exercise](#can-we-take-one-more-card) have examples you can run here. If you already have a disposable lab with MambaScript 2.0.3 and Jest 30.5.2 installed, compare its settings with the example below and use it for the tests. The first two suites run on your computer without starting a server. Start in a parent folder and pick an unused project name. Stop if `mkdir` fails.

```bash
mkdir spend-lab && cd spend-lab
npm init -y
npm pkg set type=commonjs
npm install --save-exact mambascript@2.0.3
npm pkg set overrides.glob=14.0.6 overrides.minimatch=11.0.13
npm install --save-dev --save-exact jest@30.5.2
mkdir src tdd
```

Jest uses file patterns to find your tests. The two `overrides` entries tell npm which versions of the pattern matchers to install. Keep them and the dependency entries when you merge these keys into `package.json`. Use one `scripts` object, replacing the starter `test` command.

```json
{
  "jest": {
    "testEnvironment": "node",
    "moduleFileExtensions": ["mamba", "js", "json", "node"],
    "transform": { "\\.mamba$": "mambascript/jest" },
    "testMatch": ["<rootDir>/tdd/**/*.spec.mamba"]
  },
  "scripts": {
    "test": "jest",
    "test:peg": "MAMBA_PARSER=peg jest --no-cache",
    "test:strict": "MAMBA_TYPECHECK=error jest --no-cache"
  }
}
```

Read [Jest’s configuration](https://jestjs.io/docs/configuration) in two steps.

1. **Discovery.** `testMatch` asks for files ending in `.spec.mamba` anywhere under this project’s `tdd` folder. `src/amount.mamba` won’t become a test by accident.
2. **Loading.** When the test imports that file, `transform` sends both through `mambascript/jest`. In this CommonJS project the compiler handles `grab` and `share`. You don’t need a generated file beside the source.

The dojo uses a separate `jest.config.cjs` and also accepts `.test.mamba`. Keep one configuration per project. If you have both styles of config in the same folder, Jest can stop before collecting anything.

### Catch one wrong input

Save this practice rule in `src/amount.mamba`. The hall has a related rule inside `validateChange`. This small file lets you exercise the amount decision on its own. Passing these checks says nothing yet about which rule your running API calls.

```mamba fragment
requireAmount = (amount) ->
  unless Number.isSafeInteger(amount) and amount >= 1
    panic make Error 'Use a positive whole number'
  amount

share {requireAmount}
```

Now save `tdd/amount.spec.mamba`. Predict how many tests will run. What distinguishes the two inputs that look like a one?

```mamba fragment
grab {requireAmount} from '../src/amount.mamba'

describe 'spend amount', ->
  it 'accepts one bottle', ->
    expect(requireAmount 1).toBe 1

  it 'accepts several bottles', ->
    expect(requireAmount 3).toBe 3

  invalid = [missing, nothing, 0, -1, 1.5, '1', yes]
  refuses = (value) ->
    it "refuses #{typeof value} #{value}", ->
      expect(-> requireAmount value).toThrow /positive whole number/
  invalid.forEach refuses
  return
```

Run `npm test -- --runInBand --verbose`. The second pair of dashes passes options through npm. Jest runs the files in one process and prints the individual names. Look for nine passes.

Count the two acceptance cases. Then follow `invalid.forEach refuses`. It calls `refuses` seven times **now**, while `describe` is registering tests. Each call supplies a new parameter for the little arrow function to remember **later**, when Jest runs it. That’s a [closure](/learn/3-13-scope-and-closures/). `refuses object null` is the case for `nothing`. JavaScript’s `typeof null` gives `'object'`.

**Make it fail.** In the practice function add `amount = 1 if amount is '1'` as the first indented line, before the check. Run the same command. You should see one failure, `refuses string 1`, and eight passes. Jest expected a throw. The function returned normally because the extra line silently converted the string.

```text
● spend amount › refuses string 1
  Expected pattern: /positive whole number/
  Received function did not throw
```

Read the last line first. The call completed. A different message from a thrown error would have pointed you toward a different fix. Remove the line you added and rerun.

**Try a narrower mistake.** Change `amount >= 1` to `amount > 1`. Write down the name of the one test that should fail. Check your prediction, restore the comparison and rerun. If the test for three bottles were your only acceptance case, would you have noticed?

### Wait for a refusal

Save `tdd/receipt.spec.mamba`. This example builds a tiny promise for each outcome so you can see how the assertions work without starting a network request.

```mamba fragment
receipt = (qty) ->
  return Promise.reject(make Error 'not enough') if qty < 1
  Promise.resolve {qty: qty - 1}

it 'reports zero after the last bottle', ->
  result = waitForIt receipt 1
  expect(result).toEqual {qty: 0}

it 'rejects an empty pack', ->
  waitForIt expect(receipt 0).rejects.toThrow /not enough/
```

Run `npm test -- --runInBand`. You should have eleven passes. Compare the two ways Jest sees an error.

| When the failure happens | What to give Jest | Why |
| --- | --- | --- |
| `requireAmount 0` throws during the call. | `expect(-> requireAmount 0).toThrow /positive/` | The arrow delays the call until the matcher can catch it. |
| `receipt 0` returns a promise that rejects. | `waitForIt expect(receipt 0).rejects.toThrow /not enough/` | The matcher follows the promise and the test waits for its verdict. |

**Try it.** Replace `/not enough/` with `/empty/` just in the assertion. Run `npm test -- receipt --runInBand`. Look for the received message. Restore the pattern.

[Jest waits for a promise you return](https://jestjs.io/docs/asynchronous). Here `waitForIt` makes the enclosing test asynchronous. If you remove it from the last line, MambaScript can still return the matcher’s promise implicitly. Move that line above a bare `return` and you’ve lost the wait. An assertion could now finish after the test. Keep the wait visible.

### What else came back?

Suppose the inbox promises to tell Sera who wrote a letter. She should get Bran’s ID and name. His email belongs to him. Which of these two assertions would notice an extra field?

In `spend-lab`, temporarily append this experiment to `tdd/receipt.spec.mamba`. We’ll use a made-up reply to compare matchers. You don’t need a server for this.

```mamba fragment
it 'shows only the agreed sender fields', ->
  sender = {_id: 'b', name: 'Bran', email: 'bran@example.test'}
  expected = {_id: 'b', name: 'Bran'}
  expect(sender).toMatchObject expected
  expect(sender).toEqual expected
```

Run `npm test -- receipt --runInBand`. Two tests pass. The third stops at `toEqual`. Find the added line in the comparison.

```text
+   "email": "bran@example.test",
```

The first assertion passed. `toMatchObject` is handy when you need a few facts from a larger object. In [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/), the model test checks `errors.body.kind` on a rejected write. We can let the error carry a stack trace, a value and other details. `waitForIt expect(write).rejects.toMatchObject expected` also fails if the write unexpectedly succeeds.

For an ordinary JSON reply where an extra field could disclose something, compare the whole object. Remove just the email from `sender` and repeat the command. All three tests should pass. Remove this temporary test to restore the counts below.

Now look at `tests/messages.test.mamba` from [Dungeon Trials](/learn/7-2-dungeon-trials/). Find the assertion on `inbox.body[0].sender`. That test reads the response from the running router. Which test would fail if someone added email to the fields returned by the route? What would you need to check separately for the outbox?

### Decide what a passing race looks like

Start with three bottles. Two requests ask for two bottles each. Here are three possible results. Which would you accept? Try this small model before using Jest. It checks invented replies and a count supplied by you.

```mamba
matches = (statuses, remaining) ->
  ordered = statuses.slice().sort()
  ordered.join(',') is '200,409' and remaining is 1

present matches [409, 200], 1
present matches [200, 200], 1
present matches [200, 409], 0
```

Expect `true`, then `false` twice. In the second example the shelf count looks right but both requests succeeded. In the third the statuses look right but a bottle disappeared.

### Try the last bottles against the hall

This optional third suite is an **integration test**. It uses your real local API, authentication and practice database. It creates a new fictional account each time. Use only the local practice setup from [the Guild Hall](/learn/4-15-the-guild-hall/). If you don’t have it, continue with the first two suites.

Use only a disposable local copy of the 4.15 hall. Check its database setting points to your local practice replica set and its verifier points to the local API before starting either. These steps create accounts and inventory records that remain after a run. Skip them if you can’t confirm the destination.

Start the practice replica set and API as in 4.15. Confirm the practice API listens at `http://localhost:4100` and run `npx mamba --strict verify.mamba` from `hall-api` to seed the catalog and confirm the routes work. Leave the server running.

Back in **spend-lab**, create `tdd/race.spec.mamba`. Copy the start of the 4.15 `verify.mamba` from `grab {randomBytes}` through the end of the `account` function. Stop **before** `bran = waitForIt account 'Bran'`. That gives you the local URL and the helpers `check`, `call`, `ask` and `account`. Keep the test credentials in memory.

Append the following test. Predict the **two statuses and the final count** before running it.

```mamba fragment
it 'sells two of three bottles only once', ->
  buyer = waitForIt account 'Nia'
  items = waitForIt ask buyer, '/items', 200
  oil = items.find (row) -> row.name is 'Lamp oil'
  expect(oil).toBeDefined()
  item = oil._id
  pack = ->
    rows = waitForIt ask buyer, '/pack', 200
    rows.filter (row) -> row.item._id is item

  waitForIt ask buyer, '/pack/give', 201, {item, amount: 3}
  expect(waitForIt pack()).toMatchObject [{qty: 3}]
  spendTwo = -> call buyer, '/pack/spend', {item, amount: 2}
  replies = waitForAll [spendTwo(), spendTwo()]
  statuses = replies.map (reply) -> reply.status
  expect(statuses.sort()).toEqual [200, 409]
  expect(waitForIt pack()).toMatchObject [{qty: 1}]
```

Run `npm test -- --runInBand --verbose` in the lab. You now have twelve tests. Keep the API and database available whenever this suite runs. Stop the processes you started in their own terminals when you’re done. To rerun just the first two files afterward, use `npm test -- --runInBand --runTestsByPath tdd/amount.spec.mamba tdd/receipt.spec.mamba`.

Three bottles are more revealing than one here. Both requests ask for two. After one succeeds, the remaining bottle still satisfies a careless rule like “quantity is positive.” The second request must fail because one is **less than two**.

- `call` returns the HTTP response so you can examine both statuses together. `ask` would require predicting which request won.
- `waitForAll` lets both requests start before either result is needed. Sorting removes the order of the winners from the assertion.
- The second `pack()` is a fresh read. The single-element expectation also catches a duplicate holding.

A passing run can happen even if the server happened to process one request entirely before the other. Review the database operation as well. The owner, item and sufficient quantity must all match at the point of the decrement. A test that supplies two canned replies can’t tell you whether the database enforces that rule.

## What a test should prove

Give each test one risk and a name that will help you tomorrow. Multiple assertions can tell a single story. A refusal should have the right status and leave the right state. A successful transfer should change both packs.

Pick the smallest place where the mistake could be observed. Use the amount rule to test a string, the real API to test a write, and the browser to test what appears while a request is pending. In [Dungeon Trials](/learn/7-2-dungeon-trials/) you’ll see how Supertest can exercise a router without keeping a separate server terminal open.

Start independent tests with independent data. A fresh account gives the race its own pack. For an in-memory store, use a factory in `beforeEach`. If a suite opens a connection, close it in `afterAll`. Reset only records or stores dedicated to the test.

## Mechanics that bite

**Implicit returns.** MambaScript returns a function’s last expression. A loop may return an array and a call to `push` returns a number. A synchronous test should finish with a matcher or a bare `return`. The same care applies to setup functions and the body of `describe`.

**Thrown errors.** In `expect(requireAmount 0)` the function already ran before Jest could examine it. Use `expect(-> requireAmount 0).toThrow /positive/` so Jest controls the call.

**Promises.** Return the promise or wait for it in the test itself. A `waitForIt` inside a callback makes that callback async. The outer test must still wait for it. If an assertion depends on a callback, `expect.assertions 1` can catch a callback that never ran.

**Identity.** Two separate replies can contain identical fields. Use `toEqual` for those objects, `toMatchObject` when only some fields matter and `toBeCloseTo` for approximate decimal results.

## Proving the project

Run the same suite with strict type checks and both parsers. Use Bash from `spend-lab`. If you added the race, keep its local API and database running for these checks.

```bash
npm test -- --runInBand
MAMBA_PARSER=fast npm run test:strict -- --runInBand
MAMBA_TYPECHECK=error npm run test:peg -- --runInBand
```

The first run gives you ordinary feedback. The second and third runs compile the loaded files with type errors treated as failures. Disabling the cache makes the compiler run again. The [project templates](/docs/basics/project-templates/) also provide `npm run check` for a separate compile and output comparison. The small lab above defines just the three test scripts.

### What coverage can miss

Run `npm test -- --runInBand --coverage --no-cache`. Find `amount.mamba`. Where is `receipt`? We put that function inside its test file. Jest normally leaves test files out of the coverage table. The optional hall runs in a separate process, so this figure can’t tell you which routes it ran either.

Repeat the `> 1` mistake in `requireAmount` and run coverage again. The branch still accepts three bottles and refuses zero. The lines can all run while the test for one bottle fails. Restore `>=` and rerun. Use the table to find paths worth trying and the assertions to check what they did.

## Where it breaks

**An ordinary run passes but coverage looks empty.** With Jest 30.5.2 and MambaScript 2.0.3 a file reused from the ordinary run can lack the extra counting code. Add `--no-cache` to the coverage command as above. If a line number looks impossible, match the failing name and received value to your source. The line may point into the generated JavaScript. In this CommonJS lab try `npx mamba --strict --bare --cjs --print src/amount.mamba | cat -n`. Compare the numbered output with the missing branch. In the course hall, use `app.mamba` in that command. Match the words around the condition too, since numbering can change between builds.

**No tests found.** Check the working folder, the file suffix and `testMatch`. Run `npm test -- --listTests --runInBand` to see the paths Jest found.

**Every invalid input passes, even after a deliberate mistake.** Check that the spec loads the source you edited. Check that each test remembers its own input. A loop that closes over one shared variable can register seven different labels and later test the last value seven times.

**The API suite fails immediately.** Check that the original verifier passes on the local practice database. A missing catalog entry or a stopped server can prevent the spend requests from running at all. Read the first failure.

**Only one parser fails.** Run the same file and input again with fresh data and no cache. Check for timing or shared data before attributing a difference to compilation. Compare the generated code as described in [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/).

## Can we take one more card?

A tutor wants to find Tuesday’s lesson after a refresh. In [Guild Operations](/learn/8-3-guild-operations/) you’ve allowed twelve points for the first sprint. Signing in costs five, setup two, adding a client one and logging the lesson three. That leaves one. Would you take a one-point card? What about a three-point card?

Write your decision for each before running this. **Slack** is the space left after you subtract the planned work. Our guild wants to keep at least one point free.

```mamba
slack = (capacity :: Int, sizes :: Int[]) ->
  total = 0
  forEvery size in sizes
    total += size
  capacity - total

present slack 12, [5, 2, 1, 3]
present slack 12, [5, 2, 1, 3, 1]
present slack 12, [5, 2, 1, 3, 3]
```

Read the three lines aloud. `1` leaves room. `0` fits exactly and uses the whole reserve. `-2` means two points over. Both additions break our planning rule, for different reasons. This function assumes you already checked the sizes. An unsized XL still belongs outside the calculation.

**Optional Jest lab.** In `spend-lab`, copy just the function, ending at `capacity - total`, into a new file named `tdd/sprint.spec.mamba`. Append these tests under it at the left edge.

```mamba fragment
it 'keeps one point free for Tuesday', ->
  expect(slack 12, [5, 2, 1, 3]).toBe 1

it 'shows an exact fit when we spend the reserve', ->
  expect(slack 12, [5, 2, 1, 3, 1]).toBe 0

it 'shows how far over budget we went', ->
  expect(slack 12, [5, 2, 1, 3, 3]).toBe -2
```

Run `npm test -- --runInBand --runTestsByPath tdd/sprint.spec.mamba`. Only these three tests should run. The hall can stay off. Change the last line of the **function** to `Math.max 0, capacity - total`. Which test catches a calculator that hides the amount you went over? Run it again. Look for `Expected: -2` and `Received: 0`. Restore the subtraction and check all three pass.

Now change `[5, 2, 1, 3]` in the first test to `[5, 2, 1, 2, 1]`. It still passes. Where did the three-point lesson go? This test can verify a sum while the most important card on the board disappears. Put the original list back.

In your sprint plan, name the evidence for each claim. A check against story IDs could catch the missing card. A Playwright test could save a fictional lesson, reload the page and check for **Needs checking** beside Tuesday’s date. To learn what that label means to somebody else, you’d have to let them read it and explain their next move. A green run can’t give you their answer.

## In the course

- [5.4 Cheat Skill Trials](/learn/5-4-cheat-skill-trials/) gives you a contract to turn into checks.
- [7.1 Sparring Grounds](/learn/7-1-sparring-grounds/) builds a receipt formatter from failing tests.
- [7.2 Dungeon Trials](/learn/7-2-dungeon-trials/) exercises a real router.
- [7.4 Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/) compares a rejected save with the explanation the writer gets over HTTP.
- [8.3 Guild Operations](/learn/8-3-guild-operations/) separates a passing calculation from a usable result.
- [12.3 Sprint 3](/learn/12-3-sprint-3-harden/) checks a frozen version.

## Go deeper

- Read [Jest’s setup guide](https://jestjs.io/docs/getting-started) and [matcher reference](https://jestjs.io/docs/expect).
- See [MDN’s testing overview](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing) for browser testing.
- Review [Modularity](/book/10-modularity/) to choose what to expose for tests.
- Consult the [compiler API](/docs/reference/#api), [environment variables](/docs/reference/#environment-variables), [error handling](/docs/hard-parts/error-handling-design/) and [asynchrony](/docs/hard-parts/asynchrony/).
