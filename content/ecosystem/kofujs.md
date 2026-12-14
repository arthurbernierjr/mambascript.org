---
title: Kofu development preview
section: ecosystem
status: development preview
description: Build a Kofu interface in MambaScript, share state between components and connect a Todo app to an API.
---

# Kofu

Kofu lets you describe a page in MambaScript and update it when the data changes. A component is a `blueprint` that inherits from `Komponent`. Its `present` method returns a description of the screen. Kofu can render that description as HTML on the server and connect the existing elements to their event handlers in the browser.

## Choose a starting point

- [Build a quest board](/learn/4-10-the-illusionist-s-primer/). Type into one row, delete another and check that your note stays with the right quest. This is why each row needs a stable key.
- [Share state between components](/learn/4-11-the-second-circle/). Update a record in one part of the screen and watch the other views respond.
- [Connect a Todo app to an API](/learn/4-12-the-quest-slate/). Sign in, save a task and reload the page to confirm that the server kept it. In this lesson, Express handles the API and MongoDB stores the records.

## Run the preview

The lessons use **Kofu 2.0.0-alpha.1**. You need the preview archive for these commands. The earlier public npm package uses a different API. Use Node.js 24 for the course.

Unzip the preview in a new directory. Keep the two tarballs together and open a terminal in that directory.

```bash
npm exec --yes --package=./create-kofu-app-2.0.0-alpha.1.tgz -- create-kofu-app hello --template fullstack --local .
cd hello
npm install
```

Set `PORT` to an available local port in the project's ignored `.env` file. Run `npm run dev` and open the address it prints. Change the greeting in `api/greeting.server.mamba`, wait for the build and refresh the page. To start with browser state alone, choose the `basic` template.

## Where the code belongs

| Import | Responsibility |
|---|---|
| `kofujs/core` | Define components and models. Mount a new page or hydrate one rendered by the server. |
| `kofujs/view` | Describe elements with functions such as `main`, `h1` and `button`. |
| `kofujs/router` | Match a URL, load page data and share state. |
| `kofujs/server` | Register actions and serve rendered pages. |

A loader's initial data can travel to the browser. Select the public fields the page needs. Keep database credentials and session secrets on the server. Check permissions in each server action, even when the interface hides its button.

## Which starter do I need?

Use `create-kofu-app` from the preview for a Kofu project. The separate [MambaScript project templates](/docs/basics/project-templates/) cover static sites, APIs and a Decision-based full-stack starter.
