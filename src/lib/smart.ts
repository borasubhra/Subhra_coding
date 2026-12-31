/**
 * Smart Assist: on-device "intelligence" for form-based tools.
 *
 * Two layers, both 100% local:
 *  1. Rule-based reasoning (always available, instant, deterministic).
 *  2. Chrome's built-in AI (Gemini Nano via the Rewriter / Prompt APIs) —
 *     used opportunistically when the visitor's browser already has the
 *     model, to refine the rule-based draft. Never downloads models, never
 *     calls a server, and silently falls back when unavailable.
 */

/* ------------------------------------------------------------------ */
/* Chrome built-in AI (progressive enhancement)                        */
/* ------------------------------------------------------------------ */

type AnyAI = {
  availability?: () => Promise<string>;
  create?: (opts?: Record<string, unknown>) => Promise<{
    rewrite?: (text: string, opts?: Record<string, unknown>) => Promise<string>;
    prompt?: (text: string) => Promise<string>;
    destroy?: () => void;
  }>;
};

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return await Promise.race([
    p,
    new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)),
  ]);
}

/** Refine text with Chrome's on-device model if (and only if) it is already installed. */
export async function aiRefine(text: string, instruction: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const g = globalThis as Record<string, unknown>;
  // Rewriter API (Chrome 137+ behind rollout)
  try {
    const R = g.Rewriter as AnyAI | undefined;
    if (R?.availability && R.create) {
      const a = await withTimeout(R.availability(), 1500);
      if (a === "available") {
        const s = await withTimeout(R.create({ tone: "more-formal", length: "as-is" }), 4000);
        if (s.rewrite) {
          const out = await withTimeout(s.rewrite(text, { context: instruction }), 9000);
          s.destroy?.();
          if (out && out.trim()) return out.trim();
        }
      }
    }
  } catch {
    /* fall through */
  }
  // Prompt API (LanguageModel)
  try {
    const L = g.LanguageModel as AnyAI | undefined;
    if (L?.availability && L.create) {
      const a = await withTimeout(L.availability(), 1500);
      if (a === "available") {
        const s = await withTimeout(L.create(), 4000);
        if (s.prompt) {
          const out = await withTimeout(
            s.prompt(`${instruction}\nReturn only the rewritten text, nothing else.\n\nText:\n${text}`),
            12000,
          );
          s.destroy?.();
          if (out && out.trim()) return out.trim();
        }
      }
    }
  } catch {
    /* unavailable — rule-based result stands */
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Rule-based resume intelligence                                      */
/* ------------------------------------------------------------------ */

const WEAK_STARTS: [RegExp, string][] = [
  [/^responsible for being /i, "Served as "],
  [/^responsible for (the )?/i, "Owned "],
  [/^i (was |am )?/i, ""],
  [/^worked on (the )?/i, "Built "],
  [/^worked with /i, "Collaborated with "],
  [/^worked as /i, "Served as "],
  [/^helped (to |with )?/i, "Contributed to "],
  [/^was involved in /i, "Contributed to "],
  [/^involved in /i, "Contributed to "],
  [/^in charge of (the )?/i, "Led "],
  [/^tasked with /i, "Owned "],
  [/^did (the )?/i, "Delivered "],
  [/^made (a |the )?/i, "Created "],
  [/^used /i, "Applied "],
  [/^duties included /i, "Delivered "],
];

/** base-form verb → past tense, for "helped to train" → "Trained" */
const BASE_PAST: Record<string, string> = {
  train: "Trained", build: "Built", create: "Created", manage: "Managed",
  develop: "Developed", write: "Wrote", design: "Designed", launch: "Launched",
  improve: "Improved", test: "Tested", run: "Ran", prepare: "Prepared",
  organize: "Organized", organise: "Organised", lead: "Led", make: "Produced",
  do: "Delivered", analyze: "Analyzed", analyse: "Analysed", maintain: "Maintained",
  deliver: "Delivered", reduce: "Reduced", increase: "Increased", support: "Supported",
  coordinate: "Coordinated", implement: "Implemented", automate: "Automated",
};

/** gerund → past tense, for "Owned making reports" → "Produced reports" */
const GERUND_PAST: Record<string, string> = {
  making: "Produced", doing: "Delivered", preparing: "Prepared", creating: "Created",
  building: "Built", managing: "Managed", developing: "Developed", writing: "Wrote",
  designing: "Designed", training: "Trained", handling: "Handled", running: "Ran",
  testing: "Tested", maintaining: "Maintained", leading: "Led", improving: "Improved",
  launching: "Launched", organizing: "Organized", conducting: "Conducted",
  analyzing: "Analyzed", coordinating: "Coordinated", implementing: "Implemented",
};

const GERUND_FIX: [RegExp, string][] = [
  [/^developing /i, "Developed "],
  [/^managing /i, "Managed "],
  [/^leading /i, "Led "],
  [/^creating /i, "Created "],
  [/^building /i, "Built "],
  [/^handling /i, "Handled "],
  [/^writing /i, "Wrote "],
  [/^designing /i, "Designed "],
  [/^maintaining /i, "Maintained "],
  [/^testing /i, "Tested "],
];

export interface BulletResult {
  text: string;
  tips: string[];
}

/** Sharpen one resume bullet: strong verb start, clean casing, coaching tips. */
export function improveBullet(raw: string): BulletResult {
  let b = raw.trim().replace(/\s+/g, " ");
  const tips: string[] = [];
  if (!b) return { text: b, tips };
  b = b.replace(/[.;\s]+$/, "");
  // "helped to train juniors" -> "Trained juniors"
  const helped = b.match(/^helped (?:to |with )?([a-z]+)\b(.*)$/i);
  if (helped && BASE_PAST[helped[1].toLowerCase()]) {
    b = BASE_PAST[helped[1].toLowerCase()] + helped[2];
  }
  for (const [re, sub] of WEAK_STARTS) {
    if (re.test(b)) {
      b = b.replace(re, sub);
      break;
    }
  }
  for (const [re, sub] of GERUND_FIX) {
    if (re.test(b)) {
      b = b.replace(re, sub);
      break;
    }
  }
  // "Owned making monthly reports" -> "Produced monthly reports"
  const awkward = b.match(/^(?:Owned|Built|Led|Delivered|Created|Applied|Contributed to|Served as) ([a-z]+ing)\b(.*)$/);
  if (awkward && GERUND_PAST[awkward[1]]) {
    b = GERUND_PAST[awkward[1]] + awkward[2];
  }
  b = b.charAt(0).toUpperCase() + b.slice(1);
  if (!/\d/.test(b)) {
    tips.push("Add a number — a %, ₹ amount, time saved or team size makes this far stronger.");
  }
  if (b.split(" ").length > 28) {
    tips.push("Long bullet — consider splitting it; the best bullets fit on one line.");
  }
  return { text: b, tips };
}

/** Earliest 4-digit year across experience periods → years of experience. */
export function yearsFromPeriods(periods: string[]): number | null {
  const years = periods
    .flatMap((p) => p.match(/(19|20)\d{2}/g) ?? [])
    .map(Number)
    .filter((y) => y > 1950 && y <= new Date().getFullYear());
  if (!years.length) return null;
  const n = new Date().getFullYear() - Math.min(...years);
  return n >= 1 ? n : null;
}

export interface SummaryInput {
  title: string;
  skills: string;
  periods: string[];
  bullets: string[];
}

/** Compose a 2–3 sentence professional summary from what's already filled in. */
export function generateSummary(inp: SummaryInput): { text?: string; error?: string } {
  const title = inp.title.trim();
  const skills = inp.skills
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!title && skills.length < 2) {
    return { error: "Fill in your Title and a few Skills first — the summary is built from them." };
  }
  const years = yearsFromPeriods(inp.periods);
  const who = title || "professional";
  const lead = years
    ? `${who} with ${years}+ years of experience`
    : `${who.charAt(0).toUpperCase() + who.slice(1)}`;
  const skillPart =
    skills.length >= 3
      ? ` in ${skills[0]}, ${skills[1]} and ${skills[2]}`
      : skills.length
        ? ` in ${skills.join(" and ")}`
        : "";

  // strongest achievement: a bullet with a number, shortest first
  const numbered = inp.bullets
    .map((b) => improveBullet(b).text)
    .filter((b) => b && /\d/.test(b))
    .sort((a, b) => a.length - b.length);
  const achievement = numbered[0]
    ? ` Recent highlight: ${numbered[0].charAt(0).toLowerCase() + numbered[0].slice(1)}.`
    : "";

  const text =
    `${lead.charAt(0).toUpperCase() + lead.slice(1)}${skillPart}.` +
    achievement +
    ` Delivers dependable, high-quality work, communicates clearly, and takes ownership from start to finish.`;
  return { text: text.replace(/\s+/g, " ").trim() };
}

/* ------------------------------------------------------------------ */
/* Rule-based invoice intelligence                                     */
/* ------------------------------------------------------------------ */

export interface InvoiceNotesInput {
  dueDays?: number;
  upi?: boolean;
  businessName?: string;
}

/** Professional notes + payment terms for an invoice footer. */
export function generateInvoiceNotes(inp: InvoiceNotesInput): string {
  const due = inp.dueDays && inp.dueDays > 0 ? inp.dueDays : 15;
  const lines = [
    `Thank you for your business${inp.businessName ? ` with ${inp.businessName.trim()}` : ""}!`,
    `Payment is due within ${due} days of the invoice date (Net ${due}).`,
    `Please quote the invoice number with your payment${inp.upi ? "; UPI and bank transfer are both accepted" : ""}.`,
    `Kindly report any discrepancy within 7 days of receipt.`,
  ];
  return lines.join("\n");
}

/** Tidy a line-item description: trim, sentence-case, expand stray shorthand. */
export function polishDescription(raw: string): string {
  let s = raw.trim().replace(/\s+/g, " ");
  if (!s) return s;
  s = s
    .replace(/\bqty\b/gi, "quantity")
    .replace(/\bamt\b/gi, "amount")
    .replace(/\badv\b/gi, "advance")
    .replace(/\bsvc\b/gi, "service")
    .replace(/\bmaint\b/gi, "maintenance");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ------------------------------------------------------------------ */
/* Text insights (word counter)                                        */
/* ------------------------------------------------------------------ */

const STOPWORDS = new Set(
  "the a an and or but if then else for of in on at to from by with as is are was were be been being this that these those it its they them their you your we our i me my he she his her not no yes do does did done have has had will would can could should shall may might must about into over under again more most some such only own same so than too very just also there here when where why how what which who whom while after before during between because".split(
    " ",
  ),
);

function syllables(w: string): number {
  const m = w.toLowerCase().replace(/e$/, "").match(/[aeiouy]+/g);
  return Math.max(1, m ? m.length : 1);
}

export interface TextInsights {
  ease: number;
  grade: string;
  avgSentenceWords: number;
  topKeywords: { word: string; count: number }[];
  summary: string[];
  tips: string[];
}

/** Readability, key topics, key sentences and writing tips — needs ≥20 words. */
export function textInsights(text: string): TextInsights | null {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 20) return null;
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
  const nS = Math.max(1, sentences.length);
  const nW = words.length;
  const syl = words.reduce((a, w) => a + syllables(w.replace(/[^a-zA-Z]/g, "") || "a"), 0);
  const ease = Math.max(0, Math.min(100, Math.round(206.835 - 1.015 * (nW / nS) - 84.6 * (syl / nW))));
  const grade =
    ease >= 80
      ? "Very easy — everyone can read this"
      : ease >= 60
        ? "Plain English — good for most readers"
        : ease >= 40
          ? "Fairly difficult — educated-reader level"
          : "Difficult — specialist reading";
  const freq = new Map<string, number>();
  for (const raw of words) {
    const w = raw.toLowerCase().replace(/[^a-z\u0900-\u09FF]/g, "");
    if (w.length >= 4 && !STOPWORDS.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  const topKeywords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));
  const kw = new Map(topKeywords.map((k) => [k.word, k.count]));
  const scored = sentences.map((s, i) => {
    const ws = s.toLowerCase().split(/\s+/);
    let sc = 0;
    for (const w0 of ws) sc += kw.get(w0.replace(/[^a-z\u0900-\u09FF]/g, "")) ?? 0;
    return { i, s, score: sc / Math.sqrt(ws.length + 1) };
  });
  const summary = scored
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
  const avgSentenceWords = Math.round(nW / nS);
  const tips: string[] = [];
  if (avgSentenceWords > 25)
    tips.push(`Average sentence is ${avgSentenceWords} words — aim under 20 by splitting long ones.`);
  const longCount = sentences.filter((s) => s.split(/\s+/).length > 35).length;
  if (longCount) tips.push(`${longCount} sentence${longCount > 1 ? "s run" : " runs"} past 35 words.`);
  if (ease < 50) tips.push("Reading level is high — shorter words and sentences will reach more readers.");
  if (!tips.length) tips.push("Nicely balanced — sentence length and word choice are easy to read.");
  return { ease, grade, avgSentenceWords, topKeywords, summary, tips };
}

/* ------------------------------------------------------------------ */
/* Smart title case (headline style)                                   */
/* ------------------------------------------------------------------ */

const MINOR_WORDS = new Set(
  "a an the and but or nor so yet as at by in of off on per to up via vs with from into onto over for".split(" "),
);

/** Headline-style title case: minor words stay lowercase, acronyms untouched. */
export function smartTitleCase(s: string): string {
  const words = s.trim().split(/\s+/);
  return words
    .map((w, i) => {
      if (/^[A-Z0-9.&-]{2,}$/.test(w)) return w; // acronyms / codes
      const lower = w.toLowerCase();
      const core = lower.replace(/[^a-z]/g, "");
      const edge = i === 0 || i === words.length - 1 || /[:.!?—-]$/.test(words[i - 1] ?? "");
      if (!edge && MINOR_WORDS.has(core)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/* ------------------------------------------------------------------ */
/* DPDP plain-English narrative                                        */
/* ------------------------------------------------------------------ */

export const DPDP_SEVERITY_ORDER = [
  "AADHAAR",
  "CREDIT_CARD",
  "BANK_ACCOUNT",
  "PASSPORT",
  "VOTER_ID",
  "PAN",
  "GSTIN",
  "DATE_OF_BIRTH",
  "PHONE",
  "EMAIL",
  "ADDRESS",
  "PERSON",
];

export function dpdpNarrative(opts: {
  parts: string[];
  severest?: string;
  minors: number;
  quasiKept: string[];
  handled: number;
  total: number;
}): string {
  const { parts, severest, minors, quasiKept, handled, total } = opts;
  if (!total)
    return "No personal data was detected. The file looks safe to share, but give it a quick manual glance for context-specific details.";
  const list =
    parts.length > 2 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts.join(" and ");
  let out = `In plain terms: this file contains ${list}.`;
  if (severest)
    out += ` The most sensitive item is the ${severest} — sharing it unprotected would breach the DPDP Act's security-safeguards duty (s.8(5)).`;
  if (minors > 0)
    out += ` ${minors} record${minors > 1 ? "s" : ""} appear to belong to minors, which triggers the stricter children's-data rules of s.9.`;
  if (quasiKept.length >= 2)
    out += ` You are also keeping ${quasiKept.join(" + ")} — combined, these can re-identify a person even without a name.`;
  out +=
    handled === total
      ? ` Your current settings deal with all ${total} findings before download — good to go.`
      : ` Your current settings handle ${handled} of ${total} findings; the rest stay in the file unchanged.`;
  return out;
}

/* ------------------------------------------------------------------ */
/* Typing coach                                                        */
/* ------------------------------------------------------------------ */

export function typingTips(wpm: number, accuracy: number): string[] {
  const tips: string[] = [];
  if (accuracy < 90)
    tips.push(
      `Accuracy ${accuracy}% — slow down. Every wrong word costs more time than typing it slowly once; aim for 97%+ first, speed follows.`,
    );
  else if (accuracy < 97)
    tips.push(`Accuracy ${accuracy}% — solid, but the last few percent matter. Watch the words you miss; they repeat.`);
  if (wpm < 25)
    tips.push(
      "Under 25 WPM: learn home-row touch typing (fingers on ASDF–JKL;) and stop looking at the keyboard — this alone doubles most people's speed in weeks.",
    );
  else if (wpm < 40)
    tips.push(
      "25–40 WPM is around the global average. Practise the 100 most common English words and keep sessions short and daily — 10 minutes beats one long weekly grind.",
    );
  else if (wpm < 60)
    tips.push(
      "40–60 WPM is office-proficient. To break 60, focus on typing common letter pairs (th, er, in, on) as single motions instead of letter by letter.",
    );
  else
    tips.push(
      `${wpm} WPM puts you in roughly the top 10% of typists. Maintain it with varied texts — numbers and punctuation are usually the last weak spot.`,
    );
  if (accuracy >= 97 && wpm < 50)
    tips.push("Your accuracy is excellent — you have room to push speed without losing control.");
  return tips;
}

/* ------------------------------------------------------------------ */
/* Meeting minutes (MoM) generation                                    */
/* ------------------------------------------------------------------ */

export interface MoM {
  keyPoints: string[];
  decisions: string[];
  actions: { text: string; owner?: string }[];
  nextSteps: string[];
}

const DECISION_RE =
  /\b(decided|agreed|approved|finali[sz]ed|confirmed|rejected|signed off|concluded|resolved that|go ahead with)\b/i;
const NEXT_RE = /\b(next (meeting|call|review|week'?s meeting)|follow[- ]?up meeting|reconvene|meet again)\b/i;
const ACTION_RE =
  /\b(will|shall|going to|needs? to|has to|have to|should|must|assigned to|to take care of|to prepare|to share|to send|to fix|to follow up|by (mon|tues|wednes|thurs|fri|satur|sun)day|by (january|february|march|april|may|june|july|august|september|october|november|december)|by tomorrow|by next week|by end of|by eod|by eow|by \d)/i;

/** Extract structured Minutes of Meeting from a raw transcript — on-device. */
export function generateMoM(transcript: string, attendees: string[]): MoM {
  const names = attendees.map((a) => a.trim()).filter(Boolean);
  const firstNames = names.map((n) => n.split(/\s+/)[0].toLowerCase());
  const sentences = transcript
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim().replace(/^[-•*\d.)\s]+/, ""))
    .filter((s) => s.split(/\s+/).length >= 4);

  const decisions: string[] = [];
  const actions: { text: string; owner?: string }[] = [];
  const nextSteps: string[] = [];
  const rest: string[] = [];

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/[.;\s]+$/, "") + ".";

  for (const s of sentences) {
    if (NEXT_RE.test(s) && nextSteps.length < 5) {
      nextSteps.push(cap(s));
    } else if (DECISION_RE.test(s) && decisions.length < 10) {
      decisions.push(cap(s));
    } else if (ACTION_RE.test(s) && s.split(/\s+/).length <= 40 && actions.length < 15) {
      const low = s.toLowerCase();
      const idx = firstNames.findIndex((n) => new RegExp(`\\b${n}\\b`).test(low));
      actions.push({ text: cap(s), owner: idx >= 0 ? names[idx] : undefined });
    } else {
      rest.push(s);
    }
  }

  // key points: keyword-scored remaining sentences, original order
  const freq = new Map<string, number>();
  for (const s of rest)
    for (const raw of s.toLowerCase().split(/\s+/)) {
      const w = raw.replace(/[^a-z\u0900-\u09FF]/g, "");
      if (w.length >= 4 && !STOPWORDS.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
    }
  const scored = rest.map((s, i) => {
    let sc = 0;
    for (const raw of s.toLowerCase().split(/\s+/)) sc += freq.get(raw.replace(/[^a-z\u0900-\u09FF]/g, "")) ?? 0;
    return { i, s, score: sc / Math.sqrt(s.split(/\s+/).length + 1) };
  });
  const keyPoints = scored
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .sort((a, b) => a.i - b.i)
    .map((x) => cap(x.s));

  return { keyPoints, decisions, actions, nextSteps };
}

/** MoM as shareable plain text / markdown. */
export function momToText(
  mom: MoM,
  meta: { title: string; date: string; attendees: string },
): string {
  const L: string[] = [
    `MINUTES OF MEETING`,
    `Title: ${meta.title || "—"}`,
    `Date: ${meta.date || "—"}`,
    `Attendees: ${meta.attendees || "—"}`,
    ``,
  ];
  const sec = (h: string, items: string[]) => {
    if (!items.length) return;
    L.push(h, ...items.map((x) => `  • ${x}`), ``);
  };
  sec("KEY DISCUSSION POINTS", mom.keyPoints);
  sec("DECISIONS", mom.decisions);
  sec(
    "ACTION ITEMS",
    mom.actions.map((a) => a.text + (a.owner ? `  — Owner: ${a.owner}` : "")),
  );
  sec("NEXT STEPS", mom.nextSteps);
  L.push(`Generated locally with FatafatTools — no audio or text left this device.`);
  return L.join("\n");
}
