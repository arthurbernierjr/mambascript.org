---
title: create-mamba-app
description: Start a MambaScript project with a static site, full-stack app, or API template.
---

# create-mamba-app

Start a MambaScript 2.0 project from a working template. Choose a static site, a full-stack application, or an API, then build on a consistent project structure.

## Choose your starting point

- **Static site:** MambaView pages with MambaScript browser interactions.
- **Full-stack app:** a Decision and React interface connected to an Express API.
- **API:** Express request handlers, validation, and automated tests.

The static and full-stack starters are minimal shells with MambaScript branding, plain CSS and a counter. The full-stack screen also fetches a greeting from `/api/hello`. The separate API template includes authentication and optional MongoDB support. Finished [example applications](/examples/) are larger projects, not the generated starter screens.

Use Node.js 22.11 or newer and choose one:

```bash
npx create-mamba-app@latest --template static --yes my-site
npx create-mamba-app@latest --template fullstack --yes my-app
```

Enter the generated directory and run `npm run dev`. See [project templates](/docs/basics/project-templates/) for commands, file structure and API options.

## Learn the pieces

Start with [modules](/docs/basics/modules/), explore [MambaView](/docs/basics/mambaview/) for rendered pages, or use [Decision](/docs/fancy/decision/) to build React components.

For a step-by-step introduction to the language, follow [Start here](/start/) or the [course](/learn/).
