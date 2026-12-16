---
title: Project templates
section: docs
tier: basics
description: Choose a static page, full-stack screen or resource API. Start it, trace a request and test your first change.
sessions: [2.5, 4.1, 4.3, 4.8, 4.12, 4.15]
go-deeper: ["MDN: Express/Node introduction — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs/Introduction", "Book: 10 Modularity"]
---
# Project templates

You’re building a quest board. Do you want to publish a list of titles, build a screen that asks a server for today’s list, or give another program a way to create quests? Those are three different starting points. A **template** gives you the first working version of a project, including its source files, commands and tests.

The examples use `@codecomeup/create-mamba-app@2.0.4` from npm. The generator installs MambaScript in your project. If this is your first time running a command in a terminal, follow [Start here](/docs/basics/start-here/) first.

The full-stack build has its own chapter numbers. Keep `guild-door` for the course. For chapter 5 in [4.8 The Courier](/learn/4-8-the-courier/), switch to the separate `fullstack-lab` you started in [4.1](/learn/4-1-the-runtime-beyond-the-browser/) to define the API. You can jump straight to [Full-stack structure](#full-stack-structure) to trace a request.

## Syntax

Use Node.js 22.11 or newer. The generator takes a template name, options and the path to a new folder. Start by deciding where the next change to your data will come from.

| Choose | When you want to… | What you get |
|---|---|---|
| `static` | Publish a page you can rebuild when the list changes | A MambaView page and layout, CSS, a browser counter and an Express preview server |
| `fullstack` | Have the browser ask your own server for data | A React + Decision screen, a local counter, an Express greeting and a webpack build |
| `api` | Give other programs a place to read and write records | Resource routes, authentication, validation, tests and a choice of memory or MongoDB |

A static page can still respond to clicks. The counter runs in the browser. The interesting difference is what happens when two people visit. If they both need to see the same saved count, where could you keep it? A full-stack app gives you a server where you can build that feature. The starter’s own counter is still local.

For a new Kofu project, follow the [Kofu starter setup](/ecosystem/kofujs/). The course takes another route. The [Primer](/learn/4-10-the-illusionist-s-primer/#build-the-browser-project) builds a small webpack project by hand. If you’re on [The Quest Slate](/learn/4-12-the-quest-slate/), reuse that setup in a fresh folder. You can skip the generator commands here and [compare the two ways of reaching an API](#one-server-or-two).

## Examples

### Generate a project

Use Bash and start in your practice folder. If you’re still inside `cafe` from the command line guide, run `cd ..` first. Choose **one** command and give it a new or empty destination.

For a static page, run this command.

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template static --yes my-site
```

For a screen and a server, use this one.

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template fullstack --yes my-web-app
```

For an API with two resources, try this in-memory example.

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template api --yes --no-mongo --resources notes,tags my-api
```

Read the last command from left to right. `npx` runs the generator version after the final `@`. `--template api` chooses the project. `--yes` accepts defaults for the remaining questions. `--no-mongo` leaves out Mongoose. `--resources` supplies plural names separated by commas. `my-api` is the folder you’ll open. With `--yes` and no template flag, the default is `fullstack`.

The generator normally installs dependencies. If you add `--skip-install`, run `npm install` inside the new folder before starting it. The installed generator exposes the commands `create-mamba-app` and `mamba-new`. See the [generator options](/ecosystem/create-mamba-app/#which-options-matter) to choose the compiler version explicitly.

### Start your project

Enter the folder you created and run `npm run dev`. For the API exercise, check that `MONGO_URI` is unset in your shell and the project’s local `.env` so you start with the in-memory store.

| Starter | Enter in Bash | First check at the printed address |
|---|---|---|
| Static | `cd my-site` | Click the button twice. Look for **Count is 2**. |
| Full-stack | `cd my-web-app` | Look for **Hello from MambaScript** and try the counter. |
| API | `cd my-api` | Append `/health` and look for `"ok":true` in the JSON. |

The development server watches your files. Save an edit, wait for the rebuild or restart and refresh the page. Stop it with **Ctrl+C** before starting another server on that port.

Run these checks inside the folder. The test command runs one suite at a time. A smoke test starts a server, makes real HTTP requests and stops it again.

```bash
npm run check
npm test -- --runInBand
npm run smoke
```

| Command | What it checks or starts |
|---|---|
| `npm run check` | Compiles MambaScript source with strict types using the fast and PEG parsers and compares the output |
| `npm test` | Runs the generated project’s tests |
| `npm run test:peg` | Runs tests with the PEG parser |
| `npm run test:strict` | Runs tests with strict type checking |
| `npm run smoke` | Exercises the server over HTTP |
| `npm run dev` | Watches source files and rebuilds or restarts after changes |
| `npm run build` | Produces files for the static or full-stack browser app |
| `npm start` | Starts the server using the files already on disk |

For static and full-stack production builds, run `npm run build` before `npm start`. For the API, run `npm start` directly. Its project has no build script.

### Static structure

Open `pages/Index.mamba`. Find the heading and change it to **Jobs at the west tower**. Check the running page and then look in `public/index.html`. Where did that text come from? Follow `build.mamba` to see how it renders the page with `pages/Layout.mamba` and compiles `client/app.mamba`. You can host the built files from `public/` directly.

Find the button with the `counter` ID. Follow that name into the client script. Which line changes the text? Click twice and refresh. A refresh loads a new copy of the script with the original count.

Run `npm test -- --runInBand` after the heading edit. One test looks for the original heading. Find that assertion in `tdd/site.spec.mamba` and update its expected text to match your intended change. Keep the counter test passing. Replace `public/mamba.png` and edit `public/styles.css` when you’re ready to change the branding.

### Full-stack structure

Keep `npm run dev` running in one terminal. In another, ask for the greeting and an address the starter doesn’t know. Substitute the port you saw at startup if it differs.

```bash
curl -i http://localhost:3000/api/hello
curl -i http://localhost:3000/api/missing
```

Expect 200 with `"message":"Hello from MambaScript"` and 404 with `"error":"Not found"`. The server can answer both before you open the screen. Follow the first answer out to the page.

1. `server.mamba` loads local settings and starts the listener.
2. `app-server.mamba` mounts the router at `/api` and answers unknown API requests before looking for static files.
3. `routes/api.mamba` registers `/hello`. Put the prefix together with that path. What URL do you get?
4. `src/api.mamba` requests that URL and checks the response. `src/App.mamba` displays the greeting and owns the counter. `src/index.mamba` mounts the screen.

Change the greeting in the route. Compare the curl reply with the refreshed screen. Check `tdd/api.spec.mamba` for the expected words. Leave the tests for the unknown API route and a failed client request in place.

In the course, you add `/api/health` in [The Listening Door](/learn/4-3-the-listening-door/). You’ll add models, controllers and authentication in separate chapters. The fresh full-stack project has just the greeting endpoint.

### One server or two

Look at the address bar and the request URL in your browser’s Network panel. Do the scheme, host and port all match? Together those three pieces form the **origin**.

| Project | Who serves the page? | Who answers the request? |
|---|---|---|
| `fullstack-lab` | Express serves the webpack build | The same Express app answers `/api/hello` |
| `slate-client` and `slate-api` | webpack’s development server serves the page on port 5173 | A separate Express process answers `http://localhost:3000/api/todos` |
| `hall-client` and `hall-api` | webpack’s development server serves the page on port 5173 | The hall’s Express process answers `http://localhost:4100/api/inbox` |

Trace `fetch '/api/hello'` in the first project. The browser fills in the page’s origin. Now imagine writing `fetch '/api/todos'` in the second. Which process would receive it? The slate’s `src/request.mamba` supplies the API origin. Its server allows the page’s origin through CORS and checks a bearer token on the todo routes.

In chapter 6, [4.10 The Illusionist’s Primer](/learn/4-10-the-illusionist-s-primer/), connect the Kofu screen in `fullstack-lab` to the greeting route.

For chapter 9, [4.12 The Quest Slate](/learn/4-12-the-quest-slate/), stop both slate processes before returning to `fullstack-lab`. Check the greeting and counter in the lab you built, then test your own routes.

### Trace the Guild Hall

For [The Guild Hall](/learn/4-15-the-guild-hall/), build the two projects in that lesson. You can skip the generator. Start the lesson’s local replica set first. MongoDB listens on port 27018 for the API to reach it. The browser talks only to webpack and Express.

With both projects running, open the Network panel. Log in and find the request for the inbox. What would happen if you removed the API origin from the client’s request?

1. Compare the page on `localhost:5173` with the request to `localhost:4100/api/inbox`. The ports differ, so these are different origins.
2. In `hall-client/src/App.mamba`, find the address passed to `Hall`. In `src/Hall.mamba`, find where the request adds the path and the authorization header. A relative URL like `/api/inbox` would go to webpack here. The response could even be an HTML page with a 200 status. Check its content type.
3. In `hall-api/server.mamba`, follow `/api/inbox` through `requireUser` and find the filter. Which account’s letters should come back? Keep credentials and headers out of your notes.

Try the same URL with `curl -i http://localhost:4100/api/inbox`. With no token you should see a 401 and a JSON error. That tells you which server answered and that it required a login. To check whether a signed-in stranger can read a particular letter, use the three accounts in the lesson.

### API structure

With the `notes,tags` example running in memory, try these requests from a second terminal. Adjust the port if needed.

```bash
curl -i http://localhost:3000/health
curl -i http://localhost:3000/notes/list
curl -i -H 'Content-Type: application/json' -d '{"name":"Ring the bell"}' http://localhost:3000/notes/create
```

The first request checks the server. The second returns 200 and an empty array in a fresh store. The third returns 401 because you haven’t signed in. Compare those paths with `/api/quests` in the guild. Even two programs using Express can promise their callers quite different URLs and replies.

Find `/notes` in `controllers/router.mamba`. Follow its import into `controllers/noteRouter.mamba`, then find `/list` and `/create` in `controllers/resources.mamba`. Which one includes `guards.bearer`? Look in `tdd/notes.spec.mamba` for a successful create using a fictional account. For a second exercise, [write a test that keeps notes and tags separate](/ecosystem/create-mamba-app/#write-a-test-for-a-generated-api). Read the generated README for the registration and login steps. The generator writes a random signing key to the ignored `.env`. Keep that file local. The example settings in `.env.example` leave the key blank.

Stopping the in-memory server discards its records. For a new project that uses MongoDB, replace `--no-mongo` with `--mongo` to include Mongoose and set `MONGO_URI` in the new project’s local configuration to point at a separate practice database. Both steps matter. `config/database.mamba` chooses the store at startup based on the URI. The guild course project uses a different variable, `MONGODB_URI`.

## Where it breaks

**npm reports `ETARGET`.** Check the package name and requested version. You can check each release with `npm view @codecomeup/create-mamba-app@2.0.4 version` and `npm view mambascript@2.0.4 version`. The commands here pin the generator. Generated projects accept compatible compiler updates starting at 2.0.4 within 2.x.

**The folder is already in use.** Choose a fresh folder. To work on a project you already generated, enter it and use its npm scripts. Running the generator again won’t add a resource to your current application.

**There’s no notes router.** Check the template first. The resource and database flags apply only to `api`. Older examples using `--music`, `--gate` or `--auth` don’t match these starters.

**A page is empty or stale.** Use `npm run dev` for an initial build and watched edits. For a production preview, rebuild before restarting. Check your terminal for a compilation error. A type warning in a normal build can stop `npm run check`.

**The API can’t find Mongoose.** A nonempty `MONGO_URI` asks for MongoDB even if you generated the project without Mongoose. For the memory exercise, clear that setting in the practice shell and the local configuration, then restart.

**A value is unavailable in the browser or template.** Node-only modules belong on the server. A browser bundler can include packages designed for the browser. If a MambaView template needs an outside value, pass it as data, through locals or via [hardcode](/docs/fancy/mambaview-hardcode/). See [MambaView](/docs/basics/mambaview/) for a small example.

## In the course

- [2.5 The Character Sheet Forge](/learn/2-5-the-character-sheet-forge/)
- [4.1 The Runtime Beyond the Browser](/learn/4-1-the-runtime-beyond-the-browser/)
- [4.3 The Listening Door](/learn/4-3-the-listening-door/)
- [4.8 The Courier](/learn/4-8-the-courier/)
- [4.12 The Quest Slate](/learn/4-12-the-quest-slate/)
- [4.15 The Guild Hall](/learn/4-15-the-guild-hall/)

## Go deeper

- [create-mamba-app](/ecosystem/create-mamba-app/)
- [Command line](/docs/basics/command-line/)
- [Modules](/docs/basics/modules/)
- [Decision](/docs/fancy/decision/)
- [Testing with Jest](/docs/hard-parts/testing-with-jest/)
