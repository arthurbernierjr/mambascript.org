---
title: create-mamba-app
description: Choose a MambaScript starter, run its checks, customize the generated project and test a change to an API.
---

# create-mamba-app

Use `@codecomeup/create-mamba-app` to create a new web project. Choose a starter by asking where the data comes from. For a small command-line program, [`mamba init`](/docs/basics/command-line/#build-a-command-line-project) gives you a greeting and a test.

## Choose your starting point

| You want to… | Template | Open first | Check the result |
|---|---|---|---|
| Publish an HTML page with a little interaction | `static` | `pages/Index.mamba` and `client/app.mamba` | Click twice. The button reads **Count is 2**. |
| Load data from your own Express server into a React and Decision screen | `fullstack` | `routes/api.mamba` and `src/App.mamba` | The page shows **Hello from MambaScript**. |
| Let other programs create and read records | `api` | `controllers/router.mamba` and the generated resource tests | A fresh in-memory list returns `[]`. |

Use Node.js 22.11 or newer and a new or empty folder. To answer questions as you go, run `npx @codecomeup/create-mamba-app@2.0.4 my-project`. To start with defaults, choose **one** command below.

**Static page**

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template static --yes my-site
```

**Full-stack app**

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template fullstack --yes my-app
```

**API with notes and tags**

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template api --yes --no-mongo --resources notes,tags my-api
```

After the generator finishes installing packages, enter the folder you chose. For example, run `cd my-site` for the static project.

```bash
npm run check
npm test -- --runInBand
npm run dev
```

The first command checks each source file with strict types and compares the JavaScript from both parsers. The second runs tests. The third starts a development server. Open the address it prints. For the API, append `/notes/list`. Stop the server with **Ctrl+C**.

Run `npm run smoke` for a separate HTTP check. In the browser starters it builds the site and requests the page, logo and stylesheet. In the API it checks the server, registration, login and the current user. A successful smoke test alone won’t tell you whether a button still counts or a note retains its title. Keep the project tests too.

## Which options matter?

| Option | Effect in 2.0.4 |
|---|---|
| `--template` | Accepts `static`, `fullstack` or `api`. With `--yes` alone the generator chooses `fullstack`. |
| `--yes`, `-y` | Use defaults for the generator’s unanswered questions. npm may separately ask to download the generator. |
| `--name`, `--title` | Choose a project name and, for a browser starter, a page title. The destination argument still determines the folder. |
| `--resources` | Supply plural names separated by commas for an API. The default is `posts`. The generator rejects `user` and `users` because it already supplies accounts. |
| `--mongo`, `--no-mongo` | Include or omit Mongoose in the API dependencies. Leave `MONGO_URI` unset to work in memory. Records then disappear on restart. |
| `--skip-install` | Write the project files now. Run `npm install` in the folder later. |
| `--mambascript` | Set the compiler dependency in the generated project. It defaults to `^2.0.4`, allowing compatible 2.x updates. |
| `--help`, `-h` | Show the complete option list. The installed commands `create-mamba-app` and `mamba-new` run the same generator. |

### Pin a compiler and inspect the project

Run this from the parent folder. The version after the package name chooses the generator. The second version selects the compiler the project will use.

```bash
npx @codecomeup/create-mamba-app@2.0.4 --template static --yes --skip-install --mambascript 2.0.4 --title "Field Notes" field-notes
cd field-notes
npm pkg get dependencies.mambascript
npm install
npx mamba -v
npm run build
```

Expect `"2.0.4"` from the package setting and `MambaScript 2.0.4` from the installed command. Look for **Field Notes** in the generated HTML title. Why is the visible heading still **Your next idea starts here.**? The layout supplies the title for the browser tab. The page supplies its own `h1`. Change the heading in `pages/Index.mamba`, update its expectation in `tdd/site.spec.mamba` and rerun the tests and build.

## Write a test for a generated API

Use the `my-api` project above. A note and a tag can have the same name. How can you tell that creating a note leaves the list of tags alone? Test both lists after one successful write.

Save this file as `tdd/separate-lists.spec.mamba`. It uses the starter’s test helpers. They create a temporary account and an in-memory store, so you can leave the development server stopped.

```mamba
grab {api, reset, register, bearer} from './helpers/api'

beforeEach reset

it 'keeps a new note out of the tag list', ->
  author = waitForIt register 'riley'
  request = api().post('/notes/create').set bearer author.token
  created = waitForIt request.send {name: 'Garden'}
  expect(created.status).toBe 201

  notes = waitForIt api().get '/notes/list'
  tags = waitForIt api().get '/tags/list'
  expect(notes.status).toBe 200
  expect(tags.status).toBe 200
  expect((note.name forEvery note in notes.body)).toEqual ['Garden']
  expect(tags.body).toEqual []
```

```bash
npm test -- --runInBand tdd/separate-lists.spec.mamba
npm run check
```

The two status checks distinguish an empty list from a missing route. To see the test fail, change just the last request to `/notes/list`. Both requests still succeed, but now the last assertion receives a note. Restore `/tags/list` and check that the test passes again.

## Continue in an existing project

Run `npm ls mambascript` in the project to check what it uses. Updating the generator leaves existing files and dependencies alone. To add another resource, follow **Adding a resource** in the generated API README. Review its model, router, mount and tests together.

See [Project templates](/docs/basics/project-templates/) to trace a request, [MambaView](/docs/basics/mambaview/) for rendered pages and [Decision](/docs/fancy/decision/) for components. For a Kofu app, follow the separate [Kofu starter](/ecosystem/kofujs/).
