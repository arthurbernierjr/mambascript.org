---
title: Kofu 2.0.2
section: ecosystem
status: 2.0.2
description: Build a Kofu interface in MambaScript, share state between components and connect a Todo app to an API.
---

# Kofu

Kofu lets you describe a page in MambaScript and update it when the data changes. A component is a `blueprint` that inherits from `Komponent`. Its `present` method returns a description of the screen. Kofu can render that description as HTML on the server and connect the existing elements to their event handlers in the browser.

## Choose a starting point

- [Build a quest board](/learn/4-10-the-illusionist-s-primer/). Type into one row, delete another and check that your note stays with the right quest. This is why each row needs a stable key.
- [Share state between components](/learn/4-11-the-second-circle/). Update a record in one part of the screen and watch the other views respond.
- [Connect a Todo app to an API](/learn/4-12-the-quest-slate/). Sign in, save a task and reload the page to confirm that the server kept it. In this lesson, Express handles the API and MongoDB stores the records.

## Build a working page

Use Node.js 24. In an empty parent folder, create a project that includes a server action. An action is a function the browser can ask the server to run.

```bash
npx @codecomeup/create-kofu-app@2.0.2 hello --template fullstack
cd hello
npm install
```

Set `PORT` to an available local port in the project's ignored `.env` file. Run `npm run dev` and open the address it prints. Choose **Say hello**. The heading should change to “Hello again.” In `api/greeting.server.mamba`, find the line beginning with `if input` inside `greet`. Replace its reply with “More coffee?” Keep the string quotes. Wait for the build, refresh, then choose **Say hello** again. If the heading stays the same, check that you edited the function body and that the build finished. To start with browser state alone, choose the `basic` template.

## Where the code belongs

| Import | Responsibility |
|---|---|
| `@codecomeup/kofu/core` | Define components and models. Mount a new page or hydrate one rendered by the server. |
| `@codecomeup/kofu/view` | Describe elements with functions such as `main`, `h1` and `button`. |
| `@codecomeup/kofu/router` | Match a URL, load page data and share state. |
| `@codecomeup/kofu/server` | Register actions and serve rendered pages. |

A loader's initial data can travel to the browser. Select the public fields the page needs. Keep database credentials and session secrets on the server. Check permissions in each server action, even when the interface hides its button.

## Which starter do I need?

Use [Kofu](https://kofu.codecomeup.com/) when you need a page, routes and server actions that work together. The separate [MambaScript project templates](/docs/basics/project-templates/) cover static sites, APIs and a Decision-based full-stack starter.
