---
title: Guild Sync
subtitle: GitHub, Remotes, Pull Requests, and Your Dotfiles
hook: "You just merged two timelines in your Quest Log. Could you recover them on another machine? Today you push the log to GitHub, bring it back in a fresh clone and ship a change through your first pull request."
read: 65
artifact: "SSH access verified by a greeting, quest-log tracking origin/main, a merged pull request you inspected and a dotfiles repository with both shell configurations, editor settings, a README and an executable practice script"
diagrams:
  - fig1-local-and-remote
  - fig2-ssh-handshake
  - fig3-push-pull-cycle
  - fig4-pull-request-flow
  - fig5-dotfiles-anatomy
docs:
  - /ecosystem/editors/
  - /docs/basics/project-templates/
say:
  - "git is the tool on your machine; GitHub is one place to keep a copy. A remote is a name for a URL"
  - "the public key is the padlock you hand out; the private key stays home and never leaves ~/.ssh"
  - "commit locally, push to share, pull before you push; a fetch-first rejection means you need the remote changes"
  - "a pull request is a conversation about a proposed change; on someone else's repo, fork first"
  - "clone your dotfiles, inspect and run setup, then load the practice copy in your shell"
---

## The hook

Your Quest Log has two merged timelines. How many of them would you have left if the laptop vanished tonight? Last session gave you save points. Today you’ll send a copy to the guild hall and prove you can bring it home.

> *Every adventurer starts alone. Then there is a morning when they walk into the guild hall: a long room with a board full of quests, a ledger of members, and other people's maps pinned to the walls. The hero signs the ledger, hangs a copy of their own map beside the others, and from that moment they are not a solo traveller any more. Their work is part of something people can see, borrow from, and build on.*

GitHub is the guild hall. It keeps the copies you send, and it gives each proposed change a page where someone can read it and ask questions before it joins the story.

Take this in two sittings if you like. In the first, give your Quest Log a second home and merge one small change. In the second, pack the settings you’d want to take with you to another machine. You’ll meet forks, stash and amend along the way. Come back to those detours after your first push if the new commands start to blur.

**Pick your terminal before you type.** Run the boxes marked **Shell simulator** here on the page. Their GitHub, accounts, keys, global settings and home folders are fictional. Never paste a simulator block into your terminal. At your desk you need Git, a browser and your own account. The `gh` commands in the boxes stand in for clicks on GitHub. Replace `YOU` in the written steps with your username.

## The idea

Let us separate two words that beginners glue together. **Git** is the program on your machine. It made the commits, it holds the branches, it can do everything it did last session with the network cable unplugged. **GitHub** is a website, run by a company, that hosts Git repositories: it stores the commits and branches you push and puts a web page in front of it. Other companies run the same kind of service (GitLab, Bitbucket, Codeberg). GitHub is the one almost everybody uses, so it is the one we use, but nothing in Git itself knows or cares that GitHub exists.

The thing that connects them is a **remote**. A remote is nothing more than a name for a URL, stored in your repository's configuration. When you tell Git "add a remote called `origin` at this address", you are recording that address in `.git/config`. From then on, `git push origin main` means "send my `main` to the repository at the address I called origin", and `git pull` means "bring down whatever is there and join it to mine". The name `origin` is only a convention, the default Git uses when you clone, and you could call it `guild` if you liked. Everybody calls it `origin`, so you should too, so that every tutorial and every colleague's instructions work on your machine without translation.

![](diagram:session-1-4/fig1-local-and-remote)

Follow a change from your working tree to the guild. Type a line, stage it, commit it. Can anybody at the guild read it yet? No. **Pushing shares commits.** That includes earlier commits the branch needs. An edit you have only staged stays on your machine.

A second correction while we are here. Pushing to a *public* repository lets anyone *see* your code. It does not let anyone *change* it. Only the owner and the collaborators the owner adds can push to a repository; everybody else can read, copy, and propose. That proposal mechanism is the pull request, and we will get to it. For now, hold on to this: public means visible, not editable.

### Proving who you are without a password

Before GitHub accepts a push it needs to know the push is from you. The old way was a password, typed on every push, and it was bad for the reasons passwords are always bad: people reused them, people typed them into the wrong window, and anyone who stole one could push as you from anywhere. GitHub supports HTTPS and SSH for command-line access. In this lesson you’ll use an **SSH key pair**.

A key pair is two files that are mathematically linked. The **private key** is a secret that stays on your machine; it lives in `~/.ssh/id_ed25519`, its permissions let only you read it, and you never paste it, email it, commit it, or show it to anyone, including people who say they are from GitHub. The **public key** is its partner, one line of text in `~/.ssh/id_ed25519.pub`, and it is safe to show to the whole world. You paste that one line into GitHub's settings once. The metaphor that makes it stick: the public key is a padlock, and you can hand out as many copies of the padlock as you like; the private key is the only key that opens it, and there is exactly one.

![](diagram:session-1-4/fig2-ssh-handshake)

Fig 2 sketches how SSH works. Your machine verifies GitHub’s host key, then offers a public key and signs data tied to this session. GitHub checks the signature against your registered public key. The private key stays on your machine. Try `ssh -T git@github.com` after setup and look for your GitHub username in the greeting.

The practical consequences are worth stating plainly. If you lose a laptop, you go to GitHub, delete that laptop's public key from your account, and that key can no longer authenticate. Review other active sessions and credentials on the lost machine, too. If you get a new laptop, you generate a new pair on it and add the new public key; you do not copy the private key around. And if you ever see your private key in a chat window, a repository, or a screenshot, treat it as burned: revoke the matching public key on every service that trusts it and make a new pair. The key type we use, `ed25519`, is the modern default, fast and short; you may see older guides using `rsa` with much longer keys, and those still work, but there is no reason to start there today.

### The README and the language it is written in

Every repository you push should have a file called `README.md` at its root. GitHub renders that file on the repository's front page, so it is the first thing anyone sees, including you in six months when you have forgotten what the project was. The `.md` is **Markdown**, a way of writing formatted text in plain text: you type a few punctuation marks and GitHub turns them into headings, lists, links and code. Many READMEs use it, as do issue comments, pull request descriptions, most documentation sites, and the page you are reading now. You will write Markdown nearly every day for the rest of this programme, so learn the eight shapes that cover almost everything:

```markdown
# Heading 1
## Heading 2
### Heading 3

A paragraph is just a line of text. Leave a blank line between paragraphs.

**Bold text** and *italic text* and `inline code`.

- A bullet point
- Another bullet
  - A nested bullet, indented two spaces

1. A numbered list
2. Second item

[Link text](https://example.com)

![Image alt text](path/to/image.png)

> A blockquote, for a note or a quotation.

---
```

A horizontal rule is three dashes on a line of their own. A code block is three backticks on a line, optionally followed by a language name such as `bash` or `json`, then your code, then three backticks to close; GitHub colours the code by language, which is why the name matters. A table is rows of cells separated by `|` with a second row of `---` under the header. That is the whole language, or at least the ninety-five percent of it anyone uses. Markdown is forgiving: if you get something slightly wrong it shows up as the punctuation you typed rather than exploding, and GitHub's **Preview** tab shows you the result before you commit.

> **Try it:** In the Quest Log, what would a visitor see if you changed a heading, staged it and pushed without a new commit? Hold that prediction until the second walkthrough.

## The demonstration

Seven terminals. The first four follow the live walkthrough: key, push, clone and fork, pull request. The fifth is the two small tools. The sixth, in the next section, is everything going wrong on purpose. The seventh, in Your turn, is the dotfiles build. Each box starts from a blank machine, so later scripts begin by rebuilding what the earlier ones made, compressed into one or two lines; those lines are nothing new, just last session's Git and this session's key setup, chained with `&&`.

**Creating the account** happens in a browser, not a terminal, so the box cannot show it. Go to [github.com](https://github.com), sign up for a free account, and choose your username with care: it becomes part of every URL you will ever share, so pick something you would be happy to see on a résumé. `adventurer-dev` is the one the box uses. Once you are in, come back to the terminal.

**Walkthrough 1 · The key.** Rehearse in the box. Look for the first refusal and the later greeting. Before making a key on your own machine, check `ls -la ~/.ssh`. If you already have a pair, keep it. Decline any offer to overwrite a key. For a new pair at the unused default path, follow the steps below the box.

```bash term=ssh-setup
ls -la ~/.ssh
ssh-keygen -t ed25519 -C "aria@example.com"
ls -la ~/.ssh
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub
ssh -T git@github.com
# on your machine: GitHub → Settings → SSH and GPG keys → New SSH key → paste. In the box, the same click:
gh auth login
gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop"
gh ssh-key list
ssh -T git@github.com
```

On your machine, a missing `~/.ssh` is normal on the first day. If the default key files are absent, run `ssh-keygen -t ed25519 -C "my-laptop"`, accept the default path and choose a passphrase. The comment is a label. Keep the private file on your machine. Run `eval "$(ssh-agent -s)"` and `ssh-add ~/.ssh/id_ed25519` to let the agent hold the unlocked key for this session. If you use an existing pair with another name, substitute its path here and its matching public path below.

Run `cat ~/.ssh/id_ed25519.pub`. Check the **.pub** ending before you copy. In GitHub, open **Settings → SSH and GPG keys → New SSH key**, choose an authentication key, name the machine, paste that one public line and save. Test with `ssh -T git@github.com`.

In the box the first test comes before registration. On your first real connection you may be asked whether to trust `github.com`; compare the fingerprint with [GitHub’s published SSH fingerprints](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints). Only accept an exact match. SSH records it in `~/.ssh/known_hosts`. Stop and investigate unexpected changes. The box shows `Permission denied (publickey)` while the key is missing. After the key is added, the same command says *Hi adventurer-dev! You've successfully authenticated, but GitHub does not provide shell access.* The second half is not an error; GitHub is saying it knows who you are and that this door is for Git, not for a login shell. Trust the greeting with your username even though this test returns status 1. The guild recognises you.

**Walkthrough 2 · The first push.** Watch the simulator first. It rebuilds a tiny Quest Log. Yours already has both timelines, so leave it intact. Look for the first point at which the guild can see the new heading. The real push and the checks that come before it are in **Your turn**.

```bash term=first-push
# identity, key and login from the previous terminal, compressed (each box starts fresh)
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
ssh-keygen -t ed25519 -C "aria@example.com" -N "" -f ~/.ssh/id_ed25519 > /dev/null && gh auth login > /dev/null && gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop" > /dev/null
# last session's quest-log, rebuilt in two saves
cd ~ && mkdir quest-log && cd quest-log && git init -q
printf "# Quest Log\nTracking my adventures in the terminal world.\n" > README.md && mkdir quests && echo "Learn Git and GitHub" > quests/main-quest.txt && printf "*.log\ntemp/\n.DS_Store\n" > .gitignore
git add . && git commit -q -m "Initial commit: set up quest log"
echo "Build a dotfiles repo" > quests/side-quest-2.txt && git add . && git commit -q -m "Add the dotfiles side quest"
git log --oneline
git remote -v
# Simulator only. Start with an empty private repository.
gh repo create quest-log --private
git remote add origin git@github.com:adventurer-dev/quest-log.git
git remote -v
git branch
git push -u origin main
git status
echo "## Pushed to GitHub!" >> README.md
git add README.md
git commit -m "Update README: celebrate first push to GitHub"
git push
git log --oneline
gh repo view
```

The first `git remote -v` prints nothing. The second lists a fetch URL and a push URL. Check both and look for the star beside `main` in `git branch`. Now read `git push -u origin main`. Send this branch to origin and remember the route. The `-u` sets the upstream, so a bare `git push` or `git pull` knows which branch to use next time. You’ll see `main -> main` and then *Your branch is up to date with 'origin/main'*.

When did the heading arrive? Only after the second push. Compare `git log --oneline` with the README from `gh repo view`. The first shows you the save and the second shows you the words a visitor with access can read.

> **Tip:** The remote name `origin/main` is a label Git keeps for you, updated only when you push or fetch. It is not live. If a teammate pushes, your `origin/main` does not move until you ask. That is why Fig 3's loop starts with `pull`: it is how you find out where origin really is.

The third figure puts the check first. Inspect the working tree, bring a clean branch up to date, make and commit your change, then push. The broken example shows what happens if somebody reaches the board before you.

Fig 3 is the loop you will run every working day from now until you retire: pull, edit, add, commit, push, and tomorrow pull again. It has one refusal built into it, the rejected push, which the Where-it-breaks box stages on purpose so that the first time it happens for real you recognise it. The next two walkthroughs fill in the verbs the loop needs that you have not met: clone and pull.

**Walkthrough 3: clone, pull, and the fork.** Clone is how you get a repository that already exists on GitHub onto your machine, whether it is someone else's project or your own from a second computer. A normal clone downloads project history, creates remote-tracking branches and checks out the default branch. It also sets up `origin`. Pushing still requires write access. Pull is how you bring down changes made elsewhere; for now treat it as one verb, and know that it is really two, `fetch` (download their commits, touch nothing of yours) followed by integration into your branch, usually a fast-forward, merge or rebase depending on your settings. We will take `fetch` apart later in the programme.

The guild in the box has a repository called `newworld-guild/quest-board`. It exists only inside the box, on the page's pretend GitHub, so rehearse this walkthrough here rather than on your machine (the real github.com has no `newworld-guild`, and a clone would answer *Repository not found*). You are a member of the guild but not an owner of that repository, which is the normal situation for every open-source project you will ever meet. Watch what happens when you try to push to it, and then watch the right way.

```bash term=clone-and-fork
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
ssh-keygen -t ed25519 -C "aria@example.com" -N "" -f ~/.ssh/id_ed25519 > /dev/null && gh auth login > /dev/null && gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop" > /dev/null
cd ~/projects
git clone git@github.com:newworld-guild/quest-board.git
cd quest-board
ls
git log --oneline
git remote -v
git pull
echo "adventurer-dev" >> adventurers.txt
git commit -am "Add adventurer-dev to the guild roll"
git push
# not your guild hall: fork it, then clone your fork
cd ~/projects && mkdir forks && cd forks
gh repo fork newworld-guild/quest-board --clone
cd quest-board
git remote -v
git checkout -b add-adventurer
echo "adventurer-dev" >> adventurers.txt
git commit -am "Add adventurer-dev to the guild roll"
git push -u origin add-adventurer
gh pr create --title "Add adventurer-dev to the guild roll" --body "Joining the guild. Completed the welcome quest."
gh pr list
gh pr merge 1 --merge
```

The clone prints the same counting and compressing lines a push does, in the other direction, then `ls` shows the files and `git log --oneline` shows a history you did not write, with `origin/main` already decorating the top. `git pull` says *Already up to date*, which is the boring, correct answer when nobody has pushed since you cloned. Then the commit and the push, and the push is refused: `ERROR: Permission to newworld-guild/quest-board.git denied to adventurer-dev.` Read it carefully, because the next line, *Could not read from remote repository*, is Git's generic wrapper and sends people chasing the wrong problem. The first line is the truth: the key worked, GitHub knows exactly who you are, and you are not allowed to write here.

So you **fork**. A fork is a copy of someone else's repository made *on GitHub*, under your account: `newworld-guild/quest-board` becomes `adventurer-dev/quest-board`, with a "forked from" line under its name. On the site it is the **Fork** button at the top right of the repository page; in the box, `gh repo fork … --clone` presses it and clones the result in one move. Look at `git remote -v` afterwards: two remotes. `origin` is *your* fork, which you can push to, and `upstream` is the original, which you can only read from; that second remote is how you will later pull in the maintainers' new commits to keep your fork current. Branch, commit, push to origin as before, and then `gh pr create` opens a pull request *from your fork's branch into the original repository*; the output says so: `adventurer-dev:add-adventurer into main in newworld-guild/quest-board`. `gh pr list`, run inside the fork, shows the open request on the upstream. And `gh pr merge` fails, on purpose, with a permissions error, because merging into the guild's repository is the guild's decision. That is the guild’s call. Before you send a patch to a real project, read its contribution guide and check how its maintainers ask for changes.

Fork versus clone, once more, because the words are a common stumble: **fork** copies on GitHub, from their account to yours; **clone** copies from GitHub down to your machine. To contribute to a project you do not own, you do both, in that order.

**Walkthrough 4: the pull request on your own repository.** The dance you just did against the guild is the same one you will use on your own work, with one difference: you have permission to merge. Read your own diff carefully. If the project requires another person’s approval, they still need to give it. A pull request is a branch asking to join another, with a page around it where the change can be read, discussed, and approved. Even alone, it is worth the ceremony, because the **Files changed** tab shows you your own diff the way a stranger would see it, and you will catch things there that you never catch in the editor.

![](diagram:session-1-4/fig4-pull-request-flow)

```bash term=pull-request
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
ssh-keygen -t ed25519 -C "aria@example.com" -N "" -f ~/.ssh/id_ed25519 > /dev/null && gh auth login > /dev/null && gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop" > /dev/null
cd ~ && mkdir git-quest && cd git-quest && git init -q && echo "# Git Quest" > README.md && git add . && git commit -q -m "Initial commit: add README"
gh repo create git-quest --public --source=. --remote=origin --push
git checkout -b add-achievements
echo "# Achievements" > achievements.txt
echo "- [x] Set up dev environment" >> achievements.txt
echo "- [x] Learn terminal basics" >> achievements.txt
echo "- [x] Learn Git" >> achievements.txt
echo "- [x] Push to GitHub" >> achievements.txt
echo "- [ ] Create first PR" >> achievements.txt
git add achievements.txt
git commit -m "Add achievements tracker"
git push -u origin add-achievements
# on your machine: the yellow "Compare & pull request" banner, a title, a description, Create pull request. In the box:
gh pr create --title "Add achievements tracker" --body "This PR adds an achievements.txt file to track progress through the programme."
gh pr list
gh pr view 1
# on your machine: Files changed, Conversation, then the green Merge pull request → Confirm merge. In the box:
gh pr merge 1 --merge
git checkout main
git pull
ls
git log --oneline --graph
git branch -d add-achievements
git push origin --delete add-achievements
git branch -a
```

![](checkpoint:pull-request)

A new repository, created and pushed in one line this time with `gh repo create --source=. --push`, which is the command-line version of the New repository button plus the three push commands. Then a branch, `add-achievements`, a file, a commit, and `git push -u origin add-achievements`: a branch other than `main` going up, and GitHub replying `* [new branch]`. On the site, within a minute of that push, the repository page shows a yellow banner, *add-achievements had recent pushes*, with a **Compare & pull request** button. Click it. Write a title that says what the change is and a description that says why; use plain text for the title and Markdown in the description. **Create pull request**. In the box, `gh pr create` does the same and prints the request's URL.

Now read it like a reviewer. `gh pr view` shows what the web page shows at the top: the title, *Open*, who wants to merge how many commits from which branch into which, and the size of the change, `+6 -0`. On the site, open **Files changed**: every line added is green, every line removed is red, and you can click any line to leave a comment on it. **Conversation** is where those comments and the description live. When it is right, the green **Merge pull request** button, then **Confirm merge**; `gh pr merge 1 --merge` is that pair of clicks. GitHub makes the merge commit *on origin*, not on your machine, which is why the next three lines matter: `git checkout main`, `git pull`, and `ls` shows `achievements.txt` has arrived. `git log --oneline --graph` draws the shape: a merge commit at the top, *Merge pull request #1 from adventurer-dev/add-achievements*, with the `|\` and `|/` of last session's three-way merge under it. It is the same merge; the review is the new part.

Once the merge has landed on your local `main`, `git branch -d add-achievements` removes the local label. The simulator deletes the remote branch too. If you used **Delete branch** on the site, that part is already done.

**Two tools for messy moments.** Before the dotfiles build, two small commands that will save you constantly. `git stash` puts staged and unstaged changes to tracked files in a pocket dimension. Use `git stash -u` to include untracked files too.  `git stash list` shows what is in the pocket; `git stash pop` brings the most recent one back. `git commit --amend` replaces your last commit with a corrected one: with `-m` to fix a typo in the message, or after a `git add` with `--no-edit` to include a file you forgot. Both are in the box.

```bash term=stash-and-amend
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
cd ~ && mkdir pocket && cd pocket && git init -q && echo "hp: 100" > hero.txt && git add . && git commit -q -m "Create hero"
git checkout -q -b potions
echo "potion: 3" >> hero.txt
git status --short
# an urgent fix is needed on main, and this half-finished line is not ready to be a commit
git stash
git status
git checkout main
echo "mp: 50" >> hero.txt && git commit -qam "Give the hero mana"
git checkout potions
git stash list
git stash pop
cat hero.txt
git commit -am "Carry potoins"
git log --oneline
git commit --amend -m "Carry potions"
git log --oneline
echo "gold: 10" > purse.txt
git add purse.txt
git commit --amend --no-edit
git show --stat HEAD
git log --oneline --all --graph
```

Follow the stash first. On `potions` with a half-written line, `git stash` reports *Saved working directory and index state WIP on potions*, and `git status` immediately says *nothing to commit, working tree clean*: the change is gone from the folder and safe in the pocket. Switch to `main`, make the urgent fix, commit, switch back. `git stash list` shows `stash@{0}` still waiting; `git stash pop` restores it and drops it from the list, and `cat hero.txt` shows the potion line back where you left it, with no sign of `main`'s mana line, because `potions` branched before that commit existed. Then the amend. The latest commit's message has a typo. `git commit --amend -m "Carry potions"` *replaces* it: look at the two `git log --oneline` outputs and notice the hash at the top is different. That is not the same commit with a new message; it is a new commit, and the previous one may still appear in the reflog. Add a forgotten file and `--amend --no-edit`, and the hash changes again while the message stays, and `git show --stat HEAD` lists both files in the one save.

> **Note:** Amend rewrites history, and that is fine exactly as long as nobody else has the history you are rewriting. Only amend commits you have **not pushed**. If you amend a pushed commit, your `main` and `origin/main` now disagree about what the last commit is, your next push is rejected, and the "fix" people reach for, `git push --force`, can move the shared branch past commits that teammates pushed in the meantime. The rule is short: amend before push, never after. (The same warning covers `git rebase`, which you will meet later; it is amend at scale.)

## Where it breaks

Everything in this box is wrong, in the order these things go wrong on a real first day with a remote. Read each message before reading the paragraph that explains it; the point of the exercise is to make the messages legible.

```bash term=broken may-fail
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
cd ~ && mkdir lost && cd lost && git init -q && echo "map" > map.txt && git add . && git commit -q -m "Draw the map"
ssh -T git@github.com
git push
ssh-keygen -t ed25519 -C "aria@example.com" -N "" -f ~/.ssh/id_ed25519 > /dev/null && gh auth login > /dev/null && gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop"
git push origin main
gh repo create lost --public > /dev/null
git remote add origin git@github.com:adventurer-dev/lost.git
git remote add origin git@github.com:adventurer-dev/lost.git
git push
git push -u origin main > /dev/null
git clone git@github.com:adventurer-dev/treasure.git
# a teammate (you, in a second clone) pushes first
cd ~ && git clone -q git@github.com:adventurer-dev/lost.git teammate && cd teammate
echo "x marks the spot" >> map.txt && git commit -qam "Mark the treasure" && git push -q
cd ~/lost
echo "here be dragons" >> map.txt && git commit -qam "Warn about dragons"
gti push
git push
git pull
git status
cat map.txt
echo "map" > map.txt && echo "x marks the spot" >> map.txt && echo "here be dragons" >> map.txt
git add map.txt && git commit -m "Merge origin/main: keep both notes on the map"
git push
git log --oneline --graph
```

**`Permission denied (publickey)`.** From `ssh -T` with no key on GitHub yet. GitHub is not refusing you; it has never heard of you. Either there is no key pair on this machine, or the public key was never pasted into Settings, or the agent is not holding the private key (`ssh-add -l` lists what it holds; an empty list after a reboot is common, and `ssh-add ~/.ssh/id_ed25519` fixes it). Nine times out of ten on a first day it is the paste that was skipped.

**`fatal: No configured push destination`.** You pushed from a repository that has no remotes. Git even prints the command you need. Add the remote, then push.

**`fatal: 'origin' does not appear to be a git repository`.** You named a remote that does not exist in this repository, perhaps because you cloned and renamed, perhaps because you are in a different repository than you think. `git remote -v` tells you what names exist here; the fix is to add the one you meant.

**`error: remote origin already exists`.** The opposite mistake: you ran `git remote add origin` twice, usually while following two tutorials at once. Harmless. If the existing one has the wrong URL, `git remote set-url origin <url>` changes it; if you want to start over, `git remote remove origin` and add again.

**`fatal: The current branch main has no upstream branch`.** The remote exists but your branch does not yet know which remote branch it tracks; this is what a first push without `-u` produces. Do what the message says, `git push --set-upstream origin main` (identical to `-u`), once, and thereafter bare `git push` works.

**`ERROR: Repository not found`** from a clone. The URL has a typo, the repository is private and your key is not on an account that can see it, or the owner renamed or deleted it. Copy the URL from the green **Code** button on the repository page rather than typing it.

**`gti: command not found`.** A typo. The shell did not find a program called `gti`. Remember this one from Session 1.3; it is included here because under stress people read *command not found* as a Git problem and start reinstalling things.

**`! [rejected] main -> main (fetch first)`.** The important one, and the one that is not a mistake at all. While you were working, someone pushed to `origin/main` (here the "someone" is you, in a second clone called `teammate`). Your `main` and theirs both grew from the same commit, so yours cannot simply replace theirs, and Git refuses to throw their work away. In the simulator, `git pull` merges the histories. If your local Git asks how to reconcile divergent branches, use `git pull --no-rebase` to practise that merge. Here the pull produces a **conflict**, because both of you added different lines at the same spot of `map.txt`, and the markers from Session 1.3 appear in the file, this time with a long hash after `>>>>>>>` instead of a branch name, because the other side came from a fetch rather than a local branch. Resolve it the same way, keeping both lines in the order you want, `git add`, `git commit`, and now `git push` succeeds. `git log --oneline --graph` shows the merge commit with two parents, one from each clone. Most pulls do not conflict; two people editing the same line within minutes of each other is unusual. The shape of the fix is the same whether they do or not.

Two more that the box cannot show. **Pushing the private key**, by running `git add .` in a folder that has a `.ssh` directory or a downloaded key file in it: the moment that commit is pushed, the key is public and must be treated as burned, even if you delete the file in the next commit, because the history keeps it. Keep keys out of repositories, keep `.env` in `.gitignore` from the first commit, and if it ever happens, rotate the key on GitHub before you do anything else. And **HTTPS versus SSH URLs**: an HTTPS remote uses separate credentials. A credential manager can remember them between pushes. To use your SSH key instead, replace `you/repo` with the owner and repository name in `git remote set-url origin git@github.com:you/repo.git`.

## Your turn

**Give the Quest Log a second home.** Work in `cd ~/quest-log`. Check `git status`, `git branch` and `git remote -v`. Start on a clean `main`. Read `git log -p` all the way back to the first save, including names and email addresses. Press `q` to leave the log. Stop before pushing if you find secrets or work that should stay on your machine.

Create an empty private `quest-log` repository in your GitHub account. Leave README, licence and ignore options empty. If there’s no origin yet, add it with `git remote add origin git@github.com:YOU/quest-log.git`. Check both URLs with `git remote -v`, then run `git push -u origin main`. Refresh the page. Can you find the last line you added to the README?

**Recover a save.** In your home folder pick an unused name, say `quest-log-check`. Run `cd ~ && git clone git@github.com:YOU/quest-log.git quest-log-check`. Compare `git -C ~/quest-log-check log -1 --oneline` with `git -C ~/quest-log log -1 --oneline`. The same short hash in both places is your proof. Return to `cd ~/quest-log`.

**Your first pull request.** Try the fourth walkthrough with a change of your own. Run `git checkout -b add-achievements`, add one Markdown checklist item about the recovered save to `README.md`, then run `git diff`. If only that item changed, run `git add README.md`, `git commit -m "Record the recovery test"` and `git push -u origin add-achievements`.

On GitHub, open **Pull requests → New pull request** with base `main` and compare `add-achievements`. Explain how you checked the recovery. In **Files changed**, find your new line and check for accidental edits. Create the request, review it and choose **Merge pull request → Confirm merge**. Before pulling, predict which local branch has the new line. Run `git checkout main`, look in the README, then run `git pull --ff-only` and look again. The save has come all the way back. This is a good place to take a break.

**Guided lab: Build your dotfiles repo (45 minutes).** This is the mini project, your first real shipped artefact. A dotfiles repository is the collection of configuration files, the ones whose names start with a dot, that make a machine *yours*: your shell aliases, your editor settings, the extensions you rely on, and a script that puts it all in place. Many developers keep one to make setting up a new machine easier. Yours starts today and grows for the rest of your career. The box builds the whole thing; follow along in it, then do it on your machine with your own name in it.

![](diagram:session-1-4/fig5-dotfiles-anatomy)

```bash term=dotfiles
git config --global user.name "Aria the Adventurer" && git config --global user.email "aria@example.com" && git config --global init.defaultBranch main
ssh-keygen -t ed25519 -C "aria@example.com" -N "" -f ~/.ssh/id_ed25519 > /dev/null && gh auth login > /dev/null && gh ssh-key add ~/.ssh/id_ed25519.pub --title "My Laptop" > /dev/null
cd ~ && mkdir dotfiles && cd dotfiles && git init
printf '# Aria'"'"'s shell configuration\nalias ll="ls -la"\nalias la="ls -a"\nalias gs="git status"\nalias ga="git add"\nalias gc="git commit"\nalias gp="git push"\nalias gpl="git pull"\nalias gl="git log --oneline --graph"\nalias cls="clear"\nalias ..="cd .."\nalias ...="cd ../.."\nalias home="cd ~"\nalias projects="cd ~/projects"\nmkdir -p ~/projects\necho "Welcome back, $(whoami). Let'"'"'s build something."\n' > .zshrc
cat .zshrc
grep -c alias .zshrc
mkdir -p vscode
printf '{\n  "editor.fontSize": 16,\n  "editor.tabSize": 2,\n  "editor.wordWrap": "on",\n  "editor.formatOnSave": true,\n  "editor.minimap.enabled": false,\n  "files.autoSave": "onFocusChange",\n  "git.autofetch": true\n}\n' > vscode/settings.json
printf 'dbaeumer.vscode-eslint\nesbenp.prettier-vscode\nritwickdey.LiveServer\neamodio.gitlens\npkief.material-icon-theme\n' > vscode/extensions.txt
printf '.DS_Store\n*.log\n.env\n' > .gitignore
git add . && git commit -m "Initial commit: shell config, VS Code settings, and extensions list"
printf '#!/bin/bash\necho "=== Starting Dev Environment Setup ==="\nmkdir -p ~/projects\n[ -e ~/.zshrc.practice ] && exit 1\ncp .zshrc ~/.zshrc.practice || exit 1\necho "Practice shell config copied."\necho "=== Setup Complete ==="\n' > setup.sh
chmod +x setup.sh
./setup.sh
source ~/.zshrc.practice
gs
printf '# Dotfiles\n\nMy development environment, built in Unit 1.\n\n## Quick start\n\n    git clone git@github.com:adventurer-dev/dotfiles.git ~/dotfiles\n    cd ~/dotfiles && chmod +x setup.sh && ./setup.sh\n\n## What is in here\n\n- .zshrc: aliases and a welcome line\n- vscode/: editor settings and extensions\n- setup.sh: prepares a practice copy\n' > README.md
ga . && gc -m "Add setup script and README"
gh repo create dotfiles --private --source=. --remote=origin --push
gl
gh repo view
```

Did you catch the moment `gs` became a command? `./setup.sh` prepared a copy. `source ~/.zshrc.practice` read that copy into the running shell. Only then could the box use the aliases to make the second commit. The box uses one short rc file and a sample extension list. You’ll make both rc files and the complete list below.

**Part 1 · Pack the files (20 minutes).** Run `mkdir ~/dotfiles && cd ~/dotfiles && git init -b main`. If the folder already exists, inspect it before doing anything else. Check `git config user.name` and `git config user.email` here. Last session’s local settings stayed in that repository. Set missing or private values with `git config --local user.name "Your public name"` and `git config --local user.email "your-no-reply-address"`, substituting your chosen name and GitHub no-reply address. Create `.zshrc` inside this repository. Leave your home startup files alone.

```bash
# ================================
# Aria's Shell Configuration (zsh)
# ================================

# Aliases: shortcuts for commands you use all the time
alias ll="ls -la"
alias la="ls -a"
alias gs="git status"
alias ga="git add"
alias gc="git commit"
alias gp="git push"
alias gpl="git pull"
alias gl="git log --oneline --graph"
alias cls="clear"
alias ..="cd .."
alias ...="cd ../.."
alias home="cd ~"
alias projects="cd ~/projects"

# Create a projects folder if it does not exist
mkdir -p ~/projects

# Custom prompt: the current folder (Session 1.5 adds the git branch)
PS1='%F{cyan}%~%f $ '

# Welcome message
echo "Welcome back, $(whoami). Let's build something."
```

A machine can have several shells installed. Keep **both** startup files in the repository so you can use `.zshrc` with Zsh and `.bashrc` with Bash. The aliases, the `mkdir -p ~/projects` line and the welcome line are identical in the two files; only the prompt line changes, because the two shells describe a prompt differently. zsh wants `%~` for the folder and `%F{cyan}` for a colour. Bash wants `\w` for the folder and escape codes wrapped in `\[ \]` for the colours. So in `.bashrc`, replace the prompt line with this one:

```bash
# Custom prompt: the current folder (bash; Session 1.5 adds the git branch)
export PS1="\[\033[36m\]\w\[\033[00m\] $ "
```

Write the file for your own shell first (`echo "$SHELL"` reports your login shell) and copy it to the other name with the prompt line swapped. The prompt is deliberately plain today: it shows the folder and nothing else, so that every line in the file is one you can read. [Session 1.5](/learn/1-5-the-scribe-s-hand/) adds a small function that puts the current branch next to it, which you will come to rely on. Then `mkdir -p vscode` and `vscode/settings.json`:

```json
{
  "editor.fontSize": 16,
  "editor.tabSize": 2,
  "editor.wordWrap": "on",
  "editor.formatOnSave": true,
  "editor.minimap.enabled": false,
  "editor.bracketPairColorization.enabled": true,
  "terminal.integrated.fontSize": 14,
  "files.autoSave": "onFocusChange",
  "workbench.colorTheme": "Default Dark+",
  "explorer.confirmDelete": true,
  "git.confirmSync": true,
  "git.autofetch": true
}
```

Then `vscode/extensions.txt`, one extension id per line. An id is `publisher.name`, the string under the title on an extension's page in the VS Code marketplace, and `code --install-extension <id>` installs it from the terminal; the list below is a starting point. Review each extension before installing it. Keep Live Server for the next unit and include the other tools you want, one id per line:

```text
dbaeumer.vscode-eslint
esbenp.prettier-vscode
ritwickdey.LiveServer
eamodio.gitlens
rangav.vscode-thunder-client
pkief.material-icon-theme
formulahendry.auto-rename-tag
formulahendry.auto-close-tag
```

- `dbaeumer.vscode-eslint`: ESLint for JavaScript configuration files you may encounter; it does not diagnose MambaScript source.
- `esbenp.prettier-vscode`: Prettier for supported HTML, CSS, JSON, and Markdown files; it does not format MambaScript source.
- `ritwickdey.LiveServer`: Live Server, serves an HTML page and reloads it when you save (Session 2.1 puts it to work).
- `eamodio.gitlens`: GitLens, shows who changed each line and when, inside the editor.
- `rangav.vscode-thunder-client`: Thunder Client, a small tool for sending requests to an API (Unit 4).
- `pkief.material-icon-theme`: file-type icons in the explorer, so a `.css` and a `.mamba` look different at a glance.
- `formulahendry.auto-rename-tag` and `formulahendry.auto-close-tag`: when you type an HTML opening tag the closing tag appears, and renaming one renames the other.

For `.mamba` files, install the MambaScript editor extension described in [editor support](/ecosystem/editors/). It supplies language coloring and snippets. The compiler remains the authority for diagnostics: run `(cd ~/projects/mamba-toolcheck && npx mamba --strict -c -p hello.mamba)` to check the greeting from Session 1.1 and print the compiled result. The parentheses leave you in your dotfiles folder afterwards. Set MambaScript indentation to two spaces and do not assign a JavaScript formatter to this file type. The absence of an editor underline does not prove a program compiles.

Then a `.gitignore` with `.DS_Store`, `*.log` and `.env`; then review `git status --short --untracked-files=all`, stage only those five files with `git add .zshrc .bashrc .gitignore vscode/settings.json vscode/extensions.txt`, check `git diff --staged` and make the first commit, `Initial commit: shell config, VS Code settings, and extensions list`. Checkpoints: `cat .zshrc` (or `cat .bashrc`) shows at least twelve aliases; `ls -a` shows both rc files; `git log --oneline` shows one commit.

**Part 2: the script, the README, and the push (25 minutes).** Create `setup.sh` with the seven lines below. This version uses a separate practice file to protect your existing settings. After saving it, run `chmod +x setup.sh` and check for the `x` with `ls -la setup.sh`.

```bash
#!/bin/bash
echo "=== Starting Dev Environment Setup ==="
mkdir -p ~/projects
[ -e ~/.zshrc.practice ] && { echo "Practice file exists. Check it first."; exit 1; }
cp .zshrc ~/.zshrc.practice || exit 1
echo "Practice shell config copied."
echo "=== Setup Complete ==="
```

Run `./setup.sh` from `~/dotfiles`. **On Bash, before running it**, replace every `.zshrc` in the script with `.bashrc`. The existing-file check stops a second run. In a new terminal, run `cd ~/dotfiles`, then load the reviewed copy with `source ~/.zshrc.practice` in Zsh or `source ~/.bashrc.practice` in Bash. Try `gs`. Open another terminal and predict whether your aliases travelled with you. They belong to the shell where you loaded them. [Session 1.5](/learn/1-5-the-scribe-s-hand/) adds the shell choice to the script.

Install the reviewed entries by hand today, one command per id, starting with `code --install-extension ritwickdey.LiveServer`. Check `code --list-extensions | grep -i liveserver`. Tomorrow a loop will do the repetition for you.

Write a README a friend could follow. Under **What is in here**, list the files. Under **Quick start**, include the clone command with your own URL, the shell your script expects, how to inspect and run it, and the exact `source` line. Under **Shell aliases**, explain what your three favourite shortcuts do.

Run `git add setup.sh README.md`, review `git diff --staged`, then run `git commit -m "Add setup script and README"`. Review `git log -p` for private details before sending anything. Create an empty private `dotfiles` repository, add it with `git remote add origin git@github.com:YOU/dotfiles.git`, check `git branch` and `git remote -v`, then run `git push -u origin main`. Read the rendered README. If you want to share this publicly, check the files and history once more first.

**Independent lab: Polish and personalise (the rest of the session, and the days before Unit 2).** No step-by-step. Requirements: at least five more aliases that are useful to *you*, such as `alias rootdir="git rev-parse --show-toplevel"`, `alias here="pwd"`, `alias c="code ."`, `alias h="history | tail -20"`; a `git/` folder holding a `.gitconfig` with a public display name and GitHub no-reply email in `[user]`, `[init] defaultBranch = main`, `[core] editor = code --wait`, and an `[alias]` section (`s = status`, `l = log --oneline --graph --all`, `co = checkout`, `br = branch`, `ci = commit`); a README note showing how to compare those Git settings with your local ones before merging any changes; at least two more README sections ("Customisation ideas", "What I would add next", "Resources that helped me"). Make each change on its own branch (`add-more-aliases`, `add-gitconfig`, `update-readme`), merge each into `main`, and push after each merge. And at least one of them must go through a pull request on the site: push the branch, open the PR, read **Files changed**, merge it there, then `git checkout main && git pull --ff-only` locally. Load the edited practice file directly from `~/dotfiles` with `source ./.zshrc` or `source ./.bashrc` and try each alias. Stretch goals: a `Brewfile` or `packages.txt` of the tools you want installed, with `setup.sh` installing them; a custom terminal colour scheme; a prompt from `oh-my-zsh` or `starship` with its config in the repo; a `Makefile` with `make install`, `make backup`, `make update`; and an hour reading other people's dotfiles, starting from the [awesome-dotfiles](https://github.com/webpro/awesome-dotfiles) list, taking notes on ideas you can explain.

## The quest

By the start of Session 1.5, have on GitHub:

- `ssh -T git@github.com` greeting you by name.
- `quest-log`, pushed, with `git status` on your machine saying *Your branch is up to date with 'origin/main'*.
- At least one pull request you opened, read under **Files changed**, and merged on a repository of your own, visible under the **Pull requests** tab with its **Closed** filter.
- `github.com/YOU/dotfiles`, with a README that renders cleanly and has at least three sections, both `.zshrc` and `.bashrc` with at least twelve aliases, `vscode/settings.json` and `vscode/extensions.txt`, and the seven-line `setup.sh`, executable, run once on your machine.

The independent lab is the stretch, not the gate: the extra aliases, the `git/.gitconfig` and the branch-per-change habit can land over the next few days, and every one of them is a pull request waiting to happen. Paste the dotfiles URL into your journal and, if you chose to make it public, into your résumé draft.

## Side quests

Find the `forwhen` snippet in the editor guide. What does the guide say you’ll see when you run it? In the project templates reference, choose the static starter and jot down the required Node version and the command that builds the site. Where would you put them in its README?

## Before next session

Run the loop. Start each session with `git status`. Pull updates when the tree is clean, make changes on a branch and review the diff before you commit and push. Use the log to check that the change you meant to share made it to the right branch.

Spend fifteen minutes on your profile. Try a one-line bio you’d be happy to share. Then look at three other people's dotfiles repositories from the awesome-dotfiles list and notice what their READMEs do that yours does not yet; notice, too, that their setup scripts have lines you cannot read yet, an `if` here, a `case` there, a loop, a function or two. Spend another fifteen on the [GitHub Docs page about pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests), which is the reference you will come back to when a PR does something you did not expect.

Here is what exists when the next session opens. `~/dotfiles` is a repository on GitHub with both rc files and a plain prompt, your editor settings, the extension list, a README, and the seven-line `setup.sh`, which has already created `~/projects` on your machine. [Session 1.5](/learn/1-5-the-scribe-s-hand/), The Scribe's Hand, starts from exactly that folder. It teaches the shell as a language, one sentence shape at a time, with a prediction written down before every run, and it ends with the full setup script in this same repository, proven on a fresh clone, and the current branch in your prompt. Nothing is left running between sessions; there is no server yet to stop. The guild hall is open, and your map is on the wall.

> **Say:** "I make a commit on my machine and push it to a remote. GitHub checks my signature with my public key. My private key stays here. I can read a change in a pull request, merge it on GitHub and pull that merge back to main. I can recover my dotfiles, run setup and load the practice copy in my shell."

You can now point at two copies of a save and prove they match. That is a fine first day in the guild.
