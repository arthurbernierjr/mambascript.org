---
title: Save Points and Respawns
subtitle: Git Init, Commit, Branch, Merge
hook: "Three hours of work, one careless edit, everything gone. In a game that never happens, because you saved before the boss. Git is the save system for your code: snapshots you can return to, timelines you can try things in, and a merge that joins the best of both."
read: 60
artifact: "Three repositories on your machine: explorers-journal turned into a Git repo, branch-quest with a conflict you created and resolved yourself, and quest-log with two branches merged into main and a history you can read with git log --oneline --graph"
diagrams:
  - fig1-three-states
  - fig2-commit-chain
  - fig3-branch-timelines
  - fig4-two-merges
  - fig5-conflict-markers
docs:
  - /docs/basics/project-templates/
say:
  - "a commit is a save point: a snapshot of the tracked files, named by its hash"
  - "modified, staged, committed: add moves a file into the waiting room, commit locks it in"
  - "a branch is a label on a commit; checkout moves you and rewrites the folder to match"
  - "merge joins two timelines; a conflict is git asking which lines you want"
  - "commit often and back up your repository; git status before and after everything"
---

## The hook

Plan a half hour for the Branch Quest and another 90 minutes to two hours for the Quest Log, in addition to the reading and your first journal commit. Each finished repository makes a good stopping point.

Here is the nightmare. You spend three hours on something. It works. You feel incredible. Then you make one small change and everything breaks, and when you try to undo it you cannot remember what you changed, so you undo a bit more, and now it is worse. The work is gone. Rage quit.

In a game that scenario does not exist. Why? Save points. You save before the boss fight. You die, you respawn at the save, you try again with what you learned. Nobody loses three hours in a game with a save system, and nobody should lose three hours of code.

> *The adventurer had learned this the hard way. One wrong turn in the catacombs, one trap, and a whole evening of mapping vanished with him. The second time he found a save crystal he pressed his palm to it before every door. He died just as often after that. It stopped mattering.*

Git gives you save points for your code. A team can use the same history to see how a project grew and why a particular line changed. It is also, for most beginners, the first tool that feels genuinely alien: a vocabulary of commits and branches and heads, output that seems to shout at you, a conflict that looks like the file has been vandalised. By the end of this session all of it will be ordinary. You’ll save your journal, recover a broken edit in the simulator, resolve a conflict on a character sheet and explain how the Quest Log joined two branches.

We are covering a lot: initialising a repo, staging, committing, the log, ignoring files, branching, merging, and resolving a conflict. Every one of those maps onto something you already understand. A commit is a save. A branch is an alternate timeline. A merge is combining timelines. A conflict is the game asking which version you want to keep. Hold on to those four sentences and the rest is spelling.

One more thing before we start, because it is the most common confusion of the whole unit. Git is not GitHub. Git is a program on your machine; it works with no internet, no account, no website. GitHub is a website that hosts Git repositories so other people can see them. Today is Git only. Your work stays on your machine. Next session, the Guild Sync, we go online.

## The idea

**The problem Git solves** has a name you have already seen: `final_project_v2_FINAL_actually_final_v3.docx`. That is version control done by hand, and it fails in exactly the ways you expect. Which version is the one that worked? What changed between v2 and FINAL? Who changed it? Git answers all of those by recording the versions you commit, who committed them and the message explaining each save. Teams use it so five people can work on the same project without overwriting each other; solo developers use it because the five people are you on Monday, you on Tuesday and you at two in the morning.

A few words of vocabulary, and then the two pictures that make them real. A **repository**, repo for short, is a project folder that Git is watching. A **commit** is a snapshot, a save point: a record of the staged version of each tracked file, with your name, the time and a message. The **staging area** is a waiting room where you choose which changes go into the next save. A **branch** is an alternate timeline, a way to work on something without touching the main line. A **merge** joins two timelines back into one.

**Follow a change through three states.** A new file starts out *untracked*. Once Git tracks it, edits are *modified* until you stage them with `git add`. The *staged* copy sits in the waiting room until `git commit` records it in a save point. If you edit the file again before committing, `git status` can show both staged and unstaged changes in that same file.

![](diagram:session-1-3/fig1-three-states)

Why a waiting room at all? Because a save should mean something. If you fixed a bug and also half-finished a new feature, you want two saves, not one with a vague message. The staging area lets you pick the bug fix, commit it with a message that says so, and leave the rest for the next commit. Check `git status` before using `git add .` because it stages changes throughout the current directory, including new files. The room is there for when you need it.

This also kills the second-biggest misconception: Git is not automatic. It does not save when you press Ctrl+S. Nothing is tracked until you `add` it and nothing is saved until you `commit` it. The upside is that every save is deliberate and has a message; the downside is that you have to remember to save. Save often. Small saves, each one doing one thing, with a message that says what and why.

**What a commit actually is.** A commit points to a snapshot of the tracked files and records the author, date, message and parent commits. A first commit has no parent, a normal save has one, and a merge can have two or more. Git computes an identifier called a **hash** from that information. You’ll often see a 40-character hash shortened to a unique prefix like `c076946`.

![](diagram:session-1-3/fig2-commit-chain)

Because every commit holds its parent's hash, commits form a chain, and the chain runs backwards: the newest commit knows the one before it, which knows the one before that, back to the very first, which has no parent and is marked `(root-commit)`. `git log` walks that chain and prints it newest first. A **branch** is nothing more than a label stuck on one commit, and **HEAD** is the label that says where you are standing. When you commit, the new save's parent is whatever HEAD pointed at, and the label you are on moves forward to the new save. That is all a branch is. Keep that picture; it makes everything in the second half of today obvious.

**Branches, then, are timelines.** You create one when you want to try something without risking the main line: a new feature, an experiment that might not work, a fix you are not sure about. For these exercises we’ll call the first branch `main`. `git branch` lists your branches with a star on the one you are on. `git branch name` creates one. `git checkout name` moves to it, and `git checkout -b name` creates and moves in one step. Newer Git also has `git switch name` and `git switch -c name`, which do the same jobs with a clearer name; both work, most tutorials still say `checkout`, use whichever you like. Switching branches updates tracked files to show a different timeline. Uncommitted edits can follow you or prevent the switch, so check `git status` first.

```text
main:     A --- B --- C
                       \
feature:                D --- E
```

Commits A, B and C are on `main`. You branched at C, made D and E on `feature`, and `main` has not moved. **Merging** brings a timeline back. If `main` has not moved since the fork, Git simply slides the `main` label forward to E; that is a *fast-forward*, no new commit needed. If both timelines moved, Git makes a *merge commit* with two parents that joins them. And if both timelines changed the same lines of the same file, Git stops, writes both versions into the file with markers around them, and asks you to choose. That is a *merge conflict*. It is not an error and nothing went wrong; it is the one decision a program cannot make for you.

Two more misconceptions to retire now. Deleting a branch after you merge it does not delete the commits: they are part of `main`'s history, and the branch was only a label. And you do not need to commit everything at once; you should not. Small, focused saves with clear messages are what make the log worth reading.

**Pick the name on your save.** A commit carries a name and email. The terminals below are disposable browser simulations. Their fictional settings belong there. On your own machine, check your existing identity inside the practice repository with `git config user.name` and `git config user.email`. Check what both commands print before making your first save. Already have a public name and a GitHub no-reply address? Set them inside the new repository with `git config --local user.name "Your public name"` and `git config --local user.email "your-no-reply-address"`, replacing both examples. Still waiting to meet GitHub in Session 1.4? Use `git config --local user.name "Aria"` and `git config --local user.email "aria@example.com"` for practice. These settings apply only here. Those practice commits will still say Aria if you share them later.

> **Say:** "A commit is a save point: a snapshot of the tracked files, named by its hash. Modified, staged, committed: add moves a file into the waiting room, commit locks it in. A branch is a label on a commit; checkout moves you and rewrites the folder to match. Merge joins two timelines; a conflict is Git asking which lines you want. Commit often and back up your repository."

## The demonstration

Use the simulator buttons for the walkthroughs. Leave the setup scripts in these boxes, especially the fictional identity commands. The real exercises begin under **Your turn**. Each box simulates Git, keeps its own repository and resets when you press Run again. Each box starts from a clean home, so the later ones rebuild the previous save in a line or two before continuing. Run each, read every line of output, then redo the parts that surprised you at the prompt.

**Walkthrough 0: who are you.** Identity first, because the first commit will refuse without it. `--global` means "for this user’s repositories unless a local setting overrides it"; the settings land in `~/.gitconfig`.

```bash term=identity
git --version
git config --global user.name "Aria the Adventurer"
git config --global user.email "aria@example.com"
git config --global init.defaultBranch main
git config --global --list
cat ~/.gitconfig
```

Keep the `--global` commands in the simulator. For a screenshot of your own work, check that only details you want to share are visible. Git records the configured author in each commit. Changing the setting later affects new commits, not history.

**Walkthrough 1: your first repo.** Make a folder, turn it into a repository, and watch two files travel through the three states one door at a time. Read every `git status` out loud; by the end of the box you should be able to predict each one before it prints.

```bash term=first-repo
# identity first (one line here; the identity terminal above shows the three commands)
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
cd ~
mkdir git-quest
cd git-quest
git init -b main
ls -la
git status
echo "# Git Quest" > README.md
echo "My first Git project. I am learning version control." >> README.md
echo "wooden-sword" > inventory.txt
echo "cloth-shirt" >> inventory.txt
echo "health-potion x3" >> inventory.txt
git status
git add README.md
git status
git add inventory.txt
git status
git commit -m "Initial commit: add README and inventory"
git status
git log
```

Four things to take from that box. `git init` made exactly one thing, a hidden `.git` folder, and that folder *is* the repository: every save you ever make lives inside it, and deleting it turns the project back into a plain folder. The first `git status` after you create files says *Untracked*, meaning Git can see them but has never been asked to care. After `git add README.md` the status splits into two sections, *Changes to be committed* for the file in the waiting room and *Untracked* for the one still outside; that is the three-states picture in text. And after the commit, `git status` says *nothing to commit, working tree clean*, which is the sentence you want to see before you stop work for the night. `git log` shows the save: the full hash, `(HEAD -> main)` saying this is where you stand, your name, the date, and the message indented underneath.

**Recover a single file in the first repo simulator.** Stay at the prompt in Walkthrough 1. Pressing Run again resets this box. Keep this experiment in the simulator because restoring a file discards its unstaged edits.

1. Run `git status`. Start only when it says the tree is clean. Run `git show HEAD` and find the three inventory lines in the first commit. Check them against `cat inventory.txt`.
2. Create an unrelated draft with `echo "Keep this note" >> README.md`. Then make one bad edit with `echo "wrong item" >> inventory.txt`. Leave both edits unstaged.
3. Run `git diff`. Locate both added lines. Predict which one will survive `git restore inventory.txt`, then run that command in the box.
4. Check `cat inventory.txt`, `git diff` and `git status`. The inventory should match the first save, and the README should still contain your note. Restore copied the staged version back into that one file. Since you staged nothing new, that version matched the commit.

**Walkthrough 2: more saves, and the diff.** Now change a file that is already tracked. Its state is *modified*, not untracked, and before you stage it you can ask Git exactly what changed. `git diff` compares your folder with the waiting room; `git diff --staged` compares the waiting room with the last save. After `git add`, the first goes quiet and the second lights up, because the change moved rooms.

```bash term=more-saves
# rebuild the save from the last terminal (each terminal on this page starts fresh)
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
mkdir ~/git-quest && cd ~/git-quest && git init
printf "# Git Quest\nMy first Git project. I am learning version control.\n" > README.md
printf "wooden-sword\ncloth-shirt\nhealth-potion x3\n" > inventory.txt
git add . && git commit -m "Initial commit: add README and inventory"
# now: change a tracked file and watch the three states
echo "iron-sword" >> inventory.txt
echo "leather-armor" >> inventory.txt
git status
git diff
git add inventory.txt
git diff
git diff --staged
git commit -m "Add iron sword and leather armor to inventory"
echo "Quest 1: Learn Git" > quests.txt
echo "Status: In Progress" >> quests.txt
git add quests.txt
git commit -m "Add quest tracker"
git log --oneline
git log
```

![](trace:staging)

Think back to the first time you wrote `inventory.txt`. At that point `git status` could name the untracked file, but ordinary `git diff` had no staged copy to compare it with. For a new file, read it with `cat inventory.txt` first. Once you run `git add inventory.txt`, use `git diff --staged` to inspect what will enter the commit. Press `q` if a real terminal pauses in a paged diff or log.

Read the diff slowly once. `--- a/inventory.txt` and `+++ b/inventory.txt` are the before and after. `@@ -1,3 +1,5 @@` says the old version had lines one to three here and the new has one to five. Lines starting with a space are unchanged context; lines starting with `+` were added; a `-` would mean removed. Every code review you ever do will be in this format. Then look at the two logs: `--oneline` gives one line per save, short hash and message, newest at the top, and is the form you will type fifty times a week. The full form adds author and date. Three commits, three save points, each one a whole snapshot you can go back to.

A word on messages, because yours will be read by other people and by future you. Say what the save does, in the present tense, as a short imperative: *Add quest tracker*, *Fix login redirect*, *Remove unused styles*. Not *stuff*, not *changes*, not *asdf*. If you find yourself writing *and* in a message, that may be two commits. There is a convention for this called [Conventional Commits](https://www.conventionalcommits.org) that teams adopt later; for now, clear and specific is the whole rule.

**Walkthrough 3: things that must never be saved.** Some files do not belong in a repository: secrets, passwords and API keys, because a repository gets shared; `node_modules` and other folders of downloaded libraries, because they are huge and can be re-downloaded; logs and scratch output, because they are noise. A file called `.gitignore` in the root of the repo lists patterns Git should pretend not to see. One name per line: an exact filename, a folder name with a trailing slash, or a wildcard like `*.log`.

```bash term=gitignore
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
mkdir ~/git-quest && cd ~/git-quest && git init
printf "wooden-sword\ncloth-shirt\n" > inventory.txt && echo "Quest 1: Learn Git" > quests.txt
git add . && git commit -m "Add quest tracker"
# files that must never be saved
echo "my-secret-password" > secrets.txt
mkdir node_modules
touch node_modules/big-library.js
echo "debug output" > debug.log
git status
echo "secrets.txt" > .gitignore
echo "node_modules/" >> .gitignore
echo "*.log" >> .gitignore
cat .gitignore
git status
git add .gitignore
git commit -m "Add .gitignore to exclude secrets, node_modules, and logs"
git log --oneline
git add secrets.txt
ls
```

Before the `.gitignore` exists, `git status` lists all three intruders as untracked, with the folder shown as `node_modules/` rather than every file inside it. After, they are gone from the list and only `.gitignore` itself shows up, and yes, you commit that: the ignore rules are part of the project, so everyone who gets the repo gets them. The last two lines are the proof. `git add secrets.txt` refuses and says the file is ignored, and `ls` shows the file is still right there on disk. Curious which rule caught it? In a **real repository** with the same practice files, run `git check-ignore -v secrets.txt`. Look for the matching line in `.gitignore`. The simulator doesn’t implement that extra command. Ignore rules apply to untracked files. They cannot erase a previous commit, and forcing an add can bypass them.

**Walkthrough 4: the side quest, a branch and a fast-forward.** A new timeline, a save on it, a look back at `main` to see that nothing there moved, and then the merge. Watch the folder change when you check out.

![](diagram:session-1-3/fig3-branch-timelines)

```bash term=branching
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
mkdir ~/git-quest && cd ~/git-quest && git init
echo "wooden-sword" > inventory.txt && printf "Quest 1: Learn Git\nStatus: In Progress\n" > quests.txt
git add . && git commit -m "Initial commit: add inventory and quest tracker"
git branch
git checkout -b side-quest
git branch
echo "Side Quest: Defeat the Goblin King" > side-quest.txt
echo "Reward: 500 gold" >> side-quest.txt
echo "magic-staff" >> inventory.txt
git add .
git commit -m "Add side quest and magic staff"
git log --oneline
git checkout main
ls
cat inventory.txt
git log --oneline
git merge side-quest
ls
cat inventory.txt
git log --oneline
git branch -d side-quest
git branch
```

Follow the labels. After `checkout -b side-quest` the star moves and you are on the new timeline. The commit lands there: `git log --oneline` shows it at the top with `(HEAD -> side-quest)` and the first commit below with `(main)`, so you can see that `main` is one save behind. Then `git checkout main`, and the folder changes: `ls` has no `side-quest.txt`, `cat inventory.txt` has no staff. Nothing was deleted. The folder is displaying `main`'s latest save, and the side quest's save is safe in `.git`. `git merge side-quest` brings it in, and because `main` had not moved since the fork, Git prints `Fast-forward`: it moved the `main` label up to the side quest's commit and no new commit was needed. The files are back. Both labels now sit on the same save, `(HEAD -> main, side-quest)`, so the branch has done its job and `git branch -d` removes the label, nothing else.

![](diagram:session-1-3/fig4-two-merges)

**Walkthrough 5: the conflict.** Now both timelines will change the same two lines of the same file, so Git cannot fast-forward and cannot combine them on its own. It will stop and ask. In the box, you answer by writing the file you actually want with `echo`; on your machine you would open `quests.txt` in VS Code, delete the marker lines and keep what you want, then save. The three Git moves after that are identical.

![](diagram:session-1-3/fig5-conflict-markers)

```bash term=conflict
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
mkdir ~/git-quest && cd ~/git-quest && git init
printf "wooden-sword\nmagic-staff\n" > inventory.txt && printf "Quest 1: Learn Git\nStatus: In Progress\n" > quests.txt
git add . && git commit -m "Add side quest and magic staff"
git checkout -b dragon-slayer
echo "Quest 1: Slay the Dragon" > quests.txt
echo "Status: Ready" >> quests.txt
git add quests.txt
git commit -m "Update quest to dragon slaying"
git checkout main
echo "Quest 1: Learn Git (COMPLETE)" > quests.txt
echo "Status: Done!" >> quests.txt
git add quests.txt
git commit -m "Mark git quest as complete"
git merge dragon-slayer
git status
cat quests.txt
# resolve: write the file you actually want (in VS Code you would delete the markers by hand)
echo "Quest 1: Learn Git (COMPLETE)" > quests.txt
echo "Quest 2: Slay the Dragon" >> quests.txt
echo "Status: In Progress" >> quests.txt
cat quests.txt
git add quests.txt
git status
git commit -m "Merge dragon-slayer: resolve quest conflict, add dragon quest"
git log --oneline --graph
git branch -d dragon-slayer
```

![](checkpoint:conflict)

Read the conflict with the picture. `git merge` printed three lines: `Auto-merging quests.txt`, meaning it tried; `CONFLICT (content): Merge conflict in quests.txt`, naming the file; and `Automatic merge failed; fix conflicts and then commit the result.`, telling you exactly what to do next. `git status` lists the file under *Unmerged paths* as *both modified* and repeats the instructions. Then `cat quests.txt`: everything between `<<<<<<< HEAD` and `=======` is yours, the branch you are standing on, `main`; everything between `=======` and `>>>>>>> dragon-slayer` is theirs, the branch coming in. Git kept both and drew fences so you could decide.

You decided to keep the completed first quest, add the dragon as a second, and set a fresh status. Once the file holds only that, with no markers left anywhere, `git add quests.txt` tells Git the fight is over, `git status` confirms *All conflicts fixed but you are still merging*, and `git commit` makes the merge commit, the save with two parents. `git log --oneline --graph` draws the result: two lanes that split at the shared save and join again at the top. If you ever want out instead, `git merge --abort` tries to restore the state before the merge. Commit or stash local changes before merging so you have a reliable save point.

Trace the two paths down from the merge. The stars stand for commits. The lines lead from each commit to its parents.

```text
*   Merge the quests          ← main now points here
|\
| * Choose the dragon         ← second parent, from dragon-slayer
* | Finish the Git quest      ← first parent, from main
|/
*   Add side quest and staff  ← shared starting point
```

Which two commits would you compare to understand the disagreement? Follow each edge from the top star one step. The two edits survive in history even after you delete the branch label.

Merge conflicts look scary the first time. They are the computer saying "two people changed the same thing, which do you want?" You pick, you save, you move on. After today you have done it once; by the end of the programme you will have done it fifty times and stopped noticing.

> **Tip:** Run `git status` before and after everything while you build the habit. Before you add, before you commit, after you check out, after you merge. It is free, it is instant, and it tells you which room you are in. Most beginner Git trouble is nothing more than not knowing where you are standing.

## Where it breaks

Everything here happens to everyone. The box is tagged to expect a failing line or two; press Run, read each message, then retry the failing lines in that box. Keep its fictional identity settings out of your real Git configuration.

```bash term=broken may-fail
cd ~ && mkdir broken-quest && cd broken-quest
git status
git init
echo "hp: 100" > hero.txt
git commit -m "first save"
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com"
git commit -m "first save"
git add hero.txt
git commit -m "first save"
git branch -m main
git log --oneline
gti status
git chekout -b potions
git checkout -b potions
echo "potion: 3" >> hero.txt
git commit -am "carry potions"
git checkout main
git branch -d potions
git merge potions
git branch -d potions
git log --oneline --graph --all
```

**`fatal: not a git repository`.** You ran a Git command in a folder that is not inside a repository. Either you are in the wrong folder, in which case `pwd` and `cd`, or you have not run `git init` yet. Git normally checks the current folder and its parents for repository metadata. Its search can stop at a filesystem boundary.

**The initial branch hint.** This box starts with an empty configuration, so Git chooses `master` here. The walkthrough uses `git branch -m main` to rename that branch. In a new practice folder on your own machine, `git init -b main` chooses the name just for that repository. You can leave your machine’s defaults alone.

**`Author identity unknown` and `*** Please tell me who you are.`** The commit refused because there is no name and email. Check the local settings above in your practice repository, then try the commit again.

**A commit that prints a status report instead of a save.** You committed with nothing in the waiting room. Git shows you the untracked or modified files and ends with *nothing added to commit*. You forgot `git add`. This one is daily, forever.

**`command not found` on `gti`, and `'chekout' is not a git command`.** Two different typos with two different messages. The first means the shell could not find a program called `gti`, so Git never ran. The second means Git ran and did not recognise the subcommand. Read which one you got; it tells you which word to fix. Real Git will sometimes add *The most similar command is checkout*, which is a kindness.

**`error: the branch 'potions' is not fully merged`.** You tried to delete a branch whose saves are not yet in `main`. Git is protecting you: deleting that label would make its commits very hard to find. Merge first, then delete; `git branch -D` forces it, and you should type that only when you are sure you want the work gone.

Two more that the box cannot show, because they are mistakes of place rather than of typing. **Committing to the wrong branch** happens when you forget to check out before you start; `git branch` before every commit is the habit, and if you catch it immediately, `git log --oneline` on the right branch will show the save is missing. And **nesting repositories**, running `git init` inside a folder that is already inside a repository, produces baffling behaviour later; `git status` in a new folder before you `init` tells you whether you are already inside one.

> **Note:** A committed change is often recoverable after a mistaken edit. If the branch label disappears, `git reflog` may help you locate the commit while it’s still available locally. Keep a backup in case the repository itself is lost.

## Your turn

**Save your journal.** Run these checks one at a time on your machine. Stop if a command fails unexpectedly. An unsuccessful `cd` leaves you in the previous directory.

1. Run `cd ~/explorers-journal && pwd`. Confirm that the path ends in `/explorers-journal` and that `ls` shows your day folders and scripts.
2. Run `git status`. In a fresh journal you expect *not a git repository*. If Git finds a repository, stop and check its location with `git rev-parse --show-toplevel` before making any changes. Avoid creating a repository inside another one.
3. In the fresh journal run `git init -b main`. Check your identity as described above. Repeat that identity check in each new practice repository.
4. Run `git status --short --untracked-files=all`. Open each file you intend to save. Look for personal details in your notes and discoveries. Stage only the reviewed paths with `git add`, for example `git add day-02/discoveries.txt`. Repeat for each intended file.
5. Read `git diff --staged` and `git status`. If anything unexpected is staged, pause before committing. Once the selection is right, run `git commit -m "Initial commit: explorer's journal from session 1.2"`. Check that `git log` shows one save with your chosen name. You can keep this journal local. The next session uses the Quest Log.

**Guided lab: The Branch Quest (30 minutes).** A fresh repository, a conflict you create yourself, and a resolution in your own editor. Rehearse in the box, which sets up the character sheet and stops at `git status`; do it for real on your machine, where `code character.txt` opens the conflict in VS Code.

```bash term=branch-quest
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
cd ~ && mkdir branch-quest && cd branch-quest && git init
printf "Name: Aria\nClass: Beginner\nLevel: 1\nHP: 100\nWeapon: Wooden Sword\n" > character.txt
printf "*.log\ntemp/\n" > .gitignore
git status
# your move: add, commit, branch level-up, and finish the quest at this prompt
```

1. Run `cd ~ && mkdir branch-quest && cd branch-quest && git init -b main` in your real terminal. If the folder exists or a command fails, stop and inspect the location. Confirm the new repository with `pwd` and `git status`, then check your identity. Create `character.txt` with a character name, `Class: Beginner`, `Level: 1`, `HP: 100`, `Weapon: Wooden Sword`, one per line, and a `.gitignore` that ignores `*.log` files and a folder called `temp/`.
2. Read both files, run `git add character.txt .gitignore` and check `git diff --staged`. Commit with the message `Create character sheet and gitignore`. Checkpoint: `git log --oneline` shows exactly one commit.
3. `git checkout -b level-up`. On this branch change the class to `Warrior`, the level to `5`, HP to `250` and the weapon to `Steel Sword`; add a `skills.txt` with at least three skills (make them up, have fun). Commit: `Level up character to warrior level 5`. Checkpoint: two commits in the log.
4. `git checkout main`. Watch `skills.txt` vanish and `cat character.txt` go back to Beginner. On `main`, change the class to `Mage`, the level to `3` and the weapon to `Magic Staff`. Commit: `Reclass character to mage`.
5. `git merge level-up`. You will get a conflict in `character.txt`, because both timelines changed the same lines. `git status`, then `cat character.txt` and find the fences.
6. Open the file, decide on the character you want (keep one side, or build a Level 5 Battle-Mage with the staff; it is your sheet), delete every marker line, save. Then `git add character.txt` and `git commit -m "Resolve merge conflict: finalize character build"`.
7. `git log --oneline --graph`. Count your commits and find the merge. `git branch -d level-up`; `git branch` should show only `main`.

Success looks like: at least four commits, a conflict you created and resolved, `skills.txt` present on `main` (it came across in the merge with no conflict, because only one side touched it), and one branch left.

**Independent lab: The Quest Log.** No step-by-step. The box builds the first save for rehearsal; build the real one on your machine, because next session this exact repository is the one you push to GitHub.

**On your machine**, start with `cd ~ && mkdir quest-log && cd quest-log && git init -b main`. The chain stops if a step fails. If the folder already exists, stop and inspect it before writing anything. Run `pwd` and `git status` to confirm where you are, then check your local identity. Before staging, use `git status --short --untracked-files=all` and open each new file. Stage the intended paths by name and check `git diff --staged` before each commit. An untracked file won’t appear in a plain `git diff`. Press `q` to leave a paged diff or log. When you merge on your machine, use `git merge --no-edit branch-name` with the branch you chose to accept Git’s suggested message.

```bash term=quest-log
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
cd ~ && mkdir quest-log && cd quest-log && git init
printf "# Quest Log\nTracking my adventures in the terminal world.\n" > README.md
mkdir quests
echo "Learn Git and GitHub" > quests/main-quest.txt
echo "Master the terminal" > quests/side-quest-1.txt
echo "Build a dotfiles repo" > quests/side-quest-2.txt
printf "*.log\ntemp/\n.DS_Store\n" > .gitignore
git status
git add . && git commit -m "Initial commit: set up quest log"
git log --oneline
# from here the lab is yours: add-inventory, add-journal, two merges, git log --oneline --graph
```

Requirements, in order. A folder `quest-log` in your home, initialised as a repository. A `README.md` with the heading `# Quest Log` and the line *Tracking my adventures in the terminal world.* A `quests/` folder holding `main-quest.txt` (*Learn Git and GitHub*), `side-quest-1.txt` (*Master the terminal*) and `side-quest-2.txt` (*Build a dotfiles repo*). A `.gitignore` for `*.log`, `temp/` and `.DS_Store`. Commit all of it: `Initial commit: set up quest log`.

Then two timelines. On a branch `add-inventory`, create `inventory.txt` with at least five items and commit `Add inventory system`. Back on `main`, make a second branch `add-journal`; on it create `journal/day-01.txt` with a short entry about today's session and `journal/day-02.txt` with what you are looking forward to, and commit `Add journal entries`. Back on `main`, merge `add-inventory`, then merge `add-journal`. The first merge is a fast-forward; think about why the second one is not, then check with `git log --oneline --graph`. Delete both branches. Make one final commit that adds anything you like to `README.md`.

Hints: `git status` before and after each operation; `git branch` to confirm where you are before you commit; and when the picture in your head stops matching, `git log --oneline --graph --all` shows every timeline at once. Stretch goals: make a third branch that edits the same file as one of the others and resolve the conflict on purpose; use `git diff` before each `add` so you see what you are about to stage; try `git log --stat` and `git show HEAD` and work out what each adds; and look up `git stash`, which parks half-finished work so you can switch branches cleanly (it is in the box if you want to try it: `git stash`, `git stash list`, `git stash pop`).

## The quest

By the start of Session 1.4, have on your machine:

- `explorers-journal` turned into a repository with one commit, your name in `git log`.
- `branch-quest` with at least four commits, a merge conflict you created and resolved, `skills.txt` on `main`, and only `main` left in `git branch`.
- `quest-log` built to the requirements: two branches merged into `main`, both deleted, a final README commit, and a `git log --oneline --graph` you can read aloud and explain, including why one merge fast-forwarded and the other made a merge commit.

Budget ninety minutes to two hours for the Quest Log if you did not finish it here. Next session you push it to GitHub, so it must exist, in your home directory, under that exact name.

## Side quests

Open the project templates reference and find the static starter. No install needed. Suppose you edit `pages/Index.mamba`, `client/app.mamba` and `public/styles.css`. A build writes `public/index.html` and `public/app.js`. Which changes would you want a teammate to receive in a fresh clone? Decide before reading on.

Track both `.mamba` files and the stylesheet. Keep `build.mamba`, the package manifest, lockfile and `.gitignore` alongside them so your teammate can reproduce the build. The starter ignores `public/index.html`, `public/app.js`, `public/js/`, `node_modules/`, `.env` and `coverage/`. Notice why ignoring the whole `public/` folder would lose your design.

## Before next session

Make the save a reflex. When a change is ready, run `git status`, stage the intended files with `git add` and review `git diff --staged`. Commit with `git commit -m` and a message that says what you did. Then `git log --oneline` and look at the stack growing. Check your three histories. On the suggested route you’ll see one save in the journal, four in Branch Quest and five in Quest Log. If you made extra saves, trace the merges instead of chasing a count. Can you find the two parents of the Battle-Mage merge and explain why the first Quest Log merge needed no new commit?

Spend twenty minutes on [Learn Git Branching](https://learngitbranching.js.org), the first four levels of the introduction sequence. It draws the commit graph live as you type, and watching `main` and `HEAD` move will fix the picture from “Commit chain” permanently. If you prefer a game, [Oh My Git!](https://ohmygit.org) covers the same ground as cards.

Next time in Guild Sync, you’ll connect to GitHub, push `quest-log`, clone it back down and open your first pull request. Start with a practice script there. In [The Scribe’s Hand](/learn/1-5-the-scribe-s-hand/) you’ll build and test the setup you can use again.

> **Say:** "A commit is a save point: a snapshot of the tracked files, named by its hash. Modified, staged, committed: add moves a file into the waiting room, commit locks it in. A branch is a label on a commit; checkout moves you and rewrites the folder to match. Merge joins two timelines; a conflict is Git asking which lines you want. Commit often and back up your repository; git status before and after everything."

You now have a power most people in the world do not. You can track every change to every file, go back in time, try things in parallel and combine the best results. That is Git. You learned it in one session, and the save crystal is yours for the rest of the game.
