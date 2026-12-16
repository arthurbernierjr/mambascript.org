---
title: Start here
section: start
description: Run your first MambaScript program, change a shop’s shipping rule and check the result in a browser or a local project.
---
# Start here

A shop offers free shipping on orders over $100. A customer spends exactly $100. Do they qualify? You’ll write a program that answers the question, then change the rule and check who gets a different answer.

A **compiler** translates MambaScript into JavaScript. A browser or a program called Node.js can run that JavaScript. You can start without knowing either language.

## Choose where to run it

**In your browser**, open the [playground](/examples/playground/). Replace the sample with each program below and press **Run**. Skip the installation steps.

**On your computer**, install [Node.js](https://nodejs.org/) if you need it. Choose Node.js 24 for the course and project templates. The compiler itself supports Node.js 18 and later. Open a terminal, the window where you type commands. Run these lines one at a time to check Node, create a practice folder and install the compiler there.

```bash
node -v
mkdir mamba-practice
cd mamba-practice
npm init -y
npm install --save-exact mambascript@2.0.4
npx mamba -v
```

Look for `MambaScript 2.0.4`. The package manager `npm` installs the compiler. In that folder `npx mamba` runs your local copy. When a later page uses `mamba` on its own, you can keep using `npx mamba` here. [Start here in Language Basics](/docs/basics/start-here/) shows another way to set up the shorter command.

## A first program

Paste these lines into the playground, or save them in a plain text file called `hello.mamba` in your practice folder.

```mamba
customer = 'Ada'
total = 120
present "#{customer} spent $#{total}"
```

The first two lines give names to a piece of text and a number. Inside double quotes, `#{customer}` inserts the text and `#{total}` inserts the number. The dollar sign is an ordinary character. `present` displays the result.

If you saved the file, run this command in its folder.

```bash
npx mamba hello.mamba
```

It prints `Ada spent $120`. Change `'Ada'` to `'Bo'` and `120` to `100`. Save the file and run the same command. Check for `Bo spent $100` before you go on.

## Who gets free shipping?

Replace the whole program with this one. Keep the spaces at the start of each indented line. They show which message belongs to each choice.

```mamba
customer = 'Bo'
total = 100
if total > 100
  present "#{customer} gets free shipping"
otherwise
  present "#{customer} pays for shipping"
```

The question `total > 100` means “is the total greater than 100?” Exactly 100 gives a **no**, so `otherwise` chooses the second message. Try 101. Only one message should appear each time.

**Change the promise.** The shop now offers free shipping at $100 **or more**. Replace `>` with `>=`. Predict the answer for 99, 100 and 101 before you check.

| Total | Over $100 | $100 or more |
|---|---|---|
| 99 | Pays | Pays |
| 100 | Pays | Free |
| 101 | Free | Free |

Only the middle answer changed. A check right at a cutoff like this is a **boundary test**. The two other checks make sure the rule still works on each side.

### Check all three orders in one run

Suppose the shop charges $5 for orders below the cutoff. A **function** gives a calculation a name. Here `shipping` takes one number, called `total`, and returns the last value it chooses. The brackets hold a list. `forEvery` takes one value at a time from the list and runs the indented line with it.

```mamba
shipping = (total) ->
  if total >= 100 then 'free' otherwise '$5'

forEvery amount in [99, 100, 101]
  present "Order $#{amount} · shipping #{shipping amount}"
```

Expect three lines.

```text
Order $99 · shipping $5
Order $100 · shipping free
Order $101 · shipping free
```

Change the list to `[100, 99, 100]`. The program visits both copies of 100. To see how one rule handles every order, open the **JavaScript** tab or print the translation without running it.

```bash
npx mamba -p hello.mamba
```

Look for `>= 100` and `return`. The comparison survived the translation. The compiler supplied the instruction that sends the chosen value back to the caller. [Read the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) for a guided tour.

### Build your first blueprint

What if each order needs both a name and a total? A [blueprint](/docs/basics/blueprints/) describes what each order remembers and what it can do. Replace the program with this version.

```mamba
blueprint Order
  constructor: (@customer, @total) ->
  freeShipping: -> @total >= 100

orders = [make Order('Ada', 99), make Order('Bo', 100)]

forEvery order in orders
  if order.freeShipping()
    present "#{order.customer} gets free shipping"
  otherwise
    present "#{order.customer} pays for shipping"
```

`make` creates one order. Its `constructor` stores the two values. Read `@total` as “this order’s total”. Both orders use the same `freeShipping` rule with their own total. You should see `Ada pays for shipping` and `Bo gets free shipping`. Add `make Order('Cy', 101)` to the end of the list. Which message appears for Cy?

## Start a project

**Using the playground?** Skip straight to [the shipping challenge](#the-next-five-minutes). You can finish it without creating a project.

**In a terminal**, start in your practice folder. Create a command-line project and run its greeting and test.

```bash
npx mamba init my-app
cd my-app
npm install
npm start
npm test -- --runInBand
```

Look for `Hello, world!` and a passing test. The [command line guide](/docs/basics/command-line/) explains what each file does. For a website or API, choose a [MambaScript template](/docs/basics/project-templates/). For a page that handles clicks, navigation and server requests together, try [Kofu](/ecosystem/kofujs/).

## Three ways to learn

- **Build a project** with the [course](/learn/). Begin with [Welcome to the New World](/learn/1-1-welcome-to-the-new-world/) or jump to [Mana Basics](/learn/3-1-mana-basics/) if you’ve programmed before.
- **Learn one feature** in the [docs](/docs/). Follow [values and types](/docs/basics/values-and-types/), [decisions](/docs/basics/if-unless-otherwise/), [functions](/docs/basics/functions-and-defaults/) and [loops](/docs/basics/forevery/) to revisit the shipping rule.
- **Work through exercises** in [Smooth MambaScript](/book/). Start at the [Foreword](/book/00-foreword/). Each chapter is a program. In chapters with exercises, try your answer before you reveal the solution.

## When something goes wrong

Read the first message and find the line it points to. If the cause is unclear, check the line just above it. An opening quote can change how the next line is read. Make one change, save and try again.

From the folder containing `hello.mamba`, run `npx mamba --strict -p hello.mamba` to check types and inspect the generated code without running it. [Work through a real type warning](/docs/reference/mambascript-guide/#diagnostics) or [look up a diagnostic code](/docs/reference/errors/).

## The next five minutes

The shop is lowering the cutoff to $50. Will an order of exactly $50 qualify? Use the program that takes numbers. The blueprint loop calls `order.freeShipping()`, and a number has no such method.

- **Browser** — Clear the [playground](/examples/playground/).
- **Terminal** — If you’re inside `my-app`, run `cd ..` to return to `mamba-practice`. Create an empty `shipping.mamba` there.

Copy the whole `shipping` function **and its loop** from [Check all three orders in one run](#check-all-three-orders-in-one-run) into your empty editor. Use `total >= 50` and `[49, 50, 51]`. Predict each charge. Press **Run** in the playground or save the file and run `npx mamba shipping.mamba` in `mamba-practice`. Look for `$5`, `free`, `free`.

Now change only `>=` to `>`. Which line will change? Run it again. You should see `$5`, `$5`, `free`. Only the $50 order changed. It meets “$50 or more” but falls short of “over $50”.

Next, try [Words instead of symbols](/docs/basics/words-instead-of-symbols/).
