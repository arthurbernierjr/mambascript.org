---
title: Ancient Runes
subtitle: Types in MambaScript, with TypeScript for Comparison
hook: "The board says the gate is lost. The build passed. Who let that word onto the board?"
read: 60
artifact: "A strict MambaScript practice project with quest and character parsers, malformed-input tests and a README showing which mistakes each check caught"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/structs-and-types/
  - /docs/hard-parts/types-in-depth/
  - /docs/reference/vs-typescript/
say:
  - "Lost is a perfectly good string. Is it a quest status?"
  - "Show me the line that runs when tomorrow’s message arrives."
  - "If the sender left out the hero, how do we know the job is free?"
---

## The hook

Sera’s halfway up a ladder when Bran arrives with a second ladder.

“I took the gate job.”

“So did I. Look at the board.”

> Repair the gate [open] — unclaimed

You check the message that put the job on the board. There’s a title, an id and a status. Nobody sent the name of the hero. The board filled in **unclaimed**.

What if the clerk who sent the message simply forgot to copy that part?

Last unit you had to decide what an empty cell meant. Today we get to make the rule. The clerk must send `"hero":null` to say the job is free. If the field is missing, we’ll hold the card for review. One ladder is plenty.

## The idea

### What would you ask the compiler to catch?

The guild uses three statuses, `open`, `done` and `failed`. Here’s another card from the same clerk.

```mamba
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

quest :: Quest =
  id: 'q1'
  title: 'Repair the gate'
  status: 'lost'
  hero: nothing

present quest.title, quest.status
```

Would you let it through? How about the compiler?

Even with `--strict` this prints `Repair the gate lost`. Read `status :: String` aloud. *Status is a string.* The clerk kept that promise. We forgot to ask the second question. *Which strings do we accept?*

The five lines at the top describe a **struct**, a name for a shape. The indented fields under `quest` make an actual object. If you delete its title, the checker can compare the remaining fields with `Quest` and point out the mismatch. If you type `quest.titel`, it can tell you there’s no such member. The compiler drops the struct and the annotations when it writes JavaScript.

A **guard** is a decision in the running program. `return nothing unless value.status in ['open', 'done', 'failed']` keeps the fourth status off the board. That line survives compilation. So will the check for a missing hero.

![](diagram:session-9-1/fig1-model)

### Follow one message all the way through

1. Read the text. `JSON.parse` can tell us whether the punctuation is legal. Even `42` and `[]` are legal JSON.
2. Inspect the decoded value. Check for a record, then check each field. Build a fresh quest from the fields we accept. If a check fails, return `nothing`.
3. Give the formatter a checked quest. If there’s no quest, tell the clerk to check the card. Keep the bad card away from the formatter.

The spot where outside data enters your code is a **boundary**. There’s one at a form submission, another at a database read and another at the response from a library. As you read the program, put your finger on the line that checks the value at each boundary.

Why check it yourself when you can write `:: Quest`? Try this in the playground. Guess the second part of the output before you run it.

```mamba
level :: Int = JSON.parse '"7"'
present typeof level, level + 1
```

You get `string 71`. Those inner double quotes are part of the JSON. Take them out, leaving `JSON.parse '7'`, and you get `number 8`.

MambaScript’s checker can infer some types. Others, including this parse result, can reach an assignment as `Any`. The checker lets that value through. It can then check later uses of `level` as if you had an integer. At runtime you still have the string. This mix of typed and untyped code is called **gradual typing**. The default mode reports type mistakes and lets you continue. Strict mode stops compilation on a type error the checker finds. Both versions of this experiment pass.

![](trace:runesNumber)

### Put the question mark where the uncertainty lives

You saw `::` in [Structs and types](/docs/basics/structs-and-types/). Use it where a reader would otherwise have to guess. What goes into a function? What comes back? What can be absent?

```mamba
level :: Int = 1
price :: Number = 12.5
active :: Boolean = yes
aliases :: String[] = ['The Smith', 'Bran']
guild :: String? = nothing
seats :: String?[] = ['Sera', nothing]
guestList :: String[]? = nothing

add = (left :: Number, right :: Number) :: Number -> left + right
present add price, 2
```

That prints `14.5`. An `Int` holds whole numbers. A `Float` can hold a fraction. `Number` works for either. If the price comes from outside, `Number.isFinite` can also rule out infinity and `NaN`.

Now picture the guild supper. There are two seats. Sera took the first. The second seat is empty. We know the length of `seats`. How many guests are on `guestList`? We don’t even have the list yet.

Read `T?` as allowing `T`, `nothing` (JavaScript `null`) or `missing` (`undefined`). `String?[]` puts the question mark on each seat. `String[]?` puts it on the list. Check individual entries when you depend on them. Even a strict build can let an empty seat through in a nullable list.

That’s why the question mark on `hero` leaves work for us. We accept a string or `nothing`. A missing key reads as `missing`, so our guard will turn that card away.

![](trace:runesKey)

### If the package instructions are in TypeScript

You might see `interface Quest` and `title: string`. Read those as a named shape and a text field, much like `struct Quest` and `title :: String`. A TypeScript author might go further and write `type Status = 'open' | 'done' | 'failed'`. That’s a **literal union**. It names the permitted strings for the type checker. An incoming message still needs a running check in either language.

MambaScript 2.0 uses `String` and our membership test here. A TypeScript example using `readonly`, `value is Quest`, `Record` or `Partial` takes more translation. Start by writing the fields that one operation actually needs. A create request and a row on a board can have different structs. See [MambaScript vs TypeScript](/docs/reference/vs-typescript/) for a worked comparison. You can do this whole unit in MambaScript.

### One box, two uses

```mamba
struct Box<T>
  value :: T

countBox :: Box<Int> = {value: 3}
nameBox :: Box<String> = {value: 'Sera'}
present countBox.value, nameBox.value
```

This prints `3 Sera`. The `T` in this **generic** stands for a type you’ll choose later. Swap the two records and the checker can flag both assignments. There’s no `T` attached to the objects at runtime.

What happens when a box is empty? Can you put two things in? Do you get back the oldest thing or the newest? The type of one item won’t settle any of those questions. We’ll make one collection today and use it to practice asking them.

## The demonstration

### Set up the practice project

Use a separate folder for the next few sessions. You’ll need Node, npm and Git. These commands use a shell such as Bash. If you already have this project, keep your work and check the scripts below before adding the new files.

```bash
mkdir -p ~/projects/mambascript-practice/src ~/projects/mambascript-practice/tests
cd ~/projects/mambascript-practice
npm init -y
npm pkg set type=commonjs
npm install --save-dev --save-exact mambascript@2.0.4
npm pkg set 'scripts.test=node --require mambascript/register --test tests/*.test.mamba'
npm pkg set 'scripts.build=mamba --strict --cjs -c -o dist src/*.mamba'
printf 'node_modules/\ndist/\n' >> .gitignore
git init -b main
npx mamba --version
```

Keep the lockfile and write down the version you got. `npm test` asks Node to load the MambaScript registration hook so it can run the source tests. `npm run build` checks the files in `src` in strict mode and writes CommonJS JavaScript to `dist`. Do both. The test command by itself doesn’t require a strict build.

### Turn a message into a quest

Save this as `src/quest.mamba`. Start reading at `readQuest`. Where does a broken line of JSON go? Now follow the same path with a perfectly spelled status of `lost`.

```mamba
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

statuses = ['open', 'done', 'failed']
isQuestStatus = (value) :: Boolean -> value in statuses
hasText = (value) :: Boolean -> typeof value is 'string' and value.trim().length > 0

parseQuest = (value) :: Quest? ->
  return nothing unless value exists and typeof value is 'object'
  return nothing if _.isArray value
  return nothing unless hasText value.id
  return nothing unless hasText value.title
  return nothing unless isQuestStatus value.status
  return nothing unless value.hero is nothing or typeof value.hero is 'string'
  id: value.id.trim()
  title: value.title.trim()
  status: value.status
  hero: value.hero

readQuest = (line :: String) :: Quest? ->
  attempt
    value = JSON.parse line
  onFail
    return nothing
  parseQuest value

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

share {readQuest, parseQuest, isQuestStatus, questLabel, Chest}
```

Only the decode sits inside `attempt`. A bad closing brace sends us to `onFail`. If we introduce a bug inside `parseQuest`, we’ll still see it.

The first two guards deal with a JavaScript surprise. `typeof` reports `'object'` for both `nothing` and arrays. We check existence and use `_.isArray` from MambaScript’s standard library. Only then do we ask about fields. In `hasText` the left half of `and` protects the call to `trim()`. The new record at the end of `parseQuest` is the function’s return value. Look for `role` in that record. What will happen if a sender adds one?

One more detail matters. We accept **any** string for `hero`, even an empty one. `orElse` uses its fallback only for `nothing` and `missing`. If the guild wants to forbid blank names too, it’ll need a new rule and a test. You’ll make that rule for character names shortly.

### Run the board two ways

Put the clerk’s three messages in `src/read.mamba`. Keep the import as `'./quest'`. The hook can find `quest.mamba` from source and Node can find `quest.js` beside the compiled program. A literal `.mamba` suffix would still say `.mamba` after compilation.

```mamba
grab {readQuest, questLabel} from './quest'

lines = [
  '{"id":"q1","title":" Repair the gate ","status":"open","hero":null,"role":"admin"}'
  '{"id":"q1","title":"Repair the gate","status":"lost","hero":null}'
  '{"id":'
]

forEvery line in lines
  quest = readQuest line
  if quest exists
    present questLabel quest
  otherwise
    present 'Check the quest'
```

```bash
npx mamba --strict src/read.mamba
npm run build
node dist/read.js
```

Both runs print the same three lines.

```text
Repair the gate [open] — unclaimed
Check the quest
Check the quest
```

![](checkpoint:read)

The last two lines look alike. Which message got as far as `parseQuest`? Open `dist/quest.js`. Find `JSON.parse`, `typeof` and the call to `isQuestStatus`. Try finding `struct Quest` or `:: String`. Which part of your program will still be at work when the next message shows up?

### Give the second ladder a test

In `tests/quest.test.mamba` we’ll keep one good card beside several near misses. Find the card that has a status of `done` but leaves out the hero. How would you know if somebody silently started accepting it?

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {readQuest, parseQuest, questLabel, Chest} from '../src/quest'

test 'copy only the four fields and trim the id and title', ->
  input = {id: ' q1 ', title: ' Repair the gate ', status: 'open', hero: nothing, role: 'admin'}
  quest = parseQuest input
  assert.notEqual quest, input
  assert.deepEqual quest, {id: 'q1', title: 'Repair the gate', status: 'open', hero: nothing}
  assert.equal questLabel(quest), 'Repair the gate [open] — unclaimed'

test 'read JSON and distinguish a named hero from an omitted field', ->
  quest = readQuest '{"id":"q1","title":"Gate","status":"done","hero":"Sera"}'
  assert.equal questLabel(quest), 'Gate [done] — Sera'
  assert.equal readQuest('{"id":'), nothing
  assert.equal readQuest('{"id":"q1","title":"Gate","status":"done"}'), nothing

test 'reject a status outside the list', ->
  assert.equal parseQuest({id: 'q1', title: 'Gate', status: 'lost', hero: nothing}), nothing

test 'reject bad records before formatting', ->
  bad = [
    nothing, 'quest', [], {}
    {id: ' ', title: 'Gate', status: 'open', hero: nothing}
    {id: 'q1', title: 7, status: 'open', hero: nothing}
    {id: 'q1', title: '  ', status: 'open', hero: nothing}
    {id: 'q1', title: 'Gate', status: 'open', hero: 7}
  ]
  forEvery input in bad
    assert.equal parseQuest(input), nothing, JSON.stringify(input)

test 'a chest owns its list and respects its limit', ->
  quest = parseQuest {id: 'q1', title: 'Gate', status: 'failed', hero: nothing}
  chest = make Chest 1
  other = make Chest 1
  assert.equal chest.add(quest), yes
  assert.equal chest.add(quest), no
  copy = chest.all()
  copy.pop()
  assert.deepEqual chest.all(), [quest]
  assert.deepEqual other.all(), []
```

Run `npm test`. If the summary groups the checks under a filename, run `npx mamba --strict tests/quest.test.mamba` to see all five names and any assertion details. Keep this trick for the next few sessions.

The last test is about the chest. Each call to `make Chest` gets a new array in the constructor. `all()` gives you a **shallow copy**. Taking the last card out of the copy leaves the chest alone. Editing a card itself would still edit the shared object. What test would you write if you wanted separate cards too?

### Try it here

Back at the gate, change just one thing. Delete `,"hero":null` from the first message below. Predict the first check that will fail. Restore the field and run it again.

```mamba run=checkpoint-9-1
struct Quest
  id :: String
  title :: String
  status :: String
  hero :: String?

statuses = ['open', 'done', 'failed']
isQuestStatus = (value) :: Boolean -> value in statuses
hasText = (value) :: Boolean -> typeof value is 'string' and value.trim().length > 0

parseQuest = (value) :: Quest? ->
  return nothing unless value exists and typeof value is 'object'
  return nothing if _.isArray value
  return nothing unless hasText value.id
  return nothing unless hasText value.title
  return nothing unless isQuestStatus value.status
  return nothing unless value.hero is nothing or typeof value.hero is 'string'
  id: value.id.trim()
  title: value.title.trim()
  status: value.status
  hero: value.hero

readQuest = (line :: String) :: Quest? ->
  attempt
    value = JSON.parse line
  onFail
    return nothing
  parseQuest value

check = (condition :: Boolean, message :: String) -> panic message unless condition
card = readQuest '{"id":"q1","title":" Repair the gate ","status":"open","hero":null,"role":"admin"}'
check card exists, 'expected a quest'
check card.title is 'Repair the gate', 'trim the title'
check not Object.hasOwn(card, 'role'), 'drop extra fields'
check readQuest('{"id":') is nothing, 'reject broken JSON'
check readQuest('{"id":"q1","title":"Gate","status":"open"}') is nothing, 'ask about the hero'
forEvery bad in [nothing, [], {}, 'quest', {id: 'q1', title: ' ', status: 'open', hero: nothing}, {id: 'q1', title: 'Gate', status: 'lost', hero: nothing}]
  check parseQuest(bad) is nothing, 'reject bad data'
present 'ok: checkpoint-9-1'
```

![](checkpoint:checkpoint-9-1)

## Where it breaks

### A bad card gets through a good build

Remove just `return nothing unless isQuestStatus value.status` from `src/quest.mamba`. Run `npm run build`, then `node dist/read.js`. You’ll see `Repair the gate [lost] — unclaimed` on the second line. The build succeeded. The field still contains a string.

Now run `npm test` and `npx mamba --strict tests/quest.test.mamba`. Find **reject a status outside the list**. The test expected `nothing` and received an object. Save that observation in your README. Restore the line, rebuild and check that the test passes.

![](checkpoint:guard)

### A bad assignment can hide from the tests

At the top of `src/read.mamba`, temporarily add `level :: Int = 'one'`. Try `npm test` first. Does any test load that file? Run `npm run build`. Look for [MS2001](/docs/reference/errors/#ms2001) and the message `level is declared as Int, but this value is String`. Remove the line and rebuild.

![](checkpoint:level)

![](diagram:session-9-1/fig2-diagnosis)

Keep both results. If a build fails, an old file may still be sitting in `dist`. Always check the build result before you use its output as evidence.

### The crash happens in the formatter

Suppose you replace `parseQuest value` with `value` in `readQuest`. Now a decoded object can travel through `Any` into code that expects a quest. Someone sees an empty name or an error much later in a template. Work backwards to the read. Which function first knew this was supposed to be a quest? Put the guard there and give the bad message a test. On a server you might send one response for a bad submission and another for an unusable reply from an upstream service. You can tell those apart at the boundary.

## Your turn

Sera wants her own character sheet. She’s allowed to choose a name, a class and an optional guild. Should she be able to send `health: 9000` and start the game that way?

### Write the examples before the parser

Start a table in `README.md`. Finish the last two rows and add one for a bad guild. I’ll accept a missing guild or `nothing` and reject a number. You can choose to ignore a bad guild instead. Write down your decision.

| Input to `parseCharacter` | Expected result | Why |
| --- | --- | --- |
| `nothing`, `[]` or `7` | `nothing` | We need a record |
| `{}` | `nothing` | Missing name and class |
| `{name: '  ', heroClass: 'warrior'}` | `nothing` | Blank after trimming |
| `{name: 'Sera', heroClass: 'bard'}` | `nothing` | Unknown class |
| `{name: 'Sera', heroClass: 'warrior'}` | Which starting health? | Check the table below |
| `{name: ' Sera ', heroClass: 'warrior', health: 9000}` | Which name and health? | Who sets each field? |

### Build one character

Create `src/runes.mamba`. Start with `grab {randomUUID} from 'node:crypto'` and these struct definitions. Write the fields yourself, one per line, just as you did for `Quest`.

| Struct | Fields |
| --- | --- |
| `Stats` | `strength`, `intelligence`, `dexterity` and `constitution`, all `Int` |
| `Item` | `id`, `name` and `kind`, all `String` |
| `Character` | `id`, `name` and `heroClass` as `String`, `level`, `health` and `maxHealth` as `Int`, `stats :: Stats`, `inventory :: Item[]` and `guild :: String?` |
| `Result` | `ok :: Boolean`, `item :: Item?` and `reason :: String?` |

Use `heroClass` because `class` is reserved. Make an object called `base` with one record per row. Here’s the data.

| Key | Strength | Intelligence | Dexterity | Constitution |
| --- | ---: | ---: | ---: | ---: |
| warrior | 15 | 5 | 8 | 14 |
| mage | 4 | 16 | 7 | 6 |
| rogue | 8 | 8 | 16 | 7 |
| healer | 5 | 14 | 6 | 10 |

For example, the first indented line under `base =` is `warrior: {strength: 15, intelligence: 5, dexterity: 8, constitution: 14}`.

1. Give `createCharacter` a checked `name` and `heroClass`, both strings, and return a `Character`. Copy the selected row with `stats = _.clone base[heroClass]`. All four stats are numbers, so a shallow copy is enough. Set both health fields to `stats.constitution * 10`. Start at level 1 with a fresh `[]`, a guild of `nothing` and an id from `randomUUID()`.
2. Follow `parseQuest` to write `parseCharacter = (value) :: Character? ->`. Reject non-records, arrays and names that aren’t nonblank strings. Try `return nothing unless value.heroClass in _.keys base` before looking up a row. Even a name like `'constructor'` must fail. Call `createCharacter` with the trimmed name and checked class. Copy the guild only if it’s a string. Ignore all other input fields.
3. End the file with `share {parseCharacter}` for now. Save the first test below in `tests/runes.test.mamba`. Run `npm test` and `npm run build`. Turn each remaining row in your table into an assertion. Add a check that changing one warrior’s strength leaves another warrior’s strength at 15.

```mamba
grab {test} from 'node:test'
grab assert from 'node:assert/strict'
grab {parseCharacter} from '../src/runes'

warrior = -> parseCharacter {name: ' Sera ', heroClass: 'warrior'}

test 'start a warrior at full health', ->
  hero = warrior()
  assert.equal hero.name, 'Sera'
  assert.equal hero.health, 140
  assert.equal hero.maxHealth, 140
  assert.equal hero.level, 1
  assert.equal hero.guild, nothing
  assert.deepEqual hero.inventory, []
```

### Fill the inventory and spend some health

Give `addToInventory(hero, item)` a `Character` and a known `Item`. Decide which kinds of item your game supplies and document them. If you start taking items from outside the game, add a parser for them too.

Add these two helpers below your structs. The first two definitions are here for reference. Keep just one copy of each in your file. They give each branch of `addToInventory` the same return type. If you return three different object literals directly, the checker can report `expected Result, but this value is Mixed`.

```mamba
struct Item
  id :: String
  name :: String
  kind :: String

struct Result
  ok :: Boolean
  item :: Item?
  reason :: String?

refuse = (reason :: String) :: Result -> {ok: no, item: nothing, reason: reason}
accept = (item :: Item) :: Result -> {ok: yes, item: item, reason: nothing}
```

Now write the operations and expand your export to `share {parseCharacter, addToInventory, takeDamage}`. Update the matching `grab` in your tests.

- **At capacity.** If the inventory already holds twenty items, return `refuse 'full'`. Check this first, even when the id is a duplicate.
- **Before capacity.** Use `duplicate = _.some hero.inventory, (entry) -> entry.id is item.id`. If that’s true, return `refuse 'duplicate'`. Otherwise push once and finish with `accept item`. This function changes the character.
- **After damage.** Give `takeDamage` a character and a nonnegative integer amount. Make a copy, set the copy’s health to `Math.max 0, hero.health - amount` and finish with the copy. A shallow copy shares the inventory and stats. Leave both alone.

![](diagram:session-9-1/fig3-evidence)

Try to catch a bug in each operation. Add a bell, then a different object with the same id. Check the rejection reason and the length. Look in a second character’s inventory too. Fill twenty slots with different ids and try a twenty-first. Did you accidentally block item twenty? Finally, deal 200 damage to a fresh warrior. Check **both** sheets. One should say 0 and the other 140.

Here’s one way to group the character checks. Run `npx mamba --strict tests/runes.test.mamba` and compare the behaviors covered. You may have split the cases into a different number of tests.

![](checkpoint:runes)

## The quest

Leave a working `mambascript-practice` project with `src/quest.mamba`, `src/read.mamba`, `src/runes.mamba`, the two test files, `package.json`, the lockfile and `README.md`. Run the complete check from the project folder.

```bash
npm test
npm run build
npx mamba --strict src/read.mamba
node dist/read.js
```

In the README keep the observed pass and failure counts, the strict build result and the two board outputs. Explain what the source run and the compiled run each checked. Include both deliberate mistakes, the diagnostic or failed assertion each produced and your repair. Remove local paths from anything you share.

Under your input table, list the outside values you depend on. For example, `readQuest` checks decoded JSON through `parseQuest`. For ids you’re trusting `randomUUID()` to supply a string. Which other values did you check, and which assumptions did you keep?

Read the tests for one operation with the implementation closed. Can you tell whether it changes the character, what it returns on failure and what happens to extra fields? Improve a test if you had to guess. Commit the project using the Unit 1 workflow. You can publish the repository when you’re ready to share it. There’s no server to deploy.

### Can the next edit undo your careful check?

Try **Can a string be the wrong status?** in [Kofu models and collections](https://kofu.codecomeup.com/docs/models/). The first card is valid. Choose **Try lost**. Read the message and the current status separately.

![](checkpoint:lost)

Now choose **Try done**, then **Try lost** a second time. The warning looks familiar. Did the model go back to the original value or keep the most recent valid edit?

![](checkpoint:kept)

## Side quests

- Make the guild reject a blank hero name. Write the failing test first, then reuse `hasText`. Keep accepting `nothing`. What changes in the display for a name padded with spaces?
- Try the order summary in [Types in depth](/docs/hard-parts/types-in-depth/). Which error do you get for `report.total`? What does the program print for zero orders?
- Give quest ids a spelling rule with [Regular expressions](/docs/hard-parts/regular-expressions/). For a later collection exercise, compare your tests with the compiler’s `tdd/course` examples after you’ve written your own.

## Before next session

Bran and Sera put their names on a waiting list, in that order. Who gets the next job? Who gets the one after that? What should the third call return?

Bring those answers to [Trial of Blades](/learn/9-2-trial-of-blades/). We’ll use `missing` for an empty queue and measure what it costs to take the first name off a long list. Keep the same project, `src` and `tests` folders and npm scripts. Nothing needs to keep running.
