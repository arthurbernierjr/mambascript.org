---
title: Coronation Day
subtitle: Show Tuesday, Defend the Result and Hand It Over
hook: "Bran marked a $30 lesson Paid. How much money did your app collect? You’ve got five minutes to show a reviewer exactly what happened."
read: 55
artifact: "A five-minute demo, five written answers, a scored review, a reproducible local handoff and one dated experiment"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/comparisons/
  - /docs/basics/standard-library/
say:
  - "What could you prove if I muted your recording?"
  - "A tutor checked a payment elsewhere. The ledger recorded that decision."
  - "Give me the version you tested and a way to repeat the test."
---

## The hook

“Congratulations,” Sera says. “You just made thirty dollars.”

I’d stop the demo right there. What did we actually see?

Finch had a lesson on Tuesday. Bran typed 30. A few minutes later he pressed **Mark paid**. The number showed up twice on the page. How many lessons did he teach? How many payments did our app process? How much revenue goes on the slide for our business?

Write down three answers before you touch the keyboard.

Today you’re going to give somebody enough evidence to disagree with you. You’ll make a short recording, answer five questions and leave a set of instructions you could follow a month from now. Get your plan from `docs/sprint-plan.md` and the three notes you wrote after watching [the rehearsal](/learn/12-4-sprint-4-polish/). Pick the one change that would make Tuesday easier to follow.

## The idea

One lesson appears in two places. **Needs checking** gives Bran a list of work. **All lessons** keeps the history. Tuesday leaves the first list when Bran records his decision. You can still find it in the second.

![](diagram:session-12-5/fig1-model)

The answers are **one lesson recorded, zero payments processed, zero dollars of business revenue demonstrated**. We can’t even tell from the screen whether the lesson actually took place. In this exercise Finch is fictional. In a real lesson, a tutor might check a transfer or a cash receipt before pressing that button.

Now try the question I left you in Sprint 4. If I show you two pictures of Tuesday, what have you seen me do between them?

![](trace:demoEvidence)

A reviewer can follow a change more easily when you name the detail that stays put. Say “Keep your eye on Finch, November tenth, thirty dollars.” When the open row disappears, give people time to find the same date in the history.

### Pick the right audience first

If you want to run the wording test from [Field Work](/learn/8-4-field-work/), save the explanation for **after** the attempt. Anyone who watches your demo first already knows the answer. Ask a willing person to review the presentation afterwards, or do the presentation review yourself. Keep those notes separate from the wording test.

Choose your road from [War Council](/learn/11-4-war-council/). The **Noble Houses** bring the twelve-slide deck and the **Village** brings the four-slide brief. Both bring the one-page financial narrative. Pick one claim from your slides that the recording can settle. Circle one that still needs a conversation with a real person.

Using your own capstone? Pick a single task, a mistake the user can correct and a result you can find again. Write those three things above your script. Follow the same timing, questions and scoring below with your own files. If your product has no accounts, explain who can see the data and show the boundary you actually have.

## The demonstration

### Find the version you rehearsed

Open the original ledger repository. Leave the server stopped. Find the tag and full commit ID in `docs/release-candidate.md`. I used `rc-2`. Substitute the name you recorded if yours differs.

```bash
git status --short
git rev-parse 'rc-2^{commit}'
git rev-parse HEAD
```

The first command should print nothing. If you have unfinished changes, leave them alone and sort them out before recording. The second command identifies the code you tested. The last identifies your current commit. The last two can differ because you committed reports afterwards. Check the difference with `git diff --name-status rc-2 HEAD`. Don’t move a tag to make two numbers match.

If the tag is missing or the ID disagrees with your report, go back to the [fresh-copy check in Sprint 4](/learn/12-4-sprint-4-polish/). For the take, use a clean copy of the tested commit. Here’s how I make one in Bash. Run one line at a time and stop on any error.

```bash
demo_dir=$(mktemp -d)
git clone --local --branch rc-2 . "$demo_dir/ledger"
cd "$demo_dir/ledger"
git rev-parse HEAD
```

Git may say **detached HEAD**. You’re looking at a particular commit. Leave edits and scores for the original repository. Compare the printed ID with the report before you install anything. Keep this temporary location out of the recording.

Follow the copy’s README on a private practice machine. Use the trusted archives if the lockfile needs them, a local `mongod` and the matching browser. Leave real data, connection settings and signing secrets out. Run `npm ci`, check the browser and run `bash rehearse.sh`. Find **Passed fast** and **Passed peg**. A failed check is a reason to investigate before you present. A missing package is a setup problem. Neither earns a passing mark.

Use the README’s **Try one lesson** commands, including its environment settings, to build and start the app. This local practice database disappears when the server stops. Leave that terminal running. You don’t need to host anything to complete this lesson.

### Follow one lesson through the whole take

Before you record, open the printed address in a private window. Register and sign in as Bran with the fictional address from the README and a new practice password. Add Finch, select Finch and enter **November 10, 2026**. Leave the fee blank. Keep the browser controls, notifications, password manager and terminal out of frame. Use only the app window’s content.

Start your timer and local recording together. Use your own words and the timing in `docs/demo-script.md`. Aim to finish at **4:15**. The limit is **5:00**, including the time spent signing back in.

**0:00 · Give me a reason to care.** “Bran’s about to ask Finch for thirty dollars. He can’t remember whether he already checked Tuesday. Here’s the local version I tested.” Name your tag. Invite the viewer to follow the date.

**0:30 · Get it wrong on purpose.** Enter `0` and choose **Save lesson**. On a narrow screen scroll up to the message, then back down to the form. Point to one thing Bran doesn’t have to type again.

![](checkpoint:demo-zero)

**1:00 · Change only the fee.** Enter `30` and save once. Pause on the receipt. Read the date and amount from each list. If the receipt says the save worked but the list failed, retry the read. A second submission could give you a second lesson.

![](checkpoint:demo-saved)

**1:30 · Reload.** Cover the capture before reloading. Sign back in privately with the same account. Keep the server and clock running. If you paused the recording, say where the gap was when you resume. If you can’t keep sign-in private, switch to the reviewed pictures from rehearsal and say they’re from an earlier run.

**2:00 · Look for what disappeared.** The save confirmation is gone. Is Tuesday still there? Show the date, the fee and the status. Ask the viewer what they’d check before sending a reminder.

![](checkpoint:demo-return)

**2:30 · Make the decision.** “Let’s imagine Bran just found the transfer.” Press **Mark paid** once. At **3:00** read the row in **All lessons**. Give the viewer a beat to find it.

![](checkpoint:demo-paid)

**3:30 · Name one limit.** “If I stop this practice server, I lose the data. What I still want to know is whether a tutor seeing this for the first time would understand Needs checking.”

**4:00 · Leave a way back.** Show a reviewed excerpt from the README with the title and the check command. Point to the version in your notes. Stop the clock and the recording. Keep the original recording private. Review the entire take, including transitions and audio, before sharing any part. Redo a take that exposed private material.

### Give Sera the keyboard

Try this after the take, without stopping the server. Sign out. Register Sera with a different fictional address such as `sera@example.com` and a new practice password. Sign in. Before you enter anything, which message should she see?

She should see **No lessons yet**. Add Kite. Save a $25 lesson for Wednesday, November 11, 2026. Imagine Sera checked her records, then mark that lesson Paid. Now she’s earned **All checked**. Look for Kite in her history. Sign back in as Bran. His history should still show Finch alone.

If you see the wrong tutor’s data, stop the demo and keep the result private. Record the steps using fictional names and return to the ownership checks in [Sprint 2](/learn/12-2-sprint-2-build/). A high score elsewhere can’t make that safe.

Close the private window. Press Enter in the practice terminal to stop the server and wait for it to exit. If you followed the commands above, `cd -` returns to the original project. Check the folder and branch before writing anything. Remove only the temporary copy you created, once you’ve checked that nothing you need lives there.

### Answer the five questions

Open `docs/demo-day.md` in the original project. Give each answer enough detail for a reviewer to check it. Cite a file, named check or recording timestamp. Here’s how I’d handle the question about who owns Tuesday.

> In `api/ledger.mamba`, the server uses the signed-in tutor’s ID to look up a lesson. In `paid.mamba`, a second tutor tries to read and mark somebody else’s lesson. Both requests get 404. I also signed back in as Bran after Sera worked on Kite. I saw only Finch. I’d rerun the request tests before trusting a change to those routes.

Check that answer against your own run. Leave out any observation you didn’t make.

1. **Who is the user?** Open `docs/research.md` and `docs/product-spec.md`. Which mistake are you trying to prevent? Was your starting point a fictional example, an observation or an interview? What evidence of demand do you have?
2. **Why these tools?** Follow a click from `app/Ledger.mamba` through `app/api.mamba` to `api/ledger.mamba`. Show one decision the component makes and one the server must make. What would you simplify next time?
3. **Who can change a lesson?** Explain the second-account check in your own words. Why wouldn’t two screenshots of different lists settle this question?
4. **What happens when the answer goes missing?** Find the lost reply in `release.mamba` and the rule in `app/payment.mamba`. How can Bran learn what happened without sending another update? What would you do if even that read failed?
5. **What would you change next?** Name the smallest thing you could observe that would change your mind. Give it a date and a decision rule in `docs/next-quest.md`.

## Where it breaks

![](diagram:session-12-5/fig2-diagnosis)

### “I showed the reload in those pictures.”

You showed the open row and the paid row. To demonstrate a fresh read, run the reload and return to the ledger. If you used a fallback, note when you switched, what the audience saw and where the independent check lives. A missing piece of evidence is useful. It tells you what to try again.

### “The backup worked. We got two rows.”

Which two? Open [Sprint 3](/learn/12-3-sprint-3-harden/) and find Thursday’s penny. Look up the check in `restore.mamba`. In the handoff, distinguish the practice copy of one tutor’s records from recovery of a whole service. Going back to an earlier version of your code won’t turn a dollar back into a penny.

### “Everybody understood the button.”

I’ve heard myself do this while teaching. Somebody hesitates and I lean in. “Try the button on the right.” They get it immediately. Then I have to write down that *I showed them where to click*.

For the wording test, start from a signed-in fictional ledger with a Tuesday lesson awaiting a check. Ask a willing tutor to find the lesson after a reload and tell you what they know about payment. Give them a private way to sign back in. Keep the attempt separate from your narrated tour. Let them stop whenever they like. Leave out withdrawn attempts and record only anonymous observations.

![](trace:tutorEvidence)

If you’re working alone, rehearse both possible interpretations and label the field result **pending**. You can earn full credit for a sound plan while you wait for volunteers. Don’t count acting out both roles as two people.

## Your turn

### Score the work twice

Draw four columns in `docs/demo-day.md` for the row, first score, evidence and checked score. Every row has two five-point tests. Give yourself five points per demonstrated test. A row can earn **0, 5 or 10**. Open every item in the evidence column on the second pass and remove any points you can’t back up. A timestamp with a private recording label works. Leave the recording itself outside the repository.

| Row | First five points | Other five points |
| --- | --- | --- |
| 1. Purpose | Name a specific user and task | Identify where the example came from and what you still need to learn |
| 2. Setup | Match the checkout to the reported revision | Follow the README in a clean copy and record the result |
| 3. Tests | Show all six checks passing with fast | Show the same six passing with peg on that revision |
| 4. Lesson | Refuse zero and preserve the draft | Correct the fee once and find the saved row after reload |
| 5. Ownership | Show the second tutor’s refused read | Show the refused update and confirm the original record |
| 6. Recovery | Show what happens after a lost reply | Verify the restored fee and status against the original |
| 7. Access | Show a keyboard route back from a missing page | Fit the long nickname on a narrow screen |
| 8. Take | Finish within five minutes and identify any fallback | State the payment and restart limits clearly |
| 9. Explanation | Answer all five questions with evidence | Reconcile the deck or brief and the financial narrative with the recording |
| 10. Handoff | Supply the run, stop and recovery instructions | Include the review notes and one dated experiment |

Here’s a fictional review. Each `shown` earns ten, `partial` earns five and `missing` earns zero. The reviewer can’t open the test report on the second pass. Later the author finishes the handoff. Predict the three totals. Which two will look identical to someone who only reads the number?

```mamba run=checkpoint-12-5
points = (mark :: String) :: Int ->
  consider mark
    when 'shown' then 10
    when 'partial' then 5
    when 'missing' then 0
    otherwise panic 'Unknown mark'

total = (marks :: String[]) :: Int ->
  panic 'Score ten rows' unless marks.length is 10
  _.reduce marks, ((sum, mark) -> sum + points mark), 0

review = [
  'shown', 'shown', 'shown', 'shown', 'partial',
  'shown', 'partial', 'shown', 'shown', 'missing'
]
present "First pass · #{total review}/100"
review[2] = 'missing'
present "Without the test report · #{total review}/100"
review[9] = 'shown'
present "With a handoff · #{total review}/100"
panic 'Check the evidence' unless total(review) is 80
present 'ok: checkpoint-12-5'
```

![](checkpoint:checkpoint-12-5)

The third row has index `2` because we start at zero. That row is still missing in the last pass. The first and last scores both say 80. Which review would you take to somebody about to run the tests? Send the rows with the total.

Try replacing the first mark with `'almost'`. The program should stop at **Unknown mark**. Restore it. Remove a row and try again. Which check runs before we add any points? Put the row back, then score your own ten rows in a separate copy. The program adds what you tell it. It can’t watch your recording or judge your evidence.

### Write the page you’ll wish you had next month

Under **Handoff**, tell the next maintainer how to do the following. Write the commands that worked on your copy. Walk through them once with the rest of your notes closed.

- **Find the build.** Give the code tag and full ID. Say which branch contains your later reports. List the required tools, the source of the trusted packages and the names and purposes of any settings. Leave out values, private locations and credentials.
- **Run one check.** Link the README and your test report. Give the install, rehearsal, build and start commands. Tell the reader what success looks like, how to stop the practice server and which data will disappear.
- **Recover.** Point to the lost-reply check and the restore drill. Name the earlier version you rehearsed, how to try it in a separate copy and which checks have to pass again. State what you haven’t recovered.
- **Decide what stays open.** Identify who will revisit each serious issue and when. Report the local demo and hosting decisions separately. Check the board rule from [Guild Operations](/learn/8-3-guild-operations/). A tested branch can still be waiting for review or a merge into `main`. Leave that card open until its conditions are met.

## The quest

![](diagram:session-12-5/fig3-evidence)

Watch your final take once. Write down the time where the result was clearest, the moment a viewer could have lost the thread and one sentence you would change. If a reviewer helped, ask them to describe what the button did before telling them what you intended. If you watched alone, call it a solo review. Rank the issues you can repeat by who gets stuck and what they could lose.

Finish these four pieces in the original repository.

1. **`docs/demo-day.md`** holds the recording label, elapsed time, script changes, watch-back notes, five answers, both scores and handoff. Link your reports, reviewed pictures and the deck or brief.
2. **`docs/next-quest.md`** describes one experiment. For example, “By Friday I’ll invite two tutors to try Tuesday independently. I’ll revise the wording or the route if either completed attempt needs a hint or misreads the status. I’ll keep it after two independent successes. Until then, with no observed problem, the result stays pending.” Replace Friday with an actual date. Write down what happened when the date arrives.
3. **README** opens with the task, the tested version and a link to the check instructions. List three limits a reader should know before trying it. Keep the working setup steps from Sprint 4. If you changed a command, try it again in a clean copy.
4. **A portfolio draft** belongs under **Post** in your report. Explain your role, credit help and borrowed work, and include one specific decision. Try this aloud. “I built a local tutor ledger in MambaScript and Kofu. When a reply went missing, I gave the tutor a way to check the saved lesson before trying again.” What could you show to back up that second sentence?

Read the text and inspect the pictures, file properties and links before staging anything. Keep raw feedback, recordings and private notes out. Stage only the reviewed files, check `git status --short` and `git diff --staged`, then commit the report separately from the tested code. Leave the tag in place. Sharing your work publicly is a separate decision.

## Side quests

Use [Comparisons](/docs/basics/comparisons/) to check a take that finishes exactly at five minutes. Then open [Standard library](/docs/basics/standard-library/). How would you count only the rows with full credit? Which rows disappear from that count?

### Play the other reviewer

Try [Should the tutor keep this wording?](https://kofu.codecomeup.com/docs/components/#tutor-trial) in a spare Kofu fullstack starter. Choose **Understood** once.

![](checkpoint:one)

Now choose **Needed a hint**. Would another success erase that observation?

![](checkpoint:hint)

Choose **Start over** and enter two successes. Which one piece of state supplied all three headings? These clicks are rehearsal data. Keep real feedback out of the example.

## Before next session

The demo is over. One optional workshop remains if you want to see how Wardell handles a save. Open your first program beside the ledger. Find a line you can explain now that you couldn’t have explained when you started. In a private retrospective, write what gave you trouble, who helped and what you can teach somebody else today.

Then close the notes and hand somebody the keyboard.

If they pause at Tuesday, let them think. You’ve spent the whole course learning what to tell a computer to do. Give yourself a moment to hear what a person thinks you built.
