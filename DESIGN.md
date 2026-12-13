# Design

> **Page names (2026-12-12):** Goals home → Session Card (with Stages); Shots home → Shot overview → Drill Card; planned Signature home → Signature Card. A Card is always a whole page. Full table and the technical keys that keep their old names: vault PRD `prd-open-training-site-v1` §0.

How Court Cards looks and why. Colour values live only in `src/styles/global.css` (`@theme`); this file names the
tokens and gives the reasons. `tests/design-doc.test.ts` fails if a token named here does not exist there, and
`tests/contrast.test.ts` checks every text/background pair.

## Intent

- **Direct sun, midday.** Every text/background pair reaches at least 7:1. Light mode only: dark surfaces wash out in
  glare.
- **One hand, thumb only.** Tap targets at least 48 px high, primary buttons 56 px. No precise taps.
- **Four people, one phone.** Base text 18 px, readable at arm's length. The glance question is always "what are we
  doing in this stage?", so the drill number, title and the one-sentence summary must be findable by scanning. The
  rules sit one tap away (collapsed, Volker 2026-11-04). Whether that holds on court is checked on the first Friday.
- **A bit funky.** Playful and sporty, never at the cost of the three points above.
- **No JavaScript in the design**, with one exception. Native `<details>` for anything that opens. Besides the
  cookieless analytics loader and the cookieless Speed Insights loader (2026-11-09, named on the privacy page), Session Cards carry one inline script for the in-card video player (2026-11-04). Without
  it, the video area is a plain link to YouTube. Every page also carries a tiny opt-out check before the loader, and the
  hidden `/not-me/` page has one button script, so the operator's own visits are not counted (2026-11-05).

## Origin

Derived from the **Y2K theme of Astryx**, Meta's open source design system (MIT). We take its values and look, not
its code: Astryx is React and StyleX, this site is static Astro and Tailwind.

Deviations from Y2K, each for the 7:1 rule or a site constraint:

| Y2K | Here | Why |
| --- | --- | --- |
| secondary text `#675d52` | `--color-ink-soft` (Y2K's darker gray) | 6.4:1 on white, 4.2:1 on periwinkle |
| secondary text on any surface | `--color-ink-soft` only on `--color-card` | 6.2:1 on periwinkle |
| green and pink badges | no badges (the "new" badge was removed 2026-11-04) | – |
| soft shadows | hard offset shadow | more character, no blur to wash out in sun |
| fonts from Google Fonts | bundled into the site (Fontsource) | no third-party request, no IP sent to Google |
| light and dark mode | light only | sun |

## Colour roles

| Role | Token | Used for |
| --- | --- | --- |
| Text | `--color-ink` | all body text, headings, borders, shadows |
| Secondary text | `--color-ink-soft` | small labels and the inactive jump tabs, **only on cards** |
| Page | `--color-paper` | page background (periwinkle) |
| Card | `--color-card` | Stages, session list items |
| Text on dark | `--color-on-ink` | text on `--color-ink` buttons |
| Stage blocks | `--color-stage-1`, `--color-stage-2`, `--color-stage-3` | the number block of each Stage (blue, purple, yellow); `--color-stage-3` also marks the "Footwork & positioning" parts in the When tab bars of "Under the hood" |
| Go | `--color-go` | the thumb "Worked" and its thanks page (neon green); also the shot parts in the When tab bars of "Under the hood" |
| Warn | `--color-warn` | the one-line four-on-court rule, the chips for a drill that needs more people, and the thumb "Didn't" with its thanks page (light red, ink text) |
| Chip | `--color-chip` | player-count chips (light periwinkle, ink text) |

## Type

- **Headings, labels, buttons, card numbers:** Poppins 600/700 (`--font-head`); the numbers on Drill Cards and Stages, in the jump bar and the drill counts on the shot tiles moved from Crimson Text to Poppins 700, calmer (Volker, 2026-12-11). **Display** (page titles): Crimson Text
  700 (`--font-display`). Both OFL, latin subset only, bundled from Fontsource into the site's
  own assets (~41 KB woff2 in total).
- **Body:** the system font (`--font-sans`). Chosen over Poppins on a phone: Poppins is wide and the rules are long;
  the narrower system font shortens each card and leaves room for clearer gaps between rules.
- **Sizes:** base 18 px · stage title 26 px · session title 44 px · stage number 64 px · labels 14 px uppercase,
  letter-spaced. Above the session title, the goal from Goals home as such a label (2026-11-07), so the two names read as one.
- **Under the hood** (`/overview/`, the page of the interface called "Overview" until 2026-12-12; labelled **"Under the hood"** in footer, breadcrumb, About link and heading since 1.043; the address stays; a dense page for iPad and desktop): nothing below 14 px; from tablet width 18 px base and
  16 px for running text, uppercase labels stay 14 px. Drill names are plain lines; only links carry border and shadow.
  When tab: six phase tiles (1.047), then "Which shot, where": three places (Baseline, Transition, Kitchen line) with one row per category, all bars on one scale, shot drills (`--color-go`) before "Footwork & positioning" (`--color-stage-3`), 2 px ink after each part; not expandable. Phone: name and count above a full-width bar. From 700 px: name · bar · count. Where a row mixes shots, a line under the bar lists them. A sum line links to Games for the 4 full-point drills.

## Shapes

- Corners: 0 radius everywhere.
- Borders: 2 px in `--color-ink` around cards, the thumbs and between card sections.
- Shadow: hard offset, 6 px right and down, in `--color-ink`, no blur. Only on cards and the thumbs.

## Patterns

- **Jump bar:** sticky on the Session Card, on `--color-paper`. Three equal tabs, 56 px high, 10 px apart, 2 px
  `--color-ink` border, each permanently in its stage colour with the drill number and "DRILL" on one line. No selected
  state (see critique round 2). Each Stage has `scroll-margin` so the bar does not cover it.
- **Chips:** 14 px Poppins 600, 2 px `--color-ink` border, optional person icon. Plain on `--color-card` (duration), `--color-chip`
  (player counts), `--color-warn` (a drill that needs more people than the first one).
- **Stage:** number block (stage colour, Poppins 700) beside the title and, under it, two chips: the duration
  ("10 min", session duration ÷ 3) and the players ("2 players", or "Needs 4 players" in warn when it asks for more than
  the first drill). No "Stage N" label: the number block and the jump bar carry it. Then the **video first**: the in-card
  player surface (see "Video in the card"); only a drill without an end time falls back to the black "▶ Watch the drill"
  button. Below it the one-sentence summary ("In short"), visible. On a 4-player stage, the authored "Only two of you?"
  block (see critique round 2). Then two collapsed `<details>`: "How to play" (the rules) and "Too
  easy? Too hard?" (Too easy, Too hard, Good looks like).
- **Session top:** back link, title, then three chips (the aim is not shown on the page, only as the meta description for
  link previews; Volker 2026-11-04): "30 min", the players ("2+ players · Drill 3 needs 4") and, since 2026-11-11, the
  level ("Advanced (around 4.0+)", `plain`, from `site.level`; target group in the vault decision-log). Then the jump bar, then
  the **four-on-court line**: one line on `--color-warn` with a 6 px `--color-ink`
  bar on the left, no box shadow, the safety rule in bold. Red, not yellow, so it does not rhyme with Drill 3 (design critique
  2026-11-04).
- **Badges:** none. The session badge under the title and the per-drill "New — tell us how it went" badge were both
  removed on 2026-11-04 (Volker). The `isNew` field was removed from the data the same day.
- **Thumbs** (Volker, 2026-12-08; replace the button "Tell us how it went"): after the last Stage "How did it go?" with two
  equal links, 👍 Worked on `--color-go` and 👎 Didn't on `--color-warn`, with the card border and shadow. Each opens its own
  thanks page (`/s/<slug>/worked/`, `/didnt/`, noindex), so a tap counts as a page view without any script; the page asks
  one question and offers "Leave a comment" (Tally, new tab). Deliberately no reasons and no tips. Below the thumbs, when the next
  session is published, a card-style link "Got another 30 min? Next: …" naming the next session's goal, not its title
  (1.040: the title meant nothing to a new player; goal + title took three lines at 360 px).
- **Goals home:** the goal question as the display heading, then one card-style button per goal: the goal label large, a
  chevron on the right, and chips under the label: the minimum ("2+ players" or "Wall") and one warn chip per drill that
  needs more ("Drill 3 needs 4 players", since 1.040). No duration chip: every session is 30 min. All cards share one height (room for a
  two-line label and one chip row), content centred, so the list reads as an even grid. Since 2026-12-08 the goals follow the course of a rally
  under three dividers (label 16 px, then a 2 px ink rule): From the baseline · At the kitchen line · The whole game (`phase`
  of the goal in the vault). No site-name header on any page: Goals home is the question, and every
  other page starts with breadcrumbs.

## Don't

- Put `--color-ink-soft` on `--color-paper` or a stage colour.
- Add a colour without adding its pair to `tests/contrast.test.ts`.
- Write a hex value outside `@theme`.
- Load fonts, scripts or images from another host. The one exception is the YouTube player, and only after a tap.

## Changes after critique round 2 (2026-11-04, 24/36)

- **Jump bar:** the three tabs sit permanently in their stage colours with ink text, without any "selected" state. A
  state driven by the URL hash showed Drill 1 after scrolling, which is wrong status on the one fixed element.
- **Pairs on a 4-player stage:** an authored `**Only two:**` line per such stage (required by parser and validator). It
  is shown as a block on `--color-chip` with a 6 px ink bar and the label "ONLY TWO OF YOU?". It replaces the
  automatic reuse of Drill 2's "Too easy", which told a pair to play with a serving team.
- **Four-on-court rule:** "Four on one court? **Only one ball may be hit hard at a time.**" (1.040) At 360 px it still
  takes two lines.
- **Watch label:** channel only, and "at 1:41" instead of "@1:41". ▶ uses text presentation (U+FE0E) and is
  `aria-hidden`.
- **Small fixes:** the "+"/"–" of summaries is not read aloud; the three woff2 files are preloaded; the "new" badge has
  6.75 px vertical padding; titles use `text-wrap: balance`; goal cards are taller below 360 px so they stay equal.
- **Session Card order (Volker, the same evening):** back link, title, the chips, then the sticky jump tabs, then the
  rule line and the Stages. The title comes first, so the page opens on what the session is.
- **Layout pass (2026-11-04):** the Session Card reads in three groups. (1) Title and one chip row, tight: the players chip
  keeps the short wording ("2+ players · Drill 3 needs 4"), so it fits beside "30 min"; with "4 players" it no longer
  did at 360 px (checked 1.040), so only Goals home says "players". (2) Jump tabs, 56 px high
  with the number and "DRILL" on one line, and the rule line tight under them as one band. (3) The Stages, after a
  clear break. In the watch button, "at 3:54" never wraps on its own.
- **Wide screens (Volker, 2026-11-07):** for the moment of preparing at home on a laptop or iPad and sending the link on.
  Picked from a switchable preview (Goals home "B", session "B", closing "2"). Below 700 px nothing changes: the
  phone on court is measured element by element against the version before. From 700 px (`tablet:`, so an iPad mini held
  upright counts): the column is 720 px, headings 60 px, the goals a 2-column grid. From 1024 px (`lg:`), on the start
  page and sessions only (`Base` prop `wide`): up to 1120 px, goals still in 2 columns and in 4 from 1280 px (`xl:`, since 2026-12-08: the groups hold 4, 4 and 2 goals, so 3 columns left single cards), and in each Stage the video fills
  the left column at 16:9, before and after play (a stretched dark box left a black band under the YouTube frame), with
  the text on the right. Replay is a bar on the video's bottom edge, inside the player box, so it stays on the video
  however long the text column gets (Volker, after testing on the iPad). The closing becomes one row under a rule: finish, thumbs,
  next, at least 96 px high. Text pages (About, Imprint, Privacy) share the same 1120 px frame but keep their text at
  a 600 px measure from 700 px, about 74 characters (684 px ran to ~88 a line, and 65ch is wider still in the system font; audit 2026-11-07), left-aligned, so the footer links never move between pages; `scrollbar-gutter: stable` keeps short pages from
  sitting 7 px off where scrollbars take space (Volker, 2026-11-07). Goals home question has no line-length cap
  on purpose: a 16ch cap broke it into three short lines on a laptop, and Volker wants the full width used (one line from
  1024 px, two balanced lines on an iPad held upright). The closing row has 3 columns, or 2 when a session has no next. A phone held sideways
  (844–932 px) gets the 700 px layout; accepted, since on court the phone is held upright.
- **Polish (2026-11-04):**
  - The "new" badge is green like the feedback button it asks for, so yellow means Stage 3 only. The badge tokens are
    gone.
  - One focus ring everywhere: 3 px ink, 3 px offset. Text selection uses the Stage-3 yellow.
  - Card-style links shift on hover for mouse users, as they do on tap.
  - Footer and back links share the same underline offset. The breadcrumbs are one component.
  - The watch link tells screen readers it opens YouTube.
  - The footer shows no version number (check-deploy reads `version.txt`). Since 2026-11-04 it reads About · Imprint ·
    Privacy, see below. The kicker
    "Good training, no coach" and the goal "Special shots" stay (Volker's call, against Impeccable's kicker ban).
- **Delight (2026-11-04):** one authored mark and one authored moment.
  - **The pickleball** (`Ball.astro`, the same drawing as `public/favicon.svg` and `apple-touch-icon.png`): a
    `--color-go` disc, 4 px ink outline, seven ink holes. It replaces the Astro default favicon.
    The same drawing is the **profile picture** (Volker 2026-12-13): `scripts/profile/profile.png`, 2048×2048, the ball
    at 70 % width on `--color-paper`, rendered from `scripts/profile/profile.html` (embeds `public/favicon.svg`;
    re-render command in the file). Variants with more holes were rejected; keep the seven holes.
  - **The finish:** before the thumbs, the ball plus "That's 30 minutes. / Good rally, everyone." The ball
    drops in and bounces once as it scrolls into view. This is CSS only (scroll timeline), skipped for reduced motion, and
    static where unsupported. No other motion on the site.
- **Video in the card (2026-11-04):** for a drill whose Watch line has an end time (`@1:41–2:41`), the Stage shows
  a 16:9 `--color-ink` surface with a round play mark: "Watch the drill" (1.040) and "Channel · 1:41–2:41 · about 1 min".
  It runs edge to edge in the card, directly under the title row, and the channel/segment line is 14 px. It is a link to
  YouTube. A tap swaps it for a youtube-nocookie player with start, end, `playsinline` and `rel=0`, and adds "↺ Replay the
  drill" below it. Replay inserts a new iframe, so the back gesture is untouched. **Only one video at a time:** when one player starts (by tap, replay or its own play button), every other player on the page pauses in place, via YouTube's postMessage protocol (`enablejsapi=1`, no extra script). A paused player keeps its frame and resumes where it stopped (Volker, after the phone test). There is no separate YouTube link (removed
  by Volker): without JavaScript the area itself opens YouTube. Nothing loads from YouTube before the tap. Drills without an end time keep the black button.
  - **Note for later:** a content security policy would need `frame-src https://www.youtube-nocookie.com`, and
    `Referrer-Policy: no-referrer` breaks YouTube embeds.

## About page and site version (2026-11-04)

- **Footer:** About · Imprint · Privacy, About first.
- **About** (`/about/`): what the site is, where the drills come from, how a session ladder and its constraints work, a
  note that AI helped and a player decides what goes online, and that the project is non-commercial. It names no club
  until the club has agreed; the imprint keeps the legal address.
- **Version:** `src/version.json`, shown as the last line of the imprint ("Version 1.000", 14 px, ink, thin rule above;
  grey would miss 7:1 on paper). It goes up by 0.001 with every push to main, see README.

## Shots area (live since 1.020, 2026-11-07; re-cut in 1.045)

- **Two tabs at the top** (`HomeTabs.astro`, Volker 2026-11-07, variant "R2 wide" after nine previews): a slim pill "Goals | Shots" is the first thing on the page (no kicker line): full width on the phone, 360 px from tablet width, 56 px high, 19 px labels, the active tab ink with white text, a hard 5 px shadow like the cards. Under the big question one line says what the tab offers and the group size, "One goal, three drills, 30 minutes, for 2+ players" / "One shot, from calm to full pace, for 2+ players" (one line instead of two). Goals = `/`, Shots = `/shots/`: two pages with the same bar, no JavaScript.
- **Shots tab:** "Which shot do you want to practise?" and one tile per shot (12 since 1.045: Special shots in, Footwork and Counter & block out; order from `src/lib/shots.ts`): shot name and the number of released drills. Every tile opens its Shot overview, also with one drill (1.040; the Shot overview is where the shot is explained). A shot with no released card is a **"Coming soon" tile** (none since 1.045): dashed ink border, page background, no shadow, no chevron, ink text, not a link. It is greyed out by form, not by colour, so every text keeps 7:1 (opacity or `--color-ink-soft` on paper would break it).
- **Shot overview** `/shots/<shot>/`: one sentence that explains the shot (`SHOT_EXPLAINERS` in `src/lib/shots.ts`, 1.040) and nothing else (1.041: "Each drill repeats this one shot…" removed, one sentence only, Volker 2026-11-12), then the drills as list cards like Goals home, the variant as a plain chip; a drill without a variant shows the shot name, so every card carries one (2026-12-11). Serve and Return show no sentence (1.045: basics a 4.0 player knows; `SHOT_EXPLAINERS` is partial). The Volley page groups its drills under the headings Attack · Defend · Basics from the card's `role` (`volley-role` in the vault); an empty heading is hidden (1.045).
- **Drill Card** `/drill/<number>/`: the card drawn like a Stage (`DrillCard.astro`): the number block shows the drill number on `--color-stage-1`, in Poppins 700 (three-digit numbers checked at 360 px on 2026-12-11: no title wraps to an extra line), no minutes chip (not part of a timed session), then "Ready for points?" to a session. Page title "<card title> · <variant, else shot> | Court Cards", so a shared link names the shot in its preview (2026-12-11). The in-card video player is shared with Session Cards (`VideoPlayerScript.astro`).
- **A drill without an end time** (session stage or Drill Card, 2026-11-07): the plain YouTube link is drawn in the same 16:9 ink block as the in-card player (circle icon, "Watch the drill", channel and time), so the card never shows a gap under a short bar.
- **Drill Card closing row** (Volker 2026-11-07): like a Session Card, three equal fields from lg: the ball with "Good reps. Swap roles and go again.", a green box "Wish for a drill? Mail me" (a mail to the project address with a subject naming the drill; no feedback form on Drill Cards, no address on the button; under it a small line "or write to …" with the address to copy, because a mail link does nothing where no mail app is set up), and "Ready for points?" to a session. On lg the green box breaks after the question mark.
- **Breadcrumbs** (`Breadcrumbs.astro`, Volker 2026-11-07, style 1 of three previews): on Session Cards, Shot overviews and Drill Cards one line in the label type (14 px, uppercase, letter-spaced) replaces the old back link and the label above the title: "Goals › <goal>", "Shots › <shot>", "Shots › <shot> › <variant>". Links underlined and at least 44 px high, the last level plain; the separator ends a line, so a wrapped line starts with a level. The page title is not repeated in the crumbs. The footer pages (About, Overview, Imprint, Privacy, Not me) show "Home › <page>" (Volker 2026-11-08, variant 2 of three previews): "← All goals" was wrong for visitors from Shots. Here the page name is the last crumb, because "Home" alone would not read as a path. "Home" leads to Goals home, which opens on Goals.
- **Target group signal (2026-11-11):** the Goals and Shots lines read "… [Advanced (around 4.0+)] [2+ players]" (no "For" since 1.045; at 360 px the two chips wrap onto two lines): a `plain` level chip (`data-level`, text from `site.level`) before the players chip. The same text closes the link preview of every session (`og:description` "30 min · players · level · free, no login"); `og:title`, `og:url` (from `site` in `astro.config.mjs`), `og:type` and `og:site_name` sit in `Base.astro`. **Preview image (2026-12-12):** one image for every page, `public/og.png` 1200×630 (design C: ball, "Court Cards" in Crimson Text, the sentence in Poppins, the three stage colours along the bottom; the name fits WhatsApp's centre square); `og:image` with width, height and alt, `twitter:card` summary_large_image. Source and re-render command in `scripts/og/og.html`; re-render after a name change.
