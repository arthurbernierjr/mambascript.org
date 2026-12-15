---
title: The Second Circle
subtitle: Kofu lifecycle, forms and shared state
hook: "Beryl can see one quest. The tally says three are open. Can both be right? Hide the watch without losing the title she’s typing."
read: 55
artifact: "A Kofu board with a shared quest list, a controlled form, a cancelable fixture request and a watch that stops"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /ecosystem/kofujs/
  - /docs/basics/waitforit/
say:
  - "Which quests did the tally receive? Which ones did the list receive?"
  - "Beryl hid the watch. What should happen to the title she’s halfway through typing?"
  - "Two requests started. Whose signal are you checking when the first one wakes up?"
---

## The hook

“Three open,” says Beryl.

Ivo points to the board. “I can count to one.”

There’s a single slip on the board, **Copy the map**. Beside it is a button marked **Done**. Above it, in the little box where Beryl was searching, Ivo spots the word *map*.

“Clear that,” he says.

“Which box?”

Beryl has spent the last minute trying to remember what else needs fixing before the gate closes. She’s just typed *Mend the latch* in the other box. She’d like to keep those words. She’d also like that watch to stop ticking.

Today you’ll build the board they’re looking at. You’ll have to explain how both counts can be right. Then you’ll try a change so small it hardly seems worth testing. You’ll move one line of the watch into a different place on the page. Keep an eye on Beryl’s draft.

## The idea

Take out the sketch from [The Illusionist’s Primer](/learn/4-10-the-illusionist-s-primer/). Draw a circle around the list. Where would you put the quests if the only thing you ever needed to show was a row for each one?

Now put a tally above that circle. Make the second circle big enough to include both the tally and the list. Give that circle a name, `App`. When two children need the same changing information, **lift the state** to their closest shared parent. In the primer you already kept the array in `App`. Today you’ll see why it belongs there when you give the two children separate jobs.

### Where the array has to live

Write these three slips. Turn the middle one face down to mark it done.

| Id | Title | Finished? |
|---|---|---|
| r1 | Scout the ridge | No |
| r2 | Copy the map | Yes |
| r3 | Relieve Ivo | No |

Let Ivo count the unfinished slips. Now cover the two titles that don’t contain *map*. The question at the top is still “How many quests are open in the whole guild?” What answer would you get if you handed Ivo only the one slip you can see?

![](trace:circleFilter)

Turn the map face up. The row changes from offering **Reopen** to offering **Done**. The tally goes from two to three. That one slip explains both changes.

![](diagram:session-4-11/fig1-model)

Follow the click back up the drawing. `QuestList` can tell `App` which id to change. The parent can find that id in the full array and make a new array with that record flipped. On the way down, `Tally` gets all the records. `QuestList` gets the ones that match the search. Each child can do its job with the props it just received.

### The form reads its own draft

Draw a small box for `QuestForm`. It has a title that might never become a quest. Who needs to read the first three letters? The input does. Does Ivo have to count them yet?

Put `draft` in the form. Give the form a callback, `onAdd`, that accepts one finished title. The parent will give the new quest an id. The form doesn’t even need to see the array.

Now consider the filter. Only one field shows the search text, but the parent needs it when choosing which slips to pass to the list. Keep `filter` in `App`. The two boxes work the same way when you type. Their values live in different places.

### Three places to do work

A **presentation** describes what you can show right now. Count the open quests and pick the matching rows here. Ask for the same description twice and nothing has changed outside the calculation.

An **event** tells you someone acted. Add a quest when Beryl submits. If you added it every time the page needed a fresh description, a single title might turn into a whole afternoon of work for Ivo.

A component’s **lifecycle** gives you two more moments to work with. [Kofu](/ecosystem/kofujs/) calls `komponentDidMount` after an instance joins the page. It calls `komponentWillUnmount` as that instance leaves the tree. A change in props or state can update the same instance many times in between.

### Load a fixture and start a clock

Give the board and the watch a job each. When the board mounts, it asks for a **fixture**, a file of sample records you can change to try different replies. When the watch mounts, it asks the browser to call a function every second. Which of these jobs should end if Beryl hides the watch while the file is on its way?

### Four answers to one question

Imagine Ivo asks what’s on the board before that first request finishes. The array in memory is empty. Is it safe to tell him he can go home?

| What you know | Status | What Beryl sees |
|---|---|---|
| Still waiting | `loading` | Loading quests |
| The read failed | `error` | A message and a way to try again |
| The file gave us `[]` | `empty` | Open: 0, a form and No quests yet |
| We have records | `ready` | The tally, the form and the search results |

Use one status at a time. A successful search for *xylophone* on the original three slips gives you **No matches**. Which status should the board still have? What would you tell Beryl to do next?

### Put the clock in its own box

A tick changes a number on the page. Give `Watch` its own `ticks` in state. The browser also hands back a number when you ask for a repeating timer. That number identifies the interval so you can stop it. Keep it on the instance as `@timer`. Nobody needs to see it.

An interval can run late, especially in a background tab. We’ll count callbacks and label them **Ticks**. For an actual deadline you’d want to compare the current time with the deadline.

### Make a prediction before you run it

Start with a draft, a filter and a ticking watch. Draw three columns for those three things. Add a row for each of these actions.

1. Hide the watch, then show it.
2. Choose **Reload fixture** in the app.
3. Refresh the whole page in the browser.

Mark each cell *kept* or *started over*. As you build, look for the line that decides whether each owner stays on the page.

## The demonstration

### Set out the slips

Use the `primer` project from 4.10 with Node 24, MambaScript 2.0.3 and Kofu 2.0.3. Keep your primer work in Git. We’ll replace `src/App.mamba` for this exercise, so the notes, delete buttons and practice counter will stay in that earlier version. Keep the same `index.html`, webpack setup, tools and `src/main.mamba`. If you need to rebuild the project, follow [Build the browser project](/learn/4-10-the-illusionist-s-primer/#build-the-browser-project) through the mount file.

Make the `public` directory if it’s missing. Save this as `public/quests.json`. The data file uses JSON spellings for the Booleans. Give each record a unique string id, a string title and a Boolean `done`.

```json
[
  { "id": "r1", "title": "Scout the ridge", "done": false },
  { "id": "r2", "title": "Copy the map", "done": true },
  { "id": "r3", "title": "Relieve Ivo", "done": false }
]
```

The primer’s development server serves `public` at the root of the site. A request for `/quests.json` goes to the same origin that served the page. Leave the API projects stopped.

### Give the children their jobs

Build `src/App.mamba` from the next **five blocks**, in order, all in the same file. Start with the two children that read quests. Find the line that knows the id and the line that counts open quests. Does either one change the array?

```mamba
# file: src/App.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, form, input, button, ul, li, span, p, div, komponent} from '@codecomeup/kofu/view'

blueprint Tally inheritsFrom Komponent
  present: ->
    open = (quest) -> not quest.done
    count = _.filter(@props.quests, open).length
    h1 "Open: #{count}"

blueprint QuestList inheritsFrom Komponent
  row: (quest) =>
    toggle = => @props.onToggle quest.id
    li {key: quest.id}, ->
      span quest.title
      button {onclick: toggle}, if quest.done then 'Reopen' otherwise 'Done'

  present: ->
    ul => _.each @props.quests, @row
```

Both children read a prop named `quests`. Wait until you get to `App` to see which array each one gets. The row’s bound arrow keeps `@` pointing to the list when the click comes later. The `li` keeps the stable key you tested in the primer.

Append the form. Follow the two trips the draft makes, from the input event into state and from state back to `value`.

```mamba
blueprint QuestForm inheritsFrom Komponent
  state: -> {draft: ''}

  edit: (event) => @setState draft: event.target.value

  add: (event) =>
    event.preventDefault()
    title = @state.draft.trim()
    return unless title
    @props.onAdd title
    @setState draft: ''

  present: ->
    form {onsubmit: @add}, =>
      input {
        'aria-label': 'New quest'
        placeholder: 'New quest'
        value: @state.draft
        oninput: @edit
      }
      button {type: 'submit'}, 'Add'
```

Why call `preventDefault` before checking the title? Even an empty submission would otherwise let the browser navigate. With just spaces, the handler returns early and leaves the input alone. With a title, the parent adds it immediately and the form clears. Next session, saving will take time. Which line will have to wait for an answer?

### Pair a start with a stop

Append the watch. The method named `present` returns a view. The calls like `present 'tick'` inside other methods print a message in the browser console.

```mamba
blueprint Watch inheritsFrom Komponent
  state: -> {ticks: 0}

  tick: =>
    present 'tick'
    @setState ticks: @state.ticks + 1

  komponentDidMount: ->
    @timer = setInterval @tick, 1000
    present 'started'

  komponentWillUnmount: ->
    clearInterval @timer
    present 'stopped'

  present: -> p "Ticks: #{@state.ticks}"
```

Follow `@timer` from one method to the other. Then follow `@tick`. The browser calls it later, so it needs a bound arrow too. It reads the count at the time of each tick. What would the watch keep showing if every callback used a zero you saved on mount?

### Give every read its own signal

Append this function at the left margin. It knows where to ask for quests and what sort of answer to expect. It can’t change the screen.

```mamba
loadQuests = (signal) ->
  response = waitForIt fetch '/quests.json', {signal}
  panic make Error 'Could not load quests' unless response.ok
  quests = waitForIt response.json()
  panic make Error 'Expected a list' unless Array.isArray quests
  quests
```

Remember [The Waiting Room](/learn/4-2-the-waiting-room/). The first [wait](/docs/basics/waitforit/) gives you a response. A 404 can get that far. Check `ok` before asking for the body. The second wait reads and parses the JSON. Broken JSON can fail here. We check for an array and trust the individual records in our own file to have the fields above.

The new argument is a **signal**. The browser gives you an `AbortController` with two things we’ll use. Pass its `signal` to `fetch`. Call its `abort()` method to tell a pending read to stop. That signal stays aborted. Give the next request a fresh controller.

Picture two reads, A and B. A has reached a wait when B starts.

| Moment | Controller kept on the board | Controller held by A’s call |
|---|---|---|
| A starts | A | A |
| B cancels A and starts | B | A, now aborted |
| A resumes inside `onFail` | B | A, still aborted |

The board keeps `@request` so the next click can find the controller to cancel. Each call also keeps a local `request` so it can recognize its own answer. If A looked at `@request.signal.aborted` after the wait, it would be asking about B. B might be doing fine while A puts an error across the screen.

### Join the pieces in the parent

Append the final block. On the first pass through `load`, `@request?.abort()` skips the call because there’s no controller yet. Find both places that check the local signal after the wait. Can a late success do as much damage as a late error?

```mamba
blueprint App inheritsFrom Komponent
  state: -> {quests: [], status: 'loading', filter: '', watching: yes}

  komponentDidMount: -> @load()
  komponentWillUnmount: -> @request?.abort()

  load: =>
    @request?.abort()
    request = make AbortController()
    @request = request
    @setState status: 'loading'
    attempt
      quests = waitForIt loadQuests request.signal
    onFail error
      return if request.signal.aborted
      @setState status: 'error'
      return
    return if request.signal.aborted
    status = if quests.length then 'ready' otherwise 'empty'
    @setState {quests, status}

  toggle: (id :: String) =>
    flip = (row) ->
      if row.id is id then {row..., done: not row.done} otherwise row
    @setState quests: _.map @state.quests, flip

  add: (title :: String) =>
    quest = {id: crypto.randomUUID(), title, done: no}
    quests = @state.quests.concat [quest]
    @setState {quests, status: 'ready'}

  search: (event) => @setState filter: event.target.value
  watch: => @setState watching: not @state.watching

  present: ->
    quests = @state.quests
    status = @state.status
    filter = @state.filter
    watching = @state.watching
    query = filter.trim().toLowerCase()
    matches = (quest) -> quest.title.toLowerCase().includes query
    visible = _.filter quests, matches
    main =>
      button {onclick: @load}, 'Reload fixture'
      button {onclick: @watch}, if watching then 'Hide watch' otherwise 'Show watch'
      div ->
        if watching
          komponent Watch
      if status is 'loading'
        p {role: 'status'}, 'Loading quests'
      otherwise if status is 'error'
        p {role: 'alert'}, 'Could not load quests. Try Reload fixture.'
      otherwise
        komponent Tally, {quests}
        komponent QuestForm, {onAdd: @add}
        p =>
          input {
            'aria-label': 'Filter'
            placeholder: 'Filter'
            value: filter
            oninput: @search
          }
        if status is 'empty'
          p 'No quests yet'
        otherwise if visible.length is 0
          p 'No matches'
        komponent QuestList, {quests: visible, onToggle: @toggle}

share App
```

Trace the last part of `present` from `visible` to the two `quests` props. The shorthand `{quests}` passes the entire array. The explicit `quests: visible` gives the list the filtered result. The search ignores case and spaces around the query. A blank query matches every title.

Notice the little `div` around the watch. It stays there even when it’s empty. The siblings after it keep their positions. Now look at the form. It’s inside the branch that disappears while loading. Compare that with your three predictions.


### Catch the moment the tally changes

Run `npm run dev` from `primer`. Open the local address webpack prints. Open the browser’s Console and Network panels. In Network, filter for `quests.json` and disable the cache while the tools are open. Refresh once so you catch the first request.

Expect **Open: 2**. Read the buttons beside the three titles in order. They should say **Done**, **Reopen**, **Done**. Find the request that supplied the three records.

![](checkpoint:board)

1. Type *Mend the latch* in **New quest**. Leave it there. Type *map* in **Filter**. There’s one row. Explain the two in the heading.
2. Choose **Reopen** beside Copy the map. Expect **Open: 3** and a **Done** button. Wait for a `tick` in the console, then choose **Hide watch**. Check the draft before you touch either field.

![](checkpoint:filtered)

You’ve reached the moment Ivo walked in. He can see one quest and all three are open. Wait two seconds after `stopped`. Expect silence. Choose **Show watch**. Expect a fresh zero, one `started` and about one `tick` per second. The draft, search text and three open quests should all survive.

3. Choose **Add** with *map* still in the filter. The draft clears and the tally says four. There’s still only one row. Try *LATCH* with spaces around it, then *xylophone*, then clear the filter. Where was the new quest all along?
4. Submit just spaces with Enter. Check the field and the count. Replace the spaces with *Scout the ridge* padded with spaces. Submit again. Finish just the second copy. Can you still finish the first one independently?
5. Count the extra reads of `quests.json` so far. Expect zero. Put a fresh draft in the form and *map* in the filter. Choose **Reload fixture** once. Find one more read. You should get the original tally of two and a single matching row. The filter belongs to `App`, which stayed. The form left while the board was loading. What happened to the draft?

Refresh the browser page. The filter clears and the watch starts over too. Neither kind of reload saved any edits to the file. Put the answers beside your predictions.

### Make the reads overlap

Choose a slow network setting in the browser tools. Click **Reload fixture** once. While you can still see **Loading quests**, click it again. Look for two reads in Network. If the first already finished, slow the connection further and try again.

The first pending read should be canceled. The second should bring back the three slips. Leave the page in front of you until both entries have settled. Did you ever see an error for the canceled request? Open the console and check whether the watch had to start again.

Switch back to normal speed. With the board still open, set Network to **Offline** and choose **Reload fixture**. There should be a message telling you how to try again. Can you find the line that kept that button on screen when the form went away?

![](checkpoint:retry)

Return online. Choose **Reload fixture** again. Expect **Open: 2**. Now replace the contents of `public/quests.json` with just `[]`. Saving a public file can refresh the page automatically. If it doesn’t, choose **Reload fixture**. Compare **No quests yet** with **No matches**. Clear any filter, add one quest and look for **Open: 1**. Restore the three original records and reload.

### Take the whole board down

Hiding the watch tests only one owner. To see `App` leave too, temporarily replace `src/main.mamba` with this version. Keep the original handy.

```mamba
# file: src/main.mamba
grab {mount} from '@codecomeup/kofu/core'
grab App from './App'
board = mount App, document.getElementById 'root'
document.addEventListener 'keydown', (event) ->
  board.unmount() if event.key is 'Escape'
```

Wait for a successful build and refresh. Slow the connection again, choose **Reload fixture** and press Escape with the page focused while the read is pending. The blank page is deliberate. Look for the canceled read and `stopped`. Wait two seconds. What stayed quiet? A browser refresh would have thrown away the whole page, making it hard to tell whether your cleanup ran.

Restore the original `src/main.mamba`, turn off throttling and refresh. The primer’s entry file should once again end with `mount App, document.getElementById 'root'`.

### Test a reply that arrives too late

Two reads of the same file can look identical. Here’s a way to tell them apart. The first read will report either an error or an empty board **after** the second one has delivered records. Predict the final status in both cases.

```mamba run=checkpoint-4-11
check = (condition :: Boolean, message :: String) ->
  panic make Error message unless condition
  present 'PASS', message

before = [
  {id: 'r1', title: 'Scout the ridge', done: no}
  {id: 'r2', title: 'Copy the map', done: yes}
  {id: 'r3', title: 'Relieve Ivo', done: no}
]
open = (quest) -> not quest.done
count = (quests) -> _.filter(quests, open).length
matches = (quest) -> quest.title.toLowerCase().includes 'map'
visible = _.filter before, matches
check visible.length is 1 and count(before) is 2, 'one match, two open'
check count(visible) is 0, 'the matching quest is done'

flip = (quest) ->
  if quest.id is visible[0].id then {quest..., done: not quest.done} otherwise quest
after = _.map before, flip
check count(after) is 3, 'reopening the map changes the tally'
check count(visible) is 0, 'the old search result still has the old record'
check count(_.filter(after, matches)) is 1, 'a fresh search sees the change'

board = {status: 'loading'}
finish = (signal, status) ->
  return if signal.aborted
  board.status = status

first = {aborted: no}
second = {aborted: no}
first.aborted = yes
finish second, 'ready'
finish first, 'error'
check board.status is 'ready', 'the old failure stays silent'
finish first, 'empty'
check board.status is 'ready', 'the old success stays silent'
present 'ok: checkpoint-4-11'
```

![](checkpoint:checkpoint-4-11)

The two little objects stand in for signals. Try tracing `finish` without its first line. Which message would Beryl see last? This check exercises the decision about which reply to accept. The browser exercise tests the actual network request, the timer and Kofu’s cleanup.

## Where it breaks

![](diagram:session-4-11/fig2-diagnosis)

### A request on every paint

Clear Network and type a letter in **Filter**. If a read appears, find the call to `@load()`. Keep the initial call in `komponentDidMount` and hand the reload button the function `@load`. Calling it inside `present` changes the status, which asks Kofu to present again. That can start a loop before the first reply even arrives.

If the first read fails, open its Network entry. Compare the path with `public/quests.json`. Look at the status and the body separately. A missing file can give you a 404. A server that falls back to an HTML page can give you a successful status and a body that fails at `response.json()`. Check the first character of the reply against the file you saved.

### Forgotten cleanup

If you see `stopped` and still hear from the old watch, check which handle went into `clearInterval`. If you never see `stopped`, check the spelling of `komponentWillUnmount`. Hiding a watch with CSS would leave the component in the tree and its interval running.

Try a different mistake. In `App`, remove the `div ->` line just above `if watching`. Move the `if` and its child left by two spaces. Save and refresh. Put *Mend the latch* in the draft. Choose **Hide watch**. The timer stops just as it should. Read the draft.

With Kofu 2.0.3 the form loses its place among the unkeyed siblings. The new form starts empty. You saw this matching rule in the primer, where a note wound up beside the wrong quest. Here you can keep the same position for the form by restoring the `div` and nesting the condition inside it. Restore those lines, refresh and repeat the test.

![](trace:circleSlot)

### An unnecessary copy

If the tally shrinks when you type *map*, check its prop before looking for a counting bug. Did it get `visible`? If the heading changes on **Reopen** but the row still offers **Reopen**, look for a child that saved the first array it received. Compare that with the checkpoint’s old `visible`. Which line would give you a fresh answer?

## Your turn

Rebuild the shared board from your sketch. Cover the implementation and use these checks one at a time.

1. Start with at least three fixture records with stable ids, titles and Boolean completion flags. Show the wait, a failure, an empty file and a successful read. Give a failed read a way back.
2. Put the array in the closest shared parent. Click one row and point to the callback carrying its id. Show what changed in the row and the separate tally.
3. Keep the draft in the form. Have the parent assign the id. Demonstrate that spaces alone stay in the field and a valid title clears only after the callback returns.
4. Derive the list from a controlled filter. Add a quest the filter will hide. Predict the heading before you clear the filter.
5. Start one interval on mount. Hide the watch with a draft in progress. Show the last log line and the surviving draft. Show the watch again and count the ticks.
6. Delay a read and replace it. Prove the canceled read can’t put an error over a newer success. Then remove the board during a read and find both kinds of cleanup.

Restore the normal entry file and the original fixture. Stop webpack with Ctrl-C and run `npm run build`. Look for `quests.json` beside `index.html` and `app.js` in `dist`. Which primer tool put it there?


### Full-stack build, chapters 7 and 8 · Separate services and state

In `primer`, try moving `loadQuests` to its own file, `src/quests.mamba`. End that file with `share {loadQuests}`. Replace the function in `src/App.mamba` with `grab {loadQuests} from './quests'` up beside the other imports. Run the board again. Temporarily change the path to `/missing-quests.json` and find the unsuccessful response in Network. Restore the path, verify recovery and stop the server.

A **client service** like this one handles the address, the request and the reply. The component decides when to call it, what to display and when to cancel. Now try that division in the separate `fullstack-lab` project from chapter 6. If you’re waiting on the starter, keep the primer exercise and return to the lab later.

In the lab, the greeting already has a service. Update `loadGreeting` in `src/api.mamba` to accept the signal. Keep the message that its existing failure test expects. Preserve any other services you added.

```mamba
loadGreeting = (signal) ->
  response = waitForIt fetch '/api/hello', {signal}
  panic make Error 'The API could not be reached.' unless response.ok
  waitForIt response.json()

share {loadGreeting}
```

The greeting returns an object with a `message`. In the lab’s `src/App.mamba`, use this version of the chapter 6 page. Find the two lines that can cancel an earlier read. Which one runs if you choose **Ask the server** twice?

```mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, button, p, komponent} from '@codecomeup/kofu/view'
grab {loadGreeting} from './api'

blueprint Greeting inheritsFrom Komponent
  present: -> p {role: 'status'}, @props.message

blueprint App inheritsFrom Komponent
  state: -> {count: 0, message: 'Ready'}

  add: => @setState count: @state.count + 1

  komponentWillUnmount: -> @request?.abort()

  ask: =>
    @request?.abort()
    request = make AbortController()
    @request = request
    @setState message: 'Loading…'
    attempt
      data = waitForIt loadGreeting request.signal
    onFail error
      return if request.signal.aborted
      @setState message: 'Could not load the greeting.'
      return
    return if request.signal.aborted
    @setState message: data.message

  present: ->
    main =>
      h1 'Guild desk'
      button {onclick: @add}, "Count is #{@state.count}"
      button {onclick: @ask}, 'Ask the server'
      komponent Greeting, {message: @state.message}

share App
```

Run `npm run check`, `npm test -- --runInBand` and `npm run dev` in the lab. Find the test that makes `fetch` return an unsuccessful response. In the browser, click the counter once. Ask twice on a slow connection, then once offline. Return online and try again. Look for **Hello from MambaScript** and **Count is 1** together.

In the services row of `FULLSTACK-BUILD.md`, compare what the two functions take and return. Include the failure you tried for each. In the component state row, record who owns the count, the message and the current controller. Which two can you see? Distinguish the starter’s counter and greeting from your own additions.

If you built your own resource API, give it a separate client service. Try a failed save with a draft in progress. Show that the text stays available for a retry. Stop the lab and return to `primer`.

## The quest

![](diagram:session-4-11/fig3-evidence)

Write `LIFT.md` beside `src` in `primer`. Give Ivo a short way to reproduce what he saw.

- **One source.** Name the file, parent field and two children. Include the two props and the before and after values from reopening the map.
- **Cleanup.** Record `started`, at least one `tick` and `stopped` in order. Name the click, the two seconds of silence and what happened to your draft. Include the outcome of replacing a pending request.
- **No extra state.** Quote the expressions for the matching rows and the tally. Explain why neither result needs a setter.
- **Timing.** Name one calculation you almost put in a lifecycle method. What inputs were already available during presentation?

Review `git status`. Commit the component, the fixture, `LIFT.md` and the service file if you kept the extraction. Check that the temporary Escape listener is gone.

### Give the watch a shorter shift

Open **End a shift** in [Kofu components](https://kofu.codecomeup.com/docs/components/). This smaller example has a button and a clock. Which component must stay on the page so you can start another shift? Find it before you click.

![](checkpoint:watch)

## Side quests

Draw the four statuses as circles. Label each arrow with the action or reply that moves you along it. Where does adding the first quest take you? Where does an empty search result take you?

Draw another version that leaves the previous rows visible during a refresh. Decide which controls you would disable while waiting. Try to keep Beryl’s draft through a failed refresh. Would you move the form outside the changing branch or move the draft to a different owner? Test your choice.

## Before next session

Bring your drawing to [The Quest Slate](/learn/4-12-the-quest-slate/). The board will load one account’s todos from an API. A token will travel with the request. A save can fail after the user presses **Add**. Mark the point where it’s safe to clear the draft, then circle everything that should leave when the account signs out.
