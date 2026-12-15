---
title: Grand Architecture
subtitle: System design fundamentals
hook: "You mark Tuesday’s lesson Paid. The page keeps spinning. Did the ledger change? Draw the route home for a reply that never arrives."
read: 60
artifact: "docs/system-design.md v1.0 with a workload estimate, architecture diagram, request trace, failure walkthrough, scaling plan and ADR-1"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/data-structures-and-algorithms/
  - /docs/hard-parts/design-patterns/
  - /docs/hard-parts/error-handling-design/
say:
  - "Which number did I measure, and which one did I choose?"
  - "Who can change this record? Which operation enforces that?"
  - "If the reply never comes, what can the next screen safely say?"
---

## The hook

The tutor checks the bank, finds Finch’s $30 and presses **Mark paid**. Five seconds later the page is still trying to save Tuesday.

There’s another tab open. It says **Needs checking**. Would you press the button again?

Draw a line from the browser to the server and an arrow back. Now make a second copy. On the first drawing, put a cross through it just before the request reaches the server. On the second, let the server save the change and cross out the reply on its way back.

Hold your hand over everything except the browser. Which drawing are you looking at?

That’s the first question for your system design. Here’s the second. Suppose the guild gives a copy of this ledger to twenty thousand tutors. Are we worried about the right thing?

Open the capstone plan you left in [Field Work](/learn/8-4-field-work/). You’ll add a fifth file, `docs/system-design.md`. We’ll use our fictional tutor again. Work on your own product alongside me, or rehearse with Finch if you’re still choosing. Keep the hall stopped. You can do the whole design on paper, including the arithmetic.

## The idea

### Find a promise you can break

Read your four files with one question apiece.

| Open in `docs/` | Ask | What I found |
| --- | --- | --- |
| `product-spec.md` | What are we willing to promise? | A tutor can record a lesson, come back and mark it Paid. |
| `research.md` | Where could the screen mislead someone? | In the fictional examples a blank meant several different things. |
| `user-stories.md` | What could a tester try twice? | Story #5 says repeating Mark paid leaves the lesson Paid. |
| `sprint-plan.md` | When do we need each piece? | Save and reload in Sprint 1. List and mark paid in Sprint 2. |

A tiny word in #5 does an awful lot of work. The tutor **marks** the lesson Paid. No money moves. Nobody sends a receipt. The tutor makes a judgment and the ledger records it. The people who can change that judgment, the evidence we’ll keep and the cost of a second click all follow from that verb.

Try replacing the button with **Charge $30**. Would you be as willing to say “press it again”?

### Give each promise a test

The action the user can perform is a **functional requirement**. A **quality requirement** tells you how well the system has to perform it, or which conditions must still hold when something goes wrong.

Give each one a mechanism and a way to catch it failing. Three columns will do.

| Promise | How I’d keep it | What I’d try |
| --- | --- | --- |
| Find Tuesday in Needs checking. | Filter by tutor and status. | Include my paid Monday and another tutor’s open Wednesday. Look for Tuesday alone. |
| Keep my ledger private. | Include the signed-in tutor’s ID in every lesson lookup and update. | As another tutor, try marking Tuesday paid. Check for 404 and reread as the owner. |
| Keep the change through a restart. | Save to MongoDB before reporting success. | Restart just the API after a successful save. Read Tuesday again. |
| Return the list promptly. | Try an index on owner, status and date. | At the planned peak, do at least 95 in every 100 list requests finish successfully within half a second? |

I chose that last target. Our fictional tutor never asked for 500 milliseconds. Record who chose your numbers so you can come back to them. A restart of the API also leaves a question open. Could you recover from losing the database itself? That needs a separate backup and restore test.

### Draw the return trip

Put the browser at one end of the page and the stored lesson at the other. Who handles a click between them? Walk your pencil all the way back carrying the answer.

![](diagram:session-9-5/fig1-model)

In [The Gatekeeper](/learn/6-2-the-gatekeeper/) Nginx passed requests to the hall. In the proposed hosted design below, the edge would handle the public HTTPS connection. One Express process serves the Kofu browser build and the JSON API. Keep the screen code in `app/` and the routes in `api/`. In [10.4](/learn/10-4-warding-the-kingdom/) you’ll rehearse that single process locally and decide whether it’s ready to host.

Inside Express, the auth module identifies the tutor. The lessons module decides which record that tutor can change. Mongoose passes the operation to MongoDB. Keep the modules together and you have a **modular monolith**, one application you can deploy with a separate home for each job. The database is a separate service. The browser can remember what it last saw, even while the database holds something newer.

That’s a design I can try. Before committing to it I want two numbers, how much work to expect and how much might arrive together.

## The demonstration

### Count a week in the ledger

In [Trial of Patience](/learn/9-4-trial-of-patience/) you changed the input size and watched the work grow. Here you get to decide what grows. If twice as many people use the ledger, does each tutor also teach twice as many lessons?

I’ll hold their individual habits steady. Here’s my invented week.

- 200 active tutors visit twice each. That’s 400 visits.
- A visit makes 18 reads, saves one new lesson and marks one lesson paid. It could be last week’s lesson. That’s 20 requests in all.
- `400 × 18` gives 7,200 reads. `400 × 2` gives 800 writes. Those writes include 400 new records and 400 changes to existing ones.

I’m counting ledger API requests. A list request might read twelve documents and still count as one request. I’m leaving out the bundle, sign-in and the later provider exercises. If you add them, give them their own lines.

A week has `7 × 24 × 60 × 60 = 604,800` seconds. Divide 8,000 by 604,800 and you get about **0.0132 requests per second**. Spread perfectly evenly, that’s one every 75.6 seconds. Imagine the tutor entering three lessons in a row. How long do you think the quiet stretches must be?

For a busy spell I’ll try eight times the average. Multiply **before** rounding. That gives 0.1058 requests per second at launch and 10.5820 with 20,000 tutors. This is my guess about demand. We haven’t sent a single request to learn the system’s capacity.

For storage I’ll allow 500 bytes per lesson, including room for the status. We add 400 lessons a week for 52 weeks, or 20,800 lessons. That’s 10,400,000 bytes, or 10.4 MB using a million bytes per MB. A change of status adds no new lesson. Remember that when a provider asks how much disk you need. Other records, indexes and backups still need room.

### Run the estimate

Predict which numbers should change if a tutor opens the list once more on every visit. Then run the original week. You can use the runner here. For a local copy, save this as `workload.mamba` in `mambascript-practice` and run `npx mamba --strict workload.mamba` there. Your capstone still only needs documents.

```mamba run=checkpoint-9-5
struct Visit
  reads :: Int
  creates :: Int
  updates :: Int

visit :: Visit = {reads: 18, creates: 1, updates: 1}

estimate = (tutors :: Int, visitsEach :: Int, factor :: Int, mix :: Visit) ->
  visits = tutors * visitsEach
  reads = visits * mix.reads
  writes = visits * (mix.creates + mix.updates)
  average = (reads + writes) / (7 * 24 * 60 * 60)
  lessons = visits * mix.creates * 52
  {reads, writes, average, peak: average * factor, lessons, mb: lessons * 500 / 1000000}

launch = estimate 200, 2, 8, visit
grown = estimate 20000, 2, 8, visit
unless launch.reads is 7200 and launch.writes is 800
  panic 'Check the weekly mix'
panic 'Check the year' if grown.lessons isnt 2080000
unless grown.peak.toFixed(4) is '10.5820'
  panic 'Check seconds and peak factor'

show = (label, row) ->
  present "#{label} · #{row.reads} reads + #{row.writes} writes/week"
  present "  #{row.average.toFixed(4)} avg · #{row.peak.toFixed(4)} peak req/s"
  present "  #{row.lessons} new lessons · #{row.mb} MB/year"

show 'Launch', launch
show '100x', grown
present 'ok: checkpoint-9-5'
```

![](checkpoint:checkpoint-9-5)

The record on the last line of `estimate` is its return value. `toFixed(4)` gives us text for comparison and display. Keep the actual numbers for the arithmetic.

Try the extra read. Changing `reads: 18` to `reads: 19` trips the first check. We wrote it for the original week. Raise the expected read count to 7,600. The new week still has 800 writes and 400 new lessons. Run it again. Which check fails now? Work out the new peak for 20,000 tutors before changing that check. I get `840000 × 8 / 604800`, or **11.1111**. The storage line stands. Restore the original inputs and checks for the rest of the example.

### Put a whole class in the same minute

My least reliable guess is that factor of eight. Double it and the larger peak becomes **21.1640 requests per second**. Now put 200 of those 20,000 tutors in one training session. Each works through a whole visit in the final minute. That’s `200 × 20 / 60`, or **66.67 requests per second** from the class alone, averaged over that minute.

![](trace:ledgerScale)

Same number of tutors. Same weekly total if the class replaces regular visits. A completely different test. Which number would you plan around if the guild advertised a live demonstration?

In [7.4](/learn/7-4-clearing-the-training-dungeon/) you read an invented load report. Here’s the experiment I’d plan once the app exists. Use fictional data in a test environment you control. Replay the read and write mix, first at launch, then at 10× and 100×. Try the class separately. Count errors and time the list from the client. Out of 100 list attempts, 94 fast successes and six errors would fail our target even if every successful response took a millisecond.

Before adding a second process I’d inspect the list query. We’re looking for one owner and one status in date order. A [compound index](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/) can keep those fields together in that order. Check the query plan and the number of documents examined against the number returned. You pay for the extra index in disk space and work on writes. How many lessons should we have to examine to find three open ones?

### Trace one write all the way home

Back to Finch. The button in the second tab still says **Mark paid**. If we build a toggle, the first click sets Paid and the second undoes it. Draw two clicks on the same row of paper. What should the button ask the server to do instead?

Ask for an end state. I’ll use `PUT /api/lessons/:id/paid` with the lesson ID in the path and no request body. The verified identity on the server supplies the owner. Giving a tutor control of an ID in a URL gives them no right to the matching lesson. The [OWASP guide to object references](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) explains why each lookup must check access.

![](checkpoint:trace)

Read steps 3 and 4 as **one database operation**. In words, “Find this ID for this owner while its status is Needs checking, and set that status to Paid.” The check and change happen together. That’s the point of a [single-document atomic update](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/). It should remind you of the last bottle in [The Guild Hall](/learn/4-15-the-guild-hall/).

There’s a twist here. When the second tab misses the match, Tuesday could be someone else’s lesson. Or you might have just marked it Paid. Read by ID **and the same owner** to tell those cases apart. Your already-paid Tuesday earns a 200. A lesson you can’t access gets the same 404 as a missing one.

Repeating this operation has the same intended effect as doing it once. The word for that is **idempotent**. Two replies can say Paid while only one request changed the record.

### Cut the line in two places

You’ve spent five seconds staring at a spinner. Cover the last two columns. Decide what the screen can say before revealing either ending.

| Where the line broke | What’s saved | What a successful fresh read would show |
| --- | --- | --- |
| The request never arrived. | Needs checking | Keep Tuesday on the list. Offer Mark paid again. |
| MongoDB saved the change and the reply disappeared. | Paid | Remove Tuesday from Needs checking. Show Paid in the full ledger. |

Until we check, keep the last visible row and add **Couldn’t confirm. Check again.** That warning belongs to the screen. Don’t save it as a third payment status.

![](trace:ledgerReply)

**Check again** asks for this particular lesson with `GET /api/lessons/:id`. The server still checks the owner. If that request fails too, keep the warning. If the first write is still in flight, a read could arrive ahead of it. That’s another reason a repeat must be safe.

For this draft I’d give the browser five seconds per request and reserve up to three of them for database work. A timeout limits how long we wait. It can’t tell us which drawing we’re looking at. If the API detects the database timeout while it can still answer, it returns 503. If only the trip home fails, the server might have recorded a perfectly good 200.

I’ll leave automatic retries off at the application level and let the tutor ask for a fresh read. If you choose automatic retries, specify which operation, how many attempts, how long to wait and when to give up. Increase the pause after each failure up to a limit. A little randomness in the pause, called **jitter**, can keep a whole class from trying again at exactly the same instant. See [Timeouts, retries and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/).

### Make the second tab prove its case

Use this as a scratch program in `mambascript-practice`. Save it as `retry.mamba` and run `npx mamba --strict retry.mamba`. On paper, keep a finger on Tuesday’s status and move it only when you reach the assignment. B goes first. What would happen if the program checked whether a lesson was Paid before checking the owner?

```mamba
tuesday = {owner: 'A', status: 'Needs checking'}

markPaid = (lesson, tutor) ->
  return {code: 404, changed: no} unless lesson.owner is tutor
  return {code: 200, changed: no} if lesson.status is 'Paid'
  panic 'Unknown status' if lesson.status isnt 'Needs checking'
  lesson.status = 'Paid'
  {code: 200, changed: yes}

other = markPaid tuesday, 'B'
unless other.code is 404 and tuesday.status is 'Needs checking'
  panic 'Check ownership'
present "Other tutor · #{other.code} · #{tuesday.status}"

first = markPaid tuesday, 'A'
present 'First tab · reply lost'
present "Owner reads again · #{tuesday.status}"
second = markPaid tuesday, 'A'
changes = _.filter [first, second], (result) -> result.changed
unless first.changed and second.code is 200 and changes.length is 1 and tuesday.status is 'Paid'
  panic 'Check the repeat'
present "Second tab · #{second.code} · #{tuesday.status}"
present "Changes · #{changes.length}"
```

![](checkpoint:retry)

The first tab drops the reply on purpose. We still have `first` in our test so we can count which call changed the record. `_.filter` keeps only results whose `changed` field is `yes`. The test can see both 200 results, yet the count is one.

Now look for a missing test. B tried while Tuesday was open. What happens if B tries again **after** both tabs finish? Add `present markPaid(tuesday, 'B').code` at the end. Expect 404. Swap the first two lines inside `markPaid` and run it again. All the earlier checks still pass and B now gets 200. Put the owner check back and replace your extra print with `panic 'Check paid privacy' unless markPaid(tuesday, 'B').code is 404`.

This is a rehearsal in memory. Every call finishes before the next starts. Two questions are still open. What if two database operations race? Who verified that a real token belongs to A? For the actual feature, start two requests together against a disposable test database. Inspect both replies and the two update results. Expect one modified lesson across both updates, then read it again as A and attempt the same operation as B.

### Race the two tabs

Before building the whole API, we can test the database rule on its own. For this check two MongoDB clients stood in for the tabs. We started both updates together on a fresh Tuesday row and put a counter on it. The same operation that marked the lesson Paid also added one to the counter. The counter makes a hidden second write visible. Even if both writers set the same word, the number would give them away.

What total would you expect after fifty pairs, each with its own row? Say it before reading the result.

![](checkpoint:race)

Each client used the tutor’s ID directly. That leaves you a job when the API exists. Send requests through the login check to prove the server knows **whose** Tuesday to update. Keep the load experiment separate too. This test only asked what got saved.

### Write down the decision while you can still remember the alternatives

An **architecture decision record** (ADR) keeps the reason beside the choice. Give it five parts. What situation are we in? Which alternatives did we consider? What did we choose? What will that cost us? What would make us reconsider?

For the tutor I’d ship one process. Separating auth from lessons would make it possible to deploy them independently. It would also give me two deployments to investigate when marking Tuesday fails. A function per route would let me scale a busy route on its own. I’d have more places to check configuration and trace calls. Neither benefit would help me tell the tutor what happened to Tuesday today.

I can set a review date or a trigger. I’ll use a trigger. If we miss the list target in two ten-minute trials at the planned peak, and most time goes into the application, compare one and two processes under the same load. If the database is taking the time, another process might just give it more work.

### Put the pieces in one file

Here’s my whole first draft. Read section 4 with a finger on section 3. Can every operation get to the next one? Read section 5 aloud as the tutor. What should you do with the other tab?

```markdown
# Tutor ledger · System design
Version 1.0 · Proposal based on [product spec v1.0](product-spec.md).
Fictional practice. No live payments or real client records.

## 1. What the system must do

[Practice notes](research.md) · [Stories](user-stories.md) · [Plan](sprint-plan.md)

Sprint 1 (#1–3) · Sign in, add Finch, log $30 for Tuesday, reload.
Sprint 2 (#4–5) · Find Tuesday under Needs checking and mark it Paid.
Paid records the tutor’s decision. The ledger cannot verify a transfer.

- Privacy · Another tutor gets 404 for Tuesday. Reread as owner to check.
- Correctness · Race two tabs. One status change, two Paid results.
- Durability · Restart the API. The acknowledged change survives in MongoDB.
- Availability · Test that a fresh list request works within 60 s of restart.
- Speed · Aim for 95% of list requests to succeed within 500 ms at peak.
  Measure at the client with fictional data. Count errors as misses.

## 2. Workload estimate

One visit means 18 reads, one new lesson and one mark paid.
Two visits per active tutor each week. Count ledger API calls only.

| Weekly model | Launch | 100× |
| --- | ---: | ---: |
| Active tutors | 200 | 20,000 |
| Visits | 400 | 40,000 |
| Reads | 7,200 | 720,000 |
| Writes | 800 | 80,000 |
| Requests/s, total divided by 604,800 | 0.0132 | 1.3228 |
| Peak requests/s, 8× average | 0.1058 | 10.5820 |
| New lessons in 52 weeks | 20,800 | 2,080,000 |
| New lesson data at 500 bytes each | 10.4 MB | 1,040 MB |

I’m least sure of the 8× peak. Measure the busiest minute.
Allow separately for users, clients, indexes, backups and overhead.

## 3. Architecture

    Kofu browser client
      | HTTPS • load bundle, then PUT or GET with bearer token
    Railway edge
      | forward request
    One Node process • Express serves bundle and JSON
      | MongoDB driver via Mongoose • conditional update or read
    MongoDB • separate persistent service

Only the API writes ledger data. Auth establishes identity.
The lessons module controls status. Kofu displays the last result.
Keep the Unit 10 test checkout and summary exercises separate.
Neither can mark a lesson Paid or receive ledger data.

## 4. One request, traced

PUT /api/lessons/:id/paid · no body
1. requireUser supplies req.userId or stops with 401.
2. Accept 24 hex digits for id or return 400.
3. Match _id, owner and Needs checking in one update.
4. Set Paid. On success return 200 with id and status.
5. No match? Read by _id and owner. Paid gets 200.
   Missing or another tutor’s lesson gets 404.
6. Kofu removes Tuesday only after confirming Paid.

## 5. One failure, walked through

MongoDB saves Paid. The reply never reaches Kofu.
After 5 s keep Tuesday visible with “Couldn’t confirm. Check again.”
Check again sends GET /api/lessons/:id as the owner.
Show Paid if saved. If still open, offer Mark paid again.
If the read fails, keep the warning. Never infer Paid from absence.

Budget 5 s per browser request and 3 s total for database work.
On a database timeout return 503 if possible. Log request ID,
route pattern, outcome and duration only. No automatic app retries.
Test by dropping a reply after the update, then reloading as owner.

## 6. Data model

- User · unique normalized email, password hash.
- Client · owner → User, nickname. Index owner.
- Lesson · owner → User, client → Client, date, positive integer
  feeCents, status (Needs checking or Paid). Unique _id.
  Check client ownership on creation. Index owner, status, date.
  List my open lessons oldest first. Fetch nicknames by owner and ID.

## 7. Scaling plan

Launch · Test two tabs and the wrong tutor before testing speed.
10× · Try 1.06 requests/s. Inspect the list query plan and rows read.
100× · Try 10.58 requests/s and a separate 200-visit minute.
If the speed target fails, time the query and the API separately.
Try a second process only if the API is the limit. Share rate limits.

## 8. Cost

Budget for one app, database compute, storage, backups and traffic.
Check [Railway pricing](https://railway.com/pricing) before deploying.
Price the Unit 10 provider exercises separately. No spend today.

## 9. ADR-1 · One application process

Context · Two sprints to test a private ledger. Peak demand is uncertain.
Options · Split auth and lessons into services, or deploy each route
as a function. Both add deployment and troubleshooting work.
Decision · One Railway app with auth, clients and lessons modules,
one MongoDB service. One deploy keeps the request easy to trace.
Consequences · A restart interrupts every route. Test recovery.
Revisit · Two 10-minute peak trials miss the 95% target and API time
dominates. Compare one and two processes with the same data and load.

## 10. Deferred alternatives

No shared cache for private lists. No reminder worker while #11 is out.
If reminders return, decide permission and duplicate handling first.

## Changes

2026-11-12 · v1.0 · Drafted the ledger plan and ADR-1.
```

The version at the top belongs to the design. The product spec has its own version. The dates here illustrate a sequence. Use your actual work dates.

The checkout and model calls in Unit 10 are separate practice features for this example. A tutor’s **Paid** label and a provider’s payment event answer different questions. If your product really uses an external provider, draw the outgoing request and any incoming callback separately. Note who verifies it, what’s stored on a duplicate, your time limit and your cost limit. Keep practice inputs fictional.

## Where it breaks

![](diagram:session-9-5/fig2-diagnosis)

### The list is empty, so everything must be paid

I turned off the connection, opened the list and got **All checked**. Did we just confirm every lesson?

Return to #4. A successful read of an empty list gets **All checked**. A failed initial read gets **Couldn’t load lessons** and **Retry**. A failed attempt to save Tuesday leaves the row visible with an error. Those are three different tests. Write the test for each state before choosing your empty array as a default.

### The dashboard counts two successes

Suppose the guild starts paying a bonus per lesson marked Paid. Someone proposes counting successful requests. Look at our two tabs. How many bonuses will that buy?

A genuine effect such as awarding a bonus needs its own rule. Count the actual transition. If you later need a **queue** to deliver work in the background, plan for a worker that stops halfway and receives the same job again. Give that event a stable ID, store the result durably and decide how to check for a prior effect before repeating it. A queue alone can’t tell you whether a previous attempt delivered a message.

### The old list comes back

A **cache** keeps a copy for faster reads. Suppose a cached list still shows Tuesday after a successful save. What key identifies this tutor’s copy? Where does the original live? How old may the copy get? What removes it on an edit? For now I’d keep private lists out of shared caches and make the confirmation read fresh.

At Kilnbook, a fictional pottery studio, I might tolerate a public workshop description lagging by a minute. I could key it by workshop ID, expire it after 60 seconds and evict it on edit. I’d still make the database decide who gets the last seat. Two people looking at “one left” at the same time make an excellent test for that version of the design. Unlike our tutor’s two tabs, they can’t both win.

### We added boxes and the list is still slow

Ask where the time went. A content delivery network (CDN) can move static files closer to readers. A load balancer can spread API work across processes, provided each sees the state it needs. A rate limit kept in one process may now be enforced separately by each copy. A [database replica](https://www.mongodb.com/docs/manual/replication/) can serve reads but may lag behind a recent write. Would you direct the tutor’s confirmation read there?

If a network break separates copies of the data, a system may have to refuse a request to preserve a guarantee that every read sees the latest completed write. That’s the tension behind the [CAP theorem](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf) during a partition. Your design still needs a specific answer for this screen. I’d keep the warning visible until I can read the saved lesson.

## Your turn

### Try a different last click

At the garden from [8.1](/learn/8-1-listening-at-the-tavern/), two volunteers claim the same Saturday watering slot. The first reply disappears. A second claim arrives. Decide what the winner should see on a repeat. What about a different volunteer? Which stored fact would let you tell them apart?

I’d keep the volunteer’s ID on the slot and allow a claim only while it’s open. If I miss, I can check whether I already hold it. I’d tell the second volunteer the slot is taken without displaying any contact details. This time a single word like **Claimed** can’t tell me whether I won. What’s the equivalent fact in your project?

### Write the ten sections

Start in your capstone folder. Check that you’re looking at your four planning files. Read them locally. Keep any private field notes outside the material you share.

```bash
git status --short --branch
ls docs
```

Create `docs/system-design.md`. Use the worked example for the shape. Here’s a clean copy of the headings.

```markdown
# Project name · System design
Version 1.0 · Based on [product spec](product-spec.md)

## 1. What the system must do

## 2. Workload estimate

## 3. Architecture

## 4. One request, traced

## 5. One failure, walked through

## 6. Data model

## 7. Scaling plan

## 8. Cost

## 9. ADR-1 · Your decision

## 10. Deferred alternatives

## Changes
```

I find it easier to write the sections in pairs.

1. **Promises and numbers, 1–2.** Choose a Must story. Link your four files. Give each important promise a test. Count reads, creations and updates in your own week. Keep the tutor checks intact. Add two calls with your own `Visit` record, print them with `show` and adjust the byte estimate for your project. Include average and peak rates at launch and 100×, new records and storage per year. Change your most doubtful input once and write what moved.
2. **Places and records, 3 and 6.** Draw your text diagram with a protocol and operation on each arrow. Give each record an owner. List references, unique constraints and indexes. For every invitation, callback or external service, name the information that crosses the boundary and who can act on the result.
3. **There and back, 4–5.** Trace your important write from click to screen. Name identity, validation, permission, database operation and response. Lose the reply. Write the screen text, safe log fields, possible stored states and next action. Set a time limit per call and a retry policy. Try the same write twice and once as someone else.
4. **Growth and cost, 7–8.** Plan a test at launch, 10× and 100×. Which measurement would make you act? Check which costs grow with usage and link to the pricing you’d consult. You can finish this document without opening an account.
5. **Decide and defer, 9–10.** Write ADR-1 with its context, at least two alternatives, choice, consequences and a measurable reason to reopen it. Name one addition that can wait. Put a dated version entry under Changes. Leave room for ADR-2 next time.

If your app has several kinds of visit, work out a separate week for each group and add their request totals. A studio owner who edits the schedule once a week and a member who checks it every morning deserve different lines.

### Save the design

Review the document, including its links, before you stage it. Use only fictional examples in shared work. Leave private details, keys and connection strings out. On paper, keep the same headings and mark the Git step pending.

```bash
git add docs/system-design.md
git diff --cached --name-only
```

![](checkpoint:staged)

Expect only `docs/system-design.md`. If you see anything else, pause to work out why. Use `git diff --cached` to read what will go into the commit. Once you’re satisfied, save it locally.

```bash
git commit -m "Plan the capstone and record ADR-1"
git log -1 --oneline
git status --short --branch
```

Keep the short commit ID in your notes. Check for a clean working tree. No upload or deployment is needed.

## The quest

![](diagram:session-9-5/fig3-evidence)

Shut the editor tabs for the other four files. Give yourself two minutes with just `docs/system-design.md` v1.0.

- Can you get from one person’s week to the larger peak without borrowing an unstated number?
- Can you point to the operation that prevents a second change? Which test would fail if the owner check moved?
- Can you lose a reply and still tell the user something useful? What happens if the next read fails too?
- Can you name the first measurement you’ll take before spending more? Where does ADR-1 say you’ll reconsider?

Back at the guild, the tutor’s finger is still on the second tab. I’d use **Check again** first. If the other tab sends Mark paid anyway, I want the same Tuesday in the ledger when both tabs finish. Show me the line in your design that earns that answer.

## Side quests

Try **Describe a result a tester can see** in [Structs and types](/docs/basics/structs-and-types/). Give the tester an empty list and a failed request. Which words on the screen would distinguish them? Could a `String` annotation tell whether you picked the right words?

Open [Data structures and algorithms](/docs/hard-parts/data-structures-and-algorithms/) and find **A hidden scan or copy**. For a tutor with 5,000 lessons and three still to check, who does the work if the API sends 5,000 rows and the browser filters them? Which costs would remain if the database did the filtering but still examined every row?

### What does the tutor see?

Open **Did Tuesday get paid?** in [Kofu database integration](https://kofu.codecomeup.com/docs/database/#tuesday-ledger). This rehearsal keeps two values in memory. One stands in for the saved lesson. The other is the last status the tutor saw. Choose **Lose the request**, then **Check again**. Tuesday should still need checking.

Now choose **Lose the reply**. Pause here. Could you distinguish these two histories from the warning alone?

![](checkpoint:unsure)

Choose **Check again**. The rehearsal shows the returned status. In your filtered list this is the moment Tuesday can disappear.

![](checkpoint:paid)

Read **Did Tuesday actually change?** in [Design patterns](/docs/hard-parts/design-patterns/). Tell your reviewer what would happen if the button toggled the status twice. Use [Error-handling design](/docs/hard-parts/error-handling-design/) to decide what you’d say if the second read failed too.

## Before next session

Leave the capstone design at v1.0, with the product spec still at v1.0. In [The Runesmith’s Forge](/learn/9-6-the-runesmith-s-forge/) you’ll switch to the Unit 7 `hall-api` project. Find its test instructions and the guard that checks the disposable test database. Leave the server stopped and the working tree clean.

Keep section 4 of your capstone design open beside the hall. Underline the first value the server gets from somebody else. Which check belongs at runtime, and which promise can MambaScript help you keep? Your answer goes into ADR-2 in section 11, just above Changes.
