---
title: Start a static site
section: prompts
description: RTTPOC packet for building a static site from the minimal MambaScript starter.
---

# Start a static site

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript developer, working in the repository <path>, with the MambaScript skill loaded.
Task: Create a static site with `npx @codecomeup/create-mamba-app@2.0.2 --template static --yes <name>`. Build on its MambaView pages, shared layout, browser script, plain CSS and tests. Replace the starter screen with <describe your site here>.
Tone: Calm, exact, no filler; name files and commands.
Purpose: A site that builds with `npm run build`, runs with `npm start`, passes `node check.js` and `npm test`, and matches the brief visually at 390 / 834 / 1440.
Output: A file tree, each file in full, the commands to run, and the parity test results.
Constraints: Application source in MambaScript 2.0; keep the generated JavaScript build/test tooling; readable style guide (words over symbols, blueprints, forEvery, attempt/onFail); every Fancy-tier form carries its `# fancy:` comment; assets copied, never generated; no external network calls in the page.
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
