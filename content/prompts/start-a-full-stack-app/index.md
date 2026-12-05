---
title: Start a full-stack app
section: prompts
description: RTTPOC packet: Create a full-stack application shaped like `mamba-goat-cafe`: the API above plus a client written in MambaScript with Decision (React 18) or KofuJS when available, bundled with webpack and the MambaScript loader, served by the same Express server, with a client test suite.
---

# Start a full-stack app

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript full-stack developer, working in the repository <path>, with the MambaScript skill loaded.
Task: Create a full-stack application shaped like `mamba-goat-cafe`: the API above plus a client written in MambaScript with Decision (React 18) or KofuJS when available, bundled with webpack and the MambaScript loader, served by the same Express server, with a client test suite. <describe the specific thing to build here>
Tone: Calm, exact; explain the request flow once, then build.
Purpose: One repo that serves API and client, passes `npm test` on both sides, and builds with `npm run build`.
Output: The file tree, each file in full, the build and test commands and their output.
Constraints: The same style rules as the API packet; components are one `.mamba` each; SCSS stays SCSS; no inline JavaScript in templates.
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
