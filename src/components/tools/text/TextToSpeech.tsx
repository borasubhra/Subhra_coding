"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorBox, Label, Textarea } from "@/components/ui";

export default function TextToSpeech() {
  const [text, setText] = useState(
    "Hello! Paste or type any text here and I will read it aloud — right on your device."
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState("");
  // assume support during SSR/hydration; corrected client-side (avoids hydration mismatch)
  const [supported, setSupported] = useState(true);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const load = () => {
      const v = speechSynthesis.getVoices();
      if (v.length) {
        setVoices(v);
        setVoiceURI((cur) => cur || (v.find((x) => x.default) ?? v[0]).voiceURI);
      }
    };
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", load);
      speechSynthesis.cancel();
    };
  }, []);

  const speak = () => {
    setError("");
    if (!supported) {
      setError("Your browser doesn't support speech synthesis.");
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find((x) => x.voiceURI === voiceURI);
    if (v) u.voice = v;
    u.rate = rate;
    u.pitch = pitch;
    u.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    u.onerror = (e) => {
      if (e.error !== "canceled" && e.error !== "interrupted") setError(`Speech failed: ${e.error}`);
      setSpeaking(false);
      setPaused(false);
    };
    utterRef.current = u;
    speechSynthesis.speak(u);
    setSpeaking(true);
    setPaused(false);
  };

  const stop = () => {
    speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  const select =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900";

  const langGroups = voices.reduce<Record<string, SpeechSynthesisVoice[]>>((acc, v) => {
    (acc[v.lang] ??= []).push(v);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Text to read ({text.length.toLocaleString()} characters)</Label>
        <Textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} className="!font-sans" />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Voice ({voices.length} available)</Label>
          <select value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)} className={`${select} max-w-72`}>
            {Object.entries(langGroups).map(([lang, vs]) => (
              <optgroup key={lang} label={lang}>
                {vs.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name}
                    {v.localService ? "" : " (online)"}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label>Speed: {rate.toFixed(1)}×</Label>
          <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </div>
        <div className="space-y-1">
          <Label>Pitch: {pitch.toFixed(1)}</Label>
          <input type="range" min={0.5} max={1.5} step={0.1} value={pitch} onChange={(e) => setPitch(Number(e.target.value))} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {!speaking ? (
          <Button onClick={speak} disabled={!text.trim()}>▶ Speak</Button>
        ) : (
          <>
            {!paused ? (
              <Button variant="secondary" onClick={() => { speechSynthesis.pause(); setPaused(true); }}>⏸ Pause</Button>
            ) : (
              <Button variant="secondary" onClick={() => { speechSynthesis.resume(); setPaused(false); }}>▶ Resume</Button>
            )}
            <Button onClick={stop}>⏹ Stop</Button>
          </>
        )}
      </div>
      <ErrorBox>{error}</ErrorBox>
      {supported && voices.length === 0 && (
        <p className="text-sm text-amber-600 dark:text-amber-400">
          No voices reported yet — your browser loads them on demand; try clicking Speak once.
        </p>
      )}
      <p className="text-xs text-slate-400">
        Your text stays in this page. Voices installed on your device speak fully offline; voices
        marked (online) — such as Chrome&apos;s &quot;Google&quot; voices — are synthesized by your
        browser&apos;s own speech service. The voices on offer vary by operating system, with
        natural-sounding options for many languages, including Hindi and Bengali.
      </p>
    </div>
  );
}
