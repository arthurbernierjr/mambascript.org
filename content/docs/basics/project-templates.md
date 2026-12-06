---
title: Project templates
section: docs
tier: basics
status: draft
description: The three starting shapes a MambaScript project comes in, a static site, an API and a full-stack app, what each one ships with, and how to begin one today.
sessions: [2.5, 4.3, 4.8, 4.12]
go-deeper: ["MDN: Express/Node introduction — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs/Introduction", "Book: 10 Modularity"]
---
# Project templates

A template is a project that already works: the files, the scripts, the tests and the checks are in place, and you fill in your own pages, routes and models. MambaScript has three, each extracted from a reference application that runs today and is proven against the original it rebuilds: **static** (a styled site served by a small Express server, from `mamba-sites`), **api** (an Express 5 JSON API with logins and tokens, from `mamba-cookout`) and **fullstack** (the API plus a React client built with Decision, from `mamba-goat-cafe`). The generator that asks a few questions and writes a template, `create-mamba-app` (also reachable as `mamba new`), is planned and not published yet; this page describes the templates as the reference repositories define them, and what `mamba init` gives you in the meantime.

> **If you already know JavaScript:** these are `create-react-app`-style starters, written in MambaScript with zero dependencies beyond `prompts`; every template ships Jest through `mambascript/jest`, a `check` script that compiles every `.mamba` file strictly under both parsers and requires byte-identical JavaScript, a `scripts/smoke.sh`, `.env.example`, and a `node --watch` dev script; the client bundles through `mamba-loader` (webpack) today, with a Vite plugin planned.

## Syntax

| Template | Extracted from | What you get |
|---|---|---|
| `static` | `mamba-sites` (kingchrissy, eleven28, devonie) | `server.mamba` (Express 5 static server, cache headers, pretty routes, SPA fallback, `PORT` from the environment), `pages/*.mamba` ([MambaView](/docs/basics/mambaview/) templates rendered to `public/*.html` at build time), `client/*.mamba` (page scripts compiled with `mamba -c --bare -s` into `public/*.js`, no `require` allowed), `styles.css` with a CSS-variable scaffold, `public/` with favicon, apple-touch and OG placeholders, `scripts/og-image`, a README with a build checklist and the deployment block, a DOM/behaviour/asset parity harness |
| `api` | `mamba-cookout` | `server.mamba`, `app.mamba` (`createApp options`), `config.mamba` (a typed `struct Config` from the environment with a default for every value), `lib/store.mamba` (an in-memory, Mongoose-shaped data layer), `lib/errors.mamba`, `models/`, `controllers/` with a resource-router factory, `views/` (MambaView pages), `tdd/` driven by supertest, JWT auth with bcrypt passwords |
| `fullstack` | `mamba-goat-cafe` | the API shape above plus `src/` (one `.mamba` per React component and page, built with [Decision](/docs/fancy/decision/), react-router, SCSS modules, webpack through `tools/mamba-loader.js`), `seed.mamba`, `MONGO_URI` switch between the in-memory store and real Mongoose, a Playwright end-to-end spec |

Every template ships the same five commands:

| Command | What it does |
|---|---|
| `npm start` | `mamba server.mamba` |
| `npm run dev` | the same under `node --watch` (restarts when a loaded `.mamba` file changes) |
| `npm test`, `npm run test:peg`, `npm run test:strict` | Jest; the same suite under the fallback parser; the same with the type checker in error mode ([Testing with Jest](/docs/hard-parts/testing-with-jest/)) |
| `npm run check` | every `.mamba` file compiles strictly under both parsers to identical JavaScript |
| `npm run smoke` | boots the real server, hits it over HTTP, stops it |

The planned generator's prompts: `static` asks for name, title, port, subdomain, music yes/no, gate yes/no; `api` for name, port and a list of resources (a model, a router and a spec per resource); `fullstack` for name, port, Mongo or in-memory, auth yes/no. Each template is kept in sync by a test that regenerates the reference from the template and diffs.

Until it ships, `mamba init my-app` writes the smallest working project: `package.json` with the Jest transform, `src/index.mamba` (a `blueprint App`), `src/greeter.mamba`, `tdd/index.spec.mamba`, `.gitignore` and a README; `npm install && npm start && npm test` all work ([Command line](/docs/basics/command-line/)). The three reference repositories can be copied as templates by hand: they depend on the compiler as `"mambascript": "file:../mambascript"`, so put them next to a checkout or change that line to `"^2.0.0"`.

## Examples

```mamba
struct Config
  port :: Int
  secret :: String
  allowedBuilds :: String[]
  banner :: String

env = process.env

splitList = (value :: String) :: String[] ->
  value.split(',').map((part) -> part.trim()).filter (part) -> part.length > 0

config :: Config =
  port: parseInt (env.PORT orElse '3000'), 10
  secret: env.SECRET orElse 'change-me'
  allowedBuilds: splitList (env.ALLOWED_BUILDS orElse '2022.8.12,dev')
  banner: 'Welcome to the Cookout API, MambaScript 2.0 edition'

present config.port, config.allowedBuilds
complain 'SECRET is the development default; set it before deploying' if config.secret is 'change-me'
share config
```
Prints `3000 [ '2022.8.12', 'dev' ]` and complains about the default secret on the error channel. The `api` template's `config.mamba`: every setting has a fallback so the tests and `npm start` work with no `.env` at all, and `struct Config` ([Structs and types](/docs/basics/structs-and-types/)) makes a typo in a setting name a compile-time error under `--strict`.

```mamba
grab {MambaView} from 'mambascript'

content =
  title: 'Night Owls'
  links: [{href: '#about', text: 'About'}, {href: '#shop', text: 'Shop'}]

page = ->
  doctype 5
  html lang: 'en', ->
    head ->
      meta charset: 'utf-8'
      title content.title
    body ->
      nav ->
        forEvery link in content.links
          a href: link.href, link.text
        return
      main '#top', -> h1 content.title

render = -> MambaView.render page, {}, {hardcode: {content}}

html = render()
present html.length
present html.indexOf('<nav><a href="#about">About</a><a href="#shop">Shop</a></nav>') > 0
share {render}
```
Prints `215` and `true`. A `static` page: the repeated content lives in one record, the template reads it, and `render` is what the build calls to write `public/index.html` ([MambaView hardcode](/docs/fancy/mambaview-hardcode/) for why the record is handed in rather than closed over).

```mamba fragment
# server.mamba in the static template: public/ with cache headers, SPA fallback
grab express from 'express'
grab path from 'path'

app = express()
PORT = process.env.PORT or 3000
PUBLIC = path.join __dirname, 'public'

longCacheForImages = (res, filePath) ->
  if filePath.endsWith('.png') or filePath.endsWith('.jpg')
    res.setHeader 'Cache-Control', 'public, max-age=86400'
  return

app.use express.static PUBLIC, {maxAge: '1h', setHeaders: longCacheForImages}

app.use (req, res) ->
  ext = path.extname req.path
  return res.status(404).end() if ext and ext isnt '.html'
  res.sendFile path.join PUBLIC, 'index.html'

app.listen PORT, ->
  present "running on http://localhost:#{PORT}"
```
Images are cached for a day and everything else for an hour; an unknown path without an extension gets the single page, a missing file gets a 404.

```mamba fragment
# controllers/resources.mamba in the api template: one router shape per resource
resourceRouter = (Model, options) -> (guards) ->
  options = options orElse {}
  router = express.Router()

  router.get '/list{/:count}{/:offset}', (req, res) ->
    {count, offset} = paging req.params
    rows = waitForIt Model.find({}).sort({_id: -1}).skip(offset).limit(count)
    res.json rows

  router.get '/read/:id', (req, res) ->
    row = waitForIt Model.findById req.params.id
    panic notFoundError "#{Model.modelName} #{req.params.id}" unless row exists
    res.json row

  router.post '/create', guards.auth, (req, res) ->
    created = waitForIt Model.create req.body
    res.status(201).json created

  router
```
A factory returns a router for any model, so adding a resource is one model file, one `app.use '/tables', resourceRouter(Table)(guards)` line and one spec; `waitForIt` makes each handler asynchronous without a keyword ([waitForIt](/docs/basics/waitforit/)).

```mamba fragment
# tdd/users.spec.mamba: the suite boots the app and hits every route with supertest
grab {api, reset, register, bearer} from './helpers/api'

beforeEach reset

describe 'users: reading', ->
  it 'lists newest first with paging and never leaks passwords', ->
    forEvery name in ['ann', 'bob', 'cat'] then waitForIt register name
    ann = waitForIt api().post('/login').send {username: 'ann', password: 'pw-ann-123'}
    page = waitForIt api().get('/users/list/2/1').set bearer ann.body.token
    expect(page.status).toBe 200
    expect((u.username forEvery u in page.body)).toEqual ['bob', 'ann']
    expect(page.body[0].password).toBeUndefined()
    return
```
Every test runs against the in-memory store, reset before each one, so the suite needs no database and finishes in seconds; the same file passes under `npm run test:peg` and `npm run test:strict`.

```bash
npm install            # links the compiler, installs Express, Jest, supertest
npm run check          # every .mamba: strict types, both parsers, identical JavaScript
npm test               # the suite
npm run smoke          # boots the server, curls /health, a login and a page, stops it
PORT=4100 npm start    # http://localhost:4100
```

## Where it breaks

**`create-mamba-app` is not on npm yet.** `npx create-mamba-app` and `mamba new` fail today. Use `mamba init` for a library or a script, or copy one of the three reference repositories and rename it; this page is marked draft until the generator ships and will then carry its real prompts and output.

**The reference repositories expect the compiler next door.** Their `package.json` says `"mambascript": "file:../mambascript"`, so `npm install` fails unless a checkout sits in the sibling directory. In a copy, change the line to `"mambascript": "^2.0.0"`.

**The client build must not need Node.** The static template compiles `client/*.mamba` with `--bare -s` and the build refuses any output that contains `require(`: a `grab` in a browser script is the usual cause. Keep browser code free of `grab`/`share`, or bundle it (the fullstack template does, through webpack and `mamba-loader`).

**A MambaView page cannot see the file around it.** The content record is handed in with `hardcode` and the shared layout the same way; a page that reads a top-level variable directly fails at render time with `is not defined` ([MambaView](/docs/basics/mambaview/)).

**Express 5 spells the catch-all `/{*splat}`.** The fullstack template's SPA fallback is `app.get '/{*splat}', …`; the Express 4 form `'*'` is an error in Express 5.

**A warning is a failure in `check`.** `npm run check` runs the type checker in error mode, so a type warning that `mamba app.mamba` merely printed stops the gate. Fix the type or annotate `Any` where the value really is anything ([Types in depth](/docs/hard-parts/types-in-depth/)).

**Without `MONGO_URI` the fullstack store starts empty every boot.** It seeds the menu itself; users and orders live until the process stops. Set `MONGO_URI` (and `SECRET`) to keep them.

## In the course

- 2.5 The Character Sheet Forge: Build and Deploy Your Landing Page (/learn/2-5-the-character-sheet-forge/)
- 4.3 The Listening Door: Create a server with Express (/learn/4-3-the-listening-door/)
- 4.8 The Courier: A RESTful API that returns JSON (/learn/4-8-the-courier/)
- 4.12 The Quest Slate: A React todo on your API, with JWT auth (/learn/4-12-the-quest-slate/)

## Go deeper

- MDN: Express/Node introduction — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs/Introduction
- Smooth MambaScript: 10 Modularity (/book/10-modularity/)
- Examples: MambaScript Cafe (/examples/mambascript-cafe/); Cookout API (/examples/cookout-api/); kingchrissy (/examples/kingchrissy/); Ecosystem: create-mamba-app (/ecosystem/create-mamba-app/); Bundlers (/ecosystem/bundlers/)
- Basics: Command line (/docs/basics/command-line/); Modules (/docs/basics/modules/); MambaView (/docs/basics/mambaview/); The Hard Parts: Testing with Jest (/docs/hard-parts/testing-with-jest/)
- Reference: Style guide, "Files and projects" (/docs/reference/style-guide/); Command line (/docs/reference/cli/)
