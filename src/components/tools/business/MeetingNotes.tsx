"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorBox, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { MoM, generateMoM, momToText } from "@/lib/smart";
import { useLicense } from "@/lib/license";
import { ProBadge, UnlockPanel } from "@/components/ProGate";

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

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function MeetingNotes() {
  const [tab, setTab] = useState<"record" | "word">("record");
  const { pro, activate, checking } = useLicense();
  const [date, setDate] = useState("");
  const [lang, setLang] = useState("en-IN");
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [canRecord, setCanRecord] = useState(false);
  const [hasSpeech, setHasSpeech] = useState(false);
  const [audio, setAudio] = useState<Blob | null>(null);
  const [mom, setMom] = useState<MoM | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [copied, setCopied] = useState(false);

  const recRef = useRef<SR | null>(null);
  const keepGoing = useRef(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const transcriptRef = useRef("");
  transcriptRef.current = transcript;
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
    const g = globalThis as Record<string, unknown>;
    setHasSpeech(Boolean(g.SpeechRecognition || g.webkitSpeechRecognition));
    setCanRecord(typeof navigator.mediaDevices?.getUserMedia === "function" && typeof MediaRecorder !== "undefined");
    return () => {
      keepGoing.current = false;
      recRef.current?.stop();
      mediaRef.current?.state === "recording" && mediaRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);

  const MAX_SECONDS = pro ? 3600 : 900; // Pro: 60 min, free: 15 min
  useEffect(() => {
    if (recording && seconds >= MAX_SECONDS) stopRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording, seconds]);

  const startSpeech = () => {
    const g = globalThis as Record<string, unknown>;
    const Ctor = (g.SpeechRecognition || g.webkitSpeechRecognition) as (new () => SR) | undefined;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          const text = res[0].transcript.trim();
          if (text)
            setTranscript((p) => (p ? p.replace(/\s+$/, "") + (/[.!?]$/.test(p.trim()) ? " " : ". ") : "") + text);
        }
      }
    };
    rec.onerror = () => {
      /* mic errors are reported by getUserMedia; keep quiet here */
    };
    rec.onend = () => {
      if (keepGoing.current) {
        try {
          rec.start();
        } catch {
          /* tab lost focus etc. */
        }
      }
    };
    recRef.current = rec;
    keepGoing.current = true;
    rec.start();
  };

  const start = async () => {
    setError("");
    setInfo("");
    setMom(null);
    setAudio(null);
    setSeconds(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mr = new MediaRecorder(stream, { audioBitsPerSecond: 48000 });
      mr.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      mr.onstop = () => setAudio(new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" }));
      mr.start(1000);
      mediaRef.current = mr;
      startSpeech();
      setRecording(true);
    } catch {
      setError("Microphone access was denied — allow the mic in your browser's address bar and try again.");
    }
  };

  const stop = () => {
    keepGoing.current = false;
    recRef.current?.stop();
    mediaRef.current?.state === "recording" && mediaRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
    // give the speech engine a moment to flush the last sentence, then build the MoM
    setTimeout(() => {
      const words = transcriptRef.current.trim().split(/\s+/).filter(Boolean).length;
      if (words >= 15) {
        setMom(generateMoM(transcriptRef.current, []));
        setInfo("Minutes generated from the meeting. Review below — you can edit the transcript and regenerate.");
      } else if (hasSpeech) {
        setInfo("The recording is saved, but too little speech was captured for minutes. Speak closer to the mic, or paste a transcript below and press Generate.");
      } else {
        setInfo("Recording saved. This browser has no built-in speech engine — paste the transcript from your meeting app below, or use Chrome/Edge for automatic transcription.");
      }
    }, 900);
  };
  stopRef.current = stop;

  const generate = () => {
    setError("");
    if (transcript.trim().split(/\s+/).length < 15) {
      setError("The transcript is very short — record the meeting or paste a few sentences first.");
      return;
    }
    setMom(generateMoM(transcript, []));
  };

  const copyText = async () => {
    if (!mom) return;
    await navigator.clipboard.writeText(momToText(mom, { title: "", date, attendees: "" }));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadAudio = () => {
    if (!audio) return;
    const ext = audio.type.includes("ogg") ? "ogg" : "webm";
    downloadBlob(audio, `meeting-recording.${ext}`, audio.type);
  };


  /** Word export mirrors the on-screen minutes, but leaves every personal
      detail - meeting name, date, attendees, owners - as blanks to fill in. */
  const downloadWord = async () => {
    if (!mom) return;
    const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx");
    const BLANK = "______________________";
    const ACCENT = "4046A6";
    const head = (t: string) =>
      new Paragraph({
        spacing: { before: 260, after: 80 },
        children: [new TextRun({ text: t.toUpperCase(), bold: true, color: ACCENT, size: 21 })],
      });
    const bullet = (t: string) =>
      new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun({ text: t, size: 22 })] });
    const field = (label: string) =>
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: label + ": ", bold: true, size: 22 }), new TextRun({ text: BLANK, size: 22 })],
      });
    const children = [
      new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: "Minutes of Meeting", bold: true, size: 40 })] }),
      field("Meeting"),
      field("Date"),
      field("Attendees"),
    ];
    const section = (h: string, items: string[]) => {
      if (!items.length) return;
      children.push(head(h));
      items.forEach((x) => children.push(bullet(x)));
    };
    section("Key discussion points", mom.keyPoints);
    section("Decisions", mom.decisions);
    section("Action items", mom.actions.map((a) => a.text + "  -  Owner: ____________"));
    section("Next steps", mom.nextSteps);
    const blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
    downloadBlob(blob, "meeting-MoM.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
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
      `Date: ${clean(date) || "-"}`,
      `Duration: ${seconds ? fmt(seconds) : "-"}`,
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
    downloadBlob(await pdf.save(), "meeting-MoM.pdf", "application/pdf");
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

  const capturedWords = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(["record", "word"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setTab(m)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === m ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
          >
            {m === "record" ? "🎙️ Record & minutes generator" : pro ? "📄 Word document (details blank)" : "🔐 Word document (Pro)"}
          </button>
        ))}
      </div>

      {tab === "record" && (
        <>
      {/* One-button meeting flow */}
      {canRecord && !recording && (
        <div className="flex flex-wrap items-center gap-2">
          {hasSpeech && (
            <select aria-label="Meeting language" value={lang} onChange={(e) => setLang(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-900">
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          )}
          <Button onClick={start}>⏺ Start meeting recording</Button>
          <span className="text-xs text-slate-400">
            {pro ? "Pro: up to 60 minutes" : "free up to 15 minutes (Pro: 60)"} — the recording stays on this device
          </span>
          {audio && (
            <Button variant="secondary" onClick={downloadAudio}>⬇ Download recording ({fmt(seconds)})</Button>
          )}
        </div>
      )}

      {recording && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <div className="flex items-center gap-3">
            <span className="inline-block h-3 w-3 animate-pulse rounded-full bg-red-500" />
            <span className="font-mono text-xl font-bold">{fmt(seconds)}</span>
            <span className="text-sm text-red-800 dark:text-red-200">
              Recording — leave this tab open and run your meeting. Auto-stops at 60:00.
              {hasSpeech ? ` Captured ${capturedWords} words so far.` : ""}
            </span>
          </div>
          <Button onClick={stop} variant="secondary">⏹ Stop & generate minutes</Button>
        </div>
      )}

      {!canRecord && (
        <p className="text-sm text-slate-500">
          This browser can&apos;t record audio — paste the meeting transcript below instead.
        </p>
      )}

      {info && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-100">
          {info}{" "}
          {audio && (
            <button onClick={downloadAudio} className="font-medium underline">
              Download the audio ({fmt(seconds)})
            </button>
          )}
        </div>
      )}
      <ErrorBox>{error}</ErrorBox>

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
            {audio && <Button variant="secondary" onClick={downloadAudio}>Download recording</Button>}
          </div>
        </div>
      )}

      <details open={!canRecord || !hasSpeech}>
        <summary className="cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300">
          ✎ View / edit transcript {capturedWords ? `(${capturedWords} words)` : "— or paste one from Teams / Meet / Zoom"}
        </summary>
        <div className="mt-2 space-y-2">
          <Textarea rows={7} value={transcript} onChange={(e) => setTranscript(e.target.value)} className="!font-sans"
            placeholder={"Paste a transcript here, or record above.\nTip: sentences like \"Rahul will share the report by Friday\" become action items owned by Rahul."} />
          <Button variant="secondary" onClick={generate} disabled={!transcript.trim()}>
            🧠 {mom ? "Regenerate minutes" : "Generate minutes"}
          </Button>
        </div>
      </details>
        </>
      )}

      {tab === "word" && !pro && (
        <UnlockPanel
          feature="Word export"
          bullets={[
            "Download the minutes as an editable Word (.docx) file with blank detail fields",
            "Record up to 60 minutes per meeting instead of 15",
            "One-time key, works in this browser for good",
          ]}
          activate={activate}
          checking={checking}
        />
      )}

      {tab === "word" && pro && (
        <div className="space-y-4">
          {mom ? (
            <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
              <div className="font-semibold">📄 Word document — personal details left blank</div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                The .docx mirrors these minutes, but Meeting, Date, Attendees and every action owner are
                blank lines to fill in by hand — no names or dates are written into the file.
              </p>
              <Section h="Key discussion points" items={mom.keyPoints} />
              <Section h="Decisions" items={mom.decisions} />
              <Section h="Action items" items={mom.actions.map((a) => a.text + " — Owner: ________")} />
              <Section h="Next steps" items={mom.nextSteps} />
              <Button onClick={downloadWord}>⬇ Download Word (.docx)</Button>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Generate minutes in the &ldquo;Record &amp; minutes generator&rdquo; tab first — then download the
              blank-details Word file here.
            </p>
          )}
        </div>
      )}

      <p className="text-xs text-slate-400">
        Minutes are generated 100% on your device, and the audio recording stays on it too. During
        recording, your browser&apos;s built-in speech engine transcribes quietly in the background (in
        Chrome, Google may process the audio for transcription) — for a fully offline flow, paste a
        transcript instead. Nothing is ever sent to FatafatTools.
      </p>
    </div>
  );
}
