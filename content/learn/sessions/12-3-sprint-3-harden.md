---
title: Sprint 3 — Harden
subtitle: Test a Release Candidate and Restore a Practice Ledger
hook: "Bran had two lessons. We restored two lessons. Why is Thursday suddenly a hundred times more expensive?"
read: 55
artifact: "A local release candidate with repeatable browser and ownership checks, a practice restore and a decision about hosting"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/basics/attempt-onfail/
say:
  - "Which copy did you test?"
  - "What if Sera got 404 because the route was missing?"
  - "We got both lessons back. How much was Thursday?"
---

## The hook

“Did it work?”

“One client, two lessons. Exactly what we had.”

Bran’s still looking at the screen.

“Thursday was a penny.”

I’d put a whole dollar back in his ledger. I could have counted those lessons all afternoon.

In [Sprint 2](/learn/12-2-sprint-2-build/), you gave Bran a way to find out what happened after a reply went missing. Today we’ll give him a bigger problem. The entire practice database will go away. Before it does, you get one chance to make a copy. What would you put in it? What would you check when it came back?

Bring the local tutor ledger, the last reviewed Sprint 2 commit and the release decision from [Warding the Kingdom](/learn/10-4-warding-the-kingdom/). Leave all servers stopped. We’ll use fictional records on a private practice machine. Keep the separate checkout and summary exercises closed.

## The idea

### What survives a reset?

Lay these three things next to one another.

| What we kept | What can we get back? | What could still be wrong? |
| --- | --- | --- |
| A Git commit and the packages it needs | This version of the application | Bran’s Tuesday is gone. |
| A copy of the two lessons | Two rows with dates and prices | Who was the client? Which tutor gets the rows? |
| A copy of the ledger Bran could see | Clients, lessons and the IDs that join them | Can we put them back under the right account and still find only Thursday in Needs checking? |

![](diagram:session-12-3/fig1-model)

Here’s a decision for you. Should the copy contain Bran’s password? Find the fields returned by `GET /api/ledger` in `api/ledger.mamba`. That response gives us enough to try the third row. We’ll create a new practice account for Bran and give it the restored records. Sera gets a new account in the same database. Guess what she should see.

The scope matters. In a real service, anyone could type **Bran** into a name field. A person’s name can’t establish who owns a backup. We control both fictional accounts in this drill. No user gets to choose where an import goes.

### Which copy of the program?

A **release candidate** is the particular version you’re asking a reviewer to accept. The version you’ve been editing might have a file that never made it into Git. Your working folder might still have yesterday’s Kofu build. Let’s do the tests somewhere neither can help us.

First write the new checks while you can still change them. Then commit the code and checks together. Record the full commit ID, take a fresh archive of that commit and do the build and every check there. Write the results in a separate report. If you fix a bug, what happens to the ID at the top of the report?

![](trace:freezeCandidate)

We’re making two decisions. Can I demonstrate this version locally? Can I put somebody else’s data on it? Find `db.stop()` in `lab.mamba` before you answer the second question.

## The demonstration

### Read a passing test backwards

Start at the capstone root in a clean Bash shell with Node 24. Leave database addresses, signing keys and Node preload settings out of the shell. Check the working tree privately. Preserve unfinished work and start with the clean, reviewed Sprint 2 revision. Keep this shell open so we can come back to that revision.

```bash
git status --short --branch
previous=$(git rev-parse HEAD)
echo "$previous"
node --version
command -v mongod
```

Record the ID as **previous**. If there’s no path for `mongod`, revisit [Dungeon Trials](/learn/7-2-dungeon-trials/). Use the same installed capstone packages and local binary as Sprint 2. Stop at any unexpected result.

```bash
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
export MAMBA_TYPECHECK=error
npm run build
npx mamba --strict check.mamba
npx mamba --strict ready.mamba
npx mamba --strict slice.mamba
npx mamba --strict paid.mamba
```

Find the last line about Sera in `paid.mamba`. She got 404. Cover the lines above it. Could I get the same result if the whole lesson router went missing?

Uncover the test. Show me the **same ID** in Bran’s successful read and Sera’s refusal. Look for one more read as Bran before the two simultaneous requests. Which line tells us Sera didn’t change Tuesday? What would a reply alone have missed?

Start a review table in your notes. Write down your own observations beside these questions.

| File | What are we trying to rule out? | Evidence to look for |
| --- | --- | --- |
| `check.mamba` | The registration form can choose a role. | The fields that reached `User.create` and the fields saved. |
| `check.mamba` | The login limit only appears in a header. | The remaining count reaches zero. The next attempt gets 429 and a wait time. |
| `ready.mamba` | Seeing the page means we can save. | After disconnect, the page answers 200 and health answers 503. |
| `slice.mamba` | A lesson can start Paid or end up in somebody else’s ledger because the form asked. | Read back the first save under both accounts. |
| `paid.mamba` | Sera can change Bran’s record or tell it apart from a missing one by the reply. | Compare the missing and foreign replies, the owner’s read and the state after the refusal. |

The `nosniff` header belongs in this review too. Which of those five questions can it answer?

### Let the server finish and lose the reply

In [The Gauntlet](/learn/7-3-the-gauntlet/) a MambaScript program drove Chromium through the hall. Use the same Playwright library here. Install it at the capstone root. Check the library version. Skip the last command if you already have the matching Chromium installation.

```bash
npm install --save-dev --save-exact playwright@1.65.2
npx playwright --version
npx playwright install chromium
```

Use your approved package source or the locked packages and browser you prepared for the course. If a package or browser is unavailable, keep that check open. Review the changes to `package.json` and `package-lock.json`. Keep the single root package.

Before typing, choose where to interrupt the request. If I cancel it on the way **out**, can I say I lost the receipt for a successful change?

Save this as `release.mamba`. Read down to `route.fetch()`. That line sends the request on to our local server. We collect its status. Then `route.abort()` keeps the reply from reaching the page. Follow the list called `methods`. What should **Check again** send?

```mamba
grab {practice, origin} from './lab.mamba'
grab {makeApi} from './api/app.mamba'
grab {mount} from './dist/main.js'
grab {randomBytes} from 'node:crypto'
grab {chromium} from 'playwright'
grab {expect} from 'playwright/test'

journey = (page) ->
  fill = (name, value) -> page.getByLabel(name).fill value
  click = (name) -> page.getByRole('button', {name, exact: yes}).click()
  see = (text) -> expect(page.getByText(text, {exact: yes})).toBeVisible()
  password = randomBytes(24).toString 'hex'
  login = ->
    waitForIt fill 'Email', 'bran@example.com'
    waitForIt fill 'Password', password
    waitForIt click 'Log in'
    waitForIt see 'Signed in as Bran'

  waitForIt fill 'Name', 'Bran'
  waitForIt fill 'Email', 'bran@example.com'
  waitForIt fill 'Password', password
  waitForIt click 'Register'
  waitForIt see 'Registered. Log in.'
  waitForIt login()
  waitForIt see 'No lessons yet.'
  waitForIt fill 'Nickname', 'Finch'
  waitForIt click 'Add client'
  waitForIt page.getByLabel('Finch').check()
  waitForIt fill 'Lesson date', '2026-11-10'
  waitForIt fill 'Fee in dollars', '0'
  waitForIt click 'Save lesson'
  waitForIt see 'Enter a positive fee'
  waitForIt expect(page.getByLabel('Finch')).toBeChecked()
  waitForIt expect(page.getByLabel('Lesson date')).toHaveValue '2026-11-10'
  waitForIt expect(page.getByLabel('Fee in dollars')).toHaveValue '0'
  present 'Zero refused · draft intact'

  waitForIt fill 'Fee in dollars', '30'
  waitForIt click 'Save lesson'
  line = 'Finch · 2026-11-10 · $30.00'
  waitForIt see line + ' · Needs checking'
  methods = []
  page.on 'request', (req) ->
    if req.url().includes '/api/lessons/'
      methods.push req.method()
  results = []
  waitForIt page.route '**/api/lessons/*/paid', (route) ->
    reply = waitForIt route.fetch()
    results.push reply.status()
    waitForIt route.abort()
  waitForIt click 'Mark paid'
  waitForIt see 'Couldn’t confirm. Check again.'
  waitForIt see line + ' · Needs checking'
  expect(results).toEqual [200]
  waitForIt expect(page.locator('.ledger .open li')).toHaveCount 1
  present 'PUT 200 · reply lost · row still open'
  waitForIt click 'Check again'
  waitForIt see 'All checked'
  waitForIt see line + ' · Paid'
  expect(methods).toEqual ['PUT', 'GET']
  waitForIt page.reload()
  waitForIt login()
  waitForIt see 'All checked'
  waitForIt see line + ' · Paid'
  waitForIt expect(page.locator('.ledger li')).toHaveCount 1
  present 'Reload and login · 1 Paid · 0 open'

practice (connect) ->
  app = makeApi()
  server = waitForIt connect app
  mount app, origin(server)
  browser = waitForIt chromium.launch()
  attempt
    page = waitForIt browser.newPage()
    errors = []
    page.on 'pageerror', (err) -> errors.push err.name
    waitForIt page.goto origin server
    waitForIt journey page
    expect(errors).toEqual []
  regardless
    waitForIt browser.close()
```

```bash
npm run build
npx mamba --strict release.mamba
```

![](checkpoint:release-browser)

The first line means we refused zero and kept all three fields. On the next line the ledger has two different answers for the same lesson. MongoDB has the change. The page still offers **Check again**. We wait for that uncertainty before clicking.

Find the assertion for `['PUT', 'GET']`. A second PUT could leave the ledger looking exactly right. The method check catches that change in behavior. The last assertion about rows comes after a reload and a fresh login. Why count all the rows when we’ve already seen **Paid**?

### Keep Thursday’s penny

Take a break here if you need one. The browser has closed and `practice` has stopped its database. The next program makes its own Tuesday.

Draw two boxes. Label one **before** and the other **after**. Under **before**, draw an arrow from each lesson’s `client` to Finch’s `_id`. Now carry those three records across the gap. Which IDs need to stay the same? Which one has to change because we created a new account?

![](trace:restoreProof)

Save this as `restore.mamba`. Start reading at `drill` at the bottom.

- The first `practice` returns the original ledger to the test for comparison. It also writes a private temporary file. The source database closes before the second call starts.
- The second `practice` starts empty. Only the **file** supplies records for insertion. The object in memory is the answer key. Restoring from the answer key would let a broken file pass.
- The test writes through the models inside the lab. A normal new lesson always starts in **Needs checking**. Calling the form’s save route twice would lose Tuesday’s status.
- Read both lists back through Express as both tutors. Check the result against the original. Even on a failed comparison we need to close the database and remove the file.

```mamba
grab {practice, signup} from './lab.mamba'
grab {makeApi} from './api/app.mamba'
grab {Client, Lesson} from './api/ledger.mamba'
grab request from 'supertest'
grab assert from 'node:assert/strict'
grab {mkdtemp, writeFile, readFile, unlink, rmdir} from 'node:fs/promises'
grab {tmpdir} from 'node:os'
grab {join} from 'node:path'

read = (api, user, path) ->
  reply = waitForIt api.get(path).auth(user.token, {type: 'bearer'}).expect 200
  reply.body

saveCopy = (file, connect) ->
  api = request waitForIt connect makeApi()
  bran = waitForIt signup api, 'Bran'
  post = (path, body) ->
    reply = waitForIt api.post(path).auth(bran.token, {type: 'bearer'}).send(body).expect 201
    reply.body
  finch = waitForIt post '/api/clients', {nickname: 'Finch'}
  client = finch._id
  first = waitForIt post '/api/lessons', {client, date: '2026-11-10', fee: '30'}
  second = waitForIt post '/api/lessons', {client, date: '2026-11-12', fee: '0.01'}
  path = "/api/lessons/#{first._id}/paid"
  waitForIt api.put(path).auth(bran.token, {type: 'bearer'}).expect 200
  book = waitForIt read api, bran, '/api/ledger'
  assert.deepEqual book.clients, [finch]
  assert.deepEqual book.lessons, [{first..., status: 'Paid'}, second]
  assert.deepEqual _.pluck(book.lessons, 'feeCents'), [3000, 1]
  waitForIt writeFile file, JSON.stringify(book), {flag: 'wx', mode: '600'}
  present 'Copied Finch · Tuesday $30.00 · Thursday $0.01'
  book

restore = (file, original, connect) ->
  api = request waitForIt connect makeApi()
  bran = waitForIt signup api, 'Bran'
  sera = waitForIt signup api, 'Sera'
  empty = {clients: [], lessons: []}
  assert.equal (waitForIt Client.countDocuments()), 0
  assert.equal (waitForIt Lesson.countDocuments()), 0
  present 'Fresh practice · 0 clients · 0 lessons'
  copy = JSON.parse waitForIt readFile file, 'utf8'
  owner = bran._id
  forEvery {_id, nickname} in copy.clients
    waitForIt Client.create {_id, nickname, owner}
  forEvery {_id, client, date, feeCents, status} in copy.lessons
    waitForIt Lesson.create {_id, client, date, feeCents, status, owner}

  assert.equal (waitForIt Client.countDocuments()), 1
  assert.equal (waitForIt Lesson.countDocuments()), 2
  present 'Restored · 1 client · 2 lessons'
  assert.deepEqual (waitForIt read api, bran, '/api/ledger'), original, 'Ledger differs'
  assert.deepEqual (waitForIt read api, bran, '/api/lessons'), [original.lessons[1]]
  assert.deepEqual (waitForIt read api, sera, '/api/ledger'), empty
  assert.deepEqual (waitForIt read api, sera, '/api/lessons'), []
  present 'Tuesday Paid · Thursday open · Sera empty'

drill = ->
  folder = waitForIt mkdtemp join tmpdir(), 'finch-'
  file = join folder, 'ledger.json'
  attempt
    original = waitForIt practice (connect) -> saveCopy file, connect
    waitForIt practice (connect) -> restore file, original, connect
  regardless
    attempt
      waitForIt unlink file
    onFail err
      panic err unless err.code is 'ENOENT'
    waitForIt rmdir folder

drill()
```

```bash
time npx mamba --strict restore.mamba
```

![](checkpoint:restore-ledger)

Write down the date and elapsed time. Include what the timer covered. We started two temporary databases, registered accounts, made a copy, put the records back, checked them and cleaned up. How much of that time was spent just reading the file? This measurement can’t tell us.

Look at `wx` and `600`. We’re asking for a new file, with read and write access for its owner on this practice machine. Follow `regardless` down to `unlink`. If the write failed before the file existed, that cleanup can get `ENOENT`. Which other errors would you want to hear about?

This is a **practice backup of one fictional ledger**. It leaves out the accounts, password hashes, indexes and every other tutor. It runs while nobody else is writing. The copy lives on the same machine and is removed after the test. We have no scheduled backups, evidence of surviving a disk failure or measured time to get a hosted service back. I’m keeping hosting on hold. Check the outstanding requirements in `docs/security-audit.md`.

### Make the counts lie

Before freezing anything, add one temporary line in `restore`, just after `owner = bran._id` and before the loops. Type `copy.lessons[1].feeCents = 100` and indent it to match that assignment.

Run `npx mamba --strict restore.mamba` again. Predict the last line of normal output and the first failed assertion.

I still got **Restored · 1 client · 2 lessons**. Then I got **Ledger differs**. I’d changed the second price after reading the file. The original still said one cent. Find the two different values in your private output. Record just the amounts and the failing check.

Remove that one line and rerun the drill. Leave the check in place. We’ve learned something about green tests. This one has actually caught the mistake we wrote it to catch.

### Freeze the candidate

Put the repeated commands in `rehearse.sh` at the capstone root. The build comes before the tests that load `dist/main.js`. A failure stops the script before it can announce a pass.

```bash
set -euo pipefail
export MONGOMS_SYSTEM_BINARY="$(command -v mongod)"
export MONGOMS_RUNTIME_DOWNLOAD=false
export MAMBA_TYPECHECK=error
for parser in fast peg
do
  export MAMBA_PARSER="$parser"
  echo "Checking $parser"
  npx mamba --strict --parser "$parser" --cjs --print *.mamba api/*.mamba app/*.mamba > /dev/null
  npm run build
  for test in check ready slice paid release restore
  do
    echo "$parser · $test"
    npx mamba --strict --parser "$parser" "$test.mamba"
  done
  echo "Passed $parser"
done
```

Why set the parser in two places? The command flag selects the parser for the files we name. The environment setting goes along when the program loads other MambaScript files.

Try `bash rehearse.sh` in your working copy. Add the setup, the version of Playwright, the command and the reset behavior to `TESTING.md`. Review the exact changes privately.

```bash
git status --short
git diff
git add package.json package-lock.json release.mamba restore.mamba rehearse.sh TESTING.md
git diff --cached --name-only
git diff --cached
```

If the staged changes match your review, commit with a message such as `Rehearse a lost Paid reply and restore Finch’s ledger`. Include any necessary reviewed fixes and regression tests. Confirm `git status --short` prints nothing. Save the full ID next to **candidate** in your notes.

```bash
candidate=$(git rev-parse HEAD)
echo "$candidate"
```

Now for the run that goes in the report. Paste this function into the same Bash shell. It uses the [archive procedure from 10.4](/learn/10-4-warding-the-kingdom/). Each call gets a new private directory. Only the two original, trusted package archives from [Barrier Magic](/learn/10-1-barrier-magic/) cross over if your lockfile needs them. Keep them private. Record that dependency in the release decision. Each run prints its temporary directory for cleanup. Leave those paths out of the report.

```bash
rehearse_ledger_revision() (
  set -eo pipefail
  case "$2" in
    candidate|fallback) ;;
    *) echo "Use candidate or fallback" >&2; exit 1 ;;
  esac
  revision=$(git rev-parse --verify "$1^{commit}")
  trial=$(mktemp -d)
  echo "Rehearsing $revision"
  echo "Temporary directory $trial"
  git archive "$revision" | tar -x -C "$trial"
  if grep -q 'file:local/' "$trial/package-lock.json"
  then
    mkdir "$trial/local"
    cp local/mambascript-2.0.3.tgz local/codecomeup-kofu-2.0.3.tgz "$trial/local/"
  fi
  cd "$trial"
  npm ci
  if [ "$2" = candidate ]
  then
    bash rehearse.sh
  else
    npm run build
    npx mamba --strict ready.mamba
    npx mamba --strict paid.mamba
  fi
  echo "Passed $2 checks for $revision"
)
```

Run the candidate first.

```bash
rehearse_ledger_revision "$candidate" candidate
```

Find **Passed fast**, **Passed peg** and the final line with the full candidate ID. Check for six tests in each pass. If anything fails, stop, record the failure against that ID and investigate in the original project. A change to the code, tests or lockfile means a new commit, a new `candidate` and the whole run again. Keep the previous result in the history.

### Can I count yesterday’s run?

Here’s a smaller example you can try right here. My notebook is in time order. A and B stand for two commits. I take the last result for each check. I want all three passes on B. Which check would you have to rerun to make the first attempt pass? What happens if a later check fails?

```mamba run=checkpoint-12-3
candidate = 'B'
checks = ['browser', 'ownership', 'restore']
ready = (runs) ->
  forEvery name in checks
    rows = _.filter runs, (run) -> run.name is name
    return no unless rows.length
    row = _.last rows
    return no unless row.revision is candidate and row.passed
  yes

record = (name, revision, passed) -> {name, revision, passed}
runs = [record('browser', 'A', yes), record('ownership', 'B', yes)]
runs.push record 'restore', 'B', yes
panic 'Stale browser result' if ready runs
present 'B waits for its own browser run'
runs.push record 'browser', 'B', yes
panic 'Three passes missing' unless ready runs
present 'B has three current passes'
runs.push record 'restore', 'B', no
panic 'Failed rerun ignored' if ready runs
present 'A later restore failure stops B'
present 'ok: checkpoint-12-3'
```

![](checkpoint:checkpoint-12-3)

Try removing just `record('ownership', 'B', yes)` and the preceding comma from the starting list. What happens when `_.filter` gives you an empty array? This little program reads a notebook. Your real candidate still needs the full run.

## Where it breaks

![](diagram:session-12-3/fig2-diagnosis)

### It worked in my folder

Where did the failure happen? If `npm ci` stopped, read the locked package sources. A missing private archive means someone else with just the repository couldn’t rebuild it either. Restore the trusted packages for local work. Leave distribution on hold until you’ve verified an install from approved, available sources. If the build stopped, compare the first missing import with `git ls-tree -r --name-only "$candidate"`. A file on your disk might never have been committed.

### The ledger says Paid but the browser test failed

Check which assertion failed. If `results` was empty, did the browser reach our interception at all? Check the route pattern and the actual method and path. If `methods` shows two PUTs, go back to the transition out of the uncertain state. If you have a PUT and a GET but Tuesday returns after login as open, compare the two IDs privately and check the saved status against the response. Widening a timeout won’t tell you which record changed.

### I got an empty list for Sera

Did Bran get his rows in the **same run**? A fresh database for each tutor could give exactly that empty list. Find the two signups in `restore` and follow their requests to the same `api`. Compare this with the two calls to `practice` in `drill`. At which boundary would sharing a database invalidate the test?

### My counts match, but the comparison failed

Follow the smallest difference. A new client ID with an old reference can strand a lesson. A changed owner can hide both rows. A changed status can move Tuesday back into the open list. A changed price can leave both lists the same length. Which failure would you notice from the number on a badge?

## Your turn

### Go back one version

You’ve run the candidate. Check that `previous` still names the reviewed Sprint 2 commit and `candidate` matches the passing run. If you reopened the terminal, set both variables from your recorded full IDs, restore the shell settings and paste the function again. Don’t guess from the number of commits.

Run the earlier code in its own archive. Read the two test summaries and check the final ID before coming forward.

```bash
rehearse_ledger_revision "$previous" fallback
```

That version predates `rehearse.sh`. It should still build, serve the page, report a database failure and get the Paid outcomes right. Now come forward and run the full set again.

```bash
rehearse_ledger_revision "$candidate" candidate
```

Compare the first and last IDs. Your working branch stayed put. Once you’ve finished checking the results, use your file manager to remove only the temporary directories printed by these runs. You’ve rehearsed a **local code fallback**. Each program got fresh practice data. Could the older code open data written by a newer schema? Leave that question open. A hosted rollback would need a compatibility check and a recovery plan for writes made in between. Compare the page rollback in [Opening the World Gate](/learn/6-4-opening-the-world-gate/).

### Choose one more regression

1. Draw Tuesday in both boxes again. Change the restored status to **Needs checking** on paper. Predict the rows in each list as Bran and Sera. Where will our program stop before it can print the last line?
2. Try the change on the parsed copy in your working test. Use `copy.lessons[0].status = 'Needs checking'` immediately after `owner = bran._id`. Run only `restore.mamba`. Record the first failure and how many rows made it into the database. Remove the temporary line. Verify the clean diff and the passing result.
3. Pick a failure from your own sprint notes. If you found a product defect, turn the symptom into a repeatable check, see it fail and fix the cause. Review the fix, commit it with the check and freeze a new candidate. Rehearse the whole sequence against the new ID. Keep the previous verified fallback ID separate.

If you built a different capstone, choose two records you could easily confuse. Give one a boundary value and the other a different state. Show that a second account can use its own records in the same database. Name the field a count would miss.

### Make the release decision

Return to `docs/security-audit.md`. Which open questions from Unit 10 can you answer now? Keep the local rehearsal separate from hosting. On this version, ending practice still ends the database. A fresh signup after that tells us nothing about retaining an existing account.

For each unresolved risk, give a consequence, an owner and the next check. Include one way a tutor could accidentally save a lesson twice. A repeated **Mark paid** and a repeated **Save lesson** go through different routes. Does your evidence cover both? If private material showed up in a response or an account saw a foreign row, stop the release and preserve only a safe description for the report.

## The quest

![](diagram:session-12-3/fig3-evidence)

Write `docs/release-candidate.md` so a reviewer can repeat the decision. Put the **tested code ID** first. A later commit containing this report will have its own ID.

- **Rebuild.** Give the date, environment, exact previous and candidate IDs, package sources and a link to `TESTING.md`. Include the archive commands and the order of the three runs. Name the tests and the result for each parser.
- **Ownership.** Fill in the five rows from your review. Pair Sera’s refusal with Bran’s successful read of the same fictional lesson. Include what happened under two simultaneous requests.
- **Browser.** Give the action, the reply the page lost, the methods observed, what the tutor could still see and the row count after login.
- **Restore.** Give the scope of the copy, the empty starting counts, the final counts, the changed penny, both accounts’ results and exactly what you timed. Include a failed run and the corrected run. Distinguish experiments in the working copy from checks on the frozen commit.
- **Decision.** Write a separate answer for the local demo and for hosting. Name each blocking issue, a way to reproduce it and the evidence that would let you reconsider. Include the open questions about retaining data and going back a version.

Keep short, reviewed excerpts with the report. Leave passwords, tokens, IDs from the database, raw logs, temporary files and package archives out. Update the board and the sprint plan with what you actually verified. Review and commit the documentation separately.

## Side quests

Open [Modules](/docs/basics/modules/). Which file shares `practice`? Why does `release.mamba` need a build before it can load `mount`? Compare those named imports with the first line of `lab.mamba`. What work happens just by loading `settings.mamba`?

Read [attempt, onFail, regardless and panic](/docs/basics/attempt-onfail/). Start at the failed penny comparison and point to every place cleanup happens before the program exits. Which block owns the file? Which one owns MongoDB?

### Try a different mistake

Open [Two rows came back. Which two?](https://kofu.codecomeup.com/docs/database/#compare-restores) in a spare fullstack starter. Its two copies live in memory. Leave the practice database alone. Start with **First copy**.

![](checkpoint:copy-good)

The rehearsal changed a fee. Here somebody has changed a status instead. Select **Second copy** and say what Bran might do twice if he trusted it.

![](checkpoint:copy-wrong)

Which comparison in your restore test would catch that mistake?

## Before next session

Close your notes with one thing you’d be reluctant to show a tutor. Write down the screen, the exact action and what happened. Keep your tested code ID and the two release decisions beside it. Leave practice stopped.

Bring the brief or deck from [War Council](/learn/11-4-war-council/) to [Sprint 4](/learn/12-4-sprint-4-polish/). Find one promise a five-minute demo could settle and one you still couldn’t make even if every test here passed.
