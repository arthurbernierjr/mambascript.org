---
title: The Noble Houses
subtitle: Angel Investors, SAFEs, and Term Sheets
hook: "Bran had eight million shares on Monday. He still has eight million on Friday. How did he go from 80% to 60%?"
read: 55
artifact: "A fictional ownership record in docs/cap-table.md or docs/ownership.md with four SAFE calculations and a term sheet you’ve marked up"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/numbers/
  - /docs/basics/functions-and-defaults/
say:
  - "Show me the share Bran sold. You can have both copies of the ledger."
  - "The angel wrote down ten percent. Ten percent of which total?"
  - "I’ll give you eighty percent of the shares. Now count the chairs."
---

## The hook

On Monday Bran has eight million shares in the company that makes the tutor’s ledger. Sera has the other two million.

On Friday, after the visit from the noble houses, Bran reads the new list.

“Sixty percent? Sera, who sold my shares?”

She runs her finger down the column. “How many did you have on Monday?”

“Eight million.”

“And now?”

Find the number Sera should ask for next.

Open `docs/funding-route.md` from [Rallying the Villagers](/learn/11-1-rallying-the-villagers/). On the Noble Houses road find the thesis in `docs/fundraising-research.md`. On the Village road find **Raise nothing** in `docs/operating-budget.md`. Write down what you think you’d own if you followed that plan. Does your answer describe you alone or everyone who founded the company?

Keep that prediction. Even if you picked a pre-sale, try the investment on paper to see what you turned down. Later we’ll try a version where Bran starts alone, raises nothing and still ends up with less than 100%.

We’ll use fictional people, US dollars and invented terms throughout. Leave the app stopped. There’s no need to approach anyone, send an offer or sign anything. This is a reading and arithmetic exercise. For a real transaction, get legal and financial advice specific to your situation.

## The idea

### What came back in the envelope?

Last session the proposed $50 pass would have bought a tutor a year of access. An **angel investor** puts personal funds into an early business. The angel in this story wants a financial interest in the company. A venture fund invests money pooled from its backers. Both could ask the same questions. See the SEC’s [Early-Stage Investors](https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/early-stage-investors).

Where would you look for a fit? You’ve read a fictional investor profile in the guild directory. It says, “I used to run a school. I back small teams building tools for teachers. I want to see somebody use the tool a second time.” Another profile says, “I fund new school buildings.” Which one would you study further?

Now take the angel’s chair. Ask Bran what happens when Finch has already paid for Tuesday and the tutor opens a blank ledger. Who’s building the fix? How many tutors might have that problem? What evidence do we have that one would come back next week? An interview plan can tell you what to ask. A working screen can show you the fix. Neither gives you a count of returning tutors.

Now put yourself in Bran’s place. What help could this person offer when a pilot goes badly? What would the money pay for, and who would get a vote? You can rehearse that whole meeting with a classmate playing both investors. Use only the facts your file supports.

### What did the angel buy?

Suppose the angel puts in $500,000. That would be quite a sum for a $1,020 pilot. I’m making the offer large enough for us to see its effect in every row. We’ll decide later whether Bran needs any of it.

Open [Y Combinator’s SAFE page](https://www.ycombinator.com/safe), find **Download the forms** and look under **US companies** for **Valuation Cap, no Discount**. Read the equity financing paragraph, then find the definitions of company capitalization and SAFE price. Just read. The [SAFE User Guide](https://bookface-static.ycombinator.com/assets/ycdc/SAFE%20User%20Guide-a47c6588327d73aa2799e61ed7c2cae9f1a0ee9acfa9c43b62039dc06e715832.pdf) also walks through the arithmetic.

A **Simple Agreement for Future Equity** gives the angel a contract today. Under this form, a qualifying sale of preferred shares for a set price, a **priced round**, triggers conversion. Until then the angel has no shares from the SAFE. A sale of the business or a shutdown can trigger different provisions. There may be nothing left to distribute. A round might never happen.

This form has no interest or maturity date. A **convertible note** is debt and can have both. A **discount** in a different agreement could reduce a round price of $1 per share to $0.80 with 20% off. Check which form you opened before using that twenty cents. See the SEC’s [Common Startup Securities](https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/common-startup-securities).

The **valuation cap** helps set a conversion price. It tells us very little about the price anyone would pay for the whole company today. In this exercise the cap gives a lower price per share than the priced round. That’s what we mean when we say **the cap applies**. We’ll check both prices.

What does **post-money** mean here? Ask which money. Our $5 million cap includes the money invested through the SAFE. It leaves out the money coming in at the priced round. An older pre-money SAFE uses a different base. Leave that form out of today’s shortcut.

### Count the shares on each page

Sera needs the **total**. A capitalization table, or **cap table**, lists the holders, the shares counted for each and each count divided by that total. If the company issues shares to somebody new, Bran’s fraction falls even if he keeps every share. That’s **dilution**.

![](diagram:session-11-2/fig1-model)

Put a finger over the percentages. Which count changes on every page? Hold on to that question when somebody hands you a percentage without a date or a total.

## The demonstration

### Monday’s list

Here’s the whole company before any investment. For this model there’s one share per unit of ownership. We’ll read voting rights and payments separately.

| Holder | Shares | Share of total |
| --- | --- | --- |
| Bran | 8,000,000 | 80.00% |
| Sera | 2,000,000 | 20.00% |
| Total | 10,000,000 | 100% |

Suppose the angel funds that one SAFE on Tuesday. Keep the contract on a separate line in your notes. How many **issued shares** go on the list now?

Still ten million. Keep the next two pages side by side. They split Friday’s closing into two calculations. The first page models the conversion before counting new money. Nobody spent Thursday walking around with the shares on that page.

### Friday, first calculation

For this one post-money SAFE, assume the cap applies, with no other investments, options, promised grants or side agreements. Under these assumptions the angel’s fraction at conversion before the new money is `500,000 / 5,000,000 = 0.10`.

Bran suggests issuing a million shares. Try it. The angel would have one million out of **eleven** million. That’s 9.09%.

Here’s how Sera does it. If the angel gets ten percent of the new total, the founders’ ten million must be the other ninety percent. Divide those ten million shares by 0.90 to find the whole. Take a tenth of that.

```text
new total       ≈ 10,000,000 / 0.90
angel’s shares  ≈ 10,000,000 × 0.10 / 0.90
                ≈ 1,111,111
```

We’ll round the conversion count to the nearest whole share, add the counts and calculate percentages from that sum. The actual contract and closing documents would determine the treatment of fractional shares.

| Holder | Shares | Share of total |
| --- | --- | --- |
| Bran | 8,000,000 | 72.00% |
| Sera | 2,000,000 | 18.00% |
| Angel on conversion | 1,111,111 | 10.00% |
| Total | 11,111,111 | 100% |

Sera went from 20% to 18%. She lost two **percentage points**, a tenth of her original stake. How many points did Bran lose?

![](trace:ledgerConversion)

Stop on the frame where the angel has 10%. Read the denominator. Now see if you can get the last frame on paper.

### Friday, second calculation

The new investor puts in $2 million in a priced round called the Series A. We agree on a **pre-money** value of $10 million that includes the conversion. For now there’s no employee reserve. Add $2 million to get $12 million **post-money**. This time “post” includes the Series A cash.

The angel’s conversion price from the cap is about `$5,000,000 / 11,111,111 = $0.45` per share. The new investor’s price is about `$10,000,000 / 11,111,111 = $0.90`. The cap gives the angel the lower price, as we assumed.

The new investor buys `2 / 12` of the final total. Keep that as **one sixth**. What fraction must the shares on the first Friday page fill now?

Five sixths. Issue `11,111,111 × (1/6) / (5/6)` new shares, rounded to 2,222,222.

| Holder | Shares | Share of total |
| --- | --- | --- |
| Bran | 8,000,000 | 60.00% |
| Sera | 2,000,000 | 15.00% |
| Angel | 1,111,111 | 8.33% |
| Series A | 2,222,222 | 16.67% |
| Total | 13,333,333 | 100% |

Tell Bran where his missing shares went. Then check Sera independently. She started with a fifth of the founders’ shares. The founders now have 75% between them. A fifth of 75% is 15%.

### What if they want to hire?

The investor adds one condition. Set aside a new **option pool** for future hires equal to 10% of the final total. We’ll count that reserve when we calculate the Series A price. We’ll leave it out when calculating the SAFE price. There were no previous options or promises. See the discussion of pool increases in [YC’s SAFE FAQ](https://www.ycombinator.com/safe) and [Cooley’s option pool example](https://www.cooleygo.com/negotiating-option-pool/).

This version uses a **fully diluted** total. We count the reserve as though all those shares were taken up. An empty pool has no person sitting there to vote or collect a check.

![](trace:ledgerPool)

The Series A still gets one sixth. Subtract the tenth for hires too. The first Friday page now accounts for `1 − 1/6 − 0.10` of the total. All three holders on that page share the extra dilution. The Series A investor keeps the same fraction by buying **more shares** at a lower price.

Divide 11,111,111 by that remaining fraction and round to a whole total of 15,151,515. Try taking a tenth for the reserve and a sixth for Series A. Both answers end in half a share. If we round both up, we’ve counted one share too many.

Here’s our rule for this exercise. Round the final total first, round the reserve next and give the Series A the balance. That puts 1,515,152 in the reserve and leaves 2,525,252 for the new investor. Check the five counts against the total.

| Holder or reserve | Shares counted | Fully diluted share |
| --- | --- | --- |
| Bran | 8,000,000 | 52.80% |
| Sera | 2,000,000 | 13.20% |
| Angel | 1,111,111 | 7.33% |
| Series A | 2,525,252 | 16.67% |
| Pool | 1,515,152 | 10.00% |
| Total | 15,151,515 | 100% |

The round price is now about `$10,000,000 / (11,111,111 + 1,515,152) = $0.792`. The cap price is still about $0.45. Bran gave up another 7.2 percentage points in this version. He wants to see the hiring plan.

### Let the machine check both Fridays

Run this here or save it as `houses.mamba` in `mambascript-practice` from [Grand Architecture](/learn/9-5-grand-architecture/) and run `npx mamba --strict houses.mamba` there. On paper, work through the two calls with the tables open. Predict how many different share counts you’ll see **for the angel** in the last two lines about ownership.

Look at `amount / (cap - amount)`. That’s the same as `fraction / (1 - fraction)` when `fraction` is `amount / cap`. The dollar limit just keeps this exercise small. We’ll try the other checks in a minute.

```mamba run=checkpoint-11-2
percent = (part, total) -> (100 * part / total).toFixed(2) + '%'
project = (amount, cap, cash, pre, pool = 0) ->
  forEvery n in [amount, cap, cash, pre]
    unless Number.isSafeInteger(n) and 0 < n <= 100_000_000
      panic 'Use whole dollars from 1 to 100 million'
  panic 'Check the SAFE fraction' unless amount < cap
  a = cash / (pre + cash)
  unless Number.isFinite(pool) and 0 <= pool < 1 - a
    panic 'Check the pool and round together'
  safe = Math.round(10_000_000 * amount / (cap - amount))
  before = 10_000_000 + safe
  total = Math.round(before / (1 - a - pool))
  reserve = Math.round(total * pool)
  series = total - before - reserve
  unless Number.isSafeInteger(total) and safe > 0 and series > 0
    panic 'Check whole share counts'
  panic 'Reserve rounds to zero' if pool > 0 and reserve is 0
  unless cap / before < pre / (before + reserve)
    panic 'Stop here. The cap price must be lower'
  {safe, before, reserve, series, total}

base = project 500_000, 5_000_000, 2_000_000, 10_000_000
hiring = project 500_000, 5_000_000, 2_000_000, 10_000_000, 0.10
panic 'Conversion' unless base.safe is 1_111_111
panic 'Round' unless base.series is 2_222_222 and base.total is 13_333_333
panic 'Pool' unless hiring.reserve is 1_515_152 and hiring.total is 15_151_515
forEvery total in [10_000_000, base.before, base.total, hiring.total]
  present "Bran · 8000000 of #{total} · #{percent 8000000, total}"
forEvery row in [base, hiring]
  present "Angel · #{row.safe} of #{row.total} · #{percent row.safe, row.total}"
present 'ok: checkpoint-11-2'
```

![](checkpoint:checkpoint-11-2)

One count. Two percentages. The last two Bran lines are alternative endings to Friday. Don’t add one ending to the other.

Before moving on, make a copy and add `present project(500000, 2000000, 2000000, 10000000)`. With a $2 million cap, which number will you divide Bran’s eight million by at conversion? The angel now gets a quarter. Look for `before` of 13,333,333 and check that Bran has about **60% before the Series A**. When else have you seen that percentage?

## Where it breaks

![](diagram:session-11-2/fig2-diagnosis)

### Every column adds up and we still gave the angel too little

Bran’s million-share suggestion would give him 72.73%, Sera 18.18% and the angel 9.09%. Add them. A perfect 100%.

So check two things separately. Do the counts account for everyone? Did the new holder get the fraction you intended, within whole-share rounding? Write the fraction as `new shares / (old shares + new shares)` and substitute the counts. Go back to the agreement if you’ve used a different definition of the total.

The reverse can happen too. Three equal holders each display 33.33%. Where did that last hundredth go? Keep the counts. Round the labels only after you’ve finished dividing.

### The worksheet says ten percent at any price

Try a $4 million pre-money round with no pool. Using the proposed conversion count puts the round price near $0.36, below the $0.45 cap price. At the lower price the same money buys more shares. Our calculation assumed the opposite. Stop and revisit the conversion terms. A model for that case needs to solve for the new count and price together.

Append this block to the original `houses.mamba`. Run `npx mamba --strict houses.mamba` again. Each row changes the SAFE investment, the Series A pre-money value or the reserve. Predict which division would go wrong in the first two rows if we let them through.

```mamba
cases = [
  [5000000, 10000000, 0]
  [500000, 10000000, 0.90]
  [500000, 4000000, 0]
]
forEvery [amount, pre, pool] in cases
  attempt
    project amount, 5000000, 2000000, pre, pool
  onFail reason
    present reason.message
    keepGoing
  panic 'Expected the model to stop'
```

![](checkpoint:houses-limit)

Look for those three messages below the original output. The first proposal leaves 0% for the founders at conversion. In the second, 90% plus one sixth leaves less than zero for the earlier holders. The third has room for everyone. It fails on price.

If you see another error, read it. This exercise prints anything it catches. To prove a particular guard stopped a row, compare the message with the one you predicted. Try changing `0.90` to `0.10`. That case should get through and the test itself should complain with `Expected the model to stop`. Restore `0.90`.

### We have most of the shares, so we can approve the budget

Imagine three directors, one vote apiece. The two people the investor chose vote against the founders’ budget. The one the founders chose votes for it. Which column in the cap table would change the outcome of that vote?

A **term sheet** summarizes a proposed deal. Read it once for who gets money and again for who can make a decision or stop one. Preferred stock can have different rights from the founders’ common stock. The documents implementing the terms matter. A real term sheet can also contain immediate obligations such as exclusivity even when the investment remains uncertain. See [Cooley’s term sheet guide](https://www.cooleygo.com/negotiating-term-sheets/) and the [NVCA model documents](https://nvca.org/model-legal-documents/).

## Your turn

### Four envelopes for both roads

Back in your capstone, start **one** file. Use `docs/cap-table.md` on the Noble Houses road or `docs/ownership.md` on the Village road. Give it a title, the word **Fictional**, your prediction from the hook and a **Scenarios** heading. On paper, start a fresh page with the same headings.

Write a calculation and a prediction for each envelope before you run anything. Start fresh each time with one founder, one post-money SAFE, no pool and the cap price assumed lower. Use the fractions directly here so you can check the share tables independently.

| Envelope | Terms | What to find |
| --- | --- | --- |
| A | $100,000 on a $2 million cap | Angel’s fraction at conversion before new money |
| B | $250,000 on a $5 million cap, then $1 million at $10 million pre-money | Founder, angel and new investor after the round |
| C | $150,000 on a $1 million cap or the same amount on a $3 million cap | Angel’s conversion fraction in each alternative |
| D | $500,000 on a $5 million cap, then $2 million at $10 million pre-money | Solo founder after the round |

For B, start with the share of the final company left after the new investor buys in. Divide that remainder between the founder and the angel in their conversion proportions. For D, find a pair of rows in Friday’s table that should give you the answer.

Save this separately as `scenarios.mamba` in `mambascript-practice`. Run `npx mamba --strict scenarios.mamba` there. If you’re on paper, compare your answers with the output.

```mamba
label = (fraction) -> (100 * fraction).toFixed(2) + '%'
present 'A', label(100000 / 2000000)
s = 250000 / 5000000
a = 1000000 / 11000000
present 'B', label((1 - s) * (1 - a)), label(s * (1 - a)), label(a)
present 'C', label(150000 / 1000000), label(150000 / 3000000)
s = 500000 / 5000000
a = 2000000 / 12000000
present 'D', label((1 - s) * (1 - a))
```

![](checkpoint:houses-scenarios)

A and the second version of C give the angel 5% before new money. In C, tripling the cap reduced that fraction to a third. In B, the angel also started at 5%. Multiply by `10 / 11` to get about 4.55% at the end. Check that your three B fractions add to one before formatting.

For D, add Bran’s 60% to Sera’s 15%. Would you tell Bran **he** owns 75%? Add one sentence under D explaining the difference.

### Noble Houses · Test your thesis

Use this section if you chose `docs/cap-table.md`. Keep the ten million starting shares. Choose a split, a different hypothetical investment and cap, a priced round and a reserve, which may be zero. In your practice file add a call like `present project(250000, 5000000, 1000000, 10000000, 0.05)` with your inputs. Run it with the original checks in place.

Use the returned counts below. If the cap price check fails, record why and choose a second set of inputs the model can handle. Use one row for each holder at each stage. Put zero beside an absent co-founder or reserve. Add a total row per stage and divide every count by its own stage total.

```markdown
## Inputs
Founder split out of 10,000,000
SAFE amount and post-money cap
Series A cash, pre-money and post-money values
New pool fraction of the final total
What each price includes and which price is lower

## Three stages
| Stage | Holder or reserve | Shares counted | % of stage total |
| --- | --- | --- | --- |
| Before investment | | | |
| Conversion before new money | | | |
| After Series A | | | |

## Fundraising plan
My original plan and milestone
What the SAFE and the Series A would each pay for
My share and all founders’ share after both
My decision and the evidence that might change it
```

Here’s how I’d finish the example. “I’d use $1,020 of the $1,100 from the guild notices to run the tutor pilot. In the alternative, $500,000 would pay for a team to build and support a larger trial. The $2 million would fund expansion to more schools if the first tutors came back each week. With the proposed pool I’d have 52.8% and together we’d have 66%. I haven’t seen anyone come back yet. Before I trade that much ownership, I’d test a second week with the same tutors and cost the support they actually need.”

You can keep last session’s decision. Make the comparison specific enough that Sera could disagree with you.

### Village · What would Sera earn?

Use this section if you chose `docs/ownership.md`. Rewind to Monday. In this version Bran has all ten million shares. No angel arrives. Sera could join to help maintain the tutor ledger. She asks for ten percent when she’s earned her full grant.

If Bran transferred a million of his existing shares to her, what would he have left? If the company instead **issued** a million new shares to her, what would her percentage be? You’ve already caught that second mistake today.

For your file, model **new shares**. Choose a fraction `g` of the fully earned total between zero and one, exclusive. For 10% I’d calculate `10,000,000 × 0.10 / (1 - 0.10)` and round to 1,111,111. That leaves Bran with 10,000,000 of 11,111,111, about 90%.

**Vesting** describes how an interest is earned over time. Let’s use a fictional schedule of 48 months with a 12-month **cliff**, the first point at which anything vests. We count units earned toward the grant. Assume the unearned part lapses on departure and ignore issuance mechanics. Real stock agreements may provide for [repurchase of unvested shares](https://www.cooleygo.com/founder-basics-founders-stock/).

At month eight Sera has earned zero units. At month twelve count the first twelve months together. Round **down** the cumulative amount `1,111,111 × 12 / 48`. That’s 277,777 units, about 2.50% of the **fully earned** total of 11,111,111. Each month afterward redo the calculation with the number of completed months, stopping at 48. What if you rounded down one month’s amount and credited that same amount 48 times? Try it. You’d be seven units short.

```markdown
## Today
| Holder | Shares | % |
| --- | --- | --- |
| Founder | 10,000,000 | 100% |
| Total | 10,000,000 | 100% |

## If a collaborator joins
Target fraction of the fully earned total
New shares at full vesting = 10,000,000 × g / (1 - g)
Schedule, rounding rule, departure assumption and my reason

| Holder | Shares at full vesting | % |
| --- | --- | --- |
| Founder | | |
| Collaborator | | |
| Total | | |

## What they earn
Before the cliff, at the cliff and at the end
Units earned and % of the fully earned total each time
What changed about ownership with a raise of $0

## What I would never sign
```

Choose a schedule and explain it. If you change the cliff or the duration, update all three checks. Keep the denominator fixed in this comparison. It tells you how far Sera has come toward her final stake. It can’t tell you how many votes she has today.

## The quest

![](diagram:session-11-2/fig3-evidence)

Sera turns the page over. “Suppose we keep **eighty percent**. Can they still stop us hiring somebody?”

### Read the fine print together

Both roads add **Term sheet read** to the file you started. This is a separate offer in the story. Set the SAFE and Series A aside. Greyhaven wants preferred shares now. The founders have four million common shares between them. There’s a proposed reserve for half a million more and no other securities.

Copy just the five letters A through E into your notes. For each one, name the event that makes it matter and who gains or loses what. Four put something the founders care about at risk. Mark those **negotiate** with the change you’d request or **walk** with the reason you’d leave. One simply leaves a future choice open. Explain which one.

```text
Tutor Ledger · Greyhaven · fictional seed term sheet

Greyhaven invests $500,000 at $4.5 million pre-money.
Price includes the entire new reserve for hires.
Each preferred share converts to one common share initially.

A   The investor chooses two directors and the founders one.
    Each director gets one vote. Two votes carry a board motion.

B   On sale the preferred investor gets up to three times
    the investment first, then shares the rest with common
    as if converted. No limit on that participation.

C   Greyhaven has no pro rata right in the next financing.

D   All founder shares start a new four years of vesting
    at closing, with a one-year cliff. On departure,
    the company may buy back unvested shares at original cost.

E   Full ratchet. A later financing below the preferred
    conversion price resets that price to the lower one,
    regardless of how few shares the financing sells.

Also proposed
    Investor consent for the budget and hiring any officer.
    Monthly financial statements within fifteen days.
    Company covers investor legal fees up to $40,000 at closing.
    Sixty days of exclusive financing talks from signature.
```

Start with the price. Divide $4.5 million by the founders’ shares **plus** the reserve. How many shares does Greyhaven buy? How much of the fully diluted total goes to founders, employees’ reserve and investor? How much new cash would the company keep if the full legal bill came due?

Now test the five lines independently. Try these events in any order.

- All three directors attend. The two Greyhaven directors oppose hiring a support lead. The founder director votes yes. Try again with everyone in favor and the lead classified as an officer. Is the board vote enough?
- Imagine $6 million left to distribute to shareholders after all other claims. By then all the reserved shares have been issued as common and all founder shares have vested. There’s still only one preferred investor. Compare B with a choice between the original investment and the as-converted share of the proceeds.
- A new investor offers to fund the next round. Must the company reserve part of it for Greyhaven?
- Sera leaves eight months after closing. She’d already worked on the ledger for two years before the deal. What does D count?
- A small new financing sells shares at $0.50. What would one $1 preferred share convert into under E?

Put your decisions on paper before you read mine. Then write a question about each of the four lines under **Also proposed**. Which one can start to matter before any money arrives?

### Compare your answers with Sera’s

Count the shares first. Four million plus half a million makes the price $1. Greyhaven buys 500,000 preferred shares. On a five-million fully diluted base, founders have 80%, the reserve accounts for 10% and Greyhaven has 10%. At the expense limit, `$500,000 − $40,000` leaves $460,000 before other costs.

**A · Walk.** Sera wants a say in running the support team. If both Greyhaven directors oppose a proposal, the founder director loses two to one. Giving the founders another million common shares wouldn’t change this vote. Even a unanimous board still needs separate investor consent for an officer hire under the additional terms.

**B · Negotiate.** This is a **participating liquidation preference**. Of that $6 million, Greyhaven gets $1.5 million first. Ten percent of the remaining $4.5 million adds $450,000. Total to Greyhaven is **$1.95 million**, leaving **$4.05 million** for everyone else. Under a 1× non-participating alternative, Greyhaven could choose $500,000 or 10% of $6 million. The larger is $600,000. Sera would ask for that alternative. Try the original clause with only $900,000 to distribute. The investor can take the $900,000. There’s nothing left for common, and no money to cover the other $600,000 of preference.

**C · Leave open.** A pro rata right would let Greyhaven buy into a later round to maintain its percentage on agreed terms. Its absence leaves the company free under this clause to choose whether to invite Greyhaven back. It doesn’t force Greyhaven out or change anyone’s share count today.

**D · Negotiate.** None of Sera’s earlier work counts toward the new cliff. Eight months after closing, all her shares would still be subject to the repurchase right. She’d ask to credit her previous two years. Which clause would you reread if the board could also remove her from her job?

**E · Negotiate.** A full ratchet changes the preferred-to-common conversion calculation. At `$1 / $0.50`, each preferred share now converts into **two** common shares. That’s a million common shares on conversion instead of half a million. It dilutes the other holders on that basis even if the new financing is tiny. Sera wants to see an alternative that also takes account of the size of the issue. Compare [Cooley’s down-round examples](https://www.cooleygo.com/down-round-financings/).

I’d ask which decisions require consent even after the board approves them, who can finish the accounts in fifteen days, what happens to fees if the deal falls through and when the founders can resume other talks. The exclusivity proposal starts at signature. Who covers the next two months if the investment never closes?

Your choices can differ. Keep the event and its consequence beside each one. On the Village road finish **What I would never sign** with three terms from the sheet and a reason for each tied to your own project. For example, “I won’t give up the deciding board vote over a tool I’ve committed to maintaining for tutors.”

### Hand the file to somebody who missed Friday

Can they reproduce one percentage from counts, check the four envelopes and explain how the founders could lose the hiring vote? Could they tell which ending you chose and why?

- **Noble Houses** should show three stages, the price check, the pool assumption, the plan and what the founder and team each keep.
- **Village** should show today’s count, a proposed grant with its base, the vesting arithmetic at three dates, the reason for the schedule and three terms you’d decline.

Back in the capstone run `git status --short`. Review your file for real names, account details or private numbers and leave those out. Stage only your road’s file. For Noble Houses use `git add docs/cap-table.md`. For Village use `git add docs/ownership.md`.

```bash
git diff --cached --name-only
git diff --cached
```

When you see just your completed file, run `git commit -m "Record the fictional ownership exercise and term sheet decisions"`. On paper, date the page and keep it with your route decision.

## Side quests

- In [Numbers](/docs/basics/numbers/), try **Did we lose a share?** Find a case where the labels add to 99.99%. Which count would you check before changing anything?
- In [Functions and defaults](/docs/basics/functions-and-defaults/), try **Who chooses the reserve?** Compare leaving the pool out of a call to `project` with passing `0` or `0.10`. Which calls give the same answer?

### Ask Bran to point to the missing shares

In a spare Kofu fullstack starter, follow [Did Bran sell anything?](https://kofu.codecomeup.com/docs/components/#fixed-shares). Keep the worksheet with no hiring pool beside the screen.

![](checkpoint:first)

Choose **Conversion**. Cover the percentage. Can you find the angel’s share count using just the old total and the new total?

![](checkpoint:converted)

Choose **After round**. Compare the count on either side of “of” to Monday’s screen.

![](checkpoint:issued)

What single value does the parent component change? Try adding Sera as a second reader of that value, then go back to **Start**. Which of her numbers should stay put?

## Before next session

Bring your route, your research and today’s file to [The Royal Court](/learn/11-3-the-royal-court/). On the Village road keep your operating budget beside them. Choose a slide tool you can export a PDF from. You’ll need a way to show what the tutor can do and a way to say what you still haven’t tested.

Bran has counted his eight million shares twice. Now he’s counting the chairs.
