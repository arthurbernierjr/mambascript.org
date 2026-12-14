---
title: Start a full-stack app
section: prompts
description: RTTPOC packet: Create a Kofu application with an interactive page, a server action and an end-to-end test.
---

# Start a full-stack app

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript full-stack developer, working in the repository <path>, with the MambaScript skill loaded.
Task: Create a Kofu application with an interactive page, a server action and an end-to-end test. <describe the specific thing to build here>
Tone: Explain the request flow in plain language before making changes.
Purpose: One repo that serves API and client, passes `npm test` on both sides, and builds with `npm run build`.
Output: The file tree, each file in full, the build and test commands and their output.
Constraints: Start in a new directory with `npx @codecomeup/create-kofu-app@2.0.2 my-app --template fullstack`. Install dependencies. Write MambaScript only. Keep database access on the server. Test the visible result after a click and a rejected action.
```

## Rubric

| Check | Pass when |
|---|---|
| Compiles | `npm run build` creates server and browser output |
| Tested | `npm test` passes and includes checks of the new behavior |
| Readable | no symbol where a word exists; no stacked postfix forms; braces around objects passed to calls |
| Fancy forms commented | every Fancy-tier form has a `# fancy: … (https://mambascript.org/docs/fancy/…)` line above it |
| Honest output | the agent shows the real command output, not a description of it |

## Related

The [style guide](/docs/reference/style-guide/), the [reference](/docs/reference/), and the course session that teaches prompting, 5.2 Advanced Incantations.
