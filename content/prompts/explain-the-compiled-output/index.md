---
title: Explain the compiled output
section: prompts
description: Trace a MambaScript file through the compiler and predict how a small edit will change its JavaScript.
---

# Explain the compiled output

Choose an existing project with MambaScript installed locally. A short loop with a filter makes a good example. Copy the packet, replace `<project path>` with the project directory and replace `<file.mamba>` with an existing input filename relative to that directory.

```text
Role: Teach me how MambaScript becomes JavaScript. I can read MambaScript and I am learning JavaScript.
Task: Use the existing project at <project path> with MambaScript installed locally. From that directory run `npx mamba -c -p --bare <file.mamba>` using an existing input filename relative to the project. Leave all files unchanged.
Tone: Define each unfamiliar term when you first use it.
Purpose: I want to predict what the compiler will emit for a similar program.
Output: Show the command and the JavaScript it actually emitted. Number the steps, pairing each source expression with its generated code. Explain the purposes of declarations, temporary names, loops and helpers wherever they appear. Link the relevant reference entries.
Prediction: Describe a hypothetical input change. Ask which emitted JavaScript would change. End with a separate answer explaining the change and why it happens. Do not apply the edit.
If compilation fails: Show the command and actual diagnostic instead. Explain the reported location and what the message means, then stop. Omit the JavaScript and prediction.
```

## Rubric

The project must stay unchanged in either case. If compilation fails, a passing response gives the actual command and diagnostic and explains the reported location and message. Stop grading there.

After a successful compilation, use these checks.

| Check | Pass when |
|---|---|
| Faithful output | The command names my file and the JavaScript matches the compiler output. |
| Trace | I can point to the source expression behind each generated step. |
| Names | Each generated temporary or helper has a stated purpose in this file. |
| Prediction | The answer explains which part of the output would change and why. |

## Related

See the [style guide](/docs/reference/style-guide/), the [language reference](/docs/reference/) and [5.2 Advanced Incantations](/learn/5-2-advanced-incantations/).
