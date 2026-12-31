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
};

export function toolIcon(tool: Tool, fallback: string): string {
  return TOOL_ICONS[tool.slug] ?? fallback;
}
