---
title: Listening at the Tavern
subtitle: User Research, Interviews, and Empathy Maps
hook: "A tutor has sent two texts about Tuesday’s lesson. The spreadsheet shows a blank under Paid? What would you ask before sending a third?"
read: 60
artifact: "A capstone repo with a working problem in README.md and a seven-question guide, fictional P0 log, empathy map, reflection and fieldwork plan in docs/research.md"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/design-patterns/
  - /docs/basics/structs-and-types/
say:
  - "Who told you the lesson was unpaid?"
  - "Could a tutor who had a perfectly ordinary Tuesday answer that question?"
  - "Show me the row where the tutor said that. Which words did you add?"
---

## The hook

The guild hall passes every test you wrote for it. At the tavern you tell a tutor about the inbox. You can already picture the next feature.

“Would you use it to remind people to pay for lessons?”

“Oh, that sounds lovely.”

You get as far as writing **Send reminder** on a spare quest card before the tutor says, “I sent two about Tuesday.”

Two reminders! You underline the title.

Put the pencil down for a minute. You get one more question. **What do you ask?**

Keep your question. We’ll come back for it when we know how Tuesday ended.

## The idea

### Pick a decision you can still change

In [Clearing the Training Dungeon](/learn/7-4-clearing-the-training-dungeon/) you had a rule and you looked for a test that could catch somebody breaking it. Today you have to work out which rule to write. You could build an impeccable test that sends a reminder for every blank cell in a spreadsheet. Who decided a blank means a payment is late?

Your capstone starts with a person doing a job. A **research question** is something you need to find out before you decide what to build. An **interview question** gets someone talking about an occasion when they did that job. You can hear the difference if you imagine sitting across the table.

| At your desk | At the tavern |
| --- | --- |
| What tells a tutor a payment is outstanding? | “Walk me through the last lesson you checked on. Where did you start?” |
| Should the first screen help with checking or with chasing? | “What were you doing just before you sent that text?” |
| Would a reminder have made things worse? | “What happened after the second text?” |

The last two questions on the right only make sense once the tutor brings up a text. That’s the pleasure of a good follow-up. A minute ago you didn’t know enough to ask it.

### Find a capstone in an afternoon

Give yourself up to ninety minutes if you need to choose a topic. If you already have one, try it against these four tests. You can also follow the tutor all the way through the unit and do the second case in this lesson on your own.

1. **Can you describe a recent job?** List up to ten small tasks people did last month. Collecting club dues, assigning garden shifts and counting cake orders will do. For each, write the role, the task and the tool they used. Leave names out. Look for a moment when someone had to stop and decide what to do next.
2. **How could you learn about it?** Think of ways to reach three people who did the job recently. Include people whose system worked. If you have no access, circle a task you understand well enough to rehearse and mark it untested. Difficulty finding participants tells you about your reach. It tells you very little about demand.
3. **Could you finish one useful part?** Picture four sprints in Unit 12. You’ve built accounts, forms, linked records and lists. A tutor checking a lesson against a list fits. Moving money between people adds a whole second job. Leave that out.
4. **What might go wrong?** Choose one incident that makes you curious. Write a sentence that could turn out to be wrong. Keep the proposed feature on the back of the card.

For `tutor-ledger`, I wrote down a working hypothesis.

> Independent tutors keep track of which clients have paid in a spreadsheet, and they lose track of who still owes them after the second missed lesson.

That’s a surprisingly specific claim about missed lessons. Underline it. Can you remember the tutor saying anything about missing even one? If you can’t, you’ve already found something to investigate. Give yourself permission to change the sentence in [Field Work](/learn/8-4-field-work/).

![](diagram:session-8-1/fig1-model)

![](trace:tavernPrompt)

### Give the other person room to disagree

Rob Fitzpatrick’s *The Mom Test* gives us a useful challenge. Could someone who wants to encourage you answer your question with a compliment and be done? Your friend might genuinely love the idea of your app. You still wouldn’t know what they did on Tuesday.

Ask about a particular occasion. Listen for a verb. If the person says “I checked,” find out what they checked. Give them a few seconds to remember before you offer any possibilities. Try the repairs below out loud. Cover the last column and make your own first.

| Tempting question | What you gave away | Another way in |
| --- | --- | --- |
| “Would you use my ledger?” | The product and the answer you hope for | “How did you keep track of the last lesson?” |
| “How much time did you waste?” | You decided it was wasted. | “What else was happening while you checked?” |
| “When did you last forget to chase someone?” | You decided they forgot. | “What happened once you finished checking?” |
| “Would you pay for automatic reminders?” | You selected the fix. | “What did you use last time? How did you get it?” |

A question can start with “When did you last…” and still put words in someone’s mouth. Try answering the third one as a tutor who gets paid in advance.

## The demonstration

### Set the table

Everything in the tavern scene is fictional. You can finish the lesson with a text editor, a terminal with Git and the practice material here. No server, account on a hosting service or access to a tutor required. For a paper rehearsal, keep the same headings in a notebook and mark the Git steps pending.

Use a fresh folder under your projects directory. Substitute your own short project name for `tutor-ledger` if you’ve picked one. Run each line separately and stop if a command fails. If the project folder already exists, check where you are and choose a fresh name before writing files.

```bash
mkdir -p ~/projects
cd ~/projects
mkdir tutor-ledger
cd tutor-ledger
git init -b main
mkdir docs
git status --short --branch
```

Look for `## No commits yet on main`. Open `README.md` in your editor and save the project title and your hypothesis. Inside the `docs` folder create `research.md`. This is the version someone else could safely read. It holds invented practice material, your questions and a plan. Keep every real conversation, contact, appointment and consent record outside the repository, including private repositories.

```markdown
# Research for tutor-ledger

## Decision
Should the first screen help a tutor check a payment or ask for it?

## Interview guide
Opening, seven questions with follow-ups, closing

## P0 (fictional practice)
Numbered rows, each marked Report, Observation or Interpretation

## Empathy map (P0)
Says / Thinks (inferred) / Does / Feels

## Insights and reflection
Pain point, possible need, opportunity, question to change

## Fieldwork plan
Who qualifies, how to invite them, when to check progress, what remains untested
```

### Open with permission

Suppose you get twenty minutes with a tutor. Take two minutes to explain the invitation and ask permission. Choose a time to delete the notes that you can actually honor, and tell the person when that is. Here’s a rehearsal for someone working alone.

> “I’m learning how tutors keep track of lessons and payments for a course project. We have twenty minutes. You can skip anything or stop at any time. Please leave out names and amounts, and keep your accounts closed. I won’t record us or publish your answers. I’d use what I learn to decide what to build. Are you comfortable talking about that?”

Wait. If they agree, ask separately.

> “May I take brief written notes for myself? Only I’ll read them. I’ll delete them when I finish my project plan on Friday.”

A no to the conversation ends it. A no to notes means put the pen away. Continue only if they still want to talk. Don’t reconstruct their answers afterward. If someone changes their mind, stop and honor their request about the notes. A yes here gives you no permission to quote them publicly, show a screenshot, upload their words to a model or share a recording. This exercise uses no recordings.

### Ask seven questions

Here’s the complete middle of the guide. Take about four minutes for context, eight to follow the episode and four for the last two questions. Keep two minutes for closing. Each question has a follow-up you can use if the answer leaves room for it. Skip anything already covered.

| # | Ask | Follow the answer |
| --- | --- | --- |
| 1 | “Tell me about the last lesson you taught.” | “How was payment arranged for that one?” |
| 2 | “What did you keep track of that week?” | “Where did you put that information?” |
| 3 | “Walk me through the last time you checked whether a lesson had been paid for.” | “What started that check?” |
| 4 | “What did you look at first?” | “What did that tell you?” |
| 5 | “What did you do next?” | “How did it turn out?” |
| 6 | “What did you use to keep a record that time?” | “How did you settle on that method?” |
| 7 | “When did you last handle it a different way, if ever?” | “What made you change course that day?” |

If the tutor says the school takes care of everything, pause at question three. “What was the last thing you did before the school took over?” You may have found the edge of the job. Don’t make them invent the rest to finish your table.

Close with “What did I miss?” Then repeat the sequence as you understood it and invite corrections. Thank them. If they volunteer to help recruit, give them an invitation they can pass along. The next person gets to decide whether to contact you.

### Come back to Tuesday

Read your opening question again. Mine was “What happened after the second text?” Listen to the answer before you turn the quest card over.

**Tuesday’s sheet (fictional practice)**

| Lesson | Paid? |
| --- | --- |
| Tuesday | |

You see a blank under *Paid?* Which label can you defend right now, **Unpaid** or **Needs checking**? Make your choice before you read on.

Here’s that decision in a small Kofu worksheet. Pick a button in your head. Hold on to your reason.

![](checkpoint:choice)

### P0 (fictional practice)

| Row | Kind | Note |
| --- | --- | --- |
| 1 | Report | “I leave Paid? blank until I check.” |
| 2 | Report | The tutor says they opened the bank app, then the sheet, then the chat. |
| 3 | Report | “I texted twice about the same lesson. It felt awkward both times.” |
| 4 | Report | “The second time, they’d already paid.” |
| 5 | Report | The tutor says they marked the lesson paid after matching the transfer. |
| 6 | Interpretation | The sheet may have been out of date when the tutor sent the second text. |
| 7 | Interpretation | A statement link might make it easier to ask about a payment. |

**Needs checking** is the most you could say from that blank. Row 4 is the reason I’m glad we kept the pencil down. Now turn the card over and write **Check before asking**. Imagine how different the two versions of that first screen would be.

We heard the tutor describe opening three apps. We didn’t watch it happen. **Report** records what someone told us, with quotation marks reserved for exact words. **Observation** records what we directly saw or heard happening, such as a person opening a second tab during a demonstration with dummy records. **Interpretation** records the meaning we supplied. Keep it on its own row, even when it feels obvious. We know the tutor says the payment came before the second text. Did they update the sheet before that text or after it? We still need to ask.

![](trace:tavernRows)

### Draw a map you can question

An **empathy map** gathers what you learned about one person in one situation. Try to fill the four boxes from rows 1–5. Put a row number beside every entry. The temptation is to write “I’m hopeless with money” in the tutor’s voice. Find the row that gives you those words before you use them.

| Box | P0, fictional practice |
| --- | --- |
| Says | “I leave Paid? blank until I check.” (1) “The second time, they’d already paid.” (4) |
| Thinks | The tutor may treat a blank as a cue to look elsewhere. Inference from 1 and 2. |
| Does | Reports checking three apps (2) and marking the lesson paid after matching a transfer (5). |
| Feels | Says both texts felt awkward (3). How the tutor felt after finding the transfer is unknown. |

You can leave a box empty. A pause is something you can hear. Embarrassment is one possible explanation for it. Silence might just mean the person is trying to remember which tab came first.

Now attach three short lines to your map.

- **Pain point.** Asking twice felt awkward, and the second message came after payment (3, 4).
- **Possible need.** The tutor may need a way to tell whether a payment has been checked before acting (1, 4, 5).
- **Opportunity.** Try showing which lessons still need checking. Compare that with simply adding a “Checked” column to the existing sheet (1, 5).

What became of the statement link in row 7? I thought of it. The tutor never asked for it. I can keep it on the back of the card as an **assumption**. The same goes for my new screen. P0 is practice. It gives me a better question for the field and zero findings about real tutors.

My three-sentence reflection goes under the map.

> Asking what happened after the second text turned up a payment I’d assumed was missing. I still don’t know when the sheet changed. Next time I’ll ask “What did you do when you found the transfer?” and give the tutor time to take me through it.

### Run a check on your own reasoning

Predict the three counts. What changes if you turn row 7 into a report? What changes if somebody cites row 8?

The little program below stores only the row numbers and labels for Tuesday. A reference to a practice row can explain where an idea came from. It can’t turn that idea into field evidence. Find the test that checks the total number of reports. Then find the one that checks the label on a particular row.

```mamba run=checkpoint-8-1
check = (condition :: Boolean, message :: String) ->
  panic make Error "FAIL: #{message}" unless condition
  present 'PASS:', message

struct Note
  row :: Int
  kind :: String

practice :: Note[] = [
  {row: 1, kind: 'report'}
  {row: 2, kind: 'report'}
  {row: 3, kind: 'report'}
  {row: 4, kind: 'report'}
  {row: 5, kind: 'report'}
  {row: 6, kind: 'interpretation'}
  {row: 7, kind: 'interpretation'}
]

reports = (note forEvery note in practice when note.kind is 'report')
guesses = (note forEvery note in practice when note.kind is 'interpretation')
check reports.length is 5, 'five reports about Tuesday'
check guesses.length is 2, 'two interpretations stay visible'

sourceFor = (row :: Int) ->
  note = practice.find (entry) -> entry.row is row
  return 'missing row' unless note exists
  "P0 #{note.kind}"

check sourceFor(4) is 'P0 report', 'the second text has a source'
check sourceFor(7) is 'P0 interpretation', 'the statement link is a guess'
check sourceFor(8) is 'missing row', 'row 8 cannot be cited'

observations = (entry forEvery entry in practice when entry.kind is 'observation')
check observations.length is 0, 'no directly observed actions in this exercise'
present 'ok: checkpoint-8-1'
```

![](checkpoint:checkpoint-8-1)

Expect five reports, two interpretations and zero directly observed actions. Row 8 has no match. In a scratch copy, swap the labels on rows 4 and 7. The first two counts still pass. The first check that knows what happened on Tuesday catches the swap. Restore the labels. Could the code catch a made-up sentence typed under the right heading? You have to read the source for that.

### Can a type settle the argument?

Run the four calls under **Which mistakes can a type catch?** in [Structs and types](/docs/basics/structs-and-types/). Compare the last line with row 7 of the practice log.

![](checkpoint:label)

The word `report` is an allowed label. Row 7 is still a guess. A well-formed label can misrepresent the conversation.

## Where it breaks

![](diagram:session-8-1/fig2-diagnosis)

### You get seven yeses

Look at the first yes. Did you ask “Did that make you angry?” Cross out the emotion and ask “What was that like?” Did you ask “Was it hard to find the payment?” Ask what they looked at and what happened. You’re allowed to hear “It took two seconds.” Write that down too. It could save you a sprint.

If you want a second reader, try the critique technique from [Advanced Incantations](/learn/5-2-advanced-incantations/) with **only the fictional script**. Ask the reader to underline every word that assumes a problem, then answer as a tutor paid in advance. A keyword search for “would you” would miss “How much time did you waste?” You decide which changes make the conversation easier.

### Everyone loves the idea

Encouragement feels good. Thank the person, then ask about the last occasion they did the task. Can they remember one? A friend who doesn’t teach can rehearse your opening and point out a confusing question. Save fieldwork for people who actually did the job. A quiet week with no replies goes down as “no interviews yet.” It doesn’t tell you that tutors love the idea or that they hate it.

### Someone starts sharing a screen

Interrupt gently. “Please keep that private. Can you talk me through the steps without opening it?” If your notes would identify somebody through a combination of details, replacing their name with P1 won’t fix that. Keep the notes out of Git, course uploads, issue trackers and chat tools. If you accidentally include private material, stop sharing, restrict access and seek help from whoever manages the repository to address copies and history. A later edit leaves earlier commits intact.

## Your turn

### Solve a second case without the tutor

A fictional garden coordinator says, “I crossed my name off the watering rota on Saturday. I’d already watered on Friday. On Sunday we both turned up.” You ask what happened next. “We checked the chat. We’d been looking at different photos of the rota. We watered together. I was glad of the company.”

Before you read my attempt, write the next question. Build a fresh P0 log for this project. Find at least five things the coordinator reported. Put one interpretation on a separate row. Fill the four boxes and give one alternative explanation for the Sunday visit. What could you write under Feels without guessing?

My first attempt was “How much time did you lose?” Read the last sentence again. I’d written an entire story about a wasted journey. I’d try “Take me back to Sunday. How did you decide to go?” I can defend “glad of the company.” Whether the coordinator wanted to avoid a second visit is still open. Different photos might show the same schedule.

### Plan the week

**If you can reach people**, aim for three to five twenty-minute conversations before 8.4. Look for adults who did the task in the last month. Your invitation can be as short as “I’m learning how tutors keep track of lessons and payments for a course project. If you’ve done that recently, are you open to a twenty-minute conversation this week? No preparation needed, and it’s fine to pass.”

Track replies, times and formats privately. A proposed time becomes a booking when both people agree. Use P1, P2 and so on in the order conversations actually happen. Keep the minimum notes you have permission to take in a private place outside your project. Separate reports, observations and interpretations while the conversation is fresh. Delete the notes as promised. Put only the general plan in the repo. Three people describing a similar experience can give you a lead. You can’t use that small group to estimate how common the problem is among all tutors.

**If you’re working solo**, write “Practice only. No field interviews yet.” Add who you’d invite, a draft invitation, two possible time slots and one thing you need to learn. Rehearse the guide against a second fictional outcome, such as two gardeners deliberately sharing a shift. Which question still works? Which assumption would fall apart? Keep all bookings and field findings marked unverified. You can practice planning in 8.2 with that information.

### Make the file yours

1. Choose your own task or the garden. Put a tentative problem in `README.md`. In `docs/research.md`, write a decision with two possible answers. What experience would make you change your mind?
2. Write a permission request, seven numbered questions with one follow-up each and a closing. Read them aloud. Can someone whose week went smoothly answer all seven? Revise one question and keep the original in your reflection.
3. Rehearse alone with the garden passage or have a partner read the fictional part. If you use a different topic, invent a short scene and mark it fictional. Keep your subject consistent across the README and the map. Label the rehearsal P0. Cite the rows for your pain point, possible need and opportunity. Write three sentences about what changed when you listened.
4. Make a fieldwork plan. Use the path you chose above. Give yourself a time to check progress before Session 8.4.
5. Read both files as if you were about to hand them to a stranger. Check that the only interview material is fictional. If you made the local repo, stage exactly those files and read the changes.

```bash
git add README.md docs/research.md
git diff --cached --name-only
git diff --cached
```

![](checkpoint:staged)

Expect `README.md` and `docs/research.md`. If you see anything else, pause to investigate. Once you’re satisfied, save the work locally.

```bash
git commit -m "Plan research and rehearse the interview with fictional P0"
git status --short --branch
```

Look for `## main` with no changes listed. A local commit is enough for this session.

## The quest

![](diagram:session-8-1/fig3-evidence)

Hand somebody your guide, or read it cold tomorrow. Can the reader start a twenty-minute conversation, hear a no and know what to do next? Can they follow each of seven questions with something better than a sales pitch?

Now have them point to a row in the P0 map and trace it back to the fictional log. Ask them to pick out one claim the story leaves open. If they can tell you what you still need to learn, you’re ready to plan. Bring the README, the guide, the map, your reflection and the plan. Keep private notes and calendars to yourself.

### Revisit the two buttons

Try **What does a blank cell mean?** in [Kofu components](https://kofu.codecomeup.com/docs/components/). Choose **Unpaid** first.

![](checkpoint:guess)

Choose **Start over**, then **Needs checking**. What changed in the worksheet? What changed about Tuesday?

![](checkpoint:check)

If you’re sketching on paper, circle the words that changed. Those belong to the exercise. The tutor’s sentence stays put.

## Side quests

Try [Structs and types](/docs/basics/structs-and-types/) to see how a perfectly valid string can still be the wrong label. Then try [Design patterns](/docs/hard-parts/design-patterns/) with the same blank cell. Change the rule for selecting lessons and see which question each list answers.

## Before next session

Open [The Quest Board](/learn/8-2-the-quest-board/) with your working sentence and P0 map side by side. Try writing one card now. “As a tutor, I want to see which lessons still need checking, so that I can avoid chasing someone who’s already paid.” Write `assumption` beside it and pencil in `fictional P0, rows 1 and 4` as the inspiration.

You can put that card on a board with zero interviews booked. What could you hear this week that would make you take it down?
