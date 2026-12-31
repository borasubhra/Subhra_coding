import type { CategoryId, Tool } from "./registry";
import { TOOLS } from "./registry";

/**
 * Presentation-layer navigation groups. The 10 registry categories stay
 * unchanged; these 6 groups are how people browse ("what do I have? /
 * what do I need to do?").
 */
export interface NavGroup {
  slug: string;
  name: string;
  icon: string;
  cats: CategoryId[];
  /** AI (or other) tools surfaced in this group in addition to its categories. */
  extraSlugs?: string[];
  blurb: string;
  intro: string;
  faq: { q: string; a: string }[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    slug: "office-tools",
    name: "Office & DPDP",
    icon: "🏢",
    cats: ["office"],
    blurb: "Meeting minutes from a recording, and DPDP compliance checks.",
    intro:
      "Our flagship office services - record a meeting and get structured Minutes with action items, and check any file for Aadhaar, PAN and other personal data under India's DPDP Act. Both run entirely on your device: recordings, transcripts and documents are never uploaded.",
    faq: [
      {
        q: "Why are these tools in their own section?",
        a: "They are full services rather than single-step utilities - one turns a live meeting into Minutes of Meeting with decisions, owners and next steps; the other scans, redacts and documents personal data for DPDP compliance. Both are free and fully private.",
      },
      {
        q: "Is anything from my meetings or files stored?",
        a: "No. The meeting audio stays in your browser's memory, the minutes are generated on your device, and DPDP scans never upload your files. Close the tab and nothing remains anywhere.",
      },
    ],
  },
  {
    slug: "pdf-tools",
    name: "PDF",
    icon: "📄",
    cats: ["pdf"],
    extraSlugs: ["pdf-ocr"],
    blurb: "Compress, convert, edit, sign, merge and protect PDFs.",
    intro:
      "Every PDF tool you need — compress, convert to and from Word, merge, split, sign, OCR and protect — running entirely in your browser. Your documents are never uploaded to a server.",
    faq: [
      {
        q: "Are these PDF tools really free?",
        a: "Yes — every tool is free with no limits, no watermark and no sign-up. Processing happens in your own browser, so there are no server costs to pass on.",
      },
      {
        q: "Is it safe to use these with confidential PDFs?",
        a: "Yes. Unlike most online PDF sites, your file is never uploaded — all processing runs locally on your device. You can disconnect from the internet after the page loads and the tools keep working.",
      },
    ],
  },
  {
    slug: "image-tools",
    name: "Image",
    icon: "🖼️",
    cats: ["image"],
    extraSlugs: ["image-to-text", "background-remover"],
    blurb: "Compress, resize, convert and edit photos privately.",
    intro:
      "Compress images to an exact size, resize, convert formats, make passport photos, remove backgrounds with on-device AI and more — without your photos ever leaving your device.",
    faq: [
      {
        q: "Do my photos get uploaded anywhere?",
        a: "No. Every image tool, including the AI background remover and OCR, runs 100% in your browser. Personal photos stay on your device.",
      },
      {
        q: "Can I compress a photo to exactly 20KB, 50KB or 100KB?",
        a: "Yes — the Compress to KB tool hits an exact file-size target, which is perfect for government forms and job portals.",
      },
    ],
  },
  {
    slug: "video-audio-tools",
    name: "Video & Audio",
    icon: "🎬",
    cats: ["media"],
    blurb: "Convert, trim, compress, record — no install, no upload.",
    intro:
      "Convert video and audio formats, trim and compress clips, make GIFs, extract audio, and record your screen or voice — all processed by your own browser, with nothing uploaded.",
    faq: [
      {
        q: "How can video conversion work without uploading?",
        a: "The tools run FFmpeg — the same engine professional software uses — compiled to WebAssembly inside your browser. Your videos never leave your device, and big files don't need to crawl up a slow connection first.",
      },
      {
        q: "Is there a file size or length limit?",
        a: "No fixed limit — it depends on your device's memory. Phones and laptops comfortably handle typical clips; very large files take longer since your own processor does the work.",
      },
    ],
  },
  {
    slug: "text-tools",
    name: "Write & Convert",
    icon: "✍️",
    cats: ["text", "data", "business"],
    blurb: "Resumes, invoices, text utilities, CSV/JSON and more.",
    intro:
      "Build a resume or invoice, read text aloud, test your typing speed, count words, convert CSV and JSON, and clean up text — free, private and with nothing stored on any server.",
    faq: [
      {
        q: "Is the resume builder really free with no watermark?",
        a: "Yes — unlimited downloads, no watermark, no account. Your details are saved only in your own browser so you can come back and edit them.",
      },
    ],
  },
  {
    slug: "calculators",
    name: "Calculate",
    icon: "🧮",
    cats: ["calculators"],
    blurb: "EMI, SIP, GST, BMI, age, percentages and unit conversion.",
    intro:
      "Instant calculators for everyday money and life questions — loan EMI, SIP returns, GST, BMI, exact age, percentages — plus a full unit converter with exact conversion factors.",
    faq: [
      {
        q: "Are the financial calculators accurate?",
        a: "They use the standard formulas banks and fund houses use (reducing-balance EMI, monthly-compounded SIP). Results match to the rupee, but always confirm final figures with your lender or provider.",
      },
    ],
  },
  {
    slug: "developer-tools",
    name: "Developer",
    icon: "🛠️",
    cats: ["developer", "security"],
    blurb: "JSON, Base64, regex, UUIDs, hashes, QR codes and more.",
    intro:
      "Daily developer utilities — JSON formatting, Base64, URL encoding, regex testing, JWT decoding, hashes, UUIDs, QR codes, timestamps and passwords — that work offline and never send your data anywhere.",
    faq: [
      {
        q: "Can I paste sensitive data like JWTs or API payloads?",
        a: "Yes — that's the point of local tools. Nothing you paste is transmitted; decoding and formatting happen entirely in your browser. Still, never share full production secrets anywhere you don't have to.",
      },
    ],
  },
];

export function getGroup(slug: string): NavGroup | undefined {
  return NAV_GROUPS.find((g) => g.slug === slug);
}

/** The group a tool belongs to, for breadcrumbs. */
export function groupForTool(tool: Tool): NavGroup | undefined {
  return (
    NAV_GROUPS.find((g) => g.extraSlugs?.includes(tool.slug)) ??
    NAV_GROUPS.find((g) => g.cats.includes(tool.category))
  );
}

/** All tools shown on a group's landing page, popular first. */
export function toolsForGroup(group: NavGroup): Tool[] {
  const inGroup = TOOLS.filter(
    (t) => group.cats.includes(t.category) || group.extraSlugs?.includes(t.slug)
  );
  const pop = inGroup
    .filter((t) => POPULAR.includes(t.slug))
    .sort((a, b) => POPULAR.indexOf(a.slug) - POPULAR.indexOf(b.slug));
  return [...pop, ...inGroup.filter((t) => !POPULAR.includes(t.slug))];
}

/** Highest-search tools, in display order, for the homepage shelf. */
export const POPULAR: string[] = [
  "compress-pdf",
  "image-to-text",
  "pdf-to-word",
  "compress-image-to-kb",
  "merge-pdf",
  "background-remover",
  "passport-photo",
  "resume-builder",
];

/** One scannable icon per tool (falls back to the category icon). */
export const TOOL_ICONS: Record<string, string> = {
  "image-to-text": "🔤",
  "pdf-ocr": "🔍",
  "background-remover": "🪄",
  "pdf-editor": "📝",
  "sign-pdf": "✍️",
  "pdf-to-word": "📄",
  "word-to-pdf": "📘",
  "compress-pdf": "🗜️",
  "unlock-pdf": "🔓",
  "protect-pdf": "🔐",
  "merge-pdf": "🧩",
  "split-pdf": "✂️",
  "extract-pdf-pages": "📑",
  "rotate-pdf": "🔄",
  "images-to-pdf": "🖼️",
  "pdf-to-images": "🎞️",
  "pdf-watermark": "💧",
  "pdf-page-numbers": "🔢",
  "crop-pdf": "✂️",
  "compare-pdf": "🆚",
  "scan-to-pdf": "📷",
  "compress-image": "🗜️",
  "resize-image": "📐",
  "convert-image": "🔁",
  "flip-rotate-image": "🔄",
  "image-color-picker": "🎨",
  "favicon-generator": "⭐",
  "compress-image-to-kb": "🎯",
  "passport-photo": "🪪",
  "heic-to-jpg": "📱",
  "json-formatter": "{ }",
  "base64-encode-decode": "🔣",
  "url-encode-decode": "🔗",
  "uuid-generator": "🆔",
  "hash-generator": "#️⃣",
  "jwt-decoder": "🎫",
  "regex-tester": "🧪",
  "qr-scanner": "📷",
  "qr-code-generator": "▦",
  "timestamp-converter": "🕐",
  "color-converter": "🌈",
  "word-counter": "🔢",
  "case-converter": "🔠",
  "text-diff": "↔️",
  "lorem-ipsum": "📜",
  "slug-generator": "🐌",
  "markdown-preview": "Ⓜ️",
  "csv-to-json": "📊",
  "json-to-csv": "📋",
  "excel-to-json": "📗",
  "json-to-excel": "📙",
  "excel-to-csv": "📄",
  "csv-to-excel": "📈",
  "latex-editor": "∑",
  "markdown-to-html": "📰",
  "screen-recorder": "🖥️",
  "voice-recorder": "🎙️",
  "convert-video": "🎬",
  "video-to-gif": "🎞️",
  "trim-video": "✂️",
  "compress-video": "🗜️",
  "mute-video": "🔇",
  "extract-audio": "🎵",
  "audio-converter": "🎧",
  "unit-converter": "📏",
  "text-to-speech": "🔊",
  "typing-test": "⌨️",
  "age-calculator": "🎂",
  "emi-calculator": "🏦",
  "sip-calculator": "📈",
  "gst-calculator": "🧾",
  "percentage-calculator": "％",
  "bmi-calculator": "⚖️",
  "resume-builder": "📋",
  "invoice-generator": "🧾",
  "password-generator": "🔑",
  "dpdp-sanitizer": "🛡️",
  "meeting-minutes": "🗣️",
  "attendance-sheet": "🗓️",
  "offer-letter": "📩",
};

export function toolIcon(tool: Tool, fallback: string): string {
  return TOOL_ICONS[tool.slug] ?? fallback;
}

/**
 * "Often used next" — curated workflow chains shown on each tool page.
 * Keys and values are tool slugs; unknown slugs are ignored at lookup.
 */
export const WORKFLOWS: Record<string, string[]> = {
  "compress-pdf": ["merge-pdf", "protect-pdf", "sign-pdf"],
  "merge-pdf": ["compress-pdf", "pdf-page-numbers", "protect-pdf"],
  "split-pdf": ["merge-pdf", "compress-pdf"],
  "extract-pdf-pages": ["merge-pdf", "compress-pdf"],
  "rotate-pdf": ["compress-pdf", "pdf-editor"],
  "images-to-pdf": ["compress-pdf", "pdf-page-numbers"],
  "pdf-to-images": ["compress-image", "images-to-pdf"],
  "pdf-watermark": ["protect-pdf", "compress-pdf"],
  "pdf-page-numbers": ["merge-pdf", "pdf-watermark"],
  "crop-pdf": ["compress-pdf", "pdf-editor"],
  "compare-pdf": ["pdf-to-word", "dpdp-sanitizer"],
  "scan-to-pdf": ["pdf-ocr", "compress-pdf", "sign-pdf"],
  "unlock-pdf": ["compress-pdf", "pdf-editor"],
  "protect-pdf": ["compress-pdf", "pdf-watermark"],
  "pdf-editor": ["sign-pdf", "compress-pdf", "protect-pdf"],
  "sign-pdf": ["protect-pdf", "compress-pdf"],
  "pdf-to-word": ["word-to-pdf", "word-counter"],
  "word-to-pdf": ["compress-pdf", "sign-pdf", "protect-pdf"],
  "pdf-ocr": ["pdf-to-word", "dpdp-sanitizer", "word-counter"],
  "image-to-text": ["word-counter", "case-converter", "text-to-speech"],
  "background-remover": ["passport-photo", "compress-image", "resize-image"],
  "compress-image": ["resize-image", "convert-image", "images-to-pdf"],
  "compress-image-to-kb": ["passport-photo", "resize-image"],
  "resize-image": ["compress-image", "convert-image"],
  "convert-image": ["compress-image", "resize-image"],
  "heic-to-jpg": ["compress-image", "resize-image", "images-to-pdf"],
  "passport-photo": ["compress-image-to-kb", "background-remover"],
  "flip-rotate-image": ["resize-image", "compress-image"],
  "favicon-generator": ["resize-image", "convert-image"],
  "image-color-picker": ["color-converter"],
  "screen-recorder": ["trim-video", "compress-video", "video-to-gif"],
  "voice-recorder": ["meeting-minutes", "audio-converter", "trim-video"],
  "convert-video": ["compress-video", "trim-video"],
  "compress-video": ["convert-video", "video-to-gif"],
  "trim-video": ["compress-video", "video-to-gif", "mute-video"],
  "video-to-gif": ["trim-video", "compress-video"],
  "mute-video": ["compress-video", "extract-audio"],
  "extract-audio": ["audio-converter", "mute-video"],
  "audio-converter": ["extract-audio", "voice-recorder"],
  "csv-to-json": ["json-formatter", "json-to-excel"],
  "json-to-csv": ["csv-to-excel", "json-formatter"],
  "excel-to-json": ["json-formatter", "json-to-csv"],
  "json-to-excel": ["excel-to-csv", "excel-to-json"],
  "excel-to-csv": ["csv-to-json", "csv-to-excel", "dpdp-sanitizer"],
  "csv-to-excel": ["excel-to-json", "excel-to-csv"],
  "json-formatter": ["json-to-csv", "json-to-excel"],
  "markdown-preview": ["markdown-to-html", "word-counter"],
  "markdown-to-html": ["markdown-preview", "slug-generator"],
  "word-counter": ["case-converter", "text-diff"],
  "case-converter": ["slug-generator", "word-counter"],
  "text-diff": ["word-counter", "case-converter"],
  "lorem-ipsum": ["word-counter", "case-converter"],
  "slug-generator": ["case-converter", "url-encode-decode"],
  "latex-editor": ["markdown-to-html", "markdown-preview"],
  "resume-builder": ["compress-pdf", "sign-pdf", "pdf-to-word"],
  "invoice-generator": ["gst-calculator", "sign-pdf", "compress-pdf"],
  "dpdp-sanitizer": ["protect-pdf", "hash-generator", "excel-to-csv"],
  "meeting-minutes": ["voice-recorder", "word-to-pdf", "dpdp-sanitizer"],
  "attendance-sheet": ["meeting-minutes", "offer-letter", "compress-pdf"],
  "offer-letter": ["sign-pdf", "resume-builder", "dpdp-sanitizer"],
  "password-generator": ["hash-generator", "protect-pdf"],
  "hash-generator": ["base64-encode-decode", "password-generator"],
  "base64-encode-decode": ["url-encode-decode", "hash-generator"],
  "url-encode-decode": ["base64-encode-decode", "slug-generator"],
  "uuid-generator": ["hash-generator", "password-generator"],
  "jwt-decoder": ["base64-encode-decode", "timestamp-converter"],
  "regex-tester": ["text-diff", "case-converter"],
  "timestamp-converter": ["age-calculator", "jwt-decoder"],
  "color-converter": ["image-color-picker"],
  "qr-code-generator": ["qr-scanner"],
  "qr-scanner": ["qr-code-generator"],
  "text-to-speech": ["voice-recorder", "word-counter"],
  "typing-test": ["word-counter"],
  "unit-converter": ["percentage-calculator"],
  "emi-calculator": ["sip-calculator", "percentage-calculator", "gst-calculator"],
  "sip-calculator": ["emi-calculator", "percentage-calculator"],
  "gst-calculator": ["invoice-generator", "percentage-calculator"],
  "percentage-calculator": ["gst-calculator", "emi-calculator"],
  "bmi-calculator": ["age-calculator"],
  "age-calculator": ["bmi-calculator", "timestamp-converter"],
};

/** Tools often used right after this one (validated against the registry). */
export function nextTools(slug: string): Tool[] {
  return (WORKFLOWS[slug] ?? [])
    .map((s) => TOOLS.find((t) => t.slug === s))
    .filter((t): t is Tool => Boolean(t));
}

/** Per-group accent colors (literal Tailwind classes — no runtime interpolation). */
export interface Accent {
  chip: string; // icon chip background
  hoverBorder: string;
  hoverText: string;
  badge: string; // count/label badge
}

const DEFAULT_ACCENT: Accent = {
  chip: "bg-indigo-50 dark:bg-indigo-950",
  hoverBorder: "hover:border-indigo-300 dark:hover:border-indigo-700",
  hoverText: "group-hover:text-indigo-600 dark:group-hover:text-indigo-400",
  badge: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
};

export const ACCENTS: Record<string, Accent> = {
  "office-tools": {
    chip: "bg-teal-50 dark:bg-teal-950",
    hoverBorder: "hover:border-teal-300 dark:hover:border-teal-700",
    hoverText: "group-hover:text-teal-600 dark:group-hover:text-teal-400",
    badge: "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
  },
  "pdf-tools": {
    chip: "bg-rose-50 dark:bg-rose-950",
    hoverBorder: "hover:border-rose-300 dark:hover:border-rose-700",
    hoverText: "group-hover:text-rose-600 dark:group-hover:text-rose-400",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300",
  },
  "image-tools": {
    chip: "bg-violet-50 dark:bg-violet-950",
    hoverBorder: "hover:border-violet-300 dark:hover:border-violet-700",
    hoverText: "group-hover:text-violet-600 dark:group-hover:text-violet-400",
    badge: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
  },
  "video-audio-tools": {
    chip: "bg-amber-50 dark:bg-amber-950",
    hoverBorder: "hover:border-amber-300 dark:hover:border-amber-700",
    hoverText: "group-hover:text-amber-600 dark:group-hover:text-amber-400",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  "text-tools": {
    chip: "bg-sky-50 dark:bg-sky-950",
    hoverBorder: "hover:border-sky-300 dark:hover:border-sky-700",
    hoverText: "group-hover:text-sky-600 dark:group-hover:text-sky-400",
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300",
  },
  calculators: {
    chip: "bg-emerald-50 dark:bg-emerald-950",
    hoverBorder: "hover:border-emerald-300 dark:hover:border-emerald-700",
    hoverText: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  },
  "developer-tools": DEFAULT_ACCENT,
};

export function accentForGroup(slug: string): Accent {
  return ACCENTS[slug] ?? DEFAULT_ACCENT;
}

export function accentForTool(tool: Tool): Accent {
  const g = groupForTool(tool);
  return accentForGroup(g?.slug ?? "");
}
