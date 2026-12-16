---
title: The Character Sheet Forge
subtitle: Build and Deploy Your Landing Page
hook: "Five sessions of skeleton, armor, formation and motion become one page with your name on it, and today it goes on the internet at a URL you can send to anyone. Then you prove the page a visitor gets is the page you built: on a phone, from the keyboard, with every path resolving under the prefix GitHub gives you."
read: 55
artifact: "A responsive landing page on GitHub Pages, a README with the live address and accessibility checks, three fictional design studies and a second implementation in the MambaScript static starter."
diagrams:
  - fig1-model
  - fig2-diagnosis
  - fig3-evidence
docs:
  - /docs/basics/mambaview/
  - /docs/basics/project-templates/
say:
  - "the page answers three questions: who you are, what you can do, how to reach you"
  - "Pages serves one branch and one folder, and it looks for index.html at that root"
  - "a path that starts with a slash starts at the host, not at your project"
---

## The hook

Everything in this unit was practice on pages nobody else will open. The adventure log, the potion shop, the holy grail, the enchantments workshop: real files, real commits, and an audience of one. Today the audience changes. You build one page that says who you are, what you can do, and how to reach you, and then you put it on the internet at an address that works from any phone in the world. It is a small page. It is also the first thing you have made that a stranger can find.

The visitor has a small mission. Starting at the top of your page, can they find a project and reach your contact link using only the keyboard? You’ll try it twice, once locally and once at the address GitHub gives you. Keep the live address and the results of that test in your README.

Work in three passes. Publish the handwritten page first. Then rebuild it locally with the MambaScript starter. Finish with three small design studies and use what you learn to revise both versions. The reading time leaves out the time you’ll spend building and testing.

> *The forge is lit. Every adventurer who walks into the guild hall carries a sheet: a name, a class, a short list of what they can do, and a way to send for them. Yours gets written today, and then it gets pinned to the board outside, where anyone can read it.*

## The idea

A landing page is a page with one job. A visitor arrives from a link, usually on a phone, usually with ten seconds of patience, and wants three answers: who is this, what can they do, how do I reach them. Everything on the page either answers one of those questions or gets in the way. That rule decides the section order before you write a line of CSS, and it decides what the one button on the page says.

The build is an assembly, not a new lesson. The skeleton is [2.1](/learn/2-1-the-skeleton-frame/): `header`, `nav`, `main`, `section`, `footer`, one `h1`, an `img` with an `alt` that describes it. The armor is [2.2](/learn/2-2-armor-and-cosmetics/): a border-box reset, custom properties on `:root`, a font from Google Fonts. The formation is [2.3](/learn/2-3-formation-magic/): a nav that is a column on a phone and a row from 768 pixels up, a grid of cards that fits as many as the width allows. The enchantments are [2.4](/learn/2-4-enchantments/): one entrance, one hover, BEM names, reduced motion respected. What is new today is the last step, release, and the three ways a released page differs from the one on your screen.

![](diagram:session-2-5/fig1-model)

### Content before layout

Start with the sentence and the picture or mark you chose in [2.4](/learn/2-4-enchantments/). Choose a name and image you’re comfortable making public. A fictional developer and a mark you drew work well. If your image is a plain block of colour, use `alt=""`. Leave private details out of the source, screenshots and Git history.

Give a visitor a reason to look further. “I build small web apps and write down how they work” says more than “passionate developer”. Add three skills, each with a title and one line, two or three sentences about you, two projects and one contact action. Your adventure log and potion shop are already projects.

Choose that action before you style it. If you want email, the link is `mailto:you@example.com` and the button says what happens: "Email me". If you want conversations on another platform, link there and name it. A button that says "Send" next to no form is decoration, and a form on a static site has nowhere to send its message. Pages serves files. It does not run a program that receives anything. In [The Paper Ledger](/learn/4-7-the-paper-ledger/) you’ll see how a server receives a form when you add a quest. Today the contact section is a link, and the page says so.

Then design for the awkward version of the content. Make one project title twice as long and watch the card grow instead of cropping. Replace the two sentences about you with two paragraphs. Take the portrait out and see whether the about section still reads. A layout that only works with the exact words you wrote is a screenshot, not a system.

### What GitHub Pages actually is

For this project, GitHub Pages publishes a static site from a folder in your repository. You write plain HTML and CSS, so you won’t need to run a build tool yourself. GitHub still prepares and deploys the site after each push. Check the deployment status before testing the page. Use the address shown in Settings → Pages throughout. `https://portfolio.example.org/REPO/` is a fictional example.

Three facts follow from that, and all three of today's failures come from forgetting one of them.

Pages publishes one branch and one folder. You pick them in the repository settings: `main` and `/ (root)` for this project. Files on another branch, files you never committed, and files that exist only on your disk are not published.

Pages looks for `index.html` at that root. The address ends in a slash, and the file that answers a slash is `index.html`, spelled exactly like that. `Index.html` is a different file on the web server, even though your laptop may treat the two names as the same.

A project site normally lives under a prefix such as `/landing-page/`. Try resolving two addresses against `https://portfolio.example.org/landing-page/`. The leading slash in `href="/style.css"` asks the host for `https://portfolio.example.org/style.css`. That could be missing or belong to another site. With `href="style.css"` the browser asks for `https://portfolio.example.org/landing-page/style.css`, right beside your HTML. Use relative paths for this project’s assets.

### Accessibility is a list you already started

You have been doing pieces of this since the first session: the `alt` text in 2.1, the labels that focus their fields, the reduced-motion query in 2.4. The [accessibility overview](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility) is the list those pieces belong to. For a landing page the list is short.

Semantic sectioning. The page-level `header` and `footer`, `nav` and `main` provide landmarks. A `section` becomes a region landmark when it has an accessible name, for example through `aria-labelledby`. One `h1`, then `h2` for each section, then `h3` inside cards. The heading outline is a table of contents whether or not you draw one.

Alt text on every image. The portrait describes the person. A decorative flourish gets `alt=""`. An image with no `alt` attribute at all is unfinished.

Contrast. Normal text needs a ratio of at least 4.5 to 1 against its background, and the [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/) will tell you the number for any two colours. This matters today because the obvious choice is wrong. White text on the green this page uses, `#00A868`, is 3.09 to 1, which fails. The near-black ink on the same green is 6.21 to 1, which passes. The muted grey `#8A8A94` on the page background `#0f0f1a` is 5.57 to 1, which passes, and it would fail if you made it a little greyer. Check the pairs you are tempted to eyeball.

Keyboard. Every link and button must be reachable with Tab and must show where focus is. Browsers draw a focus ring by default; a stylesheet that sets `outline: none` to make a mockup look clean has removed the only sign a keyboard user has. Replace it, never remove it. `:focus-visible` lets the browser decide when a focus ring will help, usually during keyboard navigation, which is the behaviour people usually wanted when they reached for `none`.

A skip link. The first focusable thing on the page is a link to `#main`, hidden until it receives focus. A keyboard user presses Tab once, sees "Skip to content", presses Enter, and lands past the navigation. It is three lines of CSS and the first thing a reviewer checks.

Reduced motion. Stop animations and transitions, show the subtitle immediately and switch off smooth scrolling. A page that glides to its anchors is motion too.

### Performance is mostly the image

A landing page with one stylesheet and no script is fast unless the image is enormous. A photograph straight from a phone is four thousand pixels wide and several megabytes, and it will be the only slow thing on the page. Run it through [Squoosh](https://squoosh.app/) before it goes in the folder: resize to the largest size the page will display, which for a 200 pixel portrait is 400 pixels to stay sharp on a dense screen, and export as WebP or JPEG. A portrait under 50 kilobytes is normal.

Give the `img` its `width` and `height` attributes, in pixels, matching the file. The browser then reserves the space before the bytes arrive, and the text below does not jump when the picture lands. CSS still decides the displayed size; the attributes only set the ratio. Add `loading="lazy"` to images below the first screen so the browser fetches them when they are about to be needed.

Then measure instead of guessing. Chrome DevTools has a Lighthouse panel. Run it against the live URL with the Accessibility and Performance categories ticked, read the failures, and fix the ones that name your file. A score is not the point. The list under it is.

> **Note:** Napkin version. Write the content, lay it out with the parts you already own, release it. Pages serves one branch and one folder, looks for `index.html` at that root, and puts the whole project under `/landing-page/`, so every path is relative. Before you call it done: keyboard, phone width, contrast numbers, one honest sentence in the README.

## The demonstration

Follow along in a new folder beside `html-css-foundations`. Stop Live Server from the VS Code status bar if it’s still showing the workshop. The checklist under **Your turn** covers this same release. You’ll only create the repository once.

The copy command assumes you’ve checked the image from 2.1 and are happy for anyone to download it. Open the file and check its metadata first. A simple mark drawn for this project is a good alternative. Substitute the filename and extension you actually use throughout.

```bash
mkdir -p ~/projects/landing-page
cd ~/projects/landing-page
git init -b main
mkdir images
cp ~/projects/html-css-foundations/portrait.png images/portrait.png
code .
```

Check `git status` for branch `main` and `git config user.name` and `git config user.email` for your chosen public name and no-reply address. See [Guild Sync](/learn/1-4-guild-sync/) if you need to change them for this folder. Check the image dimensions with `file images/portrait.png` or your image viewer’s properties.

Choose **one** route to create the remote. In a browser, create an empty public GitHub repository called `landing-page`. Leave the README, licence and ignore options blank. Run `git remote add origin git@github.com:YOU/landing-page.git` with your username in place of `YOU`. If you already use the authenticated GitHub CLI, you can instead run `gh repo create landing-page --public --source=. --remote=origin`. Check `git remote -v` before continuing.

After building your own page, compare it with the [public example gallery](/examples/). The exercises below add three deliberate design studies and a MambaScript static build, so the comparison has specific evidence to collect.

### The skeleton

`index.html`. Each component has a BEM class. Local assets use relative paths. The year in the footer is the year you publish.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Name · Developer</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <a href="#main" class="skip-link">Skip to content</a>

    <header class="header">
        <nav class="header__nav" aria-label="Page">
            <a href="#main" class="header__brand">Your Name</a>
            <ul class="header__links">
                <li><a href="#skills" class="header__link">Skills</a></li>
                <li><a href="#about" class="header__link">About</a></li>
                <li><a href="#projects" class="header__link">Projects</a></li>
                <li><a href="#contact" class="header__link">Contact</a></li>
            </ul>
        </nav>
    </header>

    <main id="main" tabindex="-1">
        <section class="hero">
            <h1 class="hero__title">Hi, I am <span class="hero__name">Your Name</span></h1>
            <p class="hero__subtitle">I build small web apps and write down how they work.</p>
            <a href="#projects" class="hero__cta">See my work</a>
        </section>

        <section id="skills" class="skills">
            <h2 class="skills__heading">What I can do</h2>
            <ul class="skills__grid">
                <li class="skill-card">
                    <h3 class="skill-card__title">Interfaces</h3>
                    <p class="skill-card__text">Semantic HTML, Flexbox, Grid, and motion that respects a reduced-motion setting.</p>
                </li>
                <li class="skill-card">
                    <h3 class="skill-card__title">Tools</h3>
                    <p class="skill-card__text">Git, GitHub, VS Code, and a terminal I am no longer afraid of.</p>
                </li>
                <li class="skill-card">
                    <h3 class="skill-card__title">Next</h3>
                    <p class="skill-card__text">MambaScript starts in Unit 3. This card gets rewritten when it lands.</p>
                </li>
            </ul>
        </section>

        <section id="about" class="about">
            <h2 class="about__heading">About</h2>
            <div class="about__content">
                <img src="images/portrait.png" alt="Your Name, in the portrait from the adventure log" width="320" height="160" class="about__image">
                <div class="about__text">
                    <p>Two or three sentences. Who you are, what pulled you toward building things, what you are building toward.</p>
                    <p>This is the section a visitor reads to decide whether to send the email. Write it for that person.</p>
                </div>
            </div>
        </section>

        <section id="projects" class="projects">
            <h2 class="projects__heading">Projects</h2>
            <div class="projects__grid">
                <article class="project-card">
                    <h3 class="project-card__title">The adventure log</h3>
                    <p class="project-card__description">The first page of the path: semantic sections, a portrait with real alt text, and a contact form with labels wired to each control.</p>
                    <a href="samples/adventure-log.txt" class="project-card__link">Read the adventure log code</a>
                </article>
                <article class="project-card">
                    <h3 class="project-card__title">The potion shop</h3>
                    <p class="project-card__description">Three product cards in a grid, renamed to BEM, with a hover that lifts and a price pinned to the bottom of each card.</p>
                    <a href="samples/potion-shop.txt" class="project-card__link">Read the potion shop code</a>
                </article>
            </div>
        </section>

        <section id="contact" class="contact">
            <h2 class="contact__heading">Get in touch</h2>
            <p class="contact__text">The link below opens your email app with my address filled in.</p>
            <a href="mailto:you@example.com" class="contact__cta">Email me</a>
        </section>
    </main>

    <footer class="footer">
        <p class="footer__text">&copy; 2026 Your Name. Built with HTML and CSS.</p>
    </footer>
</body>
</html>
```

Follow the links on paper first. The skip link targets `main`. The four navigation links target `skills`, `about`, `projects` and `contact`. The hero link takes a visitor straight to the project cards.

Your `html-css-foundations` repository from 2.1 can stay private. Make a `samples` folder inside `landing-page`. In your editor, copy a short section of the adventure log markup into `samples/adventure-log.txt` and a card from the shop into `samples/potion-shop.txt`. Use invented details throughout. The `.txt` extension lets visitors read the code without running the practice form. Open both links in Live Server and make sure the text is readable. Include the same two files under `public/samples/` in the starter when you build it later.

Replace the sample name, biography, portrait description, dimensions and contact action. For a fictional profile you can keep the example email if the page clearly labels it as a demo.

### The armor, the formation, the enchantments

`style.css`. The base rules are the phone. One query at 768 pixels adds the wide layout. The palette lives on `:root`, and the contrast numbers from The idea are the reason the button text is dark.

```css
*,
*::before,
*::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

:root {
    --color-bg: #0f0f1a;
    --color-surface: #16161A;
    --color-accent: #00A868;
    --color-accent-light: #2FD48F;
    --color-ink: #07110C;
    --color-text: #EAE6E1;
    --color-muted: #8A8A94;
    --color-heading: #ffffff;
    --font-main: 'Inter', system-ui, sans-serif;
    --max-width: 1100px;
    --space-section: clamp(3rem, 8vw, 6rem);
}

html {
    scroll-behavior: smooth;
}

body {
    font-family: var(--font-main);
    overflow-wrap: anywhere;
    background-color: var(--color-bg);
    color: var(--color-text);
    line-height: 1.6;
}

/* Skip link: off screen until it has focus */
.skip-link {
    position: absolute;
    top: 0;
    transform: translateY(-110%);
    left: 0;
    background: var(--color-accent);
    color: var(--color-ink);
    padding: 0.5rem 1rem;
    z-index: 1000;
    transition: transform 0.2s ease;
}

.skip-link:focus {
    transform: none;
}

/* Focus: replaced, never removed */
:focus-visible {
    outline: 2px solid var(--color-accent-light);
    outline-offset: 3px;
}

/* Header: a column on the phone, a row from 768 up */
.header {
    position: relative;
    background-color: rgba(15, 15, 26, 0.95);
    backdrop-filter: blur(8px);
}

.header__nav {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    max-width: var(--max-width);
    margin: 0 auto;
    padding: 1rem 1.5rem;
}

.header__brand {
    color: var(--color-accent-light);
    text-decoration: none;
    font-weight: 700;
    font-size: 1.25rem;
}

.header__links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
    list-style: none;
}

.header__link {
    color: var(--color-muted);
    text-decoration: none;
    font-size: 0.95rem;
    transition: color 0.2s ease;
}

.header__link:hover {
    color: var(--color-accent-light);
}

/* Hero: the entrance from 2.4 */
@keyframes fade-in-up {
    from {
        opacity: 0;
        transform: translateY(16px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.hero {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    min-height: 80vh;
    padding: 2rem 1.5rem;
}

.hero__title {
    font-size: clamp(2rem, 6vw, 3.6rem);
    color: var(--color-heading);
    margin-bottom: 1rem;
    animation: fade-in-up 0.8s ease forwards;
}

.hero__name {
    color: var(--color-accent-light);
}

.hero__subtitle {
    font-size: clamp(1rem, 2.5vw, 1.3rem);
    color: var(--color-muted);
    margin-bottom: 2rem;
    max-width: 600px;
    opacity: 0;
    animation: fade-in-up 0.8s ease 0.3s forwards;
}

.hero__cta,
.contact__cta {
    display: inline-block;
    background-color: var(--color-accent);
    color: var(--color-ink);
    padding: 0.9rem 2rem;
    border-radius: 6px;
    text-decoration: none;
    font-weight: 600;
    transition: background-color 0.2s ease, transform 0.2s ease;
}

.hero__cta:hover,
.contact__cta:hover {
    background-color: var(--color-accent-light);
    transform: translateY(-2px);
}

/* Sections share one width and one rhythm */
.skills,
.about,
.projects,
.contact {
    max-width: var(--max-width);
    margin: 0 auto;
    padding: var(--space-section) 1.5rem;
}

.skills__heading,
.about__heading,
.projects__heading,
.contact__heading {
    text-align: center;
    font-size: clamp(1.5rem, 3vw, 2rem);
    color: var(--color-heading);
    margin-bottom: 2rem;
}

/* Skills: a grid that fits as many cards as the width allows */
.skills__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
    gap: 1.5rem;
    list-style: none;
}

.skill-card {
    background-color: var(--color-surface);
    padding: 2rem;
    border-radius: 8px;
    border-top: 3px solid var(--color-accent);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.skill-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 168, 104, 0.15);
}

.skill-card__title {
    color: var(--color-accent-light);
    margin-bottom: 0.75rem;
}

/* About: stacked on the phone, side by side from 768 up */
.about__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 2rem;
}

.about__image {
    width: 200px;
    height: 200px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid var(--color-accent);
    flex-shrink: 0;
}

.about__text p + p {
    margin-top: 1rem;
}

/* Projects */
.projects__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
    gap: 1.5rem;
}

.project-card {
    background-color: var(--color-surface);
    padding: 2rem;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    transition: transform 0.3s ease;
}

.project-card:hover {
    transform: translateY(-4px);
}

.project-card__title {
    color: var(--color-heading);
}

.project-card__link {
    color: var(--color-accent-light);
    text-decoration: none;
    font-weight: 600;
    margin-top: auto;
    transition: color 0.2s ease;
}

.project-card__link:hover {
    color: var(--color-heading);
}

/* Contact */
.contact {
    text-align: center;
}

.contact__text {
    margin-bottom: 2rem;
    color: var(--color-muted);
}

/* Footer */
.footer {
    text-align: center;
    padding: 2rem 1.5rem;
    background-color: var(--color-surface);
    color: var(--color-muted);
    font-size: 0.9rem;
}

/* The wide layout, added on top of the phone */
@media (min-width: 768px) {
    .header__nav {
        flex-direction: row;
        justify-content: space-between;
    }

    .header__links {
        gap: 1.5rem;
    }

    .about__content {
        flex-direction: row;
        align-items: center;
        text-align: left;
    }
}

/* Reduced motion: complete, so nothing loops and nothing glides */
@media (prefers-reduced-motion: reduce) {
    html {
        scroll-behavior: auto;
    }

    *,
    *::before,
    *::after {
        animation: none !important;
        transition: none !important;
    }
    .hero__subtitle { opacity: 1; }
    .hero__cta, .contact__cta, .skill-card, .project-card {
        transform: none !important;
    }
}
```

Start Live Server on the folder and read the page at a phone width first, with the device toolbar from 2.3. The brand sits above a centred row of links that can wrap. The about section is a portrait above two paragraphs. The skills are one column. Drag the width past 768 and the bar becomes brand-left, links-right, the about section becomes a row, and the grids fill in as soon as two 250 pixel columns fit. Nothing scrolls sideways at 320. Turn on reduced motion in the Rendering panel of DevTools and reload: the hero appears without rising, the cards stay in place on hover, and a click on a nav link jumps instead of gliding.

Then Tab from the address bar. The first press reveals the skip link at the top left. Enter lands focus past the navigation. After the skip, Tab should take you to the hero link, the project links and the email link. Reload and Tab past the skip link without activating it to test the brand and four navigation links too. If the ring is ever missing, a rule somewhere set `outline: none`, and this file does not have one.

![](checkpoint:forge)

### The release

Review exactly what will be public. Stage only the files you intend to share.

```bash
cd ~/projects/landing-page
git add index.html style.css images/portrait.png samples/adventure-log.txt samples/potion-shop.txt
git status
git diff --staged
```

Check the staged list for just those five files. Read the text in the diff and open the image separately. Look for personal details, local paths or anything you didn’t mean to share. If something needs correcting, edit the file, stage it again and repeat the review. Once you’re happy with the staged contents, publish them.

```bash
git commit -m "Landing page: first release"
git push -u origin main
```

The first push sets the upstream for `main`. After that, `git push` is enough to send later commits.

In your browser, open the repository and choose **Settings → Pages**. Under **Build and deployment** select **Deploy from a branch**, choose `main` and `/ (root)`, then **Save**. Wait for the deployment to finish and use the address GitHub displays. The [GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) explains the settings.

**Optional GitHub CLI route.** If you used the browser, skip these commands. With an authenticated `gh` installation you can enable Pages and check status from the project folder instead.

```bash
gh api -X POST repos/{owner}/{repo}/pages -f 'source[branch]=main' -f 'source[path]=/'
gh api repos/{owner}/{repo}/pages --jq '.html_url + " " + .status'
```

`gh` fills `{owner}` and `{repo}` from the folder you are standing in. If you already enabled Pages in the browser, skip the first call. Otherwise the first call answers with a block of JSON whose `html_url` field gives your Pages address. The second prints that address and a status word; run it again until the word is `built`. If you get an error, check the response and the repository’s Pages settings before trying again.

Open the address in a private window, so a cached copy of nothing can fool you. The page is there, in the same font, with the portrait. Open DevTools, choose the Network panel, and reload. Look for a successful response or a cached copy for each required asset. If `style.css` or `portrait.png` is a 404, the path is wrong, and the second diagnosis below tells you how. Open the same address on your phone. The column nav, the stacked about section, the one-column grid: the base rules, served to the device they were written for.

### A small model you can run here

Three rules from today can be written down as code: a sibling filename resolves under the project prefix and a leading slash starts at the host root, `index.html` is one specific spelling, and every nav target needs a section with that `id`. The checkpoint below models them. It proves that you can state the rules. It does not prove your repository is published, that your file names are right, or that your page works on a phone. Those three are checked on your machine and at your URL, and nothing on this page can do them for you.

```mamba run=checkpoint-2-5
check = (condition :: Boolean, message :: String) ->
  unless condition
    panic make Error message
  present "PASS:", message
base = "https://portfolio.example.org/landing-page/"

resolve = (href :: String) ->
  (make URL href, base).href
check resolve("style.css") is base + "style.css", "a relative path stays under the project prefix"
check resolve("images/portrait.png") is base + "images/portrait.png", "a relative folder path stays under the project prefix"
check resolve("/style.css") is "https://portfolio.example.org/style.css", "a path that starts with a slash leaves the project"
published = ["index.html", "style.css", "images/portrait.png", "samples/adventure-log.txt", "samples/potion-shop.txt"]
check published.includes("index.html"), "index.html is at the root with that exact spelling"
check "Index.html" not in published, "Index.html is a different file to the server"
links = ["#skills", "#about", "#projects", "#contact"]
sections = make Set ["main", "skills", "about", "projects", "contact"]
hasTarget = (link :: String) -> sections.has link.slice 1
unresolved = _.reject links, hasTarget
check unresolved.length is 0, "Every navigation target exists"
broken = _.reject ["#skills", "#blog"], hasTarget

check broken.length is 1 and broken[0] is "#blog", "A broken target is detected"
present "ok: checkpoint-2-5"
```

![](checkpoint:checkpoint-2-5)

Predict which check fails if the stylesheet path starts with a slash. **Run** uses the saved example, so copy the MambaScript tab into `checkpoint-2-5.mamba` in `~/projects/mamba-toolcheck`. Change only the first `resolve("style.css")` to `resolve("/style.css")`. From that folder run `npx mamba --strict checkpoint-2-5.mamba`. The first check should stop the program with “a relative path stays under the project prefix”. Restore the path and check for seven passes. Return to `~/projects/landing-page`.

## Where it breaks

![](diagram:session-2-5/fig2-diagnosis)

### Blank deployed page

Before editing your HTML, check **Settings → Pages** and the latest deployment under **Actions**. Is it still building? Does it use `main` and `/ (root)`? Check the repository’s top level for `index.html` with exactly that spelling. If the file is in `src/` or named `Index.html`, the expected address may give a 404. Open the address GitHub displays after the deployment succeeds. If you get a successful response and a white page, inspect the document response and your CSS.

### Missing assets

The HTML arrives and the stylesheet, the portrait, or the font does not. In the Network panel those rows are 404s, usually because the path was written from your laptop's point of view. A path that starts with `/` asks for the root of the host, and a project site is served from `/landing-page/`, so that slash skips the project. Write the path relative to the HTML file, `style.css` and `images/portrait.png`, and reload with the cache disabled. The same break hides inside the stylesheet: a `url("/images/…")` in CSS is resolved the same way. Casing is the other cause. `portrait.PNG` on disk and `portrait.png` in the `src` are the same file to many laptops and two different files to the web server. Match the name exactly.

### Unusable navigation

The page looks finished at a wide window and fails the moment a person tries to use it. Tab through it. If the focus ring never appears, a rule set `outline: none` and replaced it with nothing. If the ring jumps into a control that is off screen, the order of the HTML does not match the order of the layout. Then narrow the window to a phone width. A nav that overflows sideways, a button hidden under another element, text running off a card: that is the layout you shipped, not a browser quirk. Fix the focus order and the narrow width before you call the release done, and check both at the live address, because the live address is the one people get.

## Your turn

Use this list to review the release in `~/projects/landing-page`. If you followed the demonstration, skip the setup and publication commands you already ran. Make the page yours and commit any revisions before checking the live site again.

1. Check `pwd`, `git status` and `git remote -v`. Your folder sits beside `html-css-foundations`, the branch is `main` and the remote belongs to `landing-page`. If you haven’t created the project yet, use the setup block at the start of the demonstration.
2. Check the image under `images/`. Match the filename, case and dimensions in `index.html`, then check that the alt text fits the image.
3. Write `index.html` with a name, an introduction, three skills, two or three sentences about you, two projects linked to the reviewed code samples and one clearly labelled contact action. Match each navigation link to a section id. Open the page in Live Server and press Tab once to reveal the skip link.
4. Write `style.css`, mobile-first. At 320 pixels in the device toolbar nothing scrolls sideways. At 768 the nav and the about section become rows. Check your button text against its background in the WebAIM checker and write the ratio in a comment next to the rule; it must be 4.5 or more.
5. Turn on reduced motion in the Rendering panel and reload. The hero does not rise and a nav click does not glide. Turn it off and confirm both come back.
6. Follow the release steps above. Stage the five reviewed files by name, inspect `git status` and `git diff --staged` and open the image before committing and pushing.
7. In the repository’s **Settings → Pages**, check the branch and folder. Wait for the deployment to finish and copy the live address.
8. Open that address in a private window. The Network panel shows no 404. Open it on your phone. Tab through it from the keyboard. Those three checks are the release; a page you have only seen in Live Server is not released.

![](diagram:session-2-5/fig3-evidence)

If the deployment stalls, open **Actions** and look at the latest Pages run. Check the first failed step before making another change.

### A static site built from MambaScript

Keep your published page in `landing-page`. Make its twin in a sibling folder named `character-sheet-mamba`. Use Node.js 22.11 or newer. Check the [project templates guide](/docs/basics/project-templates/) before you start.

```bash
cd ~/projects && npx @codecomeup/create-mamba-app@2.0.4 --template static --yes character-sheet-mamba
cd character-sheet-mamba
npm run check
npm run build
npm test -- --runInBand
npm start
```

Open the printed address and click the counter twice. Look for “Count is 2”. Stop the server with Ctrl+C. Change the `h1` in `pages/Index.mamba` and inspect `public/index.html` before and after `npm run build`. Which file changed first? Run `npm start` again and reload. Edit a colour in `public/styles.css` and reload without a build. Record which edit needed compilation. Stop the server again.

Now reproduce your landing page. First try this small template as `hero.mamba` in the starter folder with `npx mamba --strict hero.mamba`. Match its three indented calls to the three tags inside the printed section.

```mamba
grab {MambaView} from 'mambascript'
present MambaView.render ->
  section '.hero', ->
    h1 '.hero__title', 'Hi, I am Rowan'
    p '.hero__subtitle', 'I build small web apps and write down how they work.'
    a '.hero__cta', href: '#projects', 'See my work'
```

In `pages/Index.mamba` keep the imports, `render` and `share`. Replace the starter content beneath `layout @, ->` with just the `section` and its children, indented under the layout call. Use your own name and copy.

Use the same pattern for the skills, about, projects and contact sections. For example, `section '#projects.projects', ->` makes a section with both an id and a class. In `pages/Layout.mamba` put the skip link and navigation before the main content, change `main inner` to `main '#main', tabindex: '-1', inner` and put the footer after it. Keep the stylesheet link to `styles.css`. Copy your handwritten CSS into `public/styles.css` and the portrait into `public/images/`. Match the font links in the two heads.

The starter tests still look for the original heading, links and counter. Try running them before changing the tests. Which failure tells you the old heading is gone?

Here’s a replacement for `tdd/site.spec.mamba` once you’ve removed the counter. JSDOM gives each test a copy of the page it can inspect without opening a browser. Read each `expect` as a question. What does the first heading say? How many project links can a visitor use? Does the skip link have somewhere to land?

```mamba
grab {JSDOM} from 'jsdom'
grab {render} from '../pages/Index'

describe 'Rowan’s portfolio', ->
  it 'opens with a name and offers two projects', ->
    dom = make JSDOM render()
    page = dom.window.document
    expect(page.querySelector('h1').textContent).toBe 'Hi, I am Rowan'
    expect(page.querySelectorAll('.project-card__link').length).toBe 2
    dom.window.close()

  it 'gives the skip link a destination', ->
    dom = make JSDOM render()
    page = dom.window.document
    expect(page.querySelector('a[href="#main"]')).not.toBeNull()
    expect(page.querySelector('main#main')).not.toBeNull()
    dom.window.close()
```

Replace Rowan’s line with your exact heading, including punctuation. Keep the two project links or set the expected count to the number you planned. The last test needs both `a href: '#main', 'Skip to main'` before the navigation and the `main` you gave an ID. A passing test tells you both elements exist. Use Tab and Enter in a real browser to confirm the link moves you past the navigation.

Start with `npm test -- --runInBand`. Expect two passing tests. Change just the expected heading to `Wrong name`, see which test fails and undo that change. Run `npm run check`, `npm run build` and `npm test -- --runInBand` again. Use `npm start` to compare both pages at 320 and 768 pixels. Test the keyboard and motion settings on both. Stop the server when you finish.

Use fictional content while learning. Keep personal contact information, exact travel plans, private hostnames, and runtime credentials out of the published files and screenshots. The example domain is a placeholder, not a deployment configuration. GitHub Pages serves static files only: publish the built public assets using a deliberate Pages workflow if you choose that target; it will not start the generated Express server. Keep the handwritten page's simple branch deployment as your first completed artifact.

### Three design studies, three different jobs

Sketch three small pages for a fictional creator, a clothing collection and a day trip. Compare each layout at a wide width and a narrow width. Describe what changes in the grid, text size, contrast, focus order and motion.

**Creator.** Choose the first action you want a visitor to take. Sketch the visual path from the introduction to that action. Record a palette with roles—background, text, emphasis, border—rather than a loose list of colors. Rebuild one fictional creator card with your own content and those roles. If the card needs the exact original words to look balanced, the layout has not survived the exercise. Double the title, remove the image, and keep the action usable.

**Collection.** The images do more of the communication, so compare the space allocated to an image, a product name, and a small detail. Make a three-item fictional collection using your own permitted images or simple color placeholders. Give each item a meaningful accessible name. Test what happens when one name wraps onto three lines; the row should still communicate three equal products instead of one oversized accident. Write down where a crop helps the composition and where it would hide information a visitor needs.

**Itinerary.** Invent destinations and dates. Turn a fictional three-stop day into cards with time, place, and one action. On a phone, the reading order should remain chronological. On a wide screen, the grid can change without changing that order in the document. Hide decorative images and verify that the schedule still makes sense. Your artifact is a fictional layout study with a clear reading order, never somebody else's itinerary.

Apply one choice from each study to both implementations. Try a palette adjustment, a change to image spacing and a new reading order. Save before and after screenshots of your fictional content under `landing-page/images/`. In `landing-page/DESIGN-STUDIES.md` link to the screenshots and explain each choice in a sentence. Include what changed for keyboard users and what you saw with reduced motion on. Rebuild the MambaScript version and repeat the checks.

## The quest

Publish the handwritten landing page with a README that records your checks. Keep the working MambaScript version and `DESIGN-STUDIES.md` alongside it as evidence of the design work. The README is the file a stranger reads on the repository page before they open the site, and it is where the review lives.

Copy this into `README.md` and fill it in.

```markdown
# Your Name · landing page

Live: <paste the address from Settings → Pages>

![The landing page at a phone width and at a desktop width](images/screenshot.png)

## Built with

HTML, CSS, GitHub Pages. No framework, no script.

## Checked

- Keyboard: Tab reaches the skip link, the brand, four nav links, the hero button, two project links and the email link, in that order, with a visible ring.
- Contrast: button text on the button ___ to 1, muted text on the page ___ to 1.
- Phone: no sideways scroll at 320 pixels; the nav and the about section stack.
- Reduced motion: the hero does not rise and anchors jump instead of gliding.
- Lighthouse accessibility score and test date go here after you run the check on the live URL.

## Not yet

The contact section is a mailto link; a form needs a server, which arrives in Unit 4.

## One thing I learned

<one sentence>
```

A filled example, from a page whose button text was white until the contrast check: "Contrast: white on the green was 3.09 to 1 and failed, so the button text is now the near-black ink at 6.21 to 1." That sentence is the kind of thing a reviewer wants to read, because it shows the check was run and the page was changed by it.

Then the solo review that replaces having someone look over your shoulder. Open the live address in a private window, put the mouse out of reach, and give yourself one task with a clock running: from the top of the page, find one project and reach the contact link using only the keyboard. Write down where you hesitated. If you had to Tab past twelve links to reach the one you wanted, that is the skip link's job and it is not doing it. If anyone is nearby, hand them your phone with the page open and ask them to find how to contact you; say nothing while they look. Separate what you saw from what you want to change. "I could not tell the Projects heading was a section" is evidence. "Make it bigger" is a proposal. Fix the evidence, repeat the task, and put the before and after in the README under Checked.

Evidence, all in the repository:

- `index.html`, `style.css`, your approved image, the two code samples, `README.md` and `DESIGN-STUDIES.md`, pushed to `main`.
- `images/screenshot.png`: the live page, captured in the device toolbar at a phone width and at a desktop width, side by side or one above the other.
- The live URL in the README, opened once in a private window with a clean Network panel.
- The Checked list with real numbers, the Not yet paragraph, and the one sentence you learned.

Return to `~/projects/landing-page` and record one choice you kept, one you changed and what each does for a visitor. Open every screenshot, checking the edges for private tabs, paths or notifications. Stage each study screenshot by its exact filename with `git add`. Keep the generated project in its own folder.

```bash
cd ~/projects/landing-page
git add index.html style.css images/screenshot.png README.md DESIGN-STUDIES.md
git status
git diff --staged
```

Check the staged text and confirm each image is one you reviewed. If you changed the portrait or either code sample, review it, stage it by name and check the staged list again.

```bash
git commit -m "Apply design studies and record release checks"
git push
```

Wait for the new deployment, then check the changed page in a private window. Open the README on GitHub and follow the live link. Can you see each screenshot and reach both projects without signing in?

## Side quests

Compare MambaView’s template example with the static project in the project templates guide. Which markup belongs in the shared layout, and which data changes from one project card to the next?

## Before next session

When your checks are complete, invite someone you trust to open your public page on their phone. Ask them to find a project and the contact action. If they hesitate, write down where.

Nothing stays running on your machine. Stop Live Server from the status bar, close the folder, and the page keeps being served anyway, because GitHub's servers are doing the serving now, from the branch you pushed. That is what a deploy is: the work continues without you.

Next is [3.1, Mana Basics](/learn/3-1-mana-basics/). Run `cd ~/projects/mamba-toolcheck` and `npx mamba --version`. That’s where you’ll warm up before creating `~/projects/mamba-fundamentals` during the exercises. Keep the generated site beside your handwritten page.

> **Say:** "The page answers three questions: who you are, what you can do, how to reach you. Pages serves one branch and one folder, and it looks for index.html at that root. A path that starts with a slash starts at the host, not at your project."

The sheet is pinned to the board. In Unit 3 you learn to make it do something.
