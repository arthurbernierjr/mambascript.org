---
title: Design patterns
section: docs
tier: hard-parts
description: The twenty-three classic patterns as MambaScript, each with the problem it solves, the sentence that names it, where you have already used it, and the pattern it is confused with.
sessions: [3.4, 4.3, 4.11, 9.5]
go-deeper: ["Refactoring.Guru: Design Patterns — https://refactoring.guru/design-patterns", "MDN: Inheritance and the prototype chain — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain", "Book: 08 Object Orientation"]
---
# Design patterns

A design pattern is a shape that keeps turning up when programs are built out of objects: a problem that recurs, and the arrangement of a few objects that solves it well enough that people gave it a name. The names matter because they let two people agree on a design in one sentence ("make shipping a strategy") instead of twenty. The twenty-three patterns catalogued in 1994 come in three families: *creational* (how objects get made), *structural* (how they are composed) and *behavioural* (how they talk and divide responsibility). This page is the course's twenty-three reference cards rewritten in MambaScript: for each, the intent in one line, the problem, the sentence to say, where you have already used it in Node or React without knowing its name, and the pattern it is confused with. Six of them are shown as complete, runnable programs.

> **If you already know JavaScript:** nothing here is language-specific. `blueprint`/`inheritsFrom` stand in for `class`/`extends`, and because functions are values, many patterns (Strategy, Command, Decorator, Observer) collapse to a function or a closure where the classic shape used a class. The ES `Proxy` object, `EventEmitter`, Express middleware and Redux are the platform's own instances of Proxy, Observer, Chain of Responsibility and Command.

## Syntax

The patterns use four language features, all covered on their own pages:

| Feature | Used for |
|---|---|
| `blueprint`, `inheritsFrom`, `super` | participants with a shared interface and a varying step |
| a function value, a closure, `=>` | a strategy, a command, a handler, a decorator around a function |
| `do -> …`, a module file | a singleton: the factory run once |
| `Object.assign`, `{obj...}`, `structuredClone` | mixins and prototype copies |
| `make Proxy target, handler` | a proxy without writing the forwarding methods |
| `@::[name] = …`, `[Symbol.iterator]` | iterator and template hooks |

## Examples

```mamba
# Strategy: plug in the algorithm; same call, different implementation, chosen at run time
flatRate = (order) -> 500
byWeight = (order) -> order.weightKg * 120
free = (order) -> 0

blueprint Checkout
  constructor: (@shipping = flatRate) ->
  useShipping: (strategy) -> @shipping = strategy; this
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
Prints `4700`, `4560`, `4200` and `4560`. The `consider shippingMethod` that would otherwise be copied into every file is replaced by a value you pass in; adding a method is adding a function, not editing a switch.

```mamba
# Observer: subscribe to a subject, which pushes changes to everyone listening
blueprint Subject
  constructor: -> @listeners = []
  subscribe: (fn) ->
    @listeners.push fn
    => @listeners = (l for l in @listeners when l isnt fn)
  notify: (event) -> listener event for listener in @listeners; return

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
order.subscribe (e) -> log.push "inventory: release hold on #{e.id}"
order.ship()
stopEmail()
order.notify {type: 'refunded', id: order.id}
present log
```
Prints three lines: `email: order o-1 shipped`, `inventory: release hold on o-1`, `inventory: release hold on o-1`. The order knows nothing about email or inventory; the subscription returns the function that cancels it, which is how `addEventListener` and `store.subscribe` work.

```mamba
# Decorator: same interface, wrapped; stack as many layers as you like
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
present withRetry(flaky, 3) 'bagel'
```
Prints `350 350 275`, `[ 'call coffee', 'call coffee', 'call bagel' ]` and `275`. Each wrapper takes a function and returns one with the same shape, so the order of layers is a choice made at the call site; `memoize`, `debounce` and `once` are decorators by another name.

```mamba
# State: a finite state machine where each state is an object, and illegal moves cannot slip through
blueprint Created
  pay: (order) -> order.state = make Paid; 'paid'
  ship: (order) -> panic 'cannot ship an unpaid order'
  cancel: (order) -> order.state = make Cancelled; 'cancelled'

blueprint Paid
  pay: (order) -> panic 'already paid'
  ship: (order) -> order.state = make Shipped; 'shipped'
  cancel: (order) -> order.state = make Cancelled; 'refunded and cancelled'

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
  pay: -> @state.pay this
  ship: -> @state.ship this
  cancel: -> @state.cancel this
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
Prints the five outcomes, `ship: refused (cannot ship an unpaid order)`, `pay: paid`, `pay: refused (already paid)`, `ship: shipped`, `cancel: refused (too late to cancel)`, and then `Shipped`. Every method of `Order` is one line, and adding a status touches one new blueprint instead of every method.

```mamba
# Composite: a tree where every node, leaf or branch, answers the same calls
blueprint File
  constructor: (@name, @bytes) ->
  size: -> @bytes
  find: (pattern) -> if pattern.test @name then [@name] otherwise []

blueprint Folder
  constructor: (@name, @children = []) ->
  add: (child) -> @children.push child; this
  size: -> @children.reduce ((sum, child) -> sum + child.size()), 0
  find: (pattern) -> [].concat (child.find pattern for child in @children)...

root = make Folder 'guild'
root.add(make File 'charter.md', 1200)
  .add(make Folder('members').add(make File 'sera.json', 300).add(make File 'bran.json', 280))
  .add(make File 'ledger.csv', 9000)
present root.size()
present root.find /\.json$/
present root.children[1].size()
```
Prints `10780`, `[ 'sera.json', 'bran.json' ]` and `580`. The caller never asks "is this a folder"; `size` and `find` work on a file, a folder, or a folder of folders, which is how the DOM, React trees and Express routers inside routers behave.

```mamba
# Command, with undo: a method call turned into a value that can be stored, replayed and reversed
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
  run: (command) -> command.execute(); @done.push command; this
  undo: -> @done.pop()?.undo(); this

editor = make Editor
history = make History
history.run(insert editor, 'hello').run(insert editor, ' world').run(erase editor, 3)
present editor.text
history.undo()
present editor.text
history.undo().undo()
present editor.text
```
Prints `hello wo`, `hello world` and `hello`. A command is just an object with `execute` and `undo`; the history is a stack of them. Redux actions, job queues and migrations with `up`/`down` are this shape.

## The catalogue

### Creational: how objects get made

**Singleton.** One instance, one access point. *Problem:* config, a connection pool, a logger, where constructing twice is wasteful or wrong. *Say:* "one instance; in this language the module cache already gives it to you." *Seen in:* `share logger` from a module (its body runs once per process), the `process` object, a Redux store, a database client held at module scope. *Confused with:* Flyweight (one instance *per key*). In MambaScript, a singleton is `Registry = do -> …` or simply a module file; a `blueprint` with a `@instance` static is the classic shape, and harder to reset in tests.

**Factory Method.** One product, created by an overridable hook. *Problem:* a base algorithm must create something but should not know the concrete blueprint; the `make ConcreteThing` is the only line that varies. *Say:* "the `make` is the hook; a subclass or a keyed function picks the blueprint." *Seen in:* `document.createElement tag`, `http.createServer`, `express.Router()`, `Array.from`, `Promise.resolve`. *Confused with:* Abstract Factory (a family, not one product). In MambaScript: `createNotification: -> make EmailNotification` in a parent, overridden in a child; or a plain `factories[kind]()`.

**Abstract Factory.** A family of related products from one factory object. *Problem:* products must be used together (a payment provider's charge, refund and webhook verifier) and mixing families is a bug the type checker cannot see. *Say:* "swap the factory, swap the whole kit." *Seen in:* database dialect clients, provider kits (one object yields bucket, queue and secrets), per-framework testing packages. *Confused with:* Factory Method (one product) and Builder (one complex product, many steps).

**Builder.** Fluent steps, then `build()`. *Problem:* a constructor with eight optional arguments, or an object that must be assembled and validated before use. *Say:* "many calls, then one product." *Seen in:* query builders (`.select().where().orderBy()`), schema libraries (`z.string().min(3)`), `supertest` request chains, `make URL` with `searchParams.append`. *Confused with:* a fluent interface that returns `this` but produces no distinct product. In MambaScript every `add: -> …; this` method is a builder step; `build: -> make Order @parts` ends it.

**Prototype.** Create by copying a configured instance. *Problem:* building from scratch is expensive or needs run-time configuration; copying a template and tweaking is cheaper. *Say:* "copy an instance instead of constructing one." *Seen in:* the language itself (`Object.create proto`), `structuredClone`, `{obj...}` copies in reducers, `make Map existing`, `Request.clone()`. *Confused with:* Memento (a snapshot to restore the *same* object) and Factory Method (fresh via `make`). See [Prototypes](/docs/hard-parts/prototypes/).

### Structural: how objects are composed

**Adapter.** Convert the interface you have into the one you want. *Problem:* your code says `gateway.charge {cents, token}`; the vendor says `sale dollarsString, nonce, callback`. *Say:* "a plug converter: same electricity, new shape." *Seen in:* `util.promisify`, HTTP client adapters over different transports, stream conversions, your own wrapper around a payment SDK. *Confused with:* Decorator (keeps the interface, adds behaviour), Facade (invents a new, simpler interface over several objects), Proxy (same interface, controls access).

**Bridge.** Two hierarchies composed, not multiplied. *Problem:* N kinds of notification times M delivery channels gives N times M blueprints. *Say:* "N plus M instead of N times M." *Seen in:* loggers with transports, a renderer abstraction over several hosts, an ORM's query API over dialect drivers. *Confused with:* Adapter (retrofitted after the fact; a bridge is designed up front) and Strategy (one algorithm, not a whole implementation hierarchy).

**Composite.** A tree whose leaves and branches share one interface (shown above). *Seen in:* the DOM, React children, abstract syntax trees, routers mounted in routers, menu trees. *Confused with:* Decorator (one child, adds behaviour) and Chain of Responsibility (a line, not a tree).

**Decorator.** Same interface, wrapped (shown above). *Seen in:* `memoize`, `debounce`, `once`, `withRetry`, higher-order React components, `React.memo`, Express's `asyncHandler fn`. *Confused with:* Adapter (changes the interface), Proxy (controls access, usually one layer, owns the subject's lifecycle), Composite (many children).

**Facade.** One door in front of a messy building. *Problem:* placing an order means inventory, payment, shipping and email in the right order with rollback, and three controllers each re-implement the dance. *Say:* "a unified, higher-level interface to a subsystem." *Seen in:* `fs.readFile` (open, stat, read, close), `fetch`, `express()`, a service-layer `placeOrder` function. *Confused with:* Adapter (matches an *existing* interface) and Mediator (two-way; subsystems talk back).

**Flyweight.** Share the intrinsic part, pass the varying part in. *Problem:* a million characters each with a style object, when only twenty styles exist. *Say:* "intern the shared part." *Seen in:* `Symbol.for key`, string interning, cached `Intl.NumberFormat` instances per locale, structural sharing in immutable libraries, identity maps in ORMs. *Confused with:* Singleton (exactly one) and an object pool (recycles *mutable* objects; flyweights are immutable). In MambaScript: `styles.get(key) ? styles.set(key, make Style key).get key`.

**Proxy.** A stand-in with the same interface that controls access. *Problem:* the real object is expensive (lazy proxy), remote (remote proxy), guarded (protection proxy) or cacheable (caching proxy). *Say:* "same interface; it decides when and whether to forward." *Seen in:* the `Proxy` object (reactivity systems, immutable drafts), lazy relations in an ORM, `import()` as a lazy module, service-worker caches, API client stubs. *Confused with:* Decorator (adds behaviour, stacks freely). In MambaScript the built-in is `make Proxy target, {get: (t, k) -> …, set: (t, k, v) -> …}`.

### Behavioural: how objects talk and divide responsibility

**Chain of Responsibility.** Each link handles, passes along, or stops. *Problem:* rate limiting, authentication, validation and logging as self-contained steps, without one giant `if` in the route. *Say:* "a pipeline where each link decides." *Seen in:* Express and Koa middleware (`(req, res, next) ->`), fetch interceptors, Redux middleware, DOM event bubbling with `stopPropagation`, exceptions unwinding the call stack. *Confused with:* Decorator (always forwards) and Composite (fans out). In MambaScript, a chain is a list of functions and `next = -> handlers[i++]? req, next`.

**Command.** A request as a value (shown above). *Seen in:* Redux actions, job queues, editor undo stacks, migrations with `up`/`down`, CLI command objects, every callback handed to `setTimeout`. *Confused with:* Strategy (*how* to do one thing, no history) and Memento (stores *state*, not the operation).

**Interpreter.** Grammar rules become node blueprints; evaluating is walking the tree. *Problem:* users or operators need to express rules ("price times qty minus discount") as data. *Say:* "a tiny language, a tree for it, an evaluator over a context." *Seen in:* regular expressions, template engines, query objects in a database driver, JSON Logic, `JSON.parse`, selector matching. *Confused with:* Visitor (operations live outside the nodes) and Composite (the structure without the evaluating job). In MambaScript, `evaluate: (context) -> @left.evaluate(context) + @right.evaluate(context)` on an `Add` blueprint, `context[@name]` on a `Variable`.

**Iterator.** `next()` and `done`, so any collection works with `forEvery … from`, spread and destructuring. *Seen in:* every `forEvery x from`, `Array.from`, Maps, Sets, generators, `for waitForIt` over streams, database cursors, paginated SDK iterators. *Confused with:* Visitor (pushes an operation in; an iterator pulls elements out) and Observer (pushes items to you; an iterator is pulled). See [Iterators and generators](/docs/hard-parts/iterators-and-generators/).

**Mediator.** Hub and spoke: peers never reference each other. *Problem:* a checkout form where the country select resets the region, the postcode validates against the country, and submit enables only when all are valid. *Say:* "all traffic goes through the coordinator, which owns the rules." *Seen in:* "lift state up" in React, a Flux dispatcher, a chat server and its rooms, a form library's `control` object. *Confused with:* Observer (one subject broadcasting; a mediator holds the *logic* between many) and Facade (one-way).

**Memento.** A sealed snapshot now, handed back later to roll back. *Problem:* undo, rollback, "restore draft", without callers poking at private fields. *Say:* "the originator makes and restores snapshots; the caretaker stores them and never looks inside." *Seen in:* time-travel debugging, `history.pushState state`, database savepoints, Git commits and stashes, form drafts in local storage. *Confused with:* Command (stores the operation and its inverse; small but every operation needs an undo) and Prototype (copies to make a *new* object). In MambaScript: `snapshot: -> structuredClone {@items, @total}` and `restore: (m) -> {@items, @total} = m`.

**Observer.** Subscribe, get pushed changes, unsubscribe (shown above). *Seen in:* `EventEmitter`, `addEventListener`, `AbortSignal`, `store.subscribe`, `useSyncExternalStore`, `MutationObserver`, WebSocket `onmessage`. *Confused with:* publish/subscribe (a broker in between; publisher and subscribers never meet) and Mediator (centralises logic).

**State.** An object that appears to change its blueprint (shown above). *Seen in:* statechart libraries, a promise's `pending → fulfilled | rejected`, `readyState` fields, stream modes, a checkout wizard, reducers that switch on `state.status`. *Confused with:* Strategy (the *client* picks; strategies do not know each other; states switch themselves).

**Strategy.** Plug in the algorithm (shown above). *Seen in:* `sort comparator`, authentication strategies, provider maps (`providers[name].charge`), storage engines, view engines, retry policies. *Confused with:* State (self-switching), Template Method (varies steps via inheritance; a strategy varies the whole algorithm via composition), Command (a request, often undoable).

**Template Method.** The parent owns the order of the steps; children fill in the blanks. *Problem:* CSV, JSON and spreadsheet exports all do fetch, filter, transform, serialise, store, notify, and each copy has drifted. *Say:* "the skeleton is fixed in one place; only the varying steps are open." *Seen in:* stream classes where you override `_transform` or `_write`, framework lifecycles that call your `render`, `JSON.stringify` calling your `toJSON`, test hooks around each test, model hooks before and after save. *Confused with:* Strategy (an object swaps the whole algorithm) and Factory Method (a template method whose varying step is "create the product"). In MambaScript: `export: -> @store @serialise @transform @fetch()` on the parent, with the four steps as methods a child `inheritsFrom` and overrides; or a plain function taking an options object of callbacks.

**Visitor.** New operations over a stable set of node types, without touching the nodes. *Problem:* a document tree needs render-to-HTML, render-to-Markdown, word count and link extraction, and adding each as a method on every node bloats the nodes. *Say:* "double dispatch: the node calls `visitor.visitHeading this`." *Seen in:* compiler traversals keyed by node type, lint rules, GraphQL's `visit`, CSS walkers, `JSON.parse` with a reviver. *Confused with:* Iterator (yields elements; the work is outside) and Interpreter (one operation lives on the nodes). In MambaScript, `accept: (visitor) -> visitor["visit#{@constructor.name}"] this` on every node is the whole mechanism.

## Where it breaks

**Reaching for a class where a function will do.** Strategy, Command, Decorator and Observer are, in a language with first-class functions, usually a function, a closure or a list of functions. The blueprint form is right when the participant has several methods or state of its own; otherwise it is ceremony.

**Singletons that hide state.** A module-level `make Map` is shared by every test in the process. Share a factory, or share a `reset`, as the [modules page](/docs/hard-parts/modules-in-depth/) and the [testing page](/docs/hard-parts/testing-with-jest/) say.

**Observers that are never removed.** Every `subscribe` without the matching unsubscribe is a leak and a source of handlers firing on objects that no longer exist. Return the unsubscribe function from `subscribe`, as the example does, and call it in cleanup.

**Decorator order.** `withCache withLogging(fn)` logs every call; `withLogging withCache(fn)` logs only the misses that reach `fn`, which is what the example shows. Decide the order on purpose and test it.

**State objects that hold state.** The state objects in the State pattern are usually stateless and shared (`Paid` can be one instance); per-order data belongs on the context. If a state object starts accumulating fields, it is becoming a second context.

**Mediator becomes a god object.** When every rule in the system lives in one coordinator, the hub is the hairball you were avoiding. Split by screen or by use case.

**Memento of a shallow copy.** `{@items...}` snapshots the array reference, not its contents, so a later `push` changes the "snapshot". Use `structuredClone` or copy each level you intend to restore.

**Confusing look-alikes.** Adapter, Decorator, Proxy and Facade all wrap something; State and Strategy have the same structure; Command and Memento both support undo. The *Confused with* lines above are the test: what is varied (the interface, the behaviour, the access, the algorithm, the state, the operation) names the pattern.

## In the course

- 3.4 Objects and Orcs (Object-Oriented Programming): one blueprint, five hundred knights; the first place Strategy and State are a better answer than a growing `consider` — /learn/3-4-objects-and-orcs/
- 4.3 The Listening Door (Create a server with Express): middleware is Chain of Responsibility, the router is a Composite, the error handler is a boundary — /learn/4-3-the-listening-door/
- 4.11 The Second Circle (Effects, forms, and shared state): lifting state up is Mediator; effects subscribe and unsubscribe like Observers — /learn/4-11-the-second-circle/
- 9.5 Grand Architecture (System Design Fundamentals): the design document names its patterns so that a reviewer can argue with the boxes — /learn/9-5-grand-architecture/

## Go deeper

- Refactoring.Guru's catalogue of the twenty-three patterns, with structure diagrams — https://refactoring.guru/design-patterns
- The course's pattern cards (the source of this page's catalogue, in the owner's words): the Design Patterns section of the Super Coder prep library
- MDN: Inheritance and the prototype chain, for the mechanism under every `blueprint` here — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain
- Smooth MambaScript, chapter 8, Object Orientation — /book/08-object-orientation/
- Reference: `blueprint` → `class`, `inheritsFrom` → `extends`, `super` — /docs/reference/#blueprint--class, /docs/reference/#inheritsfrom--extends-super
- Related pages: /docs/basics/blueprints/, /docs/hard-parts/prototypes/, /docs/hard-parts/this/, /docs/hard-parts/iterators-and-generators/, /docs/hard-parts/data-structures-and-algorithms/
