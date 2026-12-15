---
title: The Quest Board
subtitle: User Stories, Backlogs, and Prioritization
hook: "Tuesday’s client has already paid. Which card would you put on the quest board first, Send reminder or Check payment? What could go wrong even if you picked the right one?"
read: 60
artifact: "A capstone backlog in docs/user-stories.md with 15–20 sourced stories, five sets of acceptance examples, a MoSCoW cut, an MVP sentence, ten RICE scores and a four-column board"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/design-patterns/
  - /docs/basics/structs-and-types/
say:
  - "What would a tutor do differently after reading that screen?"
  - "If the list won’t load, how will I tell that apart from an empty list?"
  - "Mark paid scores highest. Which lesson are you going to mark?"
---

## The hook

You’re back at the guild hall with a card in your pocket. One side says **Send reminder**. On the other you wrote **Check before asking**.

The tutor from [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) has a minute before the next lesson. You show them your sketch.

> **Unpaid lessons**
>
> Tuesday · Kite · $30

“Hang on. Kite paid me.”

You turn the card over. You’d picked the right side. How did you still end up asking the wrong question?

Cross out one word on that screen and try a different heading. Keep the slip of paper. We’ll need it again when the list has no rows.

## The idea

### Where this sits in the life of the software

Last time you chose a problem to investigate. Today you’ll do some **analysis**. What would a tutor need to do, and how would you recognize success? Keep the answers in a **backlog**, a list of work you can revise as you learn.

A user story gives you a starting point for design. You might sketch two screens that meet the same need. When you build one, the examples you write today will help you test it. Even after deployment you’ll get questions that send you back to the backlog. For instance, what if a client pays for ten lessons in advance?

For now you need a pencil or a text editor. Bring the working problem from your README and the fictional P0 map from 8.1. You can finish all the planning here on your own, offline. You can also start here with Tuesday’s example. Everything about the tutor, the clients and the lessons in this chapter is invented.

### A story is a sentence with a why

Try finishing “As a tutor, I want a dashboard, so that…” I got as far as “so that I can see my dashboard.” That’s when I went back to Tuesday.

| Part | Question | My answer |
| --- | --- | --- |
| As a… | Who’s making a decision? | A tutor between lessons |
| I want… | What do they need to do? | Find the lessons whose payments still need checking |
| so that… | What could they do differently? | Avoid asking someone to pay twice |

> As a tutor, I want to see which lessons still need checking, so that I can avoid chasing someone who’s already paid.

I’ll give this story the number **4**. Keep that number even if you rewrite the story or move it up the board. It’s how you’ll find the right examples next week.

A story can sound good and still be too big to start. Try [Bill Wake’s INVEST questions](https://xp123.com/invest-in-good-stories-and-smart-tasks/) when you’re deciding whether it’s ready.

| Quality | Ask this about story 4 |
| --- | --- |
| Independent | Can I test the list with sample lessons while someone else works on entering them? |
| Negotiable | Could a paper list, a table or a stack of cards do the job? |
| Valuable | What mistake could the tutor avoid? |
| Estimable | Have I built a similar list before? |
| Small | Could I finish the simplest useful version in one sprint, a short stretch of work? |
| Testable | Could I say exactly which lessons should appear? |

Independence is a goal. Sample data lets me try the list today. A tutor will still need a way to enter a lesson. Write down anything that must come first. That’s a **dependency**.

### Evidence or assumption

Find rows 1 and 4 of the fictional P0 log. The tutor says they leave the cell blank until they check. They also say the second text went to someone who’d paid. That’s where I got the idea for story 4. Who suggested a list?

I did. My source entry reads `assumption (fictional P0, rows 1 and 4)`. An idea you came up with on your own can simply say `assumption`. P0 counts as zero field interviews.

Evidence can support a need while leaving the solution open. If you’ve already heard from someone, keep any permitted notes and the connection to your story numbers private, outside Git. Leave personal details, participant codes, quotes and notes off the board too. In [Field Work](/learn/8-4-field-work/) you’ll revisit the decisions. You can do that exercise with the fictional cases even if you’ve spoken to nobody.

### Acceptance criteria are examples of done

My new heading is **Needs checking**. The ledger starts each lesson there. A tutor who’s matched a payment can mark the lesson **Paid**. The ledger has no access to a bank. It only knows what the tutor recorded.

Suppose the tutor has Monday marked Paid and Tuesday still to check. A second tutor has a Wednesday lesson to check. Cover the last column and try the three cases.

| Given this starting point | When I… | Then I expect… |
| --- | --- | --- |
| Those three lessons | Open my list as the first tutor | Tuesday alone |
| Tuesday has also been marked paid | Open my list again | “All checked” |
| The service is down | Try to open my list | “Couldn’t load lessons” and a Retry button |

A normal case, a boundary such as zero matches, and a failure give you three **acceptance criteria**. They describe results someone can check. In the last two cases the screen has zero lesson rows. Only one lets the tutor put the phone away.

### Slice vertically, not by layer

Suppose you’ve finished storing lessons. Can I hand the tutor a phone and ask them to find Tuesday? What if you’ve finished the route that reads the data too?

A **vertical slice** carries one small outcome all the way through. For story 4, ask for just this tutor’s lessons that still need checking, return them in date order and show the result. Put the database query, route and screen under the same card as tasks. You can show the whole thing working with fictional lessons. A date filter can wait for its own card.

### MoSCoW: the cut line

Take a stack of cards and deal it into four piles. **MoSCoW** gives you the labels. Try removing each card and walking through Tuesday again.

| Pile | What happens if I leave this out? | A candidate |
| --- | --- | --- |
| Must | The first version can’t do its job. | The tutor can never mark Tuesday paid. |
| Should | There’s an awkward workaround. | Scan the whole ledger for one client. |
| Could | A convenience can wait. | Scroll to a date by hand. |
| Won’t this time | I’ve decided to leave this work out. | The ledger won’t process a card payment. |

For this exercise, aim for three to five Musts. Give each a reason. Describe the **minimum viable product** (MVP) in one sentence that names the person, the job those Musts let them finish and a limit. Read it while looking only at your Must pile. Did a promise sneak in from another pile?

### RICE and ICE: numbers that force the argument

Would you spend your next free afternoon on a way to mark a lesson paid or on a monthly total? Try putting numbers to the choice. Here’s a classroom version of [Intercom’s RICE method](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/).

- **Reach.** Imagine the first week with ten tutors. How many different tutors would use this capability at least once? One tutor checking twelve lessons counts once.
- **Impact.** How much does it help each of them check a payment? Use 3 for a huge difference, 2 for high impact, 1 for medium, 0.5 for low or 0.25 for very little.
- **Confidence.** How well supported are your estimates? Use 0.5 for low, 0.8 for medium or 1 for high. The example uses 0.5 throughout. Even the number of tutors is made up.
- **Effort.** Estimate the work in two-hour blocks, including tests. An hour is 0.5 blocks. If you can’t put a positive number on the work, split or investigate it first.

```text
RICE = (Reach × Impact × Confidence) ÷ Effort

Mark paid       (10 × 2 × 0.5) ÷ 0.5 = 10 ÷ 0.5 = 20
Monthly total   ( 6 × 1 × 0.5) ÷ 1   =  3 ÷ 1   =  3
```

Dividing by half doubles the number. Now suppose marking a lesson paid takes two hours instead of one. Which number changes? Effort rises to 1 block, and the score falls to 10. The monthly total still comes second in this comparison. You’ve just tested how much your guess matters.

If you have no way to estimate reach, you can try **ICE** in a separate exercise. Give Impact, Confidence and Ease each a score from 1 to 10 and multiply them. Higher ease means less work. An 8, a 4 and a 5 give 160. Use one method across the whole comparison. Today we’ll use RICE for ten candidates.

![](diagram:session-8-2/fig1-model)

### The board is a real place

Priority tells you how much a story matters. The board tells you where the work is. A Must can be sitting in **Backlog** while you figure out how long it will take. **Sprint 1** holds work you’ve selected for the first sprint. **In Progress** means you’ve started. **Done** means you’ve checked the result against the examples and your team’s finishing rules.

A table in `docs/user-stories.md` works. Move a card by cutting its text out of one cell and pasting it into another. Keep the full story in the numbered list above it. On paper, use four headings and movable slips.

## The demonstration

### Write down the guesses

Here’s my complete file in pieces. Copy the Markdown blocks in order if you want a working example. Leave a blank line between blocks. I copied the problem from 8.1, including the part about missed lessons I still can’t defend. I filled in the priority column after I’d tried removing each card.

```markdown
# User stories for tutor-ledger

## Problem

Working hypothesis from the README. Independent tutors keep track of
which clients have paid in a spreadsheet, and they lose track of who
still owes them after the second missed lesson.

## Stories

| ID | Story | Source | Priority |
|---|---|---|---|
| 1 | As a tutor, I want to register and sign in, so that I can return to my own private ledger. | assumption | Must |
| 2 | As a tutor, I want to add a client by nickname, so that I can pick the right person for a lesson. | assumption | Must |
| 3 | As a tutor, I want to log a client, date and fee for a lesson, so that I can see it in my records. | assumption | Must |
| 4 | As a tutor, I want to see which lessons still need checking, so that I can avoid chasing someone who’s already paid. | assumption (fictional P0, rows 1 and 4) | Must |
| 5 | As a tutor, I want to mark a lesson paid, so that I can stop checking it. | assumption (fictional P0, row 5) | Must |
| 6 | As a tutor, I want to see one client’s lesson history, so that I can check their record before a call. | assumption | Should |
| 7 | As a tutor, I want a statement link for one client, so that I can share a breakdown without typing it out. | assumption (fictional P0, row 7) | Should |
| 8 | As a tutor, I want a monthly total of fees marked paid, so that I can compare teaching months. | assumption | Should |
| 9 | As a tutor, I want to correct a lesson fee, so that a typo won’t inflate a client’s bill. | assumption | Should |
| 10 | As a tutor, I want to export lessons as CSV, so that I can work in a spreadsheet. | assumption | Could |
| 11 | As a tutor, I want a scheduled reminder text, so that I can follow up without setting an alarm. | assumption | Could |
| 12 | As a tutor, I want to accept cards, so that clients can pay during a lesson. | assumption | Won’t |
| 13 | As a tutor, I want a dark theme, so that I can read in a dim room. | assumption | Won’t |
| 14 | As a tutor, I want to filter lessons by date, so that I can check one teaching day. | assumption | Could |
| 15 | As a tutor, I want to archive a client, so that I can shorten the picker without losing old lessons. | assumption | Could |
```

Look at 7 and 11. A statement link and a text both feel helpful if you picture someone composing an awkward message. Which one would have prevented the second text on Tuesday? I can’t make a case for either one. Before building 7 I’d also need to work out who can open the link and how the tutor can withdraw it. I’ll leave that question open.

### Walk the five Musts

Start with the first three cards. They get a lesson into the ledger. Try the examples with two imaginary accounts and one invented nickname. I’m assuming one currency and a minimum fee of one cent for this version.

```markdown
## Acceptance criteria

### 1. Register and sign in

- Given an unused email, I can register, sign out and sign back in
  to the same ledger.
- Given no lessons of my own, signing in shows an empty ledger even
  when another tutor has lessons.
- Given a wrong password, sign-in fails and no ledger opens.

### 2. Add a client

- Given my ledger, saving Kite adds Kite to my client picker after reload.
- Given a nickname of one letter, saving K adds K to the picker.
- Given only spaces, saving shows “Enter a nickname” and adds no client.

### 3. Log a lesson

- Given Kite in my picker, saving Tuesday’s date and $30 shows one
  Kite lesson with that date, fee and Needs checking after reload.
- Given a fee of $0.01 and a valid client and date, saving records one cent.
- Given a zero fee, saving shows “Enter a positive fee” and adds no lesson.
- Given another tutor’s client ID, the service refuses the save with 404
  and creates no lesson.
```

Now lay out Thursday, Tuesday and Monday in that order. Mark Monday paid. Write the expected order on a scrap of paper before you read the next block. What would you change if the person testing the list saw all three days?

```markdown
### 4. Needs checking

- Given Thursday and Tuesday still to check and Monday paid in the same
  week, opening the list shows only Tuesday followed by Thursday.
  Each row shows the client nickname, date and fee.
- Given every lesson marked paid, opening the list shows “All checked”.
- Given a failed initial load, I see “Couldn’t load lessons” and Retry.
  “All checked” stays hidden.
- Given a second tutor’s lesson to check, my list response omits it.

### 5. Mark paid

- Given Tuesday and Thursday to check, marking Tuesday paid removes
  only Tuesday from Needs checking. It still says Paid after reload
  in the full ledger.
- Given Tuesday already paid, repeating the same request leaves it paid.
- Given a rejected save, Tuesday stays on the list with a visible error.
- Given a lesson owned by a different tutor, trying to mark it paid
  returns 404 and leaves the record unchanged.
```

![](trace:boardFilter)

Try using the tests from Unit 7 in your head. **Playwright** can open the list, check the order and look for the Retry button. **Supertest** can make the request as the wrong tutor and check the response. To check that nothing changed, read the record again as its owner. A hidden button alone would leave that question unanswered.

### Make the cut

I nearly put the client page in Must. Then I tried to check Kite’s lesson without it. The list already had the nickname, date and fee I needed. That made the client page a Should for now.

```markdown
## MoSCoW

### Must

- 1 because the shared service needs to know whose ledger to open.
- 2 because the tutor must be able to pick a client for the lesson.
- 3 because there’s no payment to check without a recorded lesson.
- 4 because the tutor needs to find the lessons still to check.
- 5 because a payment the tutor has matched should leave that list.

### Should

6, 7, 8 and 9.

### Could

10, 11, 14 and 15.

### Won’t this time

12 and 13. We can try the whole check without handling money or adding a theme.

## MVP

An independent tutor can register and sign in to a private ledger, add
clients, log lessons, find payments to check and mark lessons paid,
without sending reminders or taking payments.
```

### Rank ten candidates

I picked the five Musts, four Shoulds and the spreadsheet export because I could estimate all ten. The text reminder still has open questions about permission and timing. These estimates are guesses. We’ll revisit the work involved in [Guild Operations](/learn/8-3-guild-operations/).

Cover the Score column for story 6. Seven tutors, high impact, low confidence and four hours. I get 14 before confidence, 7 after it. How many blocks is four hours?

```markdown
## RICE

Estimated reach out of ten tutors in week one. Effort in two-hour blocks.

| ID | Reach | Impact | Confidence | Effort | Score |
|---|---|---|---|---|---|
| 5 | 10 | 2 | 0.5 | 0.5 | 20 |
| 2 | 10 | 1 | 0.5 | 0.5 | 10 |
| 4 | 10 | 2 | 0.5 | 1 | 10 |
| 3 | 10 | 3 | 0.5 | 2 | 7.5 |
| 9 | 6 | 1 | 0.5 | 0.5 | 6 |
| 6 | 7 | 2 | 0.5 | 2 | 3.5 |
| 8 | 6 | 1 | 0.5 | 1 | 3 |
| 1 | 10 | 1 | 0.5 | 2 | 2.5 |
| 7 | 6 | 2 | 0.5 | 3 | 2 |
| 10 | 2 | 1 | 0.5 | 1 | 1 |

Story 5 wins on score. Story 1 comes eighth but goes first because I
need to know whose lesson I’m updating. Stories 2 and 3 give me a lesson
to mark. Stories 2 and 4 tie at 10. I’ll enter a client first.
```

![](checkpoint:score)

Two blocks, so story 6 scores 3.5. Notice that correcting a fee scores 6, ahead of signing in. You could fix a typo on a paper prototype right now. Whether someone else can open your ledger is harder to test on paper.

![](trace:boardOrder)

### Pin the cards

Here’s the last piece of the file. The numbers match the stories. I’m keeping only Musts and Shoulds on the working board. The longer list keeps the decisions about everything else.

```markdown
## Board

| Backlog | Sprint 1 | In Progress | Done |
| --- | --- | --- | --- |
| 1 Sign in | | | |
| 2 Add client | | | |
| 3 Log lesson | | | |
| 4 Needs checking | | | |
| 5 Mark paid | | | |
| 6 Client history | | | |
| 7 Statement link | | | |
| 8 Monthly total | | | |
| 9 Correct fee | | | |
```

![](checkpoint:board)

Count the cards. Five plus four gives nine. Where’s the card that won the ranking? Still in Backlog. We haven’t estimated how much we can finish in the first sprint yet.

### Check the arithmetic

Before running the example, look for the line that keeps the original cards in ID order. The program works with its own copy of the ten estimates above. It can’t read your Markdown file.

```mamba run=checkpoint-8-2
check = (condition :: Boolean, message :: String) ->
  panic make Error "FAIL: #{message}" unless condition
  present 'PASS:', message

struct Estimate
  id :: Int
  reach :: Int
  impact :: Number
  confidence :: Number
  effort :: Number

rice = (s :: Estimate) :: Number ->
  panic 'Effort must be positive' unless s.effort > 0
  s.reach * s.impact * s.confidence / s.effort

cards :: Estimate[] = [
  {id: 1, reach: 10, impact: 1, confidence: 0.5, effort: 2}
  {id: 2, reach: 10, impact: 1, confidence: 0.5, effort: 0.5}
  {id: 3, reach: 10, impact: 3, confidence: 0.5, effort: 2}
  {id: 4, reach: 10, impact: 2, confidence: 0.5, effort: 1}
  {id: 5, reach: 10, impact: 2, confidence: 0.5, effort: 0.5}
  {id: 6, reach: 7, impact: 2, confidence: 0.5, effort: 2}
  {id: 7, reach: 6, impact: 2, confidence: 0.5, effort: 3}
  {id: 8, reach: 6, impact: 1, confidence: 0.5, effort: 1}
  {id: 9, reach: 6, impact: 1, confidence: 0.5, effort: 0.5}
  {id: 10, reach: 2, impact: 1, confidence: 0.5, effort: 1}
]

expected = [2.5, 10, 7.5, 10, 20, 3.5, 2, 3, 6, 1]
scores = (rice card forEvery card in cards)
check scores.join(',') is expected.join(','), 'all ten scores in ID order'

ranked = cards.slice().sort (a, b) -> rice(b) - rice(a)
check ranked[0].id is 5, 'mark paid scores highest'
check ranked[7].id is 1, 'sign-in ranks eighth'
check cards[0].id is 1, 'the original list still starts with sign-in'

must = [1, 2, 3, 4, 5]
should = [6, 7, 8, 9]
backlog = [1, 2, 3, 4, 5, 6, 7, 8, 9]
check 3 <= must.length <= 5, 'three to five Musts'
check 1 in must, 'sign-in stays a Must'
planned = must.concat should
check planned.length is backlog.length and planned.every((id) -> id in backlog), 'one card for each Must and Should'
present 'ok: checkpoint-8-2'
```

![](checkpoint:checkpoint-8-2)

Expect seven passes and `ok: checkpoint-8-2`. The `Estimate` struct names the fields we need. The guard inside `rice` checks something a number type alone can’t guarantee. Zero is a number and a terrible divisor.

The call to `slice()` makes a copy of the list. The comparison `rice(b) - rice(a)` puts higher scores first. The eighth card lives at index 7 because counting starts at zero. In a scratch copy, take out `.slice()` and predict which check will fail. Put it back. Then double the effort for story 5. Which expected score is now out of date?

Without the copy, the sort moves 5 to the front of the original list. With the copy restored and the new effort, 5 scores 10 and ties with 2 and 4. Even after you update the fifth expected score, would you still require 5 to come first? Restore the original effort when you finish.

## Where it breaks

![](diagram:session-8-2/fig2-diagnosis)

### Technical task masquerades as value

You draw “Add a database” from the board. What can the tutor do once you’ve finished? If you mean “I can still see Tuesday after closing the tab,” add the task under story 3. If you can’t name an outcome yet, park the task until you can.

### Story too large

“Manage clients” has spent a week on the board. Try acting it out. First I add Kite. Then I look up their past lessons. Later I archive their name. That’s three different moments when I could stop and show someone useful work. Find cards 2, 6 and 15. Which one did we actually need for Tuesday?

### Ambiguous done

Two testers try “mark paid twice.” One expects the lesson to stay paid. The other expects the second press to undo the first. Our example picks the first behavior. If you want an Undo action, write down who can use it and what should happen to the list. Ask whether it earns a place in this version.

## Your turn

### Try a fresh card first

Remember the garden coordinator from 8.1? Two volunteers turned up on Sunday with different photos of the watering schedule. The coordinator was glad of the company. Someone hands you a card that says **Stop duplicate visits**.

Write a story that leaves room for both volunteers to come. Add one example for a successful load, one for a day with no assignments and one for a lost connection. Cover my answer while you work.

> As a garden volunteer, I want to see the latest watering schedule, so that I can decide whether to join someone on Sunday.

I’d tag it `assumption`. Given a Sunday change from one volunteer to two, opening the schedule shows both slots taken. With no assignments it shows “No one scheduled.” When the latest schedule can’t load, it says “Can’t check Sunday yet.” I’d want a way to test whether a photo really was out of date. Two different photos could still show the same schedule.

### Build your own backlog

1. Open your capstone and create `docs/user-stories.md` alongside `docs/research.md`. Use the headings from the demonstration. If you’re working on paper, use the same headings and leave the Git step pending.
2. Bring over your working problem. Write 15–20 numbered stories. If you get stuck, walk through one ordinary day. What would someone need to enter, find, check, fix, share or leave out? Fill in who, what, why and source for every story. Keep P0 fictional. Use INVEST to revise one weak card.
3. Sort the stories into the four piles. Keep three to five Musts, with a reason each, and at least two Won’ts. Write your one-sentence MVP and cross-check it against the Musts.
4. Write a normal, boundary and failure example for each of your top five. Include every Must, then fill any remaining places with Shoulds. For each example, decide what you could check by hand, in the browser or at the API.
5. Pick ten candidates you can estimate, including the five above. Use one week, ten imaginary users and two-hour blocks. Calculate the scores, sort high to low and explain one place where the order helps or where a dependency changes it.
6. Put one card per Must and Should under Backlog. Leave the next three columns empty. Trace one card to its story and try the failure case. Would you know what you should see?

If you’re following the worked tutor example, make one decision yourself. Try swapping the statement link for the date filter in Should. Rewrite the two priorities, update the MoSCoW lists and change the board. Which story replaces 7 on the board? Would you need to change the MVP? I get 14 and the same MVP. You can keep the original ten scores as a record of the first comparison. Restore the worked choices before following the example in 8.3, or carry your decisions forward and explain where your plan differs.

### Optional GitHub Projects board

If you want a second view online, use only the fictional exercise. Leave personal links, account details and research out of the file and the cards. Keep your Markdown table as the local record and update it when you move a card online.

1. From **Your profile**, open **Projects** and choose **New project**. Start with a blank **Table**, name it and create the project. Check who can see it before adding anything. [GitHub’s project guide](https://docs.github.com/en/issues/planning-and-tracking-with-projects/creating-projects/creating-a-project) shows the personal account path.
2. At the right edge of the table header, add a **New field** named **Stage**. Choose **Single select** and enter Backlog, Sprint 1, In Progress and Done in that order. Save the field. [See single select fields](https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-single-select-fields).
3. In **Add item**, type a card title such as `4 Needs checking` and press Enter. Set Stage to Backlog for each card. These [draft issues](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/adding-items-to-your-project#creating-draft-issues) live in the project. Your story number stays part of the title.
4. Open **View** beside the search bar and [change the layout to Board](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/changing-the-layout-of-a-view). In **View**, choose **Column field**, then **Stage**. Check that [the board columns](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout) show all four choices. Save any view changes, reopen the board and count the cards in Backlog. Bookmark it privately.

If you can’t create a project, the Markdown board is ready for the next lesson.

### Save your work locally

Read the file once for private details before staging. Run these commands from the capstone root.

```bash
git status --short --branch
git add docs/user-stories.md
git diff --cached --name-only
git diff --cached
```

Expect only `docs/user-stories.md` in the staged list. If anything else is staged or you spot private material, stop and resolve that before committing. When the staged file looks right, save it.

```bash
git commit -m "Plan the backlog and build the quest board"
git status --short --branch
```

If you started with a clean working tree on `main` in 8.1, expect just `## main` after the commit. No push is needed.

## The quest

![](diagram:session-8-2/fig3-evidence)

Turn your board away from the stories. Pick a Must and say which decision it helps someone make. Now find the story by number. Can you explain where you got the idea and what someone would see if the request failed?

Check your work in `docs/user-stories.md` or your paper rehearsal.

- You can find 15–20 numbered stories, each with a person, an action, a benefit and a source. Every idea inspired by P0 still says assumption.
- You can act out at least 15 examples across the top five stories. Every Must has a normal case, a boundary and a failure.
- Three to five Musts have reasons. At least two ideas are explicitly out. The MVP promises exactly what the Musts cover.
- You can reproduce ten scores and explain how you chose what comes first.
- The four columns are visible. Backlog holds exactly one card per Must and Should. The other three are empty.

### Where did the score come from?

Try **Which card can you start?** in [Kofu server rendering](https://kofu.codecomeup.com/docs/rendering/). Open the document response and search for 7.5 points. Which numbers did the server calculate? Which part of the explanation would you have to write yourself?

![](checkpoint:order)

## Side quests

Run **Describe a result a tester can see** in [Structs and types](/docs/basics/structs-and-types/). Which result passes the type checker and still leaves two testers arguing?

Then try **What does a blank mean?** in [Design patterns](/docs/hard-parts/design-patterns/). That example adds a third state, confirmed unpaid. Which day would disappear from the list if you only asked for confirmed debts? What would you have to change in story 4 if your tutor needed both lists?

## Before next session

Take a look at the fieldwork plan you made in 8.1. Keep any permitted notes private and follow the deletion schedule you agreed to. Working alone? Keep Tuesday’s card and one question that could change your mind. You’ll have fictional cases to try in 8.4.

Leave all nine example cards, or your own set, in Backlog. In [Guild Operations](/learn/8-3-guild-operations/) you’ll put a limit on what you can finish in a sprint. Which cards would you pick if you had seven hours?
