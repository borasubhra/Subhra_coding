/**
 * DPDP detection engine — a fully client-side port of the Python/Presidio
 * prototype: Indian-ID recognizers with real checksums, column
 * classification for tabular data, children's-data and re-identification
 * warnings, and section-mapped audit metadata for India's Digital
 * Personal Data Protection Act, 2023.
 */

export type PiiType =
  | "AADHAAR"
  | "PAN"
  | "GSTIN"
  | "IFSC"
  | "CREDIT_CARD"
  | "VOTER_ID"
  | "PASSPORT"
  | "PHONE_NUMBER"
  | "BANK_ACCOUNT"
  | "PIN_CODE"
  | "EMAIL_ADDRESS"
  | "IP_ADDRESS"
  | "DATE_OF_BIRTH"
  | "PERSON"
  | "ADDRESS"
  | "INDIC_TEXT";

export type Action = "redact" | "mask" | "hash" | "keep";

export interface Finding {
  type: PiiType;
  value: string;
  start: number;
  end: number;
  confidence: number; // 0..1
}

export const TYPE_LABELS: Record<PiiType, string> = {
  AADHAAR: "Aadhaar number",
  PAN: "PAN",
  GSTIN: "GSTIN",
  IFSC: "IFSC code",
  CREDIT_CARD: "Card number",
  VOTER_ID: "Voter ID (EPIC)",
  PASSPORT: "Passport number",
  PHONE_NUMBER: "Phone number",
  BANK_ACCOUNT: "Bank account",
  PIN_CODE: "PIN code",
  EMAIL_ADDRESS: "Email address",
  IP_ADDRESS: "IP address",
  DATE_OF_BIRTH: "Date of birth",
  PERSON: "Name",
  ADDRESS: "Address",
  INDIC_TEXT: "Indic-script text",
};

/** DPDP / allied-law reference per category, carried into the audit report. */
export const DPDP_REFERENCES: Record<PiiType, string> = {
  AADHAAR: "DPDP Act s.2(t); Aadhaar Act, 2016 s.29",
  PAN: "DPDP Act s.2(t) personal data; s.8(5) safeguards",
  GSTIN: "DPDP Act s.2(t) (identifies a person for proprietorships)",
  IFSC: "Low risk alone; combination risk under s.2(t)",
  CREDIT_CARD: "DPDP Act s.8(5); RBI card-data directions",
  VOTER_ID: "DPDP Act s.2(t) personal data",
  PASSPORT: "DPDP Act s.2(t) personal data",
  PHONE_NUMBER: "DPDP Act s.2(t) personal data",
  BANK_ACCOUNT: "DPDP Act s.8(5) reasonable security safeguards",
  PIN_CODE: "Quasi-identifier; re-identification risk s.2(t)",
  EMAIL_ADDRESS: "DPDP Act s.2(t) personal data",
  IP_ADDRESS: "DPDP Act s.2(t) (online identifier)",
  DATE_OF_BIRTH: "DPDP Act s.9 (children's data if minor)",
  PERSON: "DPDP Act s.2(t) personal data",
  ADDRESS: "DPDP Act s.2(t); quasi-identifier",
  INDIC_TEXT: "May contain personal data in Indic script (not parsed)",
};

export const DEFAULT_ACTIONS: Record<PiiType, Action> = {
  AADHAAR: "redact",
  PAN: "mask",
  GSTIN: "mask",
  IFSC: "keep",
  CREDIT_CARD: "redact",
  VOTER_ID: "mask",
  PASSPORT: "mask",
  PHONE_NUMBER: "mask",
  BANK_ACCOUNT: "mask",
  PIN_CODE: "keep",
  EMAIL_ADDRESS: "mask",
  IP_ADDRESS: "mask",
  DATE_OF_BIRTH: "mask",
  PERSON: "hash",
  ADDRESS: "redact",
  INDIC_TEXT: "keep",
};

export const QUASI_IDENTIFIERS: PiiType[] = [
  "PIN_CODE",
  "DATE_OF_BIRTH",
  "PHONE_NUMBER",
  "VOTER_ID",
  "ADDRESS",
];

// ---------------- checksums ----------------

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function verhoeffValid(num: string): boolean {
  let c = 0;
  const digits = num.split("").reverse().map(Number);
  for (let i = 0; i < digits.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digits[i]]];
  }
  return c === 0;
}

export function luhnValid(num: string): boolean {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = num.charCodeAt(i) - 48;
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function gstinValid(g: string): boolean {
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = GSTIN_CHARS.indexOf(g[i]);
    const f = i % 2 === 0 ? 1 : 2;
    const p = v * f;
    sum += Math.floor(p / 36) + (p % 36);
  }
  const check = GSTIN_CHARS[(36 - (sum % 36)) % 36];
  return check === g[14];
}

// ---------------- free-text detection ----------------

interface Rule {
  type: PiiType;
  re: RegExp;
  confidence: number;
  validate?: (raw: string) => boolean;
  context?: RegExp; // required nearby context
}

const RULES: Rule[] = [
  {
    type: "AADHAAR",
    re: /\b[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}\b/g,
    confidence: 0.95,
    validate: (v) => verhoeffValid(v.replace(/[ -]/g, "")),
  },
  {
    type: "CREDIT_CARD",
    re: /\b(?:\d[ -]?){13,19}\b/g,
    confidence: 0.9,
    validate: (v) => {
      const d = v.replace(/[ -]/g, "");
      return d.length >= 13 && d.length <= 19 && luhnValid(d);
    },
  },
  { type: "GSTIN", re: /\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g, confidence: 0.98, validate: gstinValid },
  { type: "PAN", re: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, confidence: 0.9 },
  { type: "IFSC", re: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, confidence: 0.9 },
  { type: "VOTER_ID", re: /\b[A-Z]{3}[0-9]{7}\b/g, confidence: 0.7 },
  { type: "PASSPORT", re: /\b[A-PR-WY][0-9]{7}\b/g, confidence: 0.5, context: /passport/i },
  { type: "EMAIL_ADDRESS", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, confidence: 0.98 },
  { type: "PHONE_NUMBER", re: /(?:\+91[ -]?|0)?[6-9]\d{4}[ -]?\d{5}\b/g, confidence: 0.8 },
  {
    type: "IP_ADDRESS",
    re: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    confidence: 0.85,
    validate: (v) => v.split(".").every((o) => Number(o) <= 255),
  },
  {
    type: "BANK_ACCOUNT",
    re: /\b\d{9,18}\b/g,
    confidence: 0.6,
    context: /\b(account|a\/c|acct|acc\.? ?no)\b/i,
  },
  { type: "PIN_CODE", re: /\b[1-9][0-9]{5}\b/g, confidence: 0.5, context: /\b(pin ?code|pin[: ]|address|dist|po |p\.o\.)\b/i },
  {
    type: "DATE_OF_BIRTH",
    re: /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.](19|20)\d{2}|(19|20)\d{2}-\d{1,2}-\d{1,2})\b/g,
    confidence: 0.6,
    context: /\b(dob|birth|born|janm)\b/i,
  },
  { type: "INDIC_TEXT", re: /[\u0900-\u097F\u0980-\u09FF]{3,}(?:\s+[\u0900-\u097F\u0980-\u09FF]+)*/g, confidence: 0.99 },
];

const PRIORITY: PiiType[] = [
  "AADHAAR", "CREDIT_CARD", "GSTIN", "VOTER_ID", "IFSC", "PAN", "PASSPORT",
  "PHONE_NUMBER", "BANK_ACCOUNT", "EMAIL_ADDRESS", "IP_ADDRESS", "DATE_OF_BIRTH",
  "PIN_CODE", "ADDRESS", "PERSON", "INDIC_TEXT",
];

export function detectInText(text: string): Finding[] {
  const found: Finding[] = [];
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.re.exec(text))) {
      const value = m[0];
      if (rule.validate && !rule.validate(value)) continue;
      if (rule.context) {
        const around = text.slice(Math.max(0, m.index - 48), m.index + value.length + 24);
        if (!rule.context.test(around)) continue;
      }
      found.push({ type: rule.type, value, start: m.index, end: m.index + value.length, confidence: rule.confidence });
    }
  }
  // overlap resolution: higher-priority types win
  found.sort((a, b) => a.start - b.start || PRIORITY.indexOf(a.type) - PRIORITY.indexOf(b.type));
  const out: Finding[] = [];
  for (const f of found) {
    const clash = out.find((o) => f.start < o.end && o.start < f.end);
    if (!clash) out.push(f);
    else if (PRIORITY.indexOf(f.type) < PRIORITY.indexOf(clash.type)) {
      out[out.indexOf(clash)] = f;
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

// ---------------- tabular classification ----------------

export interface ColumnFinding {
  sheet: string;
  column: string;
  index: number;
  type: PiiType;
  confidence: number;
  samples: string[];
  minors?: number;
}

const HEADER_RULES: { re: RegExp; type: PiiType }[] = [
  { re: /aadha?ar|uidai|uid\b/i, type: "AADHAAR" },
  { re: /\bpan\b/i, type: "PAN" },
  { re: /gst/i, type: "GSTIN" },
  { re: /ifsc/i, type: "IFSC" },
  { re: /voter|epic/i, type: "VOTER_ID" },
  { re: /passport/i, type: "PASSPORT" },
  { re: /\b(dob|date.?of.?birth|birth.?date|birthday)\b/i, type: "DATE_OF_BIRTH" },
  { re: /phone|mobile|contact.?no|whatsapp/i, type: "PHONE_NUMBER" },
  { re: /e-?mail/i, type: "EMAIL_ADDRESS" },
  { re: /account.?(no|number)|a\/c/i, type: "BANK_ACCOUNT" },
  { re: /pin.?code|pincode|postal/i, type: "PIN_CODE" },
  { re: /address|street|locality/i, type: "ADDRESS" },
  { re: /\bname\b|customer|employee|student|father|mother|spouse/i, type: "PERSON" },
  { re: /card.?(no|number)/i, type: "CREDIT_CARD" },
];

const DOB_PARSERS: ((s: string) => Date | null)[] = [
  (s) => {
    const m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/.exec(s.trim());
    if (!m) return null;
    let day = Number(m[1]);
    let month = Number(m[2]);
    let year = Number(m[3]);
    if (year < 100) year += year >= 30 ? 1900 : 2000;
    if (month > 12 && day <= 12) [day, month] = [month, day]; // mm/dd input
    if (month > 12 || day > 31) return null;
    return new Date(year, month - 1, day);
  },
  (s) => {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s.trim());
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  },
];

export function parseDob(s: string): Date | null {
  for (const p of DOB_PARSERS) {
    const d = p(s);
    if (d && !isNaN(d.getTime())) return d;
  }
  return null;
}

export function countMinors(values: string[]): number {
  const now = new Date();
  let minors = 0;
  for (const v of values) {
    const d = parseDob(String(v ?? ""));
    if (!d) continue;
    const age = (now.getTime() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
    if (age >= 0 && age < 18) minors++;
  }
  return minors;
}

export function classifyColumns(
  sheet: string,
  headers: string[],
  rows: string[][]
): ColumnFinding[] {
  const out: ColumnFinding[] = [];
  headers.forEach((h, i) => {
    const values = rows.map((r) => String(r[i] ?? "")).filter((v) => v.trim());
    let type: PiiType | null = null;
    let confidence = 0;
    for (const hr of HEADER_RULES) {
      if (hr.re.test(h)) {
        type = hr.type;
        confidence = 0.85;
        break;
      }
    }
    if (!type && values.length) {
      // sample-based: do most non-empty values match one detector?
      const sample = values.slice(0, 25);
      const counts = new Map<PiiType, number>();
      for (const v of sample) {
        for (const f of detectInText(v)) {
          if (f.value.length >= v.trim().length * 0.6) {
            counts.set(f.type, (counts.get(f.type) ?? 0) + 1);
          }
        }
      }
      for (const [t, c] of counts) {
        if (c / sample.length >= 0.6) {
          type = t;
          confidence = 0.7;
          break;
        }
      }
    }
    if (type) {
      const cf: ColumnFinding = {
        sheet,
        column: h || `Column ${i + 1}`,
        index: i,
        type,
        confidence,
        samples: values.slice(0, 3),
      };
      if (type === "DATE_OF_BIRTH") cf.minors = countMinors(values);
      out.push(cf);
    }
  });
  return out;
}

// ---------------- remediation ----------------

export function maskValue(v: string): string {
  const chars = v.split("");
  let kept = 0;
  for (let i = chars.length - 1; i >= 0; i--) {
    if (/[A-Za-z0-9]/.test(chars[i])) {
      if (kept < 4) kept++;
      else chars[i] = "•";
    }
  }
  return chars.join("");
}

export class Pseudonymizer {
  private key: Promise<CryptoKey>;
  readonly mapping: Record<string, string> = {};

  constructor() {
    const raw = crypto.getRandomValues(new Uint8Array(32));
    this.key = crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  }

  async token(type: PiiType, value: string): Promise<string> {
    const sig = await crypto.subtle.sign("HMAC", await this.key, new TextEncoder().encode(value));
    const hex = [...new Uint8Array(sig).slice(0, 5)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const tok = `${type}_${hex}`;
    this.mapping[tok] = value;
    return tok;
  }
}

export async function applyActionToValue(
  value: string,
  type: PiiType,
  action: Action,
  pseudo: Pseudonymizer
): Promise<string> {
  switch (action) {
    case "keep":
      return value;
    case "redact":
      return `[${TYPE_LABELS[type].toUpperCase().replace(/[^A-Z]+/g, "_")}_REDACTED]`;
    case "mask":
      return maskValue(value);
    case "hash":
      return await pseudo.token(type, value);
  }
}

/** Replace span findings in free text according to per-finding actions. */
export async function sanitizeText(
  text: string,
  findings: Finding[],
  actions: Action[],
  pseudo: Pseudonymizer
): Promise<string> {
  let out = "";
  let pos = 0;
  for (let i = 0; i < findings.length; i++) {
    const f = findings[i];
    out += text.slice(pos, f.start);
    out += await applyActionToValue(f.value, f.type, actions[i], pseudo);
    pos = f.end;
  }
  return out + text.slice(pos);
}

// ---------------- audit report ----------------

export function buildAuditReport(opts: {
  fileName: string;
  fileKind: string;
  findingSummary: { type: PiiType; count: number; action: Action }[];
  minorsDetected: number;
  quasiKept: PiiType[];
  hashedCount: number;
}) {
  const provisions = new Set<string>([
    "s.4 & s.6 — processing limited to necessary personal data (data minimisation)",
    "s.8(5) & Draft Rule 6 — reasonable security safeguards applied before sharing",
  ]);
  if (opts.minorsDetected > 0) provisions.add("s.9 — processing of children's personal data detected");
  provisions.add("s.8(7) & Draft Rule 8 — erase personal data once purpose is served (this tool keeps nothing)");

  const warnings: string[] = [];
  if (opts.minorsDetected > 0) {
    warnings.push(
      `Children's data: ${opts.minorsDetected} record(s) appear to belong to minors (under 18). Section 9 requires verifiable parental consent and prohibits tracking/targeted advertising.`
    );
  }
  if (opts.quasiKept.length >= 2) {
    warnings.push(
      `Re-identification risk: ${opts.quasiKept.map((t) => TYPE_LABELS[t]).join(" + ")} were kept unchanged. In combination these can re-identify a person (s.2(t)).`
    );
  }

  return {
    tool: "FatafatTools DPDP Data Sanitizer",
    generated_at: new Date().toISOString(),
    processing_location: "entirely on the user's device; no server involved",
    file: { name: opts.fileName, kind: opts.fileKind },
    findings: opts.findingSummary.map((s) => ({
      type: s.type,
      label: TYPE_LABELS[s.type],
      count: s.count,
      action: s.action,
      dpdp_reference: DPDP_REFERENCES[s.type],
    })),
    dpdp_provisions_applied: [...provisions],
    warnings,
    pseudonymized_values: opts.hashedCount,
    disclaimer:
      "Automated detection is not exhaustive and this report is not legal advice. Review the output before sharing.",
  };
}
