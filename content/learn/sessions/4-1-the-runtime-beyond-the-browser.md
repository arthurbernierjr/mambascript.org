---
title: The Runtime Beyond the Browser
subtitle: What Node.js is, and what Express is
hook: "Close the guild’s last browser tab. Can a visitor still get an answer? Start a server, knock twice and find out."
read: 45
artifact: "An Express server with home and health routes, a six-sentence runtime note and the first entry in your full-stack build log"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/modules/
  - /docs/basics/command-line/
say:
  - "Node runs the compiled JavaScript and supplies the tools to listen for connections."
  - "Express matches a request method and path to a handler."
  - "A 404 is a reply. A refused connection gives the client no HTTP status."
---

## The hook

The guild has a night shift. You leave a message on the noticeboard, close the last browser tab and head home. A new recruit arrives a minute later. Who answers the door?

Try an experiment today with two terminals. One runs the door. The other plays the recruit. You’ll open the same address in a browser, close the tab and ask again from the second terminal. Then you’ll stop the program in the first terminal and repeat the request. Before you start, pick which action you think will end the night shift.

You’ve already run MambaScript from a terminal. A program that adds up a list of scores usually prints the answer and gives you back the prompt. Today you’ll give a program a reason to stay alive. You’ll also learn to tell whether a silent terminal is waiting for visitors, stuck on one of their requests or already off duty.

## The idea

A **runtime** gives a program the tools it needs while it runs. MambaScript compiles to JavaScript. A browser can run that JavaScript with a page to draw on. Node.js can run it as a process on your computer. A **process** is one running instance of a program. You can start two instances from the same file. Later you’ll see them compete for the same address.

Consider a function that turns a recruit’s name into a welcome message. If all it does is build a string, it can work in either place. What you do with the string depends on where the program runs. A browser can put it in an element with `document.querySelector`. A plain Node process has no `document`. It can send the message over a network connection instead. Both programs can ask another server for information with `fetch`.

### Who handles a visit?

Follow the work from the outside in. **Node** runs the JavaScript produced by the compiler. Its built-in **`node:http`** module can accept HTTP requests and send responses. **Express** is a package you install. It uses that module and lets you choose which function should handle a request. A function with that job is a **handler**.

Imagine you’re sorting two letters addressed to the same building. The address gets both letters to the building. The instructions inside send one to the front desk and one to the person checking whether the building is open. In this lab the computer is `localhost`, which means the computer making the request. The number `3000` is the **port**. Together they tell the client where to connect.

Once connected, the client can ask for a particular **path**, such as `/` or `/health`. It also supplies a **method**. Today that method is `GET`, a request to read something. A **route** pairs a method and path with a handler. Both routes you’ll build use the same address and port.

![](diagram:session-4-1/fig1-model)

### A request, in the order it actually happens

Read `http://localhost:3000/health` aloud. Use HTTP. Connect to this machine on port 3000. Ask for the path `/health`. You can give this address to a browser or to **curl**, a command-line client. Both make a GET request by default. Curl makes the exchange easy to study because it can print the reply without trying to draw a page.

1. The client tries to connect. If nothing is listening at that address, the attempt can fail before Express ever sees a request.
2. Node reads the HTTP message. Express checks the routes in the order you registered them. In the finished exercise, the route for `/` lets `/health` pass by. The health route matches.
3. Express calls the handler with two objects. `req` describes the request, including `req.method` and `req.path`. Use `res` to build the response.
4. The handler calls `res.send`. The client gets a status, headers describing the reply and a body containing the message. A successful text reply here has status `200`. The response ends. The process keeps listening.

What if the path matches nothing? Express reaches the end of its list and sends a `404 Not Found` reply. What if the path matches but your function just prints something and finishes? Express gave your function the job. The client can wait indefinitely for an answer. You’ll make both cases happen and see how different they look from the second terminal.

**How does one process serve two visitors?** In this application, one main thread runs your handlers. Think of it as one place where JavaScript can be executing at a time. Node’s event loop gives callbacks a turn as work becomes ready. While the operating system waits for data on one connection, another visitor’s handler can run. A long calculation in a handler occupies that thread and makes other visitors wait. A client waiting for a missing reply is a different case. Its handler may have already finished, leaving the thread free to serve someone else.

### What a module is, here

A module is a unit of code another file can load. A name beginning with `node:` asks for a built-in module. A name like `'express'` asks for an installed package. A path like `'./greeting.mamba'` points to a file beside the one doing the loading. You’ve seen how `share` makes a value available. Here someone else wrote the package and you’ll use `grab` to bring in its main function.

Use a CommonJS project for this exercise. The `mamba` command handles loading the source and running the result with Node. You can inspect the generated JavaScript later with `npx mamba -c -p server.mamba`. Printing the translation is a useful way to check the imports while the first server keeps running. It won’t start a second one.

## The demonstration

### Set up the two terminals

Use Bash and the course’s Node 24 environment. In terminal A, check `node -v`, `npm -v` and `curl --version`. Write down the Node version for your quest. If curl is missing, install it with your operating system’s package manager before the first request.

Create the project once. If you’re coming back to this session, go straight to `cd ~/projects/guild-door` and check which files you already have. You’ll keep working in this folder through Session 4.9.

```bash
mkdir -p ~/projects
cd ~/projects
mkdir guild-door && cd guild-door
npm init -y
npm pkg set type=commonjs scripts.start="mamba server.mamba"
npm install mambascript@2 express@5 dotenv
npx mamba --version
npm ls --depth=0
```

Look for MambaScript 2.x and Express 5.x. The command `npm init -y` writes a project description in `package.json`. The next command gives `npm start` a job. Installing the packages adds them to `dependencies`, puts their files in `node_modules` and records the resolved versions in `package-lock.json`. Keep both JSON files. Someone with a fresh checkout can run `npm ci` to install the versions in the lockfile.

Open terminal B and run `cd ~/projects/guild-door` there too. Give each terminal a job for the whole exercise. A starts and stops the server. B sends requests and runs inspections. If you type a command in A while the server is running, there’s no waiting shell prompt to execute it.

### Open the door

Save this as `server.mamba` beside `package.json`.

```mamba
grab 'dotenv/config'
grab express from 'express'

app = express()
port = Number process.env.PORT or 3000
unless Number.isInteger(port) and 1 <= port <= 65535
  panic make Error 'Choose a PORT from 1 to 65535'

app.get '/', (req, res) ->
  res.type 'text'
  res.send 'The door is open.'

app.listen port, 'localhost', (error) ->
  panic error if error exists
  present "listening on #{port}"
```

The first `grab` runs setup code that reads a local `.env` file if there is one. You don’t need to create it. The second gives you a function called `express`. The parentheses in `express()` call it with zero arguments. You now have an application in memory.

Settings read from the environment come in as strings. Here `or` picks 3000 when `PORT` is absent or empty, and `Number` converts the chosen value. The guard stops the program if the result falls outside our range of whole numbers. For the rest of the exercise use 3000 unless another program needs it. If you already have a `PORT` setting, follow the number in the startup message in each URL.

Find the two arrows. The function beside `app.get` runs each time someone asks for the home page. It labels the body as plain text and sends the sentence. The function beside `app.listen` reports the result of trying to start the server on this machine. Which function runs first?

Start the server in A with `npm start`. Expect `listening on 3000` and no new shell prompt. The second arrow has had its turn. The first is still waiting for a visitor.

### Read a real answer

In B, ask for the home page. The `-i` option includes the response headers. The time limit keeps the exercise moving if you make a mistake in the handler.

```bash
curl -i --max-time 3 http://localhost:3000/
```

Find these three pieces in the output. Other headers will appear between them.

```text
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8

The door is open.
```

Read the first line as the outcome, the content type as a hint for displaying the message and the last line as the content itself. If the terminal prompt appears immediately after the period, the body simply ended without a newline.

![](trace:doorTerminals)

Now open `http://localhost:3000/` in your browser. Close that tab. Repeat the curl in B. Compare the status and body with the first reply. The browser was one visitor. In A the process is still waiting for another.

![](checkpoint:door)

Try `curl -i --max-time 3 http://localhost:3000/health` before adding a health route. Circle the `404` in your notes. You’ve proved that the client reached a server. Later you’ll make this exact request succeed by changing only the list of routes.

### Predict four outcomes

The Run button below uses a small model of GET requests. It searches a list with `_.find`, which gives back the first matching item or `nothing`, just as it did in the quest log in 3.5. The `exists` check below handles both `nothing` and `missing`, so the 404 alone can’t tell you which one you got. Try printing `route is nothing` right after the search. Only one item sends an answer. Predict the four lines before you run it. The model doesn’t open a network connection, so keep the two terminals for the real tests.

```mamba run=checkpoint-4-1
routes = [
  {path: '/', action: 'send'}
  {path: '/quiet', action: 'log'}
]

knock = (path :: String, listening :: Boolean) ->
  return 'no connection' unless listening
  route = _.find routes, (item) -> item.path is path
  return '404' unless route exists
  if route.action is 'send' then '200' otherwise 'waiting'

check = (actual :: String, expected :: String) ->
  panic make Error "Expected #{expected}, got #{actual}" if actual isnt expected
  present "PASS", actual

check knock('/', yes), '200'
check knock('/missing', yes), '404'
check knock('/quiet', yes), 'waiting'
check knock('/', no), 'no connection'
present 'ok: checkpoint-4-1'
```

![](checkpoint:checkpoint-4-1)

Which line would change if you removed the `/quiet` entry? Follow the two early returns. With a listener and no matching route, the second guard gives you a 404. Keeping a matching route that only logs gets you past both guards and leaves the client waiting.

## Where it breaks

![](diagram:session-4-1/fig2-diagnosis)

![](trace:doorReplies)

### Wrong runtime

If you see `document is not defined`, find the first line of your own code that touches the page. Ask which program owns that page. Keep the part that prepares the greeting in the server. Put any code that changes an element in the browser. To read the server’s message, open its HTTP address. Opening the source file from a file manager skips the compiler and the running server.

### Port already taken

Leave A running. In B, try `npx mamba server.mamba`. The second process tries to claim the same address and port. Look for `EADDRINUSE` and the prompt returning in B. Curl the home page again. The first process can still answer, even though the second one failed.

In [Express 5](https://expressjs.com/en/guide/migrating-5/), the listen callback also receives startup errors. Our guard raises the error before printing a success message. Without that check, the second process could tell you it was listening and exit. You might spend the next hour editing a new handler while the old process answered every request.

If the first attempt already fails, check your own other terminals. Stop the earlier copy with Ctrl-C if it’s yours. Otherwise try `PORT=3001 npm start` and use port 3001 in B as well. Changing the URL by itself only changes where the client looks.

### No response

Stop A with Ctrl-C. Replace just the line containing `res.send` with `present req.method, req.path` at the same indentation. Save the file, restart A and run the three-second curl for `/` in B. A prints `GET /`. B times out. Try the still unregistered `/health` path again. Can you get a 404 while the home route is broken?

`present` writes to the server terminal. Returning from the function gives control back to its caller. Neither action sends a response. Even the line setting the content type only prepares a header. The request needs code that finishes the reply, or a handoff to another function that can finish it. You’ll see that handoff as `next()` in Session 4.3.

Stop A, restore the original `res.send` line and save. Restart and repeat the home request until you see the original 200 and body. Editing a file on disk leaves the running copy unchanged until you restart it.

## Your turn

Keep terminal A in `~/projects/guild-door`. Give the recruit a way to tell which version of your door answered. This time, decide what the body should say before you edit the handler.

1. Stop the server. Run `git init`. Add `node_modules/` and `.env` on separate lines in `.gitignore`. Check `git status --short` before you stage anything.
2. Change the home reply to include a guild name of your choice and the running Node version. Try interpolating `#{process.version}` into a double-quoted string. Compare it with `node -v`.
3. Add a second `app.get` for `/health` above the existing listener. Its plain text body should be exactly `ok`. Leave `/nope` unregistered.
4. Start A again. Use the three requests below in B. Record each status line and the two successful bodies. Check that the route that used to return 404 now sends `ok`.
5. Stop A with Ctrl-C and repeat the first curl. Save the connection error for next session. A client that couldn’t connect has no HTTP status to report.

```bash
curl -i --max-time 3 http://localhost:3000/
curl -i --max-time 3 http://localhost:3000/health
curl -i --max-time 3 http://localhost:3000/nope
```

Expect 200, 200 and 404 while A runs. If a route answers with the wrong message, check the process and the port before rewriting the route. If the server never starts, look at the first error from npm and check that both terminals are in the project containing your `package.json`.

### Full-stack build, chapter 1: make the application reproducible

There’s a second project to keep beside the door. In `guild-door` you build each part by hand. In `fullstack-lab` you’ll trace a greeting from a running server to the browser, then extend it over several chapters. The [MambaScript Cafe](/examples/mambascript-cafe/) shows where a larger application can go. Today’s starter has a counter and a greeting. You’ll replace its starter screen with Kofu in Session 4.10.

This chapter uses the 2.0.3 starter and compiler. If npm reports `ETARGET` for either package, check [Project templates](/docs/basics/project-templates/) for release availability. You can finish the guild-door quest now and return to the starter once both packages are available.

Keep the door stopped. Both projects normally use port 3000. Start from their shared parent directory so you don’t accidentally put a whole second application inside the repository you’re about to commit.

```bash
cd ~/projects
npx @codecomeup/create-mamba-app@2.0.3 --template fullstack --yes fullstack-lab
cd fullstack-lab
npm run build
npm run check
npm test -- --runInBand
npm run test:peg -- --runInBand
npm run test:strict -- --runInBand
npm start
```

The build prepares the browser files. The check compiles the source with strict types and compares output from the fast and PEG parsers. Look in `package.json` for the `mambascript/jest` transform that lets Jest run the tests in `tdd`. In the starter, look for three passing tests in each run. They cover the greeting, an unknown API path and a failed request handled by the client helper.

Open the printed URL. Click the counter twice and refresh. It should move from zero to two and back to zero. Watch for `Hello from MambaScript`. In B, run `curl -i http://localhost:3000/api/hello` and find the same words in the JSON body. Which part of the screen needed a reply from the server? Which value did the browser remember only until the refresh?

Create `FULLSTACK-BUILD.md` inside `fullstack-lab`. Give it columns for the chapter, files, commands and observed results. Make nine rows for setup, backend foundation, authentication, models, controllers/routes, frontend setup, services, component state and end-to-end flow. Fill only the setup row today. Include both the test results and what you observed after clicking. Keep generated runtime settings out of Git.

Stop the starter with Ctrl-C. Return to `~/projects/guild-door` in both terminals before the quest.

## The quest

![](diagram:session-4-1/fig3-evidence)

Write `RUNTIME.md` for the next person on the night shift. Give them six sentences, one for each prompt. Use the results you saw on your own machine.

1. What does Node run, and which browser object would you miss there?
2. What does Express add to `node:http`?
3. What does `listen` ask for, and what happened on your second attempt?
4. Why did the client wait while the server printed `GET /`?
5. Which Node and Express versions did you use? In `package-lock.json`, find `node_modules/express` under `packages` and read its `version`.
6. Where would you check advice from an older tutorial about failures in a route? Look for the version note in the [Express error-handling guide](https://expressjs.com/en/guide/error-handling.html).

Stage `.gitignore`, `package.json`, `package-lock.json`, `server.mamba` and `RUNTIME.md`. Review the list with `git diff --cached --name-only` and commit those five files. Create an empty GitHub repository named `guild-door`, without a generated README. Push the commit as you practiced in [Guild Sync](/learn/1-4-guild-sync/).

### Where did the greeting come from?

Compare your plain text with the fullstack example in [Kofu’s server rendering guide](https://kofu.codecomeup.com/docs/rendering/). Open the document response. Find the greeting between the `h1` tags. The server put it there before the first click.

![](checkpoint:first)

Keep that response open. Click **Say hello** and compare the page to the response. Which copy changed?

![](checkpoint:again)

## Side quests

Use **Modules** to trace a name from a file that offers it to one that uses it. Then take **Command line** back to your server. Find a command that prints the generated JavaScript without opening the port. Locate the two callbacks in that output and explain which one a new visitor can trigger.

## Before next session

Leave the server stopped and keep your personalized greeting. In [The Waiting Room](/learn/4-2-the-waiting-room/) you’ll write `client.mamba` beside `server.mamba` to take over curl’s job. When you compare the first successful transcript, expect your own greeting in place of the original door message.

Read the opening of [MDN’s Promise guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Bring the 404 line and the connection error from today. Which one came with a response a program could inspect?
