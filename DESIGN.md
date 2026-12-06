# MambaScript.org design reference

## D0. Purpose and references

Code that reads like a sentence. The home page makes that promise visible; the documentation
lets people read for an hour without fighting the page. The course keeps the Super Coder voice.

References: `HANDOFF.md`, the Super Coder `DESIGN-REFERENCE.md` and
`DESIGN-REFERENCE-RESPAWN.md`, and the kingchrissy, Eleven28 and Devonie reference sites.
Borrow their typography, depth, generous spacing and deliberate motion. Keep the author's Story
text intact. This reference describes the implementation target; screenshots and checks record
what has actually been verified.

## D1. Tokens

Rooms: background `#08080A`, surface `#111114`, card `#16161A`, hover `#1C1C22`,
code `#0D0D10`. Text: heading `#F7F9FA`, body `#E8ECEF`, soft `#C2CAD3`, muted
`#8B96A3`. Green `#3DDC84` is the action and Basics colour; yellow `#FFD166` is
Hard Parts and Act II; coral `#FF6B6B` is Fancy Stuff and Act III. Labels name the tier
or act as well as colouring it. Existing blue remains available for syntax highlighting.

Hairlines use 7% and 14% light ink. Corners: 6, 14 and 22px. Sticker shadows are hard,
4px down and right; atmospheric shadows belong on landing illustrations and proof panels.
Never put grain over a reading column. Decorative layers cannot intercept clicks.

## D2. Type and spacing

Self-hosted Clash Display 600/700 for display headings; DM Sans for body; JetBrains Mono for
code and short labels; Fraunces italic for story voice, course openers and book introductions.
Body 17px/1.7, article measure at most 70ch. Code 14px/1.65, with local horizontal scrolling.
Home wordmark 88px desktop, 80px tablet, 48px mobile; its tagline is a separate 24–30px line.
Section headings 36–64px, doc titles 36–60px. Small labels are supplementary, never the only
way to understand a control. Main section rhythm: 112px desktop, 80px tablet, 64px mobile.

## D3. Mark and lockup

The author selected A, the folded M, on December 5, 2026. Three SVG proposals in `design/brand/`
explore a folded snake M, a snake inside script brackets, and a coiled script S. Review each at
16px, 32px, nav size and 1200×630 social-card size before adoption. Use the folded M throughout. Export the SVG, 16/32px favicons, 180px touch icon,
and 1200×630 social image. The accessible name includes the compiler version: “MambaScript 2.0.0, home”.

The home lockup is live text: MambaScript in Clash with a visible 2.0 badge, followed by “code that reads like a
sentence” in Fraunces. It must fit without breaking the name. The Learn cover uses the
Super Coder name with Magic struck through and AI written over it; prose uses the plain name.

## D4. Frames

| Frame | Navigation | Landing composition | Reading composition |
|---|---|---|---|
| 1440×900 | Full section links, brand, search | 1240px container; asymmetric home copy and proof; three-column galleries | Sidebar, article, right rail; 70ch article ceiling |
| 834×1112 | Compact brand, section navigation where it fits, search | Stacked home with centred proof; two-column galleries | One reading column with existing document toolbar |
| 390×844 | Menu, brand, search; 44px controls | 24px gutters; single-column cards; wordmark 48px | Single column; code scrolls inside panel; existing bottom toolbar |

Every frame must have no horizontal document overflow. Route strips wrap, labels wrap at phrase
boundaries, trailing arrows stay beside their link text. Touch devices retain the native pointer.

## D5. Shared components

Navigation: fixed dark translucent room after scrolling, clear active section, keyboard search,
Escape-closing mobile drawer with restored focus. Footer repeats navigation and attribution.
Cards: 14–22px corners, visible border, small lift on interactive cards. Pills: 44px minimum
touch height. Copy and Run controls preserve the existing code-panel contract.

Session stamps: rectangular sticker treatment in three sizes, explicit unwritten state.
Save-point cards, side-quest banners, checkpoints and terminals retain their existing behaviour.
New controls progressively enhance semantic HTML: content and links remain usable without JS.

## D6. Home

Large lockup on the left, readable story excerpt below, two primary paths (Start Here and
Playground), computed counts beneath. Working MambaScript/JavaScript proof on the right.
Soft green light behind the hero; a thin keyword marquee separates it from the three tiers.
Tier cards carry numbers and green/yellow/coral rules. Course, docs, book and application links
lead into the existing route strip. No loading screen is needed to read the home page.

## D7. Learn and sessions

The Learn landing is a course cover and navigable route, not the internal production PRD.
Show the three acts, computed session/week counts, honest availability, save point when a
session exists, and the complete week map. Session pages keep their eight teaching sections,
Fraunces opener, stamp, side quests, learner checkpoints and runnable examples. The content
phase supplies the sessions; this phase must not invent published lessons or empty links.

## D8. Docs and Start Here

Docs keep the three-column reading frame. Tier colour appears on the eyebrow and a slim title
rule; no animated decoration or grain in articles. Start Here gains a four-stop itinerary:
install, first program, first blueprint, first app. Each stop links to its real section and has
a labelled checkbox. Progress is saved on this browser, can be cleared, survives reload and
reports storage failures honestly. Completing all four announces a short status message.

## D9. Book and examples

Book index: a numbered chapter deck with Previous/Next controls, keyboard left/right navigation
when the deck has focus, current chapter count and a link to read it. The complete chapter list
stays available below, including without JS. Chapter pages keep their solution toggles.

Examples: actual screenshots of the cafe and the three styled sites; the API gets an honest
terminal/request preview rather than an invented UI. Cards link to the existing build guides.
Use local assets with dimensions and descriptive alt text. The gallery reflows from three columns to two to one. Its links work with native touch and
keyboard navigation; it never scrolls the document sideways.

## D10. Story, ecosystem, prompts and benchmarks

Story: an in-flow “Enter the story” opener with a quiet ring and drift, linking into the author's
unchanged text. Keep the supplied Mack Man image if available; do not invent a replacement.
Ecosystem: individual tool cards, explicit “specification / coming” for KofuJS, shipped tooling
described accurately. Prompts: retain complete RTTPOC text and give each packet a copy control.
Benchmarks: measured figures and accessible build-time SVG bars from the recorded benchmark
data, with units, measurement context and links to the detailed methodology.

## D11. Motion

| Effect | Timing | Reduced motion |
|---|---|---|
| Section reveal | 500ms once on entry | Immediately visible |
| Hero light drift | 14s alternate | Static |
| Keyword marquee | 36s linear; pauses on hover/focus | Static, wraps |
| Card lift / chapter transition | 180–240ms | No transition |
| Story ring | 12s alternate | Static |

No automatic carousel or chapter advance. No music, loading gate or custom cursor added.
Keyboard focus is always visible, colours meet AA, all icon-only controls have accessible names.

## D12. Acceptance

Run the full site gates with real Chromium, capture each changed surface at all three frames,
and inspect the screenshots against the references. Browser tests must exercise the checklist,
chapter keyboard controls, copy actions and reduced motion. Keep registry, links, strict code
compilation under both parsers, search, attribution and coverage gates intact. Until the later
course phase, strict registry failure must identify only the 79 unwritten sessions.

No deployment, push or package publication belongs to this local design pass.
