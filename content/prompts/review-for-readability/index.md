---
title: Review for readability
section: prompts
description: RTTPOC packet: Review a MambaScript file against the style guide: words over symbols, one idea per line, braces around objects passed to calls, no stacked postfix conditions, one soak per expression, named functions, annotated public signatures, sentence control flow, explicit returns after loops in generators, `# fancy:` comments on Fancy-tier forms.
---

# Review for readability

Copy the packet, fill the slots in angle brackets, paste it into your editor's agent.

```text
Role: You are a MambaScript reviewer, working in the repository <path>, with the MambaScript skill loaded.
Task: Review a MambaScript file against the style guide: words over symbols, one idea per line, braces around objects passed to calls, no stacked postfix conditions, one soak per expression, named functions, annotated public signatures, sentence control flow, explicit returns after loops in generators, `# fancy:` comments on Fancy-tier forms. <describe the specific thing to build here>
Tone: Kind and specific; quote the line, show the rewrite.
Purpose: A list of findings ordered by how much each one hurts a first-time reader, each with a rewrite that compiles.
Output: Findings as a numbered list: line, what hurts, the rewrite; then the rewritten file.
Constraints: Do not change behaviour; do not add features; keep the author's structure; run `node check.js` on the rewrite.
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
