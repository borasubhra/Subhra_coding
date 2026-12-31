"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { typingTips } from "@/lib/smart";
import { Button } from "@/components/ui";

const WORDS =
  `the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left`.split(
    /\s+/
  );

const DURATIONS = [15, 30, 60] as const;

function genWords(n: number): string[] {
  return Array.from({ length: n }, () => WORDS[Math.floor(Math.random() * WORDS.length)]);
}

export default function TypingTest() {
  const [duration, setDuration] = useState<(typeof DURATIONS)[number]>(60);
  // generated client-side only, so server and client HTML match
  const [words, setWords] = useState<string[]>([]);
  useEffect(() => setWords(genWords(120)), []);
  const [typed, setTyped] = useState<string[]>([]); // finished words as typed
  const [current, setCurrent] = useState("");
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [keystrokes, setKeystrokes] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const restart = (d = duration) => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setWords(genWords(120));
    setTyped([]);
    setCurrent("");
    setTimeLeft(null);
    setFinished(false);
    setKeystrokes(0);
    setDuration(d);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const begin = () => {
    if (timeLeft !== null || finished) return;
    setTimeLeft(duration);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t === null) return t;
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const onChange = (v: string) => {
    if (finished) return;
    begin();
    setKeystrokes((k) => k + 1);
    if (v.endsWith(" ")) {
      const word = v.trim();
      if (word) setTyped((t) => [...t, word]);
      setCurrent("");
    } else {
      setCurrent(v);
    }
  };

  const correctWords = typed.filter((w, i) => w === words[i]).length;
  const correctChars = typed.reduce((s, w, i) => s + (w === words[i] ? w.length + 1 : 0), 0);
  const elapsed = finished ? duration : timeLeft === null ? 0 : duration - timeLeft;
  const minutes = Math.max(elapsed, 1) / 60;
  const wpm = Math.round(correctChars / 5 / minutes);
  const accuracy = typed.length > 0 ? Math.round((correctWords / typed.length) * 100) : 100;

  const stats = useMemo(
    () => [
      { label: "WPM", value: finished || elapsed > 2 ? String(wpm) : "—" },
      { label: "Accuracy", value: `${accuracy}%` },
      { label: "Words", value: `${correctWords}/${typed.length}` },
      { label: finished ? "Done" : "Time left", value: finished ? "✓" : timeLeft === null ? `${duration}s` : `${timeLeft}s` },
    ],
    [wpm, accuracy, correctWords, typed.length, timeLeft, duration, finished, elapsed]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {DURATIONS.map((d) => (
          <Button key={d} variant={duration === d ? "primary" : "secondary"} onClick={() => restart(d)}>
            {d}s
          </Button>
        ))}
        <Button variant="ghost" onClick={() => restart()}>↻ Restart</Button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-900">
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div
        className="max-h-40 select-none overflow-hidden rounded-xl border border-slate-200 p-4 font-mono text-lg leading-relaxed dark:border-slate-800"
        onClick={() => inputRef.current?.focus()}
      >
        {words.slice(0, typed.length + 24).map((w, i) => {
          let cls = "text-slate-400";
          if (i < typed.length) cls = typed[i] === w ? "text-emerald-600" : "text-red-500 line-through";
          else if (i === typed.length) cls = "rounded bg-indigo-100 px-1 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300";
          return (
            <span key={i} className={cls}>
              {w}{" "}
            </span>
          );
        })}
      </div>

      <input
        ref={inputRef}
        value={current}
        onChange={(e) => onChange(e.target.value)}
        disabled={finished}
        placeholder={finished ? "Time's up — see your score above" : "Start typing here — timer starts on your first key"}
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 font-mono text-lg shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />

      {finished && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm dark:border-indigo-900 dark:bg-indigo-950">
          <div className="font-semibold">💡 Typing coach</div>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-600 dark:text-slate-300">
            {typingTips(wpm, accuracy).map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      )}

      {finished && (
        <div className="rounded-xl bg-indigo-50 p-5 text-center dark:bg-indigo-950">
          <div className="text-3xl font-bold text-indigo-700 dark:text-indigo-300">{wpm} WPM</div>
          <div className="mt-1 text-sm text-slate-500">
            {accuracy}% accuracy · {correctWords} correct words in {duration}s · {keystrokes} keystrokes
          </div>
          <Button className="mt-3" onClick={() => restart()}>Try again</Button>
        </div>
      )}
    </div>
  );
}
