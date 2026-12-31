"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorBox, Label, Textarea, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { MoM, generateMoM, momToText } from "@/lib/smart";

const LANGS = [
  { code: "en-IN", name: "English (India)" },
  { code: "hi-IN", name: "हिन्दी (Hindi)" },
  { code: "bn-IN", name: "বাংলা (Bengali)" },
  { code: "en-US", name: "English (US)" },
];

type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export default function MeetingNotes() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [attendees, setAttendees] = useState("");
  const [lang, setLang] = useState("en-IN");
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const [mom, setMom] = useState<MoM | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const recRef = useRef<SR | null>(null);
  const keepGoing = useRef(false);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
    const g = globalThis as Record<string, unknown>;
    setSupported(Boolean(g.SpeechRecognition || g.webkitSpeechRecognition));
    return () => {
      keepGoing.current = false;
      recRef.current?.stop();
    };
  }, []);

  const start = () => {
    setError("");
    const g = globalThis as Record<string, unknown>;
    const Ctor = (g.SpeechRecognition || g.webkitSpeechRecognition) as (new () => SR) | undefined;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          const text = res[0].transcript.trim();
          if (text) {
            setTranscript((p) => (p ? p.replace(/\s+$/, "") + (/[.!?]$/.test(p.trim()) ? " " : ". ") : "") + text);
          }
        } else {
          interimText += res[0].transcript;
        }
      }
      setInterim(interimText);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setError("Microphone permission was denied — allow the mic in your browser's address bar, or paste the transcript below instead.");
        keepGoing.current = false;
        setListening(false);
      }
    };
    rec.onend = () => {
      // Chrome stops after silence — restart while the user hasn't pressed Stop
      if (keepGoing.current) {
        try {
          rec.start();
        } catch {
          setListening(false);
        }
      } else {
        setListening(false);
        setInterim("");
      }
    };
    recRef.current = rec;
    keepGoing.current = true;
    rec.start();
    setListening(true);
  };

  const stop = () => {
    keepGoing.current = false;
    recRef.current?.stop();
    setListening(false);
    setInterim("");
  };

  const generate = () => {
    setError("");
    if (transcript.trim().split(/\s+/).length < 15) {
      setError("The transcript is very short — record or paste at least a few sentences first.");
      return;
    }
    setMom(generateMoM(transcript, attendees.split(",")));
  };

  const copyText = async () => {
    if (!mom) return;
    await navigator.clipboard.writeText(momToText(mom, { title, date, attendees }));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadPdf = async () => {
    if (!mom) return;
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const reg = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const dark = rgb(0.12, 0.14, 0.2);
    const gray = rgb(0.42, 0.45, 0.5);
    const accent = rgb(0.25, 0.3, 0.65);
    const W = 595.28, H = 841.89, M = 52;
    let page = pdf.addPage([W, H]);
    let y = H - M;
    const clean = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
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
    const bullet = (text: string) => {
      ensure(14);
      page.drawText("•", { x: M + 2, y: y - 10, size: 10, font: reg, color: accent });
      for (const line of wrap(text, reg, 10, W - M * 2 - 14)) {
        ensure(13.5);
        page.drawText(line, { x: M + 14, y: y - 10, size: 10, font: reg, color: dark });
        y -= 13.5;
      }
      y -= 2;
    };
    const section = (t: string) => {
      ensure(30);
      y -= 12;
      page.drawText(t.toUpperCase(), { x: M, y: y - 10, size: 10.5, font: bold, color: accent });
      y -= 14;
      page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.7, color: accent, opacity: 0.4 });
      y -= 8;
    };

    page.drawText("Minutes of Meeting", { x: M, y: y - 20, size: 20, font: bold, color: dark });
    y -= 28;
    for (const line of [
      `Meeting: ${clean(title) || "-"}`,
      `Date: ${clean(date) || "-"}`,
      `Attendees: ${clean(attendees) || "-"}`,
    ]) {
      page.drawText(line, { x: M, y: y - 10, size: 9.5, font: reg, color: gray });
      y -= 13;
    }
    y -= 2;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: dark });

    if (mom.keyPoints.length) {
      section("Key discussion points");
      mom.keyPoints.forEach(bullet);
    }
    if (mom.decisions.length) {
      section("Decisions");
      mom.decisions.forEach(bullet);
    }
    if (mom.actions.length) {
      section("Action items");
      mom.actions.forEach((a) => bullet(a.text + (a.owner ? `  -  Owner: ${a.owner}` : "")));
    }
    if (mom.nextSteps.length) {
      section("Next steps");
      mom.nextSteps.forEach(bullet);
    }
    downloadBlob(await pdf.save(), `${(title.trim() || "meeting").replace(/\s+/g, "-")}-MoM.pdf`, "application/pdf");
  };

  const Section = ({ h, items }: { h: string; items: string[] }) =>
    items.length ? (
      <div>
        <div className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{h}</div>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
          {items.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <Label>Meeting title</Label>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekly project review" className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Date</Label>
          <TextInput value={date} onChange={(e) => setDate(e.target.value)} className="w-full" />
        </div>
        <div className="space-y-1">
          <Label>Attendees (comma separated)</Label>
          <TextInput value={attendees} onChange={(e) => setAttendees(e.target.value)} placeholder="Priya, Rahul, Amit" className="w-full" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {supported ? (
          <>
            <select aria-label="Transcription language" value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900">
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
            {!listening ? (
              <Button onClick={start}>🎙️ Start listening</Button>
            ) : (
              <Button onClick={stop} variant="secondary">
                <span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" /> Stop
              </Button>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">
            Live voice capture needs Chrome or Edge — on this browser, paste or type the transcript below.
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Label>Transcript (editable)</Label>
        <Textarea rows={8} value={transcript} onChange={(e) => setTranscript(e.target.value)} className="!font-sans"
          placeholder={"Press Start and let the meeting run, or paste a transcript here…\nTip: say names — \"Rahul will share the report by Friday\" becomes an action item owned by Rahul."} />
        {interim && <p className="text-sm italic text-slate-400">…{interim}</p>}
      </div>

      <ErrorBox>{error}</ErrorBox>

      <Button onClick={generate} disabled={!transcript.trim()}>
        🧠 Generate minutes
      </Button>

      {mom && (
        <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
          <div className="font-semibold">📋 Minutes of Meeting</div>
          <Section h="Key discussion points" items={mom.keyPoints} />
          <Section h="Decisions" items={mom.decisions} />
          <Section h="Action items" items={mom.actions.map((a) => a.text + (a.owner ? ` — Owner: ${a.owner}` : ""))} />
          <Section h="Next steps" items={mom.nextSteps} />
          {!mom.keyPoints.length && !mom.decisions.length && !mom.actions.length && (
            <p className="text-sm text-slate-500">Nothing extractable yet — a longer transcript gives better minutes.</p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <Button onClick={downloadPdf}>Download MoM PDF</Button>
            <Button variant="secondary" onClick={copyText}>{copied ? "✓ Copied" : "Copy as text"}</Button>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400">
        Minutes are generated 100% on your device. Live voice capture uses your browser&apos;s built-in
        speech engine (in Chrome, Google may process the audio to transcribe it) — for a fully offline
        flow, paste a transcript instead. Nothing is ever sent to FatafatTools.
      </p>
    </div>
  );
}
