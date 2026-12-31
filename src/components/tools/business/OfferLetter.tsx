"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Label, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

/** Amount in words, Indian numbering (lakh / crore). */
function inrWords(n: number): string {
  if (!isFinite(n) || n <= 0) return "";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number): string => (x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? " " + ones[x % 10] : ""));
  const three = (x: number): string =>
    (x >= 100 ? ones[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " : "") : "") + (x % 100 ? two(x % 100) : "");
  let out = "";
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1000);
  const rest = Math.floor(n % 1000);
  if (crore) out += (crore > 99 ? three(Math.floor(crore / 100)) + " Hundred " + (crore % 100 ? two(crore % 100) + " " : "") : two(crore) + " ") + "Crore ";
  if (lakh) out += two(lakh) + " Lakh ";
  if (thousand) out += two(thousand) + " Thousand ";
  if (rest) out += three(rest) + " ";
  return ("Rupees " + out.trim() + " Only").replace(/\s+/g, " ");
}

const fmtDate = (iso: string) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

export default function OfferLetter() {
  const [company, setCompany] = useState("");
  const [companyAddr, setCompanyAddr] = useState("");
  const [candidate, setCandidate] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [ctc, setCtc] = useState("");
  const [joining, setJoining] = useState("");
  const [location, setLocation] = useState("");
  const [probation, setProbation] = useState("6");
  const [validTill, setValidTill] = useState("");
  const [hrName, setHrName] = useState("");
  const [hrTitle, setHrTitle] = useState("HR Manager");
  const [letterDate, setLetterDate] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLetterDate((d) => d || new Date().toISOString().slice(0, 10));
  }, []);

  const ctcNum = Number(ctc.replace(/[^0-9]/g, "")) || 0;

  const paragraphs = useMemo(() => {
    const co = company.trim() || "[Company Name]";
    const cand = candidate.trim() || "[Candidate Name]";
    const pos = position.trim() || "[Position]";
    const dept = department.trim();
    const loc = location.trim() || "[Location]";
    const prob = Number(probation) || 0;
    const ctcLine = ctcNum
      ? `Your annual Cost to Company (CTC) will be \u20B9${ctcNum.toLocaleString("en-IN")}/- (${inrWords(ctcNum)}), payable as per the company's standard payroll schedule. A detailed salary structure is annexed to this letter.`
      : `Your compensation details will be set out in the annexure to this letter.`;
    return [
      `Dear ${cand},`,
      `We are delighted to offer you the position of ${pos}${dept ? ` in our ${dept} department` : ""} at ${co}. Your skills and experience impressed us throughout the selection process, and we look forward to having you on the team.`,
      `Your date of joining will be ${fmtDate(joining) || "[Joining Date]"}, and your place of work will be ${loc}. Your employment will be governed by the company's policies as amended from time to time.`,
      ctcLine,
      ...(prob > 0
        ? [
            `You will be on probation for a period of ${prob} month${prob === 1 ? "" : "s"} from your date of joining. On successful completion, your employment will be confirmed in writing.`,
          ]
        : []),
      `This offer is contingent upon the verification of your documents and testimonials. Please bring your educational certificates, government-issued photo ID and relieving letter from your previous employer (if applicable) on your first day.`,
      `To accept this offer, kindly sign and return a copy of this letter${validTill ? ` on or before ${fmtDate(validTill)}` : ""}. We are excited about the contribution you will make and warmly welcome you to ${co}.`,
    ];
  }, [company, candidate, position, department, location, probation, ctcNum, joining, validTill]);

  const fullText = useMemo(() => {
    const lines = [
      company.trim() || "[Company Name]",
      ...(companyAddr.trim() ? [companyAddr.trim()] : []),
      "",
      `Date: ${fmtDate(letterDate)}`,
      "",
      "OFFER OF EMPLOYMENT",
      "",
      ...paragraphs,
      "",
      "Yours sincerely,",
      "",
      "",
      hrName.trim() || "[HR Name]",
      hrTitle.trim() || "HR Manager",
      company.trim() || "[Company Name]",
      "",
      "-".repeat(40),
      "ACCEPTANCE",
      `I, ${candidate.trim() || "[Candidate Name]"}, accept the above offer and its terms.`,
      "",
      "Signature: ______________________    Date: ______________",
    ];
    return lines.join("\n");
  }, [company, companyAddr, letterDate, paragraphs, hrName, hrTitle, candidate]);

  const copyText = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadPdf = async () => {
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const reg = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const dark = rgb(0.12, 0.14, 0.2);
    const gray = rgb(0.42, 0.45, 0.5);
    const accent = rgb(0.25, 0.3, 0.65);
    const W = 595.28, H = 841.89, M = 56;
    let page = pdf.addPage([W, H]);
    let y = H - M;
    const clean = (s: string) => s.replace(/\u20B9/g, "Rs. ").replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
    const ensure = (need: number) => {
      if (y - need < M) {
        page = pdf.addPage([W, H]);
        y = H - M;
      }
    };
    const wrap = (text: string, font: typeof reg, size: number, width: number) => {
      const out: string[] = [];
      let line = "";
      for (const w of clean(text).split(/\s+/)) {
        const probe = line ? line + " " + w : w;
        if (font.widthOfTextAtSize(probe, size) > width && line) {
          out.push(line);
          line = w;
        } else line = probe;
      }
      if (line) out.push(line);
      return out;
    };
    const para = (text: string, font = reg, size = 10.5, gap = 8) => {
      for (const ln of wrap(text, font, size, W - M * 2)) {
        ensure(15);
        page.drawText(ln, { x: M, y: y - 11, size, font, color: dark });
        y -= 15;
      }
      y -= gap;
    };

    page.drawText(clean(company.trim() || "[Company Name]"), { x: M, y: y - 16, size: 16, font: bold, color: accent });
    y -= 20;
    if (companyAddr.trim()) {
      for (const ln of wrap(companyAddr.trim(), reg, 9, W - M * 2)) {
        page.drawText(ln, { x: M, y: y - 10, size: 9, font: reg, color: gray });
        y -= 12;
      }
    }
    y -= 6;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: accent });
    y -= 18;
    page.drawText(`Date: ${fmtDate(letterDate)}`, { x: M, y: y - 10, size: 10, font: reg, color: dark });
    y -= 26;
    page.drawText("OFFER OF EMPLOYMENT", { x: M, y: y - 12, size: 12.5, font: bold, color: dark });
    y -= 26;
    for (const p of paragraphs) para(p);
    y -= 6;
    ensure(90);
    para("Yours sincerely,", reg, 10.5, 26);
    para(`${hrName.trim() || "[HR Name]"}\u2002|\u2002${hrTitle.trim() || "HR Manager"}, ${company.trim() || "[Company Name]"}`, bold, 10.5, 16);
    ensure(70);
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.6, color: gray, opacity: 0.6 });
    y -= 16;
    page.drawText("ACCEPTANCE", { x: M, y: y - 10, size: 10.5, font: bold, color: dark });
    y -= 18;
    para(`I, ${candidate.trim() || "[Candidate Name]"}, accept the above offer and its terms.`);
    para("Signature: ______________________          Date: ______________");
    downloadBlob(await pdf.save(), "offer-letter.pdf", "application/pdf");
  };

  const downloadDocx = async () => {
    const { AlignmentType, Document, Packer, Paragraph, TextRun } = await import("docx");
    const P = (text: string, opts: { bold?: boolean; size?: number; after?: number } = {}) =>
      new Paragraph({
        spacing: { after: opts.after ?? 160 },
        children: [new TextRun({ text, bold: opts.bold, size: opts.size ?? 22 })],
      });
    const children = [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { after: 60 },
        children: [new TextRun({ text: company.trim() || "[Company Name]", bold: true, size: 32, color: "4046A6" })],
      }),
      ...(companyAddr.trim() ? [P(companyAddr.trim(), { size: 18, after: 200 })] : []),
      P(`Date: ${fmtDate(letterDate)}`, { after: 240 }),
      P("OFFER OF EMPLOYMENT", { bold: true, size: 26, after: 240 }),
      ...paragraphs.map((p) => P(p)),
      P("Yours sincerely,", { after: 400 }),
      P(`${hrName.trim() || "[HR Name]"} | ${hrTitle.trim() || "HR Manager"}, ${company.trim() || "[Company Name]"}`, { bold: true, after: 320 }),
      P("ACCEPTANCE", { bold: true, after: 120 }),
      P(`I, ${candidate.trim() || "[Candidate Name]"}, accept the above offer and its terms.`),
      P("Signature: ______________________          Date: ______________"),
    ];
    const blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
    downloadBlob(blob, "offer-letter.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  };

  const F = (label: string, value: string, set: (v: string) => void, props: Record<string, string> = {}) => (
    <div className="space-y-1">
      <Label>{label}</Label>
      <TextInput value={value} onChange={(e) => set(e.target.value)} className="w-full" {...props} />
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {F("Company name", company, setCompany, { placeholder: "AKB Digital Investments Pvt. Ltd." })}
        {F("Company address", companyAddr, setCompanyAddr, { placeholder: "2nd Floor, Tower A, Guwahati, Assam" })}
        {F("Candidate name", candidate, setCandidate, { placeholder: "Priya Sharma" })}
        {F("Position / designation", position, setPosition, { placeholder: "Senior Accountant" })}
        {F("Department (optional)", department, setDepartment, { placeholder: "Finance" })}
        {F("Annual CTC (₹)", ctc, setCtc, { placeholder: "650000", inputMode: "numeric" })}
        {F("Date of joining", joining, setJoining, { type: "date" })}
        {F("Work location", location, setLocation, { placeholder: "Guwahati (on-site)" })}
        {F("Probation (months, 0 for none)", probation, setProbation, { inputMode: "numeric" })}
        {F("Offer valid till (optional)", validTill, setValidTill, { type: "date" })}
        {F("Signatory name", hrName, setHrName, { placeholder: "R. Das" })}
        {F("Signatory title", hrTitle, setHrTitle)}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="text-lg font-bold text-indigo-700 dark:text-indigo-400">{company.trim() || "[Company Name]"}</div>
        {companyAddr.trim() && <div className="text-xs text-slate-500">{companyAddr}</div>}
        <div className="mt-3 text-xs text-slate-500">Date: {fmtDate(letterDate)}</div>
        <div className="mt-3 font-bold">OFFER OF EMPLOYMENT</div>
        {paragraphs.map((p, i) => (
          <p key={i} className="mt-3 text-slate-700 dark:text-slate-200">{p}</p>
        ))}
        <p className="mt-4">Yours sincerely,</p>
        <p className="mt-4 font-semibold">{hrName.trim() || "[HR Name]"} · {hrTitle.trim() || "HR Manager"}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={downloadPdf}>Download PDF</Button>
        <Button variant="secondary" onClick={downloadDocx}>Download Word (.docx)</Button>
        <Button variant="secondary" onClick={copyText}>{copied ? "✓ Copied" : "Copy as text"}</Button>
      </div>
      <p className="text-xs text-slate-400">
        The letter is composed and exported entirely on your device — candidate and salary details
        are never uploaded. The CTC is written out in words ({ctcNum ? inrWords(ctcNum) : "e.g. Rupees Six Lakh Fifty Thousand Only"})
        the way banks and HR teams expect. This is a standard template, not legal advice — have
        unusual terms reviewed before sending.
      </p>
    </div>
  );
}
