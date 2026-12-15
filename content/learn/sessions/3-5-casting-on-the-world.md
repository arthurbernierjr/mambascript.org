---
title: Casting on the World
subtitle: The DOM, Events, and Dynamic Interfaces
hook: "Your MambaScript leaves the training dungeon: select a corner of the page, change it, and make it answer when someone clicks."
read: 50
artifact: "quest-log.html + quest-log.mamba: a Quest class, a form that adds cards, event delegation on the list, a live counter and one-button Clear Completed"
docs:
  - /docs/basics/functions-and-defaults/
  - /docs/hard-parts/this/
  - /docs/basics/command-line/
  - /docs/basics/standard-library/
  - /docs/fancy/soak-chains/
say:
  - "the DOM is the live tree the browser builds from HTML"
  - "select, then check for nothing, then change"
  - "textContent for text, innerHTML only for markup you wrote"
  - "one listener on the parent can handle bubbling clicks from children added later"
  - "Call preventDefault when your handler replaces the browser's form submission"
---

## The hook

Two adventurers post a job called “Find the Lost Artifact”. You finish one. Which card disappears? If your code looks up a quest by its title, you may send the wrong adventurer home.

Today you’ll give each quest an identity, build its card and follow a click all the way back to the matching object. Then you’ll change the rule so a completed quest stays in the log until someone clears it.

Each **Run live** button starts a fresh, isolated page inside the lesson. Its `document` belongs to that stage. The console keeps recording clicks and keystrokes while you experiment. Rerun a stage to start over.

## The idea

### Read the tree

The browser parses your HTML into a tree of objects called the **Document Object Model** (DOM). The tree also includes text nodes. Here’s the path to one list item in the first demo, leaving out its siblings.

`document → html → body → … → ul#quest-list → li → “Save the Village”`

Change the text and you’ll see the result immediately. Reload the page and the browser builds the tree again from the saved file. Any edits held only in memory disappear.

| Select with | Result | If there are no matches |
| --- | --- | --- |
| `document.getElementById "quest-list"` | One element by its bare ID | `nothing` |
| `document.querySelector ".message"` | First CSS match | `nothing` |
| `document.querySelectorAll ".message"` | All matches in a static NodeList | A list of length 0 |

A static NodeList keeps its original membership even after you add a new element. Read its `length`, loop through it or use `Array.from` to make an array. For a required element, check the result right after selecting it. A clear message naming a missing ID beats an error several lines later.

### Change the tree

- Put user input into `textContent` to display it literally. Setting this property replaces the element’s children, so give the label its own element if it sits beside a button.
- `innerHTML` parses markup. Use it only for trusted markup you wrote.
- Use `classList.add`, `remove`, `toggle` and `contains` to work with CSS classes. For an inline setting, `title.style.fontSize` uses the property’s camelCase name.
- A boolean attribute such as `disabled` takes effect by being present. Set `button.disabled = no` or remove the attribute to re-enable it. The string `"false"` in the attribute still leaves the button disabled.

`document.createElement "li"` makes an element in memory. Give it text, attach it with `list.appendChild item` and remove it with `item.remove()`.

### Follow a click

`list.addEventListener "click", handler` asks the browser to call your function with an event. A click can **bubble** from the element you clicked to its ancestors. This lets you put one listener on a container and handle clicks from cards you add later. That’s **event delegation**.

| Step in a click | Value to inspect |
| --- | --- |
| A player clicks Complete | `event.target` is the clicked element |
| The click bubbles to the board | `event.currentTarget` is the board listening for clicks |
| The handler finds the card | `event.target.closest ".card"` |
| The handler finds the quest | Convert `card.dataset.id` to a number and match that ID |

Other events carry different information. On `keydown`, read `event.key`. For a form, listen for `submit` so the button and Enter take the same path. Call `event.preventDefault()` first when handling the submission locally. Otherwise the browser may navigate away and lose your in-memory changes.

### Load the compiled script

This is the shell for your final page. Add the form, counter and controls in the quest below. Use a `div` for a container that holds card elements.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Quest Log</title>
    <link rel="stylesheet" href="style.css">
    <script src="quest-log.bundle.js" defer></script>
  </head>
  <body>
    <h1>Quest Log</h1>
    <div id="quest-list"></div>
  </body>
</html>
```

A plain external script in the head can run before the browser has built the body. `defer` lets it download early and run after parsing. The relative path here points to the bundle you’ll build in this folder. Keep editing the `.mamba` source.

## The demonstration

Four working stages lead to a fifth where you’ll diagnose two bugs. Compare what you see with the console after each action.

The stages share one small stylesheet, so you can see what each class does before you use it:

```css
/* stage.css: the classes every stage below can use */
.highlight { background: rgb(232 216 0 / .18); box-shadow: 0 0 0 1px rgb(232 216 0 / .4); }
.big       { font-size: 1.5em; }
.hidden    { display: none; }
.muted     { color: #8A8A94; }
.completed { text-decoration: line-through; opacity: .5; }
.card      { padding: 12px 16px; border-radius: 6px; border-left: 4px solid #55555E; }
.easy      { border-left-color: #00A868; }   .medium    { border-left-color: #E8D800; }
.hard      { border-left-color: #F03038; }   .legendary { border-left-color: #B16CFF; }
.row       { display: flex; gap: 8px; align-items: center; }
.tag       { font: 11px monospace; text-transform: uppercase; padding: 2px 8px; border-radius: 999px; }
.counter   { font: 600 14px monospace; color: #E8D800; }
```

### 1. Select and change

How many messages match? What will the selector for a missing class print? Will the button still work?

```html stage=playground
<h3 id="main-title">DOM Playground</h3>
<p id="subtitle">Learning to manipulate the DOM</p>
<div id="container">
  <p class="message">First message</p>
  <p class="message">Second message</p>
</div>
<button type="button" id="change-btn">Click Me</button>
<ul id="quest-list">
  <li>Defeat the Goblin King</li>
  <li>Find the Lost Artifact</li>
  <li>Save the Village</li>
</ul>
```

```mamba live=playground
title = document.getElementById "main-title"
subtitle = document.querySelector "#subtitle"
messages = document.querySelectorAll ".message"
panic "Check main-title and subtitle" unless title and subtitle
present "title:", title.id, "| subtitle:", subtitle.id
present "messages:", messages.length, "| is it an array?", Array.isArray messages
present "a selector that matches nothing:", document.querySelector ".no-such-class"
title.textContent = "Welcome, Adventurer!"
subtitle.innerHTML = "Your quest <strong>begins now</strong>."
subtitle.classList.add "highlight"
subtitle.classList.add "big"
present "subtitle classes:", subtitle.className, "| has big?", subtitle.classList.contains "big"
title.style.color = "#E8D800"
title.style.letterSpacing = "0.04em"
btn = document.getElementById "change-btn"
panic "Missing change-btn" unless btn
btn.disabled = yes
present "button disabled:", btn.disabled
forEvery msg, index in messages
  msg.textContent = "Quest Log Entry ##{index + 1}"
  msg.style.color = if index is 0 then "#2FD48F" otherwise "#E8D800"
questNodes = Array.from document.querySelectorAll "#quest-list li"
texts :: String[] = _.pluck questNodes, "textContent"
present "quest texts via Array.from + _.pluck:", texts
present "ok: playground"
```

Look for “Welcome, Adventurer!”, a larger highlighted subtitle and a disabled button. The message count is 2. `Array.isArray` prints `false` for the NodeList. The missing selector prints `null`, the runtime spelling of `nothing`. The console here can show an element as `{}`, so the example prints IDs, counts and text explicitly.

### 2. Make and place

Elements are created in memory and placed with `appendChild`; `remove()` takes them out. The cards here are built from scratch, each with its own delete button.

```html stage=builder
<ul id="build-list">
  <li>Defeat the Goblin King</li>
  <li>Find the Lost Artifact</li>
  <li>Save the Village</li>
</ul>
<div id="build-container"></div>
```

```mamba live=builder
questList = document.getElementById "build-list"
panic "Missing build-list" unless questList
newQuest = document.createElement "li"
newQuest.textContent = "Slay the Dragon"
newQuest.classList.add "highlight"
present "in memory, not on the page yet:", newQuest.textContent, "| parent:", newQuest.parentElement
questList.appendChild newQuest
present "appended. parent now:", newQuest.parentElement.id
more = ["Explore the Dark Cave", "Collect 10 Herbs", "Escort the Merchant"]
appendQuest = (text :: String) ->
  li = document.createElement "li"
  li.textContent = text
  questList.appendChild li
appendQuest text forEvery text in more
present "list items now:", questList.children.length
container = document.getElementById "build-container"
panic "Missing build-container" unless container
createCard = (title :: String, description :: String) ->
  card = document.createElement "div"
  card.classList.add "card"
  h4 = document.createElement "h4"
  h4.textContent = title
  p = document.createElement "p"
  p.textContent = description
  deleteBtn = document.createElement "button"
  deleteBtn.type = "button"
  deleteBtn.textContent = "Delete"
  deleteBtn.addEventListener "click", ->
    card.remove()
    present "deleted \"#{title}\" · cards left:", container.children.length
  card.appendChild h4
  card.appendChild p
  card.appendChild deleteBtn
  container.appendChild card
  card
createCard "Side Quest", "Help the blacksmith repair his forge."
createCard "Main Quest", "Defeat the Demon Lord and save the kingdom."
present "cards:", container.children.length, "· press Delete on one of them"
present "ok: builder"
```

![](checkpoint:builder)

The new item starts with a `null` parent. After attachment, its parent’s ID is `build-list`. Check for seven items and two cards. Delete the first card. Which card survives?

Each call to `createCard` creates a separate closure over its own `card` and `title`. The click handler uses `->` because it reads those names directly. It doesn’t need to capture `@`.

### 3. Listen

A click, the event object, a keypress, delegation on a list, and a form handled properly. Click inside the stage before you type, so the keypresses go to it.

```html stage=events
<h3 id="ev-title">Press things</h3>
<div class="row">
  <button type="button" id="ev-btn">Click Me</button>
  <span id="ev-key" class="tag">press a key</span>
</div>
<ul id="ev-list">
  <li>Defeat the Goblin King</li>
  <li>Find the Lost Artifact</li>
  <li>Save the Village</li>
</ul>
<form id="ev-form">
  <label for="ev-input">New quest</label>
  <input type="text" id="ev-input" placeholder="Enter a new quest" required>
  <button type="submit">Add Quest</button>
</form>
```

```mamba live=events
title = document.getElementById "ev-title"
btn = document.getElementById "ev-btn"
keyTag = document.getElementById "ev-key"
list = document.getElementById "ev-list"
form = document.getElementById "ev-form"
input = document.getElementById "ev-input"
panic "Check the event stage IDs" unless title and btn and keyTag and list and form and input
clicks = 0
btn.addEventListener "click", ->
  clicks += 1
  title.textContent = "Clicked #{clicks} time#{if clicks is 1 then "" otherwise "s"}"
  title.style.color = if clicks % 2 then "#E8D800" otherwise "#2FD48F"
document.addEventListener "keydown", (event) ->
  keyTag.textContent = "key: #{event.key} · code: #{event.code}"
  if event.key is "Escape"
    present "Escape pressed: menu closed"
list.addEventListener "click", (event) ->
  return unless event.target.matches "li"
  event.target.classList.toggle "highlight"
  present "toggled:", event.target.textContent, "| target:", event.target.tagName, "| listener on:", event.currentTarget.id
form.addEventListener "submit", (event) ->
  event.preventDefault()
  text = input.value.trim()
  return unless text
  li = document.createElement "li"
  li.textContent = text
  list.appendChild li
  input.value = ""
  present "added \"#{text}\" · the list listener will hear it too"
present "listeners attached:", 4, "· click the button, press keys, click list items, add a quest"
present "ok: events"
```

Run it, then: click the button a few times and watch the title; click inside the stage and press some keys (`Escape` prints a line); click any list item to highlight it; type a quest and press Enter. Now click the quest you just added. It highlights, and the console names it, even though it did not exist when the listener was attached. That is delegation. The line that prints `target` and `currentTarget` shows the two ends of the bubble: `target` is the `li` you clicked, `currentTarget` is the `ul` with ID `ev-list`. The expected labels are `LI` and `ev-list`. Try spaces alone. The handler trims the input and stops before it adds a row.

### 4. The whole loop: form → state → render

Everything above, assembled into the Interactive Quest Board: a form with a difficulty select, colour-coded cards, Complete buttons via delegation, and a counter that stays honest because it is derived from an array of quest objects, never from the screen.

```html stage=quest-board
<p class="counter" id="qb-count" aria-live="polite">0 quests</p>
<form id="qb-form">
  <label for="qb-name">Quest name</label>
  <input type="text" id="qb-name" placeholder="Quest name" required>
  <label for="qb-difficulty">Difficulty</label>
  <select id="qb-difficulty">
    <option value="easy">Easy</option>
    <option value="medium">Medium</option>
    <option value="hard">Hard</option>
    <option value="legendary">Legendary</option>
  </select>
  <button type="submit">Add Quest</button>
</form>
<div id="qb-board"></div>
```

```mamba live=quest-board
form = document.getElementById "qb-form"
nameInput = document.getElementById "qb-name"
difficultySelect = document.getElementById "qb-difficulty"
board = document.getElementById "qb-board"
count = document.getElementById "qb-count"
panic "Check the quest board IDs" unless form and nameInput and difficultySelect and board and count
quests = []
nextId = 1
createQuestCard = (quest) ->
  card = document.createElement "div"
  card.classList.add "card", quest.difficulty
  card.dataset.id = quest.id
  h4 = document.createElement "h4"
  h4.textContent = quest.name
  tag = document.createElement "span"
  tag.classList.add "tag"
  tag.textContent = quest.difficulty
  done = document.createElement "button"
  done.type = "button"
  done.textContent = "Complete"
  done.classList.add "complete-btn"
  row = document.createElement "div"
  row.classList.add "row"
  row.appendChild tag
  row.appendChild done
  card.appendChild h4
  card.appendChild row
  card
updateCounter = ->
  n = quests.length
  count.textContent = "#{n} quest#{if n is 1 then "" otherwise "s"}"
addQuest = (name :: String, difficulty :: String) ->
  quest =
    id: nextId
    name: name
    difficulty: difficulty
  nextId += 1
  quests.push quest
  board.appendChild createQuestCard quest
  updateCounter()
form.addEventListener "submit", (event) ->
  event.preventDefault()
  name = nameInput.value.trim()
  return unless name
  addQuest name, difficultySelect.value
  nameInput.value = ""
  nameInput.focus()
  present "added: #{name} (#{difficultySelect.value}) · quests in state: #{quests.length}"
board.addEventListener "click", (event) ->
  button = event.target.closest ".complete-btn"
  return unless button
  card = button.closest ".card"
  return unless card
  id = Number card.dataset.id
  matchesId = (candidate) -> candidate.id is id
  quest = _.find quests, matchesId
  return unless quest
  quests = _.reject quests, matchesId
  card.remove()
  updateCounter()
  present "completed: #{quest.name} · quests in state: #{quests.length}"
addQuest "Defeat the Goblin King", "hard"
addQuest "Collect 10 Herbs", "easy"
present "ok: quest-board"
```

![](checkpoint:quest-board)

Start with two cards. Add “Lost Key” twice, once easy and once legendary. Complete the legendary one. The counter should move from 2 to 4 to 3. Is the easy one still there? Try a name containing `<em>hello</em>`. You should see the brackets.

Every card has a numeric quest ID stored as a string in `dataset`. Convert it back with `Number`. `_.find` returns the first match or `nothing`, so the handler checks before reading the quest. `_.reject` keeps the quests that fail that same ID test. The handler removes the card and derives the new count from the array.

This board removes a completed quest immediately. Your own log will keep it around, which means the counter will need a new rule.

## Where it breaks

One selector is wrong and one handler forgets to cancel the browser’s default action. Find both before pressing Run live.

```html stage=broken
<h3 id="br-title">Nothing happens</h3>
<form id="br-form">
  <label for="br-input">Quest to add</label>
  <input type="text" id="br-input" placeholder="type, then Add" required>
  <button type="submit">Add (no preventDefault)</button>
</form>
<ul id="br-list"></ul>
```

```mamba live=broken
title = document.getElementById "main-titel"
present "getElementById('main-titel') →", title
attempt
  title.textContent = "Welcome!"
onFail error
  complain "#{error.constructor.name}: #{error.message}"
realTitle = document.getElementById "br-title"
if realTitle
  realTitle.textContent = "Found it. Now try the form."
otherwise
  complain "br-title is missing: check the id, and check where the <script> tag is"
form = document.getElementById "br-form"
input = document.getElementById "br-input"
list = document.getElementById "br-list"
form.addEventListener "submit", ->
  li = document.createElement "li"
  li.textContent = input.value.trim() or "(empty)"
  list.appendChild li
  present "handler ran and appended the li. Now watch the red line…"
present "type something and press Add"
present "ok: broken"
```

The missing ID gives `null`. Writing `textContent` then raises a TypeError. Check the selector first. The heading actually has ID `br-title`. If the spelling is correct, check script timing and whether the element has been created yet.

Now type a word and press **Add**. The new item appears, followed by a warning that the stage blocked navigation. The stage simulates submission so you can inspect this mistake. On a standalone page the browser can navigate away and rebuild an empty list. In your own copy, change the callback to `(event) ->` and put `event.preventDefault()` first. Try Enter and the button. Both should add exactly one item each.

### Compile the source the browser will load

Work in `~/projects/mamba-fundamentals`, where you installed MambaScript in 3.1. Install the bundler once with `npm install --save-dev esbuild`. The standard library `_` brings in a module dependency. Bundling includes that dependency so the browser can load one file. The live panels have already done this step.

For the Character Creator, save `character-creator.mamba` and link `<script src="character-creator.bundle.js" defer></script>` in `character-creator.html`. After each source change, run both commands in order.

```bash
npx mamba --strict -c character-creator.mamba
npx esbuild character-creator.js --bundle --platform=browser --outfile=character-creator.bundle.js
```

For the Quest Log use the script tag in the HTML shell above and run this pair.

```bash
npx mamba --strict -c quest-log.mamba
npx esbuild quest-log.js --bundle --platform=browser --outfile=quest-log.bundle.js
```

Only reload after both commands succeed. Open the HTML file in the browser or use your editor’s local preview. In DevTools, check the Network panel for the exact bundle name. A missing file suggests a path problem. A `require is not defined` error often means the page loaded the intermediate CommonJS file. Make fixes in the MambaScript source so the next compile preserves them.

## Your turn

**1. DOM detective (10 minutes).** Start the Character Creator with a labelled input, an empty card container and a deferred script. Predict the results of finding the input by ID, finding a misspelled ID and reading the empty input’s `value`. Print each result. Use `JSON.stringify input.value` to make the empty string visible. Append a paragraph and set its `textContent`. Compile, bundle and reload. How does `null` differ from `""`?

**2. Character Creator (25 minutes).** Build on those files.

1. Add a form with labelled fields for name, class (Warrior, Mage, Healer or Thief) and level. Use a required number input with `min="1" max="50"`. Call `event.preventDefault()` first on submit, trim the name and read the level with `Number levelInput.value`.
2. Create a `Character` blueprint. Reuse the stats from 3.4 where you can. Set HP, MP and attack for each class. Start `nextId = 1` outside the blueprint. Assign `@id = nextId` in the constructor, then increment `nextId`. Store each character in an array.
3. Make a `.card` showing the name, class, level and stats. Set `card.dataset.id = character.id`. Give **Attack Dummy** and **Delete** separate classes and `type="button"`. Listen once on the container. Use `closest` to find the action button and its card, convert the ID and find the character.
4. Test two characters of different classes. Attack should show a random number from 1 through that character’s attack on just its card. Delete should remove only the chosen card and its matching object. Compare the array length with the visible card count. Try invalid levels 0 and 51 too.

## The quest

> *The Guild Master slams a thick, empty ledger onto the counter. "Our quest tracking system is down," she growls. "Adventurers are losing track of their assignments. I need a new system before the next party sets out. It needs to track quest names, priority levels, completion status, and it needs to look good. Oh, and make it so I can clear out all the finished quests with one button. I am not scrolling through pages of completed jobs."*

**The To-Do Quest Log.** Save the shell above as `quest-log.html`. Build the behaviour in `quest-log.mamba` and the styles in `style.css`.

1. Add a form with a labelled name input, a priority selector (Low, Medium, High or Urgent) and a submit button. Put a counter with `aria-live="polite"` and a **Clear Completed** button outside the form. Check the required elements before attaching listeners.
2. A `Quest` instance has a unique numeric ID, name, priority, `completed` starting at `no` and `createdAt` from `(make Date()).toLocaleString()`. Write its `render` method first. Return a card with the ID in `dataset`, visible name, priority and date, and buttons for **Mark Complete** and **Delete**. Use `type="button"` on both. Choose lowercase priority values for the `.low`, `.medium`, `.high` and `.urgent` border styles. Print priority in words too.
3. On submit, prevent navigation first, reject a blank trimmed name and add the new object to an array. Append its card. Derive the active count from the array using `isDone = (quest) -> quest.completed` and `active = _.reject quests, isDone`. Show `active.length` after every change, including the initial empty state.
4. One listener on the list handles both card buttons. Find the quest by ID. Toggle its `completed` flag, the card’s `.completed` class and the label between **Mark Complete** and **Undo**. Style completed names with a line through them. Delete removes the object and the card.
5. Give **Clear Completed** its own listener. Keep the active quests in the array. Select completed cards within the list with `list.querySelectorAll ".card.completed"`, then remove each one. Refresh the counter.

Test with two quests called “Lost Key” and a third called “Map”. Compare each step with this trace.

| Action | Cards | Active |
| --- | --- | --- |
| Add all three | 3 | 3 |
| Complete the second Lost Key | 3 | 2 |
| Undo that completion | 3 | 3 |
| Complete both Lost Keys | 3 | 1 |
| Clear Completed twice | 1 | 1 |
| Delete Map | 0 | 0 |

Compile and bundle once more. Commit your reviewed HTML, stylesheet, MambaScript source, browser bundles and package files. Keep `node_modules/` ignored. Push to your practice repository with the visibility you chose in 3.1. Open `quest-log.html` locally and add, complete and clear a quest.

Want to share the result? Keep the practice repository private if you chose that route. Start a separate empty folder outside it. Copy only `quest-log.html`, `style.css` and `quest-log.bundle.js`. Open the copied page and repeat the test. Review all three files, including the compiled text, for private details. Follow [2.5](/learn/2-5-the-character-sheet-forge/) to publish the reviewed copy in its own repository if you’re comfortable making those files public. Open the full address ending in `/quest-log.html` in a private window and repeat the test there.

For a stretch, filter visible cards with a search field or sort by priority. Moving an existing card with `appendChild` preserves its ID. Should a search change the number of active quests?

## Side quests

Try one small change in your own copy before the Arena.

### Distinguish optional interface data from a broken selector

A soak chain stops an access when its receiver is absent. Use it for a genuinely optional quest detail, with a visible fallback, then test both present and missing details. Do not silently soak away a required form or list selector: a missing required element means the page contract is broken. Write down which fields are optional and which elements your startup check must demand. Read [distinguish optional interface data from a broken selector](/docs/fancy/soak-chains/) and save the result with this session’s artifact.

## Before next session

Test your local or published log once by keyboard. Explain why a newly added card responds to the list listener. Follow the click path above and compare it with MDN’s [Introduction to events](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events).

Plan your game for [3.6, The Arena](/learn/3-6-the-arena/). Choose Memory, Whack-a-Mole, Quiz, a simple RPG battle or another game of similar size. Sketch the HTML, the CSS classes you’ll toggle, the state, two events, a blueprint and your win, loss and restart rules. Bring this plan to the next session. You’ll use a separate project folder and repeat the compile and bundle steps with `app.mamba`.

> **Say:** "The DOM is the live tree, not the file. Select, then check for null, then change. textContent for text, innerHTML only for markup you wrote. Make it in memory, place it with appendChild. One listener on the parent can handle bubbling clicks from children added later. Call preventDefault when your handler replaces the browser's form submission."

Say it once more without reading it. If it comes out in your own words, you are ready for the Arena.
