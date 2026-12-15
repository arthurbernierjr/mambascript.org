---
title: Rallying the Villagers
subtitle: Crowdfunding, Community Rounds, and Pre-Sales
hook: "Bran has found 200 tutors willing to pay $50 each. Sera asks him to show her where he found them. He opens the system design."
read: 60
artifact: "A milestone budget and five funding routes in docs/fundraising-research.md, a choice in docs/funding-route.md and either a pre-sale analysis or a Village operating budget"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/rest-and-spread/
  - /docs/hard-parts/numbers-and-precision/
say:
  - "We found the two hundred. Where did we find the word willing?"
  - "Which pass pays for the first dollar of the pilot?"
  - "We finish with money left over. Can we afford to start?"
---

## The hook

Bran unrolls the plans for the tutor’s ledger on the tavern table. He’s put a little gold star beside a line you wrote in [Grand Architecture](/learn/9-5-grand-architecture/).

> 200 active tutors visit twice each.

“Fifty dollars for a year of the ledger,” he says. “That’s ten thousand dollars. We could pay for the pilot ten times over.”

Sera turns the page. “Where did we get the two hundred?”

Find that line in the design. Read the sentence just above it. **How many tutors have agreed to buy anything?**

You chose a number so you could estimate how many requests might reach a server. If you used a different number, check yours too. How much money would you have if you doubled the load?

Leave the capstone where you left it in [Warding the Kingdom](/learn/10-4-warding-the-kingdom/). Open `docs/product-spec.md` and `docs/security-audit.md` beside the design. Find one thing the spec says a tutor should be able to do that you haven’t shown yet. That’s where I want to spend the first dollar.

We’ll give Bran every one of those sales on paper. See if he can afford even **one** pilot.

## The idea

### Whose money is in Tuesday’s row?

Finch paid the tutor $30. The tutor checked the bank and wants to mark Tuesday **Paid**. How much did the people who built the ledger earn?

Zero. That payment was for a lesson.

What about Bran’s purchase in [Sealed Gates](/learn/10-2-sealed-gates/)? The summary service let him through. That one used a practice checkout in a separate lab. Still zero. Leave that lab, its [model calls](/learn/10-3-binding-the-great-spirits/) and its bills out of this project.

The $50 would be a third transaction. A tutor would pay **for the ledger**. We haven’t built a way to pay for it. Today all three transactions are fiction. Keep this a private rehearsal. Leave the servers stopped. No campaign, collection of names, payment, investment offer or outreach belongs in this exercise.

### What would you like to know in ninety days?

Sera wants to know whether a tutor who marked Tuesday Paid will come back next Tuesday without someone standing over their shoulder. She can demonstrate the first click herself. She can’t demonstrate the return visit for somebody else.

A **milestone** gives you a place to stop and make a decision. Here’s mine. Within ninety days, finish the lesson list and try a four-week pilot with twenty tutors using invented lessons. Can at least fifteen of the same twenty save a lesson and check an earlier one **in each of the four weeks** without a reminder?

Try counting fifteen people each week. Suppose a different group of five misses each week. We’d hit fifteen four times and nobody would have used the ledger all four weeks. Write the rule beside the cost while you can still explain what you meant.

I chose twenty and fifteen. Nobody in [Field Work](/learn/8-4-field-work/) voted on them. If we miss, I’ll look for the step where people stopped before scheduling another group. If we hit it, I’ll still have to learn whether anybody would pay. These tutors would try the pilot for free.

### Who pays first?

Here’s my invented budget in US dollars. Picture two workshops at the guild, one to get everyone started and one at the end to find out what happened.

| Pilot item | Due | Cash |
| --- | --- | --- |
| Accessibility review of the lesson flow | Before the first workshop | $600 |
| Reserve the room for both workshops | Before the first workshop | $300 |
| Practice booklets billed at the end | 20 tutors × $6 | $120 |
| Walk each tutor through the first visit | 20 × 30 minutes | $0 paid out |

Cover the right column. If one tutor drops out before we order booklets, which line gets cheaper? Which line gives you half an hour back?

The first two bills are **fixed** for this group. The printer charges **per tutor**. We need $900 before the first workshop and $1,020 in all. We also need ten hours for introductions. Putting zero in the cash column didn’t free up Tuesday afternoon.

That’s the extra cost of the pilot. I’m assuming the ledger itself is ready by then and its ordinary bills are covered separately. If the lesson list takes another month to build, put that month on the calendar and price the work too. If the bill for the room goes up 20%, add $60 once. Can you still fit under a $1,100 limit?

### Five ways a coin can reach the table

Bran has an alternative to selling passes. Spend $1,020 of an imaginary $1,100 left from designing notices for the guild. Using that surplus to build a product is one way to **bootstrap** it. The risk sits with him. The guild already got the work it paid for. No one gets new shares in the ledger.

Sera has a different plan. Sell a year of the finished ledger in advance. In a **pre-sale** the customer pays before delivery. That means finding time and money to keep the service going for a year, even if the next workshop goes badly. What would happen to a customer who needed a refund before the first day?

A **rewards campaign** lets backers support a project at different levels. Imagine a printed teaching planner. One backer picks the PDF. Another wants a bound copy. A third wants a workshop with the author. Which one needs postage? Which one could take up every Saturday between now and winter?

A platform can decide when your project qualifies for collection. [Kickstarter’s funding guide](https://www.kickstarter.com/help/handbook/funding) describes its all-or-nothing rule. Miss the goal and the project collects nothing. Reach the goal and you still have to allow for failed payments, [fees](https://www.kickstarter.com/help/fees) and [the costs of each reward](https://www.kickstarter.com/help/handbook/rewards). Our ledger example is a made-up direct pre-sale. We’ll give it a planning target of $5,000. That target won’t turn off sales or trigger a payout.

Suppose a villager asks, “Can I have a share of the company instead?” Now we’re talking about a **security**. The person’s rights depend on the terms. A share represents ownership. A [SAFE](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-52) can give someone a right to shares if certain things happen. They may never happen.

One way to study a **community investment round** in the US is [Regulation Crowdfunding](https://www.sec.gov/resources-small-businesses/exempt-offerings/regulation-crowdfunding), often called Reg CF. Eligible companies can raise up to $5 million in aggregate under this exemption over twelve months. The offering uses a single online platform run by a registered broker-dealer or funding portal. Investor limits and disclosure requirements apply.

Who writes the disclosures? The company raising the money is the **issuer**. Look up Form C in the [SEC’s issuer guide](https://www.sec.gov/resources-small-businesses/small-business-compliance-guides/regulation-crowdfunding-guidance-issuers). Then find Form C-AR. One is the offering statement. The other is an annual report after selling securities under this exemption. Reporting continues until a condition for ending it is met and the issuer must file notice to stop. Who would do that work next year?

The fifth route is a private investment from an **angel** or a **venture fund**. An angel invests their own money. A fund invests pooled capital. Each might ask for shares or a contract with rights to future shares. The [SEC’s guide to early investors](https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/early-stage-investors) makes a useful distinction. Naming the investor tells you who brought the money. It doesn’t settle which rules apply to the offer.

Keep product copy and investment terms separate. The label “community” won’t tell you what anyone bought. These US examples are for learning to read terms. Real offers, product promises, refund terms and tax treatment need qualified review for the places involved.

### Try spending one pass

Take fifty counters, or write 50 in the margin. For every **successfully collected** $50 pass, move $4 to fees, $25 to a year of service and $5 to a refund reserve. Those are guesses. The fee is a flat amount in this model. We’ve allowed $25 for the extra hosting and support each pass brings after the pilot.

![](diagram:session-11-1/fig1-model)

How many counters can you use for anything else? Keep the sixteen on the table.

The reserve is money we’ve put aside. Nobody has asked for a refund yet. At $5 a pass it takes ten sales to set aside enough for **one** full $50 refund. Would you be comfortable saying you could refund all ten? We’ve also kept the full service budget for every paid pass. Revisit both amounts when you know who actually needs service.

## The demonstration

### Give Bran his two hundred

I’ll even let every charge clear. Use the $16 you just found. Two hundred passes give us $3,200 toward fixed bills.

The pre-sale itself would cost $2,000 to set up. Our fictional quote covers a product demo and review of the sale terms. That work belongs to the sale alone. If we skip it, we still owe the pilot’s accessibility reviewer $600.

Read the calculation a second way. Start with the total collected and make a row for each place the money goes.

| For 200 paid passes | Change | Left to allocate |
| --- | --- | --- |
| Gross receipts | 200 × $50 | $10,000 |
| Fees | −$800 | $9,200 |
| Keep a year of service covered | −$5,000 | $4,200 |
| Hold for possible refunds | −$1,000 | $3,200 |
| Recover setup | −$2,000 | $1,200 |
| Cover the whole pilot | −$1,020 | $180 |

The $1,200 agrees with our first calculation. We can plan with $180 after the pilot **if** all those assumptions hold. We’ve left taxes, unexpected costs and pay for the founders out. Keep those gaps next to the answer. This tells us how we divided the receipts. We still haven’t looked at the dates on the bills.

### Change one guess

Leave the price where it is. First try 120 passes. At $6,000 gross we’ve cleared Bran’s target. How much of the setup bill is still unpaid?

Then restore the two hundred. Suppose an extra support visit makes each pass cost $35 to deliver. Before you run anything, multiply that $10 difference by the number of passes. Which expense should go up by $2,000? Where else will you see that change?

Run the block here. Use whole dollars for every amount and one charge per pledge. A failed charge buys no pass and costs us nothing in this exercise. `pledged` counts people who said yes. `paid` counts the ones whose money arrived.

```mamba run=checkpoint-11-1
struct Sale
  pledged :: Int
  failed :: Int
  price :: Int
  fee :: Int
  service :: Int
  reserve :: Int
  setup :: Int

presale = (plan :: Sale) ->
  {pledged, failed, price, fee, service, reserve, setup} = plan
  forEvery value in [pledged, failed, price, fee, service, reserve, setup]
    unless Number.isInteger(value) and 0 <= value <= 1000000
      panic 'Use whole inputs from 0 through 1000000'
  panic 'Check failed charges' if failed > pledged
  paid = pledged - failed
  gross = paid * price
  fees = paid * fee
  delivery = paid * service
  held = paid * reserve
  left = gross - fees - delivery - held - setup
  {paid, gross, fees, delivery, held, left}

base :: Sale = {pledged: 200, failed: 0, price: 50, fee: 4, service: 25, reserve: 5, setup: 2000}
show = (label, plan) ->
  row = presale plan
  present "#{label} · #{row.paid} paid · gross #{row.gross} · left #{row.left}"
  row.left

panic 'Check base' unless show('Base', base) is 1200
panic 'Check demand' unless show('Quiet', {base..., pledged: 120}) is -80
panic 'Check delivery' unless show('Costly', {base..., service: 35}) is -800
panic 'Baseline changed' unless base.pledged is 200 and base.service is 25
present 'ok: checkpoint-11-1'
```

![](checkpoint:checkpoint-11-1)

`left` stops at setup. A negative answer tells you how much we’re short **before** we try to pay for a single booklet.

The three dots copy the fields from `base`. The last value wins if the same name appears twice. Read the quiet case backwards. If you wrote `{pledged: 120, base...}`, how many passes would you get? Try it. Find the check that caught it, then restore the line.

### Which pass pays for the pilot?

Our planning target would take 100 paid passes. Break-even for setup takes more. For one product with a positive amount left per sale, divide the fixed cost by that amount. The [Small Business Administration’s break-even analysis](https://www.sba.gov/counseling/plan-your-business/) uses the same division. We’re asking a cash question, so we also keep the refund reserve out of reach.

At $16 each it takes `2,000 ÷ 16 = 125` passes to recover setup. That’s the first zero. Which pass puts the first dollar toward the pilot? Which one pays for the **last** dollar?

![](trace:passCount)

Add both bills first. `3,020 ÷ 16 = 188.75`. We can’t sell three quarters of a pass. Try the counts on either side of that fraction.

Save this separate check as `thresholds.mamba` in `mambascript-practice`, the folder where you ran the workload estimate. It uses the original prices. Run `npx mamba --strict thresholds.mamba` there.

```mamba
setup = 2000
pilot = 900 + 20 * 6
minimum = (target :: Int, each :: Int) ->
  return 0 if target is 0
  return nothing unless each > 0
  Math.ceil(target / each)

each = 50 - 4 - 25 - 5
first = minimum setup, each
both = minimum setup + pilot, each
panic 'Check thresholds' unless first is 125 and both is 189
panic 'Zero margin' unless minimum(setup, 0) is nothing
forEvery paid in [first - 1, first, first + 1, both - 1, both]
  left = paid * each - setup
  present "#{paid} paid · after setup #{left} · after pilot #{left - pilot}"
```

![](checkpoint:thresholds)

Read the two rows nearest the bottom. What would you say if the printer called when you had 188 payments? What if the printer charged a dollar more **per tutor** when you had 189?

`minimum` expects a nonnegative target. With zero to pay, we need zero passes. With a positive bill and nothing coming from each pass, there’s no count that works. That’s why one line returns `0` and another returns `nothing`.

### Can we book the room?

The guild wants payment now to hold the room. The pre-sale proceeds won’t reach us until the workshop has started. Move the receipts to the day they arrive. Start at zero so the lowest point shows what we’d need to have on hand.

![](trace:pilotTiming)

Save `timing.mamba` beside the last check and run `npx mamba --strict timing.mamba`. The third entry brings in only the part we can allocate. We already charged setup on the first line. Would you put $1,200 or $3,200 on the third?

```mamba
steps = [
  ['Set up sale', -2000]
  ['Start pilot', -900]
  ['Passes after set-asides', 200 * 16]
  ['Finish pilot', -120]
]
balance = 0
lowest = balance
forEvery [label, change] in steps
  balance += change
  lowest = Math.min lowest, balance
  present "#{label} · #{balance}"
present "Minimum starting cash · #{-lowest}"
panic 'Check timing' unless lowest is -2900 and balance is 180
```

![](checkpoint:timing)

There’s the $180 again. Before we get it, someone has to find **$2,900**. With $1,100 from the notices we’d be $1,800 short at the worst moment. Could we pay for the whole pilot if we skipped the sale?

Sera slides the quote for the demo off the table. The room is still available.

## Where it breaks

![](diagram:session-11-1/fig2-diagnosis)

### The page still says $10,000

Suppose two hundred people pledged and twelve charges failed. Bran can still point at a page showing two hundred names. Go back to the runner and insert `show 'Twelve lost', {base..., failed: 12}` above the last line. Which of your two thresholds can those receipts clear?

You should see 188 paid, $9,400 collected and $1,008 left after setup. That’s $12 short of the pilot. One more **paid** pass would do it. Another promise leaves you exactly where you are.

Here’s a real set of numbers to check. In [Ghost’s account of its Kickstarter funding](https://ghost.org/changelog/year-2/), find the funding breakdown. The team reports $296,743.12 pledged and $254,478.03 received from Kickstarter. Subtract the two. Can you find all $42,265.09 in the four deductions? Keep the later sponsorships on a separate line. They came from different people.

### We’ll make it up with more sales

Raise the service cost to $41 with `show 'No margin', {base..., service: 41}`. What happens if you double the number of passes too?

We have $50 coming in and $50 spoken for. The $2,000 setup bill just sits there. At $42 for service, one extra sale makes things a dollar worse. Before you try a larger audience, find out what that extra support visit costs and how many visits you can handle.

### Half the guild wants to own the ledger

Read the imaginary headline “Own a piece of Tuesday for $50.” What would someone expect to receive? If you spent the money on support, could they ask to see the accounts? Vote? Use the product for life?

Cross out the line. Our pass would cover one tutor for one year starting when the product ships. It gives no ownership. If the actual plan involved an investment, changing a headline wouldn’t settle it. Set that plan aside for professional review.

### The audience keeps growing every time we count it

One tutor signs up for updates, attends two workshops and asks for a price. Bran writes four in the first column. Sera writes one in the next. I write zero in the third.

Give those columns names. I’d use **actions**, **people** and **payments**. Write the evidence you’d need before moving a number from one column to the next. A practice interview from [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) puts nobody in any of them.

## Your turn

### Take a seat at the table

Switch back to your local capstone repository. Check `git status --short` and open `docs/`. If you’re looking at the summary lab’s `payments.md`, change projects. You want the product spec, the research exercise, the system design and the audit. You can use the tutor example all the way through.

Create `docs/fundraising-research.md`. Use the following headings on **both roads**. Put “Fictional practice” and today’s date at the top. Label guesses **hypothetical**. For public facts give the source link and the date you read it. Leave personal finances, private bills, interviews, contact lists and account details out.

```markdown
# Funding the next test

## The next milestone
- In ninety days, what decision will I be able to make?
- What result would change it?
- What has to work before the test starts?
- What do I pay once, per person and in hours?
- What is due first? What is the total?

## Funding fit

## Routes for this milestone

## Landing page rehearsal

## Open questions
```

Give your milestone the printer test. Take one person away. Recalculate the cost and the time. For our twenty tutors, nineteen brings the bill to $1,014 and the introductions to nine and a half hours. Would you change the success criterion too? Record the answer before you see the results.

### Ask eight questions before choosing

Write one sentence for each under **Funding fit**. “Unknown” is useful if you say how you’d find out.

1. Could a customer pay for something useful within three months? What’s still missing?
2. Which part, if any, needs a hire before the first group can use it?
3. Would serving one guild make it harder for a competitor to serve another? Why would one provider win the whole market?
4. Who owns the work today in your fictional example? What decisions do they want to keep?
5. What evidence do you have of people returning on their own?
6. How much could customers pay over twelve months without an investment? Show the price, number of customers and months. Try zero customers too.
7. What could $50,000 buy that the smaller plan leaves undone?
8. At $500,000 would you still be testing the same question?

I’d put a star beside number five. The audit can tell me whether Sera could read Bran’s account. It can’t tell me whether either of them wanted to come back. I’d leave twelve months of sales at zero in the cautious case.

### Fill five rows for the same milestone

Write your own comparison under **Routes for this milestone**. Here’s my first pass. All amounts here are hypothetical. I’ve shown what’s left **after** the pilot, including any starting money I used. Read the timing note before you choose a row.

| Route | What the other person gets | Work or rights to account for | Cash test |
| --- | --- | --- | --- |
| Bootstrap | The guild already got its notices | Keep ten hours free for the tutors | $1,100 less $1,020 leaves $80 |
| Pre-sale alone | A year of the ledger | Service and possible refunds | $180 left on 200 passes, but $2,900 needed early |
| Rewards | A printed teaching planner | Printing, postage and any workshop places | Unknown until I have a quote and a count by tier |
| US Reg CF | A security on the disclosed terms | Filing, reporting and investor rights | Unknown until costs and terms are clear |
| Angel or fund | Shares or a contractual right | Review ownership and control | Unknown without terms and a date for funds |

For each “unknown,” add a question under **Open questions**. Mine would be “What does the printer charge to send one planner outside the village?” If two ways of paying for the pilot would both work, explain what each would let you do sooner and what could slow it down. A new investor might pay for a hire. Reading terms could take longer than booking the room.

### Say it so a tutor can correct you

Write the **Landing page rehearsal** as text in your notes. Keep the button on paper. Include a headline, who it’s for, three useful things someone could do, the missing feature, a hypothetical price, delivery date, refund terms and a next step that takes no money.

> **Fictional rehearsal · Was Tuesday paid?**
>
> For tutors keeping track of lesson fees. The planned ledger will let you save a lesson, find the ones you still need to check and mark each one Paid after you check your bank. It can’t check the bank for you.
>
> Imagine $50 for one year starting October 1 of the pilot year, after the trial. In this example a cancellation before delivery or a missed start date means a full refund. Later cancellations still need review. No orders are open.
>
> **See a sample Tuesday**

Read yours aloud. Record yourself locally if that helps. Listen for the first sentence someone could reasonably misunderstand. Keep the old line and its replacement. Mine was “Check payments automatically.” That would have taken us all the way back to the bank. I’d replace it with “See which lessons you still need to check.”

### Pick a road

**The Noble Houses** takes you through an investor’s questions, a table of who owns what, a twelve-slide deck and a five-minute pitch rehearsal. You can do all that and conclude that taking an investment would be a mistake.

**The Village** takes you through the monthly bill, what a collaborator might earn, a four-slide brief for the people who’d use the product and a three-minute demonstration. You’ll still need to read the investment terms. A future collaborator might ask what a share would be worth.

Both roads work through the examples in every session. The quest changes. Decide whose questions you want to be ready for.

Write **`docs/funding-route.md`** now. Give the road, the evidence behind your choice and one result that would make you switch. Here’s a Village example.

> I’ll take the Village road. The first question is whether fifteen tutors would use the list for four weeks. A year of service for two hundred customers would take work before I had that answer. If the pilot meets the target and three other guilds need simultaneous workshops, I’ll price a hire and reconsider the Noble Houses.

You can switch once in this unit. Keep the original paragraph, add the date and the reason, then catch up on the new road’s files. Choosing a course assignment doesn’t change who owns anything.

## The quest

![](diagram:session-11-1/fig3-evidence)

Keep both files you started. Complete **one** of the following assignments.

### The Noble Houses · Could the sale do the job?

Add four sections to **`docs/fundraising-research.md`**.

**Pre-sale model.** Keep the original checks. Above the confirmation line, try `show 'Both', {base..., pledged: 120, service: 35}`. Work it out by hand first. The answer should be $1,280 short of setup. With $6 left from each of 120 payments, only $720 makes it to that bill.

Now choose a fictional offer for your project. Add a `show` call with a fresh copy of `base` and your changes. Set every amount deliberately. If you change the price, decide whether the fee, service and reserve still make sense. They’re fixed dollar amounts per paid pass in this exercise. To work in cents, convert **all** the money fields, including setup and the pilot target, and label the output.

Record your inputs and three runs. In one, lower demand. In another, restore demand and raise the cost of delivery. Keep the failed charge count visible. Rebuild one full row from the amount collected to the money left. Calculate both thresholds, try the payment just below each and trace the bill dates for the base case. If a target is unreachable, explain why.

**Three early funding histories.** For each one, name the early source of money you can establish, what the team did next and one thing the source leaves uncertain. Give a public link and the date you read it. Here are three starting points.

- In [Basecamp’s origin story](https://basecamp.com/about), what work was the team doing when clients started asking about its tool? When did product revenue overtake that work? Can you tell from that alone who owned every share?
- In [Ghost’s funding breakdown](https://ghost.org/changelog/year-2/), what was left for ongoing expenses after startup costs? Include the later sponsorships this time.
- In [Buffer’s account of raising its first round](https://buffer.com/resources/raising-funding-first-time-founder/), what had the founders already tried when they raised money? Which of those facts could you show about your own project?

**One campaign, read closely.** Use [Kickstarter’s case study of Robin Sloan’s book](https://www.kickstarter.com/blog/case-study-robin-sloan-writes-a-book) or another finished public campaign. Record the platform, goal, outcome, source and date. Find who heard about it before launch. Look at the video or the account of how it was made. What did a viewer learn first? Compare two reward tiers. Which one would cost more to fulfill, and why?

Write one choice you’d borrow and one you’d leave behind. I’d sketch a short demo opening with the blank beside Tuesday, then show the tutor checking the bank before pressing Paid. I’d leave out a promise of a personal call for every backer. At half an hour each, what would two hundred calls do to your calendar?

**Fundraising thesis.** In one paragraph give your choice, how much money it needs and when, what it buys, what ownership stays with whom and what would change your mind. Consider raising nothing. For the two-founder version of our story I’d write this.

> Bran owns 80% and Sera owns 20% in this fictional company. I’d raise $0 and set aside $1,020 from the $1,100 already earned, with $900 ready before the pilot. That buys four weeks to see whether fifteen tutors keep coming back. A pre-sale could leave $180 after the pilot but needs $2,900 before the receipts arrive. We’d keep the same ownership split. I’d revisit funding if fifteen return and the next three guilds need a second instructor at the same time.

### The Village · What would it cost to leave the door open?

Keep your shared research sections. The three histories, campaign review and custom pre-sale cases are optional on this road. Create **`docs/operating-budget.md`**. The last paragraph in it will do the work of the thesis.

Start with **What it costs today**. Write the date and the unit beside each line. If you work locally, say so. A machine you never rented has no hosting bill. An unknown bill gets a question mark. Keep any actual bills and private figures outside the project. Use a dated public price for a clearly named assumption or the invented estimate below. Label every row so a reader can separate today from a possible launch.

| Monthly item | Local exercise | Hypothetical hosted version |
| --- | --- | --- |
| App hosting | $0 additional | $7 |
| Database | $0 additional | $4 |
| Domain | None | $12 per year ÷ 12 = $1 |
| Summary service | Separate lab | Excluded |
| Other paid tools | None assumed | None assumed |
| Total extra monthly cost | $0 | $12 |

Give your table a source and date column. For these invented rates use “11.1 practice assumptions” and the date you adopted them. The annual domain still takes $12 at renewal. The dollar a month is what you’d set aside. If you use this budget in a cash model, say whether you’re tracking the monthly saving or the actual renewal. Don’t count both.

If your own fictional product needs model calls, estimate input tokens and output tokens separately at their respective rates, convert each quoted unit, then multiply the cost per call by calls per month. A local fake that reports 125 tokens tells you what happened in a test. It gives you no provider bill.

Under **The first ten customers**, test a separate monthly plan in place of the annual pass. Suppose one person pays $5 a month and processing takes 15 cents per payment. We assume the hosted plan has room for ten customers without any extra cash expense. Support still takes ten minutes per person each month.

- Ten payments bring in `10 × $4.85 = $48.50` after fees. The $12 budget leaves $36.50 and you owe 100 minutes of support.
- Three payments bring in $14.55. You have $2.55 left.
- Two bring in $9.70. You’re short $2.30.

Try your own price and cost per person. Include a month with nobody paying. Would a free service have a customer count that covered a positive bill? Name who would cover it instead. Keep the workshop costs separate so they don’t turn into a monthly expense.

Under **A pre-sale or community round**, say whether either fits, what a contributor would receive and what you’d owe. Use one of your earlier calculations. If you chose one, give a hypothetical amount and when you’d need it.

Finish with **Raise nothing**. Make the case even if you’re leaning the other way. Give a limit, a date or count that would make you reconsider and the ownership you’re assuming. Here’s a separate version of the story with just one founder.

> Bran starts with 100% of the ledger. I’d raise $0, keep the rehearsal local and wait for the lesson list to work before paying for hosting. At a hypothetical $12 a month, $36 would cover three months with no receipts. I’d review before month four. Two paying customers at our imagined price would still leave a gap. Three could cover that bill if the support estimate holds.

### Hand your work to a skeptical reader

Cover the last paragraph. Can a reader find the pilot cost, the first bill, a way to pay it and a reason to turn down one of the other routes? Can they tell what was invented? Can they see one thing that might change your decision?

Check `git status --short` in the capstone. Start with a clear staging area. Both roads run the following command.

```bash
git add docs/fundraising-research.md docs/funding-route.md
```

On the Village road also run `git add docs/operating-budget.md`. Review `git diff --cached`. Look for two files on the Noble Houses road or three on the Village road. Keep recordings and private material out. When the staged changes match your work, run `git commit -m "Compare funding routes for a fictional pilot"`. No publishing step is needed. If you’re working on paper, date the pages and keep them with your spec.

## Side quests

- In [Rest and spread](/docs/basics/rest-and-spread/), find **What changed in the second budget?** Make the costly case first. Then make a quiet case from it by mistake. Which two fields would you check before comparing the rows?
- In [Numbers and precision](/docs/hard-parts/numbers-and-precision/), try **How many whole passes cover the pilot?** Explain the difference between rounding a number for display and deciding how many people have to pay.

### Give Sera the second quote

Open [Where did the $2,000 go?](https://kofu.codecomeup.com/docs/events/#delivery-cost) in a spare Kofu fullstack starter. The board stops just after setup. Compare the first result to your Base row.

![](checkpoint:surplus)

Choose **Use $35**. Before you read the new heading, work out whether you’d still have enough for setup.

![](checkpoint:shortage)

Press **Use $35** a second time. Why didn’t you lose another $2,000? Find the value the component remembers and the amount it calculates again on every render.

## Before next session

Bring `docs/funding-route.md` and `docs/fundraising-research.md` to [The Noble Houses](/learn/11-2-the-noble-houses/). On the Village road bring `docs/operating-budget.md` too. Underline the ownership sentence in your thesis or your decision to raise nothing. We’ll see what that sentence looks like when you count shares.

Bran rolls up the design. “Can I keep the star?”

Sure. Just put it beside the question you’d ask the first tutor.
