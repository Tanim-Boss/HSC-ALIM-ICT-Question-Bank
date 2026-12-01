# Design+Code — Official Reference Inspection Report

- **Parent index:** [Design+Code Research Package](phase-02-designcode-research-index.md)
- **Deliverable:** 1 — Official reference inspection report
- **Date:** 2026-12-01
- **Reference:** `https://designcode.io/`
- **Status:** Research evidence only. No implementation, no token change, no decision approval.

---

## 1. Inspection method (and its limits)

| Step | Tool | Result |
|---|---|---|
| Live rendered content | fetch tool on `designcode.io` | ✅ 9 content pages read (homepage, pricing, product-pass, courses, course detail, articles, affiliates, Figma Handbook dark-mode lesson, iOS Design Handbook) plus `robots.txt` and `sitemap.xml` |
| Live stylesheet | direct fetch | ❌ blocked — sandbox outbound HTTP is allow-listed and `designcode.io` is not on it (`curl` → `000`) |
| Official stylesheet via archive | `web.archive.org/web/<ts>id_/https://designcode.io/assets/*.css` | ✅ verbatim CSS retrieved (see §3) |
| Browser render / hover / theme toggle | headless browser | ❌ no browser, no `node_modules` in sandbox |
| Screenshot viewing | vision | ❌ no vision capability; screenshots analysed programmatically (Pillow) instead |
| Third-party screenshots | image search + Pillow colour histograms | ⚠️ used only as `[THIRD-PARTY]` corroboration |

**Consequence.** Composition, hierarchy, spacing, radii, shadows, motion timings and colour values below are **measured from the official stylesheet**, not guessed. Anything the stylesheet cannot tell us (actual rendered pixels, hover behaviour, responsive reflow) is marked `[INFERRED]` or listed as a limitation.

---

## 2. Pages inspected (official, live, 2026-12-01)

| Page | URL | What it evidences |
|---|---|---|
| Homepage | `https://designcode.io/` | Hero composition, avatar social-proof row, dual CTA, tool logo wall, trusted-by logo wall, numbered course list, "skills/prompts/templates" band, AI terminal band, weekly-session calendar, member-pass band, pricing band, founder/manifesto band, signals band |
| Pricing | `https://designcode.io/pricing` | Plan cards (Free / Pro / Lifetime), monthly-yearly switch, feature comparison table, trusted-by wall, testimonial list |
| Courses | `https://designcode.io/courses` | Filter chip row (`All 99`, `iOS 21`, `UI Design 16`, …), numbered course rows `01/02/03…`, lesson count + duration meta, author, "Open …" link |
| Course detail | `https://designcode.io/courses/threejs-landing-pages` | Hero, author card, `11 lessons · 1.8 hours of video`, primary CTA, avatar row, trusted-by logo wall, testimonials |
| Articles | `https://designcode.io/articles` | Featured article + article cards with kicker, date, read time, media counts |
| Product Pass | `https://designcode.io/product-pass` | Partner offer cards, value totals, FAQ accordion |
| Affiliates | `https://designcode.io/affiliates` | Long-form marketing page, 3-step numbered process, commission tables, FAQ |
| robots.txt / sitemap.xml | `https://designcode.io/robots.txt`, `/sitemap.xml` | Crawl policy; ~783 captures; sitemap enumerates the course catalogue |

**Also consulted (official Design+Code educational content, not the marketing site):** `designcode.io/ios-design-handbook`, `designcode.io/figma-handbook-dark-mode-switch`, `designcode.io/sketch-web`, `designcode.io/ui-design-typography-and-accessibility`, `designcodeui.com/post/light-dark-mode-styles`. These are Design+Code's own published design guidance and are tagged `[OFFICIAL-OBSERVED]` where quoted.

**Wayback corroboration:** the 2026-11-21 capture of the homepage (`web.archive.org/web/20261121091925/https://designcode.io/`) reproduces the same content as the live fetch, confirming the live text is current and not a stale cache.

---

## 3. Official stylesheet inventory (measured source)

Retrieved verbatim via the Internet Archive `id_` replay. File names are the site's own content-hashed asset names.

| Asset | Capture | Size | Chunks | Used for |
|---|---|---|---|---|
| `assets/index-51AsksSK.css` | 2026-10-12 | 140 552 B | 99 (11 sampled) | Global tokens, reset, header/nav, footer, pricing, FAQ, lesson shell, login modal |
| `assets/App-C0ahWP0K.css` | 2026-10-23 | 32 565 B | 24 (4 sampled) | App-wide components, lesson explainers, downloads, discussion, homework, pricing |
| `assets/SpaceLaunchButton-Fie0plG2.css` | 2026-09-05 | 1 749 B | 1 (full) | Primary CTA button |
| `assets/HomeStackShowcase-DIvvQMeh.css` | 2026-10-23 | 3 381 B | 2 (1) | Homepage stack showcase, templates section |
| `assets/FooterEngravedTerrain-Cf8F6sdm.css` | 2026-08-29 | 2 491 B | 1 (full) | Footer tokens + link behaviour |
| `assets/PricingVoxAuraBackground-C6QfQgIV.css` | 2026-08-29 | 1 451 B | 1 (full) | Pricing background treatment |
| `assets/HolographicPartnerCard-DYwmLk-s.css` | 2026-10-21 | 1 846 B | 1 (full) | Partner/offer card |
| `assets/CoursePages-A_MnIr9M.css` | 2026-10-12 | 2 520 B | 1 (full) | Course hero, lesson layout |
| `assets/CourseCatalogInkFlowGate-Dk7Ah1Ff.css` | 2026-10-12 | 1 072 B | 1 (full) | Course catalogue hero |
| `assets/BlogPages-D19KvyRs.css` | 2026-10-21 | 2 042 B | 1 (full) | Article/terrain treatments |

**Sampling caveat.** `index-*.css` was read at chunks 0, 1, 2, 3, 25, 40, 55, 70, 85, 98; `App-*.css` at 0, 1, 2, 23. That is a **stratified sample, not the whole file**. Conclusions that depend on absence (e.g. "no light theme") are marked accordingly.

---

## 4. Verified design tokens (measured)

### 4.1 Global root

`[OFFICIAL-MEASURED]` — `index-*.css` chunk 0:

```css
:root{
  font-family: Inter, sans-serif;
  --font-heading: "Geist Sans", "Inter", sans-serif;
  --font-terminal: "JetBrains Mono", "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  --anchor-scroll-offset: 50px;
  color: #fff;
  background-color: #020202;
}
body{ background:#020202; color:#fff; overflow-x:hidden;
      text-rendering:optimizeLegibility; -webkit-font-smoothing:antialiased; }
h1,h2,h3,h4,h5,h6{ font-family:var(--font-heading); font-weight:400; letter-spacing:-.035em; }
.page{ position:relative; min-height:100vh; padding:0 1rem; }
```

**Reading:** the site is **dark-first and dark-only**; headings are **light weight (400)** with **negative tracking**; the Latin UI face is **Inter**, the heading face is **Geist Sans**, and technical/label text uses **JetBrains Mono**. `[OFFICIAL-MEASURED]`

### 4.2 Surface ladder (dark)

`[OFFICIAL-MEASURED]` — aggregated from the sampled chunks. Values are the site's own literals.

| Role | Observed values |
|---|---|
| Page / deepest ground | `#020202`, `#000`, `#030304`, `#050505`, `#050506` |
| Default surface | `#080808`, `#0a0a0a`, `#0c0c0c`, `#0d0d0d`, `#0d0d0f` |
| Raised surface | `#101010`, `#101012`, `#111`, `#121212`, `#141414`, `#171717`, `#1c1c1c` |
| Control / active | `#181818` → `#222` → `#303030` (lesson mono control ramp) |
| Code surface | `#0d1117` (hljs) |
| Special hero grounds | `#070707`, `#101012`, `#484848`, `#050716` |
| Footer ground | `#030304` (`--fe-bg`) |
| Backdrop scrims | `#040406d1`, `#0a0a0cf0`, `#000c` |

### 4.3 Text ramp (dark)

`[OFFICIAL-MEASURED]` — the site uses **white at many opacities**, not many hex values:

| Observed literal | Approx. alpha | Typical use |
|---|---|---|
| `#fff` / `#ffffff` | 100% | Headings, high-emphasis |
| `#ffffffe6`, `#ffffffeb`, `#fffffff0` | 92–94% | Body emphasis, titles |
| `#ffffffdb`, `#ffffffd1`, `#ffffffc7` | 86–88% | Strong secondary |
| `#ffffffb8`, `#ffffffb3`, `#ffffffad` | 68–72% | Secondary |
| `#ffffff9e`, `#ffffff94`, `#ffffff8f` | 58–62% | Muted meta |
| `#ffffff8a`, `#ffffff85`, `#ffffff80` | 51–54% | Metadata |
| `#ffffff6b`, `#ffffff61` | 38–42% | Faint labels |
| `#a1a1aa`, `#a3a3a3`, `#737373`, `#5d5c58` | solid grey | Fallback secondary/muted |
| `#f2f2ee`, `#eceae4`, `#dedede`, `#d4d4d4` | solid light | "Light" accents used as fills/buttons |

### 4.4 Accent family (violet / indigo / blue)

`[OFFICIAL-MEASURED]`

| Token | Values | Use |
|---|---|---|
| Violet | `#a78bfa`, `#c4b5fd`, `#9d7bff`, `#8253ff`, `#7e60ca` | Primary buttons, kickers, avatars, focus-adjacent accents |
| Indigo | `#6366f1`, `#4338ca`, `#312e81`, `#a5b4fc` | Focus ring, hover glow, gradient stops |
| Blue | `#8eb4ff`, `#75d9ff`, `#99ecff`, `#bed2ff`, `#d1e6ff`, `#edf0ff` | Loading scan, progress ring, chat glimmer, orbit glow |
| Accent tints | `rgba(167,139,250,.12/.14/.16/.18/.24/.34)`, `#a78bfa17`, `#a78bfa1f`, `#a78bfa14`, `#8253ff14`, `#7e60ca0f`, `#ddd6fe0f`, `#100b242e`, `#17112f`, `#2f2856` | Tinted fills, borders, selection |
| Status success | `#bdf5d7`, `#bfe1c9`, `rgba(122,232,178,.24)`, `#50c88c14` | Success text/fill |
| Status error | `#ff9d9d`, `#faa`, `#fecaca`, `#fee2e2` | Error text |
| Status warning | `#eabd6f`, `#edce97`, `rgba(234,189,111,.24)` | Notice/verification |

### 4.5 Borders, radii, shadows

`[OFFICIAL-MEASURED]`

- **Borders:** `rgba(255,255,255,.03)` → `.04` → `.05` → `.06` → `.065` → `.07` → `.08` → `.085` → `.09` → `.1` → `.11` → `.12` → `.13` → `.14` → `.16` → `.18` → `.2` → `.35` → `.5` → `.76`. Passive hairlines sit at **.03–.09**; control/selected borders at **.12–.2**.
- **Radii:** `.14rem`, `.2rem`, `.24rem`, `.28rem`, `.42rem`, `.5rem`, `.62rem`, `.72rem`, `.75rem`, `.85rem`, `10px`, `12px`, `14px`, `20px`, `1.65rem`, `30px`, `999px` (pills).
- **Shadows:** layered, low-opacity blacks — e.g. `0 22px 44px #0f0c1859, 0 3px 10px #00000059`; `0 26px 60px #0009`; `0 24px 64px #00000057`; `0 1rem 2.5rem #00000038`; `0 5px 10px #0000000d, 0 15px 30px #00000026, 0 20px 40px #00000040`.
- **Elevation:** primarily **tonal** (surface steps) plus **1 px borders**; shadows reserved for overlays, modals and hero objects. Matches the ICT Atlas "borders before shadows" principle.

### 4.6 Layout & grid

`[OFFICIAL-MEASURED]`

- App shell: `width:min(1440px,100%)`, side borders `1px solid rgba(255,255,255,.03)`, background `linear-gradient(180deg,rgba(255,255,255,.02),transparent 35%)`.
- Background grid: 1 px `rgba(255,255,255,.02)` lines, `background-size:12rem 24rem`.
- Header: `height:72px`, `padding:0 1.5rem`, `border-bottom:1px solid rgba(255,255,255,.05)`, `position:sticky`, `background:#020202eb`.
- Footer: `--footer-card-width:1180px`, `--footer-inline-pad:clamp(1rem,5vw,6rem)`, `--footer-cols:1.24fr repeat(4,minmax(0,1fr))`, `border-top:1px solid rgba(255,255,255,.03)`.
- Content gutters: `1rem` page padding; `clamp(1.5rem,5.55vw,5rem)` on editorial sections; `clamp(1rem,5vw,6rem)` footer.
- Breakpoints observed: `440, 520, 560, 600, 640, 680, 700, 720, 760, 767, 768, 820, 860, 980, 1024, 1080, 1140, 1200, 1279, 1280, 1400, 1440` px.

### 4.7 Motion

`[OFFICIAL-MEASURED]`

- Durations: `.12s, .15s, .16s, .18s, .2s, .22s, .24s, .28s, .3s, .42s, .5s, .7s, .76s, .86s, 1.2s`.
- Easings: `cubic-bezier(.22,1,.36,1)`, `cubic-bezier(.16,1,.3,1)`, `cubic-bezier(.34,1.4,.5,1)`, `cubic-bezier(.65,0,.2,1)`, `cubic-bezier(.4,0,.2,1)`, `cubic-bezier(.22,.9,.3,1)`.
- Signature behaviours: hover lift `translateY(-2px)`, press `translateY(1px) scale(.985)`, blur-in reveals (`filter:blur(9px)` → 0), animated underline grow (`scaleX(0)`→`1`), pill fill-sweep (`translate(-101%)`→`0`).
- `prefers-reduced-motion:reduce` collapses animation/transition durations to `1ms`/`0.01ms` and disables decorative layers (`display:none` for shader/cursor-trail layers).

---

## 5. Page-by-page compositional notes (observed structure)

### 5.1 Homepage
`[OFFICIAL-OBSERVED]` Top announcement bar ("New: Product Pass") → header (brand left, nav centre, login + CTA right) → hero: two-line display headline ("Prompt better user interfaces / Avoid AI slops."), supporting paragraph, circular avatar cluster, `122,975 already enrolled`, primary CTA ("Enroll for $249 lifetime") + secondary ("or $99/month"), a repeated tool-logo strip, a "Trusted by 120,000+ builders" logo wall, a **numbered** course list (`01`,`02`,`03` + "Browse all 99 courses"), a "The skills behind successful projects…" band, an "AI command mode / DesignCode Terminal" band with `ASK ANYTHING` + `READY`, a numbered 3-step band (`1. 01 Learn from the source`, `2. 02 Build as you learn`, `3. 03 Ship with taste`), a weekly calendar, a member-pass partner grid, a pricing band, an "About the founder" manifesto band, and a "Signals" band.

**Design-character reading `[INFERRED]`:** poster-scale headline, one assertion per band, generous vertical rhythm, numbered sequencing, meta lines in mono, social proof as small circular avatars, restrained colour (colour lives in imagery, not chrome).

### 5.2 Pricing
`[OFFICIAL-OBSERVED]` Monthly/Yearly switch; three plan cards (Free `$0`, Pro `$199` struck `$699`, Lifetime `$249` struck `$999`) with feature bullet lists and CTAs ("Start Free", "Start Yearly", "Buy Lifetime"); a feature-comparison table; trusted-by wall; testimonial list.

### 5.3 Courses
`[OFFICIAL-OBSERVED]` Filter chip row (`All 99`, `iOS 21`, `UI Design 16`, `app 16`, `framework 15`, …); rows numbered `01`–`09+`, each with a "New" flag, title, 2–3 sentence description, `N lessons`, duration/“Early access”, author avatar + name, cover image, tool logo, and an "Open …" link.

### 5.4 Course detail
`[OFFICIAL-OBSERVED]` "Course" kicker, display title, long description, author card, meta line (`11 lessons · 1.8 hours of video · pro access`), primary CTA ("Start Course"), avatar cluster, "122,975 already enrolled", trusted-by wall, testimonials.

### 5.5 Authentication (login modal)
`[OFFICIAL-MEASURED]` `.login-modal` is a **two-column modal**: visual panel (image + ASCII dither overlay) and a glass content panel (`backdrop-filter:blur(52px) saturate(1.25)`), `border-radius:1.65rem`, `border:1px solid rgba(255,255,255,.08)`, layered shadow, 2 rem close button (`border-radius:.85rem`), heading `clamp(1.55rem,2.4vw,2rem)` weight 400, `letter-spacing:-.04em`, muted copy `var(--login-muted)`, safe-area-aware close position.

---

## 6. Third-party corroboration (with caveats)

| Source | Observation | Tag |
|---|---|---|
| `starterstory.com/designcode-io-breakdown` screenshots | An **older** DesignCode design: light page with a **violet/indigo** hero (`#4216DB`–`#4417DB` dominant), light pricing page | `[THIRD-PARTY]` — dated, superseded by the 2026 dark build |
| `designcode.io` article/template cover assets (`template-01-800w.webp`, article heroes) | Near-black grounds around `#0F0E13`/`#0D0C11`; one warm off-white cover `#E9E5DF` | `[THIRD-PARTY]` — first-party imagery, not chrome |
| `freeeducationweb.com` course imagery | Light UI course screenshots with `#EDF4FE` panels | `[THIRD-PARTY]` — 2021-era course content, not the marketing site |

**Weight given:** low. The stylesheet is authoritative; screenshots only corroborate that the brand has a long-standing violet accent and has moved from light (older) to dark (current).

---

## 7. Explicitly not observed / not claimed

- No Light Mode state on the live site (see [Light Mode Analysis](phase-02-designcode-light-mode-analysis.md)).
- No hover/focus/active rendered pixels (no browser).
- No real responsive reflow (breakpoints are read from CSS, not observed).
- No exact rendered spacing between arbitrary elements (only tokenised values and a few explicit `height`/`padding`/`gap` literals).
- No Design+Code brand assets are copied into this repository; all values are numeric measurements of a public stylesheet, and no logo, illustration, photograph or proprietary copy is reproduced.

---

## 8. What this report authorises

**Nothing.** It is evidence. The owner may use it to re-decide `DEC-P02-02`, re-sign `DEC-P02-01`, or record the Design+Code-primary direction formally. No code, token, CSS, test, workflow, database or deployment change is authorised or performed.

---

*End of report.*
