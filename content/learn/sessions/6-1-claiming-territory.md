---
title: Claiming Territory
subtitle: Cloud machines, SSH and server setup
hook: "You just turned off root login. Your first terminal still says root. Which window can tell you whether the change worked?"
read: 75
artifact: "A private access and recovery record, a fictional docs/server.md and, on the live path, two reviewed hall checkouts on Ubuntu with key-only SSH, UFW and Node 24"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/modules-in-depth/
  - /docs/basics/modules/
say:
  - "Keep the old session open. Ask a new connection what changed."
  - "Which machine owns that fingerprint? Which account owns that password?"
  - "A firewall can let a request through. What will answer it?"
---

## The hook

You’ve just told a server to refuse every new SSH login as `root`. You type `whoami` and the server says `root`.

Did your change fail?

Leave that window open. You’re going to need it if the answer is yes.

In [the trials](/learn/5-4-cheat-skill-trials/) you chose two versions of the guild hall that work together. Today you’ll prepare another computer to run them. Your finish line today is an error you wrote yourself. Can you guess which one should stop the hall before it calls the database?

## The idea

### Two keys point in opposite directions

A virtual private server, or **VPS**, is a computer you rent. DigitalOcean calls one a Droplet. Our practice machine runs Ubuntu Linux. It gets its own disk, accounts and network address. When a program there asks for `localhost`, it means that machine. Your laptop’s local database stays on your laptop.

**Secure Shell**, or SSH, gives you a terminal on the other computer. Before you get a prompt, each computer has a question.

| Who asks? | Question | What you check |
| --- | --- | --- |
| Laptop | Is this my server? | Compare a short digest of the server’s public host key, its **fingerprint**, with one obtained independently. |
| Server | May this person sign in as `deploy`? | The server looks for an authorized public key. Your laptop proves possession of the matching private key. |

Your key’s passphrase unlocks it locally. The `deploy` account password works at a local console and lets you ask `sudo` to run a command with administrative privileges. You’ll turn off SSH password login and keep both of those other protections.

![](trace:territoryKeys)

### The window that stays open

An SSH session you already have can keep working after the rules for new connections change. An open window can even share a connection with another window. Our test uses `ssh -S none` to [disable connection sharing](https://man.openbsd.org/ssh.1#S).

![](diagram:session-6-1/fig1-model)

Give each window a job. **A** holds the original administrator session. **B** proves a new user can get in and use `sudo`. **C** starts on the laptop and makes a fresh connection after each change. If C fails, A and B are your chance to fix the problem. A network interruption can cost you all three. That’s why we’ll check another way in first.

### Read the proposed rules

Ubuntu’s SSH server, `sshd`, reads [configuration snippets](https://ubuntu.com/server/docs/service-openssh/) near the top of its main file. For a simple global setting like `PasswordAuthentication`, the first value it encounters wins. Imagine an image supplies `yes` in an included file. You add `no` at the bottom of the main file. Which value wins?

Try the checkpoint. Each object represents one file’s setting, in the order read. Each row in the second half removes one piece of evidence from an otherwise complete record. Predict which check you’d revisit if the firewall were active but you hadn’t tried a new connection yet.

```mamba run=checkpoint-6-1
firstValue = (settings) ->
  forEvery setting in settings
    return setting.password if setting.password exists
  'unknown'

local = {password: 'no'}
image = {password: 'yes'}
early = firstValue [local, image]
late = firstValue [image, local]
present "local first #{early}, image first #{late}"
panic 'Check the order' unless early is 'no' and late is 'yes'

nextStep = (proof) ->
  return 'verify recovery' unless proof.recovery
  return 'try a fresh key login and sudo' unless proof.admin
  return 'check the proposed settings' unless proof.settings
  return 'reload and retest both accounts' unless proof.retested
  return 'check the SSH rule' unless proof.sshAllowed
  return 'enable and reconnect' unless proof.firewallTested
  'close the old session'

ready = {recovery: yes, admin: yes, settings: yes, retested: yes, sshAllowed: yes, firewallTested: yes}
cases = [
  [{ready..., recovery: no}, 'verify recovery']
  [{ready..., admin: no}, 'try a fresh key login and sudo']
  [{ready..., settings: no}, 'check the proposed settings']
  [{ready..., retested: no}, 'reload and retest both accounts']
  [{ready..., sshAllowed: no}, 'check the SSH rule']
  [{ready..., firewallTested: no}, 'enable and reconnect']
  [ready, 'close the old session']
]
forEvery [proof, expected] in cases
  action = nextStep proof
  panic 'Check the evidence' unless action is expected
  present action
present 'ok: checkpoint-6-1'
```

![](checkpoint:checkpoint-6-1)

The image wins when it comes first. For an already active firewall, make the missing fresh login through it. The model can’t see your server. If a check is missing, inspect the actual state before repeating a change.

## The demonstration

### Decide what you can do today

**Rehearsal.** No rental or provider account needed. Run the checkpoint, prepare the two local release copies below and try the startup check in the API copy. Read the remote steps as a worked example. At each pause, record what would let you proceed. Mark every untried step **unverified**. You can finish the written quest this way. A live site later requires a real host.

**Before you install.** This course uses MambaScript and Kofu 2.0.3. Check `npm view mambascript@2.0.3 version` and `npm view @codecomeup/kofu@2.0.3 version` on the laptop. If either release is unavailable, you can still work through the decisions and the browser checkpoint. Leave the installation checks open. Don’t pay for a server while you wait.

**Live practice.** Use only a new, disposable machine you control. These steps assume Bash, OpenSSH, Git, Node 24 and npm on the laptop. Read each block before using it. Run one command at a time. Stop at any error or unexpected result. Keep a private notebook outside your projects. Leave passwords and private keys in secure storage.

### Pack the two versions you chose · laptop

Do this before spending anything. In each project from [4.15](/learn/4-15-the-guild-hall/), run these checks.

```bash
git status --short --branch
git rev-parse HEAD
git ls-files -- .env package.json package-lock.json
git check-ignore .env
node --version
```

Expect clean `main`, the two package files, an ignored `.env` and Node `v24`. Compare the hashes with your two saved revisions. Inspect any differences, including later documentation commits. Stop if settings are tracked or a key has ever leaked. Replace exposed credentials before continuing.

Your projects can contain screenshots, trial branches, private notes and old commits. We want the few files needed to run each application. A [Git archive](https://git-scm.com/docs/git-archive) can select those files at a single revision. Give each selection a new, separate Git history so you can send updates later. Nothing here requires publishing your projects.

Start in a new folder outside your repositories. If it exists, stop and check what’s there. Run this initial setup once.

```bash
umask 077
mkdir ~/hall-delivery
cd ~/hall-delivery
git init -b main hall-api
git init -b main hall-client
```

From `~/hall-delivery`, export the course files. Adjust the source paths if you keep your projects elsewhere. If you split a module during the trials, include its reviewed source by name. The standard hall has no required files in `public`.

```bash
git -C ~/projects/hall-api archive --format=tar main -- .gitignore package.json package-lock.json server.mamba accounts.mamba item.mamba > api.tar
git -C ~/projects/hall-client archive --format=tar main -- .gitignore package.json package-lock.json index.html webpack.config.mamba tools/mamba-loader.mamba tools/copy-public.mamba src/main.mamba src/App.mamba src/Hall.mamba > client.tar
tar -tvf api.tar
tar -tvf client.tar
```

Check both lists. Expect only those regular files and their directories. Stop for any link or unexpected entry. Extract into the two new repositories.

```bash
tar -xf api.tar -C hall-api
tar -xf client.tar -C hall-client
git -C hall-api add -- .gitignore package.json package-lock.json server.mamba accounts.mamba item.mamba
git -C hall-client add -- .gitignore package.json package-lock.json index.html webpack.config.mamba tools/mamba-loader.mamba tools/copy-public.mamba src/main.mamba src/App.mamba src/Hall.mamba
```

Inside **each release copy**, review `git diff --cached --stat` and `git diff --cached`. Check the code, installation scripts, package sources, author fields and lockfiles for private information. Use a public-safe Git identity. Confirm that `git check-ignore .env` prints `.env`. Only then run the next commands in each copy.

```bash
git commit -m "Prepare the hall for practice"
git rev-parse HEAD
```

Return to `~/hall-delivery` to pack each project.

```bash
git -C hall-api bundle create ../hall-api.bundle main
git -C hall-client bundle create ../hall-client.bundle main
```

Keep a private table pairing each original hash with its new release hash. They differ because you made new commits.

A [bundle](https://git-scm.com/docs/git-bundle) carries the branch and its history. Only bundle these release copies. Keep the copies and bundles private. Try **Let the hall refuse to start** below inside `~/hall-delivery/hall-api` now. Check `npm ci` and `npm run build` in the client copy too. Resolve missing packages or files locally before renting anything.

![](trace:territoryRelease)

### Put an end date on the rental · live practice only

Read the [current pricing](https://docs.digitalocean.com/products/droplets/details/pricing/). Record who pays, the region, plan, date, quoted rates, optional charges, your limit and when you’ll review or end the rental. Set a [spend alert](https://docs.digitalocean.com/platform/billing/spend-alerts/). It sends email. It won’t stop a Droplet at your limit. **A powered-off Basic Droplet still costs money.** If you can’t authorize the charge or manage the account, stay with the rehearsal.

On the laptop find the pair from [Guild Sync](/learn/1-4-guild-sync/). Substitute your own filename throughout. If you need a pair, follow that lesson with an unused filename and a passphrase. Never overwrite a key.

```bash
ssh-keygen -lf ~/.ssh/id_ed25519.pub
cat ~/.ssh/id_ed25519.pub
```

Record that first fingerprint as **laptop**. Copy only the public line ending in your optional comment. Keep the file without `.pub` on your laptop.

In the provider’s [creation form](https://docs.digitalocean.com/products/droplets/how-to/create/), choose Ubuntu 24.04 LTS x64, a Basic plan within budget, public IPv4 and SSH key authentication with just the approved key. A 1 GB plan is a starting point. Builds can need more memory. Review the quantity, price and extras before creating one machine. Call it `practice-hall`. Save the address privately. Replace `203.0.113.10` everywhere below. It’s a documentation example.

### Which computer answered? · provider and A

From the signed-in provider panel, open the new machine’s [Droplet Console](https://docs.digitalocean.com/products/droplets/how-to/connect-with-console/) as root. Wait for initialization to finish. Read the **server** host fingerprint there, independently of the laptop SSH prompt.

```bash
cloud-init status --wait
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

Look for a completed initialization. Record the second fingerprint as **server**. In A on your laptop, start SSH.

```bash
ssh -S none -o HostKeyAlgorithms=ssh-ed25519 -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -i ~/.ssh/id_ed25519 root@203.0.113.10
```

Compare the ED25519 fingerprint with **server** before accepting. If you can’t verify it, stop. Expect `whoami` to print `root`. Exit the browser shell. Locate the separate [Recovery Console](https://docs.digitalocean.com/products/droplets/how-to/recovery/recovery-console/) under Access. The ordinary Droplet Console needs working SSH. The Recovery Console works like a keyboard attached to the machine and requires a local login.

### Make a second administrator · A on the server

Update this fresh system. Review package prompts. If it needs a reboot, finish the updates and reboot before changing access. Reconnect as root and verify the host again.

```bash
apt update
apt upgrade
apt install ufw nano curl ca-certificates git less
adduser deploy
usermod -aG sudo deploy
```

Choose a unique strong password for `deploy` and skip the optional profile fields. If the account or its key file already existed, stop. On this new account, create the directory and edit the file **as deploy**.

```bash
install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
sudo -u deploy nano /home/deploy/.ssh/authorized_keys
```

Paste the one approved public line. Save with **Ctrl+O**, **Enter**, **Ctrl+X**. Check the owner and fingerprint.

```bash
chmod 600 /home/deploy/.ssh/authorized_keys
ls -ld /home/deploy/.ssh /home/deploy/.ssh/authorized_keys
ssh-keygen -lf /home/deploy/.ssh/authorized_keys
```

Look for `deploy` on both entries, `drwx------` on the directory, `-rw-------` on the file and one fingerprint matching **laptop**.

### Make the next login earn your trust · B and the browser

In a new laptop window B, ask for a fresh connection with public key authentication.

```bash
ssh -S none -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -i ~/.ssh/id_ed25519 deploy@203.0.113.10
```

Once connected, run `whoami` and then `sudo whoami`. Expect `deploy` and then `root`. Use the account password for the `sudo` prompt. Keep B open.

Now open **Recovery Console** and sign in locally as `deploy` with that password. Repeat both checks, then type `exit` in the console. Write down how to reach it. If either test fails, leave A open and fix access before continuing.

### Change the rule for new connections · A

Inspect `/etc/ssh/sshd_config` and `ls -l /etc/ssh/sshd_config.d/`. Expect Ubuntu’s early include and simple global settings. If there are conditional `Match` blocks, unfamiliar access policies or an existing `00-hall.conf`, pause. A plain configuration dump won’t settle a conditional policy.

Use `nano /etc/ssh/sshd_config.d/00-hall.conf` to create this earlier file. Leave the provider’s files intact.

```text
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
AuthenticationMethods publickey
```

The last line [requires a public key](https://man.openbsd.org/sshd_config.5#AuthenticationMethods). Check syntax with `sshd -t`. Expect silence and success. Then check the effective values **on disk** with [the extended test](https://man.openbsd.org/sshd.8#T).

```bash
sshd -T | grep -E '^(permitrootlogin|pubkeyauthentication|passwordauthentication|kbdinteractiveauthentication|authenticationmethods|port) '
```

Match all five settings, ignoring case and order, and verify `port 22`. Stop if any differ. Only then run `systemctl reload ssh` in A. Check `systemctl is-active ssh` says `active`.

In **C on the laptop**, repeat B’s full SSH command and both user checks. Exit just C’s remote shell. Repeat A’s original SSH command from C. Expect `Permission denied (publickey)`. A timeout doesn’t count. Now type `whoami` in A. There’s the answer to our opening puzzle. Your existing session can still say `root` while a new root login fails.

### Let the right requests through · B

Ubuntu’s [firewall](https://ubuntu.com/server/docs/how-to/security/firewalls/) can allow incoming traffic even when no program is ready to answer it. Check the starting state.

```bash
sudo ufw status verbose
sudo ufw show added
sudo ufw app info OpenSSH
```

Expect an inactive firewall, no existing user rules and a profile covering `22/tcp`. If yours differs, stop and review the existing setup. Check any provider firewall too. Rules on this machine can’t override a block upstream.

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw show added
```

Point to the SSH allowance **before** enabling. The other rules prepare for HTTP and HTTPS. Leave the application and database ports off the list. With A and B open and recovery tested, run `sudo ufw enable`. Read the disruption warning before confirming. Run `sudo ufw status verbose`. Expect active, incoming denied by default and the three allowances. IPv6 may add a second set of rows.

In C repeat B’s full connection and both user checks again. Only after they pass, close A with `exit`. Keep B for setup and return C to the laptop with `exit`.

### Match Node on both computers · B

The hall uses Node 24. This route trusts a third-party package source. Check the Debian instructions for Node 24 on [NodeSource Distributions](https://nodesource.com/products/distributions). Download the installer into a new private directory and inspect it before granting administrator access.

```bash
work=$(mktemp -d)
curl -fsSL https://deb.nodesource.com/setup_24.x -o "$work/setup.sh"
less "$work/setup.sh"
```

Press **q** to leave the viewer. Check the signing key source, repository and requested package changes against the vendor’s manual installation instructions. If you can’t review or approve them, stop here. Otherwise run the following, checking that the package candidate comes from NodeSource and starts with 24 before installing.

```bash
sudo bash "$work/setup.sh"
apt-cache policy nodejs
sudo apt install nodejs
node --version
npm --version
git --version
```

Compare `node --version` with the laptop. Both should begin with `v24.`. Save the exact numbers privately.

### Transfer just the releases · B, then C

In B, from the home directory, run `mkdir -m 700 releases`. Expect a new folder and no existing `hall-api` or `hall-client` folders. From C on the **laptop**, transfer the two reviewed bundles over SSH.

```bash
cd ~/hall-delivery
scp -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 hall-api.bundle hall-client.bundle deploy@203.0.113.10:releases/
```

Back in B on the **server**, clone each bundle.

```bash
cd ~
git clone -b main "$HOME/releases/hall-api.bundle" hall-api
git clone -b main "$HOME/releases/hall-client.bundle" hall-client
git -C hall-api rev-parse HEAD
git -C hall-client rev-parse HEAD
```

Compare both hashes with the **release** column. A mismatch means stop before installing packages.

### Let the hall refuse to start

Use the fresh `hall-api` release copy on the laptop for rehearsal or the new `~/hall-api` checkout as `deploy` on the server. Leave the original laptop project alone. Check `ls -la` first. There should be no `.env`. Run [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) only in this disposable checkout. It replaces installed dependencies using the lockfile.

```bash
npm ci
npm ls mambascript --depth=0
env -i PATH="$PATH" MAMBA_TYPECHECK=error node --require mambascript/register server.mamba
printf 'exit %s\n' "$?"
```

Run the last line immediately after Node in the same interactive shell. Look for MambaScript 2.0.3 and these last two lines.

```text
JWT_SECRET is required
exit 1
```

![](checkpoint:stop)

To compare tools in this folder with the ones on your laptop, run `node --version`, `npm --version` and `node_modules/.bin/mamba --version`, in that order.

![](checkpoint:tools)

We gave the process a nearly empty environment. Node loaded the MambaScript hook. The hook compiled the entry. The hall loaded its imports, including `dotenv/config`, then reached the first guard inside `start`. Find that line in `server.mamba`. Which two checks still stand between it and `mongoose.connect`?

The database address and page origin still need checking. Leave the server without a settings file for now. This failure proves we reached application code. It says nothing yet about a working database or a public page.

## Where it breaks

![](diagram:session-6-1/fig2-diagnosis)

### The host key changed

Stop before accepting a new key. Check the address, machine identity and any rebuild in the provider panel. Independently confirm the new fingerprint. Keep the old trust record while investigating an unexplained change. Ask the provider for help if the identities don’t line up.

### Permission denied, or no reply at all

A refusal for `deploy` means you reached an SSH server. Compare the user, chosen identity, fingerprints, file ownership and permissions. A timeout gives you no evidence about that key. Check the address, machine state, SSH service, host firewall and provider firewall.

Keep working sessions open. If the new snippet caused the problem, use A or `sudo` from the tested Recovery Console to move **only your new file** outside the included directory, to an unused location. Check `sshd -t`, inspect `sshd -T`, then reload the valid configuration. If the firewall is missing the correct SSH rule, restore that allowance from the console. Retry a fresh login and repeat the hardening checks. Record any restrictions you still need to restore. If you can’t log in locally, follow the provider’s [recovery procedure](https://docs.digitalocean.com/products/droplets/how-to/recovery/recovery-console/) before considering a rebuild.

### The error comes too early

If Node reports the wrong major version, compare `command -v node` and `apt-cache policy nodejs` on the server. A missing `mambascript/register` points to the project directory or installation. A missing `./accounts.mamba` calls for checking the release list, including spelling and case. If npm can’t find a pinned release, pause the live work and review the bill. Never add a signing key to work around a module error.

## Your turn

1. Cover the commands. Reconstruct the order of A, B, the Recovery Console and C. At which two moments did you need a fresh connection after changing a rule?
2. Suppose A still works, C can reach `deploy`, and C can also open a new root shell. What evidence is missing? Recheck the loaded policy and the reload before touching UFW.
3. Suppose the firewall allows web traffic and the API exited with status 1. What program is answering the browser? You haven’t started one yet. Explain why another firewall rule won’t help.

## The quest

![](diagram:session-6-1/fig3-evidence)

Write a **private** recovery record outside both projects. Include your rental decision, cost and review date, address, hostname, exact login command, the two labeled fingerprints and the way back through the Recovery Console. Record the checks before and after each change, effective settings, firewall status, runtime versions, both pairs of revisions and the startup result. For rehearsal, separate local observations from predicted remote results. Leave secrets out even here.

In the original laptop `hall-api`, make `docs/server.md` a reusable one-page template. Use fictional labels and `203.0.113.10`. Include blanks for the budget, owner, access checks, recovery steps, revision pairs and runtime versions. Explain why the original root prompt can survive. Keep actual infrastructure details, console output, fingerprints and screenshots private.

```bash
git status --short
git add -- docs/server.md
git diff --cached --stat
git diff --cached
```

When only the safe template is staged, run `git commit -m "Document how to verify and recover hall access"`. Leave it out of the release copies.

### Try a second kind of startup check

On your laptop, try **What travels with a build?** in [Kofu CLI and builds](https://kofu.codecomeup.com/docs/cli/). Use the Kofu starter from that guide. The Express greeting in `fullstack-lab` has a different build. Leave the hall alone. Which lines prove you have files on disk? Which picture shows that a browser received a page?

![](checkpoint:files)

![](checkpoint:greeting)

## Side quests

Use [Modules in depth](/docs/hard-parts/modules-in-depth/) to trace a second request for the same file. Then read [Modules](/docs/basics/modules/). Which of the hall’s imports runs for its side effect? What happens if an account module reads a setting before that import runs?

## Before next session

**Keep the bundle paths.** If a later lesson says to push to GitHub, keep this private route. Commit and test the source change first. Repeat the export, inspection, extraction and staging for the changed project in its **existing** release copy. Include any new required files explicitly and review deletions separately. An archive won’t remove obsolete files. Review and commit just the changes. Recreate its named bundle, transfer it to the same location and compare the new release hash after `git pull --ff-only origin main` in the corresponding clean server checkout. Never push into a bundle.

Close remote shells with `exit`. Check the bill. Keep the machine only if the next session fits your budget. To end the rental, first save and verify anything you need elsewhere. [Destroying a Droplet](https://docs.digitalocean.com/products/droplets/how-to/destroy/) permanently erases its disk. Confirm the machine identity before doing that and check separately for billable snapshots, storage and other resources. Rebuild and recheck the host identity if you resume later.

[The Gatekeeper](/learn/6-2-the-gatekeeper/) starts with a working `deploy` login and a question. The firewall lets a web request in. Who will answer?
