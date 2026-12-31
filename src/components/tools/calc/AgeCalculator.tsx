"use client";

import { useEffect, useState } from "react";
import { Label, TextInput } from "@/components/ui";
import { ageInsights } from "@/lib/smart";
import { Insights } from "./shared";

function diffYmd(from: Date, to: Date) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return { y, m, d };
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-900">
    <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{value}</div>
    <div className="mt-1 text-xs text-slate-500">{label}</div>
  </div>
);

export default function AgeCalculator() {
  const [dob, setDob] = useState("");
  // set client-side so the prerendered HTML (built on another day) matches
  const [asOf, setAsOf] = useState("");
  useEffect(() => {
    setAsOf((v) => v || new Date().toISOString().slice(0, 10));
  }, []);

  const birth = dob ? new Date(dob + "T00:00:00") : null;
  const ref = asOf ? new Date(asOf + "T00:00:00") : new Date();
  const valid = birth && !isNaN(birth.getTime()) && birth <= ref;

  let content = null;
  if (valid && birth) {
    const { y, m, d } = diffYmd(birth, ref);
    const totalDays = Math.floor((ref.getTime() - birth.getTime()) / 86400000);
    const next = new Date(ref.getFullYear(), birth.getMonth(), birth.getDate());
    if (next < ref) next.setFullYear(next.getFullYear() + 1);
    const toBirthday = Math.ceil((next.getTime() - ref.getTime()) / 86400000);
    const weekday = birth.toLocaleDateString("en-US", { weekday: "long" });
    content = (
      <>
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Years" value={String(y)} />
          <Stat label="Months" value={String(m)} />
          <Stat label="Days" value={String(d)} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Total months" value={(y * 12 + m).toLocaleString()} />
          <Stat label="Total weeks" value={Math.floor(totalDays / 7).toLocaleString()} />
          <Stat label="Total days" value={totalDays.toLocaleString()} />
          <Stat label="Total hours" value={(totalDays * 24).toLocaleString()} />
        </div>
        <p className="text-sm text-slate-500">
          Born on a <strong>{weekday}</strong>
          {toBirthday === 0 ? (
            <> — 🎂 today is the birthday!</>
          ) : (
            <>
              {" "}
              — next birthday in <strong>{toBirthday}</strong> day{toBirthday === 1 ? "" : "s"}.
            </>
          )}
        </p>
        <Insights items={ageInsights(birth, ref)} />
      </>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Date of birth</Label>
          <TextInput type="date" value={dob} max={asOf} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>Age as of</Label>
          <TextInput type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
        </div>
      </div>
      {content ?? <p className="text-sm text-slate-400">Enter a date of birth to see the exact age.</p>}
    </div>
  );
}
