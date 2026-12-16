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

A player earns a gold badge. The console says “gold”, but the reward board says “undefined”. Both can be true. Try to spot the line that changed what the caller gets back.

```mamba
badgeFor = (wins) ->
  badge = if wins > 1 then "gold" otherwise "bronze"
  present badge

received = badgeFor 3
present "board received", received
```

The function prints `gold`. Its caller receives `missing`, displayed as `undefined`. Add an indented line containing just `badge` after `present badge` and run it again. This time the caller receives the badge. Keep that distinction in mind when you adapt your gatekeeper and build the reward board.

## The idea

Read a function from the bottom upward once. What does its last expression produce? If it's an `if`, examine both branches. If it's a loop, ask which values are collected. Then read forward, looking for early returns and **side effects** such as printing a line or changing a record. Keep separate notes for what the function does and what it returns.

For the reward checkpoint, assume completed quest counts start at zero. Zero earns “none”, one earns “bronze” and two or more earn “gold”. Predict the results of `reward(0)`, `reward(1)` and `reward(3)`.

Now imagine a function ending in a loop over `["Aria", "Bron", "Cy"]`. Its body makes the string `"reward: #{name}"` each time. Write down the entire list the caller receives. What changes if you add a bare `return` after the loop, indented to line up with `forEvery`?

## The demonstration

For each example, predict the result before you read the output. Start with the final expression of each function. The next example uses three different ways to choose a result.

### Reading laboratory: everything is an expression

An **expression** produces a value you can use. In `label = if won then "winner" otherwise "try again"`, the whole conditional produces one string. You can use `consider`, `attempt` and even loops in that same position. When the last expression in a function supplies the answer without a written `return`, that's an **implicit return**.

> **If you already know JavaScript:** JavaScript does not allow an `if` statement on the right of an assignment. MambaScript compiles `x = if c then a otherwise b` to an `if` that assigns in each branch (or a ternary), `x = consider …` to a `switch` inside an immediately-called function, and a loop in value position to a collecting function with an `accum$` array. A function implicitly returns its final expression. Finish with an explicit `return` when a trailing loop should run only for its side effects.

### Syntax

| Form | Meaning |
|---|---|
| `x = if c then a otherwise b` | the value of the branch that ran; `if` with no `otherwise` is `missing` when false |
| `x = consider v` + `when` lines | the value of the matching `when` body (or `otherwise`) |
| `x = attempt … onFail e …` | the value of the successful branch or the recovery branch |
| `x = (expr forEvery item in list when cond)` | a comprehension: the collected values |
| `x = (body while cond)`, loops in tail position | the collected body values |
| `f = -> … last` | a function returns its last expression |
| `return` on its own line | leave the function immediately with `missing` |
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
Prints `[ 2, 4, 6 ]`, `[ 10, 20 ]` and `[ 2, 1, 0 ]`. In `tens`, the indented loop is the final expression, so the caller receives its results as a list. The third shows that `while` collects too, and that the collected value is the body's last expression (`n -= 1` is worth the new `n`).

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
Prints `undefined` and `taken undefined`. In `quiet`, the loop still runs but nobody uses its products. The `:: ()` annotation says the function has no useful result. The bare `return` is what makes that happen.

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
Prints `coffee: in stock`, `bagel: sold out`, `soup*: only 2 left` and `bagel`. Why is the sold-out bagel on the board? Its price is below 3, so it passes the filter. It also matches both stock tests. The first match wins, so it says “sold out”. The `_.min` callback compares prices and returns the cheapest item to the caller.

### What a construct is worth

**`if` / `unless`.** The last expression of the branch that ran. With no `otherwise`, a skipped branch produces `missing`. That happens for a false `if` condition or a true `unless` condition. The postfix forms (`x if c`, `x unless c`) are the same `if` written after its body and are also expressions, though they read best as statements.

**`consider`.** The last expression of the `when` body that matched, or of `otherwise`. With no match and no `otherwise`, `missing`. Without a subject, each `when` is a boolean test and the first true one wins.

**`attempt`.** A successful `attempt` supplies its last expression. If it fails and `onFail` recovers, the handler supplies the result. The final expression of `regardless` is ignored. An explicit `return` or `panic` inside cleanup can still override the pending result.

**Loops.** `forEvery`, `while`, `until` and `loop` in value position collect the last expression of each iteration into a new array, skipping iterations that `keepGoing` past the end. A comprehension `(expr forEvery x in xs when c)` is this with the body written first. A loop in *statement* position (not the last line, not on the right of `=`) skips building an array, although the loop body still runs.

**Functions.** The last expression of the body. If the last line is an `if`, the return is pushed into each branch; if it is a loop, the loop is collected; if it is an assignment, the assigned value is returned; a final call passes its return value to the caller, even if that value is `missing`. `return` on its own line returns `missing`.

**Assignment.** The value assigned, which is why `a = b = 0` and `a = (b = 4) + 1` work. `x ?= v` and `x or= v` are expressions too.

**Blueprints and `do`.** `blueprint` is an expression worth the constructor (`Local = blueprint`), and `do ->` runs a block and is worth its result.

### What it compiles to

Save the menu example as `menu.mamba` and run `npx mamba -c -p menu.mamba` to inspect the output. Look for the `switch` that selects availability and the array named something like `accum$` that collects each description. In the first example, `safeParse` returns directly from the `try` or the `catch` block. Compare the generated code with the caller's result. See [Reading the compiled JavaScript](/docs/hard-parts/reading-the-compiled-javascript/) for more on the helpers.

### Check values and side effects separately

Compare `selectMessage` and `recordMessage`. Which function gives the caller a string? Which changes a list? Then predict how many foods will be served across all three calls to `serveMenu`. Look for `soup`, two welcomes and the final check.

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
panic 'expected no return value' unless serveMenu(['lettuce', 'soup']) is missing
serveMenu []
serveMenu ['lettuce']
panic 'filtered action changed' unless _.isEqual served, ['soup']
printFood = (food :: String) :: () -> present food
printFood food forEvery food in served when food isnt 'lettuce'
present if yes then 'welcome' otherwise 'wait'
unless yes then present 'wait' otherwise present 'welcome'
present 'ok: native-control'
```

![](checkpoint:native-control)

### Where it breaks

**A final loop can return a surprise.** Suppose you want a registry that tells you which names have signed up. Each assignment below produces `yes`. When the loop ends the function, those answers become a list. Compare what the caller receives when you move `registry` to the last line.

```mamba
setup = (names :: String[]) ->
  registry = {}
  forEvery name in names
    registry[name] = yes
present setup ['a', 'b']

setupRegistry = (names :: String[]) ->
  registry = {}
  forEvery name in names
    registry[name] = yes
  registry
present setupRegistry ['a', 'b']
```
Prints `[ true, true ]` and `{ a: true, b: true }`. The first version returns the collected `yes` values; the second says what it means.

**A function ending in `present` returns `missing`.** Printing is a side effect, so a helper that ends with `present …` returns `missing`, and so does a function ending in `return`. If a caller uses the value, put the value on the last line.

**`if` without `otherwise` is a legitimate value.** `x = if no then 1` leaves `x` as `missing`. Give the default branch a value, or use `x = (if c then 1) orElse fallback` when `missing` is the signal you want.

**Side effects run in reading order, including inside one expression.** `note(1) + note(2) * note(3)` reads the three calls left to right even though `*` is applied first. Chained comparisons read each operand once, in order. A default parameter expression runs only when the argument is `nothing` or `missing`.

**A labeled loop in value position is an object.** `rows: forEvery …` on the last line of a function is read as an object with a key `rows`, not a label, because that is what the syntax means in value position. Put a result line after a labeled loop that ends a function.

**A `bail` inside `consider` leaves the `consider`, not the loop.** Because `consider` compiles to a `switch`, `bail` is its `break`. Label the loop (`items: forEvery …`, `bail items`) to leave the loop from inside a `when`.

**The value of a `consider` with no match is `missing`, not an error.** Add an `otherwise` that panics when every case should be covered: `otherwise panic "unknown kind #{kind}"`.

**Watch for an unbraced record.** In `save name: n if ok`, the condition applies to the field value. MambaScript 2.0.3 reports MS2011 and a strict build stops. Use an indented `if ok` block to guard the whole call. For a short inline record, `save {name: n} if ok` works too.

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
# Read the condition at the end of the line.
present 'free shipping' if total > 100

# the plain form says the same thing
if total > 100
  present 'free shipping'
```

Change `total` to 100. Both messages should disappear. For a longer rule, an indented block makes it easier to see what the condition guards.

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

**A trailing condition can change just one field.** Do you want to save a record every time, leaving its name blank when the player isn't ready? Or should you skip the whole call? The first example below makes the condition part of the name. The second guards the call.

```mamba
save = (record) -> present record
ready = no
save name: ('x' if ready)
if ready
  save name: 'y'
present 'done'
```
It prints `{ name: undefined }` and then `done`. The parentheses make the first call intentional. The second call runs only when `ready` is true. Take the parentheses off the first field and version 2.0.3 reports MS2011. A strict build stops so you can decide which behavior you meant.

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

**Use a block for a key-value loop.** Both parsers reject `(key forEvery key, value of inventory)` (MS1121 with the fast parser, MS1900 with PEG), because a trailing key-value loop would be ambiguous with a comprehension over values.
Write the loop as a block when you walk an object's keys and want to collect them.

### Checkpoint: expression-rewards

Check your three reward predictions and the list of names from the start of the lesson. Then follow two calls to `safe`. Will an empty list and a malformed string take the same branch? Count how many cleanup markers you expect.

```mamba run=expression-rewards
reward = (count :: Int) :: String ->
  consider count
    when 0 then 'none'
    when 1 then 'bronze'
    otherwise 'gold'
tiers = [reward(0), reward(1), reward 3]
present tiers.join ', '
panic 'wrong branches' unless _.isEqual tiers, ['none', 'bronze', 'gold']
lines = (names :: String[]) :: String[] ->
  forEvery name in names
    "reward: #{name}"
roster = lines ['Aria', 'Bron', 'Cy']
present roster.join ' | '
panic 'loop did not collect' unless _.isEqual roster, ['reward: Aria', 'reward: Bron', 'reward: Cy']
cleanup = []
safe = (text :: String) ->
  attempt
    {ok: yes, value: JSON.parse text}
  onFail error
    {ok: no, message: error.message}
  regardless
    cleanup.push 'checked'
empty = safe '[]'
invalid = safe '{bad'
panic 'empty list rejected' unless empty.ok and _.isEqual empty.value, []
panic 'failure disguised' unless invalid.ok is no and invalid.message.length > 0
panic 'cleanup count' unless _.isEqual cleanup, ['checked', 'checked']
present empty.ok, invalid.ok, cleanup
present 'ok: expression-rewards'
```

![](checkpoint:expression-rewards)

## Where it breaks

The checkpoint checks JSON syntax. Try `safe('{}')`. Parsing succeeds because an empty record is valid JSON. A board needs a **list** of quests, so test `Array.isArray` on the parsed value before declaring success. A second trap is an empty list. It is valid input even though it has no quests. Don't let a fallback turn a failed parse into a successful empty board.

## Your turn

Create `reward-board.mamba`. Try three small changes before you build the board.

1. Stay in `mamba-fundamentals`. Copy your gatekeeper function and its tests from 3.7 into a fresh file. Use an `if` expression to choose an explanation from a decision's `allowed` and `reason` fields. Replay the same cases and compare every explanation.
2. Write `badge difficulty` using `consider`. Let `"easy"` earn `"bronze"`, `"hard"` earn `"gold"` and any other label earn `"unknown"`.
3. Adapt `safe` to accept only lists. Use `panic "expected a list" unless Array.isArray quests` inside `attempt`. Return `{ok: yes, value: quests}` or `{ok: no, message: error.message}`. The caller can check `ok` before using the result.

Run `mamba --strict reward-board.mamba` after each change. If you're using a local install, prefix the command with `npx`. Test `'[]'`, `'{}'` and `'['`. Only the first should succeed.

## The quest

Start with these quests and use `JSON.stringify quests` to make input for the parser.

```mamba
quests = [
  {title: "Map", difficulty: "easy", completed: yes}
  {title: "Bridge", difficulty: "hard", completed: no}
  {title: "Cave", difficulty: "legendary", completed: yes}
]
```

Check that each item is a record with a string `title`, a string `difficulty` and a boolean `completed`. Reject a missing field with a helpful message. A new difficulty is valid text, so it goes to your fallback badge.

Build three versions. Use the same `line quest` helper in all of them.

1. In `board quests`, collect one line per completed quest with a filtered comprehension. Expect `["Map: bronze", "Cave: unknown"]`. Where did Bridge go?
2. In `boardLoop quests`, end with an indented `forEvery` loop. Try `keepGoing unless quest.completed` before making each line. Check `_.isEqual board(quests), boardLoop(quests)` for the sample, an empty list and just the first quest.
3. In `printBoard quests`, print each selected line. End the function with a bare `return` aligned with the loop. Check `printBoard(quests) is missing` and explain why a caller can't use that result as a list.

Keep the malformed input and wrong-shape checks alongside those examples. Finish by comparing one Arena helper before and after a refactor. For a renderer, check the screen as well as what the function returns. Rebuild the game before you replay it.

## Side quests

Read [Everything is an expression](/docs/hard-parts/everything-is-an-expression/), [Postfix forms](/docs/fancy/postfix-forms/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

### Recover from a failure without disguising it

Read [attempt, onFail, regardless and panic](/docs/basics/attempt-onfail/). Add a cleanup trace to your board parser. Test a valid empty list, malformed JSON, an empty record and a list containing a bad item. Assert that the trace gains one entry after each call, even on failure.

Predict both the returned record and the trace before running each case. Do not place a `return` or another `panic` inside cleanup: that can replace the value or failure you meant the caller to receive. As an extension, write a caller that deliberately re-raises the failure instead of converting it to data, and explain which boundary owns recovery. Keep this experiment separate from the accepted parser so its expected failure does not stop the normal checkpoint.

## Before next session

The menu example uses a filtered comprehension to teach collection as an expression. In ordinary data queries you can use `selected = _.filter menu, (item) -> item.stock > 0 or item.price < 3`, then `_.map selected, describe`. The `_.min` call uses a callback, not a property string. The print-food loop instead performs one action: a named `printFood` function, one `forEvery` line and a meaningful `when` filter. An empty menu prints no food lines.

Point to the returned value in every branch without running the file. Explain why a final log call is not the value it displays. Save both the collecting and side-effect variants, with a comment at each call explaining which contract the caller expects. The next session uses that collecting behavior to describe ranges and slices.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
