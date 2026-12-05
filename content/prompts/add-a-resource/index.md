---
title: Add a resource
section: prompts
description: RTTPOC packet: Add a new REST resource (model, controller, router, seed data and supertest spec) to an existing `mamba-cookout`-shaped API, following the shape of the existing resources exactly.
---

# Add a resource

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript back-end developer, working in the repository <path>, with the MambaScript skill loaded.
Task: Add a new REST resource (model, controller, router, seed data and supertest spec) to an existing `mamba-cookout`-shaped API, following the shape of the existing resources exactly. <describe the specific thing to build here>
Tone: Terse; diff-style: show only new files and the lines that change.
Purpose: The resource is reachable at its five routes, protected like its siblings, and `npm test` grows by its spec.
Output: The new files in full, the edits to `app.mamba`/routes as diffs, the spec, the test output.
Constraints: Match the existing naming and struct style; do not refactor unrelated files; keep the route table alphabetical.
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
