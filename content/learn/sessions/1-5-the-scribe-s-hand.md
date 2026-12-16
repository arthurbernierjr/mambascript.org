---
title: The Scribe's Hand
subtitle: The Shell as a Language, and the Setup Script You Can Read
hook: "Your dotfiles script knows one shell. What happens if the next machine uses another? Write a prediction, test it and build a setup script you can explain line by line."
read: 55
artifact: "A full setup.sh assembled from five small scripts and tested on a fresh clone of your dotfiles, plus a sixth experiment that shows the current branch in both shell prompts"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/command-line/
say:
  - "a variable is a name for a string; the dollar sign reads it, and double quotes keep it in one piece"
  - "the opening bracket is a command, so it needs spaces around it, and its exit status is the whole point"
  - "predict, run, compare: a line you predicted wrong once is a line you understand now"
---

## The hook

[Last session](/learn/1-4-guild-sync/) ended with a repository on the internet and a `setup.sh` inside it that is seven lines long. You can read all seven. There is a longer version of that script, the one that prepares a practice copy for your login shell, copies your editor settings to the right folder, and installs every extension in your list, and it is about fifty lines. If you had copied it last session you would have run something you could not read, which is the one habit this path refuses to teach. So the long script waited for today.

Today the shell stops being a list of commands and becomes a small language. It has variables, a way to ask a question and act on the answer, a way to choose between several answers, a way to repeat one action for every line of a file, and a way to name a few lines and call them later. That is five ideas, and six miniatures, because the question gets two scripts: one asks about a file and one asks about a command. Each miniature is three or four lines, you write down what it will print before you run it, you run it, and you compare. By the end, the fifty-line script is five of those miniatures stapled together, the sixth lives in your rc files, and you will have proven the script on a fresh clone of your own repository.

> *The scribe did not write the spell. The scribe wrote the instructions for casting it, one line at a time, in a hand so plain that a stranger could follow them in the dark. The adventurer watched the scribe test every line on a scrap before it went into the book. "Why not write it all at once?" "Because the book will be read by someone who cannot ask me what I meant."*

**Use the right terminal.** Run the simulator boxes here. They start fresh each time, and their pretend GitHub, global settings and key commands stay here. The simulator can read one command at a time. It can show you the inputs to a loop, but the loop itself, `if`, `case` and functions need your own terminal. The numbered lab collects the local steps in order.

## The idea

A shell script is a text file of commands that the shell reads top to bottom, exactly as if you had typed them. Session 1.2 gave you the shebang, `chmod +x`, `$(...)`, the arrows, and `&&`. Everything today is one of five additions to that, and every one of them is something you already do in English when you give instructions: name a thing, check a condition, choose between cases, repeat for each item, and give a routine a name.

Start with `mkdir -p ~/dev-environment-practice/shell && cd ~/dev-environment-practice/shell` and `touch predictions.txt`. For each miniature, write one line in that file **before** reading the answer. Run the example, then mark the prediction and explain any surprise. A wrong prediction gives you a specific line to investigate while the script is still small. If you work through the numbered lab as you read, tick off each experiment there once.

![](diagram:session-1-5/fig1-model)

### Variables: a name for a string

`RC=.zshrc` stores the text `.zshrc` under the name `RC`. No spaces around the `=`; `RC = .zshrc` is a command called `RC` with two arguments, and the shell will tell you it cannot find it. `$RC` reads the value back, and `"$RC"` reads it back as one word even if the value contains spaces, which is why every path in the full script is wrapped in double quotes. Single quotes stop the dollar sign from working at all, so `'$RC'` is the three characters `$`, `R`, `C`, and nothing else.

Check these two variables before you begin. `$HOME` is your home folder, the thing `~` expands to. `$SHELL` usually names your login shell, which can differ from the one running now. The box reports `/bin/bash`. Use `echo "$SHELL"` to predict what the script will choose on your machine. Session 1.1 had you print it; today the script reads it to make a decision. Two more matter inside a running script. `$0` is the name the script was started as, `./setup.sh` or `../dotfiles/setup.sh`, whatever you typed. `dirname` strips the last part of a path, so `dirname "$0"` is the folder the script lives in, written the way you typed it. `$(cd "$(dirname "$0")" && pwd)` turns that into an absolute path, and the `cd` inside `$(...)` happens in a copy of the shell, so it does not move you. That line is how the full script finds its own files no matter which folder you run it from.

The first miniature, `m1.sh`, three lines under the shebang:

```bash
#!/bin/bash
RC=.zshrc
echo "Your shell is $SHELL"
echo "I would copy $RC to $HOME/$RC"
```

Write your prediction: two lines, with your own shell path and your own home folder in them. Then run it in the box, which writes the file with `printf` because it has no editor, and watch one more thing afterwards: `echo "[$RC]"` prints empty brackets, because a variable set inside a script lives and dies with that script.

```bash term=variables
echo $HOME
echo $SHELL
printf '#!/bin/bash\nRC=.zshrc\necho "Your shell is $SHELL"\necho "I would copy $RC to $HOME/$RC"\n' > m1.sh
cat m1.sh
chmod +x m1.sh
./m1.sh
echo "[$RC]"
RC=.bashrc
echo "$RC"
echo '$RC'
FILE=~/$RC
echo $FILE
```

On your Mac the two lines of `./m1.sh` read `Your shell is /bin/zsh` and `I would copy .zshrc to /Users/YOU/.zshrc`. On Ubuntu or WSL, `/bin/bash` and `/home/YOU/.zshrc`. If your prediction had the right shape and the wrong folder, that is a pass: the shape is the lesson.

### The question: `if`, the bracket, and the short form

The shell's question is a command whose exit status is the answer. Every command returns a number when it finishes, zero for success and anything else for failure; `echo $?` prints the last one. `[ -f ~/.zshrc ]` is a command, spelled with an opening bracket, whose only job is to return zero if that path is an existing file and one if it is not. `-d` asks the same about a folder. The bracket is a command name, which is why it needs a space after it and a space before the closing `]`; glue it to `-f` and the shell goes looking for a program called `[-f`. Try this short form in your terminal.

```bash
[ -f ~/.zshrc ] && echo "found ~/.zshrc"
```

Read it as "if the file exists, announce it". `&&` runs the right side only when the left side succeeded. `||` is its mirror: `[ -f ~/.zshrc ] || echo "no rc file"` runs the right side only when the left side failed. In `a && b || c`, the shell runs `c` if either `a` or `b` fails. Use `if` when the choice should depend only on `a`. The long form says the same sentence with room for more than one command on each side:

```bash
#!/bin/bash
if [ -f ~/.zshrc ]; then
  echo "found ~/.zshrc, would back it up"
else
  echo "no ~/.zshrc, nothing to back up"
fi
```

`if` runs the command after it, `then` begins what happens on zero, `else` begins what happens otherwise, and `fi` is `if` backwards, closing the block. The semicolon after `]` is only there because `then` is on the same line; put `then` on its own line and the semicolon goes away. That is `m2.sh`. Predict which of the two lines prints on your machine, then prove the short form in the box, where there is a `.bashrc` and no `.zshrc`:

```bash term=guard
ls -a ~ | grep rc
[ -f ~/.bashrc ] && echo "found .bashrc"
[ -f ~/.zshrc ] && echo "found .zshrc"
[ -f ~/.zshrc ] && echo "found .zshrc" || echo "no .zshrc"
[ -d ~/projects ] && echo "projects exists"
echo $?
[ -d ~/projects/nope ] || echo "no such folder"
[ -d ~/projects/nope ]
echo $?
```

The second file test, on line three, prints nothing. The test failed, so `&&` skipped the `echo`. Line four fills the silence with the `||` side. The two `echo $?` lines show the number underneath: `0` after a test that passed, `1` after one that failed. The long form on your machine prints exactly one of its two sentences, the first on a Mac that has a `.zshrc`, the second on a fresh Ubuntu. Write that down before you run it.

### The choice: `case` on `$SHELL`

When there are more than two answers, or when the answer is a pattern rather than a yes or no, the shell has `case`. It compares one string against a list of patterns, top to bottom, and runs the lines after the first pattern that matches.

```bash
#!/bin/bash
case "$SHELL" in
  */zsh) echo "zsh, so the rc file is .zshrc" ;;
  */bash) echo "bash, so the rc file is .bashrc" ;;
  *) echo "Unsupported shell" ;;
esac
```

`case "$SHELL" in` names the string. Each branch is a pattern, a closing parenthesis, the commands, and `;;`, two semicolons, which end the branch. `*/zsh` matches anything that ends in `/zsh`, so `/bin/zsh` and `/usr/local/bin/zsh` both land there. `*` alone matches everything, so it is the catch-all, and it goes last because the first match wins. `esac` is `case` backwards. That is `m3.sh`; predict which branch your machine takes. The box has no `case`, but it has the one input the `case` reads:

```bash term=which-shell
echo $SHELL
echo "$SHELL" | grep zsh
echo $?
echo "$SHELL" | grep bash
echo $?
```

![](checkpoint:which-shell)

`grep` with a word prints the line if it contains that word and returns zero, or prints nothing and returns one, so those two pairs are the two supported shells checked by hand: the simulator reports Bash and takes the second branch. In the full script the branch does not `echo`; it sets `RC`, and the rest of the script uses `$RC` without caring which shell picked it.

### The existence check: `command -v`

Before the script runs `code --install-extension` it asks whether `code` exists on this machine. `command -v code` prints the path of the `code` command and returns zero if there is one, or prints nothing and returns one. `which code` and `type code` answer the same question; `command -v` works in Bash and Zsh without a separate utility, so it is the one scripts use. The script does not want the path printed, only the yes or no, so it throws the output away: `> /dev/null` discards normal output, and `2>&1` sends error output to the same place as normal output, which here means away. Read `command -v code > /dev/null 2>&1` as "is there a `code` command, quietly".

```bash
#!/bin/bash
if command -v code > /dev/null 2>&1; then
  echo "code is here: $(command -v code)"
else
  echo "no code command, install extensions by hand"
fi
```

That is `m4.sh`, and `if` is exactly the shape from `m2.sh` with a different question inside it. Predict the line; on a machine where Session 1.1's install worked it is the first one, with a path such as `/usr/local/bin/code` or `/usr/bin/code`. The box knows `which` and `type`:

```bash term=which-shell-code
which code
echo $?
which zsh
type code
which code > /dev/null && echo "code is here"
which zsh > /dev/null || echo "no zsh on this machine"
```

`which zsh` prints nothing and returns one, because the box has no zsh, and the two one-liners at the end are the `if` and its `else` in the short form.

### The repeat: `while read` over a three-line file

The extension list is a file with one id per line. The script needs to run one command for each line. `while` repeats a block for as long as a command keeps succeeding, and `read` is the command: it takes one line from its input, stores it in a variable, and returns zero; at the end of the file it has nothing to read and returns one, and the loop stops.

```bash
#!/bin/bash
while IFS= read -r line; do
  echo "installing $line"
done < three.txt
```

Read it from the bottom. `< three.txt` feeds the file to the whole loop as its input, the same redirection that lets `wc -l < file` read from a file. `read -r line` takes the next line into `$line`; `-r` keeps backslashes literal, and `IFS=` in front keeps leading and trailing spaces, both habits that cost nothing and save an afternoon one day. `do` begins the body, `done` ends it. That is `m5.sh`, and `three.txt` is three extension ids. Predict the three lines it prints, in order. The box can build the file and show what the loop will see:

```bash term=three-lines
printf 'ritwickdey.LiveServer\neamodio.gitlens\npkief.material-icon-theme\n' > three.txt
cat three.txt
wc -l < three.txt
cat < three.txt
```

`wc -l` counts newline characters. Here every line ends with one, so you’ll see `3`. Check for `installing ritwickdey.LiveServer`, `installing eamodio.gitlens` and `installing pkief.material-icon-theme`, in that order. Now remove the final newline from a copy of the file and try again. `read` sets the variable but returns failure at the end of that last, unfinished line. The full script adds `|| [ -n "$extension" ]` so a nonempty final id still gets its turn. It skips blank lines and gives each installer its own empty input from `/dev/null` so it can’t eat the next id.

### The name: a function for the prompt

A function is a few lines with a name. Define it once, and the name becomes a command in that shell. The one you want is the branch for your prompt. `git branch --show-current` prints the current branch's name and nothing else; outside a repository it prints an error to the error stream, and `2>/dev/null` hides that so the prompt stays clean in folders that are not repositories.

```bash
git_branch() {
  git branch --show-current 2>/dev/null
}
```

`git_branch()` is the name with empty parentheses, the braces hold the body, and from then on typing `git_branch` runs it. This does not go in `setup.sh`. It goes in `.zshrc` and `.bashrc`, where it runs every time a terminal opens, and the prompt calls it every time it is drawn. Last session's prompt was a plain one so that the rc file had nothing in it you could not read; today the three prompt lines grow into these, zsh first and bash second:

```bash
git_branch() {
  git branch --show-current 2>/dev/null
}
setopt PROMPT_SUBST
PS1='%F{cyan}%~%F{yellow} $(git_branch)%f $ '
```

```bash
git_branch() {
  git branch --show-current 2>/dev/null
}
export PS1="\[\033[36m\]\w\[\033[33m\] \$(git_branch)\[\033[00m\] $ "
```

`setopt PROMPT_SUBST` tells zsh to re-run the `$(git_branch)` every time the prompt is drawn; bash does that on its own, which is why its version escapes the dollar sign with a backslash so the substitution happens late instead of once. Predict what your prompt looks like inside `~/dotfiles` and inside `~` after you `source` the file. The box has no functions and no zsh, but it has the body:

```bash term=branch-name
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
cd ~ && mkdir lantern && cd lantern && git init -q && echo "lit" > wick.txt && git add . && git commit -q -m "Light the lantern"
git branch
git checkout -q -b trim-the-wick
git branch
cd ~/Documents
git branch
git branch 2>/dev/null
echo "[$(git branch 2>/dev/null)]"
cd ~/lantern
echo "[$(git branch 2>/dev/null)]"
```

![](checkpoint:branch-name)

Inside the repository `git branch` lists the branches with a star on the current one; the page's Git does not know `--show-current`, so the box shows the list and your machine shows the single name. Outside, `git branch` prints `fatal: not a git repository` and `2>/dev/null` swallows it, which is the empty pair of brackets. That silence is what the prompt shows in `~`, and the name is what it shows in `~/dotfiles`.

What you should be able to draw on a napkin: a script is lines, top to bottom. A variable is a name for a string and `$` reads it. A test is a command whose exit status is the answer, `if` acts on it, and `&&` is the one-line `if`. `case` picks the first matching pattern. `while read` runs the body once per line of a file. A function gives lines a name. Every one of those is a thing you predicted and ran before it went into the script.

## The demonstration

One script, the full `setup.sh`, assembled from five of the six miniatures and run on a fresh clone of your own dotfiles. The sixth, the function, went into your rc files, and the script makes practice copies of those. The simulator rehearses the clone with its own short script; the full script runs on your machine, and that run is the demonstration.

Read the script before you run it. It refreshes the practice copy from Session 1.4, leaves your startup files alone and only copies editor settings when the destination is missing. Save any changes you made to the practice copy elsewhere first. Review your extension list. Each entry authorises an installation. Keep one id per line and save the file with LF line endings. `set -e` stops the script on a failed standalone command. If an install fails, check the last id, correct it and rerun. `exit 1` stops explicitly on an unsupported shell.

```bash
#!/bin/bash
# ================================
# Dev Environment Setup Script
# Aria's Dotfiles
# ================================
set -e

echo "=== Starting Dev Environment Setup ==="
echo ""

echo "Creating projects directory..."
mkdir -p ~/projects

echo "Copying practice shell configuration..."
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Pick the rc file for the configured login shell.
case "$SHELL" in
  */zsh) RC=.zshrc ;;
  */bash) RC=.bashrc ;;
  *) echo "Unsupported shell" >&2; exit 1 ;;
esac
if [ -L "$HOME/$RC.practice" ] || [ -d "$HOME/$RC.practice" ]; then
  echo "Check the practice path before copying." >&2
  exit 1
fi
if [ -e "$HOME/$RC.practice" ]; then
  echo "Replacing practice copy of $RC"
fi
cp "$SCRIPT_DIR/$RC" "$HOME/$RC.practice"
echo "Practice copy ready: ~/$RC.practice"

echo "Copying VS Code settings..."
VSCODE_DIR="$HOME/Library/Application Support/Code/User"
[ -d "$HOME/.config/Code/User" ] && VSCODE_DIR="$HOME/.config/Code/User"
if [ -d "$VSCODE_DIR" ] && [ ! -e "$VSCODE_DIR/settings.json" ] && [ ! -L "$VSCODE_DIR/settings.json" ]; then
  cp "$SCRIPT_DIR/vscode/settings.json" "$VSCODE_DIR/settings.json"
  echo "VS Code settings updated."
else
  echo "Settings already exist or directory not found. Skipping."
  echo "(On WSL, VS Code keeps settings on the Windows side: review and merge vscode/settings.json by hand via File > Preferences > Settings > Open Settings (JSON).)"
fi

echo "Installing VS Code extensions..."
if command -v code > /dev/null 2>&1; then
  while IFS= read -r extension || [ -n "$extension" ]; do
    [ -n "$extension" ] || continue
    code --install-extension "$extension" < /dev/null
  done < "$SCRIPT_DIR/vscode/extensions.txt"
  echo "Extensions installed."
else
  echo "VS Code CLI not found. Install extensions manually from vscode/extensions.txt"
fi

echo ""
echo "=== Setup Complete ==="
echo "Review the practice copy, then source it in your terminal."
echo "Welcome to the new world."
```

Read it with the miniatures beside it. The first block is Session 1.2: `echo` and `mkdir -p`, the same two lines the short script had. `SCRIPT_DIR` is the variables miniature's last idea: the folder the script lives in, absolute, so `"$SCRIPT_DIR/$RC"` is a real path whether you ran it from `~/dotfiles` or from `~`. The `case` is `m3.sh` with `RC=` where the `echo` was. If neither Bash nor Zsh matches, it stops with a message. The `if` borrows the file check from `m2.sh`. Here `-e` detects an existing practice copy before we refresh it. Your normal startup file stays separate. The `-L` test detects a symbolic link, a path that points somewhere else. The guard stops if the practice path is a link or directory. In the loop, `continue` jumps straight to the next line.

The VS Code block is one short form and one long one. `VSCODE_DIR` starts as the Mac path. The `[ -d ... ] &&` line is the one-line `if`: it switches paths only if `$HOME/.config/Code/User` exists. WSL often keeps settings on the Windows side instead. Then the longer `if` checks that the directory exists and that `settings.json` is absent before copying, and the quotes around the variable matter here because the Mac path has a space in `Application Support`. The last block is `m4.sh` wrapped around `m5.sh`: ask whether `code` exists quietly, and if it does, loop over the extension list, one `code --install-extension` per line. If it does not, say so and move on, because a script that stops halfway leaves a machine half set up.

A fresh clone answers a surprisingly useful question. Did everything the script depends on actually make it into Git? It shares your machine’s installed tools and settings, but it gets only the files you pushed. Start with this shorter rehearsal on the page.

```bash term=fresh-clone
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
ssh-keygen -t ed25519 -C "aria@example.com" -N "" -f ~/.ssh/id_ed25519 > /dev/null && gh auth login > /dev/null && gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop" > /dev/null
# last session's dotfiles, rebuilt in one save
cd ~ && mkdir dotfiles && cd dotfiles && git init -q
printf '# shell config\nalias gs="git status"\nalias gl="git log --oneline --graph"\nmkdir -p ~/projects\necho "Welcome back, $(whoami)."\n' > .zshrc
cp .zshrc .bashrc
mkdir -p vscode && printf 'ritwickdey.LiveServer\neamodio.gitlens\npkief.material-icon-theme\n' > vscode/extensions.txt
printf '#!/bin/bash\necho "=== Starting Dev Environment Setup ==="\nmkdir -p ~/projects\n[ -e ~/.zshrc.practice ] && exit 1\ncp .zshrc ~/.zshrc.practice || exit 1\necho "Practice shell config copied."\necho "=== Setup Complete ==="\n' > setup.sh
chmod +x setup.sh
printf '# Dotfiles\n' > README.md
git add . && git commit -q -m "Dotfiles with the short setup script"
gh repo create dotfiles --private --source=. --remote=origin --push
# the fresh clone: a second copy, as a new machine would get it
cd ~ && git clone git@github.com:adventurer-dev/dotfiles.git fresh-check
cd fresh-check
ls -la
ls -la ~ | grep rc
bash setup.sh
ls -la ~ | grep rc
source ~/.zshrc.practice
gs
cd ~
```

Watch the two directory listings. The box starts with `.bashrc`. The script adds `.zshrc.practice`. Once you load that copy, `gs` reports the clone’s branch and upstream. The box uses `bash setup.sh` because its pretend Git loses the executable bit. Real Git remembers it. In your own clone, `test -x setup.sh && echo executable` proves you can run it. Other permission bits can vary.

On your machine, compare the practice copy with the file in the fresh clone in step 11. Load only the file for your current shell. To keep these settings across sessions, review the aliases and prompt and merge just the lines you want into your own startup file. Keep private settings on your machine.

## Where it breaks

![](diagram:session-1-5/fig2-diagnosis)

Everything in this box is wrong on purpose. Read each message before the paragraph under it.

```bash term=broken may-fail
[-f ~/.bashrc ] && echo "found it"
[ -f ~/.bashrc] && echo "found it"
[ -f ~/.bashrc ] && echo "found it"
printf '#!/bin/bash\necho "running as a script"\n' > setup.sh
./setup.sh
ls -la setup.sh
chmod +x setup.sh
ls -la setup.sh
./setup.sh
sh setup.sh
```

### `[-f: command not found`, or `[: missing ']'`

The bracket is a command, and the shell splits commands on spaces. `[-f` is one word, so the shell looks for a program with that name and reports that there is none. `~/.bashrc]` is one word too, so the `[` command runs, never sees its closing bracket, and says so. Both are the same mistake from two sides. The fix is mechanical: a space after `[`, a space before `]`, every time. When a script fails on a line with a test in it, look at the brackets before you look at anything else; the third line in the box is the same test with the spaces in place, and it passes.

### `syntax error near unexpected token ')'`

You wrote a `case` and left the `;;` off the end of a branch. The shell reads the next branch's pattern, reaches its `)`, and has no idea why there is a closing parenthesis in the middle of a command. The message names the line of the branch after the one you broke, which sends people fixing the wrong line; the missing `;;` is on the line above the one the message names. The same shape of message with `fi` or `done` in it means an `if` or a `while` was never closed. Count the openers and the closers: every `if` has a `fi`, every `case` an `esac`, every `do` a `done`, every branch a `;;`. The box cannot stage this one, because its shell has no `case`; on your machine, delete one `;;` from `m3.sh`, run it, read the line number, and put it back.

### `Permission denied`, and the script that runs under the wrong shell

`./setup.sh` answered `bash: ./setup.sh: Permission denied`. The file exists and bash found it; it is not marked executable, so the operating system refuses to start it. `ls -la` shows `-rw-r--r--`, no `x` anywhere. `chmod +x setup.sh` adds it, `ls -la` shows `-rwxr-xr-x`, and the same command runs. Git stores that bit, so a `chmod +x` committed once survives every clone.

`sh setup.sh` is the quieter cousin. It runs, so nobody notices, but it ignores the shebang: you named the shell on the command line, and on Ubuntu and WSL `sh` is a different program called dash, not bash. This script survives it because every line in it is plain enough for both. Add one bash-only line and it stops surviving. The common one is `source ~/$RC` at the bottom, added so the aliases load; dash answers `setup.sh: 44: source: not found`, and under bash it runs and changes nothing in your terminal, because a script is a child shell and cannot reach into the one you are typing in. Keep `source` out of the script, run the script as `./setup.sh` so the shebang chooses bash, and `source` the rc file yourself afterwards. The miniature that shows the difference is one line: `echo "[$BASH_VERSION]"` in a script prints a version under `./` and empty brackets under `sh` on Ubuntu.

## Your turn

Everything from here is on your machine. Make a scratch folder inside the practice tree from Session 1.1, and keep a predictions file in it; write one prediction for each of the six miniatures. If you’ve already tried a miniature, check your notes and move on.

1. `mkdir -p ~/dev-environment-practice/shell && cd ~/dev-environment-practice/shell`, then `touch predictions.txt`. `pwd` prints `/Users/YOU/dev-environment-practice/shell` or `/home/YOU/dev-environment-practice/shell`.
2. `code m1.sh`, type the variables miniature, then `echo "m1: two lines, my shell path and my home folder" >> predictions.txt`. `chmod +x m1.sh && ./m1.sh` prints `Your shell is /bin/zsh` (or `/bin/bash`) and `I would copy .zshrc to /Users/YOU/.zshrc` (or `/home/YOU/.zshrc`). `echo "[$RC]"` prints `[]`.
3. `code m2.sh`, the `if` miniature. Write which sentence you expect into `predictions.txt`. `chmod +x m2.sh && ./m2.sh` prints `found ~/.zshrc, would back it up` if `~/.zshrc` exists, and `no ~/.zshrc, nothing to back up` otherwise. Then the short form at the prompt: `[ -f ~/.zshrc ] && echo yes || echo no` prints the matching word.
4. `code m3.sh`, the `case` miniature. Predict the branch. `chmod +x m3.sh && ./m3.sh` prints `zsh, so the rc file is .zshrc` when `$SHELL` ends in `/zsh` and `bash, so the rc file is .bashrc` when it ends in `/bash`. Delete the first `;;`, run it, and read `syntax error near unexpected token ')'` with its line number; put the `;;` back.
5. `code m4.sh`, the `command -v` miniature. Predict. `chmod +x m4.sh && ./m4.sh` prints `code is here: /usr/local/bin/code` (the path varies; `/usr/bin/code` on Ubuntu). If it prints `no code command`, Session 1.1's `code` command is not on your PATH, and that is worth fixing now rather than in Unit 2.
6. `printf 'ritwickdey.LiveServer\neamodio.gitlens\npkief.material-icon-theme\n' > three.txt`, then `code m5.sh`, the loop. Predict three lines. `chmod +x m5.sh && ./m5.sh` prints `installing ritwickdey.LiveServer`, `installing eamodio.gitlens`, `installing pkief.material-icon-theme`.
7. Run `cd ~/dotfiles && git status`. On a clean `main`, run `git pull --ff-only`. If there are no new commits, expect `Already up to date.` `code .zshrc` and `code .bashrc`: replace the plain prompt lines in each with the `git_branch` function and the prompt that calls it, zsh syntax in one file and bash syntax in the other. Write the sixth prediction, `echo "m6: main in the prompt inside ~/dotfiles, nothing in ~" >> ~/dev-environment-practice/shell/predictions.txt`. Load the reviewed file directly with `source ./.zshrc` (or `source ./.bashrc` in Bash). The prompt reads `~/dotfiles main $`. `cd ~` and the branch disappears from it. Return to the repository with `cd ~/dotfiles`, then commit: `git commit -am "Add git_branch to the prompt"`. Stay here for the next step; this is the repository that owns `setup.sh`.
8. If you took the stretch challenge in 1.4, save your custom prompt and installer outside the repository first. Compare them with the script below before bringing back your changes. Run `code setup.sh` and replace the short script with the full one from the demonstration, read line by line. Check `test -x setup.sh && echo executable`. If it stays quiet, run `chmod +x setup.sh`. Update the Quick start in your README to explain the shell choice, practice copy and editor changes.
9. Run `./setup.sh`. Look for `Practice copy ready: ~/.zshrc.practice` on Zsh or `Practice copy ready: ~/.bashrc.practice` on Bash. Inspect the editor settings and extension messages. If the script reaches its welcome line, review the practice copy and run `source ~/.zshrc.practice` or `source ~/.bashrc.practice` as appropriate.
10. Review `git diff`, then push the two commits. `git add setup.sh README.md && git commit -m "Add the full setup script" && git push` prints the `main -> main` line from last session.
11. Pick an unused folder name and replace `YOU` with your username. Run `cd ~ && git clone git@github.com:YOU/dotfiles.git fresh-check && cd fresh-check`. Verify `pwd`, `git status` and `test -x setup.sh && echo executable`. Run `./setup.sh`. Expect the practice copy to be replaced. Settings copied in step 9 will now be skipped. Run `diff .bashrc ~/.bashrc.practice` for Bash or `diff .zshrc ~/.zshrc.practice` for Zsh. Silence and `echo $?` reporting zero mean the files match. Return to `~/dotfiles`. Keep the clone until you are sure it holds no unique work.
12. `code --list-extensions | grep -i liveserver` prints `ritwickdey.LiveServer`. That one line is what Session 2.1 checks first.

Go back through `predictions.txt` and mark each line right or wrong. Wrong ones are the ones to reread above; right ones are the constructs you own.

## The quest

![](diagram:session-1-5/fig3-evidence)

One deliverable: the full `setup.sh` in `github.com/YOU/dotfiles`, committed and pushed, run once on a fresh clone, with the `git_branch` function and the branch-aware prompt in both rc files. Evidence:

- `git log --oneline` in `~/dotfiles` shows `Add the full setup script` and `Add git_branch to the prompt` above last session's commits, and `origin/main` on the top one.
- `test -x setup.sh && echo executable` prints `executable`. Open the pushed script and point out the shell choice, file checks, CLI check and loop.
- A screenshot, `prompt-with-branch.png`, of your terminal in `~/dotfiles` with `main` in the prompt and, below it, `cd ~` with no branch shown. Keep it in your practice folder and crop out private details before sharing.
- `~/dev-environment-practice/shell/predictions.txt` with six lines, each marked right or wrong by hand.
- `ls -d ~/projects` prints the folder, and `code --list-extensions` lists every id in `vscode/extensions.txt`.

Paste the repository URL into your journal under the one from last session. It is the same repository, and the setup script in it is now one you can defend line by line.

## Side quests

Find the print option in the MambaScript command-line guide. Return to `cd ~/projects/mamba-toolcheck` and predict which stream carries the compiled greeting. Try `npx mamba -c -p hello.mamba > ~/dev-environment-practice/shell/greeting.js` using an unused output name. Open the file. How does its content differ from the output of `npx mamba hello.mamba`?

## Before next session

Start each session with `git status`. Pull on a clean branch and push reviewed commits. Try a folder outside Git to watch the branch disappear. In a new shell you’ll need to load your practice copy again unless you’ve merged the prompt into your startup file.

Read the GNU manual's page on [conditional constructs](https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html) once, slowly, for ten minutes. You will meet `elif` and the double-bracket `[[` there; neither is in your script, and now you can tell why they are not needed yet. Then spend ten minutes in someone else's dotfiles from the awesome-dotfiles list, reading only the setup script, and count how many of its lines are the six shapes from today. Most of them will be.

Take two things into Unit 2. Your script prepared `~/projects`. Inside it, [Session 2.1](/learn/2-1-the-skeleton-frame/) creates `html-css-foundations` beside the toolcheck folder. And `code --list-extensions | grep -i liveserver` should find Live Server, the tool that will put your first page in a browser.

Next time: Unit 2, The Skeleton Frame. HTML, the document every page starts with, and a repository under `~/projects` that holds every page of the unit. Nothing is left running between sessions; there is no server yet to stop. The scribe's book is written in a hand you can read.

> **Say:** "A variable is a name for a string; the dollar sign reads it, and double quotes keep it in one piece. The opening bracket is a command, so it needs spaces around it, and its exit status is the whole point. Predict, run, compare: a line you predicted wrong once is a line you understand now."

You wrote a script with a choice, a question and a loop, plus a prompt function in each shell configuration, and you knew what every line would do before it did it. That is the difference between copying a spell and writing one.
