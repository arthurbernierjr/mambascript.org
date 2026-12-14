---
title: create-mamba-app
description: Start a MambaScript project with a static site, full-stack app, or API template.
---

# create-mamba-app

Run `@codecomeup/create-mamba-app` to start a MambaScript 2.0 project from a working template. Choose a static site, a full-stack application, or an API, then build on a consistent project structure.

## Choose your starting point

- **Static site:** MambaView pages with MambaScript browser interactions.
- **Full-stack app:** a Decision and React interface connected to an Express API.
- **API:** Express request handlers, validation, and automated tests.

The static and full-stack starters are minimal shells with MambaScript branding, plain CSS and a counter. The full-stack screen also fetches a greeting from `/api/hello`. The separate API template includes authentication and optional MongoDB support. Finished [example applications](/examples/) are larger projects, not the generated starter screens.

Use Node.js 22.11 or newer and choose one:

```bash
npx @codecomeup/create-mamba-app@2.0.2 --template static --yes my-site
npx @codecomeup/create-mamba-app@2.0.2 --template fullstack --yes my-app
npx @codecomeup/create-mamba-app@2.0.2 --template api --yes --resources notes,tags my-api
```

Enter the generated directory and run `npm run dev`. See [project templates](/docs/basics/project-templates/) for commands, file structure and API options.

Looking for the [Kofu starter](/ecosystem/kofujs/)? Use `npx @codecomeup/create-kofu-app@2.0.2 my-app --template fullstack` in a new directory for that framework.

## Learn the pieces

Start with [modules](/docs/basics/modules/), explore [MambaView](/docs/basics/mambaview/) for rendered pages, or use [Decision](/docs/fancy/decision/) to build React components.

For a step-by-step introduction to the language, follow [Start here](/start/) or the [course](/learn/).
