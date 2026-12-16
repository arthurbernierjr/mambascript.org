---
title: Design patterns
section: docs
tier: hard-parts
description: Compare two ways to count unread letters, run ten MambaScript examples and look up the 23 classic object design patterns by the decision each one helps you make.
sessions: [3.4, 4.3, 4.11, 5.2, 8.1, 8.4, 9.5]
go-deeper: ["Refactoring.Guru: Design Patterns — https://refactoring.guru/design-patterns", "MDN: Inheritance and the prototype chain — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain", "Book: 08 Object Orientation"]
---
# Design patterns

Two people offer to count Sera’s unread letters. One gathers every matching letter and counts the pile. The other keeps a running tally. If you can give both the same inbox and check both answers with the same tests, what would you have to change on Sera’s screen?

Ideally, nothing. The choice of counting procedure can live outside the screen. **Strategy** is the name for that arrangement. A design pattern describes a recurring problem, the parts that solve it and what each part has to know. Knowing the name helps you explain a choice. Understanding what can change helps you make it.

> **If you already know JavaScript**, read `blueprint` as `class` and `inheritsFrom` as `extends`. A function works well for an operation like counting. A blueprint can keep related operations and state together, as in the order example below.

## Syntax

| MambaScript | What to look for |
| --- | --- |
| `score count` | Pass a strategy as a value. |
| `count letters, reader` | Call it with the agreed inputs. |
| `(fn) -> (args...) ->` | Build a wrapper around another function. |
| `=>` | Keep the surrounding receiver for a later callback. |
| `blueprint Order inheritsFrom Subject` | Reuse subscription methods on an order. |
| `make Folder 'guild'` | Construct a branch that accepts files and other folders. |

## Examples

Save each example in its own `pattern.mamba` in a practice project with MambaScript 2.0 installed. Run `npx mamba --strict pattern.mamba`. The examples reuse names, so start a fresh file for each.

### Strategy in the inbox

[Advanced Incantations](/learn/5-2-advanced-incantations/) gives us the rule. Count a letter if it belongs to the reader and has no first-open date. A letter from an older hall may have no `readAt` field at all. Calculate the answers for Sera, Ivo and Bran by hand before you run the two strategies.

```mamba
letters = [
  {recipient: 'Sera', readAt: nothing}
  {recipient: 'Sera'}
  {recipient: 'Sera', readAt: 'Monday'}
  {recipient: 'Ivo', readAt: nothing}
]

unopened = (letter, reader) ->
  letter.recipient is reader and not (letter.readAt exists)

gather = (rows, reader) ->
  pile = rows.filter (row) -> unopened row, reader
  pile.length

tally = (rows, reader) ->
  total = 0
  forEvery row in rows
    total += 1 if unopened row, reader
  total

score = (count) ->
  forEvery reader, expected of {Sera: 2, Ivo: 1, Bran: 0}
    actual = count letters, reader
    panic "Check #{reader}" unless actual is expected
    present reader, actual

score gather
score tally
```

Each run prints `Sera 2`, `Ivo 1` and `Bran 0`. Find the one function that knows Sera should get 2. Where does the choice of algorithm happen? Which version builds an extra array?

**Break a shared assumption.** Remove `letter.recipient is reader and`. Both implementations agree with each other, yet both now count other people’s letters. The independent expectations in `score` expose the problem. Restore the test for the reader. Then try changing the rule to `letter.readAt is nothing`. Which older letter goes missing?

These are exercises with plain records and string ids. In the hall the database can count matches with `countDocuments`. Keep the recipient condition in that query so the client never has to collect other people’s letters.

### Strategy when the policy changes

The inbox algorithms must agree. Shipping policies are deliberately different. This time, each strategy must accept the same order and return a fee in cents. Predict the fee for three kilograms under each policy.

```mamba
flatRate = (order) -> 500
byWeight = (order) -> order.weightKg * 120
free = (order) -> 0

blueprint Checkout
  constructor: (@shipping = flatRate) ->
  useShipping: (strategy) ->
    @shipping = strategy
    @
  total: (order) -> order.cents + @shipping order

order = {cents: 4200, weightKg: 3}
checkout = make Checkout
present checkout.total order
present checkout.useShipping(byWeight).total order
present checkout.useShipping(free).total order

strategies = {flatRate, byWeight, free}
chosen = 'byWeight'
present checkout.useShipping(strategies[chosen]).total order
```

Look for `4700`, `4560`, `4200` and `4560`. The last call selects the weight policy by name. Try adding a fourth option without changing `total`. For a name supplied by a customer, check that it’s an allowed choice before looking up the function.

### What does a blank mean?

The tutor in [Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) leaves the payment column blank until they’ve checked. Suppose our fictional ledger uses `yes` for paid, `no` for confirmed unpaid and `nothing` for still to check. Write down which day belongs on each list before you run this.

```mamba
lessons = [
  {day: 'Monday', paid: yes}
  {day: 'Tuesday', paid: nothing}
  {day: 'Wednesday', paid: no}
]

unpaid = (lesson) -> lesson.paid is no
unchecked = (lesson) -> not (lesson.paid exists)

matchingDays = (rows, matches) ->
  (row.day forEvery row in rows when matches row)

present matchingDays lessons, unpaid
present matchingDays lessons, unchecked
```

Only Wednesday is confirmed unpaid. Tuesday needs checking. The strategy here takes a lesson and answers a yes-or-no question. The same loop can build either list. In a screen with one fixed list, a single filter might be all you need. The reason to pass a function here is that the reader can choose which question to ask.

**Make Tuesday appear on both lists.** Change the first strategy to `unpaid = (lesson) -> not lesson.paid`. Both `no` and `nothing` count as false in that test. The code still runs and the list now makes a claim the records can’t support. Restore the exact comparison. Change Tuesday to `yes`. Which list empties? What else would you need to know before deciding whether a payment was late?

### Adapter for two different blanks

Read the fictional sheets in [Field Work](/learn/8-4-field-work/). Tutor A leaves a blank until they check. Tutor B only writes a row **after** checking and leaves it blank when payment is outstanding. For this exercise, suppose they both write `Y` for paid. Could the list above read both sheets without asking whose sheet each one was?

An **Adapter** translates one interface into another. Give each sheet its own reader. Each reader can report two of the three payment states. A `Y` means paid (`yes`) on either sheet. A blank on A means still to check (`nothing`). A blank on B means confirmed unpaid (`no`). The code that selects days can keep asking exactly the same question. Predict the two answers for Tuesday before you run it.

```mamba
readA = (cell) ->
  return yes if cell is 'Y'
  return nothing if cell is ''
  panic 'Check the mark on sheet A'

readB = (cell) ->
  return yes if cell is 'Y'
  return no if cell is ''
  panic 'Check the mark on sheet B'

asLesson = (row, readCell) ->
  day: row.day
  paid: readCell row.mark

row = {day: 'Tuesday', mark: ''}
fromA = asLesson row, readA
fromB = asLesson row, readB
unpaid = (lesson) -> lesson.paid is no

present unpaid fromA
present unpaid fromB
present unpaid asLesson {day: 'Friday', mark: 'Y'}, readB
```

Expect `false`, `true`, `false`. The first answer means we can’t put A’s Tuesday on a confirmed-unpaid list. Can we put it on a paid list? Print `fromA.paid` to check. Change the blank to `'?'` and find the line that stops the program. Is a missing column the same as a deliberately empty cell? Try leaving out `mark` altogether.

You saw Strategy when the caller chose which question to ask. Here we’re adapting two ways of writing the answer. The source matters. If all you have is the row, you can’t tell which convention applies. Leave it for review. The first version of the course ledger has only **Needs checking** and **Paid**. It couldn’t preserve B’s distinction between unchecked and confirmed unpaid. This exercise explores that limitation before anyone promises an import feature.

### Observer and a missing unsubscribe

Which listener should receive the second event? Follow the function returned by `subscribe`.

```mamba
blueprint Subject
  constructor: -> @listeners = []
  subscribe: (fn) ->
    @listeners.push fn
    => @listeners = (listener forEvery listener in @listeners when listener isnt fn)
  notify: (event) ->
    listener event forEvery listener in @listeners
    return

blueprint Order inheritsFrom Subject
  constructor: (@id) ->
    super()
    @status = 'created'
  ship: ->
    @status = 'shipped'
    @notify {type: 'shipped', id: @id}

log = []
order = make Order 'o-1'
stopEmail = order.subscribe (e) -> log.push "email: order #{e.id} #{e.type}"
order.subscribe (e) -> log.push "inventory: #{e.id} #{e.type}"
order.ship()
stopEmail()
order.notify {type: 'refunded', id: order.id}
present log
```

The log has three entries. Shipping reaches both listeners. The refund reaches only inventory because `stopEmail()` removed the first listener. Move that call above `order.ship()` and count again. For a long-lived publisher, a screen that disappears needs to release its subscription. That’s one job for Kofu’s `komponentWillUnmount`.

### Decorator and the order of the wrappers

A decorator adds behavior while preserving the way you call a function. If someone orders coffee twice, should the log contain one lookup or two requests?

```mamba
fetchPrice = (item) ->
  price = {coffee: 350, bagel: 275}[item]
  panic "no price for #{item}" unless price exists
  price

withLogging = (fn, log) -> (args...) ->
  log.push "call #{args.join ', '}"
  fn args...

withCache = (fn) ->
  cache = make Map
  (key) ->
    return cache.get key if cache.has key
    value = fn key
    cache.set key, value
    value

withRetry = (fn, times) -> (args...) ->
  attempt
    fn args...
  onFail e
    panic e if times is 0
    withRetry(fn, times - 1) args...

log = []
priced = withLogging withCache(fetchPrice), log
present priced('coffee'), priced('coffee'), priced('bagel')
present log
flaky = do ->
  calls = 0
  (item) -> if (calls += 1) < 3 then panic 'network' otherwise fetchPrice item
present withRetry(flaky, 2) 'bagel'
```

The first line gives `350 350 275`. The log records all three calls, including both coffees. Put the cache on the outside with `priced = withCache withLogging(fetchPrice, log)`. The second coffee now skips the logger. That’s useful for measuring work and misleading for counting orders.

The last line prints `275` on attempt three. The argument `2` permits two retries after the original call. Change it to `1` and run the file again. The second failure escapes with `network` before the third attempt can happen. This wrapper assumes a small, nonnegative integer retry limit and handles synchronous failures. A rejected promise needs an awaited call inside the protected block. Before retrying a write, check what happens if the first request succeeded but you lost its reply.

### State and the order that cannot ship yet

The caller chooses a shipping strategy. Here the order’s current state decides whether shipping is allowed at all. The order changes its own state after each legal move.

```mamba
blueprint Created
  pay: (order) ->
    order.state = make Paid
    'paid'
  ship: (order) -> panic 'cannot ship an unpaid order'
  cancel: (order) ->
    order.state = make Cancelled
    'cancelled'

blueprint Paid
  pay: (order) -> panic 'already paid'
  ship: (order) ->
    order.state = make Shipped
    'shipped'
  cancel: (order) ->
    order.state = make Cancelled
    'refunded and cancelled'

blueprint Shipped
  pay: (order) -> panic 'already paid'
  ship: (order) -> panic 'already shipped'
  cancel: (order) -> panic 'too late to cancel'

blueprint Cancelled
  pay: (order) -> panic 'order was cancelled'
  ship: (order) -> panic 'order was cancelled'
  cancel: (order) -> 'already cancelled'

blueprint Order
  constructor: -> @state = make Created
  pay: -> @state.pay @
  ship: -> @state.ship @
  cancel: -> @state.cancel @
  status: -> @state.constructor.name

order = make Order
trail = []
forEvery step in ['ship', 'pay', 'pay', 'ship', 'cancel']
  attempt
    trail.push "#{step}: #{order[step]()}"
  onFail e
    trail.push "#{step}: refused (#{e.message})"
present trail
present order.status()
```

Trace the five attempts. Shipping before payment fails. Payment succeeds. Paying again fails. Shipping succeeds. Cancellation after shipping fails. The last line prints `Shipped`. Move `cancel` to just after the first successful payment. Which object now answers `ship`?

### Composite and the size of a folder

A file has a size. A folder asks each child for its size. The caller can make the same request at any depth.

```mamba
blueprint File
  constructor: (@name, @bytes) ->
  size: -> @bytes
  find: (pattern) -> if pattern.test @name then [@name] otherwise []

blueprint Folder
  constructor: (@name, @children = []) ->
  add: (child) ->
    @children.push child
    @
  size: -> @children.reduce ((sum, child) -> sum + child.size()), 0
  find: (pattern) -> [].concat (child.find pattern forEvery child in @children)...

root = make Folder 'guild'
root.add(make File 'charter.md', 1200)
  .add(make Folder('members').add(make File 'sera.json', 300).add(make File 'bran.json', 280))
  .add(make File 'ledger.csv', 9000)
present root.size()
present root.find /\.json$/
present root.children[1].size()
```

Add `1200 + 300 + 280 + 9000` to check the first result, `10780`. Both JSON names come from the nested folder. That folder alone reports `580`. Add an empty folder. Which answer should change?

### Command and undo

Turn an edit into a value with two operations, `execute` and `undo`. The history knows the order of the edits. Each edit knows how to reverse itself.

```mamba
blueprint Editor
  constructor: -> @text = ''

insert = (editor, snippet) ->
  execute: -> editor.text += snippet
  undo: -> editor.text = editor.text[0...editor.text.length - snippet.length]

erase = (editor, count) ->
  removed = ''
  execute: ->
    removed = editor.text[-count..]
    editor.text = editor.text[0...editor.text.length - count]
  undo: -> editor.text += removed

blueprint History
  constructor: -> @done = []
  run: (command) ->
    command.execute()
    @done.push command
    @
  undo: ->
    @done.pop()?.undo()
    @

editor = make Editor
history = make History
history.run(insert editor, 'hello').run(insert editor, ' world').run(erase editor, 3)
present editor.text
history.undo()
present editor.text
history.undo()
present editor.text
```

You’ll see `hello wo`, `hello world` and `hello`. Which command remembers the missing `rld`? Try one more undo. This example assumes edits happen only through the history and the erase count is positive and fits the text.

## The catalogue

Use the question in the middle column to narrow the choice. The last column helps when two names seem to fit.

### Creational patterns

| Pattern | What decision moves? | A useful distinction |
| --- | --- | --- |
| Singleton | How can callers reach one shared instance? | A module can share a logger within a process. Flyweight can share many values by key. |
| Factory Method | Which concrete product should a subclass construct? | A report lets a subclass choose the writer. Abstract Factory groups several product choices. |
| Abstract Factory | Which related products belong together? | A theme supplies matching controls and icons. Builder assembles one result in stages. |
| Builder | How can a caller assemble a complex result in steps? | Choose columns and filters before building a report. Chained methods alone can simply edit an existing object. |
| Prototype | Can a configured object produce a new one by copying itself? | A copied template starts another character. Memento restores the original character’s state. |

### Structural patterns

| Pattern | What needs connecting? | A useful distinction |
| --- | --- | --- |
| Adapter | A caller and a service with different interfaces | Convert cents to the provider’s required format. Decorator preserves the caller’s interface. |
| Bridge | Two dimensions that vary independently | Pair different message types with different delivery channels. Strategy can vary a single procedure. |
| Composite | A tree of parts with a common interface | A folder delegates to many children. Decorator usually wraps one participant. |
| Decorator | A component and optional layers of behavior | Add logging or caching. A proxy can control access to the underlying component. |
| Facade | A client and several steps in a subsystem | One checkout operation coordinates pricing, inventory and billing. An adapter matches a particular expected interface. |
| Flyweight | Many objects with identical reusable parts | Share glyph outlines while keeping positions separate. An object pool instead lends out reusable instances. |
| Proxy | A caller and a guarded, remote or expensive target | A stand-in can decide when to load an image. A facade can simplify several operations at once. |

### Behavioral patterns

| Pattern | Who decides what happens next? | A useful distinction |
| --- | --- | --- |
| Chain of Responsibility | Each handler responds or passes the request along. | Express authentication can end a request before the route runs. Observer can notify many subscribers. |
| Command | A stored operation can run later. | An edit can carry its own undo. Memento stores a snapshot. |
| Interpreter | Grammar elements evaluate a small language. | Each expression knows how to evaluate itself. Visitor can keep evaluation outside the nodes. |
| Iterator | A traversal supplies the next element. | Consumers pull values as needed. Observers receive notifications. |
| Mediator | A coordinator owns the rules between participants. | A form decides which controls to enable. An observer can simply relay an event. |
| Memento | The owner captures state and later restores it. | Restore the prior document. A command may instead record the inverse edit. |
| Observer | A publisher tells subscribers what changed. | Each listener decides how to respond. A mediator can decide how their actions interact. |
| State | The current state handles an event and may change the state. | A paid order allows shipping. A caller can select a strategy separately. |
| Strategy | A caller supplies an algorithm with an agreed interface. | Swap the counting function. Template Method varies steps through inheritance. |
| Template Method | A parent defines a sequence and subclasses supply steps. | A report always fetches, formats and stores. Factory Method can supply a construction step. |
| Visitor | An operation handles different kinds of nodes in a stable structure. | A heading calls `visitor.visitHeading`. An iterator can just yield the heading to its caller. |

### Did Tuesday actually change?

A tutor marks Tuesday’s lesson Paid. The save finishes, but the reply gets lost. What should a second click mean? Compare two commands. “Flip the status” could undo the work. “Mark paid” names the state the tutor wants to reach.

```mamba
markPaid = (status :: String) :: String ->
  if status is 'Needs checking' then 'Paid' otherwise status

first = markPaid 'Needs checking'
again = markPaid first
present first, again
```

Both results say `Paid`. Applying this command again leaves the same status. That property is called **idempotence**. The example models just two states. It can’t settle a race between two servers. In [Grand Architecture](/learn/9-5-grand-architecture/), put the owner, lesson ID and old status in the database update itself. When no row changes, check which row that owner can still read. What should the page show while the tutor waits?

## Where it breaks

**Both strategies agree and both fail.** Keep at least one expected answer independent of the helper they share. Use a case where your reader and another reader should get different counts.

**The subscriber keeps running.** Count notifications after leaving and reopening a screen. If one change produces two calls, inspect which subscription each cleanup actually removes.

**A shared object leaks state between tests.** A module-level map can outlive a single test. Give each test a fresh instance from a factory. See [Modules in depth](/docs/hard-parts/modules-in-depth/).

**Undo restores the wrong version.** If a snapshot holds the original array, a later push changes both views. Make a copy deep enough to isolate the values you need to restore.

## In the course

- [3.4 Objects and Orcs](/learn/3-4-objects-and-orcs/) gives characters different behavior.
- [4.3 The Listening Door](/learn/4-3-the-listening-door/) lets one middleware stop a request.
- [4.11 The Second Circle](/learn/4-11-the-second-circle/) gives the list and tally a shared owner.
- [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/) checks the same cases after a change in implementation.
- [8.1 Listening at the Tavern](/learn/8-1-listening-at-the-tavern/) asks what a tutor can conclude from a blank.
- [8.4 Field Work](/learn/8-4-field-work/) tests a decision against two tutors who keep different records.
- [9.5 Grand Architecture](/learn/9-5-grand-architecture/) asks you to explain a design choice to a reviewer.

## Go deeper

- Compare your sketch with [Refactoring.Guru’s design pattern catalogue](https://refactoring.guru/design-patterns).
- Follow the lookup behind `inheritsFrom` in [MDN’s prototype chain guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain).
- Continue with [Object Orientation](/book/08-object-orientation/), [Blueprints](/docs/basics/blueprints/), [Prototypes](/docs/hard-parts/prototypes/) and [Iterators and generators](/docs/hard-parts/iterators-and-generators/).
