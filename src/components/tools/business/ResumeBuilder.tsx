"use client";

import { useEffect, useState } from "react";
import { Button, ErrorBox, Label, Textarea, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { aiRefine, generateSummary, improveBullet } from "@/lib/smart";

interface Exp {
  role: string;
  company: string;
  period: string;
  bullets: string; // one per line
}
interface Edu {
  degree: string;
  school: string;
  period: string;
}
interface Resume {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  link: string;
  summary: string;
  experience: Exp[];
  education: Edu[];
  skills: string;
}

const EMPTY: Resume = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  link: "",
  summary: "",
  experience: [{ role: "", company: "", period: "", bullets: "" }],
  education: [{ degree: "", school: "", period: "" }],
  skills: "",
};

const STORAGE_KEY = "resume-builder-v1";

export default function ResumeBuilder() {
  const [r, setR] = useState<Resume>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [smartBusy, setSmartBusy] = useState(false);
  const [smartNote, setSmartNote] = useState("");
  const [bulletTips, setBulletTips] = useState<Record<number, string[]>>({});

  const writeSummary = async () => {
    setSmartNote("");
    const res = generateSummary({
      title: r.title,
      skills: r.skills,
      periods: r.experience.map((e) => e.period),
      bullets: r.experience.flatMap((e) => e.bullets.split("\n")),
    });
    if (res.error) {
      setSmartNote(res.error);
      return;
    }
    set({ summary: res.text! });
    setSmartBusy(true);
    try {
      const refined = await aiRefine(
        res.text!,
        "Polish this professional resume summary. Keep it to 2-3 sentences, first person implied, confident but factual.",
      );
      if (refined) set({ summary: refined });
      setSmartNote(
        refined
          ? "Drafted and refined by your browser's on-device AI — edit to taste."
          : "Drafted on your device from your title, skills and experience — edit to taste.",
      );
    } finally {
      setSmartBusy(false);
    }
  };

  const polishBullets = async (i: number) => {
    const exp = r.experience[i];
    if (!exp?.bullets.trim()) return;
    const results = exp.bullets
      .split("\n")
      .map((line) => (line.trim() ? improveBullet(line) : null));
    const texts = results.map((x, j) => (x ? x.text : exp.bullets.split("\n")[j] ?? ""));
    setExp(i, { bullets: texts.join("\n") });
    setBulletTips((p) => ({ ...p, [i]: [...new Set(results.flatMap((x) => x?.tips ?? []))] }));
    const refined = await aiRefine(
      texts.filter(Boolean).join("\n"),
      "Rewrite these resume bullet points to be concise and achievement-focused. Start each with a strong past-tense verb. Keep one bullet per line, same number of lines, no bullet characters.",
    );
    if (refined && refined.split("\n").filter((x) => x.trim()).length === texts.filter(Boolean).length) {
      setExp(i, { bullets: refined });
    }
  };

  // restore + persist locally (device-only)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setR({ ...EMPTY, ...JSON.parse(saved) });
    } catch {
      /* corrupt state — start fresh */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  }, [r, loaded]);

  const set = (patch: Partial<Resume>) => setR((prev) => ({ ...prev, ...patch }));
  const setExp = (i: number, patch: Partial<Exp>) =>
    setR((prev) => ({
      ...prev,
      experience: prev.experience.map((e, j) => (j === i ? { ...e, ...patch } : e)),
    }));
  const setEdu = (i: number, patch: Partial<Edu>) =>
    setR((prev) => ({
      ...prev,
      education: prev.education.map((e, j) => (j === i ? { ...e, ...patch } : e)),
    }));

  const generate = async () => {
    if (!r.name.trim()) {
      setError("Add your name first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      const fonts = {
        reg: await pdf.embedFont(StandardFonts.Helvetica),
        bold: await pdf.embedFont(StandardFonts.HelveticaBold),
        italic: await pdf.embedFont(StandardFonts.HelveticaOblique),
      };
      const dark = rgb(0.12, 0.14, 0.2);
      const gray = rgb(0.42, 0.45, 0.5);
      const accent = rgb(0.25, 0.3, 0.65);
      const pageW = 595.28, pageH = 841.89, margin = 52;
      const contentW = pageW - margin * 2;
      let page = pdf.addPage([pageW, pageH]);
      let y = pageH - margin;
      const clean = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");

      const ensure = (need: number) => {
        if (y - need < margin) {
          page = pdf.addPage([pageW, pageH]);
          y = pageH - margin;
        }
      };
      const wrap = (text: string, font: typeof fonts.reg, size: number, width: number) => {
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
      const para = (
        text: string,
        font: typeof fonts.reg,
        size: number,
        color = dark,
        indent = 0,
        lineGap = 1.35
      ) => {
        for (const line of wrap(text, font, size, contentW - indent)) {
          ensure(size * lineGap);
          page.drawText(line, { x: margin + indent, y: y - size, size, font, color });
          y -= size * lineGap;
        }
      };
      const section = (titleTxt: string) => {
        ensure(30);
        y -= 10;
        page.drawText(titleTxt.toUpperCase(), { x: margin, y: y - 10, size: 10.5, font: fonts.bold, color: accent });
        y -= 14;
        page.drawLine({ start: { x: margin, y }, end: { x: pageW - margin, y }, thickness: 0.7, color: accent, opacity: 0.4 });
        y -= 8;
      };

      // ---- header ----
      page.drawText(clean(r.name), { x: margin, y: y - 22, size: 22, font: fonts.bold, color: dark });
      y -= 26;
      if (r.title.trim()) {
        page.drawText(clean(r.title), { x: margin, y: y - 12, size: 12, font: fonts.reg, color: accent });
        y -= 16;
      }
      const contact = [r.email, r.phone, r.location, r.link].map((s) => s.trim()).filter(Boolean).join("   ·   ");
      if (contact) {
        para(contact, fonts.reg, 9, gray);
      }
      y -= 2;
      page.drawLine({ start: { x: margin, y }, end: { x: pageW - margin, y }, thickness: 1, color: dark });

      // ---- summary ----
      if (r.summary.trim()) {
        section("Summary");
        para(r.summary, fonts.reg, 10, dark);
      }

      // ---- experience ----
      const exps = r.experience.filter((e) => e.role.trim() || e.company.trim());
      if (exps.length) {
        section("Experience");
        for (const e of exps) {
          ensure(28);
          const head = clean(e.role + (e.company ? "  —  " + e.company : ""));
          page.drawText(head, { x: margin, y: y - 11, size: 11, font: fonts.bold, color: dark });
          if (e.period.trim()) {
            const pw = fonts.italic.widthOfTextAtSize(clean(e.period), 9);
            page.drawText(clean(e.period), { x: pageW - margin - pw, y: y - 11, size: 9, font: fonts.italic, color: gray });
          }
          y -= 16;
          for (const b of e.bullets.split("\n").map((s) => s.trim()).filter(Boolean)) {
            ensure(14);
            page.drawText("•", { x: margin + 2, y: y - 10, size: 10, font: fonts.reg, color: accent });
            const save = y;
            y = save;
            for (const line of wrap(b, fonts.reg, 10, contentW - 14)) {
              ensure(13.5);
              page.drawText(line, { x: margin + 14, y: y - 10, size: 10, font: fonts.reg, color: dark });
              y -= 13.5;
            }
          }
          y -= 6;
        }
      }

      // ---- education ----
      const edus = r.education.filter((e) => e.degree.trim() || e.school.trim());
      if (edus.length) {
        section("Education");
        for (const e of edus) {
          ensure(16);
          page.drawText(clean(e.degree + (e.school ? "  —  " + e.school : "")), { x: margin, y: y - 11, size: 11, font: fonts.bold, color: dark });
          if (e.period.trim()) {
            const pw = fonts.italic.widthOfTextAtSize(clean(e.period), 9);
            page.drawText(clean(e.period), { x: pageW - margin - pw, y: y - 11, size: 9, font: fonts.italic, color: gray });
          }
          y -= 18;
        }
      }

      // ---- skills ----
      if (r.skills.trim()) {
        section("Skills");
        para(r.skills.split(/[\n,]/).map((s) => s.trim()).filter(Boolean).join("  ·  "), fonts.reg, 10, dark);
      }

      downloadBlob(await pdf.save(), `${r.name.trim().replace(/\s+/g, "-") || "resume"}-resume.pdf`, "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Full name</Label>
          <TextInput value={r.name} onChange={(e) => set({ name: e.target.value })} placeholder="Priya Sharma" className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Title / role</Label>
          <TextInput value={r.title} onChange={(e) => set({ title: e.target.value })} placeholder="Senior Product Designer" className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Email</Label>
          <TextInput value={r.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@example.com" className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Phone</Label>
          <TextInput value={r.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+91 98765 43210" className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Location</Label>
          <TextInput value={r.location} onChange={(e) => set({ location: e.target.value })} placeholder="Guwahati, India" className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Website / LinkedIn</Label>
          <TextInput value={r.link} onChange={(e) => set({ link: e.target.value })} placeholder="linkedin.com/in/username" className="w-full" />
        </div>
      </div>

      <div className="space-y-1">
        <Label>Professional summary</Label>
        <Textarea rows={3} value={r.summary} onChange={(e) => set({ summary: e.target.value })} className="!font-sans" placeholder="Two or three sentences on who you are and what you deliver." />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button variant="secondary" onClick={writeSummary} disabled={smartBusy}>
            {smartBusy ? "Thinking…" : "✨ Write it for me"}
          </Button>
          {smartNote && <span className="text-xs text-slate-500">{smartNote}</span>}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Experience (most recent first)</Label>
        {r.experience.map((e, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="grid gap-2 sm:grid-cols-3">
              <TextInput value={e.role} onChange={(ev) => setExp(i, { role: ev.target.value })} placeholder="Job title" />
              <TextInput value={e.company} onChange={(ev) => setExp(i, { company: ev.target.value })} placeholder="Company" />
              <TextInput value={e.period} onChange={(ev) => setExp(i, { period: ev.target.value })} placeholder="2021 – present" />
            </div>
            <Textarea rows={3} value={e.bullets} onChange={(ev) => setExp(i, { bullets: ev.target.value })} className="!font-sans" placeholder={"One achievement per line\nLed a team of 4 engineers…\nCut load time by 40%…"} />
            {(bulletTips[i] ?? []).length > 0 && (
              <ul className="space-y-1 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                {(bulletTips[i] ?? []).map((t, k) => (
                  <li key={k}>💡 {t}</li>
                ))}
              </ul>
            )}
            <Button variant="secondary" onClick={() => polishBullets(i)} disabled={!e.bullets.trim()}>
              ✨ Polish bullets
            </Button>
            <Button variant="ghost" onClick={() => setR((p) => ({ ...p, experience: p.experience.filter((_, j) => j !== i) }))} disabled={r.experience.length === 1}>
              Remove
            </Button>
          </div>
        ))}
        <Button variant="secondary" onClick={() => setR((p) => ({ ...p, experience: [...p.experience, { role: "", company: "", period: "", bullets: "" }] }))}>
          + Add experience
        </Button>
      </div>

      <div className="space-y-3">
        <Label>Education</Label>
        {r.education.map((e, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]">
            <TextInput value={e.degree} onChange={(ev) => setEdu(i, { degree: ev.target.value })} placeholder="B.Tech, Computer Science" />
            <TextInput value={e.school} onChange={(ev) => setEdu(i, { school: ev.target.value })} placeholder="University" />
            <TextInput value={e.period} onChange={(ev) => setEdu(i, { period: ev.target.value })} placeholder="2016 – 2020" className="w-32" />
            <Button variant="ghost" onClick={() => setR((p) => ({ ...p, education: p.education.filter((_, j) => j !== i) }))} disabled={r.education.length === 1}>
              ✕
            </Button>
          </div>
        ))}
        <Button variant="secondary" onClick={() => setR((p) => ({ ...p, education: [...p.education, { degree: "", school: "", period: "" }] }))}>
          + Add education
        </Button>
      </div>

      <div className="space-y-1">
        <Label>Skills (comma or line separated)</Label>
        <Textarea rows={2} value={r.skills} onChange={(e) => set({ skills: e.target.value })} className="!font-sans" placeholder="Figma, React, TypeScript, SQL, Hindi, English" />
      </div>

      <ErrorBox>{error}</ErrorBox>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={generate} disabled={busy}>
          {busy ? "Building…" : "Download resume PDF"}
        </Button>
        <Button variant="ghost" onClick={() => { localStorage.removeItem(STORAGE_KEY); setR(EMPTY); }}>
          Clear all
        </Button>
      </div>
      <p className="text-xs text-slate-400">
        Everything you type is saved only in this browser (localStorage), so you can come back and
        update it — nothing is ever sent to a server. The PDF is a clean, single-column, ATS-friendly
        layout.
      </p>
    </div>
  );
}
