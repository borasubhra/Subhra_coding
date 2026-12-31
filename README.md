# LocalToolbox

**Every file tool you need. Nothing ever uploaded.**

A free, privacy-first web toolbox (inspired by sites like jellykit.net): 41 utilities for PDFs, images, developer tasks, text and data — all running **100% in the browser**. No uploads, no sign-up, no ads, no tracking.

## Features

- **AI (3):** Image to Text (OCR, tesseract.js), PDF OCR for scanned documents, Background Remover (@imgly/background-removal) — models self-hosted and run on-device
- **PDF (11):** Compress, Unlock, Protect, Merge, Split, Extract pages, Rotate, Images→PDF, PDF→Images, Watermark, Page numbers
- **Image (7):** HEIC to JPG, Compress, Resize, Convert (PNG/JPG/WebP), Flip & rotate, Color picker, Favicon generator
- **Developer (10):** JSON formatter, Base64, URL encode, UUID, Hash (MD5/SHA), JWT decoder, Regex tester, QR generator, Timestamp converter, Color converter
- **Text (6):** Word counter, Case converter, Diff checker, Lorem ipsum, Slug generator, Markdown preview
- **Data (2):** CSV→JSON, JSON→CSV
- **Business (1):** Invoice generator (PDF, no watermark)
- **Security (1):** Password generator

Every tool has its own SEO-optimized landing page (meta description, how-it-works steps, FAQ with schema.org JSON-LD, related tools), generated from a single registry at `src/lib/registry.ts`.

## Tech stack

- [Next.js](https://nextjs.org) (App Router, **static export** — no server needed)
- Tailwind CSS v4
- Client-side processing: [pdf-lib](https://pdf-lib.js.org), [pdf.js](https://mozilla.github.io/pdf.js/), JSZip, qrcode, marked, Canvas API, Web Crypto

## Development

```bash
npm install
npm run dev     # dev server at http://localhost:3000
npm run build   # static export to ./out
```

Deploy the `out/` directory to any static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages).

Before going live, set the final domain in `src/lib/site.ts` (`SITE_URL`) so the sitemap, robots.txt and canonical URLs are correct.

## Adding a new tool

1. Add its metadata (slug, name, description, steps, FAQ) to `src/lib/registry.ts`.
2. Create the component under `src/components/tools/<category>/`.
3. Register the dynamic import in `src/components/tools/ToolRenderer.tsx`.

The directory, search, sitemap, footer and SEO page are generated automatically.

## Roadmap

- Phase 2: visual PDF editor, ffmpeg.wasm media tools, batch processing everywhere, 150+ tools, PWA/offline
- Phase 3: drag-and-drop pipeline builder, local AI tools (WebGPU: background removal, OCR, speech-to-text), command palette, i18n
