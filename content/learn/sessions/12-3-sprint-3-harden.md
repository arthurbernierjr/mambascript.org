---
title: Sprint 3 — Harden
subtitle: Freeze a candidate, test it, try to break it, back it up, ship it
hook: "No new features today. Sprint 3 freezes one commit, runs the whole test tree against exactly that commit, attacks the ownership rules with a second account, restores a backup somewhere disposable, and redeploys with the path you already own."
read: 55
artifact: "A tested release candidate with a security review and deployment recovery drill"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/hard-parts/error-handling-design/
say:
  - "Evidence belongs to a commit. A green run with no sha is a rumor."
  - "Headers are configuration. A security review is a request you sent as the wrong user."
  - "A backup you have not restored is a file you hope is a backup."
---

## The hook

Sprint 2 ended with the journey walkable and the core flow obeying a table. Today you do not add anything. You pick one commit, give it a name, and spend the day trying to prove it is not good enough: a Jest and Supertest suite, installed in the first hour the way Unit 7 built the hall's, runs against it, a Playwright journey runs against it, a second account tries to read the first account's records, and the rate limiter and Helmet are checked with a request rather than by reading the file they were configured in. Whatever survives that is the release candidate.

Then the part no earlier unit made you do. You take a backup of the deployed database with `mongodump`, restore it into a disposable database on your own machine with `mongorestore`, and read a record back. Only after that do you redeploy, with `railway up` the way [10-4](/learn/10-4-warding-the-kingdom/) first put the capstone on a URL, or the `deploy.sh` from 6-4 if yours lives on the VPS, and roll back once on purpose so the rollback is a thing you have done rather than a thing you assume. By the end the live URL runs the candidate, and `docs/release-candidate.md` names the sha every piece of evidence was collected against.

> *The armor is tested by the smith striking it, not by the knight admiring it.*

## The idea

A release candidate is a commit with a name. `git tag rc-1` on the commit you intend to ship gives you a fixed point that every test run, every curl, and every screenshot refers back to. The alternative is the thing most people do: test a working tree with uncommitted edits, deploy the branch an hour later with two more edits in it, and wonder next week which of those two trees the green run described. A report that does not name its revision is a rumor about some other tree. Today the sha is written at the top of the evidence file before any evidence is collected.

The second idea is that security is reviewed by operating the app wrongly on purpose. Helmet from 10-1 sets headers, and `curl -I` shows them in three seconds. That is a configuration check. A security review is a second account, created with the seed script, sending a direct request for the first account's record by id. Either the route answers 404 or 403, or it answers 200 and you have the most important bug of the week. You do the same with a field the client never sends, such as `owner` or `isPro` in a request body, and with an expired token. Headers are the easy screenshot. Ownership is the thing a reviewer will try first.

The third idea is recovery. Run this drill on the isolated demo deployment with fictional records only. Keep real user data out of the exercise. A backup is a separate copy of the demo database. A restore is proof that the copy can be read. Those are different facts, and only the second one matters on the day you need it. The drill is to dump the isolated demo database, restore it into a database with a different name on your local MongoDB from 4-5, count the records, and time the whole thing. Then you know what a bad day costs: the age of the newest backup, plus the minutes the restore took.

The fourth idea is that deployment is already solved. The Railway project, database, domain, and variables from 10-4 exist, or the server, Nginx site, pm2 app, and certificate from 6-4 do if you took the VPS path. Redeploying is one command on either path. The thing you have not rehearsed is the step backwards: checking out the previous tag, deploying it, confirming the public journey still works, and coming forward again. A rollback you have performed once under no pressure is a procedure. One you have only read about is a hope.

Napkin version: tag the candidate; run every test against the tag and write the sha on the output; attack ownership and mass assignment with a second account; dump, restore elsewhere, count, time it; redeploy with the path you have; roll back once and come forward; put every result in one file with the sha at the top.

![](diagram:session-12-3/fig1-model)

### Freezing, and what counts as a fix

Start with a clean working tree. Record the result of `git log --oneline -1` and use `git tag rc-1` to mark the candidate locally. Reserve a fresh name if that tag already exists. Keep the tag local while fixing defects. After each fix, commit the change, update only your unpublished local tag, record its new commit ID and repeat the checks. Push the tag once the final revision passes. If a published candidate needs a fix, give the next candidate a new name.

### The test tree, installed today

Unit 7 taught the pattern on `hall-api`: [7-2](/learn/7-2-dungeon-trials/) split the hall into `app.mamba` and `server.mamba`, pointed Jest at a database that must end in `_test`, and sent real requests through Supertest; [7-3](/learn/7-3-the-gauntlet/) added a Playwright journey and a workflow. None of that reached the capstone. 10-1 scaffolded `api/` with the split already made, `app.mamba` exports `{ app }` and `server.mamba` listens, and 10-4's audit listed the missing tests as a Unit 12 gap. This is the hour that closes it. First the API suite, in `api/`:

```bash
cd ~/projects/<capstone-name>/api
npm install --save-dev jest supertest
mkdir -p tests
```

Add `"test": "node --env-file=.env.test node_modules/jest/bin/jest.js"` to the `scripts` in `api/package.json`, next to `seed`. Commit the following dummy settings as `api/.env.test.example`. Allow that template with `!api/.env.test.example` after the `.env.*` rule, then copy it to the ignored `api/.env.test` locally and in CI before running tests. Both database variables must point to the disposable database.

```dotenv
# api/.env.test.example — copy to .env.test before testing
PORT=4100
MONGODB_URI=mongodb://127.0.0.1:27017/<capstone-name>_test
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/<capstone-name>_test
JWT_SECRET=test-only-not-a-secret-but-at-least-thirty-two-characters
PAGE_ORIGIN=http://localhost:5173
STRIPE_SECRET_KEY=sk_test_placeholder
STRIPE_WEBHOOK_SECRET=whsec_placeholder
STRIPE_PRICE_ID=price_placeholder
ANTHROPIC_API_KEY=placeholder
AI_MODEL=fixture-only
AI_DAILY_TOKEN_BUDGET=50000
AI_ENABLED=true
NODE_ENV=test
DRAFT_MODE=normal
```

Compare the template with the names in `config.mamba`. Keep `DRAFT_MODE=normal` for offline fixtures and block external provider calls in tests. Check that no inherited environment variable points to a real service.

`jest.config.cjs` uses `mambascript/jest` as its transform, recognizes `.mamba`, and selects `tests/**/*.test.mamba`. This configuration and `tests/setup.mamba` are 7-2's files, copied in with one change: the setup requires the app with braces, `grab {app} from '../app'`, because 10-1 exported an object and the hall exported the app itself. The guard that refuses any database not ending in `_test` stays word for word. Then the first test files. `tests/auth.test.mamba` is 7-2's register-and-login pair against `/api/register` and `/api/login`. `tests/entries.test.mamba` is the two curls from 12-1 as assertions, create then list, as the fixture account and then as a stranger. In `tests/draft.test.mamba`, create a paid fixture order for the authenticated account before expecting `200` and a `summary`. Verify that an unpaid account receives `403`. `npm test` with no files prints `No tests found, exiting with code 1`, which is correct; with the files in place it prints a `Tests:` line and exits on its own, and if it hangs, 7-2's `--detectOpenHandles` note applies here too.

The browser suite lives at the repository root. Install `@playwright/test` and `mambascript@2` as development dependencies, then run `npx playwright install chromium`. Copy the explicit [7-3](/learn/7-3-the-gauntlet/) setup: authored journey bodies are MambaScript, compiled with strict checking into ignored `.e2e/` JavaScript. Keep Unit 7's small `.cjs` test bridge: Playwright inspects a callback's literal fixture parameter destructuring, which the MambaScript compiler lowers. The bridge receives `{page, request}` in Playwright's expected form and calls the exported MambaScript journey body. Point `playwright.config.cjs` at the bridge tests and keep their generated helper imports aligned with `build:e2e`. The `.cjs` file is runner configuration, not application source.

Change its two web servers to this project: `node --require mambascript/register --env-file=.env.test server.mamba` in `api/`, with `MONGODB_URI` set to a disposable name ending `_e2e`, and `npm run dev` in `client/` on 5173. Keep the database guard and server cleanup from Unit 7. Run through `npm run test:e2e` so compilation always precedes Playwright. Adapt the workflow's working directories to `api` and `client`, install each lockfile with `npm ci`, and compile browser tests before the CI run. The commit SHA in the evidence identifies exactly this code.

```bash
cd ~/projects/<capstone-name>/api
git rev-parse --short HEAD
mkdir -p ../docs/evidence
set -o pipefail
npm test 2>&1 | tee ../docs/evidence/12-3-jest.txt
```

```text
a9f3c1d
PASS tests/auth.test.mamba
PASS tests/entries.test.mamba
FAIL tests/draft.test.mamba
  ● POST /api/entries/draft › returns a summary
    expect(received).toBe(expected)
    Expected: 200
    Received: 502
Tests: 1 failed, 11 passed, 12 total
```

This example shows a previous run with a missing `DRAFT_MODE`. The adapter tried the provider path and the test received 502. The template now selects the normal fixture, so expect 200 with a `summary` and no provider call. If you encounter that failure, check which environment file the test command loads. That is a test-environment fix, so it is allowed, and it is a commit that moves the tag. A test that is simply wrong about the current contract is rewritten; a test that found a bug gets the bug fixed. Those are the only two outcomes. Deleting a failing test to get green is the third outcome, and it is the one that makes the whole file a rumor.

The browser test is the journey from 12-2 as the fixture account. Run it from the repository root, where `playwright.config.cjs` lives:

```bash
cd ~/projects/<capstone-name>
set -o pipefail
npm run test:e2e 2>&1 | tee docs/evidence/12-3-e2e.txt
```

```text
Running 3 tests using 1 worker
  ✓ e2e/core-flow.spec.mamba:5 sign in, create an entry, see it after reload (4.1s)
  ✓ e2e/core-flow.spec.mamba:21 a failed save keeps the draft (2.3s)
  ✓ e2e/auth.spec.mamba:4 wrong password shows an error (1.2s)
3 passed (9.5s)
```

`e2e/` is empty after the install, because 7-3's inbox spec belongs to `hall-api`, so write `e2e/core-flow.spec.mamba` now; the journey you walked by hand in 12-2 is the script, step for step. One browser test of the real path outranks ten that check a heading exists.

### The review that sends requests

Seed a second account and try the things a stranger would try. The seed script from 12-1 can take an email argument, or you can register through the route. With two tokens, `$A` for `demo@example.com` and `$B` for `other@example.com`:

```bash
ID=$(curl -s -H "Authorization: Bearer $A" http://localhost:4100/api/entries | node -p 'JSON.parse(require("fs").readFileSync(0))[0]._id')
curl -s -i -H "Authorization: Bearer $B" http://localhost:4100/api/entries/$ID | head -1
curl -s -i -X DELETE -H "Authorization: Bearer $B" http://localhost:4100/api/entries/$ID | head -1
```

```text
HTTP/1.1 404 Not Found
HTTP/1.1 404 Not Found
```

First verify that A can read the record and can delete a separate disposable record. An absent route also returns 404. With those controls passing, two 404s for B are correct because the route filters by `owner` as well as `_id`, so a record that is not yours does not exist as far as you are concerned. A 200 on the first line means the `findById` forgot the owner. A 204 on the second line means the delete did. Both are release blockers; both are one-line fixes that move the tag.

Mass assignment next. Set `OWNER_A` to A’s account ID from the login response and send a field the form never sends.

```bash
curl -s -i -H "Authorization: Bearer $B" -H 'Content-Type: application/json' \
  -d '{"title":"Mine now","body":"x","owner":"'$OWNER_A'","isPro":true}' \
  http://localhost:4100/api/entries | head -1
```

Then read the created record back as `$B` and confirm `owner` is B's id and no `isPro` landed anywhere. The 12-1 route builds the document from named fields, so the extra keys are ignored. If your route does `Entry.create(req.body)`, this is where it stops doing that.

Then the two configuration checks, done as requests rather than by reading `app.mamba`:

```bash
curl -s -I https://app.example.org/api/health | grep -i -E 'strict-transport|x-content-type|content-security|ratelimit'
```

```text
content-security-policy: default-src 'self';...
strict-transport-security: max-age=31536000; includeSubDomains
x-content-type-options: nosniff
ratelimit-policy: 100;w=900
ratelimit: limit=100, remaining=99, reset=899
```

The `ratelimit` headers come from `express-rate-limit`. Version 7 renamed `max` to `limit`; `max` still works with a deprecation note, and the standard header format is opt-in. If your 10-1 code still reads `max`, update it while you are here:

```mamba
grab {rateLimit} from "express-rate-limit"
apiLimiter = rateLimit {
  windowMs: 15 * 60 * 1000
  limit: 100
  standardHeaders: "draft-7"
  legacyHeaders: no

}
app.use "/api", apiLimiter
```

An expired token is the last request: take a token you saved two hours ago from a previous session, or sign one with a one-second expiry in a Node one-liner using your `JWT_SECRET`, and confirm `/api/me` answers 401 with `{ "error": "..." }` rather than 500 with a stack. Every request and its first line goes into the evidence file.

### The drill: dump, restore elsewhere, count, time

`mongodump` and `mongorestore` ship in the MongoDB Database Tools, a separate download from the server you installed in 4-5. The [installation page](https://www.mongodb.com/docs/database-tools/installation/installation/) has one section per operating system. `mongodump --version` printing a version is the check that it is installed.

Run the drill only on the isolated demo database, from a machine that already has access. A private service address may work only inside the hosting network. Create a private [mongodump configuration file](https://www.mongodb.com/docs/database-tools/mongodump/) at `~/.capstone-dump.yml` with a `uri` field pointing to that database, including its name. Restrict the file to your account. Keep credentials out of commands, recordings and evidence. Work outside the repository.

```bash
cd "$HOME"
umask 077
mkdir -p backups
mongodump --config="$HOME/.capstone-dump.yml" --out="backups/rc-1-$(date +%Y%m%d)"
```

```text
2026-11-07T10:12:01.883+0000  writing capstone.users to backups/rc-1-20261107/capstone/users.bson
2026-11-07T10:12:01.901+0000  done dumping capstone.users (4 documents)
2026-11-07T10:12:01.904+0000  writing capstone.entries to backups/rc-1-20261107/capstone/entries.bson
2026-11-07T10:12:01.918+0000  done dumping capstone.entries (23 documents)
```

Keep `backups/` outside the project, even with a Git ignore rule. A dump holds password hashes and whatever your users typed; it never enters the repository. If the dump ran on the VPS, bring it down with `scp -r deploy@YOUR-DOMAIN:~/backups/rc-1-20261107 ./backups/`.

The restore goes into your local MongoDB from 4-5, into a database with a different name, so the live data is never touched by a rehearsal. `--nsFrom` and `--nsTo` do the renaming:

```bash
time mongorestore --nsFrom='capstone.*' --nsTo='capstone_restore.*' backups/rc-1-20261107
```

```text
2026-11-07T10:14:33.120+0000  restoring capstone_restore.users from backups/rc-1-20261107/capstone/users.bson
2026-11-07T10:14:33.188+0000  restoring capstone_restore.entries from backups/rc-1-20261107/capstone/entries.bson
2026-11-07T10:14:33.402+0000  27 document(s) restored successfully. 0 document(s) failed to restore.

real    0m0.41s
```

Without `--uri`, `mongorestore` talks to `localhost:27017`, which is the only database you want it talking to during a drill. Then the read-back, which is the actual evidence:

```bash
mongosh capstone_restore --quiet --eval 'db.users.countDocuments() + " users, " + db.entries.countDocuments() + " entries"'
```

```text
4 users, 23 entries
```

The counts match the dump. Open one entry and confirm the fields are the ones your model expects; a restore from a dump made by a newer tool against an older server fails here rather than at the count. Write down three numbers: when the dump was taken, how long the restore took, and how old the newest record in it is. Record what this drill measured. A single restore time and the age of the newest record cannot establish a recovery guarantee. A recovery target also needs a backup schedule and a timed test of the complete service. `mongosh capstone_restore --eval 'db.dropDatabase()'` when you are done, so the next drill starts clean.

### Redeploy with the path you have, then step back once

The capstone lives on Railway, where [10-4](/learn/10-4-warding-the-kingdom/) put it, and the path is the one that session walked:

```bash
cd ~/projects/<capstone-name>
git checkout rc-1
railway up
railway logs
```

`railway up` uploads the tree you have checked out, builds it with the commands in `railway.json`, and starts it; `railway logs` shows the `listening on` line. The only change from 10-4 is checking out the tag instead of `main`, so the service runs the sha the evidence names. For automatic deployment, verify the configured branch and compare the deployed commit with the tag. Pushing a tag alone may leave the running branch unchanged.

If you took the VPS alternative from [6-4](/learn/6-4-opening-the-world-gate/) instead, the script you wrote there is the path: `ssh deploy@YOUR-DOMAIN`, `cd ~/<capstone-name>`, `git fetch --tags`, `git checkout rc-1`, then use a version of `./deploy.sh` that installs and builds the checked-out commit without pulling another revision. A detached tag has no tracking branch.

Either way, the smoke test is the journey on the public URL as the fixture account, in a private window, plus the phone: open the URL on your phone over mobile data, not your Wi-Fi, and walk the core flow once. That is the nearest thing to "someone else's network" you can produce alone, and it catches the CORS origin and the mixed-content error that `localhost` never shows.

Then the rollback. Identify the last working deployment by its recorded commit ID. Verify that it can read the current demo data before you deploy it. On the isolated demo site, restore that version and repeat the journey. Come forward to `rc-1` and deploy again. The whole loop is ten minutes, and the sentence you can now write is "I have rolled this app back and forward on the live URL." If the candidate changed the schema, write down which fields the older code cannot read; that is the one case where a rollback is not free.

## The demonstration

One worked example, end to end, on the capstone from the last two sprints. Stop any other server first.

```bash
cd ~/projects/<capstone-name>
git status --short
git log --oneline -1
git tag rc-1
mkdir -p docs/evidence
printf '# Release candidate rc-1\n\nsha: %s\ndate: %s\n' "$(git rev-parse --short HEAD)" "$(date -I)" > docs/release-candidate.md
```

```text
a9f3c1d sprint 2: S1 assistant draft behind adapter
```

The install first: Jest and Supertest in `api/`, the four files, three test files, Playwright at the root, one commit named `sprint 3: test suite`, and the tag moved onto it. Then Jest, as above. In the original run the draft test returned 502. I added `DRAFT_MODE=normal` to the example file, refreshed the ignored test copy and reran the suite. Once it passed, I committed the template and moved the unpublished tag with `git tag -f rc-1`. The sha in `docs/release-candidate.md` is updated by hand, and Jest runs once more so the file holds the output from the new sha, not the old one.

Playwright next, from the root, three passes. The two outputs are already in `docs/evidence/` because of `tee`.

Then the review. Seed the second account, collect `$A` and `$B` the way 12-1 collected a token, send the four requests, paste first lines. On this capstone the delete came back 204 as the wrong user: the handler used `findByIdAndDelete(req.params.id)`. Changed to `findOneAndDelete({ _id: req.params.id, owner: req.userId })`, which returns `null` for someone else's record, and the handler answers 404 on `null`. Add a regression test for the cross-account delete, verify it exposes the original bug, then commit the fix and test together. Move the unpublished tag and rerun both suites before release.

Then the drill, exactly as above, with the three numbers written in the file: dump taken 10:12, restore 0.41 seconds, newest record 14 hours old. Then the deploy: `git checkout rc-1`, `railway up`, `railway logs`, journey in a private window, journey on the phone. Then the rollback to the previous verified deployment and back. Then `curl -I` against the public URL for the headers.

Here is a small model you can run here. It checks evidence the way the release file should be read: every required check must come from the candidate sha, a restore only counts when the counts match, and a cross-account read passes only for 403 or 404. It does not run your tests, dump your database, or touch your server; it models the rules you applied by hand.

```mamba run=checkpoint-12-3
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic message
  present "PASS:", message

candidate = "a9f3c1d"
required = ["unit", "browser", "ownership", "restore"]

qualifies = (evidence, sha) ->
  forEvery name in required
    passed = evidence.some (entry) -> entry.sha is sha and entry.check is name and entry.passed
    return no unless passed
  yes
stale = [{
  sha: "a9f3c1d"
  check: "unit"
  passed: yes

}, {
  sha: "7d02f1b"
  check: "browser"
  passed: yes

}, {
  sha: "a9f3c1d"
  check: "ownership"
  passed: yes

}, {
  sha: "a9f3c1d"
  check: "restore"
  passed: yes

}]
check not qualifies(stale, candidate), "Passing evidence from another revision does not qualify the candidate"

fresh = _.map stale, (e) -> _.extend {}, e, {
  sha: candidate

}

check qualifies(fresh, candidate), "the same checks on the candidate sha qualify it"

restoreOk = (dumped, restored) -> Object.keys(dumped).every (name) -> restored[name] is dumped[name]
check restoreOk({
  users: 4
  entries: 23

}, {
  users: 4
  entries: 23

}), "a restore counts when every collection matches"
check not restoreOk({
  users: 4
  entries: 23

}, {
  users: 4
  entries: 0

}), "an empty collection after restore is a failed drill"

ownershipSafe = (statusAsOtherUser) -> statusAsOtherUser is 404 or statusAsOtherUser is 403
check ownershipSafe(404) and not ownershipSafe(200), "a cross-account read must not answer 200"

limiterConfig = (opts) -> typeof opts.limit is "number" and opts.legacyHeaders is no
check limiterConfig({
  windowMs: 900000
  limit: 100
  standardHeaders: "draft-7"
  legacyHeaders: no

}), "the limiter uses limit, not max"
present "ok: checkpoint-12-3"
```

## Where it breaks

![](diagram:session-12-3/fig2-diagnosis)

### Tests target a different revision

The evidence file says green, the live URL fails on the second step of the journey, and the deploy log shows a sha that is not in the file. The cause is testing a working tree and deploying a branch, or moving the tag after a fix without rerunning what the fix touched. The fix is procedural: `git status --short` prints nothing before every run, the sha goes at the top of the file before the first command, and every `git tag -f` is followed by rerunning the checks that saw the changed files. If you cannot say which sha a line of output came from, that line is not evidence; delete it and run it again.

### Security review only checks headers

Helmet is on, the `curl -I` output is pasted, and any signed-in user can delete any record by id. The cause is reviewing configuration instead of behavior; headers are visible in one command, ownership takes two accounts and four requests. The fix is the request list in this session: read, delete, and update someone else's record by id as the other account; send `owner` and a privilege field in a body; use an expired token. Paste the first line of each response. A review without an attempted abuse is a screenshot of settings, and a reviewer will send the first request themselves.

### Backup assumed usable

There is a cron line or a dashboard toggle that says "backups: on," and nobody has ever restored one. The dump is empty because the URI pointed at the wrong database, or it was made by a tool version the server refuses, or the folder is on the same disk that just failed. The cause is confusing the existence of a file with the ability to read it. The fix is the drill, done today and written down: restore into a renamed database on another machine, count every collection, open one record, time it. Then the recovery policy is a sentence with numbers in it, and the next drill has something to compare against.

## Your turn

In `~/projects/<capstone-name>`, clean tree, nothing running except what each step starts.

1. `git status --short` prints nothing. Create a local candidate tag with `git tag rc-1`. Create `docs/release-candidate.md` with the sha and date on the first lines.
2. Install the suite, copying the [7-2](/learn/7-2-dungeon-trials/) and [7-3](/learn/7-3-the-gauntlet/) pattern with the capstone's own routes: `npm install --save-dev jest supertest` in `api/`, the `test` script, `api/.env.test`, `jest.config.cjs`, `tests/setup.mamba` requiring `{ app }`, and `tests/auth.test.mamba`, `tests/entries.test.mamba`, `tests/draft.test.mamba`. Then install the explicit MambaScript Playwright setup above at the repository root, with `playwright.config.cjs` pointed at the `.cjs` bridge tests that import compiled `.e2e/` helpers and the `api/` and `client/` servers. `npm test` in `api/` before the test files exist prints `No tests found, exiting with code 1`; `npm run test:e2e` before the spec exists prints `Error: No tests found`. Commit, `git tag -f rc-1`, update the sha.
3. Run `npm test` in `api/` with `tee` into `docs/evidence/12-3-jest.txt`. For each failure decide: test wrong about the contract, or bug found. Fix accordingly, commit, `git tag -f rc-1`, update the sha, rerun. Check that Jest exits successfully and its summary shows all expected tests passing.
4. Run `npm run test:e2e` from the root with `tee` into `docs/evidence/12-3-e2e.txt`. Write `e2e/core-flow.spec.mamba` from the 12-2 walk first. The last line reads `N passed`.
5. Seed a second account. Send the read, delete, and update for the first account's record as the second account; send a body with `owner` and a privilege field; send an expired token to `/api/me`. Paste each command's first response line into the file. Every cross-account answer is 404 or 403; the extra fields never land; the expired token gets 401 with a JSON body.
6. `curl -I` the public URL and paste the Helmet and `ratelimit` headers. If your limiter still says `max`, change it to `limit` with `standardHeaders: 'draft-7'` and `legacyHeaders: false`.
7. Install the Database Tools if `mongodump --version` fails. Work outside the repository and protect the backup directory before writing any data. Dump the isolated demo database into `backups/rc-1-<date>`, then restore with `--nsFrom`/`--nsTo` into `<db>_restore` locally, count with `mongosh`, open one record. Write the three numbers in the file. Drop the restore database.
8. Once the final revision passes the entire suite, push the tag with `git push origin rc-1`. Deploy that revision with `railway up` from the tag's checkout, or `./deploy.sh` over ssh on the VPS, and walk the journey in a private window and on your phone over mobile data. Roll back to the previous tag, walk it, come forward, walk it again. Write the three sentences.

If `mongorestore` says `0 document(s) restored`, the dump folder path is one level off: point it at the folder that contains the database folder, not at the database folder itself. If `npm test` dies on the first line with `FATAL: missing environment variable`, `.env.test` is missing a name that `config.mamba` requires; copy every name from `.env.example` and give it a placeholder.

## The quest

![](diagram:session-12-3/fig3-evidence)

The deliverable is `docs/release-candidate.md`: the sha at the top, and under it, in order, the Jest and Playwright outputs, the security requests with their first lines, the backup drill with its three numbers, the deploy and rollback sentences, and a "Known issues" list of anything you found and chose not to fix before Sprint 4, each with a severity and a reproduction.

Evidence to keep:

- `docs/release-candidate.md` with every section filled against one sha.
- `docs/evidence/12-3-jest.txt` and `docs/evidence/12-3-e2e.txt`, each from the final sha.
- `docs/evidence/12-3-headers.txt` from `curl -I` against the public URL.
- `docs/evidence/12-3-phone.png`, a screenshot from your phone on mobile data showing the core screen on the live URL.
- The tag `rc-1` on GitHub pointing at the sha in the file.
- A test added for every bug the review found, so each one has a line in the Jest output that proves it stays fixed.

Return to your development branch with `git switch main` after verifying the deployment. The live URL now runs `rc-1`. Sprint 4 polishes on top of it and tags `rc-2`; demo day records against whichever tag is live then.

## Side quests

The vulnerability quick reference is the longer list behind the five requests you sent today, the observability sheet is what to read before deciding what "broken" will mean once the app is live without you watching it, and the availability sheet turns your three recovery numbers into the language reviewers use for them.

## Before next session

Sprint 4 is the last build session: a bug hunt in a private window and on the phone, a 404 page, loading and empty and success states on every screen that lacks them, a README someone can run from, and the recorded rehearsal of the five-minute demo. Before then, install nothing new and change nothing on `main`; write down, as you check the live URL before the next session, every rough edge you notice, with the screen it happened on. That list is Sprint 4's first hour. Reread `docs/pitch-deck.md` or `docs/stakeholder-brief.md` from 11-4, whichever your road wrote, open the Google Slides deck it links, and mark every slide whose screenshot no longer matches the product.

Nothing stays running on your machine. The live URL runs `rc-1` and keeps running; that is what the drill was for.
