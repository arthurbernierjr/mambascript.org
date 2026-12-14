---
title: Everything Is an Expression
subtitle: if, consider and attempt as values; loops that collect; implicit return
hook: "A branch has a value, a loop hands back a list, and the last line of a function is what it returns: the rule that removes half the plumbing."
read: 55
artifact: "reward-board.mamba: expression-oriented rewards with checked branch coverage"
docs:
  - /docs/hard-parts/everything-is-an-expression/
  - /docs/fancy/postfix-forms/
  - /docs/basics/attempt-onfail/
say:
  - "Read a function from the bottom upward once."
  - "An expression-valued attempt returns the successful branch or recovery branch; regardless performs cleanup."
---

## The hook

Your gatekeeper currently assigns an answer inside several branches. Nothing is wrong with that, but the answer is spread across the room. Today you make the branch itself the answer. The reward board becomes a small set of functions that describe values: a badge, a category, a recovery result and a list of messages. The danger is just as concrete. When the last line changes, the returned value can change too. You will make that rule visible before a harmless logging line turns a working function into a machine that returns missing.

## The idea

Read a function from the bottom upward once. What does its last expression produce? If it is an if, examine both branches. If it is a loop, ask which values are collected. If it is a call, inspect what the called function returns rather than what it prints. Now read the function forward and identify its side effects. Result and side effect are separate columns. A function can update a record and return a list; a function can print a reward and return missing. Concise source is useful only when both columns are intentional.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Before running the lab, draw a table for reward(0), reward(1) and reward(3). Then trace a function whose last expression is a loop over three names. Predict both the three strings and the outer array. Finally add a bare return after the loop on paper and predict the new result. Nothing about the loop body changed; only the position of its value changed. That is the entire experiment.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: everything is an expression

In many languages a program is made of two kinds of thing: *statements*, which do something (an `if`, a loop, a `try`), and *expressions*, which are worth something (`2 + 2`, a function call). MambaScript lets you use many control structures as expressions. An `if` is worth the branch that ran; a `consider` is worth its matching `when`; an `attempt` is worth whichever of its blocks finished; a loop is worth the list of its body's values; and a function is worth its last line, so `return` is rarely written. This removes a whole category of temporary variables and makes a function read as a description of its answer. It also has a few consequences you must know, because a loop that quietly builds a list, or a `return` that is quietly missing, will surprise you until you do.

> **If you already know JavaScript:** JavaScript does not allow an `if` statement on the right of an assignment. MambaScript compiles `x = if c then a otherwise b` to an `if` that assigns in each branch (or a ternary), `x = consider …` to a `switch` inside an immediately-called function, and a loop in value position to a collecting function with an `accum$` array. A function implicitly returns its final expression. Finish with an explicit `return` when a trailing loop should run only for its side effects.

### Syntax

| Form | Meaning |
|---|---|
| `x = if c then a otherwise b` | the value of the branch that ran; `if` with no `otherwise` is `missing` when false |
| `x = consider v` + `when` lines | the value of the matching `when` body (or `otherwise`) |
| `x = attempt … onFail e …` | the last expression of the block that finished |
| `x = (expr forEvery item in list when cond)` | a comprehension: the collected values |
| `x = (body while cond)`, loops in tail position | the collected body values |
| `f = -> … last` | a function returns its last expression |
| `return` on its own line | return `missing` and stop collecting |
| `a = (b = 4) + 1` | assignment is an expression worth the assigned value |
| `do -> …` | run a block as a value |

### Examples

```mamba
# if, consider and attempt as values
grade = (score :: Number) :: String ->
  if score >= 90 then 'A' otherwise if score >= 80 then 'B' otherwise 'C'

sizeOf = (n :: Number) :: String ->
  consider n
    when 0 then 'none'
    when 1, 2 then 'few'
    otherwise 'many'

safeParse = (text :: String) ->
  attempt
    JSON.parse text
  onFail
    'invalid'

present grade(95), grade(85), grade 10
present sizeOf(0), sizeOf(2), sizeOf 7
present safeParse('{"ok":1}'), safeParse '{nope'
```
Prints `A B C`, `none few many` and `{ ok: 1 } invalid`. None of the three functions says `return`, and none needs a temporary to hold the answer.

```mamba
# a loop used as a value collects its body
doubled = (n * 2 forEvery n in [1, 2, 3])
present doubled

tens = (xs :: Number[]) :: Number[] ->
  forEvery x in xs
    x * 10
present tens [1, 2]

countdown = (n :: Int) :: Int[] ->
  while n > 0
    n -= 1
present countdown 3
```
Prints `[ 2, 4, 6 ]`, `[ 10, 20 ]` and `[ 2, 1, 0 ]`. The second function has no comprehension syntax at all; the loop is simply its last line, so its values are returned. The third shows that `while` collects too, and that the collected value is the body's last expression (`n -= 1` is worth the new `n`).

```mamba
# an explicit return turns collecting off; an if that is not taken is worth missing
quiet = (xs :: Number[]) :: () ->
  forEvery x in xs
    x * 10
  return
present quiet [1, 2]

maybe = (flag :: Boolean) :: String? -> if flag then 'taken'
present maybe(yes), maybe no
```
Prints `undefined` and `taken undefined`.

```mamba
# assignment is an expression and side effects happen in reading order
b = 0
a = (b = 4) + 1
present a, b
i = 1
present i++, ++i, i += 2
trail = []
note = (v :: Number) :: Number ->
  trail.push v
  v
total = note(1) + note(2) * note 3
present total, trail
```
Prints `5 4`, `1 3 5` and `7 [ 1, 2, 3 ]`.

```mamba
# a realistic one: a menu board computes every line as a value
struct Item
  name :: String
  price :: Float
  stock :: Int

menu = [
  {name: 'coffee', price: 3.5, stock: 12}
  {name: 'bagel', price: 2.75, stock: 0}
  {name: 'soup', price: 6, stock: 2}
]

describe = (item :: Item) :: String ->
  availability = consider
    when item.stock is 0 then 'sold out'
    when item.stock < 3 then "only #{item.stock} left"
    otherwise 'in stock'
  badge = if item.price >= 5 then '*' otherwise ''
  "#{item.name}#{badge}: #{availability}"

board = (describe item forEvery item in menu when item.stock > 0 or item.price < 3)
present board.join '\n'
cheapest = _.min menu, (item :: Item) -> item.price
present cheapest.name
```
Prints `coffee: in stock`, `bagel: sold out`, `soup*: only 2 left` and `bagel`. Every variable in `describe` is assigned from a construct that would be a statement elsewhere; `_.min` uses the supplied callback to compare prices.

### What a construct is worth

**`if` / `unless`.** The last expression of the branch that ran. With no `otherwise`, a skipped branch produces `missing`. That happens for a false `if` condition or a true `unless` condition. The postfix forms (`x if c`, `x unless c`) are the same `if` written after its body and are also expressions, though they read best as statements.

**`consider`.** The last expression of the `when` body that matched, or of `otherwise`. With no match and no `otherwise`, `missing`. Without a subject, each `when` is a boolean test and the first true one wins.

**`attempt`.** The last expression of the attempt block if it finished, otherwise of the `onFail` block. `regardless` runs but is never the value.

**Loops.** `forEvery`, `while`, `until` and `loop` in value position collect the last expression of each iteration into a new array, skipping iterations that `keepGoing` past the end. A comprehension `(expr forEvery x in xs when c)` is this with the body written first. A loop in *statement* position (not the last line, not on the right of `=`) skips building an array, although the loop body still runs.

**Functions.** The last expression of the body. If the last line is an `if`, the return is pushed into each branch; if it is a loop, the loop is collected; if it is an assignment, the assigned value is returned; if it is a call to something that returns nothing, so does the function. `return` on its own line returns `missing`.

**Assignment.** The value assigned, which is why `a = b = 0` and `a = (b = 4) + 1` work. `x ?= v` and `x or= v` are expressions too.

**Blueprints and `do`.** `blueprint` is an expression worth the constructor (`Local = blueprint`), and `do ->` runs a block and is worth its result.

### What it compiles to

Reading the output of `mamba -c -p` makes the rules concrete. A function ending in `if` becomes an `if` with a `return` in each branch. A `consider` on the right of `=` becomes a `switch` inside a function that is called immediately, with `return` in each case. A collected loop becomes a function taking an `accum$` array, pushing each body value and returning the array; the comprehension and the tail-position loop produce the same code. An `attempt` as a value becomes `try`/`catch` with the assignment duplicated in both blocks. None of this costs anything you would not have written by hand, and when a `waitForIt` is inside, the wrapping function becomes `async` and is awaited. See [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) for the helpers' names.

### Check the concise forms, not just their spelling

A conditional expression selects a value; it does not print a bare string. This checkpoint exercises both boolean inputs. The filtered action loop uses a named function so the work and the selection rule each have one job. Its assertions cover one matching item, one excluded item and no input. The function ends with a bare `return` because its contract is to perform actions, not expose the loop’s collected results.

```mamba run=native-control
selectMessage = (cool :: Boolean) :: String -> if cool then 'welcome' otherwise 'wait'
trace :: String[] = []
recordMessage = (cool :: Boolean) :: () ->
  unless cool then trace.push 'wait' otherwise trace.push 'welcome'
  return
recordMessage yes
recordMessage no
panic 'branch values changed' unless selectMessage(yes) is 'welcome' and selectMessage(no) is 'wait'
panic 'branch actions changed' unless _.isEqual trace, ['welcome', 'wait']
served :: String[] = []
serveFood = (food :: String) :: () ->
  served.push food
  return
serveMenu = (foods :: String[]) :: () ->
  serveFood food forEvery food in foods when food isnt 'lettuce'
  return
serveMenu ['lettuce', 'soup']
serveMenu []
serveMenu ['lettuce']
panic 'filtered action changed' unless _.isEqual served, ['soup']
printFood = (food :: String) :: () -> present food
printFood food forEvery food in served when food isnt 'lettuce'
present if yes then 'welcome' otherwise 'wait'
unless yes then present 'wait' otherwise present 'welcome'
present 'ok: native-control'
```

### Where it breaks

**A function that ends in a loop returns a list you did not ask for.** Event handlers, setup functions and test bodies often end with a loop; each one builds and returns an array. The extra array takes memory and some test runners reject unexpected return values. A generator can expose that array in its final `done: true` result, separate from the items it yields. End the function with `return` when the loop's values are not the answer.

```mamba
setup = (names :: String[]) ->
  registry = {}
  forEvery name in names
    registry[name] = yes
present setup ['a', 'b']

setupQuiet = (names :: String[]) ->
  registry = {}
  forEvery name in names
    registry[name] = yes
  registry
present setupQuiet ['a', 'b']
```
Prints `[ true, true ]` and `{ a: true, b: true }`. The first version returns the collected `yes` values; the second says what it means.

**A function whose last line prints returns `missing`.** `present` returns nothing, so a helper that ends with `present …` returns `missing`, and so does a function ending in `return`. If a caller uses the value, put the value on the last line.

**`if` without `otherwise` is a legitimate value.** `x = if no then 1` leaves `x` as `missing`. Give the default branch a value, or use `x = (if c then 1) ? fallback` when `missing` is the signal you want.

**Side effects run in reading order, including inside one expression.** `note(1) + note(2) * note(3)` reads the three calls left to right even though `*` is applied first. Chained comparisons read each operand once, in order. A default parameter expression runs only when the argument is `nothing` or `missing`.

**A labeled loop in value position is an object.** `rows: forEvery …` on the last line of a function is read as an object with a key `rows`, not a label, because that is what the syntax means in value position. Put a result line after a labeled loop that ends a function.

**A `bail` inside `consider` leaves the `consider`, not the loop.** Because `consider` compiles to a `switch`, `bail` is its `break`. Label the loop (`items: forEvery …`, `bail items`) to leave the loop from inside a `when`.

**The value of a `consider` with no match is `missing`, not an error.** Add an `otherwise` that panics when every case should be covered: `otherwise panic "unknown kind #{kind}"`.

**Postfix forms bind to the nearest value, not the whole statement, after an implicit object.** `save name: n if ok` makes the `if` part of the value of `name`. Use an indented `if ok` block to guard the whole call. For a short inline record, `save {name: n} if ok` works too.

### Reading laboratory: postfix forms

A *postfix form* puts the action first and the condition or the loop after it: `save order if order.paid`
instead of a two-line `if` with an indented body. MambaScript lets `if`, `unless`, `while`, `until` and
`forEvery` all trail a statement this way. One trailing condition on a short line reads like speech. Two
trailing conditions, or a trailing condition after an object written without braces, read like a riddle,
and the compiler answers the riddle differently from the way you probably read it.

> **If you already know JavaScript:** `go() if ready` is `if (ready) go();`, and `x += 1 while x < 5` is a
> `while` loop whose body is the statement in front of it. There is no JavaScript equivalent to the trailing
> form itself; the compiler produces the ordinary statement.

### Syntax

| Form | Meaning |
|---|---|
| `action if condition` | run `action` only when `condition` is true |
| `action unless condition` | run `action` only when `condition` is false |
| `action while condition` | repeat `action` as long as `condition` holds (tested first) |
| `action until condition` | repeat `action` until `condition` becomes true |
| `action forEvery item in list` | run `action` once per item; `when` may follow to filter |
| `return value if condition`, `bail if …`, `keepGoing unless …` | the control words take a trailing condition too |
| `(value if condition)` | used as a value: `value`, or `missing` when the condition fails |

A trailing `if` has no `otherwise`. When you need both branches on one line, write the prefix form:
`label = if n > 3 then 'big' otherwise 'small'`.

### Readable alternative

The plain form is the block: condition first, body indented. It is what you write when the line is long,
when the condition has an `and` or an `or` in it, or when a second reader will have to find the condition.

```mamba
total = 120
# fancy: postfix-forms: the if trails the statement it guards (https://mambascript.org/docs/fancy/postfix-forms)
present 'free shipping' if total > 100

# the plain form says the same thing
if total > 100
  present 'free shipping'
```

The agent skill writes the comment above exactly as shown whenever it uses a trailing form that is not a
single short `if` or `unless`.

### Examples

```mamba
ready = yes
paused = no
present 'tick' if ready
present 'this line never prints' unless ready
present 'still going' unless paused
```
It prints `tick` and then `still going`: the middle line is skipped because `ready` is already true.

```mamba
countdown = 5
countdown -= 1 while countdown > 2
level = 10
level -= 1 until level is 7
present [countdown, level]
```
It prints `[ 2, 7 ]`. The condition is tested before every repeat, so a `while` whose condition is false
from the start runs its action zero times.

```mamba
menu :: String[] = ['rice', 'cheese', 'beans']
printFood = (food :: String) :: () -> present food.toUpperCase()
printFood food forEvery food in menu when food isnt 'cheese'
```
It prints `RICE` and `BEANS`. The `when` filter rides along with the trailing loop, and the loop variable
`food` still belongs to the enclosing function. Avoid relying on its value after the loop.

```mamba
shippingFor = (order) ->
  return 0 if order.total > 100
  return 5 if order.country is 'US'
  15

orders = [
  {customer: 'Ada', total: 120, country: 'US'}
  {customer: 'Bo', total: 40, country: 'US'}
  {customer: 'Cy', total: 60, country: 'NG'}
]
printShipping = (order) -> present "#{order.customer} pays #{shippingFor order} for shipping"
printShipping order forEvery order in orders
```
It prints `Ada pays 0 for shipping`, `Bo pays 5 for shipping` and `Cy pays 15 for shipping`. Early
returns guarded by a trailing `if` are the most common postfix form in real programs: each line is one rule,
read top to bottom, and the last line is what happens when no rule matched.

### Where it breaks

**Stacked conditions apply from the last one inward.** `out.push 'b' if yes unless yes` does not test the
two conditions left to right. The compiler wraps the statement in the *last* condition first, then the
one before it, so the line means "unless yes, then if yes, push". That happens to give the same answer here,
but with side effects in the conditions the order matters, and nobody can read it at a glance. The style
guide forbids stacking; use `and`.

```mamba
out = []
out.push 'a' if yes if yes
out.push 'b' if yes unless yes
out.push 'c' if yes and not no
present out
```
It prints `[ 'a', 'c' ]`. The third push combines two tests with `and`. Its condition succeeds, while the second push is skipped.

**A trailing `if` after a brace-less object binds to the last value, not to the call.** This is the trap
that bites Express code: `res.json msg: 'nope' unless ok` always responds. The object `msg: 'nope'` has no
braces, so the compiler reads `'nope' unless ok` as the value of `msg`, and the call runs every time with
either `'nope'` or `missing` inside. Braces make the object one unit, and then the condition guards the
whole statement.

```mamba
save = (record) -> present record
ready = no
save name: ('x' if ready)
if ready
  save name: 'y'
present 'done'
```
It prints `{ name: undefined }` and then `done`. The parentheses make the first call intentional. The second call runs only when `ready` is true. Take the parentheses off the first field and the 2.0.2 candidate reports MS2011. A strict build stops so you can decide which behavior you meant.

**A trailing `if` has no `otherwise`.** `present 'x' if yes otherwise 'y'` is a syntax error (`otherwise cannot be
used here`). Either the prefix form with `then`, or two lines.

```mamba
n = 7
size = if n > 3 then 'big' otherwise 'small'
present size
```
It prints `big`.

**A trailing `if` can skip the assignment entirely.** If `w` is new, `w = 'big' if n > 50` leaves it `missing` when the
test fails. If `w` already had a value, it keeps that value. When the variable must always hold
something, give it the other branch.

```mamba
n = 7
w = 'big' if n > 50
present w
w = if n > 50 then 'big' otherwise 'not big'
present w
```
It prints `undefined` and then `not big`.

**A trailing `of` loop is a statement, never a value.** `(key forEvery key, value of inventory)` is
rejected (MS1121), because a trailing key-value loop would be ambiguous with a comprehension over values.
Write the loop as a block when you walk an object's keys and want to collect them.

### Checkpoint: expression-rewards

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=expression-rewards
reward = (count :: Int) :: String ->
  consider count
    when 0 then 'none'
    when 1 then 'bronze'
    otherwise 'gold'
panic 'wrong branches' unless [reward(0), reward(1), reward 3].join(',') is 'none,bronze,gold'
lines = (names :: String[]) :: String[] ->
  forEvery name in names
    "reward: #{name}"
panic 'loop did not collect' unless lines(['Aria', 'Bron']).join('|') is 'reward: Aria|reward: Bron'
safe = (text :: String) ->
  attempt
    {ok: yes, value: JSON.parse text}
  onFail error
    {ok: no, message: error.message}
panic 'failure disguised' unless safe('{bad').ok is no
present 'ok: expression-rewards'
```

## Where it breaks

An `if` expression without `otherwise` yields `missing` when its condition fails. A recovery function can return an Error object as data by accident when the intended behavior was to throw it. A trailing loop can allocate an array of results even when the caller only wanted side effects. And regardless is cleanup, not a replacement result. When debugging, inspect typeof, Array.isArray and the actual returned value at the caller. Avoid adding fallback strings until you know which branch stopped producing the intended result.

## Your turn

Refactor the gatekeeper explanation into an if expression and compare every existing test result before and after. Then write a category function with consider, including a fallback for an unknown category. Finally write a guarded JSON parser returning a tagged success or failure record. Do not let malformed text masquerade as an empty successful record. The caller should be able to distinguish these outcomes by one explicit field.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Build a reward board from a mix of finished and unfinished quests. Each record has `title`, `difficulty` and `completed` fields. A badge function returns a string for every accepted difficulty; an unknown difficulty returns a clearly named fallback. A comprehension keeps completed quests and collects their display lines. A parser accepts a JSON representation and returns either a usable list or a failure record with a message. Keep parsing failure distinct from a valid empty list. In a second version, replace the comprehension with a tail-position forEvery loop and prove the collected values are identical. In a third version, print each line and deliberately return missing. Document why that third function has a different contract even though its visible output looks similar. Your evidence must include the empty input, one completed quest, mixed completion states, an unknown difficulty and malformed JSON. End with a before-and-after diff of one arena helper; review every final expression before accepting it.

## Side quests

Read [Everything is an expression](/docs/hard-parts/everything-is-an-expression/), [Postfix forms](/docs/fancy/postfix-forms/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

### Recover from a failure without disguising it

Read [attempt, onFail, regardless and panic](/docs/basics/attempt-onfail/), then extend your guarded JSON parser with a cleanup trace. Test three inputs: a valid empty list, malformed JSON and valid JSON with the wrong shape. Use `panic` to reject the wrong shape after parsing succeeds; let `onFail` produce a failure record with a message. The empty list must remain a successful value. Append one cleanup marker inside `regardless` and assert that it appears exactly once for every invocation, whichever branch ran.

Predict both the returned record and the trace before running each case. Do not place a `return` or another `panic` inside cleanup: that can replace the value or failure you meant the caller to receive. As an extension, write a caller that deliberately re-raises the failure instead of converting it to data, and explain which boundary owns recovery. Keep this experiment separate from the accepted parser so its expected failure does not stop the normal checkpoint.

## Before next session

The menu example uses a filtered comprehension to teach collection as an expression. In ordinary data queries you can use `selected = _.filter menu, (item) -> item.stock > 0 or item.price < 3`, then `_.map selected, describe`. The `_.min` call uses a callback, not a property string. The print-food loop instead performs one action: a named `printFood` function, one `forEvery` line and a meaningful `when` filter. An empty menu prints no food lines.

Point to the returned value in every branch without running the file. Explain why a final log call is not the value it displays. Save both the collecting and side-effect variants, with a comment at each call explaining which contract the caller expects. The next session uses that collecting behavior to describe ranges and slices.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
