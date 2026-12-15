---
title: The Gatekeeper
subtitle: Nginx, Reverse Proxies, and Process Management
hook: "Bran can see the sign on the door. Sera gets 502. Both of them hit the same server. Which part of the hall is still working?"
read: 65
artifact: "A runbook for a static page and an Express practice app behind Nginx, with separate checks for process recovery and a full reboot"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/error-handling-design/
  - /docs/basics/modules/
say:
  - "Bran refreshed the sign. Did anybody ask Node for anything?"
  - "Put a finger on the slash after the port. What path will Express see?"
  - "The process came back. Now show me the request that worked after it came back."
---

## The hook

Bran says the site’s up. He refreshes the page and reads you the sign.

> The hall is under construction.

Sera says it’s down. She asks the same server for `/api/ping` and gets `502 Bad Gateway`. Bran refreshes again. Same sign.

I’m going to give you both of their jobs. Before you touch a setting, you’ll have to tell me which person should see a change. You’ll even take the Node process down yourself. See if Bran notices.

In [Claiming Territory](/learn/6-1-claiming-territory/) you made a way back into a server. Today you give it a public page, a tiny practice API and a way to recover after a reboot. The real hall stays offline. Plain HTTP can expose or alter anything you send. Use only the practice requests here. Leave logins, tokens, letters and the client build out of this exercise.

## The idea

### Who answered Bran?

**Nginx** is a web server. Give it a directory, put `index.html` inside and it can answer Bran all by itself. For Sera it acts as a **reverse proxy**. It accepts her request, makes a second request to another server and brings back the answer. That second server is called the **upstream**. Ours is Express running in Node.

![](diagram:session-6-2/fig1-model)

Put your finger where the two trips split. Both start with HTTP on port 80. Only Sera’s trip needs a second connection, to `127.0.0.1:3000` on the practice machine. That address is **loopback**. If you type it on your laptop you’re asking your laptop. Type it in an SSH session and you’re asking the rented machine.

That’s why we [give Node a host explicitly](https://nodejs.org/api/net.html#serverlistenport-host-backlog-callback). Omitting it can make Node listen on every interface. We also leave the firewall rules from 6.1 in place. Nginx can reach Node locally without opening another public port.

### What survives a restart?

Imagine you wrote `node --require mambascript/register server.mamba` on a piece of paper. It tells you how to start the app. Who’s going to read it at three in the morning?

**PM2** runs the process in the background, keeps its output and can launch a replacement when it exits. Its **ecosystem file** is your written set of start instructions. At boot Ubuntu’s service manager, **systemd**, can start PM2. PM2 can then restore the list of processes you **saved**. Editing the file, changing the running process and saving the list are three different actions.

Here’s my bet. We can make Sera get a 502 even while PM2 says `online`. Write down one way you think that could happen.

## The demonstration

### Choose your desk

**Rehearsal.** No server or purchase needed. Skip the machine commands. Draw columns for the path Sera asked for, the path Express saw and the status she got back. Fill them in before reading each result. Run the checkpoint, then write the runbook using your predictions. Label the server and reboot checks **unverified**.

**Live practice.** Use the dedicated Ubuntu 24.04 machine from 6.1. You’ll replace the package’s sample site and reboot the machine. Stop if it serves anyone else. Confirm you can still get to the provider’s recovery console and open two fresh SSH connections as `deploy` using the login you verified in 6.1. The machine continues to cost money while you work.

| Window | Job |
| --- | --- |
| Laptop, outside SSH | Play Bran and Sera. Use the public address from your private notes in place of `203.0.113.10`, a documentation address. |
| Server A | Install Nginx and run Node in the foreground. |
| Server B | Inspect the listener, change Nginx and manage PM2. |

In A, run `whoami`, `node --version` and `sudo ufw status`. Expect `deploy`, Node 24 and an active firewall with SSH, HTTP and HTTPS allowed. Neither practice port, 3000 or 3001, needs a rule. Leave both hall repositories alone.

### Give Bran a sign

In **A**, install Ubuntu’s web server.

```bash
sudo apt update
sudo apt install nginx
sudo systemctl enable --now nginx
systemctl is-active nginx
systemctl is-enabled nginx
ls -l /etc/nginx/sites-enabled/
```

Look for `active` now, `enabled` for boot and a single `default` link pointing to the package’s sample configuration. If you find other sites, stop and check you’re on the practice machine. From the **laptop**, try `curl -i --max-time 10 http://203.0.113.10/`. Look for 200 and the Nginx welcome page. If that fails, solve the first connection before adding a second one.

In **A**, make a directory the deployment user can write and Ubuntu’s Nginx workers can read.

```bash
sudo install -d -o deploy -g www-data -m 2750 /var/www/hall-client
nano /var/www/hall-client/index.html
```

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Guild hall</title>
</head>
<body>
  <h1>The hall is under construction.</h1>
</body>
</html>
```

Save in nano with **Ctrl+O**, **Enter**, then **Ctrl+X**. The leading 2 on the directory makes new files inherit its group. Give the group read access to the page and test as the worker account.

```bash
chmod 0640 /var/www/hall-client/index.html
sudo -u www-data head /var/www/hall-client/index.html
sudoedit /etc/nginx/sites-available/hall
```

An [Ubuntu site file](https://ubuntu.com/server/docs/how-to/web-services/configure-nginx/) describes a **server block**. Save this one. The two `listen` lines accept IPv4 and IPv6. For requests with no matching name, `default_server` picks this block on each socket. The underscore is just a name.

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    root /var/www/hall-client;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

`root` says where to look. `try_files` checks for a file and then a directory. If neither exists the visitor gets 404. The directory at `/` has an index, our sign.

Enable the site **once**, after checking that `default` really is the package link. `unlink` removes the link and leaves the original file available for recovery.

```bash
sudo ln -s /etc/nginx/sites-available/hall /etc/nginx/sites-enabled/hall
sudo unlink /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

The `&&` lets the reload run only if the test succeeds. Read any warnings too. If the test fails, fix the named file and line, then repeat just the last command. To return to the untouched sample on this fresh setup, unlink only the `hall` link you created, link `/etc/nginx/sites-available/default` back into `sites-enabled/` and test before reloading. Fix the files before rebooting, even if the old page still works.

On the **laptop**, repeat Bran’s curl. Read the heading. A 200 on its own would have let the welcome page pass.

### Give Sera someone to ask

On the laptop, check that `npm view mambascript@2.0.3 version` prints `2.0.3`. If that version is unavailable, use the rehearsal and leave the installation unverified.

In **A**, make a new project beside the hall. Start in a fresh directory so you can tell which dependencies belong to the practice app.

```bash
mkdir ~/test-app && cd ~/test-app
npm init -y
npm pkg set type=commonjs
npm install express@5 mambascript@2.0.3
nano server.mamba
```

If the directory already exists, inspect it before continuing. We’ll use CommonJS for PM2’s configuration and the MambaScript loader for the server. The special 404 gives you a clue for one path without echoing everything a stranger might put in a URL.

```mamba
grab express from 'express'

app = express()
port = Number(process.env.PORT or '3000')

app.get '/health', (req, res) ->
  res.json {status: 'ok'}

app.get '/api/ping', (req, res) ->
  res.json {pong: yes, path: req.path}

app.use (req, res) ->
  message = if req.path is '/ping' then 'no route for /ping' otherwise 'Not found'
  res.status(404).json {error: message}

app.listen port, '127.0.0.1', (err) ->
  panic err if err exists
  present "listening on #{port}"
```

In **A**, check the code and start it. The last command holds that terminal.

```bash
npx mamba --strict -c -p server.mamba
PORT=3000 node --require mambascript/register server.mamba
```

Wait for `listening on 3000`. In **B**, inspect the address and try both routes.

```bash
ss -ltn 'sport = :3000'
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/api/ping
```

Look in the **local** address column for `127.0.0.1:3000`. Stop the app with **Ctrl+C** in A if it shows a wildcard or public address. Check the host in `app.listen`. Expect 200 on both requests, first `{"status":"ok"}` and then `{"pong":true,"path":"/api/ping"}`.

On the **laptop**, `curl --max-time 5 http://203.0.113.10:3000/health` should fail to connect. A refusal or a timeout can happen for several reasons. You have stronger evidence in the listener address and the firewall rules. If you get an HTTP reply there, stop and identify the machine and listener before continuing.

Now ask for `http://203.0.113.10/api/ping` from the **laptop** with `curl -i`. Predict it first. Node’s listening, but nobody told Nginx about it yet. On this fresh site Nginx looks for a file and returns its own 404.

### Follow one slash

In **B**, use `sudoedit /etc/nginx/sites-available/hall`. Inside `server`, just above `location /`, add this block. Leave the static block in place.

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Of these two [prefix locations](https://nginx.org/en/docs/http/request_processing.html), the longer match wins. `/health` stays on the file side. `/api/ping` takes the proxy. Nginx passes the host and sets the peer address and scheme it saw on the first connection. The app doesn’t use those headers for identity. Read [Express behind proxies](https://expressjs.com/en/guide/behind-proxies/) before changing what Express trusts.

In **B**, apply this and every later Nginx edit with the same check.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

On the **laptop**, run the pair. Keep these commands handy.

```bash
curl -i --max-time 10 http://203.0.113.10/
curl -i --max-time 10 http://203.0.113.10/api/ping
```

Bran gets the heading. Sera gets 200 and `{"pong":true,"path":"/api/ping"}`. Compare the path with B’s direct request.

Here are the two response bodies from a local rehearsal. We asked Node for `/health` directly, then sent `/api/ping` through Nginx.

![](checkpoint:success)

Now give the port a tail. Change only the end of `proxy_pass` to `:3000/;` in **B**. Test, reload and repeat the pair. Bran still sees the sign. Sera gets a second kind of 404.

```text
HTTP/1.1 404 Not Found
…
{"error":"no route for /ping"}
```

Only your Express handler writes that sentence. Ask B for `/api/ping` directly again. It works. Which four characters disappeared on Sera’s trip?

| End of `proxy_pass` | Incoming path | Path Express sees |
| --- | --- | --- |
| `:3000;` | `/api/ping` | `/api/ping` |
| `:3000/;` | `/api/ping` | `/ping` |
| `:3000/desk/;` | `/api/ping` | `/desk/ping` |

For this simple prefix match, [a URI after the upstream address](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass) replaces the matching `/api/`. A single slash counts. Without a URI the original request path passes through here. Our hall also expects `/api/`. Restore `:3000;`, test, reload and verify the exact 200 body again.

![](trace:gateSlash)

### Take Node away

In **A**, press **Ctrl+C**. Run the laptop pair. The sign stays up. Sera gets 502. In **B**, repeat the direct ping and read the recent errors.

```bash
curl -i http://127.0.0.1:3000/api/ping
sudo tail -n 10 /var/log/nginx/error.log
```

The direct connection should fail. Find your request by time and path. A line containing `Connection refused` and `while connecting to upstream` tells you where Nginx stopped. Keep the log private. Write down those words, then draw the last point Sera reached.

### Give PM2 the same instructions

In **A**, still in `~/test-app`, save this as `ecosystem.config.js`. It’s [PM2 configuration](https://pm2.keymetrics.io/docs/usage/application-declaration/). `cwd` sets the working directory, `interpreter` selects Node and `node_args` loads the same MambaScript support you used by hand.

```js
module.exports = {
  apps: [{
    name: 'test-app',
    cwd: __dirname,
    script: 'server.mamba',
    interpreter: 'node',
    node_args: '--require mambascript/register',
    exec_mode: 'fork',
    instances: 1,
    watch: false,
    autorestart: true,
    env: { NODE_ENV: 'production', PORT: '3000' }
  }]
}
```

In **B**, use the system installation of Node from 6.1. Install [PM2](https://pm2.keymetrics.io/docs/usage/quick-start/) once, then run the app as `deploy`. A root-owned package installation and a root-owned app are different choices. Keep `sudo` off the app commands.

```bash
cd ~
sudo npm install --global pm2
command -v pm2
pm2 --version
cd ~/test-app
pm2 start ecosystem.config.js
pm2 list
pm2 logs test-app --lines 5 --nostream
```

Look for `test-app`, `online` and the listening message. Repeat Sera’s curl. Close **A** with `exit` and ask again. The app answers even with A gone.

Check a second promise. In **B**, write down the process ID printed by `pm2 pid test-app`. Send a termination signal to just this practice process.

```bash
pm2 sendSignal SIGTERM test-app
```

Give it a moment. Repeat `pm2 pid test-app` and `pm2 list`. Expect a new ID, a higher restart count and a working ping. You just watched PM2 replace an exited worker. `pm2 stop test-app` would have told PM2 to keep it stopped.

### Win the bet

In **B**, edit `ecosystem.config.js`. Change only `PORT` to `'3001'`. Leave Nginx alone.

```bash
pm2 restart ecosystem.config.js --update-env
pm2 list
pm2 logs test-app --lines 5 --nostream
```

After the new listening line, ask for the **same path** at both addresses.

```bash
curl -i http://127.0.0.1:3000/api/ping
curl -i http://127.0.0.1:3001/api/ping
```

The old port refuses the connection. The new one gives you pong. On the **laptop**, Sera gets 502 while PM2 says `online`. What would happen if you restarted the same configuration five more times?

Restore `'3000'`, repeat the restart command and check the direct and public pings. Leave 3001 closed. Save only the arrangement you intend to get back.

Compare these three results from the same local test. For each request we printed just the status with `curl -sS -o /dev/null -w '%{http_code}\n'` followed by the URL. We tried the working rule, the extra slash, then an upstream with nothing listening.

![](checkpoint:codes)

### Ask the machine to start without you

In **B**, run `pm2 startup` as `deploy`. It prints a privileged setup command. Read it before using it. Check the PM2 program against `readlink -f "$(command -v pm2)"`, the account against `whoami` and the home directory against `echo "$HOME"`. Expect systemd, `-u deploy` and `--hp` with that user’s home. Use only trusted system program directories in the privileged command’s search path. Stop if the paths point into a project or an unfamiliar installation.

Run the reviewed command printed for **your** installation. That installs the [PM2 startup service](https://pm2.keymetrics.io/docs/usage/startup/). Then, as `deploy`, check that only the intended practice app is online and save the list.

```bash
systemctl is-enabled pm2-deploy
pm2 list
pm2 save
test -s ~/.pm2/dump.pm2 && echo 'saved list exists'
uptime -s
```

Look for `enabled` and the saved-list confirmation. The dump can contain environment values. Keep it private. Record the boot time. When the configuration changes later, check the running list and save again.

Confirm the recovery console is available, your work is saved and you’re on the disposable practice server. In **B**, run `sudo reboot`. Your SSH session will drop.

When the machine comes back, **before running any PM2 command**, try both laptop requests. Reconnect as `deploy`, then check the boot time and services.

```bash
uptime -s
systemctl is-active nginx pm2-deploy
pm2 list
curl -i http://127.0.0.1:3000/api/ping
```

You want a new boot time, two active services, the practice app online and both public answers back. It may take a moment for the services to start. A low app uptime alone could mean somebody just restarted Node. Which check rules that explanation out?

![](trace:gateBoot)

### Rehearse two faults at once

Keep Nginx pointed at 3000. Imagine the app moved to 3001 **and** the slash came back. Will you see the missing prefix yet? Predict the four rows before you run this model. It assumes Nginx is running, only one practice port has a listener and the boot checks use the repaired proxy path. It opens no sockets.

```mamba run=checkpoint-6-2
# Both URLs use the same /api/ location. Only the slash after the port changes.
forward = (path :: String, slash :: Boolean) ->
  return path unless slash
  '/' + path.slice '/api/'.length

probe = (port, slash) ->
  path = forward '/api/ping', slash
  return '502' unless port is 3000
  return "404 #{path}" unless path is '/api/ping'
  "200 #{path}"

forEvery port in [3000, 3001]
  forEvery slash in [no, yes]
    present port, slash, probe(port, slash)

panic 'Check the prefix' unless probe(3000, no) is '200 /api/ping'
panic 'Which path arrived?' unless probe(3000, yes) is '404 /ping'
panic 'Who could answer?' unless probe(3001, yes) is '502'

boot = (enabled, saved) ->
  return 'no service' unless enabled
  return 'no app' unless saved
  probe saved.port, no

panic 'Check startup' unless boot(no, {port: 3000}) is 'no service'
panic 'Save the app' unless boot(yes, nothing) is 'no app'
panic 'Check the saved port' unless boot(yes, {port: 3001}) is '502'
panic 'Try the saved app' unless boot(yes, {port: 3000}) is '200 /api/ping'
present 'ok: checkpoint-6-2'
```

![](checkpoint:checkpoint-6-2)

Look at the last two rows. Until a request reaches Express, it can’t tell you that the path is wrong. Repair just the port. Which symptom comes next?

## Where it breaks

![](diagram:session-6-2/fig2-diagnosis)

### Neither request reaches your page

In the SSH session, try `curl -i http://127.0.0.1/`. If you see the sign there, compare the laptop address, the provider’s network rules and `sudo ufw status`. If the local request fails too, check `systemctl status nginx --no-pager` and `sudo journalctl -u nginx -n 20 --no-pager`. A welcome page means a server did answer. Inspect the enabled links and the last test and reload. For a 403 on the index, repeat the read as `www-data` and check directory traversal permissions.

### Bran sees the sign and Sera gets an error

Start with the exact upstream address in the active site. Run the direct ping from the server and the public ping from the laptop.

| Direct ping | Public ping | Next move |
| --- | --- | --- |
| Connection refused | 502 | Compare `ss -ltn` with the Nginx error line. Check the process and its configured port. |
| 200 | 502 | Match the log’s upstream address and timestamp to your test. Check the loaded site and whether the process keeps exiting. |
| 200 | 404 with `no route for /ping` | Fix the prefix replacement. Test, reload and repeat. |
| 200 | Nginx’s file 404 | Check which site and location matched. Did you reload? |
| 404 | 404 | Check the method, path and running app before editing Nginx. |

A 502 means a gateway couldn’t get a usable upstream response. The number alone won’t tell you which repair to make. A healthy `/health` can coexist with a broken `/api/ping`.

### It only worked until the reboot

Check `systemctl status pm2-deploy --no-pager` and `sudo journalctl -u pm2-deploy -b --no-pager`. A missing unit sends you back to the startup command. If it started but the list is wrong, check the login account and that you saved the intended process. If the app keeps restarting, inspect `pm2 logs test-app --lines 50 --nostream`. Fix the first error, verify both pings, save the corrected list and repeat the reboot check. A manual start can restore service while leaving the boot problem unsolved.

## Your turn

Sera sends three notes. Write your next check and what you expect to learn **before** proposing a fix.

1. “The sign’s here. I got a 404.” Ask for one more detail that distinguishes the file server’s miss from the practice API’s miss.
2. “You showed me a green process. I still get 502.” Give two different observations that would locate the listener.
3. “It came back when I started it.” Which evidence disappeared when she did that? Write the order you’ll use on the next boot.

For rehearsal, change the saved port in the checkpoint’s last check to 3001. Predict the failure, run it and put it back. For live practice, inspect the next two requests in `sudo tail -n 10 /var/log/nginx/access.log`. Match the times, paths and statuses. Which request needed the upstream?

## The quest

![](diagram:session-6-2/fig3-evidence)

Write `docs/runbook.md` in the **laptop** copy of `hall-api`. A runbook is a short set of instructions someone else can follow during an outage. Open with the sign and the ping. Say what each proves. Mark each result **observed**, **modeled** or **unverified**.

- Include the edit, enabled-link check, syntax test and reload. Show the path Express got with and without the slash.
- Give the two curl commands using example addresses. Add the moved-port result and the smallest repair for each of Sera’s notes.
- Include the PM2 start, list, logs and restart commands. Explain when to remove a retired process with `pm2 delete test-app` and when to save a changed list. Keep the practice app for now.
- Locate PM2’s output and error files under `~/.pm2/logs/`, the private saved list, Nginx’s access and error logs under `/var/log/nginx/` and both service journals. Include the boot checks in order.
- Record separate results for leaving the shell, replacing a worker and rebooting. On the live path keep `6-2-502.png` and `6-2-after-reboot.png` **outside the repository** in private notes. Capture the relevant error and the fresh app row. Pair that row with the changed boot time and both public results.

Keep real addresses, account details, environment values, logs and screenshots out of Git. Review the example instructions on the laptop.

```bash
git status --short
git check-ignore .env
git add -- docs/runbook.md
git diff --cached --stat
git diff --cached
```

Once you’ve confirmed `.env` is ignored and only the public template is staged, run `git commit -m "6-2: trace the sign and the ping"`. Check `git log --oneline -1` and `git status --short`.

### Follow a click beyond the proxy

Use the fullstack greeting on your laptop. Try **Two replies behind one address** in [Kofu server rendering](https://kofu.codecomeup.com/docs/rendering/). Watch the first click on **Say hello**. Copy just the request paths, replacing the action identifier with `:id`. Which paths would miss the hall’s `/api/` rule?

![](checkpoint:click)

## Side quests

In [Error-handling design](/docs/hard-parts/error-handling-design/), find three cases where Sera might say “I can’t read the letter.” Which one can happen before a request ever reaches Express? In [Modules](/docs/basics/modules/), follow `grab express` through the CommonJS loader. Which line of the PM2 configuration lets Node load a `.mamba` file?

## Before next session

On the live path leave Nginx serving the sign and PM2 running `test-app` on loopback, back on 3000. Close SSH with `exit`. The real hall still has no server settings. Its startup checks settings, connects to MongoDB and prepares the models before listening. It has neither of our practice routes. Later you’ll test it with a real hall request.

Keep your runbook on the laptop. In [The Teleportation Network](/learn/6-3-the-teleportation-network/) you’ll give the sign and ping a name and HTTPS. You can rehearse without buying anything. Live work needs the practice server and control of a dedicated DNS zone. Check registration and renewal costs before spending money.
