---
title: Your First Wardell API
subtitle: Give the tutor a JSON endpoint
hook: "Bran saved Tuesday. Sera opened a second tab. How could she tell whether the server ever got the message?"
read: 35
artifact: "A local Wardell API with two routes and a repeatable HTTP test"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/comparisons/
  - /docs/basics/standard-library/
say:
  - "Which part of the request tells Wardell you’re asking to change something?"
  - "Show me the second read. What’s still in the list?"
  - "Which process is keeping Tuesday alive?"
---

## The hook

Bran turns his laptop around. “There. Tuesday.”

Sera squints at the name on the screen. “I can see you typed it. Did you save it?”

That’s a good question to put to your own app. A form can show you exactly what you typed even if the computer on the other end never heard a word. How could you check without trusting the form?

Let’s take the form out of the conversation. You’ll build the smallest useful piece of the tutor ledger again, this time as a **JSON API** with Wardell. Ask for the list. Send a lesson. Ask for the list again. Then send something you know should fail and check what survived.

**Here for the quickstart?** Go straight to [The demonstration](#the-demonstration). You need Node.js 24, npm, a text editor and two terminal windows. The commands use a Bash-compatible shell with curl. You can start from an empty folder without the capstone, a database account or a running Kofu project. Stop at the second screenshot for a working API. Come back for the automated test when you want to prove it works twice.

## The idea

Imagine a sheet of paper behind the front desk. You can ask the person at the desk to read the list or ask them to put a lesson on it. Both requests concern the same sheet. The verb changes what the person does.

An **API** is an agreement about what you can ask a program to do and what it will send back. Our program speaks HTTP, the same request and response protocol a browser uses to fetch a web page. We’ll agree on a path, `/lessons`, and two methods. `GET` asks to read the list. `POST` asks to add one entry. A **route** pairs a method and a path with the function that handles that request.

![](diagram:session-12-6/fig1-model)

The reply has a status code and a body. The code is a quick answer to “How did that go?” The body carries the details. A successful read gives you `200` and a list. A successful addition gives you `201` and the single entry you just made. Send a blank title and you should see `400`. You’ll have to change the input before trying that request again.

**JSON** is a way of writing down data as text so another program can read it. Look at `{"title":"Tuesday"}`. The field name and its text value both have double quotes. You can send those characters from curl, a mobile app or a Kofu page. Wardell reads them and gives your function a MambaScript value to work with. Your function returns data. Wardell handles writing the response.

Why give the server the job of choosing an ID? Picture two tutors with empty screens. Both count zero lessons and both decide to send lesson number one. With one running copy of our little API, the server sees the additions in sequence and can assign two different numbers. We’ll make that rule explicit by refusing an ID supplied by a caller. Later, when we want several servers to share a list, we’ll need a better way to assign numbers.

## The demonstration

### Start in a clean directory

In terminal A, check `node --version` and `npm --version`. If either command fails, get Node and npm working before you start debugging Wardell. Create a new project so there’s no question about which copy of each tool you used.

```bash
mkdir tutor-desk
cd tutor-desk
npm init -y
npm install --save-exact mambascript@2.0.4 @codecomeup/wardell@2.0.4
```

This workshop starts a separate project. The two 2.0.4 packages below work together. Leave your earlier projects and their lockfiles alone. The first npm command writes a project description. The second adds two dependencies and records exactly which versions you installed. Keep `package.json` and `package-lock.json` together. Another developer can run `npm ci` in a copy of this directory to install the same dependency tree.

### Write the two routes

Save this entire block as `app.mamba` beside `package.json`. The indentation matters. In particular, the last `app` lines up with `app.get`, and `share` begins against the left edge.

```mamba
grab {application, input, reply} from '@codecomeup/wardell'

fields = input.object title: input.text trim: yes, min: 1, max: 60

createApp = ->
  app = application port: 0
  lessons = []

  app.get '/lessons', -> lessons

  app.post '/lessons', (ctx) ->
    draft = ctx.body fields
    lesson =
      id: lessons.length + 1
      title: draft.title
    lessons.push lesson
    reply 201, lesson

  app

share createApp
```

Read the block from the bottom up once. `share createApp` makes a function available to another file. Each call builds a new application and puts an empty list beside it. Both route handlers can see that same list. The final `app` hands the configured application back to the caller. Nothing has opened a network connection yet.

Now follow a single addition. `ctx` is the request context. It belongs to this one trip through the handler. `ctx.body fields` reads the submitted data using the rules above the function. We need a title. Trim the whitespace around it, then keep between one and sixty characters. A rejected body stops the handler before we reach `lessons.push`.

The remaining lines build an object, put it in the list and return a reply. An easy mistake here is to leave `push` as the last expression. That operation returns the new length of the array. Bran wants to see the entry he just added. Returning `reply 201, lesson` makes the status and the shape of the answer deliberate.

### Open the desk

Create a second file called `start.mamba` in the same directory.

```mamba
grab createApp from './app.mamba'

app = createApp()
address = waitForIt app.start()
present "http://127.0.0.1:#{address.port}/lessons"
```

In terminal A, run the file and leave it running.

```bash
npx mamba --strict start.mamba
```

You should see a local address ending in `/lessons`. The zero in the application options asks the operating system to pick an available port. That’s why we wait for startup and print the address we actually received. Keep that terminal open. The program that’s holding the list is running there.

Open the printed address in a browser. You’ve just made a GET request. Here’s what the response looked like in Chromium before we added anything.

![](checkpoint:empty)

An empty list is a successful result. You reached the right desk. There’s just nothing on the sheet. Some browsers show a checkbox for formatting JSON. Others show two plain brackets. Either display is fine.

### Save Tuesday

In terminal B, run these two lines. When the first line asks for a URL, paste the entire address from terminal A, including `/lessons`, and press Enter. The second line uses the saved address. Keep terminal B open for the rest of the requests.

```bash
read -r -p "Lessons URL: " url
curl -i "$url"
```

Look near the top of the response for `200`. The `-i` option shows the response headers along with the body. Look below the blank line for `[]`. That’s the same answer the browser showed you.

This time include a body. The spaces around Tuesday are deliberate. Predict whether you’ll get them back.

```bash
curl -i -H 'Content-Type: application/json' --data '{"title":"  Tuesday  "}' "$url"
```

Curl uses POST when you supply `--data` here. The header tells the server how you encoded the body. The outer single quotes tell the shell to pass the text inside as one argument. Only the JSON inside those quotes travels as the body.

Find `201` in the response. You should have one object, `{"id":1,"title":"Tuesday"}`. The spaces are gone. The number is new. The response describes the entry the server accepted.

Refresh the browser tab. Don’t run the POST again.

![](checkpoint:saved)

Look closely at the brackets around the object. The POST answered “What did I just create?” The GET answered “What’s on the whole sheet?” With one entry those answers look almost identical. If your page expects an array and you hand it the object from POST, you can get a perfectly good response and still break your screen.

You’ve got a working API. If you only came to get one running, you can stop here. Press Ctrl+C in terminal A when you’re finished. The list will disappear. If you’re staying for the next experiment, leave the process alone for now.

## Where it breaks

Sera finds the shortest possible way to make a mess. She holds the space bar down, lets go and clicks Save. Before you send that request, decide which line in the handler you hope never runs.

```bash
curl -i -H 'Content-Type: application/json' --data '{"title":"   "}' "$url"
curl -i "$url"
```

The first request should come back with `400`. The second should come back with `200` and Tuesday alone. The first answer tells you the server complained. The second tells you whether it changed anything while complaining. A program can save a bad record and still return an error, so it pays to ask both questions.

![](diagram:session-12-6/fig2-diagnosis)

Try something a little sneakier. Give Friday a perfectly good title and ask for a specific ID.

```bash
curl -i -H 'Content-Type: application/json' --data '{"title":"Friday","id":8}' "$url"
```

This also gets `400`. The input reader declares only `title`. An extra field is a reason to reject the request. If you were debugging a form that got this response, inspect the outgoing body. You might have sent an entire entry you read earlier, including the server’s ID, when the route expected just a title.

### Read the symptom before changing code

**Curl can’t connect.** Look at terminal A. Did the program exit? Did you restart it? Compare the address printed there with `printf '%s\n' "$url"` in terminal B. When you restart, the port can change. Repeat the `read` command with the fresh address and update the browser tab too.

**You got a 404.** Somebody answered the request. Check which program you reached, then compare your path character by character with `/lessons`. Try removing the last letter on purpose. Put it back and read the list. You’ve learned what a missing route looks like without changing your source.

**You got two Tuesdays.** How many times did you submit the POST? Our handler makes an entry for every valid submission. An identical title is allowed. Two different students might both have a lesson on Tuesday. Adding a rule that bans matching titles would solve a different problem from preventing an accidental double submission.

**You refreshed and the list is empty again.** Did you stop the server between requests? What if you have two terminal windows running two copies? Each call to `createApp` gets a fresh array. Both windows could be telling the truth about their own list. That’s a reason to print the actual address and a good reason to plan for persistent storage.

## Your turn

Let’s make a prediction before we automate anything. Tuesday has ID one. Your blank submission failed. So did Friday with the extra field. Send Friday again with only its title. What number should come back?

```bash
curl -i -H 'Content-Type: application/json' --data '{"title":"Friday"}' "$url"
curl -i "$url"
```

If you followed the sequence once in a single running app, Friday gets ID two. Each handler calculates its number from the length of the list at that moment. A rejected request never made the array longer. If your answer differs, count the successful additions since the last restart before you edit the code.

Here’s a short exercise you can run on this page. It works on a sample reply in memory. The real HTTP calls still belong in your terminal. Change Friday’s number to eight and predict which line will complain.

```mamba run=checkpoint-12-6
rows = [
  {id: 1, title: 'Tuesday'}
  {id: 2, title: 'Friday'}
]
titles = _.pluck rows, 'title'
panic 'Expected two lessons' unless titles.length is 2
panic 'Check the second ID' if rows[1].id isnt 2
present titles.join ' then '
present 'ok: checkpoint-12-6'
```

### Test the agreement over HTTP

Save this third file as `spec.mamba`. You can leave your manual server running. The test starts a separate app and closes it even if an assertion fails.

```mamba
grab assert from 'node:assert/strict'
grab {client} from '@codecomeup/wardell/testing'
grab createApp from './app.mamba'

http = waitForIt client createApp()
attempt
  first = waitForIt http.get('/lessons').expect 200
  assert.deepEqual first, []
  saved = waitForIt http.post('/lessons', {title: '  Tuesday  '}).expect 201
  assert.deepEqual saved, {id: 1, title: 'Tuesday'}
  waitForIt http.post('/lessons', {title: '   '}).expect 400
  waitForIt http.post('/lessons', {title: 'Friday', id: 8}).expect 400
  after = waitForIt http.get('/lessons').expect 200
  assert.deepEqual after, [saved]
  present 'One lesson saved. Two requests rejected. One lesson remains.'
regardless
  waitForIt http.close()
```

From the directory containing the three files, run the test twice in succession.

```bash
npx mamba --strict spec.mamba
npx mamba --strict spec.mamba
```

Both runs should print **One lesson saved. Two requests rejected. One lesson remains.** If the browser still shows Tuesday and Friday, that’s exactly what you want. You just proved the test can work on its own list without erasing what you entered by hand.

Read the last assertion aloud. “After those requests, the list should contain exactly the thing I saved.” Comparing the whole list catches an extra row, a missing row or a change in the original title. Checking only the length would miss that last failure.

Make the test fail on purpose. Change the expected title in the assertion about `saved` to lowercase `tuesday`. Run the test. Find the difference between the value you asked for and the value the server returned. Undo that edit and run it again. When somebody tells you a suite passes, it helps to know what would make it fail.

## The quest

Sera wants to know how many lessons are waiting without downloading the whole list. Add `GET /summary`. It should answer with an object containing a number named `count`. Leave the two existing routes alone.

![](diagram:session-12-6/fig3-evidence)

Start with the test. Immediately after the first empty-list check, ask for the summary and expect zero. Immediately after the successful POST, ask again and expect one. After both rejected requests, check once more. The count should still be one. Give each response a different variable name. Run the test before adding the route. If you don’t get a failure, check whether you saved the right file.

Here’s a hint for the first assertion. Type it at the same indentation as the other statements inside `attempt`. Choose a different variable name when you write the second check.

```mamba
initial = waitForIt http.get('/summary').expect 200
assert.deepEqual initial, {count: 0}
```

Give yourself a minute to write the route. Which function has access to the array? At what point should you measure it? A count calculated when the app starts will look right on the first test and stay at zero forever.

When you’re ready to compare, put this line beside `app.get '/lessons'` inside `createApp`.

```mamba
app.get '/summary', -> count: lessons.length
```

The arrow is doing important work here. Every time a request matches, Wardell runs the function and reads the length **then**. Run the tests again. Restart the manual server so it loads the new file. Open the fresh address and replace `/lessons` with `/summary`. Add a lesson and refresh the summary. You should see the same change you observed in your test.

One last design question. Suppose we add deletion. We’ve got lessons one and two. Delete one. The list now has length one. What ID would the next addition receive? Write down the collision before you try to implement deletion. When the rules change, an old shortcut can quietly stop being true.

## Side quests

In [Wardell’s input guide](https://wardell.codecomeup.com/input.html), look for the difference between validating one value and reading a complete object. Add a test with a title of exactly sixty letters and another with sixty-one. Predict the status of each. Use [MambaScript comparisons](/docs/basics/comparisons/) to explain which side of the boundary includes sixty.

Then open [Wardell’s HTTP testing guide](https://wardell.codecomeup.com/testing.html). Find where the client opens the app and where it closes it. Move those two responsibilities into a sketch of your own test. Use the [standard library](/docs/basics/standard-library/) to extract titles from a response with three entries. Which assertion would you choose if the order of those titles mattered?

If you want data to survive a restart, study the [Notes API](https://wardell.codecomeup.com/notes.html). Follow a title from the route into the model. Check which store the app actually uses before you assume your data will still be there tomorrow.

## After the workshop

Hand a classmate the address and the shape of a valid body while you sit together at the same computer. Ask them to add a lesson and prove that it stayed on the list. Give them a minute before you tell them which command to type. Watch where they hesitate. That’s the first sentence your API documentation needs.

Stop the server when you’re done. Keep this exercise local and use fictional titles. Anyone who can reach these routes can read and add entries. There’s no sign-in, no separation between tutors and no permanent record. Those are decisions to make before you let anybody use it for real students.

Now go back to Sera’s question. This time Bran can open a second tab, ask the server for the list and point to Tuesday. He can also tell her exactly when it will disappear.
