# FatafatTools — fatafattools.com

**Every file tool you need. Nothing ever uploaded.** *(Fatafat = "in a flash")*

A free, privacy-first web toolbox (inspired by sites like jellykit.net): 75 utilities for PDFs, images, video, audio, calculators, developer tasks, text and data — all running **100% in the browser**. No uploads, no sign-up, no ads, no tracking.

Navigation is organized into 6 groups, each with its own SEO landing page: `/pdf-tools/`, `/image-tools/`, `/video-audio-tools/`, `/text-tools/` (Write & Convert), `/calculators/` and `/developer-tools/` — defined in `src/lib/nav.ts` alongside per-tool icons and the popular-tools list.

## Features

- **AI (3):** Image to Text (OCR, tesseract.js), PDF OCR for scanned documents, Background Remover (@imgly/background-removal) — models self-hosted and run on-device
- **PDF (15):** PDF to Word, Word to PDF (.docx), Visual editor (reorder/rotate/delete pages, add text & signatures), Sign PDF, Compress, Unlock, Protect, Merge, Split, Extract pages, Rotate, Images→PDF, PDF→Images, Watermark, Page numbers
- **Image (9):** Passport photo maker (300 DPI, AI background change, 4×6 print sheet), Compress to exact KB (20/50/100…), HEIC to JPG, Compress, Resize, Convert (PNG/JPG/WebP), Flip & rotate, Color picker, Favicon generator
- **Developer (11):** QR scanner (image + camera), JSON formatter, Base64, URL encode, UUID, Hash (MD5/SHA), JWT decoder, Regex tester, QR generator, Timestamp converter, Color converter
- **Text (10):** LaTeX equation editor (MathJax, PNG/SVG export), Markdown to HTML, Text to speech (device voices), Typing speed test, Word counter, Case converter, Diff checker, Lorem ipsum, Slug generator, Markdown preview
- **Data (6):** Excel→JSON, JSON→Excel, Excel→CSV, CSV→Excel (SheetJS), CSV→JSON, JSON→CSV
- **Video & Audio (9):** Screen recorder, Voice recorder (no install, mic + tab audio), Video converter (→MP4/WebM), Video→GIF, Trim (lossless fast mode), Compress, Mute, Extract audio (MP3/WAV/M4A), Audio converter (MP3/WAV/OGG/M4A)
- **Calculators (7):** Unit converter (+15 SEO pages: cm-to-inches, kg-to-lbs…), Age, EMI, SIP/lumpsum, GST (add/remove, CGST/SGST split), Percentage, BMI
- **Business (2):** Resume builder (ATS-friendly PDF, localStorage drafts), Invoice generator (PDF, no watermark)
- **Security (2):** Password generator, DPDP compliance checker & data sanitizer (Aadhaar/PAN/GSTIN detection with checksums, redact/mask/pseudonymize, DPDP audit report)

31 programmatic conversion landing pages (/convert/mov-to-mp4 etc.) reuse the converters for high-traffic format-pair searches, and /llms.txt describes every tool for AI assistants. Every tool has its own SEO-optimized landing page (meta description, how-it-works steps, FAQ with schema.org JSON-LD, related tools), generated from a single registry at `src/lib/registry.ts`.

## Tech stack

- [Next.js](https://nextjs.org) (App Router, **static export** — no server needed)
- Tailwind CSS v4
- Client-side processing: [pdf-lib](https://pdf-lib.js.org), [pdf.js](https://mozilla.github.io/pdf.js/), [ffmpeg.wasm](https://ffmpegwasm.netlify.app), [docx](https://docx.js.org), JSZip, qrcode, marked, Canvas API, MediaRecorder, Web Crypto

## Development

```bash
npm install
npm run dev     # dev server at http://localhost:3000
npm run build   # static export to ./out
```

Deploy the `out/` directory to any static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages).

**Cloudflare Pages note:** `public/ffmpeg/ffmpeg-core.wasm` (~34 MB) exceeds Cloudflare Pages' 25 MB per-file limit, so Pages skips it. The media tools then automatically fall back to loading the core from the jsDelivr CDN (code only — user files still never leave the device). On Vercel/Netlify the self-hosted copy is used. To keep everything first-party on Cloudflare, host that one file on R2 and add its base URL to `src/lib/ffmpeg.ts`.

Before going live, set the final domain in `src/lib/site.ts` (`SITE_URL`) so the sitemap, robots.txt and canonical URLs are correct.

## Adding a new tool

1. Add its metadata (slug, name, description, steps, FAQ) to `src/lib/registry.ts`.
2. Create the component under `src/components/tools/<category>/`.
3. Register the dynamic import in `src/components/tools/ToolRenderer.tsx`.

The directory, search, sitemap, footer and SEO page are generated automatically.

## Roadmap

- Phase 2: batch processing everywhere, 150+ tools, PWA/offline
- Phase 3: drag-and-drop pipeline builder, local AI tools (WebGPU: background removal, OCR, speech-to-text), command palette, i18n
