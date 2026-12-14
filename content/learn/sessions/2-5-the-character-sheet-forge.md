---
title: The Character Sheet Forge
subtitle: Build and Deploy Your Landing Page
hook: "Five sessions of skeleton, armor, formation and motion become one page with your name on it, and today it goes on the internet at a URL you can send to anyone. Then you prove the page a visitor gets is the page you built: on a phone, from the keyboard, with every path resolving under the prefix GitHub gives you."
read: 55
artifact: "A generated MambaScript static project and three fictional-content design studies, alongside ~/projects/landing-page: a personal landing page in semantic HTML and one stylesheet, BEM throughout, Flexbox for the bar and Grid for the cards, mobile-first, a skip link, visible focus, reduced motion respected; a public repository called landing-page with a README; live on GitHub Pages at https://portfolio.example.org/landing-page/ and checked on a phone"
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

By the end of the session there is a new folder, `~/projects/landing-page`, with `index.html`, `style.css`, a `README.md`, and an image. There is a public repository with the same name. There is a URL, `https://portfolio.example.org/landing-page/`, that you have opened in a private window, tabbed through with the keyboard, and checked at a phone width. And there is one sentence in the README that says what the page does not do yet, because a page you can describe honestly is worth more than one you have to apologise for.

> *The forge is lit. Every adventurer who walks into the guild hall carries a sheet: a name, a class, a short list of what they can do, and a way to send for them. Yours gets written today, and then it gets pinned to the board outside, where anyone can read it.*

## The idea

A landing page is a page with one job. A visitor arrives from a link, usually on a phone, usually with ten seconds of patience, and wants three answers: who is this, what can they do, how do I reach them. Everything on the page either answers one of those questions or gets in the way. That rule decides the section order before you write a line of CSS, and it decides what the one button on the page says.

The build is an assembly, not a new lesson. The skeleton is [2.1](/learn/2-1-the-skeleton-frame/): `header`, `nav`, `main`, `section`, `footer`, one `h1`, an `img` with an `alt` that describes it. The armor is [2.2](/learn/2-2-armor-and-cosmetics/): a border-box reset, custom properties on `:root`, a font from Google Fonts. The formation is [2.3](/learn/2-3-formation-magic/): a nav that is a column on a phone and a row from 768 pixels up, a grid of cards that fits as many as the width allows. The enchantments are [2.4](/learn/2-4-enchantments/): one entrance, one hover, BEM names, reduced motion respected. What is new today is the last step, release, and the three ways a released page differs from the one on your screen.

![](diagram:session-2-5/fig1-model)

### Content before layout

Write the words first. Your name, as you want it read. One sentence that says what you build, in plain words, with a noun in it: "I build small web apps and write down how they work" says more than "passionate developer". Three skills, each with a title and one line. Two or three sentences about you. Two projects, which at this point in the path are the adventure log and the potion shop, and that is fine; a project card that links to a real page you made beats a card that says "coming soon". One contact action.

Choose that action before you style it. If you want email, the link is `mailto:you@example.com` and the button says what happens: "Email me". If you want conversations on another platform, link there and name it. A button that says "Send" next to no form is decoration, and a form on a static site has nowhere to send its message. Pages serves files. It does not run a program that receives anything. The contact form arrives in Unit 4, with a server behind it. Today the contact section is a link, and the page says so.

Then design for the awkward version of the content. Make one project title twice as long and watch the card grow instead of cropping. Replace the two sentences about you with two paragraphs. Take the portrait out and see whether the about section still reads. A layout that only works with the exact words you wrote is a screenshot, not a system.

### What GitHub Pages actually is

For this project, GitHub Pages publishes a static site from a folder in your repository. You write plain HTML and CSS, so you won’t need to run a build tool yourself. GitHub still prepares and deploys the site after each push. Check the deployment status before testing the page. Use the address shown in Settings → Pages throughout. `https://portfolio.example.org/REPO/` is a fictional example.

Three facts follow from that, and all three of today's failures come from forgetting one of them.

Pages publishes one branch and one folder. You pick them in the repository settings: `main` and `/ (root)` for this project. Files on another branch, files you never committed, and files that exist only on your disk are not published.

Pages looks for `index.html` at that root. The address ends in a slash, and the file that answers a slash is `index.html`, spelled exactly like that. `Index.html` is a different file on the web server, even though your laptop may treat the two names as the same.

Pages serves a project under a prefix. Your page is not at the root of a domain. It is at `/landing-page/` on `USER.github.io`. A link written `href="/style.css"` means "the stylesheet at the root of the host", which is `https://portfolio.example.org/style.css`, which does not exist. A link written `href="style.css"` means "the stylesheet next to this HTML file", which is under the prefix, which is right. Use relative paths for assets stored in this project.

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

One new folder, one new repository, four files, one URL. The folder is a sibling of `html-css-foundations`, never inside it; a repository inside a repository is the first trap of the day, and `git status` would show you a folder instead of files. Stop Live Server if it is still serving the enchantments page, with the Port line in the VS Code status bar, so it serves the new folder when you start it again.

```bash
mkdir -p ~/projects/landing-page
cd ~/projects/landing-page
git init
gh repo create landing-page --public --source=. --remote=origin
mkdir images
cp ~/projects/html-css-foundations/portrait.png images/portrait.png
code .
```

`git init` answers with a message like this (your absolute home path replaces `~`): `Initialized empty Git repository in ~/projects/landing-page/.git/`. `gh repo create` answers `✓ Created repository YOU/landing-page on GitHub` and `✓ Added remote git@github.com:YOU/landing-page.git`, the same two lines it printed in 2.1. The `cp` line reuses the portrait from the adventure log so the page has an image on the first save; replace it with the picture you chose after 2.4 whenever you like, resized in Squoosh, and keep the name or change the `src` to match. `file images/portrait.png` prints the pixel size, which you will need for the `width` and `height` attributes.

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
                    <a href="https://example.org/projects/adventure-log" class="project-card__link">Read the adventure log code</a>
                </article>
                <article class="project-card">
                    <h3 class="project-card__title">The potion shop</h3>
                    <p class="project-card__description">Three product cards in a grid, renamed to BEM, with a hover that lifts and a price pinned to the bottom of each card.</p>
                    <a href="https://example.org/projects/potion-shop" class="project-card__link">Read the potion shop code</a>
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

Read it as a visitor. The first Tab lands on the skip link. The nav links point at `#skills`, `#about`, `#projects`, `#contact`, and each one has a section with that `id` below. The hero names you and says what you do in one sentence, and its one button goes to the projects. The skills are a `ul`, because they are a list, and the grid is drawn on the list. The portrait has `width` and `height` from `file images/portrait.png`; change them if your file is a different size. The two `example.org` project links are placeholders. Replace them with links to your own adventure log and potion shop before publishing. The contact section says what the link will do before the visitor clicks it.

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

### The release

Commit, push, and tell Pages which branch and folder to serve.

```bash
cd ~/projects/landing-page
git add .
git status
git commit -m "Landing page: first release"
git push -u origin main
```

`git status` lists three files to be saved: `index.html`, `style.css`, `images/portrait.png`, and nothing else, because there is no README yet. The push answers `* [new branch] main -> main`, and from then on a bare `git push` is enough.

Now the setting. The stable way is the repository's settings page, which `gh browse --settings` opens in your browser. Choose **Pages** in the left column. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose the `main` branch and the `/ (root)` folder, and press **Save**. The page now shows the address, and within a minute or two it shows a line saying the site is live. The exact wording of that page changes; the [creating a site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) guide is the current version of the screenshots.

The same setting can be made from the terminal, with the API call `gh` wraps. It is one line, and it is the version you can put in your notes and repeat without a screenshot.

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
published = ["index.html", "style.css", "README.md", "images/portrait.png"]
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

Change `'style.css'` in the first check to `'/style.css'` and run it again. The check fails with the message it was guarding, which is the failure you would otherwise meet as a 404 in the Network panel. Put it back.

## Where it breaks

![](diagram:session-2-5/fig2-diagnosis)

### Blank deployed page

The repository is on GitHub, the settings page says Pages is on, and the address is a white screen or a GitHub 404 page. Pages publishes one branch and one folder, and it looks for `index.html` at that root with that exact spelling. A file named `Index.html`, a page that lives in a `src/` folder while Pages is pointed at `/`, a Source that still says **None**, or a push that went to a branch other than `main` all give the same empty result. Open the Pages settings and read the branch, the folder, and the deployment line before you touch the HTML. Then open the address GitHub printed, not one you assembled by hand. `gh api repos/{owner}/{repo}/pages --jq .status` says `building` or `built`; if it is still `building`, wait a minute and nothing is wrong yet.

### Missing assets

The HTML arrives and the stylesheet, the portrait, or the font does not. In the Network panel those rows are 404s, usually because the path was written from your laptop's point of view. A path that starts with `/` asks for the root of the host, and a project site is served from `/landing-page/`, so that slash skips the project. Write the path relative to the HTML file, `style.css` and `images/portrait.png`, and reload with the cache disabled. The same break hides inside the stylesheet: a `url("/images/…")` in CSS is resolved the same way. Casing is the other cause. `portrait.PNG` on disk and `portrait.png` in the `src` are the same file to many laptops and two different files to the web server. Match the name exactly.

### Unusable navigation

The page looks finished at a wide window and fails the moment a person tries to use it. Tab through it. If the focus ring never appears, a rule set `outline: none` and replaced it with nothing. If the ring jumps into a control that is off screen, the order of the HTML does not match the order of the layout. Then narrow the window to a phone width. A nav that overflows sideways, a button hidden under another element, text running off a card: that is the layout you shipped, not a browser quirk. Fix the focus order and the narrow width before you call the release done, and check both at the live address, because the live address is the one people get.

## Your turn

`~/projects/landing-page`, Live Server on, the device toolbar open. The files in the demonstration are the reference; this page is yours, so change the words, the colours, and the order of sections, and keep the rules.

1. Make the folder and the repository as a sibling of `html-css-foundations`, with `mkdir -p ~/projects/landing-page`, `cd ~/projects/landing-page`, `git init`, and `gh repo create landing-page --public --source=. --remote=origin`. The last command prints `✓ Created repository YOU/landing-page on GitHub`. Run `git status` and confirm it says `No commits yet`, not a line about a parent repository.
2. Put the image in place: `mkdir images` and either `cp ~/projects/html-css-foundations/portrait.png images/portrait.png` or your own picture after Squoosh. `file images/portrait.png` prints its size; those are the `width` and `height` for the `img`.
3. Write `index.html` with your name, your one sentence, three skills, two or three sentences about you, two projects that link to real pages, and one contact action whose text says what it does. Every nav `href` matches a section `id`. Open it in Live Server and press Tab once: the skip link appears.
4. Write `style.css`, mobile-first. At 320 pixels in the device toolbar nothing scrolls sideways. At 768 the nav and the about section become rows. Check your button text against its background in the WebAIM checker and write the ratio in a comment next to the rule; it must be 4.5 or more.
5. Turn on reduced motion in the Rendering panel and reload. The hero does not rise and a nav click does not glide. Turn it off and confirm both come back.
6. Commit and push: `git add .`, `git status`, `git commit -m "Landing page: first release"`, `git push -u origin main`. The push answers `* [new branch] main -> main`.
7. Enable Pages, in the browser from `gh browse --settings` or with the `gh api` line from the demonstration. Then run `gh api repos/{owner}/{repo}/pages --jq '.html_url + " " + .status'` until it prints your Pages address followed by `built`.
8. Open that address in a private window. The Network panel shows no 404. Open it on your phone. Tab through it from the keyboard. Those three checks are the release; a page you have only seen in Live Server is not released.

![](diagram:session-2-5/fig3-evidence)

If step 7 prints the address and `building` for more than a few minutes, open the repository's **Actions** tab; a workflow named `pages build and deployment` runs on every push, and its log says what it was doing when it stopped.

### A static site built from MambaScript

Keep your handwritten landing page as the evidence for semantic HTML and CSS. Now create a separate `character-sheet-mamba` folder with the static generator. A generator gives you a working assembly to inspect; it does not replace the decisions you just practiced. Keep both folders so you can explain the difference between source markup and markup produced by a template.

```bash
cd ~/projects && npx @codecomeup/create-mamba-app@2.0.2 --template static --yes character-sheet-mamba
cd character-sheet-mamba
npm run check
npm run build
npm test -- --runInBand
npm start
```

Open the local URL printed by the server. Read `pages/Index.mamba` beside the HTML your browser receives. `pages/Layout.mamba` owns the shared document shell. `client/app.mamba` owns browser interactions; the compiler produces the browser JavaScript during the build. `public/styles.css` owns the visual tokens and layout. Source files and generated files have different jobs. Change the visible heading in the template, rebuild, and reload. Change a color in the stylesheet and reload again. Record which change required compilation and which file the browser fetched. Stop the server with Ctrl+C when you’re done.

The generated project includes its own scripts and checks; inspect `package.json` before guessing a command. `npm run check` compiles its MambaScript under both parsers in strict mode. The tests cover its DOM behavior. A green compile proves the language is valid; a passing interaction test proves the handler has the expected effect; neither proves a paragraph is readable on a phone. Repeat the narrow-screen, keyboard, contrast, and reduced-motion checks from your handwritten page.

Use fictional content while learning. Keep personal contact information, exact travel plans, private hostnames, and runtime credentials out of the published files and screenshots. The example domain is a placeholder, not a deployment configuration. GitHub Pages serves static files only: publish the built public assets using a deliberate Pages workflow if you choose that target; it will not start the generated Express server. Keep the handwritten page's simple branch deployment as your first completed artifact.

### Three design studies, three different jobs

Sketch three small pages for a fictional creator, a clothing collection and a day trip. Compare each layout at a wide width and a narrow width. Describe what changes in the grid, text size, contrast, focus order and motion.

**Creator.** Choose the first action you want a visitor to take. Sketch the visual path from the introduction to that action. Record a palette with roles—background, text, emphasis, border—rather than a loose list of colors. Rebuild one fictional creator card with your own content and those roles. If the card needs the exact original words to look balanced, the layout has not survived the exercise. Double the title, remove the image, and keep the action usable.

**Collection.** The images do more of the communication, so compare the space allocated to an image, a product name, and a small detail. Make a three-item fictional collection using your own permitted images or simple color placeholders. Give each item a meaningful accessible name. Test what happens when one name wraps onto three lines; the row should still communicate three equal products instead of one oversized accident. Write down where a crop helps the composition and where it would hide information a visitor needs.

**Itinerary.** Invent destinations and dates. Turn a fictional three-stop day into cards with time, place, and one action. On a phone, the reading order should remain chronological. On a wide screen, the grid can change without changing that order in the document. Hide decorative images and verify that the schedule still makes sense. Your artifact is a fictional layout study with a clear reading order, never somebody else's itinerary.

Choose one visual lesson from each study and apply it to the character sheet: one palette decision, one image or spacing decision, and one information-order decision. Add a `DESIGN-STUDIES.md` file containing before/after screenshots made from your own fictional content and three short explanations. Record keyboard focus and reduced-motion behavior too. Those explanations turn imitation into a decision you can defend. Keep the original HTML/CSS version and the MambaScript template version as two working implementations of the same design.

## The quest

Publish the handwritten landing page with a README that records your checks. Keep the working MambaScript version and `DESIGN-STUDIES.md` alongside it as evidence of the design work. The README is the file a stranger reads on the repository page before they open the site, and it is where the review lives.

Copy this into `README.md` and fill it in.

```markdown
# Your Name · landing page

Live: https://portfolio.example.org/landing-page/

![The landing page at a phone width and at a desktop width](images/screenshot.png)

## Built with

HTML, CSS, GitHub Pages. No framework, no script.

## Checked

- Keyboard: Tab reaches the skip link, the brand, four nav links, the hero button, two project links and the email link, in that order, with a visible ring.
- Contrast: button text on the button is 6.21 to 1; muted text on the background is 5.57 to 1.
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

- `index.html`, `style.css`, `images/portrait.png`, `README.md`, pushed to `main`.
- `images/screenshot.png`: the live page, captured in the device toolbar at a phone width and at a desktop width, side by side or one above the other.
- The live URL in the README, opened once in a private window with a clean Network panel.
- The Checked list with real numbers, the Not yet paragraph, and the one sentence you learned.

After it is live, compare your page with the three design studies in Your turn. Write down one choice you kept, one you changed, and what each choice does for a visitor.

## Side quests

Compare MambaView’s template example with the static project in the project templates guide. Which markup belongs in the shared layout, and which data changes from one project card to the next?

## Before next session

Before you close the laptop, the README is pushed and the live address is in it. Send the address to one person. That is not a formality; a page that one other human has opened on their phone has been tested in a way no checklist matches, and you will fix something within the hour.

Nothing stays running on your machine. Stop Live Server from the status bar, close the folder, and the page keeps being served anyway, because GitHub's servers are doing the serving now, from the branch you pushed. That is what a deploy is: the work continues without you.

Next session is [3.1, Mana Basics](/learn/3-1-mana-basics/), and the path changes language. MambaScript starts in a new repository, `~/projects/mamba-fundamentals`, made the way you made `html-css-foundations` and `landing-page`; the first step of that session creates it, so there is nothing to make tonight. Unit 3 uses the MambaScript compiler and the course run boxes. Verify `npx mamba --version` in the compiler practice folder from Unit 1 and keep the generated-site source beside the browser output. Chrome DevTools still inspects the DOM and compiled JavaScript; it does not parse MambaScript source.

> **Say:** "The page answers three questions: who you are, what you can do, how to reach you. Pages serves one branch and one folder, and it looks for index.html at that root. A path that starts with a slash starts at the host, not at your project."

The sheet is pinned to the board. In Unit 3 you learn to make it do something.
