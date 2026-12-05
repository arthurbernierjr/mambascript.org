---
title: Start an API
section: prompts
description: RTTPOC packet: Create an Express 5 API in MambaScript 2.
---

# Start an API

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript back-end developer, working in the repository <path>, with the MambaScript skill loaded.
Task: Create an Express 5 API in MambaScript 2.0 shaped like `mamba-cookout`: `server.mamba`, `app.mamba`, `config.mamba`, `lib/store.mamba` (in-memory Mongoose-shaped store with a `MONGO_URI` switch), `models/*.mamba` with structs, `controllers/*.mamba`, JWT auth, a resource router factory, and a supertest suite under `tdd/`. <describe the specific thing to build here>
Tone: Calm, exact; show the route table before the code.
Purpose: An API that starts with `npm start`, whose every route is covered by `npm test`, `npm run test:peg` and `npm run test:strict`, and whose files all pass `node check.js`.
Output: The route table, the file tree, each file in full, the test output.
Constraints: Typed public signatures (`(req, res) ->` handlers may stay untyped; models and services are typed); `attempt`/`onFail` around every await; no `.then` chains; one blueprint or concern per file; `share` at the bottom.
```

## Rubric

| Check | Pass when |
|---|---|
| Compiles | `node check.js` reports every file strict under both parsers with identical JavaScript |
| Tested | `npm test` is green; the new behaviour has its own `it` |
| Readable | no symbol where a word exists; no stacked postfix forms; braces around objects passed to calls |
| Fancy forms commented | every Fancy-tier form has a `# fancy: … (https://mambascript.org/docs/fancy/…)` line above it |
| Honest output | the agent shows the real command output, not a description of it |

## Related

The [style guide](/docs/reference/style-guide/), the [reference](/docs/reference/), and the course session that teaches prompting, 5.2 Advanced Incantations.
