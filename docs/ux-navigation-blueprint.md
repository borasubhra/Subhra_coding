# UX, Navigation & Naming Blueprint

*A complete plan for how visitors find, use and return to the toolbox. Written against the current build (67 tools, 122 pages).*

---

## 1. How people will actually arrive (design for this, not for browsing)

For a site like this, traffic splits into three very different journeys. Every UX decision below is ranked by how much it helps each journey.

| Journey | Share (typical for tool sites) | What they see first | What they need |
|---|---|---|---|
| **A. Google → tool page** ("compress pdf to 100kb") | 70–85% | A tool page or /convert/ page — **never the homepage** | The tool working above the fold, instant trust, then *one* obvious next step |
| **B. Homepage browsers** (heard of the site, Product Hunt, a friend) | 10–20% | The homepage | Fast scanning: what categories exist, search that works |
| **C. Returning users** (the goal: bookmark/habit) | grows over time | Homepage or a bookmarked tool | Their recent tools in one click, zero re-learning |

**Key implication:** every tool page is a homepage. The tool page template matters more than the actual homepage.

---

## 2. Audit of the current UI

### What already works (keep)
- Tool is above the fold on tool pages; steps + FAQ below — correct order.
- Homepage hero states the USP in one line ("Nothing ever uploaded") with a search box immediately under it — correct hierarchy.
- Category filter pills on home and /all-tools/ work on mobile.
- "100% local — no uploads" badge in the header on every page.
- Conversion (/convert/) and unit (/unit/) pages cross-link siblings — good lateral discovery.
- Related tools at the bottom of each tool page.

### Gaps (what this blueprint fixes)
1. **No category landing pages.** "PDF Tools" exists only as a filter pill. There is no `/pdf-tools/` URL to rank for "pdf tools online", link to from the nav, or send someone to. This is the single biggest IA gap — competitors all have them.
2. **Flat 67-card wall.** The homepage lists all 67 tools in registry order. Scanning 67 cards is work; there's no "most used" shelf and no visual hierarchy between a hero tool (Compress PDF) and a niche one (JWT Decoder).
3. **Search lives only on home/all-tools.** Journey A lands on a tool page; if it's the wrong tool, there's no search in the header — they bounce back to Google.
4. **Header is nearly empty** ("All Tools · About"). No category access from the 122 inner pages without going through the homepage.
5. **Same icon per category.** All 15 PDF cards show the identical 📄; cards are distinguished only by reading. Icons per *tool* would make scanning 3–4× faster.
6. **No memory.** A returning user re-finds everything from scratch. Recently-used + pinned tools (localStorage — on brand with the privacy story) is cheap and sticky.
7. **Footer is thin.** The footer is prime real estate for a full sitemap-style tool index (good for users *and* internal linking/SEO).
8. **No breadcrumbs.** Tool pages don't show `Home › PDF Tools › Compress PDF`, which hurts both orientation and the sitelinks Google shows.

---

## 3. Classification: the two-question model

People don't think in our 10 categories. They think in two questions:

> **"What do I have?"** (a PDF, a photo, a video…) → file tools
> **"What do I need to do?"** (calculate, record, write…) → task tools

### Proposed primary navigation (6 groups surfacing in the header)

| Nav label | Contains (current categories) | Why |
|---|---|---|
| **PDF** | pdf (15) | Biggest search volume; deserves top-level |
| **Image** | image (10) | Second biggest |
| **Video & Audio** | media (9) | "What I have" |
| **Write & Convert** | text (8), data (2), business (2) | "What I need to do" |
| **Calculate** | calculators (7) | Self-explanatory |
| **Developer** | developer (11), security (1) | Distinct audience; keeps dev clutter away from civilians |

AI tools (✨ OCR, background remover) stay as a *badge* on their cards and a featured homepage row, not a nav group — people search "image to text", not "AI tools".

- The 10 registry categories stay unchanged internally (URLs, registry). This is a **presentation layer**: a `NAV_GROUPS` constant mapping groups → category ids.
- Each of the 6 groups gets a **category landing page** at `/pdf-tools/`, `/image-tools/`, `/video-audio-tools/`, `/text-tools/`, `/calculators/`, `/developer-tools/` with: H1, 2-sentence intro, tool grid, FAQ JSON-LD. These rank for "pdf tools", "online calculators", etc. — queries we currently have no page for.

### Within a category page, order by intent, not alphabet
Put the 3–4 highest-search tools first ("Popular"), then the rest grouped by sub-task. Example for PDF:
1. **Popular:** Compress, PDF→Word, Merge, Sign
2. **Convert:** Word→PDF, PDF→Images, Images→PDF, PDF OCR
3. **Edit:** Editor, Watermark, Page numbers, Rotate
4. **Organize:** Split, Extract pages
5. **Protect:** Unlock, Protect

Implement with an optional `popular: true` and `subgroup` field in the registry.

---

## 4. Homepage blueprint (top to bottom)

1. **Hero** (keep, tighten): headline + sub-line + search box. Add two tiny proof chips under the search: "✈️ Works offline" · "67 tools, 0 uploads".
2. **🔥 Popular tools** — NEW. One row of 8 compact cards: Compress PDF, Image to Text, PDF→Word, Compress to 20/50/100KB, Merge PDF, Background Remover, Passport Photo, Resume Builder. This serves 80% of journey B in one glance.
3. **🕒 Your recent tools** — NEW, shown only when localStorage has entries (invisible to first-timers).
4. **Category tiles** — replace the 67-card wall with 6 big group tiles (icon, name, count, 3 example tool names, "View all 15 →"). Full grid stays on /all-tools/ and the category pages.
5. **✨ AI on your device** — keep a 3-card featured row (OCR, PDF OCR, Background remover); it's a differentiator.
6. **Trust strip** (keep): how it works, no uploads, open source.
7. **FAQ** (keep, feeds FAQ schema).

Result: the homepage goes from ~23 screens of scrolling to ~5, and every pixel answers "what is this site / where is my thing".

---

## 5. Tool page blueprint (the real homepage)

Order, top to bottom:
1. **Breadcrumb** `Home › PDF Tools › Compress PDF` (with BreadcrumbList JSON-LD — also upgrades the Google snippet).
2. **H1 + one-line promise + trust chip** ("Files never leave your device").
3. **The tool** — above the fold, always.
4. **Workflow chips — NEW, the biggest UX win on the page.** After a successful operation, show "What's next?": finished *Compress PDF* → "Merge PDFs · Sign this PDF · Protect with password". Finished *OCR* → "→ Word doc · → Searchable PDF". A small `nextSteps: ["merge-pdf", "sign-pdf"]` field in the registry; render after the tool completes.
5. Steps ("How it works") — keep.
6. FAQ — keep.
7. Related tools in the same category — keep.
8. Popular conversions chips — keep.

---

## 6. Search: make it ambient

- **Global search in the header** of every page (collapsed to a 🔍 icon on mobile). Opens an overlay; `/` or `Ctrl+K` focuses it. All 67 tools + 31 conversions + 15 unit pages are in the index (name, short, keywords) — tiny, ships in the JS bundle already.
- **Synonym coverage** via registry keywords (already good: "docx to pdf", "wpm test"…). Add common misspellings and Hinglish where relevant ("photo ka size kam kare" → compress image).
- Show results grouped by category with icons; Enter opens the first.

---

## 7. Mobile specifics

- Header: logo + 🔍 + ☰. The ☰ opens a sheet with the 6 groups as accordions (tool names inside) — one thumb-reach away from all 67 tools.
- Category pills: keep, but make the row horizontally scrollable with edge-fade instead of wrapping to 4 lines.
- Cards: single column, icon left of text (not above) to halve card height.
- File-drop zones: full-width, min 44px targets everywhere (mostly already true).

---

## 8. Returning users: memory without accounts

All localStorage, reinforcing the privacy story ("even your preferences stay on your device"):
- **Recently used** (last 6 tool slugs) → homepage shelf + search overlay top row.
- **Pin/favorite** (☆ on each card and tool page) → pinned shelf above recents.
- Resume builder and invoice already persist their drafts — mention this on their cards ("your draft is saved on this device").

---

## 9. Visual identity quick wins

- **One emoji/icon per tool** (a registry `icon` field): 🗜️ compress, ✍️ sign, 🎙️ voice, ⌨️ typing… Cards become scannable at a glance and category pages stop looking like 15 clones.
- **Category accent colors** (PDF red-ish, Image violet, Media amber, Calc green, Dev slate, Text blue) as a thin card top-border and the category page header — orientation without redesign.
- Keep the current clean white/slate look; it reads trustworthy. No redesign needed.

---

## 10. Prioritized roadmap

| Priority | Item | Why first | Effort |
|---|---|---|---|
| **P0** | 6 category landing pages + header nav + breadcrumbs | Fixes the biggest IA gap, adds 6 rankable pages, helps all 3 journeys | ~1 session |
| **P0** | Per-tool icons + popular flags + homepage restructure (popular row, category tiles) | Scanning speed; first impression | ~1 session |
| **P1** | Global header search with `/` shortcut | Rescues wrong-tool landings (journey A) | small |
| **P1** | Workflow "what's next" chips after success | Turns 1 tool-use into 2–3; the stickiness feature | medium |
| **P1** | Recently used + pinned shelf | Builds the return habit | small |
| **P2** | Mobile nav sheet, scrollable pills, compact cards | Polish after structure | small |
| **P2** | Category accent colors, Hinglish synonyms | Nice-to-have | small |

---

## 11. Domain name

### What makes a good name here
1. **Say-able**: survives word of mouth — "go to ___ dot com" with no spelling questions (rules out hyphens, clever misspellings, most non-.com TLDs).
2. **Carries the USP**: the privacy/local story is the brand; a name that hints at it does marketing for free.
3. **No collisions**: nothing else findable under that name (trademark risk + you'd never outrank them for your own brand).
4. **.com if possible**: still the default people type, especially in India. `.in` fine as a secondary redirect.

Note: the domain name itself barely affects Google rankings — brand + content do. Pick for memorability, not keywords.

### Shortlist (web-searched for collisions, Dec 2025)

| Name | Collision check | Verdict |
|---|---|---|
| **NeverUpload.com** | Clean — closest is an unrelated "NoFileUpload" | ⭐ **Top pick.** The USP *is* the name; instantly explains the site; unforgettable in conversation ("it's called NeverUpload — that's the whole point") |
| **ToolGhar.com** | Clean | ⭐ Strong for an India-first brand — "tools ka ghar". Warm, say-able in Hindi/Assamese/Bengali conversation; less meaningful to non-Indian visitors |
| **KeptLocal.com** | Clean | Good; calm and trustworthy, slightly abstract |
| **ToolHarbor.com** | Clean | Good; "safe harbor" metaphor, easy to say |
| **ZeroUpload.com** | Clean (only an unrelated GitHub project "0up") | Good; crisper than NeverUpload but reads slightly more technical |
| LocalToolbox.com | No exact claimant, but crowded neighborhood (LocallyTools, locatools.in, local-tools.pages.dev) | OK fallback; descriptive but generic — hard to own the brand space |
| FileFort.com | ❌ NCH "FileFort Backup" software + File Fortress apps | Avoid |
| ToolNest.com | ❌ toolnest.info, toolnest.tools, ToolNestr all exist | Avoid |

### Recommendation
**NeverUpload.com**, with **ToolGhar.com** as the India-flavored alternative. If possible, buy the matching `.in` and the other spelling-risk variants cheap and redirect them.

### Buying & verification
- A quick search is not a registration check — verify at the registrar before celebrating.
- Buy at **Cloudflare Registrar** (at-cost, ~$10/yr, no renewal markup) — ideal since the site deploys on Cloudflare Pages anyway. Porkbun/Namecheap are fine alternatives.
- After purchase: set the final name in `src/lib/site.ts` (`SITE_NAME`, `SITE_URL`) — sitemap, canonicals, llms.txt and JSON-LD all update automatically from there.
