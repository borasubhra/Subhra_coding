"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, CopyButton, Label } from "@/components/ui";

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?",
};
const AMBIGUOUS = new Set("Il1O0o");

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [noAmbiguous, setNoAmbiguous] = useState(false);
  const [password, setPassword] = useState("");

  const generate = useCallback(() => {
    let pool = SETS.lower;
    if (upper) pool += SETS.upper;
    if (digits) pool += SETS.digits;
    if (symbols) pool += SETS.symbols;
    if (noAmbiguous) pool = [...pool].filter((c) => !AMBIGUOUS.has(c)).join("");
    const bytes = crypto.getRandomValues(new Uint32Array(length));
    setPassword(Array.from(bytes, (b) => pool[b % pool.length]).join(""));
  }, [length, upper, digits, symbols, noAmbiguous]);

  useEffect(generate, [generate]);

  const entropy = Math.round(
    length *
      Math.log2(
        (SETS.lower + (upper ? SETS.upper : "") + (digits ? SETS.digits : "") + (symbols ? SETS.symbols : ""))
          .length
      )
  );
  const strength =
    entropy >= 100 ? "Very strong" : entropy >= 70 ? "Strong" : entropy >= 50 ? "OK" : "Weak";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <code className="flex-1 overflow-x-auto font-mono text-lg">{password}</code>
        <CopyButton text={password} />
        <Button variant="secondary" onClick={generate}>
          ↻
        </Button>
      </div>
      <p className="text-sm text-slate-500">
        ~{entropy} bits of entropy — <strong>{strength}</strong>
      </p>
      <div className="space-y-1">
        <Label>Length: {length}</Label>
        <input
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          A–Z
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} />
          0–9
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
          !@#$
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={noAmbiguous}
            onChange={(e) => setNoAmbiguous(e.target.checked)}
          />
          Avoid ambiguous (Il1O0)
        </label>
      </div>
    </div>
  );
}
