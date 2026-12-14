---
title: The Illusionist's Primer
subtitle: Kofu components, props and state in MambaScript
hook: "Delete the middle quest. The last row moves up, but its note must stay put. Give each record a stable identity and let Kofu update the page."
read: 55
artifact: "A Kofu quest board with controlled inputs, stable keys and functional state updates"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /ecosystem/kofujs/
  - /ecosystem/bundlers/
say:
  - "A Komponent receives props. Its present method describes what belongs on screen."
  - "State is memory that triggers a new render when you set it. Do not edit the old value."
  - "A list needs a stable key. The index is not stable if the list can reorder."
---

## The hook

Express can send a complete quest board as HTML. Now try editing one title while another row has a note in progress. Replacing the whole board can lose the note or move the cursor. In this lesson you’ll use Kofu in the browser to update the rows that changed. Kofu can also render the first page on the server. We’ll start with local state so you can see what each click does.

A quest has a title, a completion flag and an id. The board owns those facts. The note you are typing beside one row belongs to that row for now. Type “ask Ivo” on the third line, then delete the second line. You can tell whether the program knows what a quest is by watching which title ends up beside your note.

By the end of this session you have a small client on your machine: a parent that holds a list, a child that receives a title and a callback, a controlled input, and a key on every row that is the record's id. There is no login and no database. The artifact is the loop. State in, UI out, an event, new state. You should be able to say what the next render shows before you click.

> *The board Express sent was a painting of one moment. Kofu is a rule for painting the next one.*

## The idea

Open the [Kofu overview](/ecosystem/kofujs/) and keep the [bundler guide](/ecosystem/bundlers/) nearby. Today you only need the browser part of Kofu. The compiler reads your MambaScript, the bundler follows your imports, and the browser receives a program that can respond to a click without asking the server to draw another page. You can unplug the network after the page arrives and still finish every exercise here.

Start with a picture of one quest. Put the title on the left, a field for a private note beside it, and two buttons on the right. Draw a box around the row. Everything outside the box has to come in through a prop. Everything the row wants the board to do has to travel back through a callback. That gives you a useful first draft of the interface before you pick up the keyboard.

In MambaScript a blueprint names a kind of thing you can create. A blueprint that inherits from `Komponent` gets a place for props, a state update method and a way to request a new presentation. Kofu makes an instance when it first needs that row. Your job is to describe what that instance knows and what it should show. The spelling of the base blueprint matters. There really is a K at the beginning.

The method named `present` here is part of the component contract. When you call the language builtin `present 'hello'` in a terminal exercise, you print a message. When Kofu calls a component's method, it expects a description of the view back. Leave the outer tag as the last expression in the method. If a debugging statement comes after it, you just changed the return value.

The view library supplies ordinary functions named after tags. A call to `ul` can take an indented function as its child block. Calls inside that block contribute children in order. If there are three quests, a loop contributes three rows. If there are none, the block contributes no rows. Keep that block synchronous. Await the network in another method and ask for a fresh presentation when the data arrives.

Watch the arrows. Inside the row, `@props` refers to the current instance. A bound arrow keeps that receiver when a handler runs later. A plain arrow is fine for a helper that only uses its arguments. The difference gets expensive when you hand a method to a button and discover that the event came from a perfectly good button with no idea what a quest array is.

Props are inputs for this presentation. If the parent marks a quest complete, the row receives a new quest value. Read that value each time. Initializing a second copy of the title inside the row would give the user two possible answers to a simple question. Which title did we save? A note that has never been sent to the board is different. The row can own that draft because nobody else is trying to change it.

A click starts a small chain of events. The browser dispatches the click. The handler asks the board to toggle a specific id. The board maps its current list into a new one and submits a patch. Kofu records the new state immediately and schedules work on the view. The next presentation reads the new list. The renderer compares the description with the previous one and updates the necessary DOM nodes.

There are two clocks in that last paragraph. Read `@state.count` immediately after calling `@setState` and the new value is already there. Read the text in the browser at the same instant and it may still say the old number. Test the state calculation as a calculation. When your evidence is a heading on the page, wait for the heading to change.

That distinction makes a good prediction exercise. Take a picture of the number three. Add one to the number in the picture twice. Both answers are four. Now tell somebody to take the number on the board, add one and write it back, twice. The second instruction sees four and leaves five. The two buttons in the demonstration let you run both experiments against exactly the same component.

![](diagram:session-4-10/fig1-model)

### Follow one row from the parent to the page

Here is the shape of the boundary. The first argument is the blueprint. The second argument carries the record and the two things the row can ask its parent to do. The lowercase helper records a child in the tag block. A quoted string would only be text.

```mamba
showRow = (quest, toggle, remove) ->
  komponent QuestRow, {key: quest.id, quest, toggle, remove}
```

Kofu takes the key for its own bookkeeping. The child reads the id from the quest. Keeping those jobs separate lets you change a label, translate a button or move a record without accidentally replacing a person’s unfinished work. When you are debugging, print the record id in a temporary span next to the field. You should be able to follow it with your finger as rows disappear.

### The input is a round trip

A controlled input has two directions. State supplies its value whenever the board is presented. The input event supplies the next string whenever the user edits the field. The handler takes the string immediately. Keeping the whole event would keep a reference to a live element whose value could change again before you use it.

Try leaving the input handler in place and removing the value. Typing still appears to work because a browser already knows how to edit a field. Now submit a quest. The list gains a row, the draft in memory becomes empty, and the old text is still visible. You broke the direction that takes a state change back to the user.

Try the reverse experiment. Keep the value and remove the input handler. Type something, then make the board present again by completing a quest. The old value comes back. The browser had a temporary edit, but the application never learned about it. Restore both directions before continuing.

The submit handler belongs to the form. Pressing Enter in the field and pressing the Add button should take the same path. Prevent the browser’s default navigation before checking the title. Even a rejected title should leave the board where it is. Trim at the boundary so a string of spaces cannot create an invisible row.

### A count without a second source of truth

Suppose you add a number called openCount to the board and remember to increment it on every addition. Now remove a completed quest. Should the count go down? What about reopening a quest? Each new action gives you another chance to forget the rule. Instead, name the predicate that recognizes an incomplete row and count the rows that pass it. The calculation belongs right next to the heading that consumes the answer.

The standard library gives you the two operations used most here. Mapping keeps the number of records and can change the value of one. Filtering keeps the records that satisfy a test and can shorten the list. In the toggle handler the other rows pass through unchanged. In the delete handler the only rejected row is the one whose id you supplied. Neither operation needs to know what a button looks like.

### Identity in a list

Create three rows and delete the middle one, slowly, on paper.

The state before the click:

1. id `a`, title Mend the gate, and a child component whose local draft says "hinges"
2. id `b`, title Fetch lamp oil, and a child whose local draft says "two bottles"
3. id `c`, title Copy the roster, and a child whose local draft says "ask Ivo"

The local draft here means state inside the row, a note the parent does not hold. The parent holds the titles. The row holds the half-typed note. That split is realistic, because you will put a small input in a row before the week is over.

Delete id `b`. The next array is `a`, then `c`.

If the key is `quest.id`, Kofu sees that `a` is still there and `c` is still there and `b` is gone. The component that belongs to `c` stays mounted. Its note still says "ask Ivo". The component that belonged to `b` unmounts, and "two bottles" goes with it. That is the behavior you want.

If the key is the index, Kofu sees a component at index 0 and a component at index 1, same as it would if the data had only changed inside those positions. Index 0 is still `a`, and "hinges" stays, correctly, by luck. Index 1 used to be `b` and is now `c`. The component instance at key `1` stays mounted, so it still holds "two bottles", and it now renders the title Copy the roster. The note "ask Ivo" lived on key `2`, and key `2` no longer exists, so that note is gone. You deleted the lamp-oil row and the roster row inherited the lamp-oil note. The same problem occurs when you insert a row above the others. Sorting the array is the same bug without a deletion. The component stays at the position. The record moves. The note does not move with the record.

The fix is not to stop using local state. The fix is a key that moves with the record. Store the id on the object at creation. Use it as `key`. Pass it as a normal prop if the child needs to hand it back. Do not derive the key from the title. Two quests can share a title. Do not derive it from the position. The position is what just changed.

## The demonstration

Use Node 24 or newer and the Kofu 2 preview archive for this course. The published legacy package has a different API. Put the framework archive named `kofujs-2.0.0-alpha.1.tgz` beside the folder you are about to create. If you build the preview from source, use the framework tarball from the output of `npm run launch:build` in Kofu’s `packages` workspace. Use the same archive for the later clients. Keep a copy available wherever you run a clean install.

```bash
cd ~/projects
mkdir primer
cd primer
npm init -y
npm install mambascript@2 ../kofujs-2.0.0-alpha.1.tgz
npm install --save-dev webpack webpack-cli webpack-dev-server html-webpack-plugin
mkdir src tools public
```

Create `tools/mamba-loader.mamba`. A webpack loader receives source text and returns compiled module text. The strict compiler rejects type errors while the application is built; ES modules let webpack resolve the browser imports.

```mamba
grab MambaScript from 'mambascript'
share (source) ->
  MambaScript.cs2js source, {
    bare: yes
    modules: 'esm'
    typeCheck: 'error'
    filename: @resourcePath
  }
```

Create `webpack.config.mamba`. Both this file and the loader are compiled before webpack starts. `process.cwd()` refers to the project root even though the generated configuration lives in `.build`. Keep `.build`, `dist`, and `node_modules` in `.gitignore`.

```mamba
grab path from 'node:path'
grab HtmlWebpackPlugin from 'html-webpack-plugin'
root = process.cwd()
configuration =
  entry: path.join root, 'src/main.mamba'
  output: {
    path: path.join root, 'dist'
    filename: 'app.js'
    clean: yes
  }
  resolve: {extensions: ['.mamba', '.js']}
  module: {
    rules: [{test: /\.mamba$/, use: path.join root, '.build/tools/mamba-loader.js'}]
  }
  plugins: [make HtmlWebpackPlugin {template: path.join root, 'index.html'}]
  devServer: {
    port: 5173
    static: path.join root, 'public'
    historyApiFallback: yes
  }
share configuration
```

Replace the `scripts` object in `package.json` with this configuration. These are tool commands, not application JavaScript. The `prepare:webpack` step compiles the two build tools using the locally installed compiler. Both development and production use the same loader.

```json
{
  "scripts": {
    "prepare:webpack": "mamba -c webpack.config.mamba -o .build && mamba -c tools/mamba-loader.mamba -o .build/tools",
    "dev": "npm run prepare:webpack && webpack serve --mode development --config .build/webpack.config.js",
    "build": "npm run prepare:webpack && webpack --mode production --config .build/webpack.config.js && mamba tools/copy-public.mamba"
  }
}
```

Create `tools/copy-public.mamba` so production builds carry the same static fixtures as development. The webpack dev server serves `public` directly; webpack's production bundler does not copy that directory automatically. This small build step copies it after the bundle is complete. Keep only public assets in that directory.

```mamba
grab fs from 'node:fs'
grab path from 'node:path'
root = process.cwd()
source = path.join root, 'public'
target = path.join root, 'dist'
fs.cpSync source, target, {recursive: yes} if fs.existsSync source
```

Create `index.html`. The HTML plugin inserts the generated bundle, so do not point a browser script tag at a `.mamba` file.

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Quest primer</title></head>
<body><div id="root"></div></body>
</html>
```

Create `src/main.mamba`. This file connects one Kofu root to the empty element in the HTML. Call mount once. A button click requests an update through state. Mounting again would ask two roots to manage the same element.

```mamba
# file: src/main.mamba
grab {mount} from 'kofujs/core'
grab App from './App'
mount App, document.getElementById 'root'
```

Create `src/App.mamba`. Read the child first. It has no knowledge of the array position, the number in the heading or the id that will be assigned to the next quest. Then read the parent and circle every place a new array crosses the state boundary.

```mamba
# file: src/App.mamba
grab {Komponent} from 'kofujs/core'
grab {main, h1, form, input, button, ul, li, span, p, komponent} from 'kofujs/view'

blueprint QuestRow inheritsFrom Komponent
  state: -> {note: ''}

  edit: (event) => @setState note: event.target.value

  present: ->
    {quest, toggle, remove} = @props
    change = -> toggle quest.id
    drop = -> remove quest.id
    li =>
      span quest.title
      input {'aria-label': "Note for #{quest.title}", value: @state.note, oninput: @edit}
      button {onclick: change}, if quest.done then 'Reopen' otherwise 'Done'
      button {onclick: drop}, 'Delete'

blueprint App inheritsFrom Komponent
  state: ->
    titles = ['Mend the gate', 'Fetch lamp oil', 'Copy the roster']
    build = (title, index) -> {title, id: String(index + 1), done: no}
    {quests: _.map(titles, build), draft: '', count: 0}

  edit: (event) => @setState draft: event.target.value

  add: (event) =>
    event.preventDefault()
    title = @state.draft.trim()
    unless title
      return
    quest = {title, id: crypto.randomUUID(), done: no}
    @setState {quests: @state.quests.concat([quest]), draft: ''}

  toggle: (id :: String) =>
    flip = (row) ->
      if row.id is id then Object.assign({}, row, {done: not row.done}) otherwise row
    @setState quests: _.map @state.quests, flip

  remove: (id :: String) =>
    keep = (row) -> row.id isnt id
    @setState quests: _.filter @state.quests, keep

  repeat: =>
    next = @state.count + 1
    @setState count: next
    @setState count: next

  twice: =>
    increment = (previous) -> {count: previous.count + 1}
    @setState increment
    @setState increment

  row: (quest) =>
    komponent QuestRow, {key: quest.id, quest, toggle: @toggle, remove: @remove}

  present: ->
    incomplete = (quest) -> not quest.done
    remaining = _.filter(@state.quests, incomplete).length
    main =>
      noun = if remaining is 1 then 'quest' otherwise 'quests'
      h1 "#{remaining} open #{noun}"
      form {onsubmit: @add}, =>
        input {'aria-label': 'New quest', value: @state.draft, oninput: @edit}
        button {type: 'submit'}, 'Add'
      ul => @row quest forEvery quest in @state.quests
      p "Count #{@state.count}"
      button {onclick: @repeat}, 'Replace twice'
      button {onclick: @twice}, 'Increment twice'

share App
```

Run `npm run dev`. Write three notes, complete the first quest, then remove the middle quest. Your heading should read “1 open quest” because only the last remaining quest is open. Check that completing the final quest restores the plural label at zero. Add a new quest with the same title as an existing one. Their notes should stay independent.

Check the two counter buttons on fresh loads. Replace twice uses the one value captured in `next`. Increment twice calls the same function with the current state on each invocation. Try changing the first button to read `@state.count` again on the second line. Explain why the result changes even if you only saw the browser repaint once.

The Run button checks the arithmetic and the identity rules in isolation. Use the actual page to check focus, typing, deletion and the form’s default behavior.

```mamba run=checkpoint-4-10
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present "PASS:", message

applyClicks = (count :: Number, times :: Number, functional :: Boolean) ->
  unless functional
    scheduled = count
    i = 0
    while i < times
      scheduled = count + 1
      i += 1
    return scheduled
  value = count
  i = 0
  while i < times
    value = value + 1
    i += 1
  value
check applyClicks(0, 2, no) is 1, "two stale increments from one render land on 1"
check applyClicks(0, 2, yes) is 2, "two functional increments land on 2"

reconcile = (prevRows, nextRows, keyMode) ->
  drafts = make Map()
  _.each prevRows, (row, index) ->
    key = if keyMode is "index" then index otherwise row.id
    drafts.set key, row.draft

  _.map nextRows, (row, index) ->
    key = if keyMode is "index" then index otherwise row.id
    if drafts.has key
      return {
        id: row.id
        draft: drafts.get key
      }
    id: row.id
    draft: row.draft

before = [{
  id: "a"
  draft: "hinges"
}, {
  id: "b"
  draft: "two bottles"
}, {
  id: "c"
  draft: "ask Ivo"
}]
after = [before[0], before[2]]
byIndex = reconcile before, after, "index"
byId = reconcile before, after, "id"
check byIndex[1].id is "c" and byIndex[1].draft is "two bottles", "an index key keeps the deleted row draft on the shifted row"
check byId[1].id is "c" and byId[1].draft is "ask Ivo", "an id key keeps the roster note on the roster row"

shownTitle = (propTitle :: String, copiedTitle :: String?) ->
  if copiedTitle isnt nothing
    return copiedTitle
  propTitle
check shownTitle("Mend the gate", "Old title") is "Old title", "a copied prop stays on the first value"
check shownTitle("Mend the gate", nothing) is "Mend the gate", "rendering the prop shows the current title"
quests = [{
  id: "a"
  done: yes
}, {
  id: "b"
  done: no
}]
openCount = _.filter(quests, (quest) ->
  not quest.done
).length
check openCount is 1, "the open count is derived from the list"
present "ok: checkpoint-4-10"
```

Collection transformations use `_.map` and `_.filter` with the collection first. `_.each` is for actions: each callback invocation creates a separate parameter binding, which matters when a later event handler closes over that item. A plain action loop is shorter when it does not capture an item. The Map example deliberately uses `Map.set` and `Map.get`: it stores a draft under the chosen key and retrieves it after deletion.

## Where it breaks

![](diagram:session-4-10/fig2-diagnosis)

### Stale increment

If both buttons add one, check where you read the count. A helper that closes over a value computed before the first patch has frozen that number. Give the updater a parameter and use it. If both buttons add two, check whether you accidentally read the instance twice in the replacement experiment. The two replacements must start with the same captured number.

A similar bug hides inside an array. A push changes the array another piece of code may still be reading. With a new array you can put the old and new values beside one another and explain exactly what changed. Try printing their lengths in the handler before you submit the patch. A deletion should shorten only the new list.

### Index key

Deleting the second row leaves the wrong note on the row that slid into its place. Sometimes the symptom is smaller. An input keeps focus on the wrong record. A checkbox stays checked after a sort. You will not see it at all if the row has no local state and every pixel comes from props, because props update even when the instance is reused. The bug is still there, waiting for the first piece of state you add inside the row.

Inspect the child call in the parent. An array position identifies a seat, and someone else can occupy that seat after a deletion. Put the record id on the component call itself. A key buried on the input arrives too late to tell the parent which component instance belongs to the surviving quest.

### Derived state copied

A copied title can stay on its initial value long after the parent has changed it. Display the current prop. If you need an editable title, name the field draftTitle and decide when a save, cancel or record change should replace that draft. The user can then predict which action discards their typing. A new record id gives Kofu a natural boundary for a fresh instance.

## Your turn

Build the primer in a webpack and Kofu project of your own. The sample above is a starting point, not a file to drop in unexamined.

1. Scaffold `~/projects/primer` with the explicit webpack setup above. Run the dev server. Confirm the page loads from the URL the terminal prints.
2. Replace the starter `App` with a list of quests held in `App.state`. Each quest has an id, a title, and a done flag. The id is not the array index.
3. Render a child component that receives the title, the id, the done flag, and two callbacks. The child does not own the quest array.
4. Add a controlled composer. The input's `value` is state. Submit prevents the browser navigation, trims the title, refuses an empty title, and calls the parent's add function. The field clears because the draft state goes back to an empty string.
5. Calculate the open count from the current quests inside `present`. Keep it out of component state.
6. Give each row a local note input, keyed by quest id. Type distinct notes. Delete the middle row. Confirm the surviving notes stay with their titles. Switch the key to the index once, repeat the delete, see the note jump, and switch the key back.
7. Run both counter experiments from zero and record the results. Explain where the number one was captured in the first case and where the second increment found it in the other.

If the page is white, open the browser console before you touch the logic. A syntax error in MambaScript, a component passed as a string, or a missing default export will blank the page with a message. Read the first message.

### Full-stack build, chapter 6: connect a Kofu client

Keep the API from your earlier lab running. Build this client beside it and point your next load method at the greeting endpoint. Draw a line from the HTML root to the mount call, then to the first child. Mark the prop carrying the greeting. Keep any database access on the server. This client replaces the starter’s presentation layer, so keep your previous version available for a comparison.

Record which code runs during the build, on the server and in the browser. Identify one change to the heading that needs only a browser rebuild and one change to a saved record that must go through the API.

The frontend row of `FULLSTACK-BUILD.md` should identify the entry point, one component boundary and the prop it receives. Server secrets must never appear in that prop or the compiled browser bundle.

## The quest

![](diagram:session-4-10/fig3-evidence)

Write `PRIMER.md` in the webpack project. One page, in your own words, tied to the code you actually ran.

- Props. Name the child, the `quest.title` value it renders, and the callback it calls. Quote the `komponent` call where the parent passes both.
- Input. Say where the draft state lives, what `oninput` writes, and what you see in the field after one keystroke. Mention `preventDefault` and what the browser does without it.
- Key. Record the id expression you used. Describe the delete you performed with id keys, and the delete you performed with index keys, including which note ended up on which title.
- Stale update. Record the two buttons and the two resulting numbers.
- Derived count. Point to the expression that counts open quests and explain why the count needs no setter.

Run `git init` in `~/projects/primer` if you have not already; the scaffolded folder is not a repository until you do, and you need to create `.gitignore` yourself with `node_modules/`, `.build/` and `dist/` on separate lines. Commit the source and `PRIMER.md`. This folder is the client. The server you built earlier stays a different project until the session that joins them. Do not paste Express into this one to make it feel finished. The finish line today is a screen whose next frame you can predict from the state.

## Side quests

A screen of components that contain components is the composite pattern, and an onclick is the observer pattern with Kofu notifying your handler, so read those two sheets while the tree still fits on a page.

## Before next session

Next session the list and a separate tally need the same quests. Bring a drawing of the tree and mark the closest parent that can give both children the same array. We will introduce a timer and a fixture request and follow what happens to both when their owner leaves the page.
