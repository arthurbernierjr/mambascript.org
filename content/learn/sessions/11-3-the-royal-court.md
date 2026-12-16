---
title: The Royal Court
subtitle: Venture Capital, Pitch Decks, and the Raise
hook: "Bran sells the company for sixty million dollars. The treasurer wanted sixty million. Why is she still forty-eight million short?"
read: 60
artifact: "A local draft deck, twelve slides with docs/pitch-deck.md or four with docs/stakeholder-brief.md, and one page in docs/financial-narrative.md explaining what it would cost to test the promise"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/variables-and-assignment/
  - /docs/basics/functions-and-defaults/
say:
  - "Who gets the other forty-eight million?"
  - "They all paid in December. How much did we collect in November?"
  - "Show me where the tutor can mark Tuesday Paid."
---

## The hook

The treasurer puts five empty purses on the table. “Sixty million dollars in each.”

Bran volunteers to fill the first one. He sells the company for sixty million. On paper, of course. We’ve barely finished the sign-in form.

The treasurer counts what he’s put in the purse. Twelve million.

“Where’s the rest?”

Open your file from [The Noble Houses](/learn/11-2-the-noble-houses/). On the Noble Houses road that’s `docs/cap-table.md`. On the Village road it’s `docs/ownership.md`. Find a row where one person has less than the whole company. Under what conditions would they get that fraction of a sale?

We’re going to take two turns at the table. First you’re the treasurer deciding whether to hear Bran’s pitch. Then you’re Bran. You have a minute to ask for something that would help a tutor next Tuesday.

Bring `docs/funding-route.md` and `docs/fundraising-research.md` from [Rallying the Villagers](/learn/11-1-rallying-the-villagers/). On the Village road bring `docs/operating-budget.md` too. Leave the app stopped for now.

Use fictional people and US dollars throughout. Keep your slides local. There’s no investment offer, recruitment, public link or message to send. Real financing decisions need advice from qualified people who know your circumstances.

## The idea

### How much goes in each purse?

Our treasurer manages a **venture capital fund**. Its backers pooled money to invest in businesses they think can grow quickly. The businesses it owns stakes in make up its **portfolio**. A manager might advise a founder, take a board seat or invest again. See the SEC’s [Early-Stage Investors](https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/early-stage-investors).

For today’s game the fund invests $5 million in each of twenty companies. That’s $100 million out. Its manager wants three times that amount back in total, including the original investment.

Give fifteen companies a return of zero. Take the other five and split the job evenly. How much must **the fund receive** from each one?

`$100 million × 3 ÷ 5 = $60 million`. There are your five purses.

I chose the multiple, the fifteen losses and the equal split. You could fill one purse twice and leave another empty. We’re using **gross** proceeds. Managers can charge a fee for running the fund and receive a share of profits called **carried interest**. Those would change what the backers keep. We’ve left both out along with the time it takes to get paid. See the [SEC glossary](https://www.sec.gov/resources-small-businesses/glossary) under Management Fees and Performance Fees.

### Whose sixty million?

Give the fund 20% of Bran’s company **when it sells**. This sale is our **exit**, the moment the fund sells its stake for cash. We’re counting dollars available for shareholders after debts and costs. All shares split the money in proportion to ownership. Set aside Greyhaven’s right to get paid first from last session. That clause would change the calculation.

![](diagram:session-11-3/fig1-model)

Bran tried a $60 million sale. One fifth goes in the purse. The other owners split $48 million. Work backwards from what the treasurer wanted.

`$60 million ÷ 0.20 = $300 million` available to shareholders.

Now the company issues more shares. The fund keeps every share it bought, but owns only 10% by the sale. Cover the last number in the next example. Which way should it move?

![](trace:fundStake)

Run this here or save it as `court.mamba` in `mambascript-practice` and run `npx mamba --strict court.mamba` there. Work in millions. Pass whole percentages, so `10` means a tenth. A call with one argument gives the fund its original 20%.

```mamba run=checkpoint-11-3
target = 100 * 3
sale = (winners, stake = 20) ->
  unless Number.isInteger(winners) and 1 <= winners <= 20
    panic 'Choose 1 to 20 winners'
  unless Number.isInteger(stake) and 1 <= stake <= 100
    panic 'Use a whole percentage from 1 to 100'
  proceeds = target / winners
  proceeds * 100 / stake

panic 'Check the stake' unless sale(5) is 300
panic 'Check the split' unless sale(5, 10) is 600
panic 'Check both' unless sale(2, 10) is 1500
forEvery [count, percent] in [[5, 20], [5, 10], [2, 10]]
  value = sale count, percent
  present "#{count} winners · #{percent}% · sale of #{value} million each"
present 'ok: checkpoint-11-3'
```

![](checkpoint:checkpoint-11-3)

Take the last line about a sale. Put ten percent of $1,500 million into each of **two** purses. Have you filled the treasury? Did the target change?

Try adding `present sale(5, 100)` above the final confirmation. This time Bran’s $60 million works. Now try `present sale(0)`. Read the message and undo that call. If nobody returns anything, no sale in the winning group can make the arithmetic work.

### Should we take this meeting?

Turn the page over and write **What would have to be true?**

The treasurer wants to hear about a possible $300 million sale at her original stake. Bran needs $900 before the first workshop. One of those numbers describes an outcome for shareholders. The other buys an accessibility review and the use of a room.

Ask what the money would let you try sooner, which buyers could support a business at that scale and which decisions you’d share. Reread the board clause you marked up last time. If you can’t make the case, say so. The Noble Houses road still gets a twelve-slide deck. Sera can use it to decide whether to spend the money they already have.

## The demonstration

### The treasurer spots two hundred tutors

Bran has drawn ten little guild halls, each with twenty working tutors. There’s that two hundred again. Check `docs/system-design.md`. How many of those guilds can you find in the section about server load?

I made up all ten. The matching total is a trap. We need a count of **distinct buyers** who could use the proposed product. A lesson, a visit and a person all make different rows.

Let’s try a [bottom-up estimate](https://www.ycombinator.com/blog/practical-design-pitching/). Take tutors who bill clients directly and would each use one private account. Assume our finished ledger could serve every one of them. Give each person just one home guild. If the guild bought a single plan for its members, which count would we start with?

| Input | Value | Where I got it |
| --- | --- | --- |
| Eligible tutors | 10 guilds × 20 each | Invented guild map for this exercise |
| Monthly subscription | $5 per tutor | 11.1 Village budget example, also a guess |
| First year channel | One workshop group of 20 | Capacity in the 11.1 pilot budget |
| Subscribed in month 12 | 5 of those 20 | My guess, after the free pilot and a later offer |

Date these assumptions when you adopt them. If you have a public figure, record its source, date, region and what it actually counts. A count of teaching jobs could include two jobs held by the same tutor. How would you narrow it?

At the proposed monthly price a year costs $60. We’ve put away the alternative $50 annual pass.

- **Serviceable available market (SAM).** All 200 eligible accounts at $60 a year would give us $12,000 a year.
- **Serviceable obtainable market (SOM).** Through the one group we can imagine reaching, suppose a quarter are paying at the end of month 12. Five accounts at $60 give us an annual rate of $300 at that point.

![](trace:marketSize)

On the Village road, imagine one guild with twenty tutors who would see a notice. Use that as a separate way to reach twenty people without booking a room. What would have to happen between seeing a notice and paying for a second month?

Try the quieter case with only two subscribers. Then make the service free. How many accounts disappear when you change the price alone?

Save this second program as `market.mamba` in the same practice folder and run `npx mamba --strict market.mamba`. Use whole dollars per month. For a paid plan count active subscriptions. For a free plan count active accounts and keep the dollar amount at zero.

```mamba
market = (eligible, reached, active, monthly = 5) ->
  forEvery n in [eligible, reached, active, monthly]
    unless Number.isSafeInteger(n) and n >= 0
      panic 'Use whole counts and whole dollars'
  panic 'Check the groups' unless active <= reached <= eligible
  annual = monthly * 12
  sam = eligible * annual
  som = active * annual
  panic 'Choose smaller inputs' unless Number.isSafeInteger(sam)
  {active, sam, som}

base = market 10 * 20, 20, 5
quiet = market 10 * 20, 20, 2
free = market 10 * 20, 20, 5, 0
panic 'Check the year' unless base.sam is 12000 and base.som is 300
panic 'Check the group' unless quiet.som is 120
panic 'Check the price' unless free.active is 5 and free.som is 0
forEvery row in [base, quiet, free]
  present "#{row.active} active · SAM $#{row.sam} · SOM $#{row.som}"
```

![](checkpoint:court-market)

Add `present market(200, 20, 21)`. Find the claim that got you stopped. If the extra tutor came from a second guild, what would you have to change in your source table? Undo that call. Try `present market(180, 20, 5)` after discovering twenty duplicate entries outside the first guild. Check which estimate fell by $1,200.

### When did we get the $300?

It’s December. Five people each pay for their **first** month. No one else has ever paid.

Write down the cash collected before fees this year. Now write down the annual recurring revenue. I’ll wait.

The December receipts total **$25**. November contributed zero. At the end of December **monthly recurring revenue (MRR)** is $25. Multiply that by twelve for **annual recurring revenue (ARR)** of $300 at that pace. You can show both numbers without claiming you collected $300 or that anyone will renew.

Try a three-year slide with five, eight and ten subscribers at the ends of those years. At the same price I get annual rates of $300, $480 and $600. Can you work out the cash received over the three years? You’d need the months when people joined and left. Label that slide a thought experiment.

Our five hypothetical subscriptions are a test of the size of the opportunity. Leave them out of the cash you’re counting on. The actual local rehearsal has no paying tutors.

### How much of one payment can we spend?

Take the invented processing cost of fifteen cents from 11.1. Five monthly payments leave `5 × $4.85 = $24.25`. Assume support takes ten minutes per person and no other cash cost changes for these five. The hypothetical $12 monthly budget leaves $12.25 and you owe fifty minutes of work.

Try the same subtraction for two and three payments. Two leave a $2.30 gap. Three leave $2.55 after the bill. We’ve covered one bill. We haven’t paid for the workshop or anyone’s time.

Here’s how I’d answer the treasurer’s next three questions. See [Stripe’s guide to recurring revenue](https://stripe.com/resources/more/what-is-arr-and-how-do-you-calculate-it) for the terms behind them.

| Question | Separate practice case |
| --- | --- |
| What does a paying account bring in each month? | Average revenue per paying account is $25 ÷ 5 = $5. |
| What did it cost to win each new customer? | Suppose we spent $50 in total on sales and marketing for those five new subscribers in December. Customer acquisition cost (CAC) is $50 ÷ 5 = $10. |
| How much would one account bring in over its life? | Guess six paid months. Revenue lifetime value (LTV) would be $30. After just the fees we’d have $29.10, or 2.91 times that $10 cost, before support and fixed bills. |

Try one paid month. Would $4.85 cover $10? If the first payment counts as month one, how many times would someone need to renew to pay for six months?

Five. We’ve observed no renewals. With zero customers acquired, leave CAC undefined. If no one has had the chance to renew, mark retention unmeasured. A practice calculation can sit below those answers with its assumptions.

## Where it breaks

![](diagram:session-11-3/fig2-diagnosis)

### The first slide promises to stop duplicate reminders

Find the near miss in the fictional map in `docs/research.md`. What did we actually see a tutor do? Now find the proposed fix in `docs/product-spec.md`. What would you ask someone to do to test it?

Try this line instead. “In our invented case, a tutor nearly asks twice about Tuesday. Could a mark saying **Needs checking** help them pick up where they left off?”

I can put that question in front of Sera. I can’t show her a tutor using the feature yet.

### Five paying tutors out of twenty means a quarter converted

Only if the twenty were eligible for the offer, we followed the same people over a defined period and we know who took it. Imagine ten signed up and five left. We’d have the same five today with a very different story about **churn**, the loss of customers. For a monthly churn check, count departures from the paying group you had at the start of the month and divide by the size of that starting group. Leave the rate undefined if you started with nobody.

Write separate lines for people who registered, people who did the key task in a given week, paying accounts, money collected, scheduled pilots and letters expressing interest. One tutor could appear on most of those lines. Put a date and a definition beside each. An account you created to test a form belongs in the test report.

### Five subscriptions buy us another year

Which month did the room need paying for? Which month did the first subscription arrive?

Go back to December’s $25. If the guild charged $300 to book the room in January, those five subscriptions couldn’t have paid that bill on time. A claim about **runway**, how long we can meet the bills, needs a calendar. We’ll build it next session.

## Your turn

Create `docs/pitch-deck.md` for the Noble Houses or `docs/stakeholder-brief.md` for the Village. Call this your **notes**. Make a local presentation in a tool that can export PDF. Keep the editable file outside the repo. Put its title, date, audience and **Draft** in the notes. On paper use a card per slide. You can work through the whole argument that way.

### Get the two pictures first

Read the release decisions in `docs/security-audit.md` from [Warding the Kingdom](/learn/10-4-warding-the-kingdom/). Use the same local practice project with the installed dependencies. If it passed the local check, run these commands from the capstone.

```bash
npm run build
npm start
```

1. Open the address it prints in a private window. Capture just the empty **Tutor ledger** form before entering anything.
2. Register Bran with `bran@example.com` and a fresh practice password. Wait for **Registered. Log in.** Enter the password again and log in during this same run.
3. Capture just the panel that says **Signed in as Bran**. Close the window. Press Enter in the terminal to stop the practice server.

![](checkpoint:signed)

Look at the saved images. Keep addresses, autofill suggestions, passwords, tokens, notifications and browser controls out. Add a short caption to each. Mine say “A visitor can register here” and “Bran can read his account.” Put the revision and date in the notes.

If your check is still open, draw both panels and label them **planned**. Record the failing step. Leave the product evidence open until you can replace the drawings with your own results. Don’t borrow a picture from the separate summary lab.

### Decide what to ask for

Both roads put **Venture fit** and **Market arithmetic** in the notes. Write your decision in a paragraph. Then give each market input a source, date, unit and status. Show the two products, a channel with a count of distinct people and a second case changing just one assumption. Keep an unknown visible. What evidence could replace it?

Here’s Sera’s decision.

> I’d pass on this fund. Even the entire ten-guild example gives us $12,000 a year at our guessed price. I can’t explain who would buy this business for $300 million. I’d try the workshop with money from the guild notices and keep our votes. If the same fifteen tutors came back all four weeks, I’d test whether a second guild would pay for the ledger.

I haven’t used a formula to turn annual sales into a company price. A different fund with a different stake could ask a different question. Which answer would make **you** change your decision?

### Noble Houses · A meeting with Sera

Make twelve slides. Write one claim in your notes for each slide with the evidence you’d turn to if interrupted. Put only the part you want someone to remember on the screen. Here’s my first pass. The money and dates are proposals. Count months from when the lesson flow is ready to test.

| Slide | What I’d show |
| --- | --- |
| 1 · Title | Tutor ledger. A proposed payment checklist for independent tutors. |
| 2 · Problem | Fictional Tuesday, based on A2. A tutor nearly sends a payment reminder after the student has already paid. |
| 3 · Solution | Plan to mark the lesson **Needs checking** until the tutor checks payment. |
| 4 · Product | The two local pictures. Account access works. Lessons and Paid are still ahead. |
| 5 · Market | Ten invented guilds. $12,000 annual capacity. Five possible buyers in one group give a $300 annual rate in month 12. |
| 6 · Business model | Free pilot. Later test $5 monthly, $4.85 after the assumed fee. CAC and lifetime value unmeasured. |
| 7 · Traction | No public signups, no paying accounts, $0 collected, $0 MRR. Repeat use and growth unmeasured. Pilot proposed. |
| 8 · Team | Bran built the account flow. Show the restart check he wrote up. Who’ll run the second workshop? |
| 9 · Competition | A paper card, a status column in a spreadsheet, a search through messages. Which helps someone resume an interrupted check? |
| 10 · Projections | Pilot alone. $1,100 available, $900 due in month one, $120 in month three. $80 left before hosting. No subscription receipts assumed. |
| 11 · The ask | Approve $1,020 from our own funds. Raise $0. By the end of month three, can fifteen of twenty return all four weeks? |
| 12 · Contact | Bran, ledger builder. Next conversation at the fictional guild desk. What would make you cancel the workshop? |

Try slide 9 on paper. Hide the card under a book, leave a cell blank in the sheet and find a message that only says “Sent.” Which one tells you the tutor checked the bank? The spreadsheet could take the same status labels tomorrow. We haven’t shown any lasting advantage over it.

For slide 11 put the full rule in the notes. At least fifteen of the **same** twenty must save a lesson and check an earlier one each week without reminders. Give the group earlier examples to check in week one. If your plan includes a raise, show how the amount covers dated uses, any reserve and the milestone. Show who would hold what afterwards using your ownership exercise. Keep all financing hypothetical.

### Village · A meeting with the tutor

Make four slides instead. Keep the market arithmetic in the notes. You’re asking a tutor to spend time on a test.

| Slide | What I’d show |
| --- | --- |
| 1 · Problem | Tuesday’s lesson is logged. The payment column is blank. Is it safe to ask again? |
| 2 · Evidence | Fictional near miss from the practice map. Would someone reading **Needs checking** know what to do next? |
| 3 · What works | My two local pictures. Sign-in works during one run. Restart loses the account. I can’t save Tuesday yet. |
| 4 · What I need | Two testers by the end of month one after the lesson flow is ready. Can both find Tuesday after reload and explain without a hint that payment is uncertain? |

Use invented lesson records in the plan. Give the test a stopping rule. I’d revise the label if either person needed a hint. This is the small test in [Field Work](/learn/8-4-field-work/). It doesn’t require two workshops. Keep dollar amounts off slide 4 and put the budget in its notes.

### Give the reader somewhere to check

On the Noble Houses road add a **Pipeline**. A funding round might start with an introduction and a meeting. Several investors could form a **syndicate** and one could lead negotiations. Someone doing **due diligence** checks the claims behind the slides. A term sheet could still end in no deal. Put nothing in cash just because you had a meeting.

Try sorting three fictional profiles. Early round labels such as seed and Series A help describe the conversation. Read what each person wants to see before deciding who belongs on the list.

| Prospect | Fit and introduction | Stage | Next action and date |
| --- | --- | --- | --- |
| Chalk House | Seed fund for teaching tools, via a guild founder | Too early, wants repeat use | Revisit the four-week test at the end of month 3 |
| Reed Circle | Teacher angels, via their fictional open session | Wants a working pilot | Check the lesson demo before month 1 |
| Crown Fund | Treasurer from today’s court, via the herald | Decline on scale | File the stake calculation today |

On the Village road call the table **Who gets this brief**. Try the tutor who would test the wording, the guild organiser who could explain the workshop and the maintainer who could investigate the restart failure. For each name their reason, a possible route to them, a next action and a date. Keep both exercises entirely on paper or in your notes.

Write three rows of your own for your road. Mark a poor fit and explain why. Then add a **Data-room index** for the Noble Houses or an **Evidence index** for the Village. A data room would be a controlled place to review supporting material. For this exercise you’re just making a list.

- What did the tutor need? Point to `docs/research.md` and `docs/product-spec.md`.
- What works? Cite a dated result in `docs/security-audit.md`.
- Who owns it? Point to your road’s file from 11.2. Mark proposed terms as proposals. We have no signed agreements.
- Where is the money coming from? Point to the research or operating budget and the narrative below.

Use links relative to the notes file. For instance, `[Release decisions](security-audit.md)`. Follow each one. Keep private records, identities and agreements out.

## The quest

![](diagram:session-11-3/fig3-evidence)

### Give the treasurer one page

Create `docs/financial-narrative.md` on either road. Date it. Write a page someone can read without the slides. Give each figure a home in your notes or budget and label each observation, plan and guess. Here’s my Noble Houses draft.

> **Tutor ledger · Fictional pilot**
>
> **Today.** In the local rehearsal I could sign in as Bran. The account didn’t survive a restart. No tutor has bought a subscription. MRR is $0. Return visits, conversion and churn are unmeasured.
>
> **One tutor.** After a free pilot I’d test $5 a month. Fifteen cents for processing leaves $4.85, with ten minutes of unpaid support. CAC is undefined. Six paid months would mean $30 lifetime revenue per customer. We haven’t seen a renewal.
>
> **Next three months after the build.** I’d raise $0 and use the $1,100 from the notices. In month one we’d spend $600 on review and $300 on the room. In month three twenty booklets cost $120. We’d have $80 left before hosting. We also need ten hours to get everyone started.
>
> **Decision.** We’ll count the same tutors returning each week. If fewer than fifteen out of twenty manage all four weeks unaided, we’ll study where they stopped before trying another guild.
>
> **Open bill.** Three payments would cover a hypothetical $12 monthly service budget. Two leave a $2.30 gap. We’re counting on no receipts. How long will the money last if the service starts costing us in month one?

On the Village road keep the first two paragraphs if they apply. I’d replace the remaining three with these.

> **Next three months after the build.** I’d raise $0, skip the workshops and set aside $36. Local practice adds no hosting bill. For a possible hosted version I’ve allowed $7 a month for the app, $4 for the database and $1 saved toward the domain renewal. Count the saving only once.
>
> **Decision.** I want two testers by the end of the first month. I’ll check whether both can find the lesson and explain its status unaided before adding a reminder.
>
> **Open bill.** With no receipts the $36 would cover three $12 months. Three continuing subscriptions could cover the monthly bill. What if one of the three leaves?

If your price stays at zero, how many accounts cover a positive bill? Put the person covering the gap and their limit in the last paragraph. Try print preview. If the page spills over, keep the calculation in your notes and the decision on the page.

### You have a minute

Say what you’re building, who’s waiting, why it matters, what changed and what you need next. Try this with the slides closed.

> I’m building a checklist for independent tutors. In our fictional exercise a tutor nearly asked twice for Tuesday’s payment. I want to find out whether a label could help the tutor remember to check first. I can show sign-in today, and I still owe you the lesson screen. Once that works, could two of you try finding Tuesday by the end of the first month and tell me what the label means?

That’s the Village ending. On the Noble Houses road try this ending. “Sera, will you set aside $1,020 of our own money so we can find out by the end of month three whether fifteen of the same twenty tutors use the ledger each week for four weeks?”

Record two private takes of up to sixty seconds each, or time two readings and take notes if recording is unavailable. After the first, write down the sentence you had trouble defending. Change it and try again. Put both times, the original sentence, its replacement and the reason under **Rehearsal log** in your notes. Leave the recordings outside the repo.

### Check the handoff

Can you point to the source of every claim on the problem and product slides? Can you explain the difference between a $300 yearly rate and $25 of receipts? Does your last request fit your first bill?

Check that you have a full draft of twelve slides or four. Compare slide 10 and slide 11 with your narrative on the Noble Houses road. Compare slide 4’s notes with `docs/operating-budget.md` on the Village road. Mark anything still waiting for the monthly model.

Run `git status --short` from the capstone. Start with a clear staging area. On the Noble Houses road run `git add docs/pitch-deck.md docs/financial-narrative.md`. On the Village road run `git add docs/stakeholder-brief.md docs/financial-narrative.md`.

```bash
git diff --cached --name-only
git diff --cached
```

When those two files contain only the intended exercise, run `git commit -m "Draft the ledger presentation and financial narrative"`. On paper date both pages and keep them with your cards.

## Side quests

Open [Variables and assignment](/docs/basics/variables-and-assignment/). When you change the estimate from five people to two, why do you still see fifteen unfilled seats? Repair the line before you use the answer in a slide.

Then try [Functions and defaults](/docs/basics/functions-and-defaults/). The guild asks for a free pilot. Which argument can you change to show five participants and zero revenue at the same time?

### What does the parent control?

In a spare Kofu starter, try [Who owns the percentage?](https://kofu.codecomeup.com/docs/components/#sale-price). Leave the target at $60 million. Before pressing **Keep 10%**, decide which number on the screen must change.

![](checkpoint:stake-high)

![](checkpoint:stake-low)

Imagine you had saved both the sale price and the stake as independent state. Which two values could disagree after one click?

## Before next session

Bring your editable slides, notes, ownership record, funding decision, budget and one-page narrative to [War Council](/learn/11-4-war-council/). Keep your local demo ready to restart. If the local check passed, run `npm start` and try ten seconds of screen and voice recording using the blank form. Otherwise try it with the first slide. Check that you can read the heading and hear the words. If you started the app, close the window and stop the server.

Sera has circled the $80. “Bran, which purse pays for the first month of hosting?”
