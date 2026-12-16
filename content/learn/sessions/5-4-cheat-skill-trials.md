---
title: Cheat Skill Trials
subtitle: Time a rebuild and decide whether to keep it
hook: "Bran has one bottle. Two requests arrive. Before you let anyone rebuild the spending rule, decide what the replies and the next pack read must say. Then put the whole job on the clock."
read: 60
artifact: "A timed spend rebuild in two local repositories, the original and rebuilt results side by side, and a decision in docs/prompt-log.md about what belongs on main"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/testing-with-jest/
  - /docs/basics/modules/
say:
  - "If two people have receipts for the last bottle, does a shelf count of zero prove the shop got it right?"
  - "What will you count while the assistant is thinking? What about the time you spend checking its answer?"
  - "Which caller could we break even if the Spend one button works?"
---

## The hook

Bran holds one bottle of lamp oil. He opens the hall in two tabs. Both show **Lamp oil 1**. He clicks **Spend one** in both before either page gets a reply.

A minute later the shelf count is zero. Would you sign off on the new version?

Suppose both tabs got a receipt. Each read 1, took away 1 and saved 0. The final quantity looks perfect. The guild just sold the same bottle twice.

Your trial has two questions. Can you put spending back without losing the protection you built in [the Guild Hall](/learn/4-15-the-guild-hall/)? And how much time does that take once you include finding out whether it works?

## The idea

### Draw the two receipts

Write down the statuses you want and the balance you expect on a fresh read. Then draw a line under the one database operation that decides who gets the oil. Keep that drawing beside you. A beautiful screen can hide a bad decision at the database.

You also need a second drawing. Follow a transfer from Bran to Sera. Circle the function it shares with **Spend one**. If Sera’s pack is full, what must happen to Bran’s debit? This is why your trial includes a route you won’t edit.

![](diagram:session-5-4/fig1-model)

### Separate two kinds of baseline

**Behavior** is easy to recover. Run the working hall with fresh accounts. Save the answers. Run those same checks on the rebuild.

**Time** is harder. A pair of commit dates in 4.15 might include lunch, a broken database and an hour spent learning transactions. Record that as historical context with its source if it helps. Leave the ratio blank unless you time both attempts from the same starting code.

Choose a path before reading the solution.

- **One sitting.** Measure one rebuild. Use the assistant from 5.3 if you have one and can share the selected material. You can also work offline with the supplied draft below. Label that run “supplied draft.” Either way, you’ll get a cost for that workflow.
- **Two sittings.** For a comparison, do a hand rebuild and an assisted rebuild from the same two removal commits. Give both the same cases, notes, tools for checking and finish line. Record the order. The second attempt gets practice for free. Even a careful pair of runs describes your experience with this feature.

You can do the whole local exercise without an AI account or an internet connection once the hall and its dependencies are installed. If you can’t run the local database today, work through the drawings, the review and the checkpoint. Record the missing evidence as **not run** and leave both versions on `main` alone.

### Decide when the clock stops

Time the common setup once, from writing the cases through proving the feature is gone. Record it separately. For each attempt start a fresh clock at that pair of commits. Keep a running sum in each column. Include waiting time. Put breaks outside the clock and note them.

| Prepare | Implement | Review | Test | Repair |
|---|---|---|---|---|
| Plan, select context, write briefs | Write or wait for both first drafts | Read both diffs and explain them | Run checks and capture evidence | Follow-ups, fixes, renewed review and full reruns |

Stop when you can explain both changes with the chat closed and the evidence is recorded, or when you decide to stop trying. Record the latter as unfinished. Count each minute once. Report setup plus the row for the full cost of one trial. Compare the two row totals for the cost of rebuilding from the frozen start. Note any final integration time separately.

## The demonstration

### Write the rules while the hall still works

Use Node 24 and the two local projects from 5.3. Open a terminal in each project and run the following in **both**.

```bash
git status --short --branch
git rev-parse HEAD
git branch --list ai-feature-spend trial-hand
```

Start only if each is on `main` with no changes and the trial names are unused. Save the two hashes in private notes outside both repositories. Save unrelated work separately first. In the API check `git check-ignore .env` prints `.env` and `git ls-files -- .env` prints nothing. Check that the hall uses only the local practice database from 4.15. Keep settings, credentials, headers, account ids and raw transcripts out of the record.

Start the setup timer. Use your notes for the log until the branch decision. Copy this table and fill in observations as you go. The middle column is a prediction.

| Case | Required observation | Original | Rebuild |
|---|---|---|---|
| 1. Fits | Spend 2 of 3. Status 200, returned holding and fresh pack both say 1. | | |
| 2. Short | Spend 50 of 3. Status 409, error `not enough`, fresh pack still 3. | | |
| 3. Catalog | The same items and fields come back after the spends. | | |
| 4. Input | Missing or malformed item id, missing amount, 0, −1, 1.5 and the string `"1"` each give 400. Quantity stays 3. | | |
| 5. Owner | No token gives 401. Another player with no oil naming the owner in the body gets 409. The owner keeps 3. | | |
| 6. Last bottle | Two requests together. One 200, one 409, then 0 in the pack. | | |
| 7. Screen | Pending shows 1. Success shows 0. Refusal shows 409 and keeps 0. Boots stay at 1. | | |

Also record the transfers, the message checks from `HALL.md`, the unread count from 5.2 and the length checks from 5.3. If you change a requirement later, rerun the original and label the change.

Create the branch in **both** repositories. Check the branch name in both before editing anything. If either command fails, stop there.

```bash
git switch -c ai-feature-spend
git branch --show-current
```

![](trace:trialReceipt)

### Add the missing checks

In `hall-api`, copy the complete 4.15 verifier with both its letter and pack sections. Check that `trial.mamba` is a new name.

```bash
test ! -e trial.mamba && cp verify.mamba trial.mamba
```

Append this to **the copy**. It uses the existing `ask`, `account`, `balance`, `one`, `oil` and `items` from that file. If your verifier has extra cases, keep them and use fresh variable names where needed. Nia gets three bottles. Sol gets none. A bug that accepts the string `"1"` now has something real to spend.

```mamba fragment
outsider = waitForIt account 'Sol'
tester = waitForIt account 'Nia'
spendPath = '/pack/spend'
waitForIt ask tester, '/pack/give', 201, {one..., amount: 3}
waitForIt balance tester, 3

invalid = [
  {item: oil._id}
  {amount: 1}
  {item: 'bad', amount: 1}
  {one..., amount: 0}
  {one..., amount: -1}
  {one..., amount: 1.5}
  {one..., amount: '1'}
]
forEvery sample in invalid
  present "Invalid amount or item", sample.amount
  waitForIt ask tester, spendPath, 400, sample
  waitForIt balance tester, 3

waitForIt ask nothing, spendPath, 401, one
waitForIt ask outsider, spendPath, 409, {one..., owner: tester._id}
waitForIt balance tester, 3
denied = waitForIt ask tester, spendPath, 409, {one..., amount: 50}
check denied.error is 'not enough', '409 names the shortage'
waitForIt balance tester, 3
used = waitForIt ask tester, spendPath, 200, {one..., amount: 2}
saved = waitForIt balance tester, 1
check used._id is saved._id and used.qty is 1, 'reply matches the saved holding'
catalogNow = waitForIt ask tester, '/items', 200
check JSON.stringify(items) is JSON.stringify(catalogNow), 'catalog still unchanged'
```

Read the earlier race in the same file. Why start both requests before waiting? Why sort their statuses? The race can expose a bug, but a server might happen to process the requests in sequence. You’ll also inspect the update itself.

### Run the original

Use the existing hall data directory. In the database terminal start the 4.15 replica set again if it’s stopped.

```bash
mongod --bind_ip 127.0.0.1 --port 27018 --dbpath "$HOME/guildhall-data" --replSet hall --oplogSize 64
```

Wait for the primary as in 4.15. Leave the database running through the trial. In the API terminal start the server. Wait for `listening on 4100`.

```bash
cd ~/projects/hall-api
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT
npx mamba --strict server.mamba
```

In a separate checks terminal run all three files. Stop at the first failure. Each run creates fictional accounts in your practice database.

```bash
cd ~/projects/hall-api
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT
npx mamba --strict trial.mamba &&
npx mamba --strict unread.mamba &&
npx mamba --strict remaining.mamba
```

Find `reply matches the saved holding` and `catalog still unchanged`. Read back through the earlier lines. For transfers look for 2 and 0 becoming 1 and 1, then 1 and 99 staying put when the credit fails. Record the two race statuses and the read of 0. For the letter check the recipient’s 200, both 403s, missing letter 404, bad id 400 and no token 401. Keep the unread sequence and evidence that a trimmed length of 2000 succeeds and 2001 fails.

![](checkpoint:receipts)

In the client terminal run `cd ~/projects/hall-client` and `npm run dev`. Open [the local hall](http://localhost:5173/). Use a fresh fictional account for **each** screen run. Register, log in, then do this.

1. Take one Lamp oil and one Trail boots. Check each appears once in **Pack**.
2. Open the Network panel and slow the connection. Spend the oil. While the POST is pending check that the button is disabled and the oil still says 1. On 200 expect 0.
3. Spend again at zero. Look for `409 · not enough` and 0. Turn throttling off and reload. The oil is still at 0 and the boots at 1. Both names and kinds remain visible.
4. Check that the inbox shows zero unread and typing 🦊 in **Message** leaves 1998. Log out.

Compare the same two rows at each point. The dashed border comes from the temporary `button:disabled` rule in [5.3’s form check](/learn/5-3-summoned-familiars/). Inspect the button’s `disabled` attribute to check it without the styling.

![](checkpoint:before)

![](checkpoint:waiting)

![](checkpoint:after)

![](checkpoint:refusal)

A screenshot after the reply can’t show the pending state. Write what you saw during the wait. If the request finished too quickly, repeat with another bottle and more delay.

Stop the API and client with **Ctrl+C**. If the original fails a required check, investigate before removing any code. In the API commit the frozen checks after reading them.

```bash
git add -- trial.mamba
git diff --cached
git commit -m "Freeze the spend checks"
```

### Prove the feature is gone

Check `git status --short --branch` in both folders again. Both must be clean on `ai-feature-spend`.

- In `hall-api/server.mamba` remove only `spend`, `spendRoute` and the route line for `POST /api/pack/spend`. Leave `validateChange`, `credit`, `give` and `transfer` alone. Transfer now has a missing dependency. Don’t call it in this intermediate state.
- In `hall-client/src/Hall.mamba` remove the `if action is 'spend'` block inside `run`, the `spendOne` method and the **Spend one** button. Keep the row and the **Take one** button.

Restart both apps. In the checks terminal run this without a token.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -X POST http://localhost:4100/api/pack/spend
```

With the route present, `requireUser` would have answered 401. Now the fallback should answer **404**. Log back in, confirm the pack rows appear without **Spend one**, then log out and stop both apps. Review `git diff` and `git status --short` in both. In the API run the first pair of commands. In the client run the second pair.

```bash
# hall-api
git add -- server.mamba
git commit -m "Take spend out for the trial"
```

```bash
# hall-client
git add -- src/Hall.mamba
git commit -m "Take spend out for the trial"
```

Record `git rev-parse HEAD` in each. These are the **two starting hashes**. Stop the setup clock.

For the two-sitting path, run `git switch -c trial-hand` in both now. Time and finish a hand implementation using just your rules and the existing callers. Skip the supplied draft and go straight to **Review, test and decide**. Run those checks, then commit that version on `trial-hand` in each repository. Stop the apps, confirm clean trees and run `git switch ai-feature-spend` in both. Verify the two starting hashes again. Keep the first solution out of the second attempt. If you already read the drafts, disclose that head start.

### Start the attempt

Start the clock. Sketch where each change belongs. For an assisted run use the permissions from 5.3. Supply only the reviewed excerpts needed for each step, with the seven rules and relevant project conventions. Keep Git, shell commands, settings and test execution in your hands. Omit history and previous solutions. If working offline, write your own plan and review the draft below as the proposed change.

Use these four turns as a starting point. Save the actual briefs and corrections with case numbers in your notes. The client gets its own context.

```text
1. Plan only. Trace a spend and a transfer. For cases 1–6, name the
   inputs, expected replies and fresh reads. Show how two simultaneous
   requests can both appear to succeed. Stop before writing code.

2. API only. Propose a MambaScript patch for server.mamba. Restore
   spend(ownerId, itemId, amount), spendRoute and the protected POST.
   Use validateChange and refuse. Keep the existing transfer caller,
   schemas, tests and other handlers unchanged. Explain what decides
   the last bottle in one database operation.

3. Client only. Propose just the spend action, spendOne and its button
   in src/Hall.mamba. POST pack/spend with item and amount 1 via @request.
   On 200 the reply is a holding with an item id. The displayed pack
   has nested item details. Preserve them. Meet case 7 and keep the
   existing busy, abort and error behavior.

4. Review only. Given these sanitized changes, identify a case where
   the screen could look correct while data or another caller is wrong.
   Give a check I can run. Do not edit files or run commands.
```

Before you accept a plan, try this one on paper. “Read the holding. If there’s enough, subtract and save.” Let both requests finish the first sentence before either does the second. Point to the missing guarantee.

### Inspect the supplied draft

In `server.mamba` put these functions just above `credit`.

```mamba fragment
spend = (ownerId, itemId, amount) ->
  validateChange itemId, amount
  enough = {owner: ownerId, item: itemId, qty: {$gte: amount}}
  debit = {$inc: {qty: -amount}}
  updated = waitForIt Holding.findOneAndUpdate enough, debit, {returnDocument: 'after'}
  refuse 409, 'not enough' unless updated
  updated

spendRoute = (req, res) ->
  updated = waitForIt spend req.userId, req.body?.item, req.body?.amount
  res.json updated
```

Put the route between the give and transfer routes.

```mamba fragment
app.post '/api/pack/spend', requireUser, spendRoute
```

What if the filter had only `item` and `qty`? An empty pack could spend another player’s oil. What if you omitted `returnDocument: 'after'`? The write could succeed while the screen receives yesterday’s count. Find the comparison in case 1 that catches it.

The filter checks the owner, item and current quantity **as part of the write**. The decrement changes the next request’s chances of matching. A miss goes through `refuse`, which sets the public error the hall’s middleware knows how to send. Keeping the helper independent of `res` lets the transfer transaction use the same debit.

In `src/Hall.mamba`, put this block inside `run` after the take action, before `onFail`. Match the indentation of the other actions.

```mamba fragment
      if action is 'spend'
        updated = waitForIt @request 'pack/spend', {item: value, amount: 1}
        return if signal.aborted
        pack = @state.pack.map (row) ->
          return row unless row._id is updated._id
          {row..., qty: updated.qty}
        @setState {pack, notice: 'Spent one'}
```

Alongside `takeOne` put this method.

```mamba fragment
  spendOne: (id) => => @run 'spend', id
```

Inside the **Pack** loop put this button immediately below the row’s `span`.

```mamba fragment
              button {disabled: locked, onclick: @spendOne(row.item._id)}, 'Spend one'
```

Follow the two ids. The **item** id goes to the server. The **holding** id identifies the row to update. Only its quantity changes. On 409, `@request` throws before the map runs and the existing `onFail` shows the refusal.

### Review, test and decide

In each project run the following before staging anything.

```bash
git status --short --branch
git diff --stat
git diff
git diff --cached
```

Expect changes only in `server.mamba` and `src/Hall.mamba` across the two repositories. Check the whole diff against the removal commits. Reject unrelated edits. Explain the guarded write, the source of the owner id, the two different ids on the client and the error path without help.

Restart both apps. Repeat **Run the original**, including all three verification files and a fresh account on screen. Enter the actual results in the second evidence column. For a failure, save the smallest example that exposed it, what you changed and the new result. Reread both diffs and rerun the whole set after each repair.

Stop the apps. Close the assistant. Write three sentences answering these questions. What could go wrong if two tabs spent the last bottle? Which line prevents it? Why does a refused transfer leave Bran’s pack alone even if his debit succeeded inside the transaction?

Record the clock. If both attempts ran to completion on the same terms, divide hand minutes by assisted minutes. A result below 1 means assistance took longer. Show the implementation-only calculation beside it if that denominator is positive. Explain the gap. If either time is missing or you changed the terms, write **no comparable pair** and the reason.

### Try the arithmetic

These are invented minutes. Both rows go in the column order above. What happens to a 22-minute implementation advantage when the other four columns count? Predict the two totals and whether skipping the race should allow a comparison.

![](trace:trialClock)

```mamba run=checkpoint-5-4
# Fictional minutes. Change a result below and predict the decision.
hand = [8, 28, 6, 12, 0]
helped = [8, 6, 12, 12, 16]
total = (row) -> row.reduce ((sum, n) -> sum + n), 0

required = ['fits', 'short', 'catalog', 'input', 'owner', 'race', 'screen', 'regressions', 'review']
complete = (results) ->
  required.every (name) -> results[name] is 'pass'

results =
  fits: 'pass'
  short: 'pass'
  catalog: 'pass'
  input: 'pass'
  owner: 'pass'
  race: 'not run'
  screen: 'pass'
  regressions: 'pass'
  review: 'pass'

compare = (sameStart, first, second) ->
  return 'hold' unless sameStart and complete(first) and complete(second)
  total(hand) / total(helped)

baseline = {results..., race: 'pass'}
present 'Implementation minutes', hand[1], helped[1]
present 'Whole minutes', total(hand), total(helped)
present 'Without the race', compare yes, baseline, results
present 'Different starts', compare no, baseline, baseline
present 'Both complete', compare yes, baseline, baseline
panic 'A skipped check counted' if complete results
panic 'Different starts counted' unless compare(no, baseline, baseline) is 'hold'
panic 'Check the totals' unless compare(yes, baseline, baseline) is 1
present 'ok: checkpoint-5-4'
```
![](checkpoint:checkpoint-5-4)

The implementation step saved 22 minutes in this example. The full rows tie. Change a result to `'fail'` in a copy and explain why a tally of passing checks could miss an omitted case. The checkpoint models a decision. Only your own hall can supply the observations.

### Keep the right version

A complete rebuild can still be harder to maintain. If you prefer the original, keep it. If a check failed, was skipped or you can’t explain a change, keep the original too.

To **keep the original**, save the notes and any partial work on the trial branches. Review the specific files and commit the work you want to keep on those branches. Confirm `git status --short` is empty in each repository before `git switch main`. Record **not merged** and why. Don’t carry unfinished edits onto `main`.

To **keep the rebuild**, stage only the reviewed file in each repository. In the API run `git add -- server.mamba`. In the client run `git add -- src/Hall.mamba`. Then run these steps in both, pausing after each inspection. For a hand attempt, commit on `trial-hand` and stop at the status check before returning to the second attempt.

```bash
git diff --cached --check
git diff --cached
git commit -m "Rebuild and check spend"
git status --short --branch
```

Pick the same winner in both repositories. If the hand attempt wins, switch both clean repositories back to `trial-hand` and use `trial-hand` in place of `ai-feature-spend` in the merge command below. Before merging **either** repository, confirm both are clean on the winning branch. In each, check `git rev-parse main` still matches the original hash for that repository. Review `git diff main...HEAD` to see the net change, including the new API checker. If anything changed underneath you, stop and test the combined work separately. The two repositories have independent histories. Git can’t merge them as one operation.

Only after both reviews pass, run this in each repository.

```bash
git switch main && git merge --ff-only ai-feature-spend
git log --oneline -3
git status --short --branch
```

If either operation fails, stop and inspect both branch tips before proceeding. Don’t force a merge. Restart both apps from the chosen `main` branches. Repeat the screen check and run the check files again. If you kept the originals, use `verify.mamba` in place of the trial file that stayed on its branch.

## Where it breaks

![](diagram:session-5-4/fig2-diagnosis)

### Unfair speed comparison

You timed the entire Guild Hall project against a patch for one button. List what each attempt included. If the starting pair or finish line differs, keep the observations and drop the ratio. If your brief included a working solution, call the task integration and review.

### Lost understanding

The screen is right but you can’t say why the update uses `$gte`. Try a holding of one and an amount of one. Would a strict greater-than check sell that bottle? Now try a holding of zero. Explain which request should fail and how the helper tells both callers.

### Demo-only success

The button works, yet the transfer to a full pack leaves Bran short. Find the call to `spend` inside the transaction. Check that a refused credit throws through the transaction and that the debit still uses the same database connection. Read **both** balances again. A 409 alone can hide a lost bottle.

## Your turn

Repeat the trial from your own predictions. Choose one additional risk before you freeze the checks. For example, Nia has three bottles and requests two twice at once. Predict the pair of statuses and the remainder. Would a guard that only checks for a positive balance catch this?

1. Add the new row to your table. Give the test its own account and confirm its opening balance.
2. Use the 4.15 race as a pattern. Start both requests before waiting for either. Check the two statuses together and reread the pack.
3. Run it against the original and the rebuild with the other cases. Include the extra check in every timed attempt. If you’ve already finished, treat it as a separate follow-up and leave your first timings intact.

## The quest

![](diagram:session-5-4/fig3-evidence)

Write `## 5-4 trial — spend` in the API’s `docs/prompt-log.md`. Use the selected branch for your record. If you kept the original, keep this record with your trial work and return to clean `main` afterward.

- **Start.** Record the two original hashes, two removal hashes, scope, execution order and timing method. Identify your tool and model if known, or name the offline path.
- **Method.** Include the rules, sanitized briefs, corrections, decisions and any changes you declined. Distinguish supplied examples from actual exchanges.
- **Evidence.** Include the filled table, regression results, one observation during the wait and the status of each unrun check. Keep enough detail to reproduce them without using your accounts.
- **Cost.** Include setup, each timed row, totals, and the comparison or the reason you withheld it.
- **Decision.** Include the explanation you wrote alone, the branch decision and the selected `main` hashes from both projects.

With the assistant still closed, name one change to your brief and one change to your verification. Which task would you do by hand next time? Which would you delegate, and what evidence would you insist on seeing first? Point to an actual observation for each choice.

Finish `docs/prompt-library.md` with a `## Lessons learned` section. Turn your most useful brief into a reusable template with a blank for the caller most likely to break. Include an example that needed revision and the case it missed if you saw one. Review and commit just the two sanitized documents on the chosen branch.

### Make a passing test earn your trust

Try **Would your test catch a missing owner?** in [Kofu database integration](https://kofu.codecomeup.com/docs/database/). Run the working version first. Then make the deliberate mistake in the disposable exercise. Which check stops the run before the two requests even start?

![](checkpoint:review)

## Side quests

Read [Testing with Jest](/docs/hard-parts/testing-with-jest/). Choose one check that could use a plain function and another that needs two real database requests. What would a fake database let the second check assume?

Read [Modules](/docs/basics/modules/). Sketch an interface for a shared spend helper. Which argument would tie it to HTTP and make it harder for a transfer to reuse?

## Before next session

Stop the client, the API and then the practice database with **Ctrl+C** in their terminals. Check for clean `main` branches in both repositories. Make sure your local settings remain ignored and the code you selected still includes the unread count and the message counter. Leave any unfinished attempt on its branch.

In [6.1](/learn/6-1-claiming-territory/) you’ll start preparing a server. Keep your two selected commit hashes close. If someone asks what you tested, you should be able to point to the exact pair.
