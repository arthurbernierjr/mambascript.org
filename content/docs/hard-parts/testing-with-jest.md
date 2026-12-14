---
title: Testing with Jest
section: docs
tier: hard-parts
description: How to write tests in MambaScript that Jest runs directly, what a good test proves, how asynchronous and failing paths are tested, and how a project proves itself under both parsers and strict types.
sessions: [7.1, 7.2, 7.4, 12.3]
go-deeper: ["Jest: Getting started — https://jestjs.io/docs/getting-started", "Jest: Expect — https://jestjs.io/docs/expect", "MDN: Testing — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing", "Book: 10 Modularity"]
---
# Testing with Jest

A test is a small program that runs a piece of your code with known input and checks the answer against what you expected. A test *runner* finds those programs, runs them, and reports which expectations held. Jest is the runner the course and every reference application use, and MambaScript plugs into it with one transform line in `package.json`: after that, a file named `something.spec.mamba` is a test file, written in MambaScript, with `describe`, `it`, `expect` and `beforeEach` as ordinary names. This page is about the shape of a test worth having, the mechanics that trip people (asynchronous bodies, the implicit return, a test that passes by accident), and the three runs that prove a project.

> **If you already know JavaScript:** it is Jest, unchanged: `"transform": {"\\.mamba$": "mambascript/jest"}` and `"moduleFileExtensions": ["mamba", "js"]` compile each spec on the fly (CommonJS, or ESM when Jest runs in ESM mode). `waitForIt` in a test body makes it an async test. `MAMBA_PARSER=peg` runs the fallback parser, `MAMBA_TYPECHECK=error` fails on type errors. The compiler's own 60-plus suites under `tdd/` are written this way.

## Syntax

| Form | Meaning |
|---|---|
| `describe 'unit', -> …` | a group of tests, nested as deep as you like |
| `it 'does the thing', -> …` | one test; the string is the sentence that will be reported |
| `expect(value).toBe other` | `Object.is` equality, which distinguishes signed zeros and treats `NaN` as equal to itself |
| `expect(value).toEqual other` | deep equality for objects and arrays |
| `expect(-> risky()).toThrow /message/` | the function panics, with a matching message |
| `expect(waitForIt promise).toBe v` | wait for the promise, then check |
| `waitForIt expect(promise).rejects.toThrow()` | the promise rejects |
| `beforeEach -> …`, `afterEach`, `beforeAll`, `afterAll` | set-up and tear-down around each test or each file |
| `it.skip`, `it.only`, `describe.each` | leave one out, run one alone, run a table of cases |
| `return` as the last line of a body | end a body whose last expression is not an `expect` |

Install `mambascript` and `jest` as project dependencies and merge the following settings into `package.json`. The environment variable syntax assumes a POSIX shell.

```json
{
  "jest": {
    "testEnvironment": "node",
    "moduleFileExtensions": ["mamba", "js"],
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

## Examples

```mamba fragment
# src/menu.mamba: the code under test
blueprint Menu
  constructor: (@items = []) ->
  add: (item) -> @items.push item; @
  total: -> (item.price forEvery item in @items).reduce ((sum, p) -> sum + p), 0
  find: (name) -> @items.find((item) -> item.name is name) ? nothing

priced = (item) ->
  panic 'price must be a number' unless Number.isFinite item.price
  item

share {Menu, priced}
```

```mamba fragment
# tdd/menu.spec.mamba: the first suite
grab {Menu, priced} from '../src/menu'

describe 'Menu', ->
  menu = nothing
  beforeEach ->
    menu = make Menu
    menu.add({name: 'coffee', price: 3.5}).add {name: 'bagel', price: 2.75}
    return

  it 'totals its items', ->
    expect(menu.total()).toBeCloseTo 6.25

  it 'finds an item by name, or gives nothing', ->
    expect(menu.find('bagel').price).toBe 2.75
    expect(menu.find 'soup').toBe nothing

  it 'refuses an unpriced item', ->
    expect(-> priced {name: 'water'}).toThrow /price must be a number/

  it 'can wait for a promise', ->
    later = make Promise (resolve) -> setTimeout (-> resolve 'ready'), 1
    expect(waitForIt later).toBe 'ready'
  return
```
`npx jest` prints `PASS tdd/menu.spec.mamba` with four ticks. The `beforeEach` body ends in `return` because its last line is a call, not an `expect`; the `describe` body ends in `return` for the same reason.

```mamba
# the assertion vocabulary, runnable here with a tiny stand-in for expect
expect = (actual) ->
  toBe: (other) -> present (if Object.is(actual, other) then 'ok' otherwise "FAIL: #{actual} isnt #{other}")
  toEqual: (other) -> present (if JSON.stringify(actual) is JSON.stringify(other) then 'ok' otherwise 'FAIL')
  toThrow: (pattern) ->
    attempt
      actual()
      present 'FAIL: did not throw'
    onFail e
      present (if pattern.test e.message then 'ok' otherwise "FAIL: #{e.message}")

expect(2 + 2).toBe 4
expect({a: 1, b: [2]}).toEqual {a: 1, b: [2]}
expect(-> panic 'empty cart').toThrow /empty/
expect([1, 2] is [1, 2]).toBe no
```
Prints `ok` four times. The last line is the reason `toEqual` exists: two separate arrays are never `is`-equal, so `toBe` on objects compares identity and `toEqual` compares contents.

```mamba
# a table of cases: the same test body against many inputs
classify = (n) ->
  consider
    when n < 0 then 'negative'
    when n is 0 then 'zero'
    otherwise 'positive'

cases = [[-5, 'negative'], [0, 'zero'], [7, 'positive']]
forEvery [input, expected] in cases
  result = classify input
  present "#{input} -> #{result}: #{if result is expected then 'ok' otherwise 'FAIL'}"
```
Prints three `ok` lines. In a spec this is `describe.each(cases) 'classify(%i)', (input, expected) -> it "is #{expected}", -> expect(classify input).toBe expected`, and Jest reports each row by name.

```mamba fragment
# a realistic one: an API test with supertest, against a store that exists only to be wiped
grab request from 'supertest'
grab {app} from '../server'
grab {reset, register} from './helpers/api'

beforeEach reset

describe 'orders', ->
  it 'creates an order for a signed-in player and answers 201', ->
    {token} = waitForIt register 'sera'
    res = waitForIt request(app).post('/orders').set('Authorization', "Bearer #{token}").send {item: 'sword', cents: 1200}
    expect(res.status).toBe 201
    expect(res.body).toMatchObject {item: 'sword', cents: 1200, owner: 'sera'}

  it 'refuses an order with no token', ->
    res = waitForIt request(app).post('/orders').send {item: 'sword', cents: 1200}
    expect(res.status).toBe 401

  it 'answers 404 for an order that does not exist', ->
    {token} = waitForIt register 'sera'
    res = waitForIt request(app).get('/orders/nope').set('Authorization', "Bearer #{token}")
    expect(res.status).toBe 404
    expect(res.body.error).toMatch /not found/
  return
```
Each `it` is an async test because of the `waitForIt`s; Jest awaits the promise the body returns. `reset` wipes the in-memory store before every test so that no test depends on another.

## What a test should prove

A test earns its place by being able to fail. Before writing the code, write the test, run it, and watch it fail for the reason you expect: that red run proves the test is connected to the thing it claims to check. Then make it pass with the simplest code, then tidy. That loop (red, green, refactor) is the TDD mindset the course teaches, and the reason the compiler repo's `tdd/` folder is named what it is.

Three kinds of fact are worth a test each. **The happy path**: the function gives the right answer for ordinary input. **The edges**: empty list, zero, `nothing`, the largest allowed value, the one past it. **The refusals**: bad input panics with the message you intend, a missing token is a 401, a missing record is a 404. Test behaviour through the public surface (what `share` exposes), not private helpers, so that the tests survive a refactor.

Keep each test independent. State shared between tests through a module-level variable is the classic source of a suite that passes alone and fails together; `beforeEach` rebuilds it, and API tests use a dedicated test store. Reset only data owned by the test.

## Mechanics that bite

**The implicit return.** A test body whose last line is a loop returns the collected list, and a body whose last line is an assignment or a call returns that value; Jest treats a returned non-promise value as a mistake in some versions and as noise in others. End with an `expect`, or with a bare `return`. The same applies to `describe` and `beforeEach` bodies.

**Asynchronous bodies.** A `waitForIt` anywhere in the body makes it return a promise, which Jest awaits, so a test fails when the awaited promise rejects and when an `expect` after it fails. An unreturned promise or an untracked timer can run an assertion after the test has finished. Jest also waits for a promise returned directly. Prefer `waitForIt` to callbacks and `done`.

**Expected failures.** `expect(-> f()).toThrow` needs a *function*; `expect(f()).toThrow` runs `f` before `expect` sees it and the panic escapes the test. For promises, `expect(p).rejects.toThrow /message/` with a `waitForIt` in front, or `attempt`/`onFail` and an `expect` on the caught error.

**Identity versus contents.** `toBe` uses `Object.is`; `toEqual` compares structure; `toMatchObject` checks the listed keys only; `toBeCloseTo` is for floats (`0.1 + 0.2`); `toBeNull()`, `toBeUndefined()` and `toBeNaN()` make those expectations explicit.

**Timers.** `jest.useFakeTimers()` and `jest.advanceTimersByTime ms` make a debounce or a timeout testable in no real time; remember `jest.useRealTimers()` in `afterEach`.

## Proving the project

The reference applications and the `create-mamba-app` templates run three test commands and a compile check:

- `npm test`: Jest with the fast parser, types in `warn` mode.
- `npm run test:peg`: the same suite with `MAMBA_PARSER=peg`, the fallback parser that doubles as the oracle; `--no-cache` so that the transform recompiles.
- `npm run test:strict`: `MAMBA_TYPECHECK=error`, so that a type error in any spec or source file fails the run.
- `npm run check` in a generated project runs `node check.js`. This separate script checks that every `.mamba` file compiles with `--strict` under both parsers and produces identical JavaScript.

A continuous-integration job runs all four from a clean clone. If a change passes `npm test` and fails `test:peg`, the two parsers disagree and the compiler has a bug worth a report (`node scripts/parity.js --only file.mamba --diff` in the compiler repo shows the difference); if it fails only `test:strict`, a type annotation and a value disagree.

## Where it breaks

**A body that returns a value.** The most common MambaScript-specific failure: a `describe` or `it` whose last line is `forEvery …` or `menu.add …`. Jest may print "A test returned a non-promise value" or quietly accept it; either way add `return`.

```mamba
# the shape of the fix, shown with a stand-in runner
it = (name, body) ->
  result = body()
  present "#{name}: returned #{if result is missing then 'nothing' otherwise JSON.stringify result}"

it 'leaks a collected list', ->
  forEvery n in [1, 2]
    n * 2

it 'ends cleanly', ->
  forEvery n in [1, 2]
    n * 2
  return
```
Prints `leaks a collected list: returned [2,4]` and `ends cleanly: returned nothing`.

**A test that cannot fail.** `expect(true).toBe yes`, an `expect` inside a callback that never runs, an `it` with no `expect` at all. Jest's `expect.assertions n` guards the callback case; the red run before the green one guards the rest.

**Grabbing the compiled file instead of the source.** `grab {Menu} from '../lib/menu'` tests yesterday's build. Grab the `.mamba` source and let the transform compile it; `moduleFileExtensions` must list `mamba` before `js` so that `./menu` resolves to the source when both exist.

**Shared state between tests.** A module-level `make Map` in the code under test survives across tests in one file. Share a `reset` or a factory, as the modules page recommends.

**The transform cache.** Jest caches compiled output by content and compiler version. After upgrading or relinking the compiler, or when switching parsers, run with `--no-cache` (the `test:peg` and `test:strict` scripts already do).

**ES-module projects.** With `"type": "module"`, run Jest in ESM mode (`node --experimental-vm-modules node_modules/jest/bin/jest.js`); the transform then emits `import`/`export`. `MAMBA_MODULES=esm` forces the output when Jest's detection does not.

**`this` at the top of a spec.** The top-level `this` of a CommonJS test file is the module, not the global object; use `globalThis` to set a global for a test, and clean it up in `afterEach`.

## In the course

- 7.1 Sparring Grounds (Jest, Unit Testing, and the TDD Mindset): the first test that can fail, watched failing on purpose — /learn/7-1-sparring-grounds/
- 7.2 Dungeon Trials (Supertest, API Testing, and Integration Tests): four statuses become four tests through the real router — /learn/7-2-dungeon-trials/
- 7.4 Clearing the Training Dungeon (Build a Real Test Suite): a test per risk at the cheapest layer that catches it, proven from a clean clone — /learn/7-4-clearing-the-training-dungeon/
- 12.3 Sprint 3 — Harden (Testing, Security, and Deployment): the whole test tree against one frozen commit — /learn/12-3-sprint-3-harden/

## Go deeper

- Jest: Getting started, and the `expect` reference — https://jestjs.io/docs/getting-started, https://jestjs.io/docs/expect
- MDN: Testing (the cross-browser and automation overview) — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing
- Smooth MambaScript, chapter 10, Modularity (the chapter's test files are the book's first suites) — /book/10-modularity/
- Reference: the `mambascript/jest` entry point and the environment variables — /docs/reference/#api, /docs/reference/#environment-variables
- Related pages: /docs/basics/project-templates/, /docs/basics/command-line/, /docs/hard-parts/modules-in-depth/, /docs/hard-parts/error-handling-design/, /docs/hard-parts/asynchrony/
