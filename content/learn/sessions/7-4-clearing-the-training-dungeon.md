---
title: Clearing the Training Dungeon
subtitle: Build a Real Test Suite
hook: "One reply tells Bran to check the ID. Another tells him to shorten his letter. Both say 400. Which test can tell them apart?"
read: 90
artifact: "A ranked TESTPLAN.md, four model tests, an HTTP test for the letter limit, a clean checkout and a TESTING.md report for the add-tests pull request"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/testing-with-jest/
  - /docs/basics/modules/
say:
  - "Bran cut a whole paragraph. How many letters did he really need to lose?"
  - "Show me the assertion that would have caught that."
  - "What did the fresh copy have to borrow from your laptop?"
---

## The hook

Bran has been writing to Sera all morning. He’s drawn a map in words. Just before he signs it he remembers the loose stone on the third step.

The hall sends his letter back.

```text
Check the id or request body
```

He asks Sera for her ID again. Same answer. He takes out the paragraph about the stairs. This time it goes through.

I hand you the draft. It’s 2,001 characters long. He could have taken out **one comma**.

“Did the test pass?” he asks.

You check the terminal. Every test passed.

In a minute you’ll give your own copy of the hall this bug. First you need a test that can see it.

## The idea

### Write down what it cost Bran

You could write “the API should return 400.” Both the reply above and the much more helpful `body is at most 2000 characters` carry that status. Write what you want Bran to learn from the reply. Now you know which other part of the response to check.

Give each promise a rank. A **blocker** stops a release. Ivo reading Sera’s mail qualifies. A **defect** needs fixing before the next feature. I’d put Bran having to guess how to shorten his letter here. A **blemish** can wait. Imagine a spelling mistake in the heading. If that mistake changes what someone thinks a button does, argue for a higher rank.

![](diagram:session-7-4/fig1-model)

Pick the smallest test that can catch the mistake. Try placing these three before you read on.

- A script tries to save an oversized letter directly through `Message.create`.
- The hall turns away Bran’s draft without explaining the limit.
- The reply includes the explanation but the page never shows it.

The first needs a **model test**. Call Mongoose directly. The second needs an **HTTP test**. Send a request with Supertest and inspect the reply. The third needs a **browser test**. Have Playwright read the words on the page. Does [The Gauntlet](/learn/7-3-the-gauntlet/) try this particular draft? Keep a row open for that question.

![](trace:clearingLimit)

### Who gets the last word on a write?

Open `item.mamba` and `app.mamba`. Find `enum`, `maxlength`, `min` and the two fields in `holdingSchema.index`. Then look for `body.length` in `sendMessage`. **Two** places guard the length. The route can turn away the draft before the model ever sees it.

A Mongoose validator can reject a document before it reaches MongoDB. The database gets its turn when two perfectly good holdings claim the same owner and item. Each makes sense on its own. Together they break the rule.

That’s why we’ll keep the real, disposable replica set from [Dungeon Trials](/learn/7-2-dungeon-trials/). A fake save that always reports a duplicate would give us no clue if the index disappeared.

## The demonstration

### Find your starting point

**On this page** you can rank the promises, predict the failures and run the checkpoint. Write **modeled** beside those answers. Leave the database, browser, clean checkout and remote results **unverified** until you run them.

**On your laptop**, start in your own `hall-api` on `add-tests` after 7.3. Use the same clean Bash shell, Node 24, locked packages, local `mongod` executable and Chromium. Leave your usual servers stopped and localhost ports 4100 and 5173 free. Keep database addresses, signing keys and Node preload settings out of the shell. Leave the practice site from Unit 6 closed.

```bash
git status --short --branch
git check-ignore .env coverage/
node --version
mongod --version
cat e2e/client/revision.txt
npm test
```

Start with a clean tree. Confirm `.env` is ignored. If `coverage/` is missing from the output, add `coverage/` on its own line to `.gitignore` and recheck before collecting coverage. Keep logs and captures outside Git.

Look for five suites and 25 passing tests if you followed the examples. Six account tests, eight letter tests, four pack tests, four error tests and three longer stories. The browser runs separately. Read `e2e/client/revision.txt` as the revision of the client copy you brought along.

### Start the plan with two claims

Create or extend `TESTPLAN.md`. Use one row per promise. Start with these two. Find the actual comparisons in each file.

| Promise | Cost if broken | Rank | Layer | Evidence |
| --- | --- | --- | --- | --- |
| Only Sera gets her letter in the inbox | Bran can see Sera’s incoming mail | blocker | API | `messages.test.mamba` · lists the letter only in the recipient inbox · Bran gets an empty list |
| A refused credit leaves both packs intact | Bran loses oil Sera can’t hold | blocker | API | `history.test.mamba` · rolls back the debit when the recipient is full · fresh reads give 1 and 99 |

In the first story Bran already knows what he wrote. Why would you worry about him seeing that one letter? Look at the request he makes. The test asks for Sera’s inbox **with Bran’s login**. Giving him that choice could expose the next letter too.

Add Bran’s two length rules. Put **missing** in the evidence column until you can name the assertions.

### Try the model before the route

Write `tests/models.test.mamba`. The setup file already imports the app that registers these models. Trace that [import](/docs/basics/modules/) before you call `mongoose.model`. We’ll make new IDs for required fields. No one looks up the owners during these saves.

```mamba
grab mongoose from 'mongoose'

Item = mongoose.model 'Item'
Message = mongoose.model 'Message'
Holding = mongoose.model 'Holding'
newId = -> make mongoose.Types.ObjectId()

it 'refuses scroll as an item kind', ->
  write = Item.create {name: 'Old map', kind: 'scroll'}
  waitForIt expect(write).rejects.toMatchObject {
    name: 'ValidationError'
    errors: {kind: {kind: 'enum'}}
  }

it 'saves 2000 letters and refuses one more', ->
  sender = newId()
  recipient = newId()
  body = 'x'.repeat 2000
  saved = waitForIt Message.create {sender, recipient, body}
  expect(saved.body).toBe body
  write = Message.create {sender, recipient, body: body + 'x'}
  waitForIt expect(write).rejects.toMatchObject {
    name: 'ValidationError'
    errors: {body: {kind: 'maxlength'}}
  }

it 'refuses a negative quantity on save', ->
  write = Holding.create {owner: newId(), item: newId(), qty: -1}
  waitForIt expect(write).rejects.toMatchObject {
    name: 'ValidationError'
    errors: {qty: {kind: 'min'}}
  }

it 'allows two owners but only one holding per pair', ->
  owner = newId()
  item = newId()
  waitForIt Holding.create {owner, item, qty: 1}
  waitForIt Holding.create {owner: newId(), item, qty: 1}
  waitForIt Holding.create {owner, item: newId(), qty: 1}
  again = Holding.create {owner, item, qty: 2}
  waitForIt expect(again).rejects.toMatchObject {
    code: 11000
    keyPattern: {owner: 1, item: 1}
  }
```

In `errors.kind.kind`, the first `kind` names the item field. The second tells you which validator objected. Cover the other tests and predict the field and reason for a negative quantity.

> **If you already know JavaScript**, the last line of the first test compiles to a `return await expect(write).rejects.toMatchObject(…)` inside an async function. If the promise resolves, Jest fails the assertion. If it rejects, the fields you supplied have to match.

Trace the four writes in the last test. Compare each of the last three with the first. Changing the owner works. Changing the item works. Changing just the quantity should fail. A unique index on the item alone would refuse the **second** write. Which write would fail for an index on the owner alone?

```bash
npm test -- --runTestsByPath tests/models.test.mamba --verbose
```

![](checkpoint:models)

Expect four passes. Now change only `maxlength: 2000` to `maxlength: 2001` in the message schema on your laptop. Leave `sendMessage` alone. Run the file again.

```text
● saves 2000 letters and refuses one more
  Received promise resolved instead of rejected
```

![](checkpoint:schema)

The model accepted the extra `x`. Restore the schema, repeat the command and check `git diff -- app.mamba` is empty. Keep all deliberate mistakes local and out of commits.

For the limit we’re using plain `x` characters. The code checks the length of the trimmed string in JavaScript. One visible symbol can take more than one UTF-16 code unit. We haven’t established how a reader would count emoji.

### Find the other refusal

```bash
MAMBA_PARSER=fast npm test -- --coverage
npx mamba --strict --bare --cjs --print app.mamba | cat -n
```

Look for six suites and **29** passes. Keep a private crop of the table to compare with the next run. Coverage counts statements, branches, functions and lines that ran. Find `app.mamba` in the table and read the last column. Here’s part of my first run.

```text
File        % Branch   % Lines   Uncovered Line #s
app.mamba      70       92.89    82,94,198,245,247,258,274,278,288-290,306
```

![](checkpoint:coverage)

Line 94 of my source registers the outbox route. What’s that got to do with a long letter? Jest counted lines in the **compiled JavaScript**. That second command prints it with line numbers. Compare the words as well as the numbers. Yours may move.

```text
93    if (body.length > 2e3)
94      refuse(400, 'body is at most 2000 characters');
```

That’s the explanation Bran needed. How did the model test for 2,001 pass without ever visiting line 94?

### Make the decision on this page

These are invented results for a release review. The check for the wrong build still needs a person. Predict how many problems belong in the report and how many should keep the hall closed.

```mamba run=checkpoint-7-4
plan = [
  {risk: 'mail leak', rank: 'blocker', result: 'pass'}
  {risk: 'lost oil', rank: 'blocker', result: 'fail'}
  {risk: 'vague reply', rank: 'defect', result: 'fail'}
  {risk: 'wrong build', rank: 'blocker', result: 'pending'}
]

unresolved = plan.filter (row) -> row.result isnt 'pass'
hold = unresolved.filter (row) -> row.rank is 'blocker'

forEvery row in unresolved
  present row.result, row.risk

present 'Blockers left', hold.length
panic 'Check the release decision' unless hold.length is 2
panic 'Where did the defect go?' unless unresolved.length is 3
present 'ok: checkpoint-7-4'
```

![](checkpoint:checkpoint-7-4)

Change just `pending` to `pass` and run again. There’s one blocker left. The prediction in the program still says two. Restore the pending result. Now change the defect to a blemish. Does it disappear from the report? Restore the original and run once more.

## Where it breaks

![](diagram:session-7-4/fig2-diagnosis)

### A write failed and the test still failed

Read the first difference. A duplicate key has code `11000`. A negative quantity gives a `ValidationError` with `errors.qty.kind` set to `min`. A rejected promise by itself could mean the database never started.

If the duplicate succeeds, compare the actual owner and item in both attempts. Check the compound index in `app.mamba`. Follow `ready()` from `tests/setup.mamba` to `Holding.init()`. We wait for the model and its indexes before attempting the writes. Don’t add a sleep.

### I tested the minimum and Bran still has minus 47

Find `Holding.create` in your new test. Now find `findOneAndUpdate` in `spend`. The second operation changes a quantity with `$inc`. A rule checked when you save a document won’t protect that operation for you. Which field has to be in the filter **when the debit happens**? Keep the overspend test and its fresh GET.

### The table looks good but the answer is wrong

A branch can run and return the wrong sentence. Look for a test that would fail if you changed only the sentence. Also check which files the table counts. Mine included `tests/helpers.mamba` and `tests/http.mamba`. It had no idea whether a browser opened.

If the table is empty, compare the test script with 7.2. Keep `--no-cache`. If the number points past the end of your source, print the compiled file. In my copy line 306 belongs to a helper the compiler generated. Look for the condition that uses it before deciding which user could be hurt.

## Your turn

### Give Bran a better answer

Write a test that sends the 2,001-character draft through `POST /api/messages`. Ask for the status, the exact explanation and a count of stored letters. You need Sera and Bran from the outer setup, and **no letter** from the inner setup. Where does the test go?

Compare with my addition at the end of `tests/messages.test.mamba`. Start at the left margin, outside `describe`.

```mamba
it 'explains the letter limit and saves nothing over it', ->
  draft = {recipient: sera._id, body: 'x'.repeat(2001)}
  reply = waitForIt post(bran, 'messages', draft).expect 400
  expect(reply.body).toEqual {error: 'body is at most 2000 characters'}
  expect(waitForIt Message.countDocuments()).toBe 0
```

```bash
npm test -- --runTestsByPath tests/messages.test.mamba
```

Look for nine passes. Now change only `if body.length > 2000` to `if body.length > 2001` inside `sendMessage`. Keep the schema at 2000. Predict which of the three comparisons will stop the test. Repeat the command.

```text
-   "error": "body is at most 2000 characters",
+   "error": "Check the id or request body",
```

![](checkpoint:route)

We got our 400. The route let the draft reach the model. The model refused it and the shared error handler gave Bran the general answer. The test stopped at the reply, so we haven’t seen the count on this run. Restore the comparison, run again and find the ninth pass. Now we know what happened to the draft.

![](trace:clearingPair)

### Let Bran ask for Sera’s mail

Keep the good version of the length check. In `inbox` only, temporarily change `Message.find({recipient: req.userId})` to `Message.find({})`. Run the messages file again. Which assertion fails first?

Sera still gets one letter. The sender still has exactly the right fields. Find `lists the letter only in the recipient inbox`. Jest expected `Array []` for **Bran**. It received an array containing a letter. He didn’t even need to guess an ID.

![](checkpoint:inbox)

Restore the filter now. Rerun the file. Record both deliberate changes, the failed assertions and the repairs under **Rehearsed regressions** in your plan. Include the earlier model change too. Save private crops that show only the comparison and the test name. Leave out IDs, tokens, paths and account details.

```bash
git diff -- app.mamba
MAMBA_PARSER=fast npm test -- --coverage
MAMBA_PARSER=peg npm test
```

Expect an empty diff and these totals in both runs if you used my tests.

```text
Test Suites: 6 passed, 6 total
Tests:       30 passed, 30 total
```

![](checkpoint:clone)

Find the line that disappeared from the uncovered list. In my copy it was 94. What did the new assertion teach you that the change in percentage couldn’t?

### Finish the plan

Build at least eight rows. Include the four model rules, the route explanation, mail privacy, the rollback and a browser observation. Add a manual row for verifying a release. For each automated claim give the file, test or function name and the comparison that matters. Mark missing cases and explain what it would take to check them.

Review the remaining uncovered lines in `accounts.mamba` and `app.mamba`. You can group related lines under one risk. Give each group a rank and a next step. Here are three of mine.

| Clue | Who could be hurt? | What would I try? |
| --- | --- | --- |
| Choose another account | Bran might be told he transferred oil to himself. | Defect. Send to his own ID, expect 400 and read the pack again. |
| Enter a display name | Sera might receive mail with a blank name. | Defect. Register with just spaces and check the reply and the user count. |
| Transfer needs a replica set | Both traders need a clear refusal if transactions are unavailable. | Defect. Record a gap. Our suite deliberately starts a replica set. Keep that protection in place. |

For the hand check, write down how you’d identify the build and send a fictional letter between two practice accounts during an approved release exercise. Use the [release notes from Unit 6](/learn/6-4-opening-the-world-gate/). Leave this check pending today.

## The quest

![](diagram:session-7-4/fig3-evidence)

### Give your work to a fresh copy

The next person to run these tests gets what you committed. Which files might only exist on your laptop?

```bash
git status --short --branch
git check-ignore .env coverage/
git add -- TESTPLAN.md tests/models.test.mamba tests/messages.test.mamba
git diff --cached --check
git diff --cached
```

If you edited `.gitignore`, stage and review it too. Check all three temporary edits are gone from `app.mamba` and the working tree has no other surprises. Keep the screenshots, generated output and settings out of the commit.

```bash
git commit -m "Check the hall schema and explain the letter limit"
git status --short
git rev-parse HEAD
```

Write down the revision. Start from this clean `add-tests` checkout. Clone the local commit into a new temporary folder. This works before you push. It gives the copy a fresh working tree on a machine that still has your tools. Keep the same clean shell and both browser ports free.

```bash
review=$(mktemp -d) && (
  set -e
  git clone --no-local --single-branch --branch add-tests . "$review/hall-api"
  cd "$review/hall-api"
  git rev-parse HEAD
  cat e2e/client/revision.txt
  npm ci
  npm --prefix e2e/client ci
  npx playwright install chromium
  npm test
  npm run test:e2e
  git status --short
)
```

Compare the two API revisions. Compare the client revision with the one you recorded earlier. The client snapshot travels inside the API repository. A change in your separate `hall-client` folder won’t reach this run until you refresh the snapshot as in 7.3.

Look for the Jest totals and then the two browser lines. Check that the command finishes successfully and Git reports a clean tree.

```text
PASS Bran · 1 unread → opened → 0 after reload
PASS 401 · login form still visible
```

| First trouble | Where to look |
| --- | --- |
| Install fails | Compare both tracked lockfiles with their manifests. Look for a dependency pointing to a file that only exists on your laptop. |
| Database setup fails | Check the local executable, clean shell and earliest setup error. Keep the guard. |
| Chromium can’t start | Check the browser installation and system dependencies from 7.3. |
| A port is busy | Identify the listener. Stop only a practice process you own. |
| A browser check fails | Compare the client revision and the exact words the test was waiting for. |

Fix the original checkout, review and commit the correction, then start again in a new folder. Don’t copy in a working `.env` or `node_modules`. Save the last lines privately. The parentheses put you back in the original checkout. Use `printf '%s\n' "$review"` to identify the disposable folder privately. Remove only that verified temporary folder when you’re finished.

### Give the next reader a report

Extend `TESTING.md` from 7.2 and 7.3. Preserve the earlier observations. Write the revision you just tested **before** committing the report. That way your report can name a real commit. The next commit adds the report itself.

```markdown
**Clearing the Training Dungeon**

- API revision tested in a clean copy — ...
- Client snapshot revision — ...
- Date, Node, mongod, MambaScript and browser versions — ...
- Install commands and prerequisites — ...
- Jest commands, parser, passed, failed and skipped — ...
- Browser command and observed PASS lines — ...
- Real components, disposable databases and any substitutes — ...
- Coverage before and after, named branch and remaining risks — ...
- Change, failed comparison and successful repair for each rehearsal — ...
- Manual check, expected evidence and current status — ...
- Known gaps, including anything modeled or unverified — ...
- Maintenance — ...
```

Say which test you’d read first if the letter policy changed. For an intermittent browser failure, describe how you’d check the login response and the wait for visible text before adding a retry. Be specific about what remains unknown. We’ve seen the API’s explanation. Have we seen it on Bran’s screen?

```bash
git add -- TESTING.md
git diff --cached --check
git diff --cached
```

When the report is safe to share, run `git commit -m "Record the clean checkout and remaining risks"`. Verify `git status --short` is empty and save `git rev-parse HEAD`. If you changed anything executable, repeat the clean run on that revision.

### Review the pull request

**Local practice.** If you’re working offline, review `git diff main...add-tests` and use the report as a draft pull request. Write down which results would still need GitHub. Keep the branch. A local clone can’t tell you whether a hosted runner passed.

**Course remote.** Use your own approved practice repository. Confirm the destination privately and check whether a merge would trigger a deployment. Keep this exercise on a repository where the merge won’t change a live service. Check the branch and diff before sharing.

```bash
git status --short --branch
git diff --stat main...add-tests
git push -u origin add-tests
```

Open a pull request into `main` from `add-tests` as in [Guild Sync](/learn/1-4-guild-sync/). Use **Check the hall’s letters and packs** as the title. Link the plan and report. Name one failure you caught and one gap you’re keeping open.

On the PR, compare its latest commit with the one you pushed. Open the run for the pull request in Actions. Find the `hall` job and read **Jest** and **Chromium**. A passing push run, a skipped step or a missing check leaves work to do. If anything fails, read the first failure, fix the branch, push and check the latest run again.

After the required review and passing checks, merge the PR on GitHub. Verify the run on `main` separately. In the original checkout run these commands.

```bash
git switch main
git pull --ff-only origin main
git log -1 --oneline
```

Compare with the merged revision on GitHub. Keep the PR, run links and result for the merged revision in your private evidence. Mark anything you couldn’t verify. Merging the tests gives us no new observation about a deployed hall.

### Will a second click work?

In [Kofu server functions](https://kofu.codecomeup.com/docs/actions/), try **Can the visitor try again?** in the original fullstack greeting starter. Interrupt just the first action. If the page says to try again but the button stays disabled, which check catches it?

![](checkpoint:retry)

## Side quests

Try **What else came back?** in [Testing with Jest](/docs/hard-parts/testing-with-jest/). Which matcher could accept a reply that exposes Bran’s email? Then read the outbox code. What would you expect the recipient object to contain?

### How many visitors made it through?

A separate **load test** asks what happens as people keep arriving. Try reading this invented Artillery report without sending any traffic. A scenario starts five visitors a second for 30 seconds, then twenty a second for 60 seconds. Each visitor logs in, reads the catalog and sends one letter. A complete journey earns two 200s and one 201.

You see 2,700 replies with 200, 1,300 with 201 and 50 with 409. The response time at the 95th percentile is 180 milliseconds. About 95 percent of the measured responses finished within that time. Did 95 percent of the visitors finish their journey that quickly?

Work out the 1,350 planned arrivals. Compare the 4,050 replies with the number of successful letters. Fifty expected successes are missing. You’ll need results per step to diagnose them and end-to-end timings to answer the question about visitors. Keep the numbers labeled **modeled**. We haven’t measured the hall’s capacity.

## Before next session

Leave the tests repaired and the practice processes stopped. Keep the plan and report with the code. Leave `main` checked out if you merged, or `add-tests` if you’re still practicing locally.

Bran puts the loose stone back in his letter. You’ve been asking whether he can send it. Before you build another hall, ask him about the last time he needed to warn somebody about those stairs.

Bring one question like that about a person you could interview to [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/). That’s where your capstone starts.
