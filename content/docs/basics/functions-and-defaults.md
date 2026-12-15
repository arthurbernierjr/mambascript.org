---
title: Functions and defaults
section: docs
tier: basics
description: Naming a piece of work so you can run it anywhere, giving it inputs with fallback values, getting a result back, and calling it without parentheses.
sessions: [3.2, 10.1, 11.2, 11.3]
go-deeper: ["YDKJS: Scope & Closures ch7 — https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch7.md", "MDN: Default parameters — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters", "Book: 03 Functions"]
---
# Functions and defaults

A potion costs five coins. A blank quantity on the order form means “send one.” A zero means “cancel this line.” Can you write one pricing rule that handles both orders?

```mamba
cost = (quantity = 1) -> quantity * 5
present cost(), cost(12), cost(0)
```

You get `5 60 0`. Change the default from one potion to three. Which price should change? Run the block again and look for `15 60 0`.

A **function** is a value you can call to do a job. The first line gives this function the name `cost`. The name `quantity` inside the parentheses is a **parameter**, a place for an input. The **argument** in `cost(12)` is the actual value you supply. The arrow points to the work the function does when you call it. The expression on the right gives the caller its result.

In this example the order form leaves out the argument for a blank quantity. An empty string would be a supplied value. If you’re reading text from a real form, decide how to handle blank text before you calculate a price.

## Syntax

| What you want | What to write |
|---|---|
| Name a function of two inputs | `add = (a, b) -> a + b` |
| Give the body several lines | End the first line with `->` and indent the work below it |
| Take no inputs | `hello = -> 'Welcome'` |
| Call with no arguments | `hello()` |
| Call with two arguments | `add 2, 3` or `add(2, 3)` |
| Choose a default | `(quantity = 1) -> quantity * 5` |
| Refer to an earlier parameter | `(base, bonus = base * 2) -> base + bonus` |
| Collect several arguments | `(items...) -> items.length` in [Rest and spread](/docs/basics/rest-and-spread/) |
| Unpack one record | `({name, level}) -> name` in [Destructuring](/docs/basics/destructuring/) |
| Leave early | `return value` gives back a value and `return` gives back `missing` |
| Call a function returned by another | `f(a)(b)` |
| Keep the surrounding receiver | `(n) => @price * n` in [Blueprints](/docs/basics/blueprints/) |

A parameter can carry a type. In `(n :: Number) :: Number -> n * 5`, the first `Number` describes the input and the second describes the result. These annotations help the compiler check your code. They don’t turn text into numbers.

> **If you already know JavaScript**, both MambaScript arrows can return a final expression implicitly. The `=>` form captures the surrounding `this` and still has its own `arguments`. A [JavaScript default parameter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters) leaves an explicit `null` alone. A MambaScript default applies to both `nothing` and `missing`.

## Examples

Run each block on its own. With MambaScript installed in your practice project, save a block as `prices.mamba` and run `npx mamba --strict prices.mamba`.

### Give the caller the result

A shopkeeper sees the right price in the terminal, but the receipt has no total. Find the last expression in each function before you run this example.

```mamba
showCost = (quantity :: Number = 1) ->
  present quantity * 5

cost = (quantity :: Number = 1) :: Number ->
  present "Packing #{quantity}"
  quantity * 5

receipt = showCost 12
present receipt
present cost() + cost(12)
```

```text
60
undefined
Packing 1
Packing 12
65
```

The first call prints 60. Its last expression is the call to `present`, which returns `missing`. That’s what goes into `receipt`, and Node displays it as `undefined`.

The second function prints a packing note and finishes with a calculation. The two calls give you numbers you can add. Try changing `receipt = showCost 12` to `receipt = cost 12`. Which line now prints the 60, the function or its caller?

### Pick a default that leaves real inputs alone

The guild usually pays a bonus worth twice the base reward. On training days the bonus is zero. Before running the next block, pair each call with the bonus you expect it to use.

```mamba
reward = (base :: Number, bonus :: Number = base * 2) :: Number ->
  base + bonus

present reward 3
forEvery extra in [missing, nothing, 0, 4]
  present extra, reward(3, extra)
```

```text
9
undefined 9
null 9
0 3
4 7
```

The first three calls use the default. It’s calculated for the current call, so `reward 5` would give you 15. The training day pays three coins. Changing the calculation to `base + (bonus or base * 2)` would silently give the trainee a bonus. The `or` operator falls back on zero too.

The same distinction matters for switches and text. A default preserves `no` and `''`. Try the empty label with both switch positions.

```mamba
tag = (text :: String = 'Potion', visible :: Boolean = yes) :: String ->
  return 'hidden' unless visible
  "[#{text}]"

present tag()
present tag '', yes
present tag '', no
present tag nothing, yes
```

Expect `[Potion]`, `[]`, `hidden` and `[Potion]`. The brackets make a deliberate empty label visible. Which argument would you use to keep the default text while turning visibility off?

### Exit early when the rest of the work no longer applies

A canceled order has no packing instructions. Use an early return to finish that case before you calculate a total.

```mamba
struct Order
  buyer :: String
  quantity :: Number

ticket = (order :: Order) :: String ->
  if order.quantity is 0
    return "Cancel #{order.buyer}"
  total = order.quantity * 5
  "Pack #{order.quantity} for #{order.buyer} at #{total} coins"

present ticket {buyer: 'Ava', quantity: 2}
present ticket {buyer: 'Bo', quantity: 0}
```

Ava gets `Pack 2 for Ava at 10 coins`. Bo gets `Cancel Bo`. The second call never reaches the multiplication. Try removing only the word `return`. The cancellation text is still in the file. Why does the caller receive packing instructions?

<span id="hand-over-the-spell-then-cast-it"></span>

### Pass a function now and call it later

Suppose every stall has a different price. Give a function the unit price and let it build a second function for that stall. Predict how many times you’ll see the word `Opening`.

```mamba
openStall = (price :: Number) ->
  present "Opening at #{price} coins"
  (quantity :: Number) :: Number -> price * quantity

potions = openStall 5
present typeof potions
present potions 3
present _.map [1, 3, 0], potions
present _.map [1, 3, 0], openStall(2)
```

You’ll see `Opening at 5 coins`, `function`, `15`, `[ 5, 15, 0 ]`, `Opening at 2 coins` and `[ 2, 6, 0 ]`. Each call to `openStall` runs the setup once. The returned function remembers that call’s price through a [closure](/docs/hard-parts/scope-and-closures/).

A function you give another function to call is a **callback**. Read the last two lines from the right. On the first line, `potions` already holds a function. On the next, `openStall(2)` runs immediately and gives back a function. Both times `_.map` receives something it can call once for each quantity.

What would `_.map` receive if you passed `potions(3)` instead? Check with `present typeof potions(3)`. The answer is `number`. The order has already been priced.

### Keep the right receiver with `=>`

A stall has a name on its sign. After a rename, the shop wants the existing label printer to pick up the new name. Compare this with the fixed price the previous callback remembered.

```mamba
stall =
  name: 'Ravens'
  makeLabel: ->
    (item :: String) :: String => "#{item} from #{@name}"

label = stall.makeLabel()
present _.map ['Tea', 'Cake'], label
stall.name = 'Owls'
present label 'Soup'
```

Expect `[ 'Tea from Ravens', 'Cake from Ravens' ]` and `Soup from Owls`. The object before the dot in `stall.makeLabel()` is the **receiver**. Inside that method, `@` refers to the stall. The returned function uses `=>` to keep the same receiver when someone else calls it. It looks up `@name` each time, so changing the sign changes the next label. The earlier price calculation only needed a local name and used `->`.

### Let two functions share a rule

The customer buys two teas, a cake and no soup. The receipt leaves off the quantity for the cake. Put the default in one place so an individual price check and a whole order agree.

```mamba
prices = {tea: 2, cake: 5, soup: 4}

lineTotal = (item :: String, quantity :: Number = 1) :: Number ->
  unless Object.hasOwn prices, item
    panic make Error "Unknown item #{item}"
  prices[item] * quantity

orderTotal = (lines) :: Number ->
  total = 0
  forEvery {item, quantity} in lines
    total += lineTotal item, quantity
  total

order = [{item: 'tea', quantity: 2}, {item: 'cake'}, {item: 'soup', quantity: 0}]
present lineTotal 'cake'
present orderTotal order
present orderTotal []
```

You get `5`, `9` and `0`. The loop pulls two fields out of each line. For cake the quantity is `missing`, so the default supplies one. For soup the quantity is zero. Delete just the soup quantity field and predict the new total.

You should see 13. Try changing the soup to an item outside the price list. The guard raises an error before the calculation. A default supplies an omitted choice. You still need to decide which items and quantities you accept from a customer.

### Why did the button stay active?

In the [workshop exercise](https://kofu.codecomeup.com/docs/actions/#workshop-signup), a button should pause while a request is in flight. Try building just the options object. Before running it, point to the closing parenthesis of the call that prepares the click handler. What happens when you leave it out?

```mamba
choose = (name) -> -> present name
busy = yes
first = {onclick: choose 'Sera', disabled: busy}
second = {onclick: choose('Sera'), disabled: busy}
third = {disabled: busy, onclick: choose 'Sera'}

showKeys = (options) -> present _.keys(options).sort().join ' '
showKeys options forEvery options in [first, second, third]
```

You should see `onclick` alone, then `disabled onclick` twice. In the first object, the call receives a second argument containing `disabled`. The function ignores that argument. Both later objects put the option on the button. Put a call with no parentheses last, or close the call before adding the next field. Try this while testing the sign-up button in [Barrier Magic](/learn/10-1-barrier-magic/).

### Who chooses the reserve?

In a fictional company there are 900 shares and a proposal to set aside another 100 for future hires. The first chart should show the starting position. Make the extra shares an optional argument.

```mamba
ownership = (held, issued, reserve = 0) ->
  100 * held / (issued + reserve)

present ownership 450, 900
present ownership 450, 900, 100
present ownership 450, 900, 0
```

You get `50`, `45` and `50`. In the second call the denominator counts 1,000 shares, including the proposed reserve. The third call explicitly requests zero extra shares. Try changing the default to 100. Which single result changes?

Here the reserve is a **share count**. In [The Noble Houses](/learn/11-2-the-noble-houses/), the optional argument is a **fraction** of a future total. What would passing 100 to that function mean?

### What did we assume about price?

A tutor who gets a free place still counts toward attendance. You need to tell an intentional price of zero apart from a price you left out. Use whole dollars here.

```mamba
annual = (people, monthly = 5) -> people * monthly * 12
present annual 5
present annual 5, 0
present annual 2, 5
```

Read the three results as annual rates at the current headcount. Five at the usual price gives `300`. Five free places give `0`. Two at five dollars give `120`. None of these lines establishes that you collected money.

Change the default to 6. Only the first answer moves, to `360`. Which call would you put beside a slide that promises a fixed five-dollar price, even if next year’s usual price changes? See [The Royal Court](/learn/11-3-the-royal-court/).

## Where it breaks

**An implicit call took too much of the line.** Find the argument to `square` in each expression.

```mamba
square = (n :: Number) :: Number -> n * n
present square 2 + 1
present square(2) + 1
present square 2 + square(3)
present square(2) + square(3)
```

The results are `9`, `5`, `121` and `13`. In the third line of output, the first call receives `2 + 9`. Close the parentheses around each argument when you want to add two answers. Likewise, `f a, g b, c` groups as `f(a, g(b, c))`. Write `f a, g(b), c` to give the outer function three arguments.

**I wanted to clear a field.** A default erases the distinction between `nothing` and an omitted value. Leave the parameter without a default when that difference carries meaning.

```mamba
changeTitle = (title) ->
  return 'keep' if arguments.length is 0
  return 'clear' if title is nothing
  return 'invalid' if title is missing
  "set #{title}"

present changeTitle()
present changeTitle nothing
present changeTitle missing
present changeTitle 'Sunrise'
```

You get `keep`, `clear`, `invalid` and `set Sunrise`. A call that supplies `missing` still supplied one argument. The first guard checks the actual count.

**My function returned an array of empty results.** A final loop can collect values. Add a bare `return` when you want the function to finish after printing.

```mamba
announce = (names :: String[]) ->
  forEvery name in names
    present "Welcome #{name}"
  return

present announce ['Ava']
```

Expect `Welcome Ava` and then `undefined`. Remove the last `return` and look for `[ undefined ]` on the second line.

**The function wasn’t ready.** A function assignment has to run before you use its value.

```mamba
attempt
  early()
onFail err
  present err.message

early = -> 'ready'
present typeof early
present early()
```

Node reports `early is not a function`, then prints `function` and `ready`. Read the name by itself to get the function. Include the parentheses for a call with no inputs.

**An update stayed inside one call.** A parameter named `score` gives the call its own local name even if the program already has a variable called `score`. Compare the two cases in [Variables and assignment](/docs/basics/variables-and-assignment/).

**A callback lost its receiver.** Change `=>` to `->` in the label printer. Who supplies `@` when the label is called by `_.map`? See [How `this` works](/docs/hard-parts/this/).

## In the course

- [3.2 Spell Crafting](/learn/3-2-spell-crafting/) covers functions, scope, closures and array methods.
- [3.14 The @ Rules](/learn/3-14-the-rules/) tests callbacks that keep a receiver.
- [4.3 The Listening Door](/learn/4-3-the-listening-door/) compares registering a function directly with calling a function to build middleware.

## Go deeper

- Kyle Simpson, You Don’t Know JS, Scope & Closures, chapter 7, [Using Closures](https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/scope-closures/ch7.md) (CC BY-NC-ND 4.0)
- [MDN on JavaScript default parameters](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters)
- [Smooth MambaScript, chapter 3, Functions](/book/03-functions/)
- [Implicit calls](/docs/fancy/implicit-calls/), [do](/docs/fancy/do/), [Scope and closures](/docs/hard-parts/scope-and-closures/) and [Everything is an expression](/docs/hard-parts/everything-is-an-expression/)
- Reference entries for [Program structure](/docs/reference/#program-structure) and [Destructuring defaults](/docs/reference/#destructuring-defaults)
