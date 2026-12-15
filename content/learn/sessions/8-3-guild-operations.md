---
title: Guild Operations
subtitle: Agile, Scrum, Sprints, and Retros
hook: "The tutor saves Tuesday’s lesson. It looks perfect. Then you press Refresh. Which card would you put back on the board?"
read: 60
artifact: "A four-sprint forecast in docs/sprint-plan.md with relative sizes, hours, slack, a Sprint 1 goal, a Definition of Done, solo routines and one Unit 7 experiment, plus the matching board in docs/user-stories.md"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/testing-with-jest/
  - /docs/basics/structs-and-types/
say:
  - "What has to be on the screen when the tutor comes back?"
  - "We have one point left. What would you spend it on?"
  - "If the test passes and Tuesday disappears, what did we actually test?"
---

## The hook

Imagine it’s the first Friday of the build. You’ve invited me to try the ledger. I sign in, add a client called Kite and save my first lesson.

> Tuesday · Kite · $30 · **Needs checking**

“Lovely,” I say. “Can I see Kite’s other lessons?”

You reach for card 6, **Client history**. While you’re doing that, I press Refresh.

> **No lessons yet**

We have one evening left. I’d still love that history page. What are you going to work on tonight?

Keep your answer. In a minute we’ll give that evening a place in the plan.

## The idea

### What did Friday teach us?

Look up story 3 in [The Quest Board](/learn/8-2-the-quest-board/). Find the two words that would have saved you from moving the card into Done. Mine are **after reload**.

We learned something useful with one lesson and one click. We still don’t know whether the save failed, the page forgot to ask for the lesson or the answer got lost on the way back. We do know what to check next. We can put the history page down.

That’s one way to put **Agile** ideas to work. Pick a small goal, try the result and use what you learn to plan the next step. The [Agile Manifesto](https://agilemanifesto.org/) describes four preferences. Ask a person what happened even when the board looks fine. Try the software even when the instructions look perfect. Keep working with the customer after you’ve agreed on the job. Change the plan when you learn something that matters. The board, the instructions, the agreement and the plan still help. Story 3 just did.

Our tutor and Friday’s mishap are fictional. You can practice the whole session with the board in `docs/user-stories.md`, a second page called `docs/sprint-plan.md` and a pencil or text editor. No running app or interviews needed. If you’re on paper, use the same headings and leave the local Git step for later.

### How much could we finish together?

A **sprint** gives you a short stretch of time to reach one useful goal. The whole ledger will take longer. Here’s my first **Sprint Goal**.

> A tutor can sign in, add a client and come back to a saved lesson after a reload.

Could I meet that goal with a plain list instead of a separate page for each client? Could I meet it with a beautiful form that forgets everything? Try both answers before drawing a column on the board.

We’ll use **story points** to compare the effort, complexity and uncertainty of finishing two pieces of work. Picture the hall’s inbox from [4.15](/learn/4-15-the-guild-hall/). Fetch one person’s letters and put them in a list. I’ll call that a **two**. Now picture registering, signing back in and keeping somebody else out of that inbox. How many more ways could that go wrong? I’ll call it a **five**.

Here’s the short end of the Fibonacci scale we’ll use. The gaps get bigger as our guesses get rougher.

| Size | Points | A job I can picture |
| --- | --- | --- |
| XS | 1 | Add one familiar field and check its value. |
| S | 2 | Load one list, including an empty result and a failed load. |
| M | 3 | Save a form that joins two records and show the result again. |
| L | 5 | Register and sign in, then check who can open each page. |
| XL | — | I can’t yet describe a small enough job to estimate. |

The next Fibonacci number would be eight. For this exercise we stop at five. **XL has no points.** A blank estimate can’t buy you a free card. If a Must is XL, find a smaller action someone can finish and test. Give the smaller story its own examples and estimate. Keep the rest in the backlog with a reason.

Two people looking at the same card might see a two and a five. In *planning poker* each person picks privately and shows their estimate at the same time. Ask what each included. Working solo? Try arguing for the smaller size. “It’s just a button.” Now read the failure example. “Oh. If the update fails, I have to keep Tuesday in the list and show why.” Write the comparison that changed your mind beside the size.

### What comes from Scrum?

[Ken Schwaber and Jeff Sutherland’s Scrum Guide](https://scrumguides.org/scrum-guide.html) describes a framework for a team. The **Product Owner** is accountable for the product’s value and for keeping the work ordered and clear. The **Developers** decide how to build it, adapt the plan and meet the quality standard. The **Scrum Master** helps the team use Scrum effectively and get obstacles out of the way.

Scrum has three **artifacts**, things the team can inspect. Each has a commitment that tells you what to look for.

| Artifact | Commitment | In our example |
| --- | --- | --- |
| Product Backlog, the ordered work ahead | Product Goal | Help a tutor check a lesson’s payment status before following up. |
| Sprint Backlog, the goal, selected work and plan for doing it | Sprint Goal | Get back to Tuesday’s saved lesson. |
| Increment, the usable result that works with what came before | Definition of Done | We can check that the result meets the agreed standard. Friday’s disappearing lesson falls short. |

In Scrum, Sprints run back to back at a fixed length of a month or less. There are four other events inside each Sprint. In **Sprint Planning** the team agrees why this Sprint matters, what fits and how to do it. The **Daily Scrum** gives Developers 15 minutes each working day to check progress and adjust. At the **Sprint Review** the team and stakeholders inspect the result and decide what to do next. The **Sprint Retrospective**, or retro, closes the Sprint by looking at how the team worked and what it could improve.

During a Sprint the Developers can work with the Product Owner to change the scope while protecting the goal and quality. We can let the client page wait. We can’t quietly erase “after reload.”

Our course borrows these ideas for a solo project. We set our own hours around four build sessions. We’ll use points, a four-column board and a short daily note. Those are choices for this exercise. A recording you watch yourself is useful practice for a review. Only another person can tell you what they saw.

![](diagram:session-8-3/fig1-model)

## The demonstration

### Put the sizes beside the work

Start `docs/sprint-plan.md` with the project name and the goal. Use the numbered stories from 8.2. I’ll add a **T** for a technical task so I can see what it costs without pretending a tutor asked for a database.

```markdown
# Sprint plan for the tutor ledger

## Product Goal

Help a tutor check a lesson’s payment status before following up.

## Sizes

| ID | Work | Priority | Size | Points | Why I picked it |
| --- | --- | --- | --- | --- | --- |
| 1 | Register and sign in | Must | L | 5 | As in the hall, registration, login and a private page all have to agree. |
| T1 | Models, sample records and placeholder pages | Task | S | 2 | I can adapt the linked records and seed from the hall. |
| 2 | Add client | Must | XS | 1 | With T1 in place I can reuse a one-field form for the nickname. |
| 3 | Log lesson | Must | M | 3 | Like saving a letter, I need a valid recipient, a form and a fresh read. Here the client, date and fee must survive a reload. |
| 4 | Needs checking | Must | S | 2 | Like the inbox, it’s one private list with ordering and empty and error states. |
| 5 | Mark paid | Must | S | 2 | Like changing a pack, one update needs a refusal case and a fresh read. |
| 6 | Client history | Should | M | 3 | One more than the inbox for selecting a client and checking both kinds of lesson. |
| 7 | Statement link | Should | L | 5 | Like login, I’d have to check who can see one statement and how access ends. |
| 8 | Monthly total | Should | S | 2 | I can group fees marked paid by lesson month and check the boundary like a list filter. |
| 9 | Correct fee | Should | M | 3 | Like logging a lesson, this needs validation and a way to recover a draft after a failed save. |
| 11 | Scheduled text | Could | XL | — | I haven’t handled permission, scheduling or delivery. Try a private reminder list first. |
```

A little trap here. That one-point client form is cheap **because** we’ve paid for the models in T1. If adding a nickname means building a whole new screen for you, raise that estimate and check the total again. The effort guesses in last session’s RICE table helped compare priorities. Today you’ve looked more closely at the work. There’s no formula for turning a RICE score or a work block into points.

### Leave Friday some room

**Capacity** is how much work you think you can finish in the time available. Begin with the time. I have a three-hour sitting for the first build session and two evenings of two hours each before the next one. That’s seven hours, including the time I’ll spend planning, checking and reviewing.

Here’s how I’d make a first guess. In a comparable stretch on the hall, imagine I finished account access (5), a list (2), a form (3) and a small field (1). That’s eleven points. I’ll set a tentative ceiling of twelve with those patterns fresh in mind and plan for eleven again. If the only thing I finished in seven hours was the form, I’d start much lower.

**Slack** is the difference between capacity and planned work. I want at least one point left in each sprint. Friday’s mystery might need it. A point won’t tell me exactly how many minutes I have free.

Pick the cards for the first sprint before reading my table. Start with a blank account. How would you get to Tuesday’s lesson?

```markdown
## Sprint 1

A tutor can sign in, add a client and come back to a saved lesson after a reload.

| ID | Work | Points |
| --- | --- | --- |
| 1 | Register and sign in | 5 |
| T1 | Models, sample records and placeholder pages | 2 |
| 2 | Add client | 1 |
| 3 | Log lesson and see it again | 3 |
| | Total | 11 |
| | Capacity | 12 |
| | Slack | 1 |

I’ll check the sign-in I already have, prepare two fictional accounts,
add Kite to one account and save Tuesday’s $30 lesson. Reload and check
the date, fee and Needs checking label. Try the other account too.
```

Add it up. Five plus two plus one plus three gives eleven. Twelve minus eleven leaves **one**. Add the client history page and you’d spend fourteen. Now the plan is **two over**, and you haven’t fixed Friday.

![](trace:guildBudget)

I’m keeping the plain list that comes with story 3. A new lesson says **Needs checking** because no payment has been recorded in the ledger. That label says nothing about what happened at the bank. Story 4 gives me a separate view of *all* my lessons still to check. Story 5 lets me mark one Paid. Neither has to be ready for me to test the first save.

### Budget for the parts a tutor won’t request

[Unit 12 starts with a local account app](/learn/12-1-sprint-1-foundation/). By then Units 9 and 10 will have changed what’s left to build. We’re making a forecast here. At the start of 12.1 try every Must and mark it **deployed**, **local**, **partial** or **missing**. If sign-in already works, verify it, revise the work left and keep the original estimate visible. You didn’t finish five new points of work by opening an existing page.

Use the first two sprints for features. Get every Must into one of them. Then fit only the Shoulds you can finish. Leave the last two sprints for checking, recovery and polish. Add these rows directly under story 11 in the Sizes table, with no blank line, so that work takes up room too.

```markdown
| T2 | Automated tests for the Must paths | Task | L | 5 | Like Unit 7, I need fresh data and checks at the API and in the browser. |
| T3 | Security review | Task | M | 3 | I’ll repeat the two-account checks from the hall across several routes. |
| T4 | Restore, redeploy and roll back | Task | M | 3 | I still need a hosted rehearsal and a timed restore. |
| T5 | Fix rough edges | Task | M | 3 | Like testing a form, I’ll walk the error and recovery paths, including by keyboard. |
| T6 | Demo data and README | Task | S | 2 | I can reuse T1’s sample records and check the startup steps. |
| T7 | Script and rehearsal | Task | S | 2 | I’ll repeat the journey from the browser test and time a take. |
```

Here’s the rest of my file. The hours column shows the first sitting plus the time before the next session. Sprint 4 ends before the demo in 12.5.

```markdown
## Shape

| Sprint | Session | Hours | Capacity | Planned | Slack | Goal |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 12.1 Foundation | 3 + 4 | 12 | 11 | 1 | A tutor can sign in, add a client and come back to a saved lesson after a reload. |
| 2 | 12.2 Build | 3 + 6 | 13 | 12 | 1 | A tutor can find lessons to check and mark the right one paid. |
| 3 | 12.3 Harden | 3 + 6 | 13 | 11 | 2 | I can verify the private ledger on a named release and recover its demo data. |
| 4 | 12.4 Polish | 3 + 3 | 8 | 7 | 1 | A reviewer can run the demo and follow Tuesday’s lesson without my help. |

## Sprints 2–4

- Sprint 2 uses 4 (2), 5 (2), 6 (3), 9 (3) and 8 (2). Total 12.
- Sprint 3 uses T2 (5), T3 (3) and T4 (3). Total 11.
- Sprint 4 uses T5 (3), T6 (2) and T7 (2). Total 7.
- Story 7 stays in Backlog. Sharing needs a separate access decision.
  Could and Won’t stories stay out of these four sprints.
```

Read the Sprint 2 list as “story four costs two, story five costs two…” You get twelve. I’ve allowed more time between sessions for that work and for testing. For the shorter final sprint I’ve lowered the ceiling to eight so I can afford a second take. Would the statement link fit if we saved all four sprints’ slack? The arithmetic says five. But those five points are spread across four different stretches of work. Two of the stretches come after the last feature session. Keep the link out.

![](checkpoint:shape)

### Give the cards a home

In `docs/user-stories.md`, update the **Board** you made last time. Add T1 and put the point value in parentheses on every card. Here’s my board today.

```markdown
## Board

| Backlog | Sprint 1 | In Progress | Done |
| --- | --- | --- | --- |
| 4 Needs checking (2) | 1 Sign in (5) | | |
| 5 Mark paid (2) | T1 Models and seed (2) | | |
| 6 Client history (3) | 2 Add client (1) | | |
| 9 Correct fee (3) | 3 Log lesson (3) | | |
| 8 Monthly total (2) | | | |
| 7 Statement link (5) | | | |
```

Four cards in Sprint 1, six waiting. The board shows the **next** sprint. T2 through T7 are in the plan until we prepare those sprints. The rows pair up only to save space. If you made an optional GitHub Projects copy, use the same titles with points in parentheses and move the four cards by changing Stage to Sprint 1. The local table is enough.

In 12.1 I’ll take one card into In Progress. If I get stuck, I’ll put the reason and my next move on it. Before opening another card I’ll ask whether it gets the first one unstuck. Only move a card to Done when you can show what passed.

![](checkpoint:board)

### What would convince you it’s done?

**Acceptance examples** tell you what one story should do. For story 3, a zero fee should get “Enter a positive fee” and leave the list unchanged. The **Definition of Done** sets a standard across the product. Copy these checks for each slice of working software. Adapt them to your project.

```markdown
## Definition of Done

- [ ] The normal, boundary and failure examples pass with fictional data.
- [ ] The result survives a reload and stays private to the right account.
- [ ] A failed request has a visible recovery path and no unexplained console errors.
- [ ] The working change is committed on main or merged into it. Existing tests pass.
- [ ] I recorded where I checked it, the revision and what happened.
- [ ] From Sprint 3, the relevant Supertest or Playwright checks pass on the release candidate.
```

Keep the checks you applied earlier when you add the release tests. For a supporting task, write the result you can check, such as “running the demo seed twice leaves the same number of sample lessons.” A seed script alone won’t let a tutor come back to Tuesday. Record deployment separately. A feature you checked locally still needs a check on the live version before you call it deployed.

### Rehearse the week

```markdown
## Solo routines

- Plan for 20 minutes at the start. Confirm the goal, scope, order and spare room.
- Spend 3 minutes each workday checking the goal and adjusting today’s plan.
- Review for 10 minutes near the end. Walk the working path with fictional data.
  Watch back a private two-minute recording or repeat the walk from a fresh window.
  Write down what to change next.
- Spend 10 minutes on the retro after the review. Check the last experiment first.

## Daily log

### Friday rehearsal

- Moved today. Kite appears in the picker. The lesson shows once after Save.
- Blocked. Story 3 is still in progress. Tuesday disappears after a reload.
- Next. Look for a fresh read in the browser and check whether it returns Tuesday.
```

If there’s no read, look at what the page does on load. If there’s a read with Tuesday in the reply, check how the screen displays it. If the reply is empty, check the original save and whose records you requested. One evening, one question you can answer. That’s where my Friday went.

![](trace:guildReview)

### Try a retrospective today

Open the evidence you kept in [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/). A review asks what Bran saw when his letter was too long. A retro asks how we managed to miss it. If you haven’t done Unit 7, use the fictional rehearsal below and label it as practice.

```markdown
## Retro on the Unit 7 test suite (practice)

### Went well

- I used a 2,001-character letter to reproduce the failure.
- Checking the reply text caught the vague error even when the status was 400.

### Did not go well

- I first checked only the status, so the vague reply passed.
- I assumed a useful API reply meant Bran could see the message on screen.

### One experiment

I’ll write the exact words I expect on screen before testing the first
rejected save in Sprint 1. I own this. At the next retro I’ll compare
that prediction with the message I actually saw. If I skipped the check,
I’ll say so and decide what got in the way.
```

What prediction would you write for the zero fee? Can you find the words without opening the app?

### Check the plan with MambaScript

A missing card can make the arithmetic look *better*. Put a finger on the five Must IDs before you run the program. Where does it get the list of IDs it expects?

Here `sprint: 0` means the card is waiting. The example includes all nine Must and Should stories, the seven tasks and one XL to exercise the guard. `points[card.size]` looks up a value using the size label. Array positions start at zero, so the first sprint is `index + 1`.

```mamba run=checkpoint-8-3
check = (condition :: Boolean, message :: String) ->
  panic make Error "FAIL: #{message}" unless condition
  present 'PASS:', message

struct Card
  id :: String
  size :: String
  sprint :: Int

cards :: Card[] = [
  {id: '1', size: 'L', sprint: 1}
  {id: 'T1', size: 'S', sprint: 1}
  {id: '2', size: 'XS', sprint: 1}
  {id: '3', size: 'M', sprint: 1}
  {id: '4', size: 'S', sprint: 2}
  {id: '5', size: 'S', sprint: 2}
  {id: '6', size: 'M', sprint: 2}
  {id: '9', size: 'M', sprint: 2}
  {id: '8', size: 'S', sprint: 2}
  {id: '7', size: 'L', sprint: 0}
  {id: '11', size: 'XL', sprint: 0}
  {id: 'T2', size: 'L', sprint: 3}
  {id: 'T3', size: 'M', sprint: 3}
  {id: 'T4', size: 'M', sprint: 3}
  {id: 'T5', size: 'M', sprint: 4}
  {id: 'T6', size: 'S', sprint: 4}
  {id: 'T7', size: 'S', sprint: 4}
]

points = {XS: 1, S: 2, M: 3, L: 5, XL: nothing}
check points.XL is nothing, 'XL has no estimate'

forEvery card in cards
  validSprint = card.sprint in [0, 1, 2, 3, 4]
  panic make Error "Bad sprint for #{card.id}" unless validSprint
  if card.sprint > 0 and card.size not in ['XS', 'S', 'M', 'L']
    panic make Error "Size #{card.id} before planning it"

forEvery id in ['1', '2', '3', '4', '5']
  found = (card forEvery card in cards when card.id is id)
  check found.length is 1 and found[0].sprint in [1, 2], "Must #{id} appears once, by Sprint 2"

capacity = [12, 13, 13, 8]
expected = [11, 12, 11, 7]
forEvery limit, index in capacity
  sprint = index + 1
  total = 0
  forEvery card in cards when card.sprint is sprint
    total += points[card.size]
  slack = limit - total
  present "Sprint #{sprint} uses #{total} of #{limit}, slack #{slack}"
  check slack >= 1, "Sprint #{sprint} keeps a reserve"
  check total is expected[index], "Sprint #{sprint} matches the table"

check capacity[0] - expected[0] - points.M is -2, 'the client page would put us two over'
present 'ok: checkpoint-8-3'
```

![](checkpoint:checkpoint-8-3)

Find the four totals, **11, 12, 11, 7**. The slack values are **1, 1, 2, 1**. In a scratch copy, make one change at a time. Restore it before trying the next.

1. Move card 6 from Sprint 2 to Sprint 1. Which reserve check fails first?
2. Change the ID on card 3 to `'30'`. The totals haven’t changed. Find the check that catches the missing lesson.
3. Put card 11 in Sprint 2. Why does the program stop before adding anything up?

The first change costs Sprint 1 its reserve. The second fails on Must 3. The last trips the size check because an XL has no estimate.

The Must IDs come from the separate list `['1', '2', '3', '4', '5']`. If we asked only the remaining cards which ones were Musts, a lost card couldn’t speak up. The program still can’t read your Markdown files or judge how long a form will take you. Compare your real board and plan by hand.

## Where it breaks

![](diagram:session-8-3/fig2-diagnosis)

### The last point looks spendable

Eleven of twelve leaves one. A one-point addition would fit exactly and take away your whole reserve. If you need that addition, find another card you can delay and recalculate. If every piece really is essential, try a smaller version of the journey before you start. Change the goal openly in planning if you have to. If you’re already building, protect the goal and record any shortfall honestly.

### Your points go up and the lesson still disappears

**Velocity** is the total number of points you actually finished in a sprint. Say cards 1, T1 and 2 meet their checks and 3 still forgets Tuesday. In this rehearsal all the work was new. That gives you `5 + 2 + 1 = 8` finished points. Story 3 earns no partial credit. The goal is still unmet.

Compare the hours and the kind of work coming next. If you have similar time and problems, eight might be a better starting forecast than twelve. Put the unfinished Must back in the plan before picking Shoulds. Don’t raise its estimate just to improve the number. Someone else’s eight tells you very little about your week.

### Every daily note says “still stuck”

Read the last note out loud. Could you sit down and do the next thing it says? Replace “debug” with “open the lesson response and look for Tuesday.” At the retro, choose one change you can check next time. If nothing changed after the previous experiment, start there. Did you try it? What did you learn?

## Your turn

### Rescue a sprint

You planned twelve points for Sprint 2. Now one evening is gone and you think you can finish **eleven**. You want to keep one point free. Pick a card to send back to Backlog. Write the new total and explain what the tutor can still do. Which two cards do you most want to protect?

Here’s my choice. I’d keep 4 and 5 so a tutor can check the list and mark Tuesday paid. I’d set aside story 8, the monthly total. That leaves `2 + 2 + 3 + 3 = 10`, and `11 − 10 = 1` point free. You could also defend keeping the monthly total and dropping the three-point history page. How much room would that leave? I get nine planned and two free.

Treat this as a drill. Start the next step with your actual hours. If you’re following my example, use the original four rows.

### Make a plan for your own board

1. Open the board and acceptance examples from 8.2. Start `docs/sprint-plan.md` with the Product Goal. Add a Sizes table for every Must and Should plus necessary tasks. Give each a comparison. Split any XL you need before assigning it work time.
2. Write the four rows under Shape. Use your real hours and something you’ve finished to pick a first capacity. Include time for planning, review and the retro. Give each sprint one goal, a total and a slack value. Check that every row keeps at least one point free.
3. Fill Sprint 1 in detail. Name the path through sign-in, sample records and one feature you can reload. Write the steps you’ll take. List the other three sprints by ID and points. Place each Must exactly once by the end of Sprint 2 and say which Shoulds will wait. Keep release checks in Sprint 3 and polish and rehearsal in Sprint 4. If a Should makes the plan, write its acceptance examples before you start it.
4. Write your Definition of Done and your four solo routines, including the time for each. Rehearse a daily note for a failure from one of your own acceptance examples. Mark the note as a rehearsal.
5. Try the Unit 7 retro. Give two examples of what went well and two things that didn’t. Name one experiment, who will try it and how you’ll check it. You can use the practice case if you label it.
6. Update the board under `## Board` in `docs/user-stories.md`. Put points on each sized card. Compare Sprint 1 with the plan by ID, then add the points again. Leave In Progress and Done empty until you check the actual build.
7. Read both files as if a stranger might see them. Keep real interview material, contacts, appointments and recordings out of Git and off shared boards. P0 is fictional. If you’re using Git, run these lines from the capstone root.

```bash
git status --short --branch
git add docs/sprint-plan.md docs/user-stories.md
git diff --cached --name-only
git diff --cached
```

Expect only `docs/sprint-plan.md` and `docs/user-stories.md` in the staged list. If the list or content surprises you, pause and check it before committing. When it’s ready, save the plan locally.

```bash
git commit -m "Plan four sprints and rehearse a Unit 7 retrospective"
git status --short --branch
```

On the local project from 8.1 you should see `## main` with no changes listed.

## The quest

![](diagram:session-8-3/fig3-evidence)

Close the lesson and open just your two files. Hand them to someone else or come back tomorrow and read them cold. Try to answer these questions without relying on memory.

- What can a person come back to at the end of Sprint 1? Which failure would keep that story out of Done?
- Can you find the same cards, sizes and total in the plan and on the board? Where are the other Musts? Which estimate would you question first?
- What time and slack does each sprint have? If you lose an evening, which card waits and what stays possible?
- What do you do each workday? How will you review the result? What’s the first thing you’ll check at the next retro?

If you can answer those questions, your plan is ready to change. Keep both files together for 8.4 and the first day of Unit 12.

### What should a refused click change?

Try **Can you afford one more card?** in [Kofu events and reactivity](https://kofu.codecomeup.com/docs/events/). Try adding a two-point card with one point left. Check both the budget and the message.

![](checkpoint:refused)

For a boundary test only, give the plan one more point of capacity. Click once. What stops a second click? What would you change to protect a point for surprises?

![](checkpoint:fits)

## Side quests

Try [Can we take one more card?](/docs/hard-parts/testing-with-jest/#can-we-take-one-more-card) in **Testing with Jest**. Find two different sets of cards that give the same total. Which test could catch the difference?

In [Structs and types](/docs/basics/structs-and-types/), look at **Which mistakes can a type catch?** Try giving a card sprint 9. Why does the integer type accept it? Where does the checkpoint refuse it?

## Before next session

Bring your backlog, the sprint plan and one assumption you’d be willing to give up. If you have permission to keep any field notes, keep them private outside the project and honor the deletion time you agreed to. If you’ve had zero interviews, keep that count. [Field Work](/learn/8-4-field-work/) includes fictional cases you can use on your own.

One last question about Tuesday. What if two tutors leave the same box blank for different reasons? Which story would you read first?
