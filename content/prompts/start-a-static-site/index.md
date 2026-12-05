---
title: Start a static site
section: prompts
description: RTTPOC packet: Create a new static site with `npx create-mamba-app --template static <name>` (or follow `mamba-sites/kingchrissy` as the model), with an Express 5 `server.
---

# Start a static site

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript developer, working in the repository <path>, with the MambaScript skill loaded.
Task: Create a new static site with `npx create-mamba-app --template static <name>` (or follow `mamba-sites/kingchrissy` as the model), with an Express 5 `server.mamba`, MambaView page templates under `pages/`, page scripts under `client/` compiled with `mamba -c --bare` to `public/`, `styles.css`, the SOP asset layout and the jest parity harness. <describe the specific thing to build here>
Tone: Calm, exact, no filler; name files and commands.
Purpose: A site that runs with `npm start`, passes `node check.js` and `npm test`, and matches the brief visually at 390 / 834 / 1440.
Output: A file tree, each file in full, the commands to run, and the parity test results.
Constraints: MambaScript 2.0 only (no JavaScript files except compiled output); readable style guide (words over symbols, blueprints, forEvery, attempt/onFail); every Fancy-tier form carries its `# fancy:` comment; assets copied, never generated; no external network calls in the page.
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
