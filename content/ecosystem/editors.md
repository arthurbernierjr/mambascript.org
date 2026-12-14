---
title: Editors and agent integrations
section: ecosystem
description: Check your MambaScript editor, expand a snippet and read compiler messages, including machine-readable output for integrations.
---
# Editors and agent integrations

The compiler is the authority on whether a program is valid. An editor grammar colours it, snippets
help you start it, and a diagnostics integration can underline the compiler's errors. Those are
separate capabilities.

## VS Code and compatible editors

Open a `.mamba` file and check that MambaScript appears as its language. In the Extensions view, search for `arthurbernierjr.language-mambascript`. If your editor uses a different catalog, use **Install from VSIX** with a reviewed copy of the extension from the publisher. Reload the editor if it asks.

A snippet is a short pattern you can expand into working code. In a blank MambaScript file, open **Insert Snippet** from the command palette. Choose **Filtered loop with a named function** (prefix `forwhen`). Use Tab to move between editable parts. Keep the initial values, save and run the file. Expect `tea` and `juice` on separate lines. Change only the word `coffee` following `isnt` to `tea` and predict the new list before you run it again. It should now print `coffee` and `juice` because `when` runs the function only for matches.

## Check a saved program

For a file named `app.mamba`, run this command from its folder with the compiler installed.

```bash config
mamba --strict -c -p app.mamba
```

That compiles without running the application, prints JavaScript on success and reports language
errors on failure. See the [CLI reference](/docs/reference/cli/) for compilation flags.

## JSON diagnostics for editor authors

`--json` writes the compiler's diagnostic data as a JSON array on **stderr**. Keep stderr separate
from compiled JavaScript on stdout:

```bash config
mamba --json --strict -c -p app.mamba > app.js 2> diagnostics.json
```

An editor should compile a temporary snapshot or the saved file, parse the diagnostic array,
and map each entry to the relevant document. Do not execute the user's application to lint it.
The diagnostic fields are:

| Field | Meaning |
|---|---|
| `code` | Stable diagnostic identifier, such as `MS1107` |
| `file` | Source filename |
| `line`, `column`, `endColumn` | Source location; convert the compiler's one-based positions for editors using zero-based positions |
| `headline` | Short explanation of the problem |
| `why` | Why the construct is invalid |
| `fix` | Suggested repair |
| `see` | Documentation link |

Treat missing optional fields and an empty stderr stream as normal cases. The fast parser gives
the most specific diagnostic; the PEG fallback may give a generic syntax message. Preserve the
full explanation in a hover or details view instead of showing only the code.

A good integration checks on save, cancels stale checks and only applies a result to the document
version it checked. Compilation errors belong in the editor's Problems view; a compiler launch
failure belongs in the integration's own status message.

## The MambaScript agent skill

The compiler repository includes `skills/mambascript/SKILL.md` and its supporting examples. Give an
AI editor access to that skill and the project checkout so it can follow the language's actual
rules. The skill favours readable sentence keywords, tests examples against the compiler and links
unusual forms back to the documentation.

The [style guide](/docs/reference/style-guide/) and [prompt packets](/prompts/) are readable without
an agent. Each packet includes the role, task, tone, purpose, output and constraints, plus a rubric
for checking the result. Compilation and tests are the evidence; plausible-looking syntax is not.

## Before relying on an integration

Open a `.mamba` file, check that its grammar is selected, and compile a short program. Then introduce
an error and confirm that the compiler reports its source position. If an editor claims inline
diagnostics, verify that its error disappears when you fix the file and that a stale result does
not come back after another edit.
