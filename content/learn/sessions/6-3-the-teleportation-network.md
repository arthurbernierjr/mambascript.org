---
title: The Teleportation Network
subtitle: DNS, domains and TLS certificates
hook: "Sera opens the hall. Bran adds www and gets a certificate warning. Both names lead to the same machine. What changed?"
read: 65
artifact: "A tested explanation of the www warning in hall-api/docs/domain.md and, on the live path, two HTTPS names with a checked renewal schedule"
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/hard-parts/modules-in-depth/
  - /docs/basics/modules/
say:
  - "What name did Bran type? Keep it on the page while you follow the alias."
  - "If TLS fails before the request goes out, what can the Nginx access log tell you?"
  - "The timer has a next run. Where would you look to see whether the last run worked?"
---

## The hook

Sera copies the address from her browser. Bran types it from memory.

```text
Sera    https://hall.example/api/ping        {"pong":true,"path":"/api/ping"}
Bran    https://www.hall.example/api/ping    certificate name mismatch
```

You check the address behind each name. Same number. You check the Nginx access log from [The Gatekeeper](/learn/6-2-the-gatekeeper/). You find a ping at the time of Sera’s visit. No second ping when Bran tried.

Would you edit a DNS record, ask for a new certificate or restart the app? Write your first guess. Beside it, write one observation that would make you change your mind.

You can solve the case and complete the quest here **without buying anything**. The names under `.example` and the sample addresses are fictional. Use the checkpoint and the printed evidence. Read the live steps for context and leave the network and server commands alone.

**Live** work uses your own dedicated practice domain and the Ubuntu server you set up in [6.1](/learn/6-1-claiming-territory/) and 6.2. Read the cost check below before you choose. Allow extra time for DNS. You can finish the case while you wait.

## The idea

### What changes when you add three letters?

Copy Bran’s URL. Circle `www.hall.example`. Underline `/api/ping`. You’ll use the circled part twice before you send the underlined part once.

First the client needs an address. It uses the **Domain Name System** (DNS). A **resolver** looks for an answer in its cache. Starting cold, it can follow referrals from the root to the top-level domain and on to the **authoritative nameservers** for your domain. These are the servers that publish your set of DNS records, called a zone.

For the case, imagine the zone contains these two records.

| Name | Type | Answer |
| --- | --- | --- |
| `hall.example` | `A` | `203.0.113.10` |
| `www.hall.example` | `CNAME` | `hall.example.` |

The `A` gives an IPv4 address. The `CNAME` gives another name to look up. Following it gets Bran the same address as Sera. Look back at the circle. **The browser still has `www.hall.example` in its address bar.** An HTTP redirect could change the URL. Following an alias during a DNS lookup leaves it alone.

![](diagram:session-6-3/fig1-model)

Now the client needs a secure connection. **Transport Layer Security** (TLS) protects the data in transit and lets the client check the server’s identity. During the opening exchange, called the handshake, the client usually sends the hostname using [Server Name Indication](https://nginx.org/en/docs/http/configuring_https_servers.html). SNI helps Nginx choose a certificate before it sees any HTTP path. With no matching name, the default HTTPS server for that address and port may present its own certificate.

The server proves it holds the corresponding private key. The client checks the chain back to a trusted authority, the validity period and the requested name. Find the names in the certificate’s [Subject Alternative Name extension](https://www.rfc-editor.org/rfc/rfc9525.html), often shortened to SAN. For this exercise we’ll use two exact DNS names.

Only after TLS succeeds does our client send `GET /api/ping` through the encrypted connection. That’s when Nginx can look up `location /api/` and pass the request to Express. If Bran stops at a name warning, where would you expect to find the last useful evidence?

### Why two people can get different answers

A resolver stores an old address at second 100. Its time to live, or **TTL**, is 300 seconds. At second 120 you change the address and lower the new record’s TTL to 60. Can the resolver still hand out the old address at second 399?

Yes. It hasn’t seen your new instructions. If it keeps the old answer for its full TTL, it can use that answer until second 400. A resolver can also [cache a negative answer](https://www.rfc-editor.org/rfc/rfc2308.html), such as an earlier lookup for a name that didn’t exist. A blank answer on one laptop gives you a reason to check what the nameservers publish.

![](trace:teleportTime)

### Who gets to ask for a certificate?

A registrar handles registration of a domain. The DNS provider publishes its records. The same company can do both jobs. A certificate authority has a different question. Can the person requesting the certificate demonstrate control of **each** requested name?

On the live path, **Certbot** requests and installs the certificate. It uses the Nginx plugin to answer a [Let’s Encrypt HTTP-01 challenge](https://letsencrypt.org/docs/challenge-types/). For each name that needs validation, Certbot arranges for a temporary response under `/.well-known/acme-challenge/`. Let’s Encrypt begins its check on public HTTP port 80. It can follow a limited number of HTTP or HTTPS redirects on ports 80 and 443. A working HTTPS home page alone tells you little about that challenge path.

## The demonstration

### Solve the case before you touch a server

Here’s what the resolver returned for Bran, followed by an excerpt from the certificate his client received. For this case the chain and dates check out.

```text
www.hall.example.  300  IN  CNAME  hall.example.
hall.example.      300  IN  A      203.0.113.10

X509v3 Subject Alternative Name:
    DNS:hall.example
```

Put your finger on the name Bran circled. Can you find it below the blank line?

Now run this model. Both names use the same cached address. Predict the two address readings, then predict which of the two visits with `[apex]` will get through. The **apex** is the name at the root of the zone, here `hall.example`.

```mamba run=checkpoint-6-3
apex = 'hall.example'
alias = "www.#{apex}"
current = '203.0.113.10'
cache = {value: '198.51.100.7', stored: 100, ttl: 300}

addressAt = (second :: Number) ->
  return cache.value if second < cache.stored + cache.ttl
  current

visit = (host :: String, second :: Number, names) ->
  address = addressAt second
  return 'old address' unless address is current
  return 'name mismatch' unless host in names
  'ping'

check = (actual :: String, expected :: String) ->
  panic make Error "Expected #{expected}, got #{actual}" unless actual is expected
  present actual

both = [apex, alias]
check addressAt(399), '198.51.100.7'
check addressAt(400), '203.0.113.10'
check visit(alias, 399, both), 'old address'
check visit(apex, 400, [apex]), 'ping'
check visit(alias, 400, [apex]), 'name mismatch'
check visit(alias, 400, both), 'ping'
present 'ok: checkpoint-6-3'
```

![](checkpoint:checkpoint-6-3)

The model stops at the first difference it finds. It assumes a fresh answer at expiry, a working route and an otherwise valid certificate. The word `ping` is a prediction. The code never contacts a server.

**Try a change.** Replace `both` with `[apex]` in the last check only. What does the error say? Would waiting another 300 seconds help? Restore the line and run again.

One fix for the case is to get a certificate listing both names and make sure Nginx presents it for both. A certificate already on disk could have the right names while the server sends the wrong one. Check the certificate that arrives before requesting another.

![](trace:teleportNames)

### Check the repair in a local test

Here are the results from a separate test on one computer. A local DNS server answered for the fictional names. A local Nginx server presented a self-signed certificate we trusted explicitly for these requests. We supplied the local connection address to curl while keeping the names in the URLs. This lets us test the name checks without registering a domain or changing the computer’s trust settings.

First read three short answers from `dig`, a command that asks DNS questions. In order, the questions were “What’s the apex A record?”, “What’s the www CNAME?” and “What IPv4 address do I get for www?” Which answer takes two lines?

![](checkpoint:zone)

Next we sent an HTTP request to each name for `/api/ping?gate=east`. The 301 response asks the client to try another URL. Trace the path and query through both `Location` headers. Does either redirect drop the `www`?

![](checkpoint:redirect)

Finally, find Bran’s name on the test certificate. What changed since the opening case?

![](checkpoint:names)

With that certificate, both HTTPS names returned the heading “The hall is under construction.” at `/` and `{"pong":true,"path":"/api/ping"}` at `/api/ping`. Asking for `other.hall.example` on the same server failed verification. Point to the two names that passed. Could any of these local checks establish that a public authority would issue or renew a certificate?

**Rehearsal.** Keep those answers. As you read the live steps, make two columns in your notes. Put every statement about the **domain registration** in one column and every statement about the **certificate** in the other. Who renews each one? Who charges for it? When would you know you were about to lose it?

### Live · Check the costs and your starting point

Use a separate domain you own and control, with no existing site, mail or other users depending on it. If you’re considering a purchase, compare the full price today with the [renewal terms and fees](https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en). Check the term, taxes, privacy options and automatic renewal setting. Record the renewal date and price privately. Skip hosting, mail and paid certificate extras for this exercise.

Let’s Encrypt issues certificates at no charge. Registration renewals and [server charges](https://docs.digitalocean.com/products/droplets/details/pricing/) are separate. Powering off a Droplet leaves it billable. Plan when you’ll review those costs. Choose names you can make public. Certificates can appear in [public transparency logs](https://letsencrypt.org/docs/ct-logs/).

Use Bash on your laptop. Ubuntu under WSL works too. You’ll need `dig`, `curl` and OpenSSL 3. On Ubuntu, `sudo apt update` followed by `sudo apt install bind9-dnsutils curl openssl` supplies those tools. Keep a second terminal for your `deploy` SSH session. Leave the local hall and database stopped. Work one command at a time. Enter each `read` line separately and answer its prompt before continuing. Stop on unexpected output or errors.

On the **laptop**, set these variables by answering the prompts with your own values. Enter a plain domain such as the one you registered, without `www.`, a scheme, a trailing dot or a path. Use the public IPv4 address you verified in 6.2.

```bash
read -r -p 'Practice domain: ' domain
read -r -p 'Practice server IPv4: ' ip
curl -fsS "http://$ip/"
curl -fsS "http://$ip/api/ping"
dig "$domain" NS +noall +comments +answer
```

Look for the heading “The hall is under construction.” and `{"pong":true,"path":"/api/ping"}`. If either is missing, reopen the 6.2 runbook first. Compare the NS names to the delegation in your registrar account. Find the DNS panel for those nameservers. If the delegation hasn’t appeared yet, wait and check again.

### Live · Publish two records

This walkthrough uses plain DNS with a direct IPv4 connection to Nginx. If the provider offers a proxy, use DNS-only records for this new practice site. Leave the nameserver delegation alone. Record the original values privately. Replace only confirmed parking entries for these two names on your unused domain. Stop if you find records you don’t understand.

| Type | Host in the zone | Value to enter | TTL |
| --- | --- | --- | --- |
| `A` | `@` | Your server’s public IPv4 address | Provider default |
| `CNAME` | `www` | Your full bare domain | Provider default |

Many panels use `@` for the apex. Some use an empty host field. A trailing dot on a full target name marks it as complete in a zone file. Check the saved result in your panel. The target should appear once, with no repeated domain suffix.

On the **laptop**, enter one of the authoritative nameservers you saw above. Repeat the prompt and the first two queries with each of the other nameservers.

```bash
read -r -p 'Authoritative nameserver: ' ns
dig @"$ns" "$domain" A +norecurse +noall +comments +answer
dig @"$ns" "www.$domain" CNAME +norecurse +noall +comments +answer
for name in "$domain" "www.$domain"
do
  dig "$name" A +noall +comments +answer
  dig "$name" AAAA +noall +comments +answer
done
```

For the direct queries look for `status: NOERROR`, `aa` among the flags and the records you entered. The loop asks your configured resolver. Both IPv4 lookups should end at the single intended address. Check again using another network if possible. The `www` answer can include the alias line too.

An `AAAA` gives an IPv6 address. In this IPv4-only exercise expect successful lookups with no `AAAA` record. The alias itself can still appear. Stop if an unexpected IPv6 address shows up. [Let’s Encrypt tries IPv6 first](https://letsencrypt.org/docs/ipv6-support/) when both are published. A wrong reply there can break validation even when IPv4 works.

### Live · Give the site both names

On the **server**, use the same bare domain. The laptop’s variables don’t travel with you over SSH. Check your PM2 process and the enabled site, then save a copy outside Nginx’s active configuration. Keep the printed backup path in your private notes.

```bash
read -r -p 'Practice domain: ' domain
pm2 list
ls -l /etc/nginx/sites-enabled/
sudo nginx -t
```

Continue only with `test-app` online, `hall` as the sole enabled site from 6.2 and a successful configuration test.

```bash
backup=$(sudo mktemp /root/hall-before-tls.XXXXXXXX)
sudo cp /etc/nginx/sites-available/hall "$backup" && printf '%s\n' "$backup"
printf 'server_name %s www.%s;\n' "$domain" "$domain"
```

After you see the backup path, run `sudoedit /etc/nginx/sites-available/hall`. Replace `server_name _;` with the **printed line**, including the final semicolon. Save. Keep the two `location` blocks and the existing listeners. Test and reload on the **server**.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

Back on the **laptop**, check the body as well as the status for each name. Use the terminal because some browsers upgrade to HTTPS automatically.

```bash
for name in "$domain" "www.$domain"
do
  printf '\n%s\n' "$name"
  curl -sS -w '\n%{http_code}\n' "http://$name/"
  curl -sS -w '\n%{http_code}\n' "http://$name/api/ping"
done
```

For each name, expect the 6.2 heading and the ping JSON, each with 200. This checks both routes from your network. The default site can answer even for a misspelled host, so read the saved `server_name` line too.

### Live · Ask for one certificate

On the **server**, these commands assume a fresh Ubuntu 24.04 installation with the distribution’s packages. If you already manage certificates another way, keep that installation separate. Review [Ubuntu’s Certbot guide](https://manpages.ubuntu.com/manpages/noble/man7/certbot.7.html) for the options used here.

```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx --dry-run -d "$domain" -d "www.$domain"
```

Read the prompts and review the terms before agreeing. The dry run contacts the staging service using your real names. It can temporarily change and reload Nginx during validation. Check that the simulation succeeds for both names. If it fails, diagnose that first. Repeated live requests can hit [issuance limits](https://letsencrypt.org/docs/rate-limits/).

Now request the live certificate and ask Certbot to install the redirect. On the **server**, stop at any error.

```bash
sudo certbot --nginx --redirect -d "$domain" -d "www.$domain"
sudo nginx -t
sudo certbot certificates
sudo cat /etc/nginx/sites-available/hall
```

Find the certificate name, both domains and the expiry in the listing. Use the actual certificate name in your notes. Certbot can add a suffix. In the site file look for a TLS listener, `ssl_certificate` and `ssl_certificate_key`, the HTTP redirect and your two locations. Leave the private key file closed. The layout varies by version.

Which two lines still send the page and the ping in different directions? Find `try_files` and `proxy_pass` before you leave this terminal.

### Live · Keep both names in the test

On the **laptop**, start with HTTP. Leave off `-L` so you can inspect the redirect itself. Follow it with separate HTTPS requests.

```bash
for name in "$domain" "www.$domain"
do
  printf '\n%s\n' "$name"
  curl -sSI "http://$name/api/ping?gate=east"
  curl -sS -w '\n%{http_code}\n' "https://$name/"
  curl -sS -w '\n%{http_code}\n' "https://$name/api/ping"
done
```

For each name, find the redirect status and the `Location` header. Expect 301 with this setup. Only the scheme should change. Read the hostname, the path and `?gate=east` aloud. Then check the 200s, the heading and the ping body again. A redirect alone could send you to a broken destination.

Check what the server actually presents, still on the **laptop**.

```bash
for name in "$domain" "www.$domain"
do
  printf '\n%s\n' "$name"
  openssl s_client -connect "$name:443" -servername "$name" </dev/null |
    openssl x509 -noout -issuer -dates -ext subjectAltName
done
```

Find both `DNS:` entries each time. Read the issuer and compare the current time with `notBefore` and `notAfter`. Copy the actual end date into your private notes. The OpenSSL pipeline lets you inspect the first certificate. The preceding [curl requests verify the certificate and hostname](https://curl.se/docs/sslcerts.html). Leave verification enabled.

Now make **one** change on the laptop. Keep the server address and ask for it by number.

```bash
curl -sS "https://$ip/"
```

On this single-site setup, expect a name error, often `curl: (60)`. You asked for an IP address and the certificate lists two DNS names. Some servers refuse the handshake earlier. Read the actual error. A timeout alone can’t establish a mismatch. Never use `-k` to turn the refusal into a pass.

### Live · Put renewal to the test

On the **server**, check the real installation against the staging service. Then inspect the schedule and the service history.

```bash
sudo certbot renew --dry-run
systemctl list-timers --all certbot.timer --no-pager
sudo journalctl -u certbot.service -n 30 --no-pager
```

Find a simulated success **for your certificate**. A run that tried zero renewals doesn’t count. Look for a future `NEXT` time for the Ubuntu package’s timer. On a fresh install the service journal may be empty. A successful manual test, a scheduled attempt and an actual renewal are three different observations.

Set an independent reminder well ahead of the expiry you read and arrange recurring checks of the served certificate. Recheck both names after renewal and update the reminder when the dates change. [Let’s Encrypt retired its expiry email service](https://letsencrypt.org/docs/expiration-emails/). A domain renewal reminder from the registrar covers a different deadline.

## Where it breaks

![](diagram:session-6-3/fig2-diagnosis)

### The old page keeps coming back

Suppose one authoritative server gives `203.0.113.10` and another gives `198.51.100.7`. Would clearing your laptop’s cache bring them into agreement?

Check the delegation and the saved records at the active DNS provider. If the authoritative servers disagree, check the provider’s publication status. If they agree, compare the cached replies and remaining TTLs from two networks. A negative answer, a timeout and `SERVFAIL` are different results. Read the status before deciding to wait.

**Live only.** You can test a known destination from the **laptop** while keeping the hostname. Use your own server address and domain.

```bash
curl --resolve "$domain:443:$ip" -sS "https://$domain/api/ping"
```

On a direct connection, `--resolve` supplies an address for that host and port for this command. The URL and TLS name check stay intact. If that succeeds while the ordinary lookup leads elsewhere, investigate DNS. A forced address can’t tell you where other visitors go.

### The right certificate is on the server and Bran still gets a warning

Compare the output of `sudo certbot certificates` with the SANs returned by OpenSSL for **Bran’s** name. If only the served certificate is wrong, check the enabled site, TLS listener, `server_name` and certificate file selected for that name. After a fix, test Nginx before reloading and repeat the external check.

If the existing certificate itself lacks `www`, verify HTTP for both names. Use `--cert-name` with the certificate name from the listing when [updating the set of names](https://eff-certbot.readthedocs.io/en/stable/using.html#changing-a-certificate-s-domains). Include every name you intend to keep. Avoid requesting duplicates while you diagnose the problem.

If an edit damages the practice site, compare it with the saved copy on the server using `sudo diff -u "$backup" /etc/nginx/sites-available/hall`. That copy is HTTP-only. Before issuance you can restore it with `sudo cp "$backup" /etc/nginx/sites-available/hall`, test and reload. After issuance, preserve the working TLS configuration and repair the affected lines. Stay with the placeholder until all checks pass.

### Renewal fails even though the page opens

Read the failing name and challenge in the dry run. Check its public IPv4 and IPv6 replies. Look at both the provider firewall and the server firewall for HTTP reachability. Check which site receives requests for that name and whether a redirect loop or a special `location` takes over the challenge path. A made-up token returning 404 tells you little about what happened during validation.

After correcting the cause, rerun the simulation. If the simulation succeeds but the timer has no future run, inspect `systemctl status certbot.timer`. On the fresh Ubuntu package installation, if that unit is present but disabled and no other scheduler manages renewal, `sudo systemctl enable --now certbot.timer` schedules it. Confirm `NEXT` again. Keep checking the certificate from outside the machine.

## Your turn

1. **Replay Bran’s visit.** Cover the answer to the opening case. In order, write the name he typed, the address returned, the name his client checked and the point at which the request stopped. Which observation ruled out a restart of Express as the fix?
2. **Change the failure.** Both SANs are present. Sera sees the heading over HTTPS but `/api/ping` gives 502. Find the two checks in your 6.2 runbook that separate a stopped process from a wrong upstream address. Explain why ordering another certificate would leave that 502 untouched.
3. **Read a renewal report.** A fictional timer has a run scheduled for tomorrow. Yesterday’s journal says validation failed for `www`. The certificate is still valid today. Give the first two checks you’d make now. What observation would prove a later renewal reached the browser?
4. **Live only.** Open both HTTPS names from another network if available. Use a phone on cellular only if you’re comfortable with any data charges. Check the heading and the ping. Record which names and networks you actually tried.

## The quest

![](diagram:session-6-3/fig3-evidence)

In your local `hall-api` repository, create `docs/domain.md` beside the runbook. Use the fictional values from this page, even if you also finished the live setup. Someone who missed the session should be able to solve Bran’s case from your notes.

| Section | What to include |
| --- | --- |
| The two names | Draw the A and CNAME answers. Give the two predictions at seconds 399 and 400 and the results you got. |
| The missing request | Copy the single-name SAN line. Explain why there’s no path for Express to inspect. Give the change that made the last checkpoint pass. |
| The return trip | Write both redirect destinations including the query. Compare the heading and ping. State which evidence came from the local test and which code you ran yourself. |
| The two renewals | Separate domain registration from certificate expiry. Explain what the scheduled time, journal, simulation and served dates each tell you. |
| If it breaks | Start with DNS, check the HTTP redirect and then the HTTPS certificate. Finish at the Nginx location and upstream. Give the next check for each failure you traced. |

For rehearsal, label issuance and renewal as untested.

**Live only.** Keep the actual records, provider details, costs, renewal dates, backup path, command output and monitoring plan outside the repositories. In those private notes, save a cropped certificate view as `6-3-lock.png` and the successful simulation as `6-3-dry-run.png`. Omit unrelated account and terminal details.

Review the example file on the **laptop** from `hall-api`. Check that Git still ignores `.env`.

```bash
git status --short
git check-ignore .env
git add -- docs/domain.md
git diff --cached --stat
git diff --cached
```

Check that only the intended fictional notes are staged. After review, run `git commit -m "6-3: trace two names through DNS and TLS"`. Check `git log --oneline -1` and `git status --short`. Keep your original notes private.

### Same server, different origin

Try **One machine, two origins** in [Kofu server functions](https://kofu.codecomeup.com/docs/actions/). Both tabs can load the greeting over local HTTP. Only one sends the expected origin when you click **Say hello**. Which request tells you the app refused it? How does that differ from Bran’s certificate warning?

![](checkpoint:origin)

## Side quests

Try **Which name does the browser use?** in [Modules](/docs/basics/modules/). What changes if Bran drops the leading slash from the path? Follow [Modules in depth](/docs/hard-parts/modules-in-depth/) to identify the program that loads the server modules. Where would you look for the browser’s bundle instead?

## Before next session

On the practice path you’ve saved the case in `hall-api/docs/domain.md`. No public certificate was issued. On the live path, leave Nginx serving the heading and PM2 running `test-app` if you’re continuing with the paid server. Close the SSH session with `exit`. Review charges before taking a break.

In [Opening the World Gate](/learn/6-4-opening-the-world-gate/), you’ll replace the placeholder with the hall. Find `base` in `hall-client/src/App.mamba`. It helps build the login URL and travels to `Hall` as `apiBase`. When Bran opens the hall on a phone, which machine does `localhost` mean?

Choose one HTTPS spelling for the link you’ll give the guild. Both can pass today’s certificate checks. The browser still treats them as different origins, and the hall keeps its session in [storage scoped to an origin and a tab](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).
