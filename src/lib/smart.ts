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
