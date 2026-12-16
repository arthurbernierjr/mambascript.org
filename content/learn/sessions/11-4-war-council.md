---
title: War Council
subtitle: Pitch Deck and Financial Narrative Workshop
hook: "Bran has $80 left when the pilot ends. Sera counts $44. Both of them can show you the receipts."
read: 60
artifact: "A month-by-month model in docs/runway.mamba, a checked financial narrative, a revised pitch deck or stakeholder brief with a PDF, and a log of two private rehearsals with five questions answered"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/forevery/
  - /docs/basics/ranges/
say:
  - "Whose pocket did the other thirty-six dollars come out of?"
  - "We end the year with money left over. Who paid for April?"
  - "Pause the recording on the word saved. Can you show me what survived?"
---

## The hook

The council has given Bran five minutes. He’s made it all the way to slide ten.

“We can pay for the pilot ourselves. Even after the printer’s been paid, we’ll have eighty dollars left.”

“Forty-four,” says Sera.

Bran counts again. Eleven hundred for the notices he made for the guild. Six hundred for the reviewer. Three hundred for the room. Twenty booklets at six dollars each.

Try it. Whose number did you get?

On the other side of the table, the Village has a proposal to try the tutor’s ledger with two people. No room, no printer. The entire budget for three months comes to **the amount Bran and Sera disagree about**.

Open the draft you made in [The Royal Court](/learn/11-3-the-royal-court/). Put a pencil mark beside every number that would change if the ledger had to pay its own bills. On the Noble Houses road, check slides 10 and 11. On the Village road, check the notes for slide 4 and `docs/operating-budget.md`. Both roads need `docs/financial-narrative.md` and the results in `docs/security-audit.md`.

Keep this council private. Use fictional amounts in US dollars, invented names and the local evidence you prepared last session. Leave the servers stopped. Nobody needs to invest, pay, sign up or see a recording.

## The idea

### Give the bills a place on the calendar

Go back to the pilot in [Rallying the Villagers](/learn/11-1-rallying-the-villagers/). Find the sentence about who covers the ordinary bills. Bran has kept that arrangement. Sera wants to know what happens if **the same $1,100 has to cover everything on both lists**.

Let month 1 start when the lesson list works and it’s safe to try the pilot. We haven’t reached that point. We’ll allow three months for the two workshops and the four-week test between them. The room and review come due in month 1. Pay for the booklets at the end of month 3. Allow ten hours for introductions with no cash paid out. Building the missing features comes before this clock starts.

For a hosted version, take the invented monthly costs from the Village budget. Allow $7 for the app and $4 for the database. Put $1 aside each month toward a $12 domain renewal at the end of the year. We’ll track **money still available to spend**. The dollar goes into a separate envelope. When the renewal comes due, empty the envelope. Charging the full $12 to the model again would pay for the same year twice.

![](diagram:session-11-4/fig1-model)

Three months of hosting and saving take $36. Both counts were right. I’d ask Bran to point to the person who’s agreed to cover those costs. Until he can, let’s use Sera’s version.

### What does a zero buy?

Draw three boxes on paper. Write $36 in the first. Take out $12 and carry the rest into the next box. Repeat until you’ve paid for three months.

Can the Village pay the third bill? What would it take to pay a fourth?

We’ll measure **runway** in whole months covered from the start. A zero balance **after** paying the bill counts. Stop counting at the first negative balance. Keep calculating the later rows to see the size of the gap. A negative number is money the plan would have needed. We haven’t arranged a loan.

For this exercise any payments reach us before that month’s bills. If those dates matter, put the events in order within the month, as you did when you [tried to book the room](/learn/11-1-rallying-the-villagers/). A month can end comfortably even if you couldn’t afford the first morning.

### Make a row you can read aloud

Imagine three tutors each paying $5 for the ledger. That’s $15 gross. Take out our fictional 15-cent fee on **each** payment. We collect $14.55. Once the $12 is spoken for, we have $2.55 more to spend than we had at the start of that month.

```text
gross      = people paying this month × price
collected  = gross − fees
net        = collected − bills − money set aside
balance    = last month’s balance + net
```

Cover the last line. Can you tell how much we have on hand from the first three? Cover the third line instead. If we have $44 left, can you tell whether we’re gaining money or using it up?

That distinction matters when you rehearse. “We can cover six months” and “the ledger pays for itself” need different rows of evidence. Even the $2.55 tells you little about profit. We haven’t charged for our time or included taxes, refunds or the cost of building the product.

## The demonstration

### Bring both plans to the same table

Put a source and the date you adopted it beside each input. Here’s my sheet. Every dollar is **hypothetical**, including the opening balances. I’ve kept the two versions of the story in separate columns.

| Input | Noble Houses | Village | Where it came from |
| --- | --- | --- | --- |
| Available at the start | $1,100 | $36 | Guild notices or the three-month limit in 11.1 |
| New investment | $0 | $0 | Raise nothing in both versions |
| Month 1 only | $600 review and $300 room | $0 | Pilot budget in 11.1 |
| Month 3 only | $120 for booklets | $0 | 20 copies at $6 |
| Every month | $7 + $4 + $1 | $7 + $4 + $1 | Hosted estimate in 11.1 |
| Monthly price and fee | $5 and $0.15 | $5 and $0.15 | Monthly plan in 11.1 |
| Paying customers | Zero throughout | Zero throughout | Free tests and no sales assumed |
| Months to inspect | 12 | 12 | Our choice for the council |

Remember the $500,000 from [The Noble Houses](/learn/11-2-the-noble-houses/)? We read the agreement and turned it down. Leave that money off both lists. The $50 annual pass also belongs to a different plan.

Try month 1 yourself. It takes $912 from the pilot budget. Now find the last balance that can cover **one more** $12 month.

![](trace:cashFirst)

I get $188, $176, then $44. Month 5 ends with $20. By the end of month 6 we have $8. If we pay $7 for the app and put $1 in the envelope, which bill can’t we pay?

### Let the script try

Run this here first. On paper, work down the rows with a finger on `cash`. The script takes whole cents. A room costing $300 is `30_000`. Only `usd` turns cents into text for display.

```mamba run=checkpoint-11-4
pilot =
  opening: 110_000
  review: 60_000
  room: 30_000
  print: 12_000
  app: 700
  database: 400
  reserve: 100
  price: 500
  fee: 15
  payers: (month) -> 0
  months: 12
village = {pilot..., opening: 3600, review: 0, room: 0, print: 0}

whole = (n) -> Number.isSafeInteger(n) and 0 <= n <= 1_000_000
model = (p) ->
  unless Number.isInteger(p.months) and 1 <= p.months <= 36
    panic 'Choose 1 to 36 months'
  amounts = [p.opening, p.review, p.room, p.print, p.app, p.database, p.reserve, p.price, p.fee]
  forEvery amount in amounts
    panic 'Check the cents' unless whole amount

  cash = p.opening
  monthly = p.app + p.database + p.reserve
  rows = []
  forEvery month in [1..p.months]
    count = p.payers month
    panic 'Check the payer count' unless whole count
    gross = count * p.price
    collected = gross - count * p.fee
    cost = monthly
    cost += p.review + p.room if month is 1
    cost += p.print if month is 3
    net = collected - cost
    cash += net
    rows.push {month, count, gross, collected, cost, net, cash}

  gap = rows.find (r) -> r.cash < 0
  funded = if gap then gap.month - 1 otherwise rows.length
  low = rows.reduce (a, b) -> if b.cash < a.cash then b otherwise a
  last = rows[rows.length - 1]
  {rows, funded, low, last}

usd = (cents :: Int) :: String -> (cents / 100).toFixed 2
report = (label, plan) ->
  {rows, funded, low, last} = model plan
  present "#{label} · #{funded}/#{rows.length} months funded"
  present "Lowest close · #{usd low.cash} in month #{low.month}"
  present "Final month · #{last.count} paying · net #{usd last.net}"
  present "Closing balance · #{usd last.cash}"

a = model pilot
b = model village
panic 'Check pilot bills' unless a.rows[2].cash is 4400 and a.funded is 6
panic 'Check zero' unless b.rows[2].cash is 0 and b.funded is 3
report 'Pilot', pilot
report 'Village', village
present 'ok: checkpoint-11-4'
```

![](checkpoint:checkpoint-11-4)

`rows[2]` holds month 3. The list starts at position zero while the month numbers start at one. Read the check for the Village. Now try changing `r.cash < 0` to `r.cash <= 0`. Which check fails? Restore the original comparison.

Look at the two negative closing balances. Twelve monthly bills cost $144. Bran had $80 left for those bills after the pilot. The Village had $36. Can you get both shortfalls without running a loop?

### See every month

In the capstone root from [Warding the Kingdom](/learn/10-4-warding-the-kingdom/), look for `TESTING.md`, `check.mamba` and the root `package-lock.json`. Save the complete original block as `docs/runway.mamba`. Append this below its last line.

```mamba
ledger = (plan) ->
  present 'Month · payers · gross · collected · cost · net · balance'
  forEvery r in model(plan).rows
    values = [r.gross, r.collected, r.cost, r.net, r.cash]
    money = (usd value forEvery value in values)
    present [r.month, r.count, money...].join " · "
  return

ledger pilot
```

From that root, run the following command after each addition to the file.

```bash
npx mamba --strict docs/runway.mamba
```

Read month 7 all the way across. The monthly change is −$12. The balance is −$4. If you started with another $4, **which** of those two numbers would change? What if the app cost $4 less every month instead?

Try adding `report 'More at the start', {pilot..., opening: 110400}` and `report 'Cheaper app', {pilot..., app: 300}` on separate lines. The first $4 buys one more month. The cheaper app brings the monthly cost down to $8. How many months will the $80 cover now?

### Three tutors try the monthly plan

Move to the Village. Imagine the first three payments arrive in month 4, after the free test. The service could handle up to ten customers at these prices in our example. We’d still need ten minutes of support per customer each month.

With three paying, how much could you put aside by the end of month 6? Suppose one leaves **before** the month 7 payment. How long until you can’t cover a bill?

Append both alternatives. Each starts with a fresh copy of the Village inputs. Give the copy a different function for counting payments. The loop asks that function the same question every month.

```mamba
three = (month) -> if month < 4 then 0 otherwise 3
loseOne = (month) -> if month < 7 then three(month) otherwise 2
stay = {village..., payers: three}
leave = {village..., payers: loseOne}

report 'All stay', stay
report 'One leaves', leave
ledger leave
panic 'Which bill failed?' unless model(leave).funded is 9
panic 'Check cents' unless model(leave).last.cash is -615
```

![](checkpoint:cash-leave)

Three payments a month leave us $7.65 after months 4 through 6. Two payments bring in $9.70, so from month 7 we lose $2.30 each month. The balances go $5.35, $3.05, **$0.75**, then −$1.55. The plan lasts nine months. All three staying would cover at least the twelve we checked.

Three is the **break-even count** for an ordinary month at this price. Divide 1,200 cents by 485 cents and round up to a whole person. The result applies after the pilot bills are paid. In the Village case, month 3 ends at zero. All three payments have to arrive in time for month 4.

Try rounding $14.55 to $15 and $9.70 to $10 before you carry the balances forward. Which month would you promise the council then? I get $9 saved by month 6 and $1 left after month 10. A few cents per person have bought us a whole imaginary month.

Here’s why I wrote down the departure month too. Imagine losing 5% of the remaining customers every month. Start at three. Keep 95% and round to the nearest person. You’ll get three again, every month. Would you trust that prediction more than testing what happens if even one leaves?

## Where it breaks

![](diagram:session-11-4/fig2-diagnosis)

### The year ends with money in the drawer

Keep all three payers. Start them in month 5. If our first month were January, who would cover April?

```mamba
late = (month) -> if month < 5 then 0 otherwise 3
report 'Late start', {village..., payers: late}
```

Append that last block and run the file again. Read the **closing balance** before you read the first two lines of this report.

![](trace:cashScenarios)

There’s $8.40 left at year end. We needed $12 in month 4 when we had zero. Eight months of $2.55 gains repair the arithmetic. Who agreed to wait for payment?

Notice that `rows.find` remembers the first gap. Counting all the months with positive or zero balances gives credit for months we couldn’t have reached on the original plan. The lowest closing balance tells us how much more we’d have needed at the start to cover this schedule. In the late case that’s $12.

### We made it to December

Give the Village all five December subscriptions from [The Royal Court](/learn/11-3-the-royal-court/). Leave out the separate marketing experiment for now. Predict the **best** month for net cash and the **worst** month for the closing balance. Are they next to each other?

Append `december = (month) -> if month is 12 then 5 otherwise 0` and on the next line `report 'Five', {village..., payers: december}`. Run the file again.

November ends $96 short. December brings $25 gross, $24.25 after fees and $12.25 after the monthly allocation. We’d still be **$83.75 short**. How would the closing balance change if we also spent the $50 on marketing? Which line on the market slide would stay at an annual rate of $300?

Keep a market estimate, a projection and an observation on separate lines. Find the first place in your slides where someone could mistake one for another.

### We can show Tuesday marked Paid

Pause the rehearsal on the word “show.” Open the two pictures from last session. In our [local rehearsal](/learn/10-4-warding-the-kingdom/), Bran could sign in. After restarting with a fresh practice database, we couldn’t sign him back in. Neither picture shows a saved lesson. If you’re working from drawings marked **planned**, keep that label visible and say which test is still open.

Try saying this with the pictures still on screen. “I can get Bran to his own account. I can’t bring him back to Tuesday’s lesson yet. Here’s the first test I’d write.” What would have to survive a restart for you to change the second sentence?

## Your turn

### Bring a plan you can change

Keep the examples and checks intact. Add an appendix to `docs/financial-narrative.md` with **Assumptions**, **Runway check** and **Scenarios**. Keep the story itself to one page. Date the sheet. Mark what you observed locally, what you estimated from a dated source, what you invented and what you haven’t measured. Leave personal finances and account details out.

Choose the version that matches `docs/funding-route.md`. You can use our figures throughout. If you change them, first write the start date, each due date, the cost per payment and what you’re leaving out. The little model expects nonnegative whole numbers up to a million per input, including amounts in cents. Its review and room fall in month 1, printing in month 3. For a different schedule change those lines too. If you offer a free plan with no payments, use zero for both price and fee and leave the paying count at zero. Keep the paid examples as separate exercises.

**Noble Houses.** Append this block. The guild has just sent a quote for the room that’s 20% higher. Decide whether the pilot can still finish before you run it.

```mamba
mine = {pilot...}
quote = {mine..., room: 36_000}
ledger mine
report 'My plan', mine
report 'New quote', quote
report 'Three pay', {mine..., payers: three}
report 'One leaves', {mine..., payers: loseOne}
```

**Village.** Append this block instead. Only the $7 app line doubles. Predict how many months the same $36 will cover.

```mamba
mine = {village...}
quote = {mine..., app: 1400}
ledger mine
report 'My plan', mine
report 'New quote', quote
report 'Three pay', {mine..., payers: three}
report 'One leaves', {mine..., payers: loseOne}
```

Keep your own inputs in `mine`. For instance, `mine = {village..., opening: 4800}` would start with $48. Run `npx mamba --strict docs/runway.mamba`. Use the last four **reports**. Paste the four lines of “My plan” into **Runway check** with the date. Copy the three alternatives under **Scenarios** with the one difference that produced each. Compare “One leaves” with “Three pay.” Both use the original prices.

Find your numbers in this table if you used the originals. Each cell gives the months covered out of twelve and the final balance.

| Case | Noble Houses | Village |
| --- | --- | --- |
| My plan | 6 · −$64 | 3 · −$108 |
| New quote | 2 · −$124 | 1 · −$192 |
| Three pay from month 4 | 12 · $66.95 | 12 · $22.95 |
| One of those three leaves before month 7 | 12 · $37.85 | 9 · −$6.15 |

What would you change? Give the council a decision and the row that convinced you. Here are two of mine.

> **Noble Houses.** I’d keep the $300 room limit. At $360 we’d still have $116 after month 2 and owe $132 in month 3. I’d need a cheaper room or another $16 before I could promise the printer anything.

> **Village.** I’d plan for three months with nobody paying and check the app price before we start. At $14 for the app, we’d have $17 after the first month and need $19 for the next.

### Change the slide where the promise lives

For each changed claim, keep the old sentence and write its replacement beside a source. Look for the same claim in the elevator pitch and the opening page of your narrative.

**Noble Houses.** Open `docs/pitch-deck.md` and your twelve slides. On slide 10 I’d keep the original $80 and add the missing cost.

> Pilot alone leaves $80. Including three months of hosting and saving leaves $44. With no sales, month 7 is $4 short.

Give slide 11 a decision and a deadline. I’d ask the other founder to approve **$1,056** of our $1,100 for the first three months after the build. That’s $1,020 for the pilot plus $36 for the service, with **$0** to raise. Can at least fifteen of the same twenty tutors save a lesson and check an earlier one without reminders in each of four weeks by the end of month 3? Keep the free trial separate from the three hypothetical paying customers. Read the ownership page. Which version applies if we turn down the investment?

**Village.** Open `docs/stakeholder-brief.md`, the four slides and `docs/operating-budget.md`. Check that the app, database and renewal lines agree with your script, down to the cent. Date them together. Keep the $0 additional local cost beside the separate hosted estimate. Write the runway in slide 4’s notes. What happens to your date if the app quote doubles?

I’d keep this on the slide itself. “Two testers by the end of month 1 after the build. After a reload, can both find Tuesday and explain without a hint that we still need to check the payment?” There’s no price or request for money on this slide. Nobody has been invited.

For both roads, mark your notes and narrative **Reconciled** with a date once they agree. Review the visual deck too. Try one sentence per slide, one readable type family and enough contrast to see the numbers from across the room. Put units, period and “hypothetical” on any projection. Can someone looking at the pictures tell which parts you’ve actually built?

### Take the chair at the far end

Set up a private recording of the slides and your voice. Capture just the presentation window. Hide notifications. Use only the cropped, fictional examples from last session. Try ten seconds and play it back. Keep the files outside Git and off sharing services. If recording isn’t available, time two spoken passes and keep a written account with timestamps. On paper, use a page for each slide and mark when you turn it.

Use a timer. Try this pace for take one.

| Noble Houses · five minutes | Village · three minutes |
| --- | --- |
| 0:00–0:45 · Title, problem, solution | 0:00–0:30 · The tutor’s problem |
| 0:45–1:30 · Show the product evidence | 0:30–1:00 · The fictional example and open question |
| 1:30–2:40 · Market, price, traction | 1:00–2:00 · Walk the pictures and name the limits |
| 2:40–3:30 · Team and alternatives | 2:00–2:40 · Who could try it and how you’d judge it |
| 3:30–5:00 · Projections, decision and close | 2:40–3:00 · Repeat the date and pause for questions |

Take one should go all the way to the end. Leave mistakes in. Watch it back as the person whose decision you want. Could they answer the seven questions below from what you said and showed?

Put this table in **Rehearsal log** in your road’s notes, below last session’s two short takes. Score 0 for missing or wrong, 1 for something a listener would have to guess about and 2 for a clear answer you can point to. Give the moment that earned each mark.

```markdown
### Take 1
Date, private take label, recording or timed notes, length

| Could I tell… | 0–2 | Time and evidence |
| --- | --- | --- |
| who needs the product by 0:30? | | |
| what happened on Tuesday and which parts were invented? | | |
| what the product can do today and where it stops? | | |
| what the numbers count and where they came from? | | |
| who needs to decide what, by when? | | |
| what mattered on each slide without hearing it read aloud? | | |
| that you covered every slide within the time? | | |

GLOW · One moment to keep and why
GROW 1 · A change I can check
GROW 2 · A change I can check
GROW 3 · A change I can check
```

Here’s part of my imaginary Village review. At 1:08 I said “Your work is saved.” The picture showed **Signed in as Bran**. I gave the product row a zero. At 2:37 I asked people to “give it a try.” Nobody could have told me when or what to try. I finished at 3:18.

I’d keep the pause after the tutor nearly sent a reminder for a paid lesson. My three fixes would be to name the failed restart right on the sign-in picture, put the two-person return test on slide 4 and cut the half-minute history of the guild. What would you listen for at 1:08 on the second pass?

### Interrupt yourself

Write five questions under **Expected questions**. Give a short answer and a place in your files where you could check it. Include one thing you don’t know and say what would settle it. Here’s my first draft. Say each answer with the slides closed.

| Question | Answer | Where I’d look in `docs/` |
| --- | --- | --- |
| Did Finch pay you $30? | In the story Finch paid the tutor for a lesson. The ledger earned nothing. | `fundraising-research.md` and `financial-narrative.md` |
| Is Tuesday still there after a restart? | I haven’t saved a lesson. Even the practice account was gone on the second start. | `security-audit.md`, restart test |
| How many people came back on their own? | Unmeasured. I’d check the same people on their next visits after the lesson list works. | `product-spec.md` and the test on my last decision slide |
| Do two payments cover a month? | Two leave a $2.30 gap. Three leave $2.55 after the $12 allocation. | `runway.mamba`, the rows on either side of month 7 in `ledger leave` |
| Which quote would change the plan? | A $360 room would leave the pilot $16 short in month 3. | `financial-narrative.md`, Noble Houses quote |

On the Village road I’d replace the last row with “What happens if hosting changes?” and use the $19 total from the new quote alongside the original budget. On either road, try a sixth question from [the ownership exercise](/learn/11-2-the-noble-houses/). Would issuing shares to a collaborator bring in any of the cash you counted?

Make your three changes. Run the model again if an input changed. Do take two and add a second scored table below the first. Put the timestamp of each fix beside the original GROW. If the last slide still comes after the timer, cut a sentence and try again. Keep the first and the final scores.

## The quest

![](diagram:session-11-4/fig3-evidence)

Export your revised slides locally as `docs/pitch-deck.pdf` or `docs/stakeholder-brief.pdf`. Open the PDF by itself. Count the pages and check every figure you changed. Leave private presenter notes in your Markdown file. Look at the PDF properties, links and pictures too. Remove personal names, account details and private locations before including it in the project. Keep your editable slides and recordings private.

### Score the packet out of 100

Pick your column. Give full points for evidence you can find, half for incomplete evidence and zero for missing or contradicted claims. Mark the first thing you’d repair in each unfinished row.

| Points | Noble Houses | Village |
| --- | --- | --- |
| 15 | Specific problem, evidence and solution in slides 1–3 | Specific problem, evidence and one open question in slides 1–2 |
| 15 | Slide 4 shows the local result and where the proposed feature would go | Slide 3 shows the local result with two limits named and timed in the log |
| 10 | Slides 5–7 distinguish market, pricing and traction | Reachable group, price assumption and evidence index in the brief |
| 10 | Slides 8–9 describe who could deliver and three alternatives | Slide 4 asks for a count by a date and a measurable action with no dollar amount |
| 15 | Slides 10–12 give a checked projection, decision, use of money and close | Budget matches the script and the runway in slide 4’s notes |
| 15 | One-page story, dated inputs, runnable model, four-line report, three alternatives and a decision | Same checks with $0 raised, including the month someone leaves |
| 10 | Two scored rehearsals, three fixes and twelve slides in at most 5:00 | Two scored rehearsals, three fixes and four slides in at most 3:00 |
| 10 | Five answers with sources, including an open question and a test | Five answers with sources, including an open question and a test |

Now close the slides. If you’ve only got thirty seconds, tell Sera when the first bill would go unpaid, what would change the answer and what the tutor could actually do today.

### Keep the work together

Run `git status --short` from the capstone root. Check that the staging area is clear. Use **only your road’s pair**.

**Noble Houses**

```bash
git add docs/runway.mamba docs/financial-narrative.md
git add docs/pitch-deck.md docs/pitch-deck.pdf
```

**Village**

```bash
git add docs/runway.mamba docs/financial-narrative.md
git add docs/stakeholder-brief.md docs/stakeholder-brief.pdf docs/operating-budget.md
```

Check `git diff --cached --name-only` and `git diff --cached`. Make sure the right PDF is there and no recordings, private links or unrelated files came along. When the review passes, run `git commit -m "Check the fictional cash plan and rehearse the council decision"` locally. On paper, keep your dated slides, calculations and both rehearsal logs together.

## Side quests

- In [forEvery](/docs/basics/forevery/), find the loop with `when`. How would you print just the months where the balance fell below zero? Would that list tell you how long the original plan lasted if payments started late?
- In [Ranges](/docs/basics/ranges/), try `[1..3]` and `[1...3]`. In which version would Bran get away without paying for the booklets? What would `[1..0]` do if we forgot to check the length of the plan?

### Rehearse one line without opening the spreadsheet

Use a separate fullstack starter for [Can the model answer both questions?](https://kofu.codecomeup.com/docs/models/#monthly-change). This is a one-month calculation. The capstone stays stopped.

![](checkpoint:all-three)

Press **One leaves**. Estimate the distance between the old and new amounts before you check it.

![](checkpoint:two-left)

Press the same button again. If you expected to lose another payment, read the argument passed to `choose`. How would you label the button so nobody has to look at the code?

## Before next session

Bring your checked deck or brief, the narrative and `docs/runway.mamba` to [Sprint 1: Foundation](/learn/12-1-sprint-1-foundation/). Open `docs/product-spec.md`, `docs/user-stories.md`, `docs/sprint-plan.md` and `docs/system-design.md` beside the audit. Check the [Field Work](/learn/8-4-field-work/) update to v1.1 of the spec. If you still owe that review, date it and record what you could actually show.

Find the first promise in the rehearsal that the app couldn’t keep. Write the smallest test you’d accept as evidence that it now works. Leave the app stopped.

Bran has corrected the eighty dollars. Sera’s still looking at the picture of him signed in.

“Where’s Tuesday?”
