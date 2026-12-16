---
title: Start a full-stack app
section: prompts
description: Build a Kofu page, connect a server action and test what a visitor sees when it succeeds or fails.
---

# Start a full-stack app

Pick a fresh directory name. Describe one click that should succeed and one input the server should reject. Copy the packet and replace the angle-bracket placeholders before you send it.

```text
Role: Build a Kofu application with me in <parent directory>.
Task: Run `npx @codecomeup/create-kofu-app@2.0.4 <name> --template fullstack`. Enter the new directory, run `npm install`, set PORT in a local .env and use `npm run dev`. Implement <page, click and expected result> and handle <rejection case>.
Tone: Explain the trip from the button to the server and back in plain language.
Purpose: The page shows a useful result on success and lets the visitor recover from a rejected action.
Output: Show the changed files, setup commands for installing dependencies and the test browser, and the actual output of `npm run build` and `npm test`. Include instructions to repeat the browser test.
Constraints: Write application code in MambaScript. Keep database access in server code. Export only intended actions from api/*.server.mamba. The starter has no test script. Add a browser test runner and a package.json test script that starts the app, checks both outcomes in the browser and stops the server.
```

## Rubric

| Check | Pass when |
|---|---|
| Build | `npm run build` produces server and browser output. |
| Action | A real click reaches the server and changes the visible page. |
| Recovery | The browser test exercises a rejected action and checks the message and recovery path. |
| Repeatability | After the documented setup in a new checkout, start with the server stopped. One `npm test` run verifies success and rejection in the browser and leaves the server stopped. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
