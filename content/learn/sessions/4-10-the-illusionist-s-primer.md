---
title: The Illusionist's Primer
subtitle: Kofu components, props and state in MambaScript
hook: "Someone deleted the lamp oil. Why does the roster now say “two bottles”? Give each row an identity and watch the note follow its quest."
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
  - "Point to a title and a note. Which component knows each one?"
  - "After a click, what changes in memory first? What will you see on the page?"
  - "If the third quest moves up one place, which key should move with it?"
---

## The hook

Beryl has a question for the keeper. “How many copies of the roster do you want?”

“Ask Ivo.”

She writes *ask Ivo* in the margin of the third quest. The runner comes back with the lamp oil, so she crosses the second quest off the board. The roster slides up one line. Beside it, in her own handwriting, she finds *two bottles*.

She checks the titles. Both surviving quests are right. She counts them. Two. Right again. What could you test that those two checks missed?

Today you’ll build a little board in the browser and make that mistake on purpose. A change of one word in your MambaScript will decide what Beryl sees. Before you fix it, you’ll have to explain where *ask Ivo* went.

## The idea

Leave `guild-door` stopped. You already know how to check a signed request at the door. Today Beryl needs a scratchpad she can use before sending anything. A reload will erase every change. Keep the requests, accounts and saved records from the previous sessions in their own project.

[Kofu](/ecosystem/kofujs/) lets you describe a screen in pieces called **components**. Start with a piece small enough to draw. Write **Copy the roster** on a slip of paper. Leave room for a note and two buttons, **Done** and **Delete**. Draw a line around the slip. Call everything inside that line `QuestRow`.

Now arrange three slips under a heading that says **3 open quests**. Add a field and an **Add** button for writing a fourth. Call the whole page `App`. It’s the **parent** of the three rows. Each row is a **child**. One blueprint describes the row, but Kofu makes three instances of it. Give each instance its own pencil.

### Follow one row from the parent to the page

Who needs to know when Beryl finishes the roster? The button on that row needs to offer **Reopen**. The heading at the top needs to say **2 open quests**. The parent can answer both questions if it holds the list, including which quests are done.

Who needs to know what she’s halfway through typing in the margin? For now, that one row. Give the row its own memory for a note. If you later build a search box that searches notes, you’ll want to revisit that choice.

Here’s the line inside the parent that asks Kofu for one row. Read it now. You’ll write it later with the rest of the parent.

```mamba
komponent QuestRow, {key: quest.id, quest, toggle: @toggle, remove: @remove}
```

Start with the two spellings. A blueprint inherits from `Komponent` with a capital K. The lowercase `komponent` is a function you call while describing the page. Give it the blueprint itself. Quoting `'QuestRow'` would hand it a string.

The object beside the name carries the row’s **props**, short for properties. Inside the row, `@props.quest.title` is the title to display. The shorthand `quest` in that object means `quest: quest`. Kofu takes `key` for matching children. The actual id the row can read is still there in `@props.quest.id`.

Look at `toggle: @toggle`. The parent is handing over a function, called a **callback**, that the row can call later. If you wrote `@toggle()` there, you’d be asking the parent to change a quest while it was drawing the page. When Beryl chooses **Done**, the row calls the function with the roster’s id. The parent decides how to change the list.

Each component starts with **state**, the part of its memory that can change and affect the screen. Kofu calls its `state` method to get the starting object. From then on you read `@state`. To change one field, pass `@setState` a small object containing that field. Kofu merges the change into a new state object and schedules a view update. A change to the draft at the top leaves the quests alone.

![](diagram:session-4-10/fig1-model)

There’s a word here you’ve used to print a message in the terminal. In a component, `present` is the name of a method Kofu calls. It has to **return one description of a view**. That’s why the outer tag is the last expression in the method. A stray print statement after the tag can change the return value.

Kofu’s view functions have familiar names. Calling `li` describes a list item. Give it an indented function and Kofu collects the elements you describe inside the function, in order. Keep that work synchronous. The browser uses the resulting description to show a real list item with real controls you can tab through. On a later update Kofu compares the descriptions and adjusts the page.

### The input is a round trip

Watch the field at the top. You want to be able to type, but you also want a successful **Add** to empty the field. For that to work, the field and the parent have to talk in both directions.

1. The browser puts the first letter, `M`, in the field. The input event reaches `edit`. The handler reads `event.target.value` while that letter is there and sets `draft` to `'M'`.
2. The parent presents again. It supplies `@state.draft` as the field’s `value`. The field still says `M`. Try typing the rest of *Mend the latch*.
3. After you submit, the parent adds a quest and sets `draft` to `''`. On the next presentation the same `value` line clears the field.

That’s a **controlled input**. You can point to the state that determines what it shows. Now trace the same trip for a note. The event goes to a different `edit` method. Which object holds the letter this time?

An input event happens later, long after the method describing the field has returned. The bound arrow `=>` keeps `@` pointing at the instance that owns the handler. In a row’s `edit`, that’s the row. In the parent’s `edit`, that’s the board. A helper like `(quest) -> not quest.done` only needs its argument, so a plain arrow works.

### A count without a second source of truth

Imagine the keeper gives you a separate number to update every time someone adds, completes or deletes a quest. Start with three open quests. Finish one. Delete the finished quest. What happens to the number on the last click?

It was two and it’s still two. A rule that subtracts one on every deletion would say one. Take the number off the keeper’s hands. Every time you describe the heading, filter the current list for quests that are still open and use the length of the result. This is a **derived value**. The only fact you have to change when Beryl finishes a quest is that quest’s `done` flag.

We’ll also put a little counter below the list for a separate experiment. Its label starts at **Count 0**. It has nothing to do with how many quests are open. It’s there so you can watch two state changes happen during one click.

### Identity in a list

Put these three slips in order. Write the id on each slip in ink. Write the position on the table in pencil, starting from zero.

| Position | Id | Title | Note in the row |
|---|---|---|---|
| 0 | a | Mend the gate | hinges |
| 1 | b | Fetch lamp oil | two bottles |
| 2 | c | Copy the roster | ask Ivo |

Lift the oil slip and slide the roster up. The next list has ids `a` and `c`. Position 1 still exists. Quest `b` is gone.

A **key** tells Kofu which of the old children to match to each new child of the same kind under this parent. With the id as the key, the roster still gets the instance for `c`. With the position as the key, the roster gets the instance for position 1. The parent hands that instance a new title through props. What’s sitting in the instance’s own memory?

![](trace:primerNotes)

Keep your prediction. Now let’s see it on the page.

## The demonstration

### Build the browser project

Use Node.js 24. This exercise uses MambaScript and Kofu 2.0.3. If npm reports `ETARGET` for either version, work through the paper exercise and the runnable checkpoint below while you wait for both releases. Save the browser checks for the running app.

We’ll use webpack so you can see the path from a source file to the browser and reuse it in the next few lessons. You can also start a separate app with the [Kofu starter](/ecosystem/kofujs/). That project supplies its own build and renders the opening page on the server. Here the first document gives us an empty place to mount the board.

The HTML plugin uses a CSS selector parser to format build errors. The `npm pkg set` line tells npm to use the patched parser when it installs that plugin.

```bash
cd ~/projects
mkdir primer
cd primer
git init -b main
npm init -y
npm install --save-exact mambascript@2.0.3 @codecomeup/kofu@2.0.3
npm pkg set overrides.css-select.css-what=8.1.0
npm install --save-dev webpack@5 webpack-cli@7 webpack-dev-server@6.4.0 html-webpack-plugin@5
mkdir src tools public
printf 'node_modules/\n.build/\ndist/\n.env\n' > .gitignore
```

Create `tools/mamba-loader.mamba`. A **loader** is the function webpack calls when it finds a matching file. This one receives MambaScript source and returns JavaScript with ES module imports. It asks the compiler to stop on a type error and passes along the name of the file it’s reading.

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

Create `webpack.config.mamba`. Follow `entry` to the file where the browser starts. The rule ending in `.mamba$` selects the loader. The HTML plugin will put a script tag into the finished page. The [bundler guide](/ecosystem/bundlers/) explains how this differs from loading a file directly in Node.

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
    host: "localhost"
    port: 5173
    static: path.join root, 'public'
    historyApiFallback: yes
  }
share configuration
```

Replace just the `"scripts"` property in `package.json` with the one below. Keep the dependencies npm wrote. Preserve the comma between neighboring properties. Run these scripts from the project root because the configuration uses `process.cwd()` to find it.

```json
{
  "scripts": {
    "prepare:webpack": "mamba --strict -c webpack.config.mamba -o .build && mamba --strict -c tools/mamba-loader.mamba -o .build/tools",
    "dev": "npm run prepare:webpack && webpack serve --mode development --config .build/webpack.config.js",
    "build": "npm run prepare:webpack && webpack --mode production --config .build/webpack.config.js && mamba --strict tools/copy-public.mamba"
  }
}
```

Why two steps? Before webpack can read the configuration or use the loader, Node needs both in JavaScript. The first command compiles them into `.build`. Then webpack can use the loader to compile your browser code. If you edit the configuration or loader, stop the development server and start it again.

Create `tools/copy-public.mamba`. Next session you’ll put a small practice file in `public`. The development server already serves that directory. The last part of `npm run build` copies its contents to `dist` so the built page can read the same file. Keep this directory for public files and avoid the generated names `index.html` and `app.js`.

```mamba
grab fs from 'node:fs'
grab path from 'node:path'
root = process.cwd()
source = path.join root, 'public'
target = path.join root, 'dist'
fs.cpSync source, target, {recursive: yes} if fs.existsSync source
```

Create `index.html` at the project root. The styles give the fields room to wrap on a narrow screen. Find the one element in the body. What id will you need in the entry file?

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Quest primer</title>
  <style>
    body { font: 1rem/1.5 system-ui; max-width: 42rem; margin: 2rem auto; padding: 0 1rem; color: #19243a }
    ul { padding: 0 }
    form, li { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center }
    li { padding: .75rem 0; border-bottom: 1px solid #ccd5dd }
    span { flex: 1 1 10rem; overflow-wrap: anywhere }
    input, button { padding: .45rem .75rem; font: inherit; border: 1px solid #789; border-radius: .4rem }
    input { min-width: 0; flex: 1 1 9rem }
    button { color: white; background: #214f64; cursor: pointer }
    main > button { margin: 0 .5rem .5rem 0 }
  </style>
</head>
<body><div id="root"></div></body>
</html>
```

Create `src/main.mamba`. The `mount` call gives Kofu a blueprint and the empty element it can use. Call it once. All the updates after that start with events and changes in state.

```mamba
# file: src/main.mamba
grab {mount} from '@codecomeup/kofu/core'
grab App from './App'
mount App, document.getElementById 'root'
```

### Give each row its own note

Create `src/App.mamba`. Start with the imports and the row. Inside `present`, the first line gives local names to three props. Follow the **Delete** button up to `drop` and then to `remove`. Which argument tells the parent what to take off the board?

```mamba
# file: src/App.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, form, input, button, ul, li, span, p, komponent} from '@codecomeup/kofu/view'

blueprint QuestRow inheritsFrom Komponent
  state: -> {note: ''}

  edit: (event) => @setState note: event.target.value

  present: ->
    {quest, toggle, remove} = @props
    change = -> toggle quest.id
    drop = -> remove quest.id
    li =>
      span quest.title
      input {
        'aria-label': "Note for #{quest.title}"
        placeholder: 'Note'
        value: @state.note
        oninput: @edit
      }
      button {onclick: change}, if quest.done then 'Reopen' otherwise 'Done'
      button {onclick: drop}, 'Delete'
```

Below the row in the **same file**, start the parent at the left margin. The three fixed ids make it easy to compare the screen to the slips of paper. New quests get a string id once, when added. Use the local address the server prints so the browser has access to `crypto.randomUUID()`.

The courier’s records have a public string id and a status with three possible values. This practice board has a simpler rule. A quest can be open or done, so we can use one Boolean. There’s no conversion for failed quests here and no request to the courier.

```mamba
blueprint App inheritsFrom Komponent
  state: ->
    quests = [
      {id: 'a', title: 'Mend the gate', done: no}
      {id: 'b', title: 'Fetch lamp oil', done: no}
      {id: 'c', title: 'Copy the roster', done: no}
    ]
    {quests, draft: '', count: 0}

  edit: (event) => @setState draft: event.target.value

  add: (event) =>
    event.preventDefault()
    title = @state.draft.trim()
    return unless title
    quest = {title, id: crypto.randomUUID(), done: no}
    @setState {quests: @state.quests.concat([quest]), draft: ''}

  toggle: (id :: String) =>
    flip = (row) ->
      if row.id is id then {row..., done: not row.done} otherwise row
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

  row: (quest, index) =>
    komponent QuestRow, {key: quest.id, quest, toggle: @toggle, remove: @remove}

  present: ->
    incomplete = (quest) -> not quest.done
    remaining = _.filter(@state.quests, incomplete).length
    noun = if remaining is 1 then 'quest' otherwise 'quests'
    main =>
      h1 "#{remaining} open #{noun}"
      form {onsubmit: @add}, =>
        input {
          'aria-label': 'New quest'
          placeholder: 'New quest'
          value: @state.draft
          oninput: @edit
        }
        button {type: 'submit'}, 'Add'
      ul => _.each @state.quests, @row
      p "Count #{@state.count}"
      button {onclick: @repeat}, 'Replace twice'
      button {onclick: @twice}, 'Increment twice'

share App
```

Stop at `flip`. For the matching id, `{row..., done: not row.done}` puts the old fields into a new record and changes one. Other records pass through unchanged. `_.map` returns a new list of the same length. In `remove`, `_.filter` returns only the records that pass `keep`. Both functions take the list first.

Now find `_.each`. Each call to `@row` contributes one child to the list. It receives the quest and its current index. We’ve kept the index around for the experiment. Which one are we actually using for the key?

### Try one click at a time

Run `npm run dev`. Wait for a successful build, then open the localhost address webpack prints. If another practice client is using the port, stop that one first. Keep the terminal open while you use the page.

![](checkpoint:before)

1. Expect **3 open quests**. Type *hinges* beside Mend the gate, *two bottles* beside Fetch lamp oil and *ask Ivo* beside Copy the roster. Delete Fetch lamp oil. Expect **2 open quests**. Read both remaining notes aloud.
2. Choose **Done** beside Mend the gate. Expect **1 open quest**. Finish the roster too. Expect **0 open quests**. Choose **Reopen** on the gate. What changed in that row? What stayed put?
3. Put three spaces in **New quest** and press Enter. The spaces remain and no quest appears. The form handler prevents navigation even for a rejected submission. Replace the spaces with *Copy the roster*, with a space on each end. Submit. The field clears. Write a new note beside the second copy. Check the first copy too.
4. Reload. The original three quests come back and all the notes are gone. The browser started a fresh board. A stable key can keep a component through an update. It can’t save a draft through a reload.

![](checkpoint:keyed)

### Two changes during one click

Start at **Count 0** and choose **Replace twice** once. Read `repeat` from the top. `next` is one. The first patch sets the count to one. The second sets it to the very same one. Even if the browser had time to draw every intermediate state, you’d never get two.

Reload to get back to zero. Choose **Increment twice** once. This time `@setState` receives a function. Kofu calls it with the current state and props. Our function uses only the first argument. On the first call `previous.count` is zero and the patch says one. On the second it’s already one, so the patch says two.

In Kofu 2.0.3 the state on the instance changes immediately. The page update is scheduled. You can read the new count in the handler before the screen shows it. Two changes to memory can give you a single visible update. The first experiment comes out at one because you reused a **number**. The second comes out at two because you reused an **instruction**.

![](trace:primerPair)

### Check your prediction

The runnable example starts with the gate already done. It keeps the notes apart from the parent’s records. Read `saved.set` as “file this note under the chosen key” and `saved.get` as “look up the surviving row’s note.” Predict the two values at position 1 before you run it.

```mamba run=checkpoint-4-10
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present 'PASS', message

before = [
  {id: 'a', title: 'Mend the gate', done: yes}
  {id: 'b', title: 'Fetch lamp oil', done: no}
  {id: 'c', title: 'Copy the roster', done: no}
]
notes = ['hinges', 'two bottles', 'ask Ivo']
after = _.filter before, (quest) -> quest.id isnt 'b'

matchNotes = (keyFor) ->
  saved = make Map()
  _.each before, (quest, index) ->
    saved.set keyFor(quest, index), notes[index]
  _.map after, (quest, index) ->
    saved.get keyFor(quest, index)

byId = matchNotes (quest, index) -> quest.id
byIndex = matchNotes (quest, index) -> index
check after[1].title is 'Copy the roster', 'the roster moves up'
check byId[1] is 'ask Ivo', 'an id keeps the roster note'
check byIndex[1] is 'two bottles', 'the index keeps the oil note'
incomplete = (quest) -> not quest.done
check _.filter(after, incomplete).length is 1, 'one quest is open'

start = 0
next = start + 1
replace = (value) -> next
increment = (value) -> value + 1
check replace(replace(start)) is 1, 'two replacements give 1'
check increment(increment(start)) is 2, 'two increments give 2'
present 'ok: checkpoint-4-10'
```

![](checkpoint:checkpoint-4-10)

The Map models the matching rule. The two functions at the bottom model the arithmetic. Neither runs Kofu. For evidence about the actual board you need the browser. Keep it open.

## Where it breaks

![](diagram:session-4-10/fig2-diagnosis)

### Stale increment

If **Increment twice** stops at one, check the number inside the function. Did you read it from `previous` or capture it before the first patch? If **Replace twice** gets to two, did you calculate `@state.count + 1` a second time? Try that change on just the last line of `repeat`. Reload, predict and click once. Restore the original line.

If the page is blank, check the first compiler message in the terminal, then the first error in the browser console. Does `index.html` contain `root`? Does the entry file look up that same id? Does `src/App.mamba` end with `share App`? A build error and a missing element happen at different points in the journey.

### Index key

In `row`, change only `key: quest.id` to `key: index`. Save, wait for the build and reload. Enter the three original notes again and delete the middle quest. The heading and both titles still pass their tests. Read the note beside **Copy the roster**.

![](checkpoint:index)

*Two bottles.* The row at position 1 survived and received fresh props. Its state still holds the oil note. The row at position 2 had the note *ask Ivo*. There’s no position 2 in the shorter list, so that instance left the page.

Restore `key: quest.id`, reload and repeat the same test. Put the key on the `komponent` call. A key on the input inside the row comes too late to choose the right row. A title can repeat, and a fresh random id inside `present` would ask for a new instance every time. Generate an id once and keep it with the record.

### Derived state copied

Suppose the keeper corrects *Copy the roster* to *Copy both rosters*, keeping id `c`. A row that copied the title to its own state at birth could keep showing the old title. Read `quest.title` from the current props on every presentation. The note is different. Beryl is the only person changing that draft and she expects it to survive a correction to the title.

Try another mismatch. Remove just `value: @state.draft` from the composer at the top. Save, reload and add a quest. Typing still works. After the submission the new row appears and the old text stays in the box. Why? You left the path from the field into memory intact and cut the path back. Restore the line and try again.

## Your turn

Give Beryl a way to clear all the completed quests at once. Put a **Clear done** button outside the form. Pass it a bound method that keeps just the open records. Can you reuse the test that calculates the heading? If you move the predicate outside `present`, which methods can see it?

Start from a fresh page. Put a note on every slip. Finish only the oil quest. Write down the heading before you choose **Clear done**. Predict the heading, the titles and the notes after the click. Try the button again with no finished quests. If the count changes on either click, look for a second place you’ve stored it.

Run `npm run build` after stopping the development server with Ctrl-C. Look for `index.html` and `app.js` in `dist`. Find the generated script tag. Which file put it there?


### Full-stack build, chapter 6 · Connect a Kofu client

Switch to the separate `~/projects/fullstack-lab` from 4.1. If you’re waiting for the starter, save this chapter for later and continue to the primer quest. Keep your earlier version in Git so you can compare screens. Run `npm install --save-exact @codecomeup/kofu@2.0.3` in the lab.

This project already has webpack, an Express server and a function called `loadGreeting` in `src/api.mamba`. Keep all three. Open `src/index.html`. The empty element here is called `app`. Replace the contents of `src/index.mamba` with these lines.

```mamba
grab {mount} from '@codecomeup/kofu/core'
grab App from './App'
mount App, document.getElementById 'app'
```

Replace the lab’s `src/App.mamba` with this small page. The starter used to request the greeting when the page opened. Move that request behind a button so you can choose the exact moment it happens.

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, button, p, komponent} from '@codecomeup/kofu/view'
grab {loadGreeting} from './api'

blueprint Greeting inheritsFrom Komponent
  present: -> p {role: 'status'}, @props.message

blueprint App inheritsFrom Komponent
  state: -> {count: 0, message: 'Ready'}

  add: => @setState count: @state.count + 1

  ask: =>
    @setState message: 'Loading…'
    attempt
      data = waitForIt loadGreeting()
      @setState message: data.message
    onFail error
      @setState message: 'Could not load the greeting.'

  present: ->
    main =>
      h1 'Guild desk'
      button {onclick: @add}, "Count is #{@state.count}"
      button {onclick: @ask}, 'Ask the server'
      komponent Greeting, {message: @state.message}

share App
```

Run `npm run check`, `npm test -- --runInBand`, then `npm run dev`. Open the lab address it prints. Click the counter once. In the Network panel find the request that appears when you choose **Ask the server**. Expect `GET /api/hello`, a 200 and **Hello from MambaScript**. The counter should still read **Count is 1**. Switch the panel to Offline and choose **Ask the server** again. Read the failure message, return online and retry.

In the frontend setup row of `FULLSTACK-BUILD.md`, trace the entry file, the mount point, the parent’s state and the prop `Greeting` reads. Record the two replies. Which part ran in the browser? Where did Express choose the message? Keep the server configuration out of the browser bundle. Stop the lab with Ctrl-C and return to `~/projects/primer`.

## The quest

![](diagram:session-4-10/fig3-evidence)

Write `PRIMER.md` for someone who has just seen the wrong note beside the roster. Give them a short procedure they can repeat.

- Quote the call that creates a row. Trace the title down to the row and the request to delete it back up to the parent.
- Follow one letter through the composer. Explain why Enter and **Add** both work and why an accepted title leaves an empty field.
- Record both keys you tested and the note you saw beside the roster each time. Name the instance that went away in each case.
- Record the result of each counter button from zero. Point to the line that calculated the second value in each handler.
- Include the before and after counts for **Clear done**. Explain why deleting a completed quest leaves the heading alone.

Check that the id key and both directions of the controlled input are back in place. Review `git status` and commit your source, tools, configuration, dependency files, `.gitignore` and `PRIMER.md`. The empty `public` directory won’t appear in Git until you put a file in it.

### Swap two rows without deleting either

In [Kofu components](https://kofu.codecomeup.com/docs/components/), find **Swap the doors**. Count two visitors at A and one at B. Swap the doors. Before you look, say the letter and count you expect on the left.

![](checkpoint:keys)

Then open **Try two updates in one click** in [Events and reactivity](https://kofu.codecomeup.com/docs/events/). Can you make the counter admit two people with one click? Explain which line needs to read the latest count.

## Side quests

Open the **Composite** sheet and sketch the board. Where do you see a component that contains other components? Put a box around one place you could insert another child without changing the rest of the tree.

Open the **Observer** sheet and follow a browser click. Identify the event, the handler listening for it and the callback the row invokes. Which function did you hand over earlier? Which one did you call yourself?

## Before next session

Bring the working `primer` project and your sketch to [The Second Circle](/learn/4-11-the-second-circle/). Draw a separate tally above the list. If the list and tally both need the quests, where could you keep a single copy that both can reach? Next time you’ll also start a timer, load a practice file and decide what happens to that work when its owner leaves the page.
