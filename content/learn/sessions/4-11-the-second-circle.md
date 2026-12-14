---
title: The Second Circle
subtitle: Kofu lifecycle, forms and shared state
hook: "One quest changes in two places. Give the list and the tally a common owner, then make the timer stop when its owner leaves."
read: 55
artifact: "A quest list with the state lifted, a controlled form, and a fixture request"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /ecosystem/kofujs/
  - /docs/basics/waitforit/
say:
  - "Lift state to the closest parent that needs it. Pass data down and callbacks down."
  - "Start the request on mount. Calculate the total from the records you already have."
  - "Every resource needs an owner. Find the code that stops the watch and cancels the request."
---

## The hook

The primer put the quest array in `App`, where the composer and the rows could share it. Now the screen grows: a tally in the header, a list in the middle, a form off to the side. The array stays in their closest shared parent. Today you give those regions their own components and trace how one change reaches all of them. If a child keeps a private copy, the others have to guess. Children receive the items and the callbacks. They do not keep a second copy.

Today the browser does two things that continue after the view is on screen. It asks for a file, and it starts a clock. Both operations can outlive the component that started them. Your job includes deciding when they stop. A useful question to ask at every line is who would notice if this operation happened twice. Two calculations of the open count give the same number. Two timers advance the watch twice as fast.

By the end of the session the screen has one array, two children painting it, a controlled form that adds to it, a filtered list derived from the array, and a fixture request that starts on mount. A ticking watch exists so you can see the cleanup run when the watch leaves the screen. If you can point at the parent and say "the list lives here," and point at a lifecycle method and say what it starts or stops, you have the session.

> *A note kept in one room cannot be read from the next. Put the book in the hall those rooms share.*

## The idea

Draw the tree with the header and the list as siblings. Mark the place where a click originates. Now follow the path back to the first box that can supply both siblings with a new value. That box owns the array. The list knows which quest was pressed, so its job is to identify the record. The parent knows the other records, so its job is to create the next array. The header can then count the unfinished quests without subscribing to clicks.

Try a tiny example on paper. Start with Scout the ridge open and Copy the map complete. Write one in the header. Click the ridge. If your plan says to subtract one in the click handler, try it again with the map. That click should add one. You have started implementing the rules for completion twice. Instead, toggle the matching record and let the header count all the unfinished records each time.

Now type “map” in the filter. The list goes down to one row. The number in the header still answers the original question about the entire board. A product could reasonably want the number of matching records instead. That is a different question you can answer with the same data. Point to the expression that selects the rows passed to the tally. Changing that expression is enough to change the meaning of the number.

### Three places to do work

First, some work is part of describing the view. You have an array and a search string. You can calculate the visible rows immediately. Running that calculation twice should leave the outside world exactly as you found it. There is no reason to wait for the browser to paint before you start.

Second, some work belongs to an event. A user asks to add a quest by submitting a form. The event identifies the moment when you should trim the draft and hand the title to the parent. If you put the addition in the presentation method, any reason to repaint becomes a reason to add another quest. Try imagining what the ticking clock would do to your database.

Third, some work belongs to the lifetime of a particular part of the screen. Kofu calls `komponentDidMount` after the component joins the page. It calls `komponentWillUnmount` when that instance leaves. Pair those names in your notes. For every resource you start on the way in, decide how to release it on the way out.

Mounting and updating are different events. A watch receiving another presentation stays the same watch as long as the renderer can still match it with the previous child. Starting the interval on mount gives the watch one timer. Clearing the interval on unmount gives that timer a definite end. Hiding the element with a CSS rule would leave the instance alive and the timer running. Removing it from the tree exercises the cleanup you actually wrote.

The same habit applies to a request, with one complication. The component can still be visible when the person presses Reload a second time. In that case the old request has lost the right to update the board even though the board itself still exists. You need a lifetime for the individual request inside the lifetime of the component.

Give each request an AbortController. Keep the current controller on the instance so the next invocation can cancel it. Keep a local reference to the controller created by this particular call too. After `waitForIt`, check the local signal. Reading the instance field at that point might tell you that the newer request is healthy. That says nothing about the older result you are about to display.

A canceled read and a failed read have different meanings to the user. You canceled the first read because something more recent took its place. Showing a red warning would blame the newest request for a deliberate cancellation. If the newest request itself fails, show the warning and a way to retry. You can prove the distinction by delaying a response and requesting a second copy before the first one gets back.


![](diagram:session-4-11/fig1-model)

### Where the array has to live

Picture three child components. `App` renders `Tally`, `QuestForm`, and `QuestList`. `Tally` shows how many quests are open. `QuestList` shows the rows. `QuestForm` submits a title. All three are concerned with the same records. `App` is the closest parent. The array is part of `App` state.

`Tally` receives `quests` and computes the open count itself, or receives `openCount` already computed by the parent. Either way the number is not a second piece of state. `QuestList` receives `quests` and `onToggle`. `QuestForm` receives `onAdd` and nothing else about the array. The form cannot get out of date about the list because it does not store the list. After `onAdd`, `App` updates, and `Tally` and `QuestList` receive the next array in the same render. That is the evidence named One source.

If a fourth component, buried in a settings panel that is not mounted, also needs the quests, you still do not invent a global store today. When that panel mounts, it can receive the array from `App` too, or `App` can pass it through the parent that contains the panel. A store becomes worth it when the prop drilling is the problem you actually have. You do not have it in a three-component screen. Prop drilling is a name for passing a prop through a component that does not use it. One extra hop is not a design emergency.

Imagine a child that copies the array when it starts so that it can sort locally. The parent adds a record. The copied array is still the one the child saw on its first day. A useful piece of local state here would be the selected sort order. Compute the sorted view from the latest prop and that choice. When the next record arrives it will participate in the calculation automatically.

### The form reads its own draft

The form has a shorter conversation. The parent gives it one function that accepts a title. The form knows the characters in the input, whether the trimmed value is empty and when to prevent the browser’s default navigation. The parent assigns an id and appends the record. Tomorrow the server will assign that id, so the form has no business guessing it today.

Draw a line at the call to `@props.onAdd title`. On this side the text is still a draft. On the other side a quest exists. Today that call finishes synchronously. Clearing the field immediately after it returns is honest. Tomorrow the call will cross a network and you will wait for a successful response before discarding any typing.

Try entering only spaces. The handler prevents navigation before it looks at the title. No callback runs, no row appears and the field still contains the spaces. Try entering a real title with spaces at both ends. Inspect the new row. Its title has been trimmed once, at the point where you decided to accept it.

Changing the filter should never destroy the form. Put half a title in the draft, type a few characters in the filter and come back. The same form instance still owns your unfinished title. Reloading the fixture in this example replaces the whole editing region with a loading message. That removes the form. If the product needs drafts to survive a reload, keep that form mounted or lift its draft to an owner that survives the transition.

### Load a fixture and start a clock

Put the fixture in `public/quests.json`. webpack serves files in `public` at the root of the dev server. `/quests.json` is that file. It is not an Express route. The port in the browser's address bar is the webpack port. This matters next session, when a second port appears and you have to say which fetch is aimed where.

```json
[
  { "id": "r1", "title": "Scout the ridge", "done": false },
  { "id": "r2", "title": "Copy the map", "done": true },
  { "id": "r3", "title": "Relieve Ivo", "done": false }
]
```

### Four answers to one question

Look at the page before the file arrives. There are zero rows in memory, but you cannot yet tell somebody that the guild has no work. The word loading records what you know. When a successful response contains an empty array, you have evidence for empty. When a successful response contains three records, you have evidence for ready. When the server refuses the request, you have evidence for error.

One status string makes those four answers mutually exclusive. Four independent switches would let you accidentally display a spinner, a failure sentence and a congratulatory empty message at the same time. Pick the branch from the status and keep the data needed by that branch alongside it. The controls for retrying the request live outside those branches so they are still available when a load stalls.

There is also a difference between an empty board and an empty search result. The first invites somebody to create a quest. The second invites them to change the search. Type a word you know is absent and compare the message with the one you get when the fixture contains only an empty array. The distinction is two lines of code and a large difference in what the reader does next.

### Put the clock in its own box

The watch owns a number that people read and a timer handle they never see. Put the number in state so a tick changes the screen. Put the handle on the instance so cleanup can find it. Storing a handle in state would ask for a new presentation every time you replaced something that cannot be seen.

The callback handed to the interval is a bound method. The browser will run it later, outside the call that started the timer. Binding the method keeps its receiver attached to the watch. Read the current count on each tick. Capturing the number zero on mount would make every tick ask for one.

An interval is a useful demonstration of ownership and a poor stopwatch. A background tab can run callbacks later than you expect. If you build a countdown for an actual deadline, save the deadline and compare it with the current time on each tick. For this exercise all you need to prove is that one callback runs at a time and that the callback stops when the watch leaves.

### Make a prediction before you run it

Write down the first heading, the first three button labels and the count after toggling Copy the map. Hide the watch and wait through two seconds of silence. Show it and predict its first number. The count of open quests should survive that operation because the board stayed mounted. The seconds start over because a fresh watch took the old one’s place.

Open the network panel and leave it open while you type a filter, add a quest and toggle another. Count requests for the fixture. The correct number after the initial load is zero additional requests. Now press Reload fixture once. Exactly one more read should appear. The local additions disappear because the file has never changed. This is a convenient place to explain what persistence would have to add to the design.

## The demonstration

Start from `~/projects/primer`. You already have webpack, a list, a controlled field, and id keys. Today you are rearranging memory, not scaffolding a toolchain. If the primer folder is a mess, scaffold again the same way you did last session and bring the lessons forward by hand. Do not import the primer file and wrap it. The lift has to happen in the code you can read top to bottom.

`public/quests.json` holds the three records from the idea section. `src/App.mamba` becomes the parent.

```mamba
# file: src/App.mamba
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, p, form, input, button, ul, li, komponent} from '@codecomeup/kofu/view'

blueprint Tally inheritsFrom Komponent
  present: ->
    active = (row) -> not row.done
    count = _.filter(@props.quests, active).length
    h1 "Open: #{count}"

blueprint QuestList inheritsFrom Komponent
  row: (quest) =>
    toggle = => @props.onToggle quest.id
    li {key: quest.id}, ->
      button {onclick: toggle, 'aria-pressed': String(quest.done)}, quest.title

  present: ->
    ul => @row quest forEvery quest in @props.quests

blueprint QuestForm inheritsFrom Komponent
  state: -> {draft: ''}
  edit: (event) => @setState draft: event.target.value
  add: (event) =>
    event.preventDefault()
    title = @state.draft.trim()
    if title
      @props.onAdd title
      @setState draft: ''
  present: ->
    form {onsubmit: @add}, =>
      input {'aria-label': 'Quest', value: @state.draft, oninput: @edit}
      button {type: 'submit'}, 'Add'

blueprint Watch inheritsFrom Komponent
  state: -> {ticks: 0}
  tick: =>
    present 'tick'
    @setState ticks: @state.ticks + 1
  komponentDidMount: ->
    present 'started'
    @timer = setInterval @tick, 1000
  komponentWillUnmount: ->
    clearInterval @timer
    present 'stopped'
  present: -> p "Seconds: #{@state.ticks}"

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
      response = waitForIt fetch '/quests.json', {signal: request.signal}
      unless response.ok
        panic make Error 'Could not load quests'
      quests = waitForIt response.json()
      unless Array.isArray quests
        panic make Error 'Expected a list'
      unless request.signal.aborted
        @setState {quests, status: if quests.length then 'ready' otherwise 'empty'}
    onFail error
      unless request.signal.aborted
        @setState status: 'error'

  toggle: (id) =>
    flip = (row) ->
      if row.id is id then Object.assign({}, row, {done: not row.done}) otherwise row
    @setState quests: _.map @state.quests, flip

  add: (title :: String) =>
    row = {title, done: no, id: crypto.randomUUID()}
    @setState {quests: @state.quests.concat([row]), status: 'ready'}

  search: (event) => @setState filter: event.target.value
  watch: => @setState watching: not @state.watching

  present: ->
    quests = @state.quests
    status = @state.status
    filter = @state.filter
    watching = @state.watching
    matches = (row) -> row.title.toLowerCase().includes filter.trim().toLowerCase()
    visible = _.filter quests, matches
    main =>
      button {onclick: @load}, 'Reload fixture'
      button {onclick: @watch}, if watching then 'Hide watch' otherwise 'Show watch'
      if watching
        komponent Watch
      if status is 'loading'
        p {role: 'status'}, 'Loading quests'
      otherwise if status is 'error'
        p {role: 'alert'}, 'Could not load quests. Reload the fixture.'
      otherwise
        komponent Tally, {quests}
        komponent QuestForm, {onAdd: @add}
        input {'aria-label': 'Filter', value: filter, oninput: @search}
        if status is 'empty'
          p 'No quests yet'
        otherwise if visible.length is 0
          p 'No matches'
        komponent QuestList, {quests: visible, onToggle: @toggle}

share App
```

Keep the mount file from the primer. Run the development server, then open the network panel and slow the connection. Press Reload fixture twice. The first read can be canceled. Only the newest request may change the board, whether it succeeds or fails. Replace the JSON file with an empty array and reload. Add a quest to move from empty to ready. Finally restore the original file, deliberately misspell its path and check that the error message gives you a route back.

The standalone checkpoint below models the data flow and lifetime rules. Run the browser exercise too. A model of a stopped timer cannot tell you whether the component actually called clearInterval.

```mamba run=checkpoint-4-11
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present "PASS:", message

renderPair = (quests) ->
  tally = _.filter(quests, (quest) ->
    not quest.done
  ).length
  titles = _.map quests, (quest) ->
    quest.title

  tally: tally
  titles: titles
shared = [{
  id: "r1"
  title: "Scout the ridge"
  done: no
}, {
  id: "r2"
  title: "Copy the map"
  done: yes
}]
painted = renderPair shared
check painted.tally is 1 and painted.titles.length is 2, "tally and list read one array"

copiesDiverge = ->
  list = shared.slice()
  headerCount = _.filter(shared, (quest) ->
    not quest.done
  ).length
  list = list.concat [{
    id: "r3"
    title: "Relieve Ivo"
    done: no
  }]
  listLength: list.length
  headerCount: headerCount
diverged = copiesDiverge()
check diverged.listLength is 3 and diverged.headerCount is 1, "a private copy in the header misses the add"

countChanges = (makeDep) ->
  runs = 0
  last = nothing
  i = 0
  while i < 3
    dep = makeDep()
    unless Object.is dep, last
      runs += 1
      last = dep
    i += 1
  runs
check countChanges( ->
  ridge: "north"
) is 3, "a fresh object changes identity on every comparison"
stableRidge = "north"
check countChanges( ->
  stableRidge
) is 1, "the same string only changes once"

mountWatch = ->
  log = []
  active = yes
  log.push "started"
  cleanup = ->
    active = no
    log.push "stopped"
  tick = ->
    if active
      log.push "tick"
  cleanup()
  tick()
  log
watchLog = mountWatch()
check watchLog.indexOf("stopped") isnt -1 and watchLog.indexOf("tick") is -1, "cleanup runs and the later tick is ignored"

openCount = (quests) ->
  _.filter(quests, (quest) ->
    not quest.done
  ).length
check openCount(shared) is 1, "the open count is computed during render"
present "ok: checkpoint-4-11"
```

## Where it breaks

![](diagram:session-4-11/fig2-diagnosis)

### A request on every paint

If the request count climbs without a click, find every call to load. Calling it from the presentation method creates a cycle. A response changes state, the state change requests another presentation, and that presentation starts another load. Move the initial call to mount. Leave the intentional second call on the reload button.

### Forgotten cleanup

Hide the watch and listen to the console. If the tick continues, the interval still holds a reference to the old instance. Check that you saved the handle returned by setInterval and passed that same handle to clearInterval. Check the spelling of the lifecycle method. A perfectly good method that nobody calls will never stop a timer.

### An unnecessary copy

If the heading and list disagree, write down the prop passed into each child. Verify that the header receives the whole array and the list receives the filtered one. Remove the filter and repeat the click. If the two still disagree, look for a copy made when one of the children initialized.


## Your turn

Reshape the primer into the shared board.

1. Add `public/quests.json` with at least three quests, each with a stable `id`, a `title`, and a `done` boolean. Load it when the board mounts. Start from a loading status, not from a pretend list.
2. Hold the loaded array in the parent. Render a tally and a list as two children. Both have to change when you toggle a row. The toggle handler lives in the parent.
3. Keep the composer's draft in the composer. Submit adds through a callback. The new row's id is assigned in the parent. The field clears only after that callback returns.
4. Add a controlled filter. Compute the visible list from the current quests and filter inside `present`. The tally uses the full list, so filtering does not change the open count.
5. Mount a watch with a one-second interval and a cleanup that logs when it clears. Hide the watch with a button. The tick log stops. Show it again. A single interval is running, not two.
6. Delay the first load and request another. Verify that canceling the older request never replaces a successful response with an error.

If the fixture 404s, look at the request URL in the browser's network panel. `/quests.json` must match a file in `public`, and the dev server must be the origin in the address bar. A request to port 3000 is next session's bug, arriving early.

### Full-stack build, chapters 7 and 8: separate services and state

Extract the fixture read into a client service that accepts a signal. Give it the greeting endpoint from the earlier lab, adjusting the response shape for the greeting. Keep the failure test from that lab. Restore the quest service and make the same check with an unsuccessful response. Show where the owner cancels each request.

If you implemented your own resource API, add a separate client service for it and test a failed save before clearing the user's draft. Record the service contract and state ownership in chapters 7 and 8 of `FULLSTACK-BUILD.md`. Distinguish features you added from the greeting and counter supplied by the starter.

## The quest

![](diagram:session-4-11/fig3-evidence)

Write `LIFT.md` next to `src`. Keep it short enough to reread before the next session.

- One source. Name the state variable, the file it lives in, and the two children that receive it. Describe the toggle you clicked and what both children did.
- Cleanup. Record `started`, at least one `tick` and `stopped` in order. Wait two seconds and confirm that no more ticks appear. Note what you clicked to make the stop happen.
- No extra state. Paste the expressions that filter the list and count open quests. State, in a sentence, that there is no setter for either result.
- Name one piece of logic you almost put in a lifecycle method and how you calculated it directly instead.

Commit the component file, the fixture, and `LIFT.md`. This board still has no account and no database. The fixture is a stand-in for the response you will fetch from your own API next session. The shape you want to keep is the one you can already see: load on mount, change in a handler, derive on the way to the return.

## Side quests

Draw the four possible statuses as circles and label the arrows with the events that move you between them. Draw a second version that keeps the previous results visible during a refresh. Decide which controls you would disable while that refresh runs.

## Before next session

Next session the source becomes an API that knows who is signed in. The request that loads todos will carry a token. The handler that adds a row will wait for confirmation before clearing the draft. Bring the diagram of owners and mark what should disappear when somebody signs out.
