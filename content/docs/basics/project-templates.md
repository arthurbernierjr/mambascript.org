---
title: Project templates
section: docs
tier: basics
description: The three starting shapes a MambaScript project comes in, a static site, an API and a full-stack app, what each one ships with, and how to begin one today.
sessions: [2.5, 4.3, 4.8, 4.12]
go-deeper: ["MDN: Express/Node introduction — https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs/Introduction", "Book: 10 Modularity"]
---
# Project templates

`@codecomeup/create-mamba-app` creates a working project with MambaScript source, scripts and tests. Use Node.js 22.11 or newer. Choose a small starting point, then add the features your application needs.

## Syntax

| Template | What you get |
|---|---|
| `static` | One MambaView page and shared layout, a browser counter, plain CSS, MambaScript branding and an Express preview server. The build produces static HTML and JavaScript. |
| `fullstack` | One React + Decision screen, a local counter and a greeting fetched from an Express endpoint. Includes webpack and plain CSS. |
| `api` | A resource API with authentication, request validation, tests and optional MongoDB support. Choose this for the additional backend scaffolding. |

For the [Kofu lessons](/learn/4-10-the-illusionist-s-primer/), follow the [Kofu starter setup](/ecosystem/kofujs/). The `fullstack` option above belongs to a different generator. It demonstrates how Decision connects a browser client to an API.

## Examples

Choose one command and a new, empty destination:

```bash
npx @codecomeup/create-mamba-app@2.0.2 --template static --yes my-site
npx @codecomeup/create-mamba-app@2.0.2 --template fullstack --yes my-app
npx @codecomeup/create-mamba-app@2.0.2 --template api --yes --resources notes,tags my-api
```

The generator installs dependencies unless you pass `--skip-install`. The command aliases are `create-mamba-app` and `mamba-new`. The compiler's separate `mamba init` command creates a small command-line project with a first test.

Enter the folder you created. Use `cd my-site` for the static starter or the following commands for the full-stack starter.

```bash
cd my-app
npm run dev
```

Open the URL printed by the server. Source changes rebuild or restart automatically; refresh the browser to see them. For a production build, run `npm run build`, then `npm start`. Static output can also be hosted directly from `public/`.

| Command | Purpose |
|---|---|
| `npm run build` | Generate static HTML/browser scripts or bundle the React client; the API template needs no build. |
| `npm start` | Start the server. Build the static or full-stack output first. |
| `npm run dev` | Watch source files and rebuild or restart as needed. |
| `npm test` | Run the generated project's tests. |
| `npm run test:peg` | Repeat tests using the fallback parser. |
| `npm run test:strict` | Repeat tests with strict type checking. |
| `npm run check` | Compile every MambaScript source strictly with both parsers and compare output. |
| `npm run smoke` | Start the server, exercise it over HTTP and stop it. |

### Static structure

Edit `pages/Index.mamba` for the page, `pages/Layout.mamba` for the shared document and `client/app.mamba` for browser interactions. `build.mamba` renders the pages and compiles the client. Replace `public/mamba.png` and change `public/styles.css` as your design develops. The starter's DOM tests exercise the counter.

### Full-stack structure

`src/index.mamba` mounts React. `src/App.mamba` owns the screen and counter; `src/api.mamba` fetches the greeting. `routes/api.mamba` handles `GET /api/hello`. `app-server.mamba` assembles Express, while `server.mamba` loads configuration and starts listening. Tests check the greeting, unknown API routes and failed client requests.

Add models, authentication and additional routes as separate application work. They are not included in this minimal shell.

### API structure

Use `--resources notes,tags` to generate resource routes and tests. `--mongo` enables the optional MongoDB dependency; `--no-mongo` uses the memory store. These options apply only to the API template. Its generated README describes the authentication and resource contracts. The generator writes a random signing key to ignored `.env`; `.env.example` contains no signing key. Memory data is lost when the process stops.

## Where it breaks

**Old flags:** `--music`, `--gate` and `--auth` are no longer supported. MongoDB and resource flags belong to the API template, not the full-stack shell. The commands here pin the scoped generator so you can repeat the same build.

**Build before starting:** the static server and full-stack server serve generated assets. Run `npm run build` first, or use `npm run dev`, which performs an initial build.

**Browser dependencies:** static browser scripts cannot use Node-only imports. Use the full-stack bundler when your client needs packages.

**MambaView scope:** pass outside values through template data, locals or hardcode; a template does not automatically inherit its surrounding file's variables. See [MambaView](/docs/basics/mambaview/).

**Strict checks:** a warning in normal compilation becomes a failure in `npm run check`. Correct the types before treating the project as ready.

## In the course

- [2.5 The Character Sheet Forge](/learn/2-5-the-character-sheet-forge/)
- [4.3 The Listening Door](/learn/4-3-the-listening-door/)
- [4.8 The Courier](/learn/4-8-the-courier/)
- [4.12 The Quest Slate](/learn/4-12-the-quest-slate/)

## Go deeper

- [create-mamba-app](/ecosystem/create-mamba-app/)
- [Command line](/docs/basics/command-line/)
- [Modules](/docs/basics/modules/)
- [Decision](/docs/fancy/decision/)
- [Testing with Jest](/docs/hard-parts/testing-with-jest/)
