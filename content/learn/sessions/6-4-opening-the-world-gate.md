---
title: Opening the World Gate
subtitle: Release the hall over HTTPS and roll back a page
hook: "Bran sends a letter while the new hall is open. Sera walks in after you put the old page back. Will she get it?"
read: 90
artifact: "A private release bundle, a client staging and smoke-test script, and a release guide that separates a page rollback from a database restore"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/command-line/
  - /docs/reference/environment/
  - /docs/hard-parts/error-handling-design/
say:
  - "Whose machine is localhost when Bran opens the page on his phone?"
  - "A 401 is exactly the answer I wanted. What did I leave out of the request?"
  - "Put the old page back. Now tell me which letter Sera should see."
---

## The hook

> Meet me at the east gate.

That’s the letter Bran sends on the first night. You change the heading on the page. Now it says **Guild Hall · Night watch**. Bran remembers one more thing.

> Bring a lantern.

The new heading has to go. You put **Guild Hall** back before Sera gets there.

I want you to make a prediction. When Sera signs in, which letters will she see? Write down the answer. Then name the thing you’d have to put back to make the second letter disappear.

## The idea

### Which machine is home?

On the laptop, your page runs at `http://localhost:5173`. The API listens on 4100. That worked beautifully until Bran tried a page on your server and his phone went looking for the API **on his phone**.

Open `hall-client/src/App.mamba`. Follow `base` into the login request and down to `Hall` as `apiBase`. Both callers already supply the slash in `/api/`. What should go in front of that slash when the page and the API share an address?

![](diagram:session-6-4/fig1-model)

An empty string. The browser resolves `/api/login` against the origin of the page, say `https://hall.example`. Nginx handles HTTPS. It serves the page and `app.js` from disk. For the login it opens a second connection to `127.0.0.1:4100`. **Now** loopback means the server.

Use one spelling of the HTTPS link throughout. The two names from [6.3](/learn/6-3-the-teleportation-network/) can share a certificate and still have separate [browser storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage). The hall stores a token in the tab. The letters live in MongoDB.

![](trace:gateCheck)

### What can you put back?

We’ll keep two complete builds, **A** and **B**. Nginx’s `root` picks one. Changing that line leaves the running API and the database alone. A browser that already loaded B can keep running it until you reload.

A release record answers two questions. Which source did we build? Which files reached the browser? A Git revision identifies a commit. A **digest** is a short fingerprint of the bytes in a file. Compare the digest of the JavaScript you built with the digest you fetch over HTTPS. That catches a server that still delivers yesterday’s file with a perfectly good 200.

## The demonstration

### Choose your desk

**Rehearsal.** No purchase or cloud account required. Draw four columns for heading, number of letters, number unread and what changed. Fill them in at each visit below. Run the browser checkpoint and make it fail once. Write the script and check it with Bash. With the [6.1 release copies](/learn/6-1-claiming-territory/) and dependencies you can also build A and B locally. Read the live steps as a worked example. Keep a separate list of checks you didn’t run. If you only have a browser today, start at **Rehearse the switch here** and use the examples for your release guide.

**Live practice.** This is a short, restricted test on the dedicated Ubuntu practice server. Anyone who can reach the hall can attempt registration. It has no login throttling. Use fictional accounts, disposable messages and a trusted network with a known, stable public IPv4 address. We’ll restrict both names to that address and restore the sign afterward. If your network shares an address with strangers, use rehearsal.

Open **A** and **B** as `deploy` over SSH. Use **L** on the laptop. Repeat the redirect, certificate, sign and ping checks for both names from 6.3. Keep the TLS configuration and the port 80 challenge route intact. Stop on a failed check. Check costs before continuing. Your provider continues billing while you work.

Use Bash, Node 24, OpenSSL 3 and the locked course packages. Work one command at a time. Stop on unexpected output. Substitute your own addresses for the examples. Keep your actual release notes, hashes, machine details and evidence outside Git. Don’t record secrets, login responses or request headers.

### Teach the page where to ask · L

In `~/projects/hall-client` check for clean `main`. In `src/App.mamba` replace just the fixed `base` assignment. If you already made this change, keep it.

```mamba
localPage = location.hostname in ['localhost', '127.0.0.1']
base = if localPage then 'http://localhost:4100' otherwise ''
```

With your [local hall](/learn/4-15-the-guild-hall/) running, check that a login from `http://localhost:5173` still goes to `http://localhost:4100/api/login`. Look at the URL in Network. Stop the practice servers. Run `npm run build` and inspect `ls -la dist`. This course build needs `index.html` and `app.js`. If yours needs other public files, review and include those by name before using this script.

### Make the two jobs explicit · L

Save `deploy.sh` at the top of `hall-client`. **stage** builds the checked-out client and puts the two files in a fresh directory. **check** makes three kinds of requests from the laptop. Only you change which directory Nginx serves. Read the script and ask yourself what happens to the current page if the build fails.

```bash
#!/usr/bin/env bash
set -euo pipefail
trap 'echo "Check line $LINENO" >&2' ERR

digest() {
  openssl dgst -sha256 -r | cut -d ' ' -f1
}

case "${1:-}" in
  stage)
    parent=${2:?Supply the staging directory}
    test -d "$parent"
    changes=$(git status --porcelain)
    test -z "$changes"
    revision=$(git rev-parse HEAD)
    npm ci
    npm run build
    ls -la dist
    dest=$(mktemp -d "$parent/$revision.XXXXXX")
    for asset in index.html app.js; do
      test -s "dist/$asset"
      test ! -L "dist/$asset"
      install -m 0640 "dist/$asset" "$dest/$asset"
    done
    chmod 0750 "$dest"
    echo "root $dest;"
    digest < "$dest/app.js"
    ;;
  check)
    site=${2:?Supply the HTTPS origin}
    expected=${3:?Supply the app.js digest}
    get() {
      curl -q -sS --proto '=https' --max-time 15 "$site$1" "${@:2}"
    }
    for path in / /app.js; do
      status=$(get "$path" -o /dev/null -w '%{http_code}')
      echo "$path $status"
      test "$status" = 200
    done
    actual=$(get /app.js -f | digest)
    test "$actual" = "$expected"
    echo 'app.js matches'
    reply=$(get /api/items -w ' %{http_code}')
    echo "/api/items ${reply##* }"
    test "$reply" = '{"error":"Log in again"} 401'
    echo 'Log in again · matched'
    ;;
  *)
    echo 'Use stage DIR or check ORIGIN DIGEST' >&2
    exit 2
    ;;
esac
```

The current page stays where it was. A **smoke test** is a quick check of the most important paths. Here it asks whether the files arrived and whether the API recognized an unsigned request. `set -euo pipefail` stops the script on an unhandled failure, a missing variable or a failed pipeline. `mktemp -d` makes a new directory each time. `digest` reads bytes from standard input. The last request deliberately sends **no token**. Read `requireUser` in `accounts.mamba` to see why we check both the message and the status.

```bash
bash -n deploy.sh
chmod +x deploy.sh
git add -- src/App.mamba deploy.sh
git diff --cached --stat
git diff --cached
```

A silent `bash -n` checks syntax only. Once you’ve reviewed just those changes, run `git commit -m "6-4: stage and check the hall client"`. Record `git rev-parse HEAD`. That’s the **source** revision of A.

### Make release A · L

Use the **existing** private `~/hall-delivery/hall-client` copy from 6.1. Check `git status --short --branch` there. Expect clean `main`. The API files haven’t changed. We only need the changed client files this time. Start with an unused archive name.

```bash
cd ~/hall-delivery
umask 077
git -C ~/projects/hall-client archive main -- src/App.mamba deploy.sh > client-a.tar
tar -tvf client-a.tar
```

Check that the archive has those two regular files and no links. Check the destination too. Extraction replaces the selected files in the release copy. Keep all other changes out.

```bash
tar -xf client-a.tar -C hall-client
cd hall-client
git add -- src/App.mamba deploy.sh
git diff --cached --stat
git diff --cached
```

Review the diff, including the executable bit on `deploy.sh`. Then commit and build **in the release copy**. `npm ci` replaces its installed packages. If the locked versions are unavailable, stop before the live steps. Continue with the checkpoint.

```bash
git commit -m "Stage client A"
git rev-parse HEAD
mkdir ../previews
./deploy.sh stage ../previews
git bundle create ../hall-client.bundle main
```

Pair this **release** revision with the source revision. Save the preview directory and digest. The server builds its own files. Use *its* digest for HTTPS checks.

**Rehearsal.** Read through the live steps, then work through **Deliver two letters** on paper. Come back to these steps for B. The preview folders are real builds. Opening one from disk won’t reproduce an HTTPS origin.

### Carry A to the server · live only

In **L**, from `~/hall-delivery/hall-client`, refresh the file your server clone uses as its origin.

```bash
scp -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 ../hall-client.bundle deploy@203.0.113.10:releases/
```

In **A** check the two clean `main` branches. Compare the API revision with your 6.1 release record. Check that the client remote still points to `~/releases/hall-client.bundle`. Then update it.

```bash
git -C ~/hall-api status --short --branch
git -C ~/hall-api rev-parse HEAD
cd ~/hall-client
git status --short --branch
git remote -v
git pull --ff-only origin main
git rev-parse HEAD
```

Match the last line to the client **release** revision before running anything from it. Verify that `/var/www/hall-releases` doesn’t exist. Create it once, beside the directory serving the sign. New files and directories inherit the worker group as in [6.2](/learn/6-2-the-gatekeeper/).

```bash
sudo install -d -o deploy -g www-data -m 2750 /var/www/hall-releases
./deploy.sh stage /var/www/hall-releases
```

Save the **printed root line** and **digest** as A. Inspect the new directory. With its printed path in place of `DIRECTORY`, run `sudo -u www-data test -r DIRECTORY/index.html && echo readable` and repeat for `app.js`. Expect two successes. Ask for the page. Still the sign?

### Give the server its own database · live only

On the server, the Unit 4 address would look for MongoDB on **that server**. We’ll use an isolated Atlas project for the exercise.

1. Check your account and the final price before creating an [Atlas Free cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/). If Free isn’t available, return to rehearsal. Leave out sample data. Assume you have no usable backup until you’ve verified one against the [current limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/) and tested a restore.
2. In the project’s [IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/), allow only the **server’s outbound IPv4 address** as a single address. Check the provider’s network details. Don’t add the laptop or a worldwide range. Review any entries added by setup.
3. Create a [database user](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/) for this cluster. Grant `readWrite` only on `guildhall`. Generate a unique long password in a password manager. A random alphanumeric password avoids punctuation that needs [percent encoding](https://www.mongodb.com/docs/manual/reference/connection-string-formats/).
4. Get the Node driver URI under **Connect**. In the private editor below, fill in the database credentials and put `guildhall` between the host’s slash and the `?`. Preserve the provider’s options. Keep the complete URI out of commands, chat, screenshots and source.

### Start it by hand · A

The 6.1 startup check stopped at a missing key. Keep `grab 'dotenv/config'` first in `server.mamba`. The [dotenv loader](https://github.com/motdotla/dotenv#path) looks in the working directory. `accounts.mamba` reads the key as soon as the module loads. Check that you’re in the right project **before** creating anything.

```bash
cd ~/hall-api
git check-ignore .env
ls -la
unset MONGODB_URI JWT_SECRET PAGE_ORIGIN PORT NODE_ENV
```

Expect `.env` to be ignored and absent. Keep any existing settings intact and investigate if they’re there. On a fresh checkout, install first, then generate the signing key straight into the private file.

```bash
npm ci --omit=dev
(umask 077
 set -C
 key=$(openssl rand -hex 32) &&
 printf 'JWT_SECRET=%s\nMONGODB_URI=\nPAGE_ORIGIN=\nPORT=4100\nNODE_ENV=production\n' "$key" > .env)
ls -l .env
```

Look for `-rw-------` owned by `deploy`. `set -C` guards against overwriting a regular file. Off camera, use `nano .env`. Fill the two blanks with the Atlas URI and your one HTTPS origin, such as `https://hall.example` with no trailing slash. Save and verify permissions again. Keep this key through the test. An inherited setting takes precedence over the file by default.

```bash
MAMBA_TYPECHECK=error node --require mambascript/register server.mamba
```

The [compiler setting](/docs/reference/environment/) makes type errors stop the loader. The hook compiles the source. The application checks settings, connects, prepares accounts and initializes the models before it prints `listening on 4100`. In **B** check the actual socket and the first gate.

```bash
ss -ltn 'sport = :4100'
curl -i http://127.0.0.1:4100/api/items
```

Expect only `127.0.0.1:4100` and a 401 with `{"error":"Log in again"}`. This guard answers before the catalog query. We still owe Sera a database read.

### Let PM2 take over · A

Stop the foreground process with **Ctrl+C**. In `~/hall-api` confirm `ecosystem.config.js` is absent. Keep this [PM2 configuration](https://pm2.keymetrics.io/docs/usage/application-declaration/) local to the server.

```bash
printf '/ecosystem.config.js\n' >> .git/info/exclude
git check-ignore .env ecosystem.config.js
nano ecosystem.config.js
```

Expect both names. Save this configuration. The compiler setting belongs to the worker at launch. The application settings stay in the private file.

```js
module.exports = {
  apps: [{
    name: 'hall-api',
    cwd: __dirname,
    script: 'server.mamba',
    interpreter: 'node',
    node_args: '--require mambascript/register',
    exec_mode: 'fork',
    instances: 1,
    watch: false,
    env: { MAMBA_TYPECHECK: 'error' }
  }]
}
```

```bash
pm2 start ecosystem.config.js
pm2 list
pm2 logs hall-api --lines 5 --nostream
```

Wait for the listening line. Repeat both checks in B. Keep `test-app` on 3000 and leave the saved startup list alone during this short exercise. You can still put the old service straight back.


### Admit one network first · B

Send a fresh request from **L** for the HTTPS sign. In B, match its time and path in `sudo tail -n 10 /var/log/nginx/access.log`. Compare the first address to your laptop network’s known public IPv4. This assumes the direct connection from 6.3. Stop for an unfamiliar address, proxy or shared gateway.

Save a new copy of the working **HTTPS** site outside the enabled directory. Keep the path privately. The early backup from 6.3 predates TLS.

```bash
backup=$(sudo mktemp /root/hall-https.XXXXXX)
sudo cp /etc/nginx/sites-available/hall "$backup" && echo "$backup"
sudoedit /etc/nginx/sites-available/hall
```

In the HTTPS block for both names, put these [access rules](https://nginx.org/en/docs/http/ngx_http_access_module.html) inside **each** of `location /` and `location /api/`. Replace the example with the **laptop network’s** address. The first match wins. Keep the sign and ping in place while you check access.

```nginx
allow 198.51.100.27;
deny all;
```

Use this pair after **every** edit. Read any warnings too.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

Repeat the sign and ping from L on both HTTPS names. Expect 200. From B, connect through the local HTTPS socket with the same hostname, replacing the example. Loopback isn’t allowed.

```bash
curl -i --resolve hall.example:443:127.0.0.1 https://hall.example/
curl -i --resolve hall.example:443:127.0.0.1 https://hall.example/api/ping
```

Expect 403 twice. Repeat for `www`, changing **both** occurrences of the name. Check the HTTP redirects again. Keep certificate validation on. If any of these checks fail, leave the hall offline.

### Switch the sign and ping together · B

Reopen the site with `sudoedit`. In that same HTTPS block replace `root` with A’s printed line. Change only the port on `proxy_pass` in `location /api/`.

```nginx
proxy_pass http://127.0.0.1:4100;
```

Keep both address restrictions. Keep `try_files $uri $uri/ =404;`. Our hall has one page at `/`. A missing script should get a 404. A future app with a browser router might need `/index.html` as the fallback for page routes. Keep that out of `/api/`. Leave off [the slash after the port](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass) so Express receives the full path.

Review `sudo diff -u "$backup" /etc/nginx/sites-available/hall`. Expect only the two pairs of access rules, root and port changes. Test and reload. Repeat the denied checks with `/` and `/api/items` on both names.

In **L**, use `~/projects/hall-client`. Answer each prompt separately. Give your chosen HTTPS origin without a trailing slash and the digest printed on the **server**.

```bash
read -r -p 'HTTPS origin: ' site
read -r -p 'A digest: ' digestA
./deploy.sh check "$site" "$digestA"
curl -i "$site/api/nope"
```

```text
/ 200
/app.js 200
app.js matches
/api/items 401
Log in again · matched
```

The extra request should return 404 with `{"error":"Not found"}`. An HTML error page would send me back to the Nginx location. Open the link. Expect the login form.

Try losing the API on purpose. In A run `pm2 stop hall-api`. In L repeat the script. Which of the five lines changes first? Expect `/api/items 502` and a failed check. In A run `pm2 restart hall-api`. Wait for the listener. Require all five lines again.

![](checkpoint:smoke)

![](checkpoint:down)

### Deliver two letters

**Visit 1.** Start in a fresh tab at the chosen origin. Use unique fictional addresses under `example.com` and separate generated passwords of 24 ASCII letters and digits. Keep them private. Register **Sera** first. Copy her id from the notice, log in and check that the inbox starts at zero. Log out.

Register **Bran**, log in and paste Sera’s id into **Recipient id**. Send **Meet me at the east gate.** Look for **Sent** and the letter in **Outbox**. Log out, then log in as Sera. What’s the unread count before you choose **Open**? Afterward?

![](checkpoint:unread)

**Visit 2.** While Sera’s still logged in, restart `hall-api` once more. Wait for the five lines. Reload the **same tab** within the token’s one-hour lifetime. Look for the first letter and zero unread. A fresh login alone would have missed a change to the signing key.

![](checkpoint:restart)

An empty **Catalog** is fine. The new database has no stock yet. The laptop’s accounts, inventory and test scripts stay on the laptop.

**Visit 3.** Make B. In the original laptop client, change only `h1 'Guild Hall'` in `src/Hall.mamba` to `h1 'Guild Hall · Night watch'`. This is the heading **after login**. Build, review and commit that one file on `main`.

Repeat **Make release A** using `client-b.tar`, selecting and staging only `src/Hall.mamba`. Name the commit `Stage client B`. Skip `mkdir`. Keep the same release copy and bundle filename. Compare both preview digests. Which file changed?

On the live path repeat the transfer, fast-forward, revision comparison, `./deploy.sh stage /var/www/hall-releases` and worker read checks. Keep A. In B’s SSH window change **only** `root` to the new printed line, test and reload. In L, from the original client, check that A’s digest **fails** at the file comparison. Then use the digest from the new server build.

```bash
./deploy.sh check "$site" "$digestA"
read -r -p 'B digest: ' digestB
./deploy.sh check "$site" "$digestB"
```

Expect the five passing lines for B. Reload Sera’s tab. Find **Night watch**. If you still see the old heading, try a reload with the browser cache disabled.

![](checkpoint:night)

Log out. As Bran, send **Bring a lantern.** to the same Sera. Check the outbox. Log out again.

**Visit 4.** Put A’s `root` line back, test and reload. Run `./deploy.sh check "$site" "$digestA"`. Reload and log in as Sera. Look at the heading before you look at the letters.

**Guild Hall**. Two letters. One unread. You changed which JavaScript Nginx sent. You didn’t change a single document in MongoDB.

![](checkpoint:restored)

![](checkpoint:back)

![](trace:gateTime)

### Rehearse the switch here

You can solve the case without a server. Predict which two checks pass even if the database stops answering after startup. This model uses A and B as labels for matching file digests and assumes the expected reply bodies. It makes no requests. Treat the list as the history of arrivals, oldest first.

```mamba run=checkpoint-6-4
loginPath = (hostname :: String) ->
  localPage = hostname in ['localhost', '127.0.0.1']
  base = if localPage then 'http://localhost:4100' otherwise ''
  "#{base}/api/login"

decide = (expected, served, items) ->
  return 'Check the build' unless served is expected
  return 'Check the upstream' if items is 502
  return 'Check the route' unless items is 401
  'Try the letter'

forEvery host in ['localhost', 'hall.example']
  present host, loginPath(host)

forEvery status in [502, 404, 401]
  present status, decide('B', 'B', status)

panic 'Wrong phone' unless loginPath('hall.example') is '/api/login'
panic 'Stale file' unless decide('B', 'A', 401) is 'Check the build'
panic 'No listener' unless decide('B', 'B', 502) is 'Check the upstream'
panic 'Try signing in' unless decide('B', 'B', 401) is 'Try the letter'

visit = (build, inbox) ->
  heading = if build is 'B' then 'Guild Hall · Night watch' otherwise 'Guild Hall'
  present heading, inbox.length, _.last(inbox)
  inbox.length

letters = ['Meet me at the east gate.']
visit 'A', letters
letters.push 'Bring a lantern.'
visit 'B', letters
count = visit 'A', letters
panic 'Which inbox did you use?' unless count is 2
present 'ok: checkpoint-6-4'
```

![](checkpoint:checkpoint-6-4)

Change just the last `visit` to use `letters.slice(0, 1)` instead of `letters`. Which input did you replace? Run it, read the failure and undo the change. The file check and the unsigned 401 can both pass while a real inbox read fails.

### Close the practice window · live only

Log out. In **B** compare the active site with `"$backup"` again. If you find unrelated changes, preserve them and reverse only your own edits. Otherwise use `sudoedit /etc/nginx/sites-available/hall` to restore the original root and port 3000 **with the restrictions still in place**. Test and reload. Verify the sign and ping from L. Check `/api/items` now reaches the practice app’s 404.

Only then remove the two pairs of access rules. Compare with the HTTPS backup. Expect no difference. Test and reload. Verify both names, redirects, sign, ping and the 6.3 renewal simulation. Stop the temporary process with `pm2 stop hall-api` and confirm `test-app` is still online. Leave the saved 6.2 startup list unchanged. If you ever have to interrupt the exercise, stop `hall-api` and restore the tested site before leaving.

## Where it breaks

![](diagram:session-6-4/fig2-diagnosis)

### The page opens but the letter won’t go

Start with the failed request’s **URL, status and response type**. Keep headers and credentials private.

| Observation | What to check next |
| --- | --- |
| The phone asks `localhost` | Compare `base` in the release copy with the source. Check the served digest and reload. |
| Nginx answers 403 | Compare the peer to the approved network on both locations. For files, repeat the worker read tests. Keep the restrictions. |
| `/api/items` gives 502 | Repeat the direct loopback request. If it works, compare the actual upstream in Nginx’s error log. |
| Direct 401, HTTPS 404 | Check the site, upstream and trailing slash. A missing prefix can reach Express and still miss the route. |
| The digest matches and login works, but a reload signs Sera out | Check the exact origin, tab, time since login and whether the worker kept its key. |

### No listening line

Read `pm2 logs hall-api --lines 20 --nostream` privately. Stop a restart loop with `pm2 stop hall-api`. The hall deliberately hides many startup details behind `Check MongoDB and local settings`. Check `cwd`, file ownership, the five setting names, the 64 lowercase hex characters in the generated key, the database user, URI and outbound IP. Check for an occupied port. Repeat the foreground start and direct request before returning to PM2. Never log the values to diagnose them.

### The old page can’t read a newer letter

Check the account, database and response first. Did you change how the app stores a letter? Before using an older API, check that it understands the newer documents in an isolated copy. If the data itself needs recovery, stop writes and test a verified backup in a separate database. Compare the restored records and the newer writes you’d lose before deciding what to recover. This drill covers a **page rollback**. API rollback and data recovery still need separate tests.

## Your turn

1. A friend sends “200, 200, 401.” Give two reasons to hold the release. Which additional line would rule out a stale script? Which visit would prove a write reached another account?
2. Check B against A’s digest. For rehearsal add `present decide('A', 'B', 401)` to the checkpoint. For live practice use the failed check from visit 3. Explain why a successful login wouldn’t fix the mismatch.
3. A phone on cellular gets 403 while the approved laptop gets 401 for the same unsigned request. Which rule explains both? If you have a phone, try the journey on the approved Wi-Fi during the exercise. Keep mobile networks outside the allow list.

## The quest

![](diagram:session-6-4/fig3-evidence)

Write `docs/release.md` beside your runbook in the original laptop `hall-api`. Use fictional examples. Mark each result **observed**, **modeled** or **unverified**.

- Draw the path from login to the database. Include the five setting **names**, who loads them and the two different addresses that need permission.
- Include blanks for the source and release revisions, staged folder and digest for each build. Include the script’s two commands. Point out when a build first becomes visible.
- Record the four visits, the failed check and its repair. Include your first prediction. Explain how you’d close the practice window after an interruption.
- Distinguish restoring the page, replacing an API and recovering data. Identify what you haven’t tested.

Keep the actual table and any carefully cropped evidence private. A useful pair is the successful check beside the deliberate 502, then Sera’s two fictional letters under the old heading. Omit accounts, ids, addresses and browser chrome. Never claim a phone or cloud test you didn’t run.

```bash
git status --short
git check-ignore .env
git add -- docs/release.md
git diff --cached --stat
git diff --cached
```

Check that only the template is staged and the settings are ignored. Run `git commit -m "6-4: rehearse a release and a page rollback"`. Check the last commit and clean status in both laptop projects.

### Does the Kofu greeting match the build?

Open the separate Kofu greeting project and follow **Did I get the build I made?** in [CLI and builds](https://kofu.codecomeup.com/docs/cli/). If a server gave you yesterday’s script with a 200, which line would you lose?

![](checkpoint:build)

## Side quests

Try **Which process got the setting?** in [Command line](/docs/basics/command-line/). Which setting reaches the compiler before `server.mamba` can run? In [Error-handling design](/docs/hard-parts/error-handling-design/), find the difference between what you’d show Sera and what you’d keep for the person on call.

## Before next session

On the live path confirm the sign is back, the hall is stopped and the saved startup list still points to the practice service. Remove the temporary Atlas network grant when you finish testing. Close both SSH sessions with `exit`. Review database access, domain renewal and [server charges](https://docs.digitalocean.com/products/droplets/details/pricing/). Powering off the practice Droplet leaves it billable. Verify backups and recovery before retiring any resource you need.

Keep all live settings out of your tests. In [Sparring Grounds](/learn/7-1-sparring-grounds/) you’ll work in a separate practice project on your laptop. Bring one result that looked good until you made it fail on purpose.
