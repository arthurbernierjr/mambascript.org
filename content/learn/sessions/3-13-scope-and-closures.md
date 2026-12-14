---
title: Scope and Closures
subtitle: Variable declarations, hoisting and loop closures in MambaScript
hook: "Where a name lives, why a loop's closures share it, and the one-word fix (do) when they should not."
read: 55
artifact: "closure-lab.mamba: independent counters and captured menu actions"
docs:
  - /docs/hard-parts/scope-and-closures/
  - /docs/basics/variables-and-assignment/
  - /docs/fancy/do/
say:
  - "Lexical scope determines where a name resolves."
  - "A closure keeps access to a binding, not a frozen snapshot; create a separate binding when each callback needs its own value."
---

## The hook

Every button in your arena menu announces the same final index. The labels are different, so the display is not the problem. You stored functions while a loop was running, then called them after it finished. Those functions retained access to a binding, not a frozen photograph of its value. Today you make that distinction concrete with counters, factories and captured callbacks. No hand-waving about magic memory: you will draw the actual function boundaries and name the variable each callback reads.

## The idea

Lexical scope determines where a name resolves. The time of the call determines what value that binding currently holds. A closure combines those facts: it retains access to an enclosing binding after the outer call has returned. A fresh call creates fresh local bindings, so two counters from the same factory can remain independent. A loop does not create that fresh function scope by itself. `do` creates an immediate call, and a parameter in that call gives each stored callback its own binding.

Before opening the reference laboratory, make the prediction below in your own notes. Keep the prediction when it is wrong and add the correction beside it. A corrected prediction is evidence of a changed model; replacing it with the answer hides the part you need to practice.

Write down the outputs of two calls to counter A, one call to counter B and another call to A. Then predict callbacks created in a loop before any of them execute. Draw a single counter binding for the broken version and a separate parameter binding for each repaired version. Change the captured object’s property after creation and predict whether the callback sees the mutation. Capturing a reference is not deep cloning the referenced value.

## The demonstration

The following reading laboratory brings the relevant language rules and complete examples into one place. Work through one example at a time. For each, identify its inputs, the value it returns and any state it changes. The linked reference pages in Side quests remain available when you need a shorter lookup later.

### Reading laboratory: scope and closures

A *scope* is the region of a program where a name means something. In MambaScript every function is a scope, and a new local name belongs to that function throughout its body. Assigning to an existing enclosing name updates that binding instead. A *closure* is what you get when a function is written inside another function and then outlives it: the inner function keeps the names it could see, with their current values, for as long as it exists. Almost every bug that feels like "the variable changed when I was not looking" is a scope question, and almost every elegant trick with a function that remembers something is a closure.

> **If you already know JavaScript:** every MambaScript variable compiles to a `var` hoisted to the top of the nearest function; there is no `let`, `const`, block scope or temporal dead zone, and a first assignment is the declaration. Closures, `this`-free lexical lookup and the loop-closure problem work exactly as in JavaScript; `do (x) ->` is the IIFE that fixes the loop case.

### Syntax

| Form | Meaning |
|---|---|
| `name = value` | a fresh name belongs to this function. An existing outer binding is reused |
| `(param) -> …` | a parameter is a name local to the function, even when an outer name matches |
| `outer = -> inner = -> …` | the inner function sees every name of `outer`, and of the file around it |
| `do -> …` | run a function immediately: a scope that leaks nothing |
| `do (x) -> …` | the same, but with `x` copied into the new scope (the per-iteration fix) |
| `do (x = 'shadow') -> …` | shadow an outer `x` on purpose with a fresh value |
| `globalThis.name` | the one object every scope can reach; file-level names are not on it |

### Examples

```mamba
# the simplest closure: a function that remembers a count nobody else can touch
makeCounter = ->
  count = 0
  -> count += 1

next = makeCounter()
next()
next()
present next()
present typeof count
```
Prints `3` and then `undefined`: `count` lives on inside `next`, but no name outside `makeCounter` can reach it.

```mamba
# lexical scope: a function sees the names around where it was WRITTEN, not where it is called
setting = 'outer'
read = -> setting
callFromElsewhere = (setting :: String) ->
  read()
present callFromElsewhere 'inner'
```
Prints `outer`. `read` was written next to the file-level `setting`, and that is the only `setting` it will ever see.

```mamba
# shadowing happens through parameters, never through assignment
amount = 10
double = (amount :: Number) :: Number ->
  amount = amount * 2
  amount
present double 4
present amount

total = 1
bump = -> total = total + 10
bump()
present total
```
Prints `8`, `10` and then `11`. The parameter `amount` is a new name, so the outer one is untouched; the assignment inside `bump` finds the existing `total` and writes to it.

```mamba
# the module pattern: a factory returns an API object over hidden state
makeGuild = (name :: String) ->
  members = []
  gold = 0
  join: (hero) ->
    members.push hero
    members.length
  earn: (amount :: Number) :: Number -> gold += amount
  report: -> "#{name}: #{members.length} members, #{gold} gold"

ravens = makeGuild 'Ravens'
ravens.join 'Sera'
ravens.join 'Bran'
ravens.earn 40
present ravens.report()
present ravens.members
```
Prints `Ravens: 2 members, 40 gold` and then `undefined`: the three methods share one `members` and one `gold`, and neither is a property anyone can read from outside.

```mamba
# a singleton is the same factory run once with do
Registry = do ->
  entries = make Map
  register: (key, value) ->
    entries.set key, value
    value
  lookup: (key) -> entries.get key
  count: -> entries.size

Registry.register 'sword', 12
Registry.register 'shield', 8
present Registry.lookup 'shield'
present Registry.count()
present typeof entries
```
Prints `8`, `2` and `undefined`. `do ->` runs the function on the spot, hands back the object, and takes `entries` with it.

### How scope is decided

Scope is settled when the program is compiled, not when it runs. The compiler walks each function, collects every name that is assigned anywhere inside it (including inside an `if`, a loop or an `attempt`), and declares all of them at the top of that function. Two consequences follow, and both are visible if you compile a file with `mamba -c -p`:

1. **There is one kind of variable.** You never write a declaration keyword. The first assignment to a name that no enclosing function already has is the declaration; every later assignment, in the same function or in a nested one, is a plain write to that same variable.
2. **Lookup walks outward.** When a function reads a name it does not assign itself, the compiler looks in the enclosing function, then the one around that, up to the file. The nearest scope that has the name wins. If no scope has it, the name is left alone and becomes a *free reference*: the runtime can still resolve a global such as `Math`. An ordinary read of an undeclared name with no global binding throws a `ReferenceError`.

Because a nested function reads outer names rather than copying them, a closure always sees the *current* value:

```mamba
message = 'before'
read = -> message
message = 'after'
present read()
```
Prints `after`. The closure holds the variable, not a snapshot of it.

### Hoisting, as compiled

Every variable exists from the top of its function, holding `missing` until its own line runs. There is no gap where reading a declared name throws:

```mamba
before = typeof settledLater
settledLater = 'now set'
present before
present settledLater
```
Prints `undefined` and then `now set`. The name was declared (by the compiler, at the top), it just had no value yet.

Functions are values, so a function is *not* callable before the line that assigns it. Only the variable is hoisted, never the body:

```mamba
attempt
  tooEarly()
onFail e
  present e.constructor.name
tooEarly = -> 'ready'
present tooEarly()
```
Prints `TypeError` and then `ready`. The usual arrangement is to define helpers first, or to put the entry point in a function that is called on the last line of the file, which is the shape every example repository follows.

### Closures in loops

A loop variable is one variable, declared once for the whole function, and it keeps its last value after the loop. A closure created in the loop body therefore shares that single variable with every other closure created there:

```mamba
callbacks = []
forEvery i in [1, 2, 3]
  callbacks.push -> i
present (cb() forEvery cb in callbacks)
present i
```
Prints `[ 3, 3, 3 ]` and then `3`. All three callbacks read the same `i`, and by the time anyone calls them the loop has finished.

There are three fixes, and each is a use of the rule that a *parameter* is a fresh variable per call:

```mamba
# fix one: do (i) copies the current value into a new scope on each pass
callbacks = []
forEvery i in [1, 2, 3]
  callbacks.push do (i) -> -> i
present (cb() forEvery cb in callbacks)

# fix two: a callback parameter is already per call, so map and forEach have no sharing problem
doubled = _.map [1, 2, 3], (n :: Number) -> -> n * 2
present (cb() forEvery cb in doubled)

# fix three: a factory function that takes the value as a parameter
makeReader = (value) -> -> value
readers = (makeReader word forEvery word in ['a', 'b'])
present (r() forEvery r in readers)
```
Prints `[ 1, 2, 3 ]`, `[ 2, 4, 6 ]` and `[ 'a', 'b' ]`.

The same rule applies to anything that runs later: a timer, a promise handler, an event listener. `do (n) -> setTimeout (-> present n), 10` prints each `n` once; without `do` every timer prints the last one.

### Where it breaks

**There is no block scope.** A name assigned inside an `if` body or a loop body belongs to the enclosing function and is readable after the block. If you meant a temporary, wrap the block in `do ->`.

```mamba
if yes
  insideIf = 'visible after the block'
present insideIf

result = do ->
  scratch = [3, 1, 2]
  scratch.sort()
  scratch.join ''
present result
present typeof scratch
```
Prints `visible after the block`, `123` and `undefined`.

**Assignment never shadows.** Writing `name = …` inside a function when an outer `name` exists writes the outer one. This is the opposite of what a declaration keyword would do, and it is the most common surprise for people arriving from other languages. Use a parameter, or `do (name = value) ->`, when you want a fresh variable with the same name.

```mamba
value = 'outer'
inner = do (value = 'shadow') -> value
present inner
present value
```
Prints `shadow` and then `outer`.

**Comprehension and loop variables leak into the function, not out of it.** `squares = (k * k forEvery k in [1, 2, 3])` leaves `k` equal to `3` afterwards, in the same function. Inside a function it does not leak any further: hoisting is per function.

```mamba
squares = (k * k forEvery k in [1, 2, 3])
present squares
present k
define = ->
  onlyInside = 'inner'
  onlyInside
define()
present typeof onlyInside
```
Prints `[ 1, 4, 9 ]`, `3` and `undefined`.

**The `onFail` name is a variable of the enclosing function.** It is readable after the handler and reused by the next `attempt` in the same function. Give each handler a distinct name when two of them must not overwrite each other.

```mamba
attempt
  panic 'first failure'
onFail err
  seen = err.message
present seen
present err.message
```
Prints `first failure` twice.

**Assigning to a new name inside a function never creates a global.** The name is declared in the function. Reading a name nobody assigned anywhere is the only way to get a `ReferenceError`, and `typeof unknownName` is the safe way to probe for one.

```mamba
leak = ->
  accidental = 'local after all'
  accidental
present leak()
present globalThis.accidental
present typeof notDeclaredAnywhere
```
Prints `local after all`, `undefined` and `undefined`.

**A shadowed global stays reachable through `globalThis`.** A file-level `station = 'local'` hides a `globalThis.station` for the rest of the file, but the property is still there by its full name.

**Functions take their name from the variable.** There are no function declarations and no named function expressions; `helper = -> 1` gives the function the name `helper` for stack traces, and an anonymous `(-> 1).name` is the empty string. A recursive function refers to itself through its variable, which works because the variable is hoisted: `countdown = (n) -> if n is 0 then ['go'] otherwise [n].concat countdown(n - 1)`.

**A closure keeps its variables alive.** That is the point, and it is also a memory consideration: a closure that only needs a total should close over the total, not over the array it was computed from. Setting a closed-over variable to `nothing` drops one reference. The old object can be collected once nothing else can reach it.

### Reading laboratory: variables and assignment

A variable is a name that holds a value. In MambaScript you make one by giving it a value: `score = 0` creates `score` the first time, and `score = score + 10` changes it afterwards; there is no separate "declare" step and no keyword before the name. A variable belongs to the function it is first assigned in and can be seen anywhere inside that function, including inside smaller functions written within it.

> **If you already know JavaScript:** every first assignment becomes a single `var` hoisted to the top of the enclosing function; there is no `let`, `const` or block scope, and an assignment inside a nested function to a name that exists outside reuses the outer variable instead of shadowing it.

### Syntax

| Form | Meaning |
|---|---|
| `name = value` | create `name` (first time) or change it |
| `a = b = 0` | several names, one value |
| `total += 5`, `hp -= 1`, `n *= 2`, `n /= 2`, `n %= 3` | update in place |
| `name or= "anon"` | assign only when the current value is `no`-like |
| `options ?= {}` | assign only when the current value is `nothing` or `missing` |
| `flag and= ready` | assign `ready` only if `flag` is truthy |
| `[a, b] = pair`, `{name, level} = player` | take a value apart into names ([Destructuring](/docs/basics/destructuring/)) |

An assignment is also an expression with the assigned value as its result, so `present (n = 5) + 1` prints `6` and `if match = text.match pattern` tests the result it just stored. Names use letters, digits, `_` and `$`, and cannot start with a digit; the sentence words (`share`, `make`, `bail`, …) are [reserved](/docs/reference/reserved-words/).

### Examples

```mamba
score = 0
score = score + 10
score += 5
present score
```
Prints `15`. The first line creates `score`; the next two change it.

```mamba
a = b = 3
present a, b
present (c = 4) + 1
present c
```
Prints `3 3`, `5`, `4`. Chained assignment gives several names one value, and an assignment in parentheses is a value you can use at once.

```mamba
title = missing
title or= "untitled"
present title
options = nothing
options ?= {port: 3000}
present options.port
```
Prints `untitled` and `3000`. `or=` and `?=` fill in a value only when nothing useful is there yet; see [Comparisons](/docs/basics/comparisons/) for the difference between them.

```mamba
count = 0
bump = -> count += 1
bump()
bump()
present count

reset = -> count = 0
reset()
present count
```
Prints `2` then `0`. A function that assigns to a name that already exists outside it changes that outer variable; that is what lets a counter or a cache be shared.

```mamba
inventory =
  potion: 2
  sword: 1
take = (item) ->
  stock = inventory[item] orElse 0
  if stock is 0
    present "no #{item} left"
    return no
  inventory[item] = stock - 1
  present "took a #{item}, #{inventory[item]} left"
  yes

take "potion"
take "potion"
take "potion"
take "shield"
present typeof stock
```
Prints `took a potion, 1 left`, `took a potion, 0 left`, `no potion left`, `no shield left`, and finally `undefined`. `stock` is first assigned inside `take`, so it belongs to `take` and does not exist outside; `inventory` was created at the top level, so `take` can see and change it.

### Where it breaks

**A variable exists from the top of its function, with the value `missing`, before the line that assigns it.** Reading it early is not an error, which can hide a bug:

```mamba
present typeof hoisted
hoisted = 5
present hoisted
```
Prints `undefined` then `5`. Assign a variable before the code that reads it, and read [Scope and closures](/docs/hard-parts/scope-and-closures/) for why the language works this way.

**There is no block scope.** A variable first assigned inside an `if` or a loop body belongs to the whole function around it and is still there after the block ends:

```mamba
if yes
  stays = "set inside the if"
present stays

forEvery n in [1, 2, 3]
  last = n
present n, last
```
Prints `set inside the if` and then `3 3`. The loop variable `n` also keeps its last value after the loop.

**Assigning to an outer name inside a function reuses it; it never makes a new, local variable.** The only way to get a local variable with the same name is to make it a parameter:

```mamba
score = 100
sameName = -> score = 1
sameName()
present score

asParameter = (score :: Number) :: Number -> score = 2
asParameter 50
present score
```
Prints `1` (the outer `score` was changed) and then `1` again (the parameter version left it alone). Pick a different name inside the function, or pass the value in as a parameter.

**Closures made in a loop share the loop variable.** Three functions created in a loop all see the loop's final value:

```mamba
callbacks = []
forEvery n in [1, 2, 3]
  callbacks.push -> n
present (cb() forEvery cb in callbacks)

captured = []
forEvery n in [1, 2, 3]
  captured.push do (n) -> -> n
present (cb() forEvery cb in captured)
```
Prints `[ 3, 3, 3 ]` and then `[ 1, 2, 3 ]`. `do (n) ->` calls a function at once with the current `n`, giving each callback its own copy; it is a Fancy form, explained at [do](/docs/fancy/do/).

**A keyword or a literal cannot be assigned to.** `share = 1`, `yes = 2` and `5 = x` are compile errors (MS1105, MS1106); the message says which word you hit. Rename the variable.

### Reading laboratory: do

`do` calls a function immediately: `do -> present 'now'` defines a function and runs it in the same
breath. Nobody needs the function afterwards, so it has no name. The point of running a function right
away is what a function always gives you: its own variables. A fresh local name created in a `do` block stays
inside. Parameters get their own bindings, but an object passed in can still change. Those two
properties make `do` the tool for three jobs: capturing a loop variable for a callback, keeping helper
names out of the surrounding code, and turning a block of statements into one value.

> **If you already know JavaScript:** `do (x) -> body` is an immediately invoked function expression,
> `(function (x) { body }(x))`. In modern JavaScript the loop-capture job is done by `let`; MambaScript
> declares every variable with `var`, so `do` is how you get a fresh binding per iteration.

### Syntax

| Form | Meaning |
|---|---|
| `do -> body` | define and call at once; the value is what the body returns |
| `do (a, b) -> body` | the parameters are *filled with the outer variables of the same name* |
| `do (x = 5) -> body` | a default gives the parameter a value instead |
| `do someFunction` | call a function that already exists, with no arguments |
| `result = do -> …` | the whole block becomes one value |

`do` needs a function after it. `do` on its own line followed by an indented block is an error (the
line ended before the statement was complete).

### Readable alternative

For a block that computes one value, a named function called on the next line. For loop capture,
`forEvery` with the work done inside the body instead of a callback, when the shape allows it.

```mamba
# fancy: do: the block runs at once and its variables stay inside it (https://mambascript.org/docs/fancy/do)
greeting = do ->
  name = 'Ada'
  "hello #{name}"
present greeting

# the plain form says the same thing
makeGreeting = ->
  name = 'Ada'
  "hello #{name}"
greeting = makeGreeting()
present greeting
```
It prints `hello Ada` twice. The agent skill writes the comment above whenever it uses `do`, because the
form is short and the reason for it (a private scope) is not visible on the line.

### Examples

```mamba
buttons = []
forEvery label in ['save', 'cancel', 'help']
  buttons.push -> "you pressed #{label}"
present (b() forEvery b in buttons)

buttons = []
forEvery label in ['save', 'cancel', 'help']
  do (label) ->
    buttons.push -> "you pressed #{label}"
present (b() forEvery b in buttons)
```
It prints `[ 'you pressed help', 'you pressed help', 'you pressed help' ]` and then `[ 'you pressed
save', 'you pressed cancel', 'you pressed help' ]`. Without `do`, all three callbacks share one `label`
variable, which holds its last value by the time anything presses a button. `do (label)` hands each
callback its own copy.

```mamba
counter = do ->
  count = 0
  bump: -> count += 1
  reset: -> count = 0
  peek: -> count
counter.bump()
counter.bump()
present counter.peek()
present typeof count
present counter.count
```
It prints `2`, `undefined` and `undefined`. This is the module pattern: `count` lives only inside the
`do`, the three methods close over it, and nothing outside can read or change it except through them.

```mamba
double = (n :: Number) :: Number -> n * 2
present do (n = 21) -> double n
sayHi = -> 'hi'
present do sayHi
```
It prints `42` and `hi`. A default value gives a parameter something to hold when there is no outer
variable to copy, and `do` before an existing function name calls it.

```mamba
config = do ->
  base =
    theme: 'light'
    size: 12
  override =
    theme: 'dark'
  {base..., override...}
present config
status = do ->
  attempt
    JSON.parse '{bad json'
  onFail e
    'could not parse the saved settings'
present status
```
It prints `{ theme: 'dark', size: 12 }` and `could not parse the saved settings`. Both blocks compute
one value from several steps, and the helper names `base` and `override` never reach the rest of the
program.

### Where it breaks

**A parameter shadows the outer variable; assigning to it changes nothing outside.** `do (x) -> x = 3`
sets the copy. A `do` with *no* parameter list writes straight through to the outer `x`. Choose on
purpose: list the names you want to capture, leave out the ones you want to change.

```mamba
x = 1
do -> x = 2
present x
do (x) -> x = 3
present x
```
It prints `2` and then `2` again.

**The parameter is filled with the outer variable of the same name, and that name must exist.** `do
(label) ->` means "call with the current `label`". An undeclared `label` can raise `ReferenceError` before the function runs.
A declared variable that has not been assigned yet passes `missing`. A default (`do (label = 'none') ->`) makes the fallback explicit.

**`do` without `->` is not a block.** The word needs a function; `do` followed by an indented
block alone is a syntax error. Write `do ->` and indent the body under it.

**Capture is only needed when the callback runs later.** Inside the loop body itself, `label` already
has the right value; `do` earns its place only when something (a timer, an event handler, a list of
functions) will read the variable after the loop has moved on.

```mamba
forEvery i in [1, 2]
  do (i) -> setTimeout (-> present i), 10 * i
```
It prints `1` and then `2`, each after its own delay; without `do` both lines would print `2`.

**A `do` block ending in a loop returns the collected list.** As with any function, the last statement
is the value; end with `return` or a result line if the list is not wanted (see
[comprehensions](/docs/fancy/comprehensions/)).

### Checkpoint: closure-lab

This checkpoint makes a small part of the lesson executable. Read every assertion before pressing Run. The final ok line is reached only after those assertions pass; it is not a substitute for the independent quest below.

```mamba run=closure-lab
counter = ->
  value = 0
  -> value += 1
a = counter()
b = counter()
panic 'counter isolation' unless [a(), a(), b(), a()].join(',') is '1,2,1,3'
actions = []
forEvery round in [1..3]
  do (round) ->
    actions.push -> round
panic 'capture failed' unless (_.map actions, (action) -> action()).join(',') is '1,2,3'
options =
  label: 'first'
readLabel = -> options.label
options.label = 'second'
panic 'reference not retained' unless readLabel() is 'second'
present 'ok: closure-lab'
```

## Where it breaks

Reassigning an enclosing name is different from declaring a fresh local parameter. A convenient outer variable can accidentally turn a reusable helper into shared mutable state. A branch does not make a new scope, and a later assignment does not make a function available before that line executes. If the code behaves differently on its second call, inspect retained bindings before blaming the loop. Make the state’s owner explicit and prefer parameters for values the helper should receive independently.

## Your turn

Write a counter factory with increment, reset and current methods, backed by one local variable. Create two counters and interleave their calls. Next build three menu actions in a loop, first with the shared-binding bug and then with do capture. Keep both versions in the lab and assert their different outputs. Finally capture a small object and mutate one property after creating the callback; explain the result without changing the example.

Work in a new `.mamba` file. Keep the first implementation small enough to trace by hand, then run it with `mamba --strict` and the file name. After it works, change one boundary input and predict the new output before running again. For browser behavior, compile the source to the JavaScript file loaded by your HTML; do not paste raw MambaScript into DevTools and mistake a syntax error for a failed language rule.

## The quest

Create a configurable arena announcer factory. Each announcer receives a prefix and stores its own announcement count. Its announce method returns the prefixed message and increments that instance’s private count; its status method exposes the count without exposing the binding itself. Build menu callbacks for three rounds, each retaining its own round number, store them in an array, then call each one later. Test two announcers with interleaved announcements so a global counter cannot pass accidentally. Test repeated calls to one menu action so capture cannot be mistaken for one-time execution. Then add a mutable options object and document whether later option changes should be visible. If they should not, copy the necessary primitive options at construction instead of claiming the closure made a snapshot. Your evidence is a scope diagram, a timeline and a set of output assertions. Apply the capture repair to one real menu handler in the game.

## Side quests

Read [Scope and closures](/docs/hard-parts/scope-and-closures/), [Variables and assignment](/docs/basics/variables-and-assignment/), [Do](/docs/fancy/do/) when a specific rule needs a second pass. Choose the smallest example that answers your question, change one input and explain the result. The reference is a tool for resolving a question, not another checklist to scroll past.

## Before next session

The closure examples retain explicit loops when shared loop bindings are the subject. `_.map` is the ordinary transformation helper in the callback-factory example; each callback invocation receives its own parameter binding. The callback collection is deliberately invoked later to prove capture. An empty collection must produce an empty result rather than calling a nonexistent action.

Explain the difference between remembering a binding and copying a value. Identify the exact function call that creates each independent counter. Say why a loop body alone does not provide independent captures. Keep the broken and repaired outputs together: the next workshop changes the receiver of a callback, which is a different question from which lexical variables it remembers.

Your save point is the source file, the predictions and the evidence from the quest. Record which case failed first, what rule explained it and what changed. If you cannot explain the repair without reading the final code, repeat that case with different values before continuing. Commit the accepted source and notes in your own learning repository; keep generated inspection output clearly labeled so you know which file to edit next time.
