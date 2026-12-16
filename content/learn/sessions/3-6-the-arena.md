---
title: The Arena
subtitle: Build and Deploy Your Browser Game
hook: "Project day. Everything from Unit 3 becomes one playable, deployed game with a URL you can hand to anyone."
read: 55
artifact: "A browser game of your choice (Memory, Whack-a-Mole, Quiz, RPG Battle, or your own) in index.html + style.css + app.mamba (bundled as app.bundle.js), with a win, a loss, a restart, one blueprint, two event types, a README, and a live GitHub Pages URL"
docs:
  - /docs/basics/project-templates/
  - /docs/basics/blueprints/
  - /docs/basics/command-line/
say:
  - "state is the single source of truth; the DOM is a display"
  - "guard, update state, render: every handler, in that order"
  - "do not store what you can compute"
  - "whoever starts a timer owns its id and must clear it"
  - "an ugly working game beats a perfect plan with no code"
---

## The hook

The Arena opens today. Pick a game you can explain in one sentence. What does a player do, how do they win and what can go wrong?

Bring the enemies from your Monster Manual or borrow the way the Quest Log kept the screen in sync with its data. This time a player should be able to play a whole round, lose, try again and win, all at the same URL.

> *Word has spread across the realm. The Grand Arena is hosting its first-ever Builder's Championship, a tournament where adventurers prove their worth not with swords, but with code. Every competitor must enter the arena with a fully functional browser game, built from scratch using nothing but the three sacred arts: HTML, CSS, and MambaScript. No enchanted frameworks. Bring the standard library and write your own game logic. Just raw skill and three hours in the forge.*

Before you start the clock, skim **The quest** and choose a game. A small game with a working restart is worth more than a giant map you can only walk around once.

Allow about three hours for planning, building, deploying and playtesting after you read the examples. If you're short on time, stop at a sprint checkpoint. The first demo gives you a small working game, the next two show how to manage time and turns, and the last lets you break a timer on purpose.

Every demo here runs live, as in 3.5: the HTML is a fenced-off corner of this page, **Run live** executes the script against it, and the console under the code keeps logging while you play. One new thing: games have timers, and a timer started by a stage keeps ticking until something stops it. On this page, pressing Run live again stops whatever the previous run left running and says so in the console. Your own page will not be so polite, which is the point of the last stage.

## The idea

**Use five parts for this game.** Game state holds the score, lives, board or turn. A handler responds to an event like a click. It checks whether the move is legal, updates state, and asks a win/lose checker whether the round has ended. Then `render()` reads state and makes the DOM match. A reset restores the starting state and calls `render()` too. This is an **event-driven architecture**.


Trace a click through Guess the Rune. A player chooses Water. Have they already tried Water? The guard can stop the move. Otherwise, save the guess and check the secret before checking the limit. A correct third guess still wins. Now `render()` can show the result.

**The rules of the arena.** These are the battle-tested practices that separate a game that works on Wednesday from one that still works when you add a feature on Friday.


*State is the single source of truth.* Never use the DOM to store game data. If you are reading a score out of an element's text to do maths on it, stop: the score lives in a variable, and the DOM merely displays it. When handling an event, ask "what **state** changes?" first; the DOM catches up when `render()` runs.

*Do not store what you can compute.* In tic-tac-toe you do not need a `moveCount` to detect a tie; the board array already knows. No winner and no `nothing` squares means tie. Redundant state drifts out of sync. Computed values never lie.

*Use constants for fixed values.* `if guesses.length >= MAX_GUESSES` reads like English and changes in one place. `if guesses.length >= 3` is a magic number waiting to become a bug.

*Group related state into objects.* Not `player1Name`, `player1Score`, `player2Name`, `player2Score`: a `players` object. Fewer variables, and features like "save game" become one `JSON.stringify`.

*Cache DOM elements you touch more than once.* Query once at the top, store in a variable, reuse. Your `render()` runs after every move; it should not be searching the tree each time.

*Every handler follows the same skeleton.* Guard clause first, then update state, then render last:

```mamba
handleMove = (evt) ->
  return if winner
  applyMove evt
  render()
```

Here `applyMove` is the function you write to update the game state for the player’s action.

*Split big renders.* When `render()` grows, break it into `renderBoard()`, `renderScore()`, `renderMessage()` and have `render()` call all three.

**Three utilities for game day.**

- **Clock.** `setInterval callback, ms` schedules repeated calls and returns an ID. Keep it and call `clearInterval id` when the round ends. A busy browser can delay a tick. For one delayed action, like turning two cards back over, use `setTimeout callback, ms`. Cancel it with `clearTimeout id` on restart so an old move can't affect a fresh board.
- **Random integer.** `Math.random()` gives a number from 0 up to but excluding 1. For a six-sided die, multiply by 6, round down to get 0 through 5, then add 1. For any two small integer bounds with `min <= max`, the number of choices is `max - min + 1`.
- **Shuffle.** Copy the deck. Start at its last position and swap that card with a uniformly chosen card from the first position through the current one. Move back one position and repeat. That's the Fisher–Yates shuffle. Including the current position means a card can stay put. A random comparator in `sort` can give inconsistent answers for the same two cards and bias the result.

**Deployment.** This project uses the root of the repository as the GitHub Pages source. Put `index.html`, `style.css` and the generated `app.bundle.js` there and use relative URLs. Pages will serve the files you push. Build the bundle before each push.

> **Say:** "State is the single source of truth; the DOM is a display. Guard, update state, render: every handler, in that order. Do not store what you can compute. Whoever starts a timer owns its id and must clear it. An ugly working game beats a perfect plan with no code."

**The battle plan.** Staring at an empty file is where most projects die. Veterans do not start by coding; they start by planning, and the plan has a fixed order.


1. Write a **user story** for each feature. *As a player, I want to see my remaining lives so I know how close I am to losing.*
2. Sketch a **wireframe** on paper. Draw the controls, the message area and anything that changes when you play.
3. Write the trickiest rule in plain language. What happens if the last correct move also uses up the last attempt?
4. List what you need to remember. Which values should survive a restart?
5. Give `app.mamba` five sections in order. Use constants, state, cached DOM elements, functions and event listeners. Define all the functions before you register listeners and call `init()`. Commit each working milestone.

## The demonstration

Four stages and one worker demo. The first stage is the architecture in miniature: a complete game with all five parts. The second is the same architecture written as a class, with a real timer. The third is a full reference game you can read top to bottom. The worker demo proves the utilities. The fourth stage is saved for *Where it breaks*.

The stage stylesheet gains a few classes today, for game pieces:

```css
/* additions to stage.css for boards */
.square     { width: 52px; height: 52px; justify-content: center; padding: 0; font: 600 22px/1 monospace; }
button.lit  { background: rgb(232 216 0 / .2); box-shadow: 0 0 0 1px #E8D800; color: #E8D800; }
button.win  { background: rgb(0 168 104 / .2); box-shadow: 0 0 0 1px #00A868; color: #3DD68C; }
.win        { color: #3DD68C; }   .lose { color: #F03038; }
.log        { max-height: 168px; overflow: auto; }
```

### 1. The skeleton, as a game

Guess the Rune: six buttons, one secret, three guesses. Small enough to read in one go, complete enough to have every one of the five parts. Find the constants, state and DOM references first. Then trace the call from `init()` to `render()`.

```html stage=skeleton
<h3>Guess the Rune</h3>
<p id="gr-message" class="muted">One of these six runes opens the door. Three guesses.</p>
<div id="gr-board" class="row">
  <button data-idx="0">Fire</button>
  <button data-idx="1">Water</button>
  <button data-idx="2">Earth</button>
  <button data-idx="3">Air</button>
  <button data-idx="4">Light</button>
  <button data-idx="5">Void</button>
</div>
<div class="row">
  <span id="gr-guesses" class="counter">0 / 3 guesses</span>
  <button id="gr-reset">Reset</button>
</div>
```

```mamba live=skeleton
RUNES = ["Fire", "Water", "Earth", "Air", "Light", "Void"]
MAX_GUESSES = 3
secret = missing
guesses = missing
outcome = missing
boardEl = document.getElementById "gr-board"
buttons = Array.from boardEl.querySelectorAll "button[data-idx]"
messageEl = document.getElementById "gr-message"
guessesEl = document.getElementById "gr-guesses"
resetBtn = document.getElementById "gr-reset"
init = ->
  secret = Math.floor Math.random() * RUNES.length
  guesses = []
  outcome = nothing
  present "init → the secret is RUNES[#{secret}] = #{RUNES[secret]}. State knows; the screen shows only what render() decides."
  render()
render = ->
  renderBoard()
  renderMessage()
  renderCounter()
renderBoard = ->
  forEvery btn, idx in buttons
    btn.classList.toggle "completed", idx in guesses and idx isnt secret
    btn.classList.toggle "win", outcome isnt nothing and idx is secret
    btn.disabled = outcome isnt nothing
renderMessage = ->
  if outcome is "win"
    messageEl.textContent = "#{RUNES[secret]}! The door opens. Reset to play again."
  otherwise
    if outcome is "lose"
      messageEl.textContent = "Out of guesses. It was #{RUNES[secret]}. Reset to try again."
    otherwise
      messageEl.textContent = if guesses.length then "Not that one. Guess again." otherwise "One of these six runes opens the door. Three guesses."
  messageEl.classList.toggle "win", outcome is "win"
  messageEl.classList.toggle "lose", outcome is "lose"
renderCounter = ->
  guessesEl.textContent = "#{guesses.length} / #{MAX_GUESSES} guesses"
handleGuess = (evt) ->
  btn = evt.target.closest "button[data-idx]"
  return unless btn
  return if outcome isnt nothing
  idx = Number btn.dataset.idx
  return if idx in guesses
  guesses.push idx
  if idx is secret
    outcome = "win"
  otherwise
    if guesses.length >= MAX_GUESSES
      outcome = "lose"
  present "guess #{RUNES[idx]} → state:", {guesses: (_.map guesses, (i) -> RUNES[i]), outcome: outcome}
  render()
# Arrow assignments execute in order: wire callbacks after defining them.
boardEl.addEventListener "click", handleGuess
resetBtn.addEventListener "click", init
init()
present "ok: skeleton"
```

The render helpers exist for their side effects; their callers do not consume a result. They finish naturally after the final update. The handler’s early returns are different: those guards stop invalid moves before state changes. Use `=>` only for the timer and event callbacks that must retain the game instance’s `@`.

Find the secret in the console. Choose one wrong rune twice. The counter should stay at 1. Pick another wrong rune, then the secret. You should win on guess 3. Reset and try three **different** wrong runes for a loss. The first line gives the secret away on purpose: the state knows the answer from the first millisecond, and the screen shows only what `render()` chooses to show. That gap, between what the game knows and what it displays, is the whole architecture. Notice that `handleGuess` never touches a class or a text node. It checks three guards, changes two variables, and calls `render()`. Notice that `init` is the reset: there is no separate reset function because resetting *is* initialising. And notice how little `renderBoard` has to think: it does not know which button was just clicked; it simply makes every button match the state, every time. That is slower than updating one button, and for nine or sixteen or a hundred elements it does not matter at all, while the simplicity matters enormously.

### 2. The class shape, with a timer

Dungeon Whacker uses a `blueprint` to keep a ten-tick round, nine holes and the clock together. The mole moves on every tick and after each hit. This demo tracks a personal best. For Option B you'll also need faster moves, a longer round and a target score for a win.

```html stage=arena-timer
<h3>Dungeon Whacker</h3>
<div class="row">
  <button id="wm-start">Start</button>
  <span id="wm-timer" class="counter">10 s</span>
  <span id="wm-score" class="counter">score 0</span>
  <span id="wm-best" class="muted">best 0</span>
</div>
<div id="wm-holes" class="row">
  <button class="square" data-hole="0">·</button>
  <button class="square" data-hole="1">·</button>
  <button class="square" data-hole="2">·</button>
  <button class="square" data-hole="3">·</button>
  <button class="square" data-hole="4">·</button>
  <button class="square" data-hole="5">·</button>
  <button class="square" data-hole="6">·</button>
  <button class="square" data-hole="7">·</button>
  <button class="square" data-hole="8">·</button>
</div>
<p id="wm-message" class="muted">Press Start. The mole lights one hole every second; hit it.</p>
```

```mamba live=arena-timer
HOLES = 9
ROUND_SECONDS = 10
randomInt = (min :: Int, max :: Int) :: Int ->
  span = max - min + 1
  Math.floor(Math.random() * span) + min
blueprint Game
  constructor: ->
    @score = 0
    @best = 0
    @timeLeft = ROUND_SECONDS
    @activeHole = nothing
    @isPlaying = no
    @intervalId = nothing
    @startBtn = document.getElementById "wm-start"
    @timerEl = document.getElementById "wm-timer"
    @scoreEl = document.getElementById "wm-score"
    @bestEl = document.getElementById "wm-best"
    @holesEl = document.getElementById "wm-holes"
    @holeEls = Array.from @holesEl.querySelectorAll "button[data-hole]"
    @messageEl = document.getElementById "wm-message"
    @startBtn.addEventListener "click", => @start()
    @holesEl.addEventListener "click", (evt) => @handleWhack evt
    @render()
  start: ->
    if @isPlaying
      complain "start() ignored: a round is already running"
      return
    clearInterval @intervalId
    @score = 0
    @timeLeft = ROUND_SECONDS
    @isPlaying = yes
    @moveMole()
    @intervalId = setInterval => @tick(), 1000
    present "round started, interval id #{@intervalId}"
    @render()
  tick: ->
    @timeLeft -= 1
    if @timeLeft <= 0
      @endGame()
      return
    @moveMole()
    @render()
  moveMole: ->
    next = missing
    loop
      next = randomInt 0, HOLES - 1
      bail unless next is @activeHole
    @activeHole = next
  handleWhack: (evt) ->
    hole = evt.target.closest "button[data-hole]"
    return unless hole and @isPlaying
    idx = Number hole.dataset.hole
    if idx is @activeHole
      @score += 1
      @moveMole()
      present "hit! score #{@score}"
    otherwise
      present "miss: hole #{idx}, the mole is in #{@activeHole}"
    @render()
  endGame: ->
    clearInterval @intervalId
    @intervalId = nothing
    @isPlaying = no
    @activeHole = nothing
    @best = Math.max @best, @score
    present "time's up: #{@score} whacked, best #{@best}"
    @render()
  render: ->
    @timerEl.textContent = "#{@timeLeft} s"
    @scoreEl.textContent = "score #{@score}"
    @bestEl.textContent = "best #{@best}"
    forEvery el, idx in @holeEls
      up = @isPlaying and idx is @activeHole
      el.textContent = if up then "M" otherwise "·"
      el.classList.toggle "lit", up
    @startBtn.textContent = if @isPlaying then "Running…" otherwise if @timeLeft is 0 then "Play again" otherwise "Start"
    if @isPlaying
      @messageEl.textContent = "Hit the lit hole."
    otherwise
      if @timeLeft is 0
        @messageEl.textContent = "Time's up. #{@score} whacked. Best #{@best}."
      otherwise
        @messageEl.textContent = "Press Start. The mole lights one hole every second; hit it."
game = make Game()
present "ok: arena-timer"
```

Start a round and watch the console count hits and misses while the clock runs down. Then press **Running…** mid-round and read the warning: the guard refused. Three things in this class are worth stealing exactly as written. The interval's id is **state** (`@intervalId`), so `endGame()` can find and clear it; a timer whose id you threw away cannot be stopped. `start()` calls `clearInterval` *before* `setInterval`, so even if a bug somewhere left a timer running, starting a round cannot create a second one. And the listeners use bound arrows, `=> @start()`, because a method handed straight to `addEventListener` loses its `@`, which was Rule 2 of `@` in session 3.4; here is where it bites in practice.

### 3. The reference game: Tic-Tac-Toe

This two-player game remembers the running score across rounds. Look for how it detects a tie without counting moves. Use the turn logic as a reference. Your submission also needs a meaningful blueprint, two types of events, a phone layout and a deployment.

```html stage=tictactoe
<h3>Tic-Tac-Toe</h3>
<p id="ttt-message" class="counter">X's turn</p>
<div id="ttt-board">
  <div class="row">
    <button class="square muted" data-idx="0">·</button>
    <button class="square muted" data-idx="1">·</button>
    <button class="square muted" data-idx="2">·</button>
  </div>
  <div class="row">
    <button class="square muted" data-idx="3">·</button>
    <button class="square muted" data-idx="4">·</button>
    <button class="square muted" data-idx="5">·</button>
  </div>
  <div class="row">
    <button class="square muted" data-idx="6">·</button>
    <button class="square muted" data-idx="7">·</button>
    <button class="square muted" data-idx="8">·</button>
  </div>
</div>
<div class="row">
  <button id="ttt-replay">Play again</button>
  <span id="ttt-record" class="muted">X 0 · O 0 · ties 0</span>
</div>
```

```mamba live=tictactoe
MARKS =
  1: "X"
  "-1": "O"
WIN_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
board = missing
turn = missing
winner = missing
record = missing
boardEl = document.getElementById "ttt-board"
squareEls = Array.from boardEl.querySelectorAll "button[data-idx]"
messageEl = document.getElementById "ttt-message"
recordEl = document.getElementById "ttt-record"
replayBtn = document.getElementById "ttt-replay"
record =
  1: 0
  "-1": 0
  T: 0
init = ->
  board = Array(9).fill nothing
  turn = 1
  winner = nothing
  render()
render = ->
  renderBoard()
  renderMessage()
  renderRecord()
renderBoard = ->
  line = winningLine()
  forEvery square, idx in board
    el = squareEls[idx]
    el.textContent = if square is nothing then "·" otherwise MARKS[square]
    el.classList.toggle "muted", square is nothing
    el.classList.toggle "win", line isnt nothing and idx in line
renderMessage = ->
  if winner is "T"
    messageEl.textContent = "Tie game. Play again?"
  otherwise
    if winner
      messageEl.textContent = "#{MARKS[winner]} wins!"
    otherwise
      messageEl.textContent = "#{MARKS[turn]}'s turn"
renderRecord = ->
  recordEl.textContent = "X #{record[1]} · O #{record[-1]} · ties #{record.T}"
handleMove = (evt) ->
  el = evt.target.closest "button[data-idx]"
  return unless el
  idx = Number el.dataset.idx
  return if winner isnt nothing or board[idx] isnt nothing
  board[idx] = turn
  winner = getWinner()
  if winner isnt nothing
    record[winner] += 1
  otherwise
    turn *= -1
  present "#{MARKS[board[idx]]} takes #{idx} →", (_.map board, (s) -> if s is nothing then "." otherwise MARKS[s]).join(""), "winner:", winner
  render()
isWinningLine = (line) ->
  addMark = (sum :: Number, index :: Int) :: Number -> sum + (board[index] orElse 0)
  total :: Number = _.reduce line, addMark, 0
  Math.abs(total) is 3

winningLine = ->
  found = _.find WIN_LINES, isWinningLine
  found orElse nothing
getWinner = ->
  if winningLine()
    return turn
  if nothing in board then nothing otherwise "T"
# Arrow assignments execute in order: wire callbacks after defining them.
boardEl.addEventListener "click", handleMove
replayBtn.addEventListener "click", init
init()
present "ok: tictactoe"
```

![](checkpoint:tictactoe)

Number the squares 0 through 8 from the top left, row by row. Play `0, 3, 1, 4, 2` for an X win. Press **Play again**, then try `0, 1, 2, 4, 3, 5, 7, 6, 8` for a tie. Expect `X 1 · O 0 · ties 1` after these two rounds on a fresh board. Now read `getWinner`. There is no counter of moves anywhere in the file; "no winner and no `nothing` squares" is the tie, read straight from the board. Now look at `record`. It *is* stored, and that is correct: the record across games cannot be computed from the current board, so it has to be remembered. The rule is not "store nothing"; the rule is "store only what you cannot compute". Then look at how X and O are encoded: `1` and `-1`, so a winning line sums to `3` or `-3`. That trick turns eight `if` statements into one `reduce`, and it is the kind of representation choice that makes the rest of a game easy or hard; spend five minutes on it before you write the handlers for your own.

### 4. Check the utilities

Predict the highest die roll in each loop. Then run the code. A sample can expose a bug, but even 10,000 rolls can't prove a die is fair. For a shuffle we can check something exact. Sorting the result should give us the same cards, including every duplicate.

```mamba run=utils
randomInt = (min :: Int, max :: Int) :: Int ->
  span = max - min + 1
  Math.floor(Math.random() * span) + min
shuffle = (array) ->
  arr = [array...]
  i = arr.length - 1
  while i > 0
    j = Math.floor Math.random() * (i + 1)
    [arr[i], arr[j]] = [arr[j], arr[i]]
    i -= 1
  arr
seen = make Set()
n = 0
while n < 10000
  r = randomInt 1, 6
  if r < 1 or r > 6 or not Number.isInteger r
    panic "randomInt left the range: #{r}"
  seen.add r
  n += 1
present "10,000 dice rolls, values seen:", [seen...].sort().join " "
noSix = make Set()
n = 0
while n < 10000
  noSix.add Math.floor(Math.random() * (6 - 1)) + 1
  n += 1
present "without the +1, values seen:   ", [noSix...].sort().join(" "), "← 6 never comes up"
deck = ["A", "A", "B", "B", "C", "C", "D", "D"]
dealt = shuffle deck
present "deck: ", deck.join " "
present "dealt:", dealt.join " "
if deck.join("") isnt "AABBCCDD"
  panic "shuffle mutated the original"
sortCards = (cards :: String[]) :: String[] -> _.sortBy cards, _.identity
panic "shuffle changed membership" unless _.isEqual sortCards(dealt), sortCards deck
moved = 0
n = 0
while n < 1000
  if shuffle(deck).join("") isnt deck.join ""
    moved += 1
  n += 1
present "shuffled 1,000 times: #{moved} orders differed from the original"
panic "empty shuffle changed" unless shuffle([]).length is 0
present "ok: utils"
```

The second line of output is the one to remember: drop the `+ 1` and a six-sided die never rolls six, and nothing crashes to tell you. The shuffle copies first (`[array...]`) so the original deck is untouched, which matters when you want to shuffle the same question list again for the next playthrough. The first deal is checked with `_.sortBy`, which returns a sorted copy, and `_.isEqual`, which compares the contents. A valid shuffle can leave the order unchanged.

## Where it breaks

**The interval that never died, and the DOM as a database.**

Two bugs account for most of project day's lost hours, and neither is a logic error in the game rules. The first is a timer nobody cleared. The second is a number read out of the page.


```html stage=broken
<h3>Two ways the arena breaks</h3>
<div class="row">
  <button id="lk-leaky">Start (leaky)</button>
  <button id="lk-guarded">Start (guarded)</button>
  <button id="lk-stop">Stop everything</button>
  <span id="lk-timer" class="counter">5 s</span>
</div>
<div id="lk-log" class="log">Press Start (leaky) twice, then watch.</div>
<div class="row">
  <span id="lk-score">Score: 0</span>
  <button id="lk-dom">+1 by reading the label</button>
  <button id="lk-state">+1 from state</button>
</div>
```

```mamba live=broken
state =
  timeLeft: 5
  score: 0
  intervalId: nothing
  isPlaying: no
running = []
gameOvers = 0
timerEl = document.getElementById "lk-timer"
logEl = document.getElementById "lk-log"
scoreEl = document.getElementById "lk-score"
log = (text, cls) ->
  line = document.createElement "div"
  line.textContent = text
  if cls
    line.classList.add cls
  logEl.appendChild line
  logEl.scrollTop = logEl.scrollHeight
renderTimer = ->
  timerEl.textContent = "#{state.timeLeft} s"
document.getElementById("lk-leaky").addEventListener "click", ->
  state.timeLeft = 5
  id = setInterval -> leakyTick(id), 1000
  running.push id
  log "leaky start → interval ##{id} is ticking (#{running.length} running now)", "muted"
leakyTick = (id) ->
  state.timeLeft -= 1
  renderTimer()
  if state.timeLeft > 0
    log "tick from ##{id} → #{state.timeLeft} s"
    return
  endGameLeaky id
endGameLeaky = (id) ->
  log "Game Over! (from ##{id}) … and nothing cleared it", "lose"
  gameOvers += 1
  if gameOvers >= 4
    stopAll()
    log "stopped by this demo after 4 Game Overs. Your own page would keep going until the tab closed.", "muted"
document.getElementById("lk-guarded").addEventListener "click", ->
  if state.isPlaying
    log "guarded start ignored: already playing", "muted"
    return
  stopAll()
  state.isPlaying = yes
  state.timeLeft = 5
  renderTimer()
  state.intervalId = setInterval(
    ->
      state.timeLeft -= 1
      renderTimer()
      if state.timeLeft > 0
        log "guarded tick → #{state.timeLeft} s"
        return
      clearInterval state.intervalId
      state.isPlaying = no
      log "Game Over! (once, then silence)", "win"
    1000
  )
  running.push state.intervalId
  log "guarded start → interval ##{state.intervalId}", "muted"
stopAll = ->
  stopTimer = (id) -> clearInterval id
  stopTimer id forEvery id in running
  running.length = 0
  gameOvers = 0
  state.isPlaying = no
document.getElementById("lk-stop").addEventListener "click", ->
  stopAll()
  log "every interval cleared", "muted"
document.getElementById("lk-dom").addEventListener "click", ->
  text = scoreEl.textContent
  n = parseInt text
  scoreEl.textContent = "Score: #{n + 1}"
  complain "parseInt(\"#{text}\") → #{n}. The label is a sentence with a number in it, not a number."
document.getElementById("lk-state").addEventListener "click", ->
  state.score += 1
  scoreEl.textContent = "Score: #{state.score}"
  present "state.score = #{state.score}"
renderTimer()
present "ok: broken"
```

Press **Start (leaky)** twice, quickly. The timer now loses two seconds per second, because two intervals are ticking, and the log shows ticks from two different interval IDs. When it reaches zero, "Game Over!" prints, and then prints again, and again, because `endGameLeaky` never calls `clearInterval`. Your own game would keep shouting Game Over once a second until the tab closed; this stage gives up after four and tells you so. Now press **Stop everything**, then **Start (guarded)** twice. The second press is refused by the guard. The round runs once, ends once, and goes quiet, because the fix is three lines: a guard on `isPlaying`, `clearInterval` *before* `setInterval`, and `clearInterval` again when the game ends. The id returned by `setInterval` is the only handle you will ever have on that timer. Keep it in state. Whoever starts a timer owns its id and must clear it.

Then press **+1 by reading the label**. The label said `Score: 0`; `parseInt("Score: 0")` is `NaN`, because `parseInt` reads from the start of the string and the start is a word; `NaN + 1` is `NaN`; and the display now reads `Score: NaN`, which is what your players will screenshot. Press **+1 from state** and it is instantly correct again, because the number was never in the label; it was in `state.score`, and the label is a view of it. Every variation of this bug (reading the timer back out of the clock element, counting the cards on screen to decide whether the game is won, checking a class name to know whose turn it is) has the same cure: the state is the truth; the DOM is a display.

> **Note:** On this page, pressing **Run live** again stops any timer the previous run left ticking and tells you in a dim line. That is the lesson page protecting itself, not JavaScript. In your own `index.html`, a leaked interval survives everything except a reload, and "my timer runs twice as fast after I restart" is exactly what it looks like.


### Compile the source the browser will load

Choose a game under **The quest** first. These commands use `memory-game` as an example. Use your own game name consistently. From the directory where you keep projects, set up a fresh game once.

```bash
mkdir memory-game && cd memory-game
git init -b main
git config --get user.name
git config --get user.email
npm init -y
printf 'node_modules/\napp.js\n' >> .gitignore
npm install mambascript@2
npm install --save-dev esbuild
```

Check the two Git answers before you commit. A name and email you set only in another repository won’t carry over. If either answer is blank or private, set the public name and GitHub no-reply address you want for this repository with `git config --local user.name` and `git config --local user.email`, each followed by its quoted value. Keep the output out of screenshots.

Create `index.html`, `style.css` and `app.mamba` in this folder. Start `app.mamba` with a line you can recognise in the browser console.

```mamba
present "Arena ready"
```

Run both steps together after every source edit. The compiler writes `app.js`. The bundler includes dependencies such as the standard library for `_`. Using the bundle for every game keeps the script tag the same as your game grows.

```bash
npx mamba --strict -c app.mamba && npx esbuild app.js --bundle --platform=browser --outfile=app.bundle.js
```

Add these lines inside the `<head>` of your HTML document. The viewport line lets you test the layout at a phone's actual width.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="./style.css">
<script src="./app.bundle.js" defer></script>
```

Open the page in your local preview and check for `Arena ready` in the console. If the line is missing, check that the build succeeded and look for `app.bundle.js` in the Network panel. Keep editing `app.mamba`. A rebuild replaces any edits made directly in the generated files. This branch-based deployment needs the bundle committed alongside the source. The intermediate `app.js` stays local.

## Your turn

**Sprint 1 · HTML and CSS (25 minutes).** Build the screen from your wireframe. Hard-code a few pieces, such as two face-up cards or a mole in a hole, so you can style the states before the game runs. Include a message area and a restart button. Choose two event types now. For example, let a player click a card and use a `change` event on a difficulty menu to start a new round. Two buttons listening for `click` count as just one type. Check that the board fits a narrow screen and the console still says `Arena ready`. Commit the layout.

**Sprint 2: core game logic (40 minutes).** Open `app.mamba` and write the five comment headers. Fill them in the proven order: declare state; write `init()` ending in `render()`; stub `render()` as a `present` of the state; write the handlers one user story at a time, each one guard → update → `render()`; then register the listeners and call `init()` below all function assignments. By the end of the sprint the game should respond to input and the score should change. Checkpoint: you can play, badly, and the console shows the state changing with every click. Commit.

**Sprint 3: win, lose and polish (30 minutes).** Add the win condition and the lose condition (timer, lives or wrong answers), and make sure both are *communicated* to the player: a message, a colour, a disabled board. Add restart without reloading the page: that is `init()` on a button, plus `clearInterval` on whatever was running. Then polish whatever time allows: feedback on every action, a transition on the cards, a difficulty select. Checkpoint: the game can be played to a win, to a loss, and restarted, and it feels like a game rather than an exercise. Commit.

Then **deploy (20 minutes)**. On GitHub, create an empty public repository called `memory-game` (no README, no `.gitignore`; the files already exist on your machine). Then, in the game folder:

```bash
git status --short
# Review files and commit any final changes before pushing.
git branch -M main
git remote add origin git@github.com:YOUR_USERNAME/memory-game.git
git push -u origin main
# then on GitHub: Settings → Pages → Source: Deploy from a branch → main → / (root) → Save
# Open the deployment URL shown in Settings → Pages.
```

The remote is the SSH form, `git@github.com:…`, because 1.4 set you up with a key; an HTTPS remote uses separate credentials that a credential manager can store. The GitHub step and the remote can also be one line, as in 1.4: `gh repo create memory-game --public --source=. --remote=origin --push`. Open the URL in an incognito window. If you see a 404, check the deployment status, the URL, the branch and the spelling and location of `index.html`. Then spend the rest of the time **playtesting**: send the URL to a friend or someone in your house and ask four questions. Does it work? Is it fun? Is anything confusing? Any bugs? Write down what they say before you argue with it.

> **Tip:** Test after every handler, not after every hundred lines. Save, compile, bundle, refresh, click and read the console. The bug you introduced thirty seconds ago is easy to find; the one from forty minutes ago has friends.

## The quest

> *The crowd gathers. The guild masters watch from the royal box. The announcer reads your name. This is your moment. Build something the crowd will remember. Build something that works. Build something you are proud of. Then deploy it to the Crystal Network so the entire realm can play it. Win or lose, every competitor who ships a working game earns the title of Builder. But those who go above and beyond? They earn Legendary status.*

**The Arena Championship: Build Your Browser Game.** This is the Unit 3 project. Pick one arena and build it with MambaScript, its standard library and browser APIs. Write the game logic yourself.


- **Option A, Memory Card Game (The Matching Spell).** A grid of 12 to 20 face-down cards (6 to 10 pairs). Click two to flip them; after a short delay they stay up if they match and flip back if they do not. Track attempts and time. Win when every pair is matched. Set a time or attempt limit so a player can also lose. Suggested class: `Card` with `value`, `isFlipped`, `isMatched`, `element`. You will want `shuffle` and a `setTimeout` for the flip-back. Lock the board while a pair is visible. Test a third click during the delay, then restart during the delay. The new board should stay untouched.
- **Option B, Whack-a-Mole (Dungeon Whacker).** 9 to 12 holes; moles appear at random for one to two seconds and come faster as time goes on; a 30 to 60 second limit; score and high score. Choose a target score that determines whether the player wins when time runs out. Suggested class: `Mole` with `holeIndex`, `isVisible`, `speed`, `element`. You will want `setInterval`, `clearInterval` and `randomInt`, and you have the shape in stage 2.
- **Option C, Quiz Game (The Sage's Trial).** At least ten questions with four choices each, shuffled every playthrough; a correct answer gives +10 and green feedback; a wrong answer costs one of three lives and shows red. Win by finishing the questions, lose by running out of lives, then show the final score and a play-again. Suggested class: `Quiz` with `questions`, `currentIndex`, `score`, `lives`.
- **Option D, Simple RPG Battle (Arena Combat Simulator).** Create a character (name, class); fight three to five enemies in turns; each turn choose normal attack, special, defend or potion; enemies pick attacks at random; damage is attack minus defence (never below zero); potions are limited; a battle log shows every action. Win by defeating every enemy; lose when HP hits zero. Suggested classes: `Character` as the base, `Player` and `Enemy` extending it, and `Battle`. Your Monster Manual from 3.4 is most of this.
- **Option E, your own idea**, if something fires you up more than these; it only has to meet the technical requirements below at the same size.

**Must have** (required to pass): HTML, CSS and MambaScript compiled to JavaScript; at least one blueprint used meaningfully; DOM manipulation that creates, modifies or removes elements; at least two different event types (click, submit, keydown…); game state tracked in MambaScript (score, turns, lives, timer or equivalent); a win condition **and** a lose condition; restart without refreshing; a responsive layout playable on a phone; deployed on GitHub Pages; clean, readable code with comments on the key logic. **Should have**: styled beyond browser defaults; feedback for every action; smooth play with no layout jumps; a README with title, description, how to play and the live link; no major bugs. **Could have**: sound, CSS animations, difficulty levels, a `localStorage` high score, a leaderboard, touch controls, an instruction screen, a dark-mode toggle.

**How to score yourself.** Before you call it done, score the game against this list. 70 points for the boss clear: loads and runs (10), win and lose conditions (10), restart without refresh (5), DOM manipulation (10), event handling with delegation where it fits (10), a meaningful class (10), state management (10), deployment (5). 20 points of epic loot: visual design, user feedback, code quality, README, five each. 10 points of legendary status: advanced features and professional polish, five each. 90 and up is Legendary (S-Rank); 80 to 89 Epic (A); 70 to 79 Boss Clear (B); 60 to 69 Approaching (C); below that, retry. Read the list before you start, not after: half of it is architecture you get for free by following the skeleton.

**Your evidence.** A public repo named for the game (`memory-game`, not `project1`); the GitHub Pages URL, verified in an incognito window; and a `README.md` with the game title, a one- or two-sentence description, a screenshot or GIF, the live link, the technologies used and how to play. Both URLs go in the README, which is the one place anyone, including you in six months, will look. Finish it before you start 4.1.

## Side quests

The linked MambaScript reference pages go deeper than one session can. Read them in this order; each is a short reference sheet with code that runs in the page.

## Before next session

Keep your `shuffle` function if you need it for cards or questions. Try explaining why the final card needs a chance to stay where it is. Then see if you can explain why changing the labels on the buttons should never change the score.

Before the next language session, in this order.

First, **fix what playtesting found.** Every note someone gave you is a bug report from a real user; that is the most valuable thing you will get this week.

Second, **add one feature you did not get to**: a difficulty selector, a high-score display with `localStorage`, a sound, an animation on the win. One, finished, beats three half-done.

Third, **make it playable on a phone.** Open the live URL on your own phone. Buttons under 44 pixels, text that needs zooming, a board that scrolls sideways: fix those. The rubric says responsive, and the person you send the link to will open it on a phone.

Fourth, **write the README**: title, description, how to play, technologies used, the live link, a screenshot or GIF. It is five points on the rubric and the first thing anyone, including a future employer, sees in the repo.

Fifth, **push, verify in an incognito window, and check that both URLs are in the README**.

Then rest. The game is the first project milestone, and Session 3.7 begins a deeper language workshop: words, expression values, ranges, types, asynchronous work, scope and modules. Keep the playable game as your experiment bench during those sessions. Unit 4 follows Session 3.19 and brings MambaScript to Node.js and Express. Your game is static output; stop any local preview process when you finish, and keep the source plus generated browser file in the repository.

> **Say:** "State is the single source of truth; the DOM is a display. Guard, update state, render: every handler, in that order. Do not store what you can compute. Whoever starts a timer owns its id and must clear it. An ugly working game beats a perfect plan with no code."

You came into Unit 3 not knowing what a variable was. You have reached its first project milestone with a game on the internet. Builder.
