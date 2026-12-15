---
title: Field Work
subtitle: User Interviews and Sprint Planning
hook: "Two tutors leave Tuesday’s payment blank. One has checked. One hasn’t. What can you safely put on the first screen?"
read: 60
artifact: "A product spec v1.0 in docs/product-spec.md, a revised backlog and board, a four-sprint plan with room for surprises, a learning criterion and a two-minute walkthrough"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/design-patterns/
  - /docs/basics/structs-and-types/
say:
  - "Cover the names of the sheets. Can you still tell who’s owed money?"
  - "Two rows from one tutor. How many tutors is that?"
  - "What could you hear during the test that would make you change the screen?"
---

## The hook

You thought you had Tuesday figured out. The fictional tutor in [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) left the payment blank. You wrote **Needs checking** on the card. You kept the guild from sending a third text.

Two new tutors, A and B, bring their own Tuesday sheets to the guild. A has yet to check the payment.

| Sheet | Lesson | Paid? |
| --- | --- | --- |
| A | Tuesday | |
| B | Tuesday | |

“I’ve checked mine,” says B. “That’s why I left it blank.”

The guild scribe makes a clean copy. He copies both rows, even the empty cells. To save space, he leaves out the first column.

**What did you just lose?**

The scribe would like to know why you need that column back. Open the stories you wrote in [The Quest Board](/learn/8-2-the-quest-board/). Find story 4. Could the same list help both tutors? Keep your answer handy.

## The idea

### Keep the question beside the answer

We lost the link between each row and the rule for reading it. We still have the day and the mark. To make sense of the mark, we need to know who made it and when in their routine they made it.

A **product specification** is a set of decisions a builder can work from. The useful part of writing one is finding out where the decisions came from. Suppose you write “Show outstanding fees.” Someone will have to decide which of those two rows to include. If that person is you in Unit 12, what would you like to find in the file?

I’d want the original question, the reason for the choice, a concrete example and a reason to reconsider. I’d also like to know whether anybody had ever tried the list. Those last two are easy to forget once you start writing tests.

### Choose your material before you open the editor

You can do the whole exercise with the fictional cards below, a notebook and the plan from [Guild Operations](/learn/8-3-guild-operations/). Use your local capstone repository if you have it. Leave the server off. Keep two kinds of work separate.

- **In the project**, use fictional material, product decisions, assumptions and tests with invented records. P0 in 8.1 was a rehearsal. It always counts as zero field interviews. Label the worked case below “Fictional practice” wherever you use it.
- **In private**, work only with notes you still have permission to use. Keep real conversations, participant IDs, interview dates, consent records, maps and your analysis of those answers outside Git, even if the repo is private. Keep them out of boards, course submissions, recordings and chat tools too. A code like P1 can still identify somebody. Follow the agreement you made, including when to delete the notes and any copies.

If you have permitted notes, follow the same steps privately. For each claim, keep the supporting and conflicting rows, who was missing from the sample and what would change your mind. Trace the claim to a story number while you still have the notes. Use invented examples to test the design in the project. Write the product rule in your own words. Leave out the personal story behind it. If a decision itself would give someone away, stick with the fictional exercise.

**Partway through?** Count completed conversations privately. For each question count how many people actually covered it. If you spoke with two people and only one explained a blank, you have one account of that convention. The other answer is unknown. A booking doesn’t count. If someone declined notes, respect that and leave their words out of the analysis. Never recreate notes you agreed to delete.

**Working alone?** Write “Practice only. No field interviews yet.” You’ll leave with a spec as complete as mine and a precise question for a future conversation. There’s no interview quota to reach before you continue.

### Read twice, with a different job each time

First, put the feature list away and follow the steps in each account. Which thing happened first? What happened next? Put **Report** beside what the person told you, **Observation** beside what you actually witnessed and **Interpretation** beside the meaning you added. Give every row an address you can find again.

On the second pass, circle repeated actions. Group the rows that describe the same thing, write a short claim and count distinct people. Look for the row that would make you add a word like *sometimes* to the claim. One counterexample can break a rule that says *always*. One serious mistake can also deserve attention even if it happened only once.

![](diagram:session-8-4/fig1-model)

Now reopen the backlog. “Two tutors described checking a payment” and “We should build a list” are different kinds of sentence. The first needs support in the notes. The second needs a reason to try it, a cost and a way to tell if it helped. Put the word `assumption` on the proposed design. You can have good evidence for a problem and several plausible ways to solve it.

## The demonstration

### Try the three cards

All three tutors and every word on these cards are invented. A, B and C are separate from P0. Count how many tutors describe checking a transfer. Then count how many say a blank means they still need to check. Write both answers down before you scroll.

| Row | Kind | Fictional practice |
| --- | --- | --- |
| A1 | Report | “I write down the lesson as soon as we finish. I leave Paid? blank until I check.” |
| A2 | Report | “On Tuesday I’d typed ‘Just a little reminder’ when I checked the transfers. There it was. I was so relieved I hadn’t hit send.” |
| A3 | Report | “I ticked Tuesday off. I checked the transfers again on Friday before I ticked that lesson.” |
| A4 | Interpretation | A list of lessons to check might help A. |
| B1 | Report | “I checked Tuesday’s transfers first. I only put a lesson on that sheet after I’ve checked. A blank means they still owe me.” |
| B2 | Report | “I went back to the first page for that family. We’d agreed they could pay on Friday.” |
| B3 | Report | “Please don’t send them a text on a schedule.” |
| C1 | Report | “They pay for six lessons up front. I punch a hole in a card at the end of each one.” |
| C2 | Report | “Tuesday was hole number six. We took out a fresh card.” |

![](trace:fieldCount)

I get **two of three** accounts mentioning a transfer check (A2, A3, B1). A gave us two occasions. We count A once. C didn’t tell us how they confirmed the advance payment.

For the second question I get **one of the two** tutors who explained a blank, A1. B1 gives the other meaning. I almost wrote “one of three uses a blank this way.” What did C tell us about blanks?

Here’s the combined **empathy map** I’d add to `docs/research.md` under a heading marked *Fictional practice*. Each box carries its own references. Read down the right side and look for something I couldn’t have seen.

| Box | What belongs here |
| --- | --- |
| Says | “I leave Paid? blank until I check.” (A1) “A blank means they still owe me.” (B1) |
| Thinks | B may want to see an agreement before deciding when to follow up. Inference from B2 and B3. |
| Does | Two accounts describe checking transfers (A2, A3, B1). One describes punching a card for each lesson (C1). All are reports. |
| Feels | A reports relief (A2). B’s feelings about the agreement and C’s feelings about starting a new card are unknown. |

There are no direct observations of a tutor using the ledger here. Even the lovely detail about the half-written message came from a story. I can use it to imagine a test. I can’t claim I saw A stop typing.

![](checkpoint:map)

### Turn the map into an insight you can use

Here’s my first draft, written in a hurry.

> Two tutors forget to check before sending reminders.

Find the first verb I can’t defend. Then look for any tutor who actually sent a reminder in these three cards. If you remembered somebody sending two, you’ve brought Tuesday’s tutor from P0 into the wrong exercise.

Here’s my second attempt. I’ve kept the six headings so you can use them on your own case.

| Question | My notes on the fictional case |
| --- | --- |
| Pattern | Two of three accounts mention checking transfers. A records a lesson before checking (A1–A3). B checks first (B1). |
| Pain point | A came close to requesting a payment that had arrived (A2). |
| Surprise | B considers Tuesday unpaid, yet the agreement allows until Friday (B1, B2). Even a confirmed unpaid lesson might be on time. |
| Opportunity | Try a place to review a lesson before deciding whether to follow up (A2, B2). That’s my idea. |
| Supported in this case | A tutor can keep a record of a lesson while payment is uncertain (A1). |
| Challenged in this case | “Every blank means unchecked” fails at B1. “Every lesson gets its own payment” fails at C1. |

What about the line in our README claiming that tutors lose track after the second missed lesson? A, B and C said nothing about missed lessons. Mark it **unresolved**. I’d ask “Walk me through the last lesson that didn’t go ahead, if there was one. What did you put in your records?” A clear account of keeping things straight through repeated cancellations would make me question the claim.

### Choose whose Tuesday to build for

Here’s the problem I’m willing to explore.

> Independent tutors who record each lesson before checking payment can mistake a gap in their records for money owed and ask someone to pay twice.

Point to the user, the moment, the obstacle and the possible consequence. A2 is a near miss. The word *can* matters. Our next choice is which way to help.

1. **Keep a paper card.** Write the date in a “To check” column. Move it to “Paid” after matching a payment. Try this first if the whole week fits on a card.
2. **Change the existing sheet.** Give each lesson a status with a written definition. Filter it when you sit down to check. This could do the whole job for A.
3. **Try the capstone.** Give a signed-in tutor a private list of lessons to check. We can test whether the tutor understands it after leaving the page and coming back. If the sheet already works as well, that’s a reason to stop adding features.

Our **minimum viable product** lets one tutor add a client by nickname, log a lesson, find it again under **Needs checking** and mark it **Paid**. We use one currency. The tutor checks payment elsewhere. This version has no bank access, reminders or statement sharing.

Come back to story 4. Which tutor could use the list as it stands? A could check Tuesday and tick it off. B could check, find no transfer and still have to leave the lesson in **Needs checking** for Friday. There’s no separate “Checked and unpaid” state. C would need to count lessons remaining in a block. Both are good reasons to narrow the claim about who the first version serves.

### Put the decision on the board

Open `docs/user-stories.md`. Check each source, including the stories that stayed put. All fifteen designs from 8.2 are still assumptions. I keep the fictional references in a separate reason column. The IDs below belong to stories. A2 and B3 belong to the practice cards.

| Story | Decision for this release | Reason |
| --- | --- | --- |
| #1 sign in, #2 add a client, #3 log a lesson | Keep all three Must | The tutor needs to return to their own saved lesson. Give a new lesson an explicit status of Needs checking. |
| #4 list, #5 mark paid | Keep both Must | A1–A3 suggest a useful sequence to rehearse. A fee on this list tells you the lesson price. It says nothing about whether a payment is late. |
| #6 client history, #9 correct a fee | Keep both Should | B2 suggests a use for history. A fee typo is a risk we imagined. Neither is required to try the main path. |
| #7 statement link | Keep Should, outside the four sprints | P0 row 7 was our guess. A shared page also needs decisions about who can see it and for how long. |
| #8 monthly total | Should → Could, remove from Sprint 2 | Comparing months doesn’t help with the next payment check. We’re making room to get that check right. |
| #10 export, #14 filter by date, #15 archive | Keep Could | Useful conveniences to consider once the main path works. |
| #11 scheduled text | Could → Won’t | B3 objects and A2 shows the cost of getting the timing wrong. We’re leaving sending out of scope. |
| #12 card payments, #13 dark theme | Keep Won’t | Moving money and offering a second theme can wait. |

Add a row **#16**. “As a tutor, I want to see how many lessons remain in a prepaid block so I can tell when it runs out.” Mark it `assumption`, inspired by C1 and C2. I put it in **Could**, outside the plan. How would we handle a cancellation or a second block? I’d want those answers before estimating the whole story.

Write the changes under `## Backlog changes (8.4)`. Record the old and new priority, the reason, and any effect on a sprint. Keep the original ten RICE scores labelled estimates. The cards above tell us nothing about how many people we’ll reach in a week. Take #8 off the working board and keep it in the numbered backlog with #16. The board now has five Must and three Should stories, plus T1 from 8.3. Check for four cards in Sprint 1 and five waiting in Backlog. Leave In Progress empty.

### Check what fits

In `docs/sprint-plan.md`, cross out the two points for #8. We planned 12 of 13 points in Sprint 2. We now have 10 of 13. How much slack would we have if a new three-point story arrived?

| Sprint | Hours | Work in points | Planned / capacity | Slack | Goal |
| --- | --- | --- | --- | --- | --- |
| 1 · 12.1 | 3 + 4 | #1 (5), T1 (2), #2 (1), #3 (3) | 11 / 12 | 1 | Sign in, add a client and see a new lesson after reload. |
| 2 · 12.2 | 3 + 6 | #4 (2), #5 (2), #6 (3), #9 (3) | 10 / 13 | 3 | Find a lesson to check, review its details and mark it paid. |
| 3 · 12.3 | 3 + 6 | T2 (5), T3 (3), T4 (3) | 11 / 13 | 2 | Verify the deployed path and keep another tutor out. |
| 4 · 12.4 | 3 + 3 | T5 (3), T6 (2), T7 (2) | 7 / 8 | 1 | Rehearse a clear demo with fresh fictional data. |

![](checkpoint:revision)

That new story would leave zero slack. Keep the room. The T cards are tasks from 8.3. T1 covers the models, starter records and page stubs. T2–T4 cover testing, security and release checks. T5–T7 cover polish, demo preparation and rehearsal. We still have five Must stories, all within the first two sprints. We’ll demo in 12.5.

### Decide what would change your mind

A **learning criterion** tells you what result would change the plan. Write it before showing anyone the screen. Here’s mine for the end of Sprint 1. It tests the part that exists by then. The separate list and **Paid** button come in Sprint 2.

- **Who.** Two adults who teach by the lesson and agree separately to try a five-minute exercise. Explain the purpose, what you’ll note privately and when you’ll delete it. Ask permission again. Use only fictional data. No recording. They can skip anything or stop.
- **Task.** Start each person in a fresh demo ledger with the fictional client Finch. “Enter Tuesday’s lesson for Finch at $30. Reload the page. What can you tell me about the payment?”
- **Watch.** Can they find the saved lesson again? What do they think the label says? Let them finish before you explain it.
- **Pass.** Each finds the lesson and explains without a hint that the record alone can’t tell us whether Finch owes money. Count one completed attempt per person.
- **Decision.** If either completed attempt needs a hint or leads to the wrong conclusion, revise the label or the way back to the lesson and try again. If both succeed, keep this wording for Sprint 2. If either person stops, respect that. Leave their attempt out. With fewer than two completed attempts and no observed problem, mark the check pending.

Try saying the invitation out loud. “I’m testing this screen for a course. Could you give it five minutes with made-up records? I’m checking whether the wording works. You can stop at any point.” If they agree, ask “Can I privately note which step worked and where I need to make changes? I won’t record you. I’ll delete the notes after Friday’s review.” Pick a date you can honor. If they decline the exercise, thank them and leave it there. If they decline notes, put the pen away and leave that result out of the count. If they withdraw permission, honor their request and revisit any decision that depended on that attempt.

If you have nobody to try it with, make a **solo rehearsal**. Draw a card with “Finch · Tuesday · $30 · Needs checking.” Cover it while you invent two endings. In mine, the transfer arrived just before the lesson in one ending and is due on Friday in the other. Uncover the card. Could the screen be true in both worlds? Yes. Try “Finch owes $30” instead. The first ending breaks it. That’s a useful design check. Whether anyone else understands the label is still untested.

![](trace:fieldFork)

### Trace one story in both directions

I dated three decisions in `docs/product-spec.md`. You can use your own date for all three.

| Date | Decision | Why and what would reopen it |
| --- | --- | --- |
| 2026-11-11 | Keep the label Needs checking on #3 and #4. | A1 and B1 disagree about blanks. Reopen if a reader takes our label to mean a debt. |
| 2026-11-11 | Defer #8. | A monthly total adds two points without helping the Sprint 2 goal. Revisit if comparing months becomes a goal. |
| 2026-11-11 | Leave #11 out. | A2 and B3 give us reasons to avoid sending messages. Revisit only after we understand timing and permission. |

**Back from #4.** Our assumption about a list came from P0 rows 1 and 4 in 8.1. A1–A3 give us a fictional sequence to try. B1 is why we don’t use a blank as a shortcut. No field result here.

**Forward from #4.** Given my Tuesday lesson marked Needs checking, my Monday lesson marked Paid and a second tutor’s Wednesday lesson marked Needs checking, my list contains Tuesday alone. In Sprint 3, a Playwright test can sign in as the first tutor, open the list and check the exact rows. A passing test tells us the right records appeared. It can’t tell us how the tutor read the label.

### Run the smallest review

Predict the count if you cite A2 twice, add A3 and then add B1. What if you add the idea in A4? The program gets its labels from us. See whether you can spot a mistake a reviewer would catch but the program would miss.

```mamba run=checkpoint-8-4
check = (condition :: Boolean, message :: String) ->
  panic make Error "FAIL: #{message}" unless condition
  present 'PASS:', message

struct Row
  id :: String
  tutor :: String
  kind :: String

practice :: Row[] = [
  {id: 'A2', tutor: 'A', kind: 'report'}
  {id: 'A3', tutor: 'A', kind: 'report'}
  {id: 'A4', tutor: 'A', kind: 'interpretation'}
  {id: 'B1', tutor: 'B', kind: 'report'}
  {id: 'C1', tutor: 'C', kind: 'report'}
]

countReports = (ids :: String[]) ->
  tutors = make Set
  forEvery id in ids
    row = practice.find (entry) -> entry.id is id
    return 'review citation' unless row exists and row.kind is 'report'
    tutors.add row.tutor
  tutors.size

check countReports(['A2', 'A2', 'A3', 'B1']) is 2, 'two fictional tutors'
check countReports(['A2', 'A4']) is 'review citation', 'a guess slipped in'
check countReports(['D1']) is 'review citation', 'row missing from this extract'
check countReports([]) is 0, 'no reports selected'

decision = (completed) ->
  return 'revise' if no in completed
  return 'pending' unless completed.length is 2
  'keep'

check decision([yes]) is 'pending', 'a second attempt is still needed'
check decision([yes, no]) is 'revise', 'one misunderstanding matters'
check decision([yes, yes]) is 'keep', 'both attempts worked'
present 'ok: checkpoint-8-4'
```

![](checkpoint:checkpoint-8-4)

The `Set` stores A and B once each. A4 makes the whole selection worth reviewing. Try replacing B1 with C1 in the first check. The count is still two and the check passes. Read C1 again. Did C say anything about checking a transfer? That’s the mistake I wanted a reader for.

The last function expects at most two Boolean results from separate completed attempts, one per person. Here `yes` means they succeeded unaided and `no` means they completed the exercise but missed the criterion. A stopped attempt gets no entry. Try `decision([])` and `decision([no])`. One should leave us waiting and the other should give us something to fix. Every result in this program is a rehearsal.

### Leave yourself one place to start

Here’s the short version of my handoff. Save yours as `docs/product-spec.md`. The links are relative to that file. Adapt the version line to your situation. If you did fieldwork, “Fictional examples here. Fieldwork kept private.” is enough. Include the full test setup from the forward trace above with the examples for #4 in your stories file. Keep the full stories, acceptance examples and plan in their original files so a change has one home.

```markdown
# Tutor ledger
Version 1.0 · 2026-11-11 · Fictional practice only. No field interviews yet.

## Problem and limits
Tutors who log a lesson before checking payment risk asking twice.
We have three invented cases. None tells us how often that happens.
The first version leaves block payments and confirmed debts unresolved.

## Research and alternatives
[Practice map and insights](research.md)
Try a paper card or add a status to the existing sheet.
Test whether a private ledger helps a tutor resume a check.

## MVP
One tutor signs in, adds a client, logs a lesson, finds it under
Needs checking and can mark it Paid. No messages or bank access.
[Stories, Must examples, priorities, changes and board](user-stories.md)

## Plan
[Sprints, hours, slack, Sprint 1 tasks and Definition of Done](sprint-plan.md)
Sprint 1 goal: Return to a saved lesson and see its status after reload.

## Learning criterion
Two consenting tutors separately log Finch’s $30 Tuesday lesson and reload.
Watch for finding it and explaining that payment is uncertain without help.
Revise after a misunderstanding or hint. Keep after two successes.
Otherwise pending. Solo rehearsal covers two possible payment histories.

## Decision log
2026-11-11 · Keep Needs checking. Revisit if readers infer a debt.
2026-11-11 · Defer #8 until comparing months is a goal.
2026-11-11 · Leave #11 out until timing and permission are clear.
Back · #4 is an assumption inspired by fictional P0 rows 1 and 4.
Forward · Playwright should show only my Tuesday in the three-lesson case.

## Walkthrough
Tutors who record first and check later. One fictional near miss (A2).
A private checklist. Show a saved lesson after reload in Sprint 1.
Solo check · Both endings fit Needs checking. Reader understanding untested.
```

## Where it breaks

![](diagram:session-8-4/fig2-diagnosis)

### “Nobody mentioned it, so nobody wants it”

Try this on #8. Did we ask how tutors compare months? We have no answer. We deferred the total because it doesn’t help the current goal. If the only thing you learned this week is that you asked the wrong question, put a better one in the file. You can keep the plan unchanged.

### “A name search came back clean”

A rare job, a date and a distinctive sentence can identify somebody together. Read what you’re about to share, including filenames, links, screenshots and earlier versions. Use only material safe for the intended audience. If private material slipped into Git, pause sharing, restrict access and get help addressing copies and history. Removing a line from the latest file leaves earlier commits intact.

### “I passed my own test”

You wrote the label. Of course you know what it means. Give yourself credit for catching the bad wording in the two endings. Keep the question about another person’s understanding open. You can ship a smaller experiment with an open question.

## Your turn

### A fresh case at the garden

Before you revise your own plan, try this short review without looking back at the tutor table. The garden in 8.1 has a proposed feature that texts everyone with an empty watering slot. Here are three new fictional reports.

| Row | Report |
| --- | --- |
| G1 | “I left Saturday empty because we’d already watered on Friday.” |
| G2 | “I left Sunday empty too. It poured all night.” |
| H1 | “My Saturday was empty. I was still looking for someone to cover.” |

G1 and G2 come from one coordinator. H1 comes from another. How many coordinators reported an empty slot? How many explicitly said they needed cover? Write a reason to change or keep the text feature. Then write an acceptance example with both Saturdays in it.

I count two coordinators and one explicit need for cover. I’d start by letting the coordinator mark a slot “Cover needed.” With only H’s Saturday marked, the cover list should contain exactly H’s Saturday. I’d still need to ask how often someone can tell at the time they make the schedule. What might happen if it rains overnight?

### Finish your handoff

1. Open the three planning files from Unit 8. Work through the two readings. In `docs/research.md`, label your practice material clearly. Make a combined map and six lines of insights with row references and counts. Use the tutor or garden cards, or a clearly invented case for your own project. Name one unresolved claim, a result that would challenge it and your next question.
2. Create `docs/product-spec.md`. Write the problem in four parts, compare two alternatives including one without software, choose the smallest useful path and name who it leaves out. State what remains untested. Keep any real analysis private.
3. In `docs/user-stories.md`, review every source and priority. Keep the reasons for any changes, additions or cuts. If nothing moved, explain the closest call. Check each Must has an example someone else could try. Bring the board up to date.
4. Recalculate each sprint in `docs/sprint-plan.md`. Check the hours, goal, points and slack. Keep room for trouble. Check that Sprint 1 names each story and task, and that you can find the Definition of Done. Follow every link in the spec.
5. Write the learning criterion, three dated decisions and both traces. Run the two-ending rehearsal with your own fictional records. Which line would you change? Keep the result of the rehearsal separate from the question you would ask someone else.
6. Give a two-minute walkthrough to yourself. Who is it for? What happened in your fictional case, and how many accounts support the claim? What’s in the first version? What will you show at the end of Sprint 1? Save the four speaking notes in the spec. Reading aloud or writing a script is enough. If you record your own rehearsal, show only the fictional exercise and keep the recording outside the repository.

If you’re working on paper, mark the Git step pending. Otherwise, from the root of your local capstone, review all four files before staging. Stop if any private material is present.

```bash
git status --short --branch
git add docs/research.md docs/user-stories.md docs/sprint-plan.md docs/product-spec.md
git diff --cached --name-only
git diff --cached
```

![](checkpoint:staged)

Expect the new spec and whichever of the other three files changed. If you see unrelated changes, stop and investigate before committing. Once you’re satisfied, save the plan locally.

```bash
git commit -m "Write product spec v1.0 and review the four sprints"
git status --short --branch
```

Look for your branch with no changes below it. No upload is required.

## The quest

![](diagram:session-8-4/fig3-evidence)

Close everything except the spec. Tomorrow, give yourself two minutes to answer these questions with the file and its links.

- Which claim got weaker when you reread the cards? Can you find the row that did it?
- Which decision was yours? Which cheaper alternative could still win?
- What will the first screen let a person do? Which test would catch it showing another person’s record?
- If a three-point story arrived, where would it fit while preserving slack?
- What would make you change the screen? What’s still untested?

Hand the scribe his copy back. I’d ask him to put the column back in and add a key explaining each tutor’s marks. What would you ask for?

### Read the ledger with two different tutors

Try **One blank, three stories** in [Kofu components](https://kofu.codecomeup.com/docs/components/). Choose B. Which sentence tells you what B believes? Which one could the ledger have shown before B spoke?

![](checkpoint:b)

Now choose C. Where would you record the fifth hole in a six-lesson card? A missing place to put that fact tells you something about who this version serves.

![](checkpoint:c)

## Side quests

Try **Adapter for two different blanks** in [Design patterns](/docs/hard-parts/design-patterns/). Give both readers the same empty cell and explain why their answers differ. Then try **Which mistakes can a type catch?** in [Structs and types](/docs/basics/structs-and-types/). Which of those checks could tell you whether C1 describes a transfer?

## Before next session

Open [Ancient Runes](/learn/9-1-ancient-runes/) in your MambaScript practice project. Keep the capstone plan handy for the architecture work in 9.5.

At the end of Unit 10, compare the plan with what you’ve actually built. Review any open questions and save **v1.1** before [Sprint 1](/learn/12-1-sprint-1-foundation/), even if the only change is a dated note about what remains untested. Keep the same privacy boundary for slides and demos. The fictional case can illustrate a decision. It can never stand in for a customer.
