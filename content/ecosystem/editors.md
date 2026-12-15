---
title: Editors and agent integrations
section: ecosystem
description: Expand a MambaScript shortcut, check an edit, preview the JavaScript and read the compiler's messages.
---
# Editors and agent integrations

An editor grammar colours your code. A snippet saves you typing. A compiler check tells you whether the code compiles. Try all three on one small program.

## VS Code and compatible editors

In the Extensions view, search for `arthurbernierjr.language-mambascript` and install **MambaScript 2.0**. If your editor uses a different catalogue, use **Install from VSIX** with a reviewed copy of the extension from the publisher. Reload the editor if it asks.

Open a new file called `menu.mamba` beside the `hello.mamba` you made in [Session 1.1](/learn/1-1-welcome-to-the-new-world/), or in any project with MambaScript installed. Look for **MambaScript** in the status bar. If you see **Plain Text**, open **Change Language Mode** from the Command Palette and choose **MambaScript**.

### Try a shortcut

A snippet is a short pattern you can expand into code. Type `forwhen` and choose **Filtered loop with a named function** from the suggestions. If you don't see it, clear the line, choose **Insert Snippet** from the Command Palette and select the same snippet by name. Press Tab to move between editable parts. Keep the defaults and save.

```mamba
foods :: String[] = ['tea', 'coffee', 'juice']
printFood = (food :: String) -> present food
printFood food forEvery food in foods when food isnt 'coffee'
```

Read the last line aloud. Which drinks reach `printFood`? In a terminal in the same project, run the saved file.

```bash config
npx mamba --strict menu.mamba
```

Expect `tea` and `juice` on separate lines. Change only the word after `isnt` to `tea`. Leave the list alone. Predict the new output, save and run again. You should see `coffee` and `juice`. The `when` clause decides which items reach the function.

Two more shortcuts to try in fresh files are `typed` for a value with a type and `msmap` for changing each item in a list.

### Check an edit before you save

In an empty `.mamba` file, type `count :: Number = 'three'`. Choose **MambaScript: Check Current File** from the Command Palette. In **Problems**, select `MS2001` to jump to the mismatch. The quotes make `'three'` text. Replace it with `3` and check again. Editing clears the old message, so look for the new check's success message.

Choose **MambaScript: Preview Generated JavaScript** to read the result beside your source. Both commands in extension 2.0.3 use the bundled compiler on the current file, including unsaved edits. Neither runs your application.

## Check a saved program

To check the saved copy with the compiler installed in your project, run this from the same folder.

```bash config
npx mamba --strict -c -p menu.mamba
```

Look for the call to `printFood` in the generated JavaScript. The `-c` flag compiles the program and `-p` prints the result to standard output. You won't see the drinks printed one per line until you run the program. See the [command-line guide](/docs/basics/command-line/) for more ways to use the compiler.

## JSON diagnostics for editor authors

With `--json`, compiler messages go to standard error (stderr) as a JSON array. Keep them separate from the JavaScript on standard output (stdout). Choose fresh filenames for both streams because redirection replaces their contents.

```bash config
npx mamba --json --strict -c -p menu.mamba > menu-preview.js 2> diagnostics.json
```

A clean compile leaves `diagnostics.json` empty. Check for that before parsing JSON. To see an entry, add `count :: Number = 'three'` on a new line, save and run the command again. Look for `MS2001` and the line number. Change the value to `3` and repeat.

An editor should compile a temporary snapshot or the saved file and map each entry to the relevant document. Do not execute the user's application to lint it.

| Field | Meaning |
|---|---|
| `code` | Stable diagnostic identifier, such as `MS2001` |
| `kind` | Category, such as `TypeError` |
| `severity` | How to display it. The mismatch above is a `warning` by default and an `error` with `--strict` |
| `file` | Source filename |
| `line`, `column`, `endColumn` | One-based source positions. Subtract one for editors that count from zero |
| `headline` | Short explanation of the problem |
| `why` | Why the construct is invalid |
| `fix` | Suggested repair |
| `see` | Documentation link |

Allow for missing optional fields. The fast parser gives the most specific diagnostic. The PEG fallback may give a generic syntax message. Preserve the full explanation in a hover or details view.

A good integration cancels stale checks and only applies a result to the document version it checked. Compilation errors belong in the editor's Problems view. A compiler launch failure belongs in the integration's own status message.

## The MambaScript agent skill

The compiler repository includes `skills/mambascript/SKILL.md` and its supporting examples. Give an
AI editor access to that skill and the project checkout so it can follow the language's actual
rules. The skill favours readable sentence keywords, tests examples against the compiler and links
unusual forms back to the documentation.

The [style guide](/docs/reference/style-guide/) and [prompt packets](/prompts/) are readable without
an agent. Each packet includes the role, task, tone, purpose, output and constraints, plus a rubric
for checking the result. Compile the result and run the tests before you rely on it.

## Before relying on an integration

Open a `.mamba` file, check that its grammar is selected, and compile a short program. Then introduce
an error and confirm that the compiler reports its source position. If an editor claims inline
diagnostics, verify that its error disappears when you fix the file and that a stale result does
not come back after another edit.
