---
title: Casting on the World
subtitle: The DOM, Events, and Dynamic Interfaces
hook: "Your MambaScript leaves the training dungeon: select a corner of the page, change it, and make it answer when someone clicks."
read: 50
artifact: "quest-log.html + quest-log.mamba: a Quest class, a form that adds cards, event delegation on the list, a live counter and one-button Clear Completed"
docs:
  - /docs/basics/functions-and-defaults/
  - /docs/hard-parts/this/
  - /docs/basics/project-templates/
  - /docs/fancy/soak-chains/
say:
  - "the DOM is the live tree, not the file"
  - "select, then check for nothing, then change"
  - "textContent for text, innerHTML only for markup you wrote"
  - "one listener on the parent hears every child, even the ones born later"
  - "Call preventDefault when your handler replaces the browser's form submission"
---

## The hook

For four sessions your spells have gone off inside a training dungeon. You cast `calculateDamage` and a number came back. You built a `Boss` with three phases and watched it fight in a console. Powerful, controlled, and completely invisible to anyone who is not reading a terminal.

Today you walk out of the dungeon.

The web page in front of you is a world. Every heading, every button, every list item in it is an object your compiled MambaScript can reach, read, and rewrite while someone is looking at it. Click a button and a title changes colour. Type a quest into a form and a card appears below it. Press a key and something moves. The page stops being a document and becomes an application, and the thing that makes the difference is about two dozen methods on one object called `document`.

> *You spent four sessions learning the spells. The DOM is the world. Today you cast them on something real.*

Two warnings before we start, because they are the two ways this session goes wrong. First: the DOM is **not your HTML file**. It is the browser's live copy, built from the file once, and your script edits the copy. Reload, and the copy is rebuilt from the file as if you had never touched it. Second: nearly every bug this week comes from one of two places: you asked for an element that was not there yet, or you let a form do what forms do by default, which is reload the page. Both show up as "my code does nothing". By the end of the session you will recognise both on sight.

One more thing about this page. Every demo below runs **live**: the HTML is rendered as a small stage under its code panel, and pressing **Run live** executes the script against that stage, right here, with the console under it. In your own project, `document` means the whole page. On this page, each stage is a fenced-off corner, and `document` inside a demo means that corner, so a demo cannot knock over the lesson around it. The code you see is the code you would write; only the corner is smaller.

## The idea

Five ideas today, in the order you use them: the tree, selecting from it, changing it, adding to it, and listening to it.

**The DOM is a tree, and `document` is the root.** When the browser loads your HTML it parses the text once and builds a tree of **nodes**: one object per element, nested the way the tags nest. That tree is the Document Object Model. Your script never sees the file. It sees the tree.


Hold the picture: the file on the left is text; the tree on the right is objects. `document` is the top of the tree and your way in. Everything you do today starts with `document.` and a method that walks down from there.

**Three selectors, and only one of them returns a list.** You have to find a node before you can change it.


`document.getElementById("quest-list")` takes a bare id (no `#`) and returns one element, or `nothing`. `document.querySelector(".message")` takes any CSS selector and returns the **first** match, or `nothing`. `document.querySelectorAll(".message")` takes any CSS selector and returns **all** matches as a **NodeList**, which is array-like: it has `length`, you can index it, `forEach` works, but `map`, `filter` and `reduce` do not until you convert it with `Array.from(list)`. Two of the three can hand you `nothing`, so the habit is: select, check, then change.

**Four dials on every element.** Once you hold a node, you turn one of four dials.


`textContent` reads or replaces the text inside; whatever you put in is shown as text, tags and all, which makes it safe for anything a user typed. `innerHTML` parses what you give it as HTML; use it for markup you wrote yourself and never for user input, because untrusted markup can create unsafe elements and event handlers. `classList` has `add`, `remove`, `toggle` and `contains`; it changes which CSS rules apply, and lets the stylesheet do the styling. `style` writes one inline rule on one element, with camelCase names (`fontSize`, not `font-size`). Everything else, `disabled`, `href`, `src`, `data-*`, goes through `setAttribute` and `removeAttribute`.

**New nodes are made in memory, then placed.** `document.createElement("li")` makes an element that is not on the page yet. Set its text and classes, then `parent.appendChild(li)` puts it in the tree, and only then is it visible. `element.remove()` takes it out again. Building a card is just this several times: make a `div`, make an `h3` and a `p`, append them to the `div`, append the `div` to its container.

**Events are how the page talks back.** A click, a keypress, a form submit, typing in a box: each is an **event**, and `element.addEventListener("click", handler)` asks the browser to call your function when it happens. The handler receives an **event object**: `event.target` is the element it happened on, `event.key` is the key pressed, and `event.preventDefault()` cancels whatever the browser was going to do about it, which for a form submit is reload the page.


Some events **bubble**. For example, a click on an `li` fires on the `li`, then its `ul`, then `body`, then `document`. That is why **delegation** works: one listener on the parent hears every child, including children that did not exist when the listener was attached. A selector run at startup can miss later children. Attach a listener to their parent and ask `event.target.matches(".complete-btn")` which child it was.

> **Say:** "The DOM is the live tree, not the file. Select, then check for null, then change. textContent for text, innerHTML only for markup you wrote. One listener on the parent hears every child, even the ones born later. Call preventDefault when your handler replaces the browser's form submission."

A word on where the script goes, because today is the first time a `.js` file is linked to a page. This is the whole skeleton of a page that uses one:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Quest Log</title>
    <link rel="stylesheet" href="style.css">
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>Quest Log</h1>
    <ul id="quest-list"></ul>
  </body>
</html>
```

The browser runs a `<script>` tag the moment it reaches it, so a regular script in `<head>` without `defer` can run before the body exists. Selectors for body elements then return `nothing` or an empty list. `defer` tells the browser to download the file now but run it only after the whole tree is built, which is exactly when your selectors start working. The older habit, a plain `<script src="app.js"></script>` as the last thing in `<body>`, works for the same reason; `defer` in `<head>` is the modern one, and the one this unit uses. Use the compiled output name in the script tag: `character-creator.js` or `quest-log.js` today, and `app.js` for the game in 3.6. Keep the corresponding `.mamba` file as your source.

## The demonstration

Four stages. Each has its HTML (the markup of that corner), the script, and a **Run live** button. The console appears under the script and keeps logging while you click and type in the stage.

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

The markup is the tree from the corresponding demonstration. The script turns every dial once.

```html stage=playground
<h3 id="main-title">DOM Playground</h3>
<p id="subtitle">Learning to manipulate the DOM</p>
<div id="container">
  <p class="message">First message</p>
  <p class="message">Second message</p>
</div>
<button id="change-btn">Click Me</button>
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
present "title:", title, "| subtitle:", subtitle
present "messages:", messages, "| is it an array?", Array.isArray messages
present "a selector that matches nothing:", document.querySelector ".no-such-class"
title.textContent = "Welcome, Adventurer!"
subtitle.innerHTML = "Your quest <strong>begins now</strong>."
subtitle.classList.add "highlight"
subtitle.classList.add "big"
present "subtitle classes:", subtitle.className, "| has big?", subtitle.classList.contains "big"
title.style.color = "#E8D800"
title.style.letterSpacing = "0.04em"
btn = document.getElementById "change-btn"
btn.setAttribute "disabled", "true"
present "button disabled attribute:", btn.getAttribute "disabled"
forEvery msg, index in messages
  msg.textContent = "Quest Log Entry ##{index + 1}"
  msg.style.color = if index is 0 then "#2FD48F" otherwise "#E8D800"
questNodes = Array.from document.querySelectorAll "#quest-list li"
texts :: String[] = _.pluck questNodes, "textContent"
present "quest texts via Array.from + _.pluck:", texts
present "ok: playground"
```

Press **Run live** and look up at the stage before you read the console. The title changed, the subtitle grew and turned yellow, the button went grey, both messages were renamed. Now read the console: `title` prints as `<h3#main-title>`, because it *is* an element, not a string. `messages` is a `NodeList(2)`, and `Array.isArray` prints `false` (MambaScript’s `no`), so the example explicitly converts the result to an array before extracting each `textContent` with `_.pluck`. And `.no-such-class` printed `null` (MambaScript’s `nothing`), the honest answer for "nothing matched". Inspect the stage with DevTools if you like: the HTML of this page on disk has not changed. Only the tree did.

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
newQuest = document.createElement "li"
newQuest.textContent = "Slay the Dragon"
newQuest.classList.add "highlight"
present "in memory, not on the page yet:", newQuest, "| parent:", newQuest.parentElement
questList.appendChild newQuest
present "appended. parent now:", newQuest.parentElement
more = ["Explore the Dark Cave", "Collect 10 Herbs", "Escort the Merchant"]
forEvery text in more
  li = document.createElement "li"
  li.textContent = text
  questList.appendChild li
present "list items now:", questList.children.length
container = document.getElementById "build-container"
createCard = (title :: String, description :: String) ->
  card = document.createElement "div"
  card.classList.add "card"
  h4 = document.createElement "h4"
  h4.textContent = title
  p = document.createElement "p"
  p.textContent = description
  deleteBtn = document.createElement "button"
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

These DOM callbacks use `->` because they close over named elements and state; none needs to capture `@`. Their event API ignores the returned value, so let the last expression stand. A guard such as `return unless text` still matters: it stops the handler before an empty card is added.

Two things to notice in the console. Before `appendChild`, `newQuest.parentElement` is `nothing`: the element existed, fully configured, and nothing on the page knew about it. After, its parent is `<ul#build-list>`. And the delete handler is a closure from Session 3.2 wearing a new hat: each button's arrow function closed over its own `card`, so `card.remove()` always removes the right one. Press Delete on a card and watch the count.

### 3. Listen

A click, the event object, a keypress, delegation on a list, and a form handled properly. Click inside the stage before you type, so the keypresses go to it.

```html stage=events
<h3 id="ev-title">Press things</h3>
<div class="row">
  <button id="ev-btn">Click Me</button>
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
  present "toggled:", event.target.textContent, "| target:", event.target, "| listener on:", event.currentTarget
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

Run it, then: click the button a few times and watch the title; click inside the stage and press some keys (`Escape` prints a line); click any list item to highlight it; type a quest and press Enter. Now click the quest you just added. It highlights, and the console names it, even though it did not exist when the listener was attached. That is delegation. The line that prints `target` and `currentTarget` shows the two ends of the bubble: `target` is the `li` you clicked, `currentTarget` is the `ul` the listener lives on.

### 4. The whole loop: form → state → render

Everything above, assembled into the Interactive Quest Board: a form with a difficulty select, colour-coded cards, Complete buttons via delegation, and a counter that stays honest because it is derived from an array of quest objects, never from the screen.

```html stage=quest-board
<p class="counter" id="qb-count">0 quests</p>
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
    id: nextId++
    name: name
    difficulty: difficulty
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
  return unless event.target.matches ".complete-btn"
  card = event.target.closest ".card"
  return unless card
  id = Number card.dataset.id
  quest = _.find quests, (q) -> q.id is id
  return unless quest
  quests = _.filter quests, (q) -> q.id isnt id
  card.remove()
  updateCounter()
  present "completed: #{quest.name} · quests in state: #{quests.length}"
addQuest "Defeat the Goblin King", "hard"
addQuest "Collect 10 Herbs", "easy"
present "ok: quest-board"
```

Add a quest of each difficulty, complete one, and watch the counter. Three design choices are doing the work. `createQuestCard` is the single place that knows what a card looks like, so the seed quests and the form use the same function. The `quests` array is the state and the board is a view of it: every handler changes the array first and then makes the DOM match, `updateCounter` reads `quests.length` and never counts cards on screen, and `data-id` on each card is the bridge back from a click to the object it belongs to. A number computed from the state cannot drift from the state; a number read off the screen can, and 3.6 shows what that looks like. And the Complete handler is one listener on the board using `event.target.closest(".card")` to find the card that owns the button, which is the delegation pattern you will use in the lab. Note what is *not* here: no `innerHTML`, because the quest name came from a person.

## Where it breaks

**Null, and the reload.**

Two failures account for most of this week's hours. Neither is a logic error. One is timing: you asked for an element before the tree had it. The other is a default you forgot to cancel: a form did what forms do.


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

Run it, then type a word and press **Add**. The handler runs, the `li` is appended, and then a red line appears in the console: in your own page, that is the moment the browser reloads. The `li` you just added, every variable, every card, all gone, and the page looks exactly as it did when it loaded. This stage stops the reload and tells you instead, because reloading the lesson is the one thing a stage is not allowed to do; your own `quest-log.html` will not be so kind. Change the submit callback to `(event) ->` and add `event.preventDefault()` as its first line and the list keeps what you typed.

The first failure is worth reading closely too. `getElementById("main-titel")` is `nothing`, and the error is not "no such element"; it is `TypeError: Cannot set properties of null (setting 'textContent')` (or `Cannot read properties of null` when you read instead of assign), which points at the line that *used* the null, not the line that *made* it. When you see that message, look one line up for the selector. The same message with a correct id means the script ran before the body was parsed: move the `<script>` to the end of `<body>` or add `defer`.

The two-line rule for the week:

- **Select, check, change.** If a selector can return `nothing`, your code must survive `nothing`, and the `<script>` tag must come after the markup it selects (or carry `defer`).
- **Call `event.preventDefault()` first when your code handles submission locally.** That keeps the browser from navigating away while you validate and update the page.

> **Note:** Founder-brain shortcut: "my code does nothing" is almost never true. It ran, and then either it crashed on a `nothing` three lines later or the page reloaded and erased the evidence. Open the console before you touch the code.


### Compile the source the browser will load

The browser does not execute a `.mamba` file directly. Write the Character Creator in `character-creator.mamba` and run `npx mamba --strict -c character-creator.mamba` after editing it. For the Quest Log, use `npx mamba --strict -c quest-log.mamba`. If your source uses `_`, follow the bundling instructions below and load the matching bundle in your HTML. The Run panels already perform this translation; your own repository must do it too.

Treat the generated file as an output, and make every behavioral correction in the MambaScript source. A fix typed only into generated JavaScript disappears on the next compile. Before publishing, compile again, load the page through a local HTTP server, and check that the browser requests the correct JavaScript path. A working source file and a stale output file can disagree; the Network panel tells you which output the visitor actually received. Commit the source and whichever generated output your static hosting workflow needs.

## Your turn

Two builds. The first is a prediction exercise; the second is the Character Creator, where last session's classes meet today's DOM.

**1. DOM detective (10 minutes).** Predict a selector finding one element, a selector finding none, reading an input value, changing `textContent`, and appending a newly created element. Then try each in your own MambaScript browser file, compile it and reload its HTML. The lesson’s live stage isolates its document and console, so the browser’s global DevTools selector is not a reliable way to reach inside that stage. For the browser console, inspect the compiled JavaScript. Keep source edits in the `.mamba` file and write down the observed difference between an absent element and an empty input value.

**2. The Character Creator (25 minutes).** In `character-creator.html` + `character-creator.mamba`: a form with a name input, a class select (Warrior, Mage, Healer, Thief) and a level number input (`min="1" max="50"`). On submit, build a `Character` with a blueprint whose constructor sets `hp`, `mp` and `attack` from the chosen class (reuse the numbers from your `rpg-classes.mamba` if you like) and gives each character an `id` from a module-level counter (`nextId = 1` at the top of the file, `@id = nextId++` in the constructor), then render it as a `.card` with every stat visible. Each card has an **Attack Dummy** button that shows a damage number on the card (random within a range based on `attack`) and a **Delete** button that removes the card. Keep every created character in an array as well as on the screen. Use delegation: one listener on the card container, `event.target.matches(".attack-btn")` / `.matches(".delete-btn")`, and `closest(".card")` to find the card. Success looks like: two characters of different classes on screen with correct stats, the Attack button writes a number into the right card, Delete removes only its own card, and the array's length matches the number of cards.

> **Tip:** Give each card a `data-id` attribute when you create it (`card.dataset.id = character.id`) so a click can find the matching object in your array with `_.find`. Values in `dataset` are strings, so compare `Number card.dataset.id` with the numeric ID. That is the bridge between the DOM and your state, and you will build it again in every framework.

## The quest

> *The Guild Master slams a thick, empty ledger onto the counter. "Our quest tracking system is down," she growls. "Adventurers are losing track of their assignments. I need a new system before the next party sets out. It needs to track quest names, priority levels, completion status, and it needs to look good. Oh, and make it so I can clear out all the finished quests with one button. I am not scrolling through pages of completed jobs."*

**The To-Do Quest Log.** Create `quest-log.html` and `quest-log.mamba` and build the Guild's new system.

1. A form that adds quests: a name input and a priority select (Low, Medium, High, Urgent). `preventDefault()` first.
2. A `Quest` class with `id` (the same `nextId++` counter as the Character Creator), `name`, `priority`, `completed` (starts `no`) and `createdAt` (`(make Date()).toLocaleString()`), plus a `render()` method that builds and returns the card element. Keep every quest in an array.
3. Each quest is a `.card` showing name, priority and timestamp, with the border coloured by priority (your own `.low/.medium/.high/.urgent` classes in your stylesheet).
4. **Mark Complete** toggles `quest.completed`, toggles the `completed` class on the card (strikethrough), and re-renders the counter. **Delete** removes the card and the object from the array.
5. A counter that reads "X active quests" and updates after every add, complete and delete. Derive it from your array (`(_.reject quests, (quest) -> quest.completed).length`), not from a separate number.
6. **Clear Completed** removes every completed quest at once: filter the array, then remove each matching card (`document.querySelectorAll ".completed"` followed by a `forEvery` loop calling `card.remove()`).
7. **Event delegation** on the quest container for every button. Do not attach a listener to each card.

Hints that save an hour: write `render()` first and call it with a hard-coded quest so you see a card before you touch the form; give each card `data-id` so the delegated handler can find the right `Quest` in the array; and if a button click does nothing, log `event.target` and read what it actually is (often the text node's parent, which is why `closest(".card")` beats `parentElement.parentElement`).

Stretch goals, in order of difficulty: a search input that hides cards whose name does not include the search text (listen to the `input` event, toggle `.hidden`); a **Sort by priority** button that re-appends the cards in priority order (`appendChild` on an element already in the tree *moves* it); saving the array to `localStorage` as JSON on every change and rebuilding the cards from it on load; and drag-and-drop reordering with the HTML Drag and Drop API. Push to `mamba-fundamentals`, turn on GitHub Pages for it (Settings → Pages → Deploy from a branch → `main` → `/ (root)`, as in 2.5), and open `quest-log.html` under your Pages address in an incognito window. The repo has no `index.html`, so its root URL is a 404; the page lives at its own file name.

## Side quests

The linked MambaScript reference pages go deeper than one session can. Read them in this order; each one is a short reference sheet with code that runs in the page.

### Distinguish optional interface data from a broken selector

A soak chain stops an access when its receiver is absent. Use it for a genuinely optional quest detail, with a visible fallback, then test both present and missing details. Do not silently soak away a required form or list selector: a missing required element means the page contract is broken. Write down which fields are optional and which elements your startup check must demand. Read [distinguish optional interface data from a broken selector](/docs/fancy/soak-chains/) and save the result with this session’s artifact.

## Before next session

The live panels bundle the standard library into their isolated stage. In your own browser project, free `_` use emits a module dependency; a raw compiled CommonJS file needs a bundler to resolve it. Install the bundler with `npm install --save-dev esbuild` in the project you set up in 3.1, compile with `npx mamba --strict -c quest-log.mamba`, then run `npx esbuild quest-log.js --bundle --platform=browser --outfile=quest-log.bundle.js` and load `quest-log.bundle.js` from HTML. Repeat with `app.js` and `app.bundle.js` for a game. `_.pluck` reads fields, and `_.filter`/`_.find` receive the collection first. This shipped `_.find` returns `nothing` for an unmatched search; never read `.name` without ensuring that the quest exists.

Four things, and the fourth is the one that matters most.

First, finish the Quest Log if it did not get done in the session, and deploy it. A link you can send someone is the artifact.

Second, open DevTools on any site you use daily, pick an element with the inspector, and change its `textContent` from the console. Then reload and watch it come back. Do that once and "the DOM is not the file" is yours for good.

Third, read MDN's [Introduction to events](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events) through the section on event bubbling. You have the picture from the corresponding demonstration; the page gives you the vocabulary (`capture`, `stopPropagation`) you will meet in interviews.

Fourth, **plan your game**. Session 3.6 is the Unit 3 project: you build and deploy a browser game in one session, and the people who finish are the people who arrive with a plan. Pick one: Memory Card Game, Whack-a-Mole, Quiz Game, Simple RPG Battle, or your own idea at that size. Then write down, on paper or in a text file: the HTML elements you need; the CSS classes you will toggle; the MambaScript state (what variables describe the game at any moment); the events you will listen for; and the classes, if any. Half a page is enough. Have it open when you start 3.6.

> **Say:** "The DOM is the live tree, not the file. Select, then check for null, then change. textContent for text, innerHTML only for markup you wrote. Make it in memory, place it with appendChild. One listener on the parent hears every child, even the ones born later. Call preventDefault when your handler replaces the browser's form submission."

Say it once more without reading it. If it comes out in your own words, you are ready for the Arena.
