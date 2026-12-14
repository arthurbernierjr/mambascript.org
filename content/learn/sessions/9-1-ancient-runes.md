---
title: Ancient Runes
subtitle: Types in MambaScript, with TypeScript for Comparison
hook: "A struct describes a shape, an annotation states a promise, and --strict checks the promises the compiler can see. Today you validate unknown JSON at runtime, then carry the checked values through your MambaScript program."
read: 60
artifact: "A strict MambaScript practice project with quest and character parsers, malformed-input tests, and a written distinction between compiler checks and runtime validation"
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/types-in-depth/
  - /docs/reference/vs-typescript/
say:
  - "An annotation is a claim; a validator is a program that checks a value."
  - "Strict mode makes reported type errors fatal; it does not make every unannotated value known."
  - "A struct disappears from the emitted JavaScript. Keep the guard at the boundary."
---

## The hook

Eight units of MambaScript, and the guild hall has accumulated something more valuable than syntax: behavior you can demonstrate. A message reaches its recipient. A second account cannot read it. An empty field earns a useful response. Unit 7 put those promises into tests. Today you add another kind of evidence, one that catches some mistakes before those tests start. You will state the shape a function expects, ask the compiler to check the claims it can see, and keep a running guard where data arrives from outside.

This is not your first meeting with annotations. Unit 3 introduced `::`, `struct`, nullable values, and `--strict`. Here you use them to protect a small program with a real boundary. The project is `~/projects/mambascript-practice`. Its first file reads a quest from JSON; its second creates a character from a proposed name and class. The data structures and algorithm sessions that follow will live beside them. Your artifact is a project that rejects malformed input deliberately, with a test naming every rejection, rather than a project whose compiler happened to say nothing.

> *A rune on the door does not stop the thief. It tells the guard what to check.*

TypeScript is useful comparison material because you will read it in dependency documentation. It is not a new language requirement for the capstone. The runnable programs here are MambaScript 2.0, and your server, client, tests, and later capstone continue in MambaScript. When this page names a TypeScript feature, it says where the comparison ends. Translating punctuation does not transfer a compiler's guarantees.

## The idea

A type is a claim about a value. `level :: Int = 1` claims that level is an integer. A parameter annotated `amount :: Number` claims that a numeric amount belongs there. A struct names an object's expected fields. The compiler reads the claims it understands and reports disagreements: a string stored in an integer, a missing required member of a literal assigned to a struct, or a misspelled member on a known shape. With `--strict`, a reported type error stops compilation. Without that flag the normal checker reports warnings and compilation can continue.

The claims are not validators. The compiler emits JavaScript and erases the annotations. It does not intercept a future HTTP response, inspect a database record fetched next Tuesday, or enforce an invariant on a third-party library's return value. Every outside value needs a check that actually runs. That is why the program has three stages: uncertain input at the edge, a parser that builds a trusted value, and small functions that consume that value. An annotation and a parser have different jobs even when they describe the same object.

MambaScript's type system is gradual. An unannotated or externally produced value can remain `Any`. That value can flow into an annotated variable without proving its runtime shape. This is useful for working with the JavaScript ecosystem, and it is also a limit you must understand. `--strict` does not mean TypeScript's `noImplicitAny`, does not synthesize package declarations for Express, and does not promise to infer every relationship in a large application. The absence of a diagnostic is evidence about the checker's view, not evidence that a user sent a valid body.

What you should be able to draw on a napkin: JSON arrives; a guard rejects non-objects and arrays; field checks reject the wrong kinds of values; a fresh object is built with exactly the accepted fields; functions use that object; tests send malformed inputs through the same guard. Draw the compiler beside the internal functions, and the runtime validator on the incoming arrow. Neither box replaces the other.

### Annotate what the reader must rely on

Begin with function boundaries and domain shapes. You can read `name = 'Bran'` without an annotation. A function argument has no such value in front of you. Write its expected type when that promise matters, and annotate a return when callers depend on it. The goal is a contract another person can understand without executing the function in their head. Adding annotations to every temporary expression is not the goal.

The useful numeric names are `Int`, `Float`, and `Number`; use `Number` for ordinary arithmetic that may include a fraction. `String` and `Boolean` describe text and yes/no values. `T[]` describes an array of a given element type. `T?` permits absence. The difference between `String[]?` and `String?[]` matters: the first is an optional whole array, and the second is an array whose individual elements may be absent. Write down which one your API returns rather than making every caller guess.

```mamba
level :: Int = 1
price :: Number = 12.5
name :: String = 'Bran'
active :: Boolean = yes
aliases :: String[] = ['The Smith', 'Bran']
guild :: String? = nothing
optionalNames :: String?[] = ['Sera', nothing]
maybeNames :: String[]? = nothing

add = (left :: Number, right :: Number) :: Number -> left + right
present add price, 2
```

An empty case belongs in the contract. A queue can be empty; a lookup can miss; a requested record can have been deleted. Do not write a non-null claim merely because today's fixture contains an item. Decide whether the operation returns `nothing`, throws a named error, or returns a result object. Then test that decision. A nullable annotation documents the possibility, while an actual branch decides what the application does with it.

### Shapes, status strings, and what the compiler does not infer

A `struct` describes fields without constructing an instance. The runtime object is still an ordinary JavaScript object. A parsed JSON object can therefore satisfy the shape without a constructor. It also means a struct is not a schema validator and does not make a field immutable. If an identifier must not change, avoid exposing a mutating operation and write a test for the operations you do expose.

```mamba
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

quest :: Quest =
  id: 'q1'
  title: 'Repair the gate'
  status: 'open'
  hero: nothing

label = (item :: Quest) :: String -> "#{item.title}: #{item.status}"
present label quest
```

The status annotation says `String`, because that is what the MambaScript contract represents here. It does not say only `open`, `done`, or `failed`. A runtime membership check enforces those three allowed strings. Keeping that limit visible is better than pretending an imported TypeScript literal-union declaration exists in this compiler. Likewise, a result shaped `{ok, item, reason}` is useful application design, but you still branch and validate explicitly; do not assume the checker performs TypeScript's complete discriminated-union narrowing.

If you already know TypeScript, its `interface Quest` corresponds in purpose to this struct, and `title: string` corresponds to `title :: String`. A TypeScript `readonly` modifier, `value is Quest` predicate, `Record<K,V>` mapped shape, or `Partial<T>` utility is not something you can paste into MambaScript. The [comparison](/docs/reference/vs-typescript/) describes the boundary. Use a separate struct for a create request or a list row when those shapes differ. A few explicit definitions that say exactly what the route accepts are easier to review than an invented shorthand the language never supported.

### Unknown data is a runtime fact

The word unknown in this lesson describes evidence, not a promise that MambaScript has TypeScript's `unknown` keyword. A JSON result starts uncertain even when the compiler accepts it. Put the check next to the read. First exclude `nothing`, arrays, and primitives. Then check each accepted field. For text, distinguish a string from a nonempty string. For numbers, distinguish a JavaScript number from a finite number. For an identifier, distinguish text from text that fits the identifier grammar.

Build a new result rather than returning the input object unchanged. The new object is the allowlist. An unexpected `role` or `ownerId` cannot sneak through merely because a future database schema learns that field. When the parser fails, return `nothing` or a structured error; choose one convention and use it everywhere in this small project. A parser that sometimes throws, sometimes returns a false value, and sometimes returns the original input makes the caller do three jobs.

### Generics keep relationships, not runtime guarantees

A generic shape lets you name a relationship without picking one concrete element type. `struct Box<T>` can hold an item of `T`. An explicit `Box<Int>` use checks the concrete contract that follows from that choice. This is useful vocabulary for the containers next session. It still does not validate deserialized JSON, and type arguments are not runtime tags you can inspect.

```mamba
struct Box<T>
  value :: T

countBox :: Box<Int> = {value: 3}
nameBox :: Box<String> = {value: 'Sera'}
present countBox.value, nameBox.value
```

Do not make a generic container before the operations are clear. First state what empty means, which operations mutate, and whether callers receive copies. If the first item added must be the first item removed, choose a queue. A stack removes the newest item first. The contract begins in behavior and the types describe the behavior you chose. In the next session, use ordinary blueprints with explicit fields and methods before adding more type machinery.

### Two run loops, one source language

There are two useful loops here. `npx mamba --strict src/quest.mamba` compiles and runs a source file. `npx mamba --strict --cjs -c -o dist src/*.mamba` emits JavaScript you can inspect and run with Node. Both start from MambaScript. Keep the project CommonJS so the Node registration hook used by the tests and the generated modules agree. There is no TypeScript compiler, no `tsconfig.json`, and no `.ts` source to strip.

Use extensionless local module specifiers such as `grab {parseQuest} from './quest'`. The registration hook can resolve the MambaScript source during development, and Node can resolve `quest.js` in a compiled output directory. An explicit `.mamba` suffix in generated CommonJS would still point at source; it would not magically become `.js`. This is a practical reason to inspect the compiled output once, not just trust that a file appeared.

## The demonstration

Create the shared practice folder. Install the MambaScript 2.0 package you have been using since Unit 3. Keep dependency versions in the lockfile so a later exercise uses the same compiler you verified today.

```bash
mkdir -p ~/projects/mambascript-practice/src ~/projects/mambascript-practice/tests
cd ~/projects/mambascript-practice
npm init -y
npm install --save-dev mambascript@2
npm pkg set 'scripts.test=node --require mambascript/register --test tests/*.test.mamba'
npm pkg set 'scripts.build=mamba --strict --cjs -c -o dist src/*.mamba'
printf 'node_modules/\ndist/\n' >> .gitignore
git init -b main
```

Put this in `src/quest.mamba`. It checks quest statuses, accepts an explicitly absent hero, formats a label and stores quests in a chest. The parser owns the boundary. A name can be a string and still be unacceptable; notice that whitespace is trimmed before the title is accepted.

```mamba
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

statuses = ['open', 'done', 'failed']

isQuestStatus = (value) -> typeof value is 'string' and value in statuses

parseQuest = (value) :: Quest? ->
  return nothing unless (value exists and typeof value is 'object' and not Array.isArray value)
  return nothing unless (typeof value.id is 'string' and value.id.trim().length > 0)
  return nothing unless (typeof value.title is 'string' and value.title.trim().length > 0)
  return nothing unless isQuestStatus value.status
  return nothing unless (value.hero is nothing or typeof value.hero is 'string')
  id: value.id.trim()
  title: value.title.trim()
  status: value.status
  hero: value.hero

questLabel = (quest :: Quest) :: String ->
  hero = quest.hero orElse 'unclaimed'
  "#{quest.title} [#{quest.status}] — #{hero}"

blueprint Chest
  constructor: (@capacity) -> @items = []
  add: (item) ->
    return no if @items.length >= @capacity
    @items.push item
    yes
  all: -> @items.slice()

share {parseQuest, isQuestStatus, questLabel, Chest}
```

The parser does not accept an omitted `hero`; the convention is a present field containing a string or `nothing`. That decision is small, but it makes every caller simpler. If your production API omits optional fields, change the parser deliberately and add the corresponding case to the tests. A validator is not correct in the abstract. It is correct for the contract the rest of the program expects.

The chest deliberately uses a plain blueprint. `@items` is created in the constructor so each chest gets its own array. Defining one shared mutable collection on the prototype would let one character's inventory appear in another's chest. `all()` returns a copy so pushing into the returned list does not bypass capacity. The items themselves are not deeply cloned. State that limit rather than calling the collection immutable.

Put the following in `tests/quest.test.mamba`. These are running assertions, not comments describing what you hope happens. The first checks the successful shape and ignores an extra field. The second checks several distinct failures. Separate those failures later if a single large test becomes difficult to diagnose.

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {parseQuest, questLabel, Chest} from '../src/quest'
test 'a valid quest is copied into the accepted shape', ->
  input = {id: 'q1', title: ' Repair the gate ', status: 'open', hero: nothing, role: 'admin'}
  quest = parseQuest input
  assert.equal quest.title, 'Repair the gate'
  assert.equal quest.role, missing
  assert.equal questLabel(quest), 'Repair the gate [open] — unclaimed'
  chest = make Chest 1
  assert.equal chest.add(quest), yes
  assert.equal chest.add(quest), no
  copy = chest.all()
  copy.pop()
  assert.equal chest.all().length, 1

test 'malformed quests fail at the boundary', ->
  forEvery input in [nothing, 'quest', [], {}, {id: 'q1', title: 'Gate', status: 'open'}, {id: 'q1', title: 'Gate', status: 'lost', hero: nothing}]
    assert.equal parseQuest(input), nothing
```

Run `npm test`. Both tests pass. Run `npm run build`, then inspect `dist/quest.js`: the struct and `::` annotations are absent; the `typeof` checks, status membership, and fresh object construction remain. The compiler erased the claims and kept the guard. A generated program with no guard would have no runtime protection just because its source once contained a struct.

Here is the boundary as a standalone model. It runs in the lesson worker without files, a database, or Node's assertion package. Change one malformed input and predict the result before running again. The checkpoint proves these cases; it does not claim to fuzz every possible input or certify the whole capstone.

```mamba run=checkpoint-9-1
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

parseQuest = (value) :: Quest? ->
  return nothing unless (value exists and typeof value is 'object' and not Array.isArray value)
  return nothing unless (typeof value.id is 'string' and value.id.trim().length)
  return nothing unless (typeof value.title is 'string' and value.title.trim().length)
  return nothing unless value.status in ['open', 'done', 'failed']
  return nothing unless (value.hero is nothing or typeof value.hero is 'string')
  id: value.id.trim()
  title: value.title.trim()
  status: value.status
  hero: value.hero

check = (condition :: Boolean, message :: String) -> panic message unless condition
valid = parseQuest {id: 'q1', title: ' Gate ', status: 'open', hero: nothing, role: 'admin'}
check valid.title is 'Gate', 'trimmed title'
check not Object.prototype.hasOwnProperty.call(valid, 'role'), 'extra field excluded'
forEvery bad in [nothing, [], {}, 'quest', {id: 'q1', title: '', status: 'open', hero: nothing}, {id: 'q1', title: 'Gate', status: 'lost', hero: nothing}]
  check parseQuest(bad) is nothing, 'bad input rejected'

present 'ok: checkpoint-9-1'
```

## Where it breaks

### An annotation stands where a parser belongs

A response arrives, you assign it to `quest :: Quest`, and the compiler accepts the assignment because the source value is uncertain. The field is missing at runtime and the crash lands in a template three files away. The symptom is a runtime failure in a project whose strict compilation passed. The cause is an annotation being treated as a check. It never inspected the received value.

Find the read, not just the crash. Put `parseQuest` immediately after decoding JSON. Handle `nothing` there, while you can still name the external system and the response that failed. Returning a 502 for a malformed upstream response, or a 400 for a malformed user's request, is an application choice; throwing deep inside rendering loses the information needed to make that choice. Keep the boundary test beside the parser so a later simplification cannot silently remove it.

### Any spreads silently

One uncertain return value can pass through several annotated callers without becoming trustworthy. The symptom is a misspelled property that compiles and a handler that discovers the mistake only during a request. The cause is relying on inference where the compiler has no concrete shape to follow. MambaScript's strict mode reports errors it discovers; it does not forbid every uncertain value.

Trace the value back and name the boundary in a comment. Wrap the library call in a small function. Check the returned fields, then construct the application's shape. Do not add `Any` everywhere to silence a report; equally, do not promise that deleting the word `Any` removes uncertainty. The review question is which runtime checks establish the shape, and which tests would fail if those checks disappeared.

### Compile success becomes the only evidence

Compilation succeeds and the program still throws on an empty array, a missing database row, or a rejected fetch. The compiler did not run the request. It did not prove the server reachable, the database populated, or the user's permissions correct. Keep behavior tests on the branches that annotations make feel unlikely. The smallest version feeds a malformed object to the parser and expects `nothing`.

Break the runtime check deliberately in a temporary edit. Remove the status membership guard. Strict compilation can still succeed because status remains a string. The malformed-status test now fails. Restore the guard. Then give a known integer variable a string value and observe a compiler diagnostic. These are two different reporters catching two different defects. Record both, because the distinction is the point of the session.

## Your turn

Build a character from checked input. Use a struct to describe the result and guards to enforce the rules below.

1. Create `src/runes.mamba`. Define `Stats` with strength, intelligence, dexterity, and constitution as numeric fields. Define an inventory item shape with id, name, and kind. Define a character shape with id, name, `heroClass`, level, stats, health, maxHealth, inventory, and nullable guild. Use `heroClass` for the character’s role to avoid the reserved word `class`. Keep `heroClass` and `kind` as strings. Enforce the four roles below and document which item kinds you accept.
2. Keep four base-stat rows: warrior `(15,5,8,14)`, mage `(4,16,7,6)`, rogue `(8,8,16,7)`, and healer `(5,14,6,10)`, in strength/intelligence/dexterity/constitution order. `createCharacter` copies the selected row, starts level at one, sets both health values to constitution times ten, creates a fresh inventory array, and starts guild at `nothing`. Generate an id with Node's crypto module in the application file.
3. Write `parseCharacter(value)`. It accepts a name that remains nonempty after trimming and a `heroClass` matching one of the four roles, trims the name, creates the character, and copies guild only when it is a string. A missing name, an array, a primitive, or an unsupported class returns `nothing`. Decide and document whether an explicitly invalid guild causes rejection or is ignored; make the test match that decision.
4. Write `addToInventory(character, item)`. At twenty items it returns an unsuccessful result with reason `full`. An existing id returns reason `duplicate`. Otherwise it pushes once and returns the accepted item. Write `takeDamage` to return a copied character whose health is bounded below by zero. Do not mutate the original character while claiming to return a new one.
5. Write three character tests: a warrior has health 140; malformed name/class inputs are rejected; adding an item twice returns the duplicate result without increasing inventory size. Add the capacity boundary, a damage amount larger than remaining health, and two characters whose inventories must stay independent. These latter cases catch representation bugs the happy path will never find.
6. Run `npm test` and `npm run build`. Record the observed counts instead of copying an expected count from a different test runner version. Inspect the output once for erased annotations and surviving guards. Break and restore the status check and the known-type assignment as described above, preserving the diagnostic text in the README and redacting local paths before you share it.

Before writing the parser, make a table with input, expected result, and reason. Include `nothing`, an empty object, a blank name, `bard`, `warrior`, and a name with spaces around it. The table makes disagreement visible before code makes it expensive. You can then turn each row into a test and watch the implementation satisfy a contract you already chose.

## The quest

The deliverable is the practice project with `src/quest.mamba`, `src/runes.mamba`, two test files, the dependency lockfile, and a README. The README states the source run loop, the compiled run loop, and one sentence about what each proves. Publish the repository using the Git workflow from Unit 1 when you are ready to share it; no deployed server is needed for these exercises.

Keep four pieces of evidence. First, the test output with pass and failure counts. Second, the strict build command and its result. Third, the two deliberate breakages, naming which reporter noticed each one and why the other did not. Fourth, a boundary inventory: JSON parsing, the crypto call, any external library result, and the runtime checks or assumptions attached to each. A blank inventory is less honest than a short list of uncertainties you can explain.

Review one function without looking at its implementation. Read only its name, parameters, return contract, and tests. Can you tell whether it mutates its argument, how it represents failure, and what it promises about extra fields? If not, improve the contract or the test name. That review is practice for reading the data structures next session, where a small missing detail about mutation or empty state changes the meaning of an entire algorithm.

## Side quests

Read [types in depth](/docs/hard-parts/types-in-depth/) for the compiler's supported contracts and limits. Read the [TypeScript comparison](/docs/reference/vs-typescript/) when a dependency example uses interfaces, predicates, or utility types; translate the intent, then check what MambaScript actually supports. The [regular-expression chapter](/docs/hard-parts/regular-expressions/) is the next boundary tool when an id must follow a grammar rather than merely be a string.

The compiler's `tdd/course` collection is a companion reference for later algorithms. Those tests exercise MambaScript representations, including ordinary blueprint properties and explicit methods where JavaScript examples used getters. Use them to check a language question after attempting the exercise, not as a substitute for writing your own invariant and test cases.

## Before next session

Next session the subject changes from shape to cost. You will measure membership tests, compare a shifting queue with a head-index queue, and build a stack and linked list. The files go in this same `src` folder and use the same test command. Reread the nullable and array contracts, then write one sentence saying what an empty queue should return.

Nothing needs to run between sessions. Stop any exploratory process, commit the practice project, and leave the README with the exact commands that worked. You arrive with a guarded boundary, passing tests, a strict build, and a precise sentence about what the compiler did not prove. That last sentence is part of the artifact, because the next five sessions reward knowing where your evidence stops.
