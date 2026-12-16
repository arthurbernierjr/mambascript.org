---
title: The Gauntlet
subtitle: Playwright, E2E Testing, and CI Basics
hook: "Sera got the letter. Somebody called undefined wants her to bring a lantern. Which of your 25 tests would complain?"
read: 90
artifact: "A Chromium journey through the hall, a reviewed copy of the client at a known revision, and a GitHub Actions workflow for Jest and Playwright"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/asynchrony/
  - /docs/hard-parts/testing-with-jest/
say:
  - "Show me the test that knows what Sera saw."
  - "I can pass your missing-inbox check without clicking a thing."
  - "Which version of the page went through the gauntlet?"
---

## The hook

“Who’s undefined?”

Sera turns her screen around.

![](checkpoint:wrong)

Bran checks his outbox. “That’s mine.”

You open the last run from [Dungeon Trials](/learn/7-2-dungeon-trials/). Twenty-five tests passed. You even have one that checks the sender’s name. Find it in `tests/messages.test.mamba`. Read the last thing that test ever saw.

Now look at the line Sera read.

Somewhere between those two lines Bran lost his name. Today you’re going to make it happen on purpose.

## The idea

### Put the browser where Sera sits

An **end-to-end test** takes an action all the way through a working system and checks the outcome. For Sera that means signing in, finding Bran’s letter, opening it and seeing what survives a reload. [Playwright](https://playwright.dev/docs/library) lets a MambaScript program drive Chromium through those steps. Chromium runs your Kofu page. The page makes its own requests to Express. Mongoose talks to a fresh MongoDB replica set.

Which part could we do before Sera sits down?

![](diagram:session-7-3/fig1-model)

We can register both players and have Bran send the letter through Supertest. You already know how to prove the letter arrived at the API. We’ll give Sera a fresh browser page with no saved login. Starting her journey with a token already in storage would let a broken login form pass.

| Sera’s move | Evidence to ask for | What could still be wrong? |
| --- | --- | --- |
| Log in | The login POST got 200 | The page could throw away the token. |
| Find the letter | One unread and Bran’s name beside his words | The Open button could do nothing. |
| Open it | The status shows the letter and the count drops to zero | The page could have changed just its own count. |
| Reload | The same letter and zero unread, without signing in again | We’ve only checked this tab. |

Now try a wrong password. I propose a single check. “The inbox is missing.”

Can you pass that check without typing a thing?

![](trace:gauntletWait)

### Tell me what changed

The inbox is missing before you start. Wait for the login POST to come back with 401. Then look for **Check email and password** in the page’s status message. Now checking that the form stayed and the inbox didn’t appear tells us something.

A [locator](https://playwright.dev/docs/locators) tells Playwright how to find something on the current page. Ask for the field labelled **Email** or the button named **Open**. If two Open buttons match a click, Playwright refuses to choose. Which letter did you mean? Find that row first and ask for its button.

A click waits until the button can take the action. The click can finish while the request it started is still in flight. A [web assertion](https://playwright.dev/docs/test-assertions) such as `toHaveText` checks the locator again until the words appear or time runs out. A two-second pause tells you only that two seconds passed.

### Let a second machine try

**Continuous integration**, or CI, runs checks on changes to shared code. We’ll teach GitHub Actions to take one commit of `hall-api`, install the locked packages and run Jest and the browser journey. Imagine getting that commit on a machine that has never seen your desk.

Where would it find `hall-client`?

The two projects have separate Git histories. The [checkout action](https://github.com/actions/checkout/tree/v6#checkout-multiple-repos-private) can read the current repository with GitHub’s built-in token. That token doesn’t give it access to a second private repository. We’ll bring over the few client files the test needs and record their revision. Do this only with your own course projects in a private repository where the same people may read both.

If Bran pushes a change to the client tomorrow, which page will the next API run test? Hold on to that question.

## The demonstration

### Choose your desk

**Rehearsal.** Trace Sera’s four moves, try the checkpoint below and mark the first line you expect to fail when Bran loses his name. Record this as **modeled**. Browser and hosted results stay **unverified** until you have them.

**Local run.** Use Bash on your private laptop with Node 24, MambaScript and Kofu 2.0.3, the working hall from 7.2 and a supported `mongod` on your path. Leave the deployed hall alone. Stop your local hall processes first. Use the same clean shell as last time, with no exported database addresses, signing keys or preloaded scripts. Keep `.env` closed. This practice database has no login.

**Hosted run.** You can do the browser work without a remote. To run the workflow you’ll need your own private course repository on GitHub with Actions enabled and runner time available. Use a private local practice copy with no remote if you can’t share the client there. If a package or browser download is unavailable, do the rehearsal and leave the affected checks unverified. A local pass can’t verify package availability on GitHub. Only a completed Actions run verifies the hosted workflow.

### Pick the page

Start in the laptop’s `hall-api` on clean `add-tests`. Check that the matching `hall-client` is beside it on clean `main`. Look for the unread heading from [Advanced Incantations](/learn/5-2-advanced-incantations/), the draft counter from [Summoned Familiars](/learn/5-3-summoned-familiars/) and the local address from [Opening the World Gate](/learn/6-4-opening-the-world-gate/).

```bash
cd ~/projects/hall-api
git status --short --branch
git -C ../hall-client status --short --branch
git check-ignore .env
node --version
mongod --version
npm test
```

Expect the five suites and 25 tests from 7.2, plus any you added. Stop on an unexpected result. Open the two package manifests and their lockfiles. Resolve references to private folders or local archives in the original projects before you copy anything. A runner can’t install from your laptop.

Before copying, review the exact files below in `hall-client`, including the lockfile and build scripts. Leave out deployment scripts, screenshots, private settings and any files the browser build doesn’t need. In `hall-api`, use an unused `e2e/client` directory. Run one command at a time and stop if any fails.

```bash
mkdir -p e2e
mkdir e2e/client
revision=$(git -C ../hall-client rev-parse main)
set -o pipefail
git -C ../hall-client archive "$revision" -- \
  .gitignore package.json package-lock.json webpack.config.mamba index.html \
  tools/mamba-loader.mamba tools/copy-public.mamba \
  src/main.mamba src/App.mamba src/Hall.mamba | tar -xf - -C e2e/client
printf '%s\n' "$revision" > e2e/client/revision.txt
npm --prefix e2e/client ci
npm install --save-dev --save-exact playwright@1.65.2
npx playwright install chromium
```

[Git archive](https://git-scm.com/docs/git-archive) reads the commit you named. What happens to an edit you haven’t committed? The same revision goes in `e2e/client/revision.txt`. It stays outside the served `dist` folder. This copy stays fixed even if the original moves on. When you update it, review the same files at the new revision, replace the snapshot and record the new revision together.

Keep the existing scripts in the API’s `package.json`. Merge this entry into `scripts`.

```json
{
  "scripts": {
    "test:e2e": "npm --prefix e2e/client run build && MAMBA_TYPECHECK=error MONGOMS_SYSTEM_BINARY=\"$(command -v mongod)\" MONGOMS_RUNTIME_DOWNLOAD=false node --require mambascript/register e2e/hall.mamba"
  }
}
```

The first command builds the copied page. The second runs our MambaScript program with the same compiler checks and MongoDB settings as Jest. We’re using the Playwright **library** with its assertions. Our program starts the services, decides the order and reports the results. There’s no separate Playwright test runner to configure.

### Arrange a letter

Create `e2e/hall.mamba`. Put the next five blocks in this one file, in order. Keep the settings import first. The accounts module reads its signing key when it loads.

```mamba
grab '../tests/settings.mamba'
grab {once} from 'node:events'
grab {createServer} from 'node:http'
grab {resolve} from 'node:path'
grab express from 'express'
grab mongoose from 'mongoose'
grab {MongoMemoryReplSet} from 'mongodb-memory-server-core'
grab {chromium} from 'playwright'
grab {expect} from 'playwright/test'
grab {ready} from '../app.mamba'
grab {server, api} from '../tests/http.mamba'
grab {account, post} from '../tests/helpers.mamba'

words = 'Bring a lantern.'
seed = ->
  sera = account 'Sera'
  bran = account 'Bran'
  recipient = waitForIt api().post('/api/register').send(sera).expect 201
  waitForIt api().post('/api/register').send(bran).expect 201
  login = waitForIt api().post('/api/login').send(bran).expect 200
  draft = {recipient: recipient.body._id, body: words}
  waitForIt post(login.body, 'messages', draft).expect 201
  sera
```

`account` from 7.2 makes a fictional address and a fresh random password. `api` points Supertest at our own HTTP server. Which response gave Bran the address for his letter? Find `recipient.body._id`. We can use the ID from registration without opening anybody’s token.

Why didn’t we use the familiar `signUp` helper? Look inside it. Its assertion uses Jest’s global `expect`. Jest won’t be here. The `.expect 201` above belongs to the Supertest request itself.

### Be ready for a fast reply

Append `enter`. Before you read past `pending`, decide what would happen if you put `waitForIt` on that assignment.

```mamba
enter = (page, user) ->
  waitForIt page.goto process.env.PAGE_ORIGIN
  waitForIt page.getByLabel('Email').fill user.email
  waitForIt page.getByLabel('Password').fill user.password
  pending = page.waitForResponse (reply) ->
    reply.url() is 'http://localhost:4100/api/login' and reply.request().method() is 'POST'
  waitForIt page.getByRole('button', {name: 'Log in'}).click()
  response = waitForIt pending
  response.status()
```

The call to [waitForResponse](https://playwright.dev/docs/api/class-page#page-wait-for-response) starts listening immediately. The promise lets us collect the result later. If we waited there, we’d never reach the click that causes the reply. If we started listening after the click finished, a fast response could already have passed.

The page lives at `http://localhost:5173`. Its login request goes to `http://localhost:4100`. The browser may first ask permission with an OPTIONS request to the very same URL. Point at the word that keeps that reply out of our test.

> **If you already know JavaScript**, `response = waitForIt pending` becomes `response = await pending`. The compiler makes `enter` asynchronous. Which other function will have to wait for its status?

### Open the letter and reload

Cover the lines below the click. Predict where Sera will see the words again and what will happen to the unread count after the reload.

```mamba
checkInbox = (browser, sera) ->
  page = waitForIt browser.newPage()
  expect(waitForIt enter page, sera).toBe 200
  shelf = (label) -> page.getByRole 'heading', {name: label, exact: yes}
  waitForIt expect(shelf 'Inbox · 1 unread').toBeVisible()
  sender = page.getByText "Bran · #{words}", {exact: yes}
  waitForIt expect(sender).toBeVisible()
  waitForIt page.getByRole('button', {name: 'Open', exact: yes}).click()
  waitForIt expect(page.getByRole 'status').toHaveText words
  waitForIt expect(shelf 'Inbox · 0 unread').toBeVisible()
  waitForIt page.reload()
  waitForIt expect(shelf 'Inbox · 0 unread').toBeVisible()
  waitForIt expect(sender).toBeVisible()
  present 'PASS Bran · 1 unread → opened → 0 after reload'
```

The first check compares a number. The others wait for the page. Find the two places we look for **Bring a lantern.** The inbox already showed the words before Sera clicked. Asking for that text anywhere on the page would let a broken Open button pass. The status message and the changed heading give us two new observations.

Why can we use `sender` again after the reload? The locator can look up the text in the new document. We also asked for a single Open button. Today’s setup gave Sera exactly one letter.

Look at these three moments in the run you’re about to make. Which words appear twice as soon as Sera opens the letter?

![](checkpoint:before)

![](checkpoint:opened)

![](checkpoint:after)

### Give the wrong password a fair trial

Append this check. Which part of the account changes when you call `account 'Sera'` again?

```mamba
checkRefusal = (browser) ->
  page = waitForIt browser.newPage()
  expect(waitForIt enter page, account('Sera')).toBe 401
  waitForIt expect(page.getByRole 'status').toHaveText 'Check email and password'
  waitForIt expect(page.getByLabel 'Email').toBeVisible()
  present 'PASS 401 · login form still visible'
```

The email is still Sera’s. Her registered password stayed in the first account object. We’ve supplied a different random one. [Each new page here](https://playwright.dev/docs/api/class-browser#browser-new-page) gets its own browser context, so the first page’s signed-in state can’t help this one. We read the HTTP status from the Express reply. Where did we check that the page showed the words?

### Start what you’ll stop

Append the last block. Find the only source of a database address. Then trace the cleanup if the first assertion fails.

```mamba
listen = (service, port) ->
  service.listen port, '127.0.0.1'
  waitForIt once service, 'listening'

close = (service) ->
  if service.listening
    service.close()
    waitForIt once service, 'close'

run = ->
  replica = make MongoMemoryReplSet {
    replSet: {count: 1, ip: '127.0.0.1', storageEngine: 'wiredTiger'}
  }
  site = express()
  site.use express.static resolve(__dirname, 'client/dist')
  web = createServer site
  attempt
    waitForIt replica.start()
    waitForIt mongoose.connect replica.getUri('hall_browser')
    waitForIt ready()
    waitForIt listen server, 4100
    waitForIt listen web, 5173
    sera = waitForIt seed()
    browser = waitForIt chromium.launch {args: ['--host-resolver-rules=MAP localhost 127.0.0.1', '--no-proxy-server']}
    attempt
      waitForIt checkInbox browser, sera
      waitForIt checkRefusal browser
    regardless
      waitForIt browser.close()
  regardless
    attempt
      waitForAll [close(web), close(server)]
    regardless
      attempt
        waitForIt mongoose.disconnect()
      regardless
        waitForIt replica.stop()

run().catch (err) ->
  complain err.message
  process.exitCode = 1
```

The set runs one temporary database member. The code gets its address from the object that started it. The loopback listeners serve the real API and only the built page. Chromium resolves `localhost` here to the same IPv4 address as the listeners. The page still uses the origin allowed by `tests/settings.mamba`.

Each `regardless` gives the next cleanup a turn. The outer handler sets a failing exit code so a shell can tell the difference between a failure and a passing run. A failure in the first journey stops the second one. Don’t count a check you never reached.

```bash
npm run test:e2e
ls e2e/client/dist
```

After the webpack output, look for both lines and a return to the prompt. The build should contain `app.js` and `index.html`.

```text
PASS Bran · 1 unread → opened → 0 after reload
PASS 401 · login form still visible
```

![](checkpoint:green)

### Take away Bran’s name

Open **the copy** at `e2e/client/src/Hall.mamba`. Find the span inside the inbox loop. Change just `letter.sender.name` to `letter.sender.email`. Leave the API alone. Which test will fail first?

```bash
npm test
npm run test:e2e
```

Jest should stay green. In the browser failure, look for `getByText('Bran · Bring a lantern.'` and `Expected: visible`. If you saw a login failure you haven’t reached this experiment yet.

![](checkpoint:missing)

Open `inbox` in `app.mamba`. It asks for the sender’s name. The email never came back. That’s how Sera got mail from `undefined`. Keep a private crop of the failed expectation as `wrong-sender.png`. Restore `letter.sender.name` in the copy and run the browser command again. Check that both lines return.

### Can you catch the mistake on this page?

These are observations somebody wrote down. We can check their order and whether a single button can be chosen. The exercise can’t start Chromium, MongoDB or a hosted job.

```mamba run=checkpoint-7-3
check = (ok :: Boolean, claim :: String) ->
  panic claim unless ok
  present 'PASS', claim

events = ['form', 'listening', 'click', '401', 'notice', 'form still here']
before = (first, second) ->
  a = events.indexOf first
  b = events.indexOf second
  a >= 0 and b > a

check before('form', 'click'), 'The form was ready'
check before('listening', 'click'), 'The listener was ready'
check before('click', '401'), 'The POST got a refusal'
check before('401', 'notice'), 'The page showed the refusal'
check before('notice', 'form still here'), 'We checked the form again'

buttons = [
  {name: 'Open', letter: 'Bring a lantern.'}
  {name: 'Refresh', letter: ''}
]
matches = (button forEvery button in buttons when button.name is 'Open')
check matches.length is 1, 'Exactly one Open button'
check matches[0].letter is 'Bring a lantern.', 'We chose Bran’s row'
present 'ok: checkpoint-7-3'
```

![](checkpoint:checkpoint-7-3)

Delete only `'401'` from the list. Can the later message rescue a missing observation? Restore it. Give both buttons the name `'Open'`. Look for the first failed check and say which letter you would need to specify. Restore the example.

![](trace:gauntletBranch)

### Take the same commands to GitHub

Create `.github/workflows/test.yml` in `hall-api`. Use `mkdir -p .github/workflows` if needed. Before typing the file, find the step that will fail if you forget to include the client revision. Which steps will the runner skip?

```yaml
name: Hall tests
on:
  push:
    branches: [add-tests, main]
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  hall:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    defaults:
      run:
        shell: bash
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - name: Check client snapshot
        run: test -s e2e/client/revision.txt
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          package-manager-cache: false
      - name: Install both projects
        run: |
          npm ci
          npm --prefix e2e/client ci
      - name: Get mongod without starting a service
        run: |
          cd "$RUNNER_TEMP"
          curl -fsSL https://pgp.mongodb.com/server-8.0.asc -o server.asc
          gpg --dearmor -o server.gpg server.asc
          sudo install -m 644 server.gpg /usr/share/keyrings/hall.gpg
          echo 'deb [arch=amd64 signed-by=/usr/share/keyrings/hall.gpg] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse' |
            sudo tee /etc/apt/sources.list.d/hall.list
          sudo apt-get update
          apt-get download mongodb-org-server
          dpkg-deb -x mongodb-org-server_*.deb mongo
          echo "$RUNNER_TEMP/mongo/usr/bin" >> "$GITHUB_PATH"
      - name: Jest
        run: |
          test "$(command -v mongod)" = "$RUNNER_TEMP/mongo/usr/bin/mongod"
          mongod --version
          npm test
      - name: Install Chromium
        run: npx playwright install --with-deps chromium
      - name: Chromium
        run: |
          npm run test:e2e > "$RUNNER_TEMP/browser.log" 2>&1
          grep -Fx 'PASS Bran · 1 unread → opened → 0 after reload' "$RUNNER_TEMP/browser.log" > journey.txt
          grep -Fx 'PASS 401 · login form still visible' "$RUNNER_TEMP/browser.log" >> journey.txt
          cat journey.txt
      - uses: actions/upload-artifact@v6
        with:
          name: hall-journey
          path: journey.txt
          retention-days: 7
```

Read this [workflow](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) in four passes.

1. **When does it run?** A push to `add-tests` or `main` starts it. A pull request targeting `main` can start it too. After you open that pull request a push can give you two runs. The job has read access to repository contents. It checks out only `hall-api`.
2. **What’s on the machine?** [setup-node](https://github.com/actions/setup-node/tree/v6) selects Node 24. The first [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) installs from the API lockfile. The second uses the client lockfile. The separate dojo project stays on your desk.
3. **Who starts MongoDB?** Follow the [Ubuntu 24.04 repository instructions](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-ubuntu/) as far as the signed package list. We [download](https://manpages.debian.org/bookworm/apt/apt-get.8.en.html) and [extract](https://manpages.debian.org/bookworm/dpkg/dpkg-deb.1.en.html) the server package on the runner. Writing its executable directory to [GITHUB_PATH](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#adding-a-system-path) puts it on the path for later steps. The job checks the path. Our tests still start and stop their own sets. Keep these system setup commands inside the hosted workflow.
4. **What can we read afterwards?** Jest runs first. [Chromium and its dependencies](https://playwright.dev/docs/browsers) come next. Bash stops the step on a failing command. Only a successful browser run with both exact lines can produce our [artifact](https://github.com/actions/upload-artifact/tree/v6), a file saved with the run. The raw browser log stays on the temporary machine. If the browser fails, reproduce it locally to see the detail.

The lockfiles fix the application package versions. The runner image, major action tags and MongoDB 8.0 packages can change. Record the actual versions when you investigate a difference. Teams that need a specific action revision can [pin its full commit ID](https://docs.github.com/en/actions/reference/security/secure-use#using-third-party-actions).

Wait to push until you’ve tried the next two checks yourself.

## Where it breaks

![](diagram:session-7-3/fig2-diagnosis)

### The letter arrived too late

Read the first failed expectation. Did `enter` get a response? The listener needs the exact method, host, port and path. If you got 200 but no heading, read the five requests in the `load` branch of `Hall.mamba`. The heading depends on all five. Compare `PAGE_ORIGIN` with the address the page actually used. Keep tokens, request bodies and headers out of your notes.

If a test passes sometimes with the same code, you’ve found a **flaky test** or an intermittent problem in the hall. Give it a specific observation to wait for. Save the first failure even if the next run passes. A bigger sleep won’t tell you which request was late.

### The locator found two buttons

Read both matches. If two letters have Open buttons, try `row = page.getByRole('listitem').filter {hasText: words}` and ask `row` for its button. What if both letters say exactly the same thing? Use the sender too, or change the setup to make the intended letter identifiable. Choosing the first row would quietly turn the sort order into part of your test.

### The run never got to Chromium

- **Address in use.** Stop only your own earlier server. Leave the fixed ports and the test database settings alone. The harness should fail if it can’t start its own listener.
- **Executable missing.** Check the installed Playwright version and rerun its browser install. For a MongoDB warning, compare the reported system binary with `mongod --version` and confirm the intended supported binary is on your path.
- **Red step on GitHub.** Open the failed run, then `hall`, then the first failing step. A missing snapshot, an unavailable package or a failed Jest test can all prevent a browser run. If the failure is in **Chromium**, repeat the two clean installs and the browser command locally at the same commit. A passing browser with a changed PASS line can still fail the two exact text checks.

## Your turn

### Give me two more observations

Close the example for a moment. In `e2e/hall.mamba` write your own checks for both predictions. Use only visible controls and the evidence from the login attempt.

1. After the reload in `checkInbox`, put three spaces in **Message**. What should **Send** do? Change the draft to **Bring two.** Check again. Leave the recipient empty and don’t submit. Read `canSend` if the second answer surprises you.
2. After the status and email checks in `checkRefusal`, look for any heading that begins with **Inbox**. How many should match? Explain why the same check at the beginning of the test could give you a misleading pass.

Compare with mine. Insert the first block just before the first `present 'PASS…'` and the second before the other one. Indent these lines two spaces inside their functions.

```mamba
  send = page.getByRole 'button', {name: 'Send', exact: yes}
  draft = page.getByLabel 'Message'
  waitForIt draft.fill '   '
  waitForIt expect(send).toBeDisabled()
  waitForIt draft.fill 'Bring two.'
  waitForIt expect(send).toBeEnabled()
```

```mamba
  waitForIt expect(page.getByRole 'heading', {name: /^Inbox/}).toHaveCount 0
```

The second draft is the control. A button that was permanently disabled would pass the first assertion. What does the second assertion tell you about the difference between enabling a button and accepting a letter?

```bash
MAMBA_PARSER=fast npm run test:e2e
MAMBA_PARSER=peg npm run test:e2e
```

Look for the same two lines in both runs. You strengthened the claims inside the journeys. You didn’t start a third journey.

### Check the handoff

Give a partner your workflow, or read it aloud to yourself with the commands covered. Name the repository, both lockfiles, the step that checks the MongoDB path and the two lines someone can download. Then check your answers against the file.

Verify that the copy still matches the recorded client. The last command should print nothing.

```bash
revision=$(cat e2e/client/revision.txt)
git -C ../hall-client show "$revision:src/Hall.mamba" | diff - e2e/client/src/Hall.mamba
```

Do the same for any other snapshot file you touched. Fix differences before committing. Keep the original project on its own branch.

## The quest

![](diagram:session-7-3/fig3-evidence)

### Catch a missing file

Sera wants to know which client version you tested. Suppose your workflow looks for `e2e/revision.txt`. The file really lives one directory deeper.

First, try both paths from `hall-api`. Write your predictions beside the commands. You can do this part even without GitHub.

```bash
test -s e2e/revision.txt && echo found || echo missing
test -s e2e/client/revision.txt && echo found || echo missing
```

Expect `missing`, then `found`. Commit only the reviewed work. Add a short section to `TESTING.md` with the install commands, both browser runs, the expected and observed failure when you hid Bran’s name, and the result after the repair. Explain how to identify the client revision. Keep credentials, raw logs, browser traces and screenshots private and outside Git. Review any excerpt before sharing it.

```bash
git check-ignore .env e2e/client/node_modules/ e2e/client/.build/ e2e/client/dist/
git status --short
git add -- package.json package-lock.json TESTING.md .github/workflows/test.yml
git add -- e2e/hall.mamba e2e/client/revision.txt e2e/client/.gitignore
git add -- e2e/client/package.json e2e/client/package-lock.json
git add -- e2e/client/webpack.config.mamba e2e/client/index.html
git add -- e2e/client/tools/mamba-loader.mamba e2e/client/tools/copy-public.mamba
git add -- e2e/client/src/main.mamba e2e/client/src/App.mamba e2e/client/src/Hall.mamba
git diff --cached --check
git diff --cached
```

Confirm all four ignored paths, the restored sender name and the correct workflow path. Stage only files you’re allowed to include in this repository. Review every staged file, including both lockfiles. Then commit with `git commit -m "Check Sera’s inbox in Chromium and run the hall suites in CI"`.

### Read a real run

**With Actions**, verify the destination privately. Push with `git push -u origin add-tests`. Open **Actions → Hall tests → hall** for that commit. Find the number of passing Jest tests and the two Chromium lines. Download **hall-journey** from the run summary. Read `journey.txt`. Match it to your local run. If any step failed, diagnose it before the next experiment.

On your own practice branch, change **only** the path in **Check client snapshot** to `e2e/revision.txt`. Leave the file itself where it is. Review the one-line diff, stage just `.github/workflows/test.yml`, commit and push. Which step went red? Was Jest run? Restore the correct path, review, commit and push. Find the two passing steps again on the repaired commit. Keep private crops called `actions-red.png` and `actions-green.png` with identifying details removed.

**Without Actions**, keep the reviewed workflow and your two local path checks. Mark hosted execution and artifact download **unverified**. The local shell can demonstrate the missing file. Only a hosted run can tell you what happened on GitHub.

Finish `TESTING.md` with what you observed, what you only predicted and which client revision the evidence belongs to. On the hosted path include the failing step, the cause, the repaired run and where to find the artifact during its retention period. Review and commit the report. If you’re on the hosted path, push it and check that final run too.

### What can a heading prove?

In a separate fullstack greeting project, follow **Would the button work for Sera?** in [Kofu hydration](https://kofu.codecomeup.com/docs/hydration/). If you remove the click handler, will the browser still show the first heading? Which of these lines could you print?

![](checkpoint:greet)

## Side quests

- In [Asynchrony](/docs/hard-parts/asynchrony/), run **Which login did we see?** Give both attempts a 401. Can two tests now agree while one watched the wrong attempt?
- Give Sera two bottles of Lamp oil through the API. In `seed`, before the final `sera`, log her in with Supertest. Give `post` her login body, `'items/seed'` and `{}`. Find the oil ID in the returned array and call `pack/give` with `{item: oil._id, amount: 2}`. Expect 201 on each new write in this fresh set. After Sera logs in through the page, find a list item containing **Lamp oil 2** and check its **Spend one** button. Why would searching the whole page for **Lamp oil** tell you too little? Read the Catalog and Pack loops side by side.
- Revisit [Testing with Jest](/docs/hard-parts/testing-with-jest/). Which of today’s observations belongs in a route test as well? Which requires a rendered page?

## Before next session

Leave `hall-api` on `add-tests` with a clean working tree. Draft your plan in your notebook now. After the clean-tree check in 7.4, transfer it to `TESTPLAN.md` with the headings **Unit**, **API** and **Browser**. Put the dojo in its own project. Under each heading name a checked claim and a gap. Here’s one to start with. If the client changed yesterday and nobody refreshed our snapshot, what would a green workflow mean today?

Finish with the listeners and temporary replica set stopped. Keep your private evidence where you can find it. In [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/) you’ll rank the gaps, try the whole suite in a clean clone and decide what belongs in the pull request.
