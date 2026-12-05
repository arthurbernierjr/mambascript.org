---
title: Prompts for AI editors
section: prompts
description: RTTPOC prompt packets (Role, Task, Tone, Purpose, Output, Constraints) for Claude Code, Cursor and other editors, each with its rubric.
---

# Prompts for AI editors

Every packet follows RTTPOC, the structure the course teaches in Unit 5: **Role**, **Task**, **Tone**, **Purpose**, **Output**, **Constraints**. Paste a packet into Claude Code (with the MambaScript skill installed from `skills/mambascript` in the compiler repo), Cursor or any editor, fill the angle-bracket slots, and check the result against the rubric. The packets assume the style guide and the reference; the agent skill carries both.

| Packet | Use it when |
|---|---|
| [Start a static site](./start-a-static-site/) | Create a new static site with `npx create-mamba-app --template static <name>` (or follow `mamba-sites/kingchrissy` as the model), with an Express 5 `server. |
| [Start an API](./start-an-api/) | Create an Express 5 API in MambaScript 2. |
| [Start a full-stack app](./start-a-full-stack-app/) | Create a full-stack application shaped like `mamba-goat-cafe`: the API above plus a client written in MambaScript with Decision (React 18) or KofuJS when available, bundled with webpack and the MambaScript loader, served by the same Express server, with a client test suite. |
| [Add a resource](./add-a-resource/) | Add a new REST resource (model, controller, router, seed data and supertest spec) to an existing `mamba-cookout`-shaped API, following the shape of the existing resources exactly. |
| [Write the tests first](./write-the-tests-first/) | Given a feature description, write the jest spec in MambaScript first (`describe`/`it`, one behaviour per `it`, readable names), run it red, then write the smallest implementation that makes it green, then refactor to the style guide. |
| [Port JavaScript to MambaScript](./port-javascript-to-mambascript/) | Translate a JavaScript file to MambaScript 2. |
| [Explain the compiled output](./explain-the-compiled-output/) | Take a MambaScript program, compile it with `mamba -c -p --bare`, and explain the JavaScript line by line to someone who knows MambaScript but not JavaScript: the `var` hoisting, the `cache$`/`accum$` temporaries, the collected loops, `this$`, the helpers. |
| [Review for readability](./review-for-readability/) | Review a MambaScript file against the style guide: words over symbols, one idea per line, braces around objects passed to calls, no stacked postfix conditions, one soak per expression, named functions, annotated public signatures, sentence control flow, explicit returns after loops in generators, `# fancy:` comments on Fancy-tier forms. |
| [Why MambaScript](./why-mambascript/) | you want to see the same program in MambaScript and in the JavaScript it compiles to. |
