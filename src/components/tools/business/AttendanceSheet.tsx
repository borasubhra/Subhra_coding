"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Label, Textarea, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

export default function AttendanceSheet() {
  const [title, setTitle] = useState("");
  const [month, setMonth] = useState("");
  const [names, setNames] = useState("");
  const [skipSun, setSkipSun] = useState(true);
  const [skipSat, setSkipSat] = useState(false);

  useEffect(() => {
    setMonth((m) => m || new Date().toISOString().slice(0, 7));
  }, []);

  const people = useMemo(
    () => names.split(/\n+/).map((n) => n.trim()).filter(Boolean).slice(0, 200),
    [names],
  );

  const days = useMemo(() => {
    if (!/^\d{4}-\d{2}$/.test(month)) return [];
    const [y, m] = month.split("-").map(Number);
    const count = new Date(y, m, 0).getDate();
    const out: { d: number; dow: number }[] = [];
    for (let d = 1; d <= count; d++) {
      const dow = new Date(y, m - 1, d).getDay();
      if (skipSun && dow === 0) continue;
      if (skipSat && dow === 6) continue;
      out.push({ d, dow });
    }
    return out;
  }, [month, skipSun, skipSat]);

  const monthLabel = useMemo(() => {
    if (!/^\d{4}-\d{2}$/.test(month)) return "";
    const [y, m] = month.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }, [month]);

  const heading = `${title.trim() || "Attendance Sheet"} — ${monthLabel}`;

  const downloadXlsx = async () => {
    const XLSX = await import("xlsx");
    const header = ["Name", ...days.map((x) => `${x.d} ${DAY_LETTERS[x.dow]}`), "Present", "Absent"];
    const rows = people.map((p) => [p, ...days.map(() => ""), "", ""]);
    const ws = XLSX.utils.aoa_to_sheet([[heading], [], header, ...rows]);
    ws["!cols"] = [{ wch: 24 }, ...days.map(() => ({ wch: 4 })), { wch: 8 }, { wch: 8 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");
    const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    downloadBlob(
      buf,
      `attendance-${month}.xlsx`,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
  };

  const downloadPdf = async () => {
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    const reg = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const dark = rgb(0.12, 0.14, 0.2);
    const grid = rgb(0.75, 0.78, 0.83);
    const sun = rgb(0.93, 0.95, 0.99);
    // A4 landscape
    const W = 841.89, H = 595.28, M = 36;
    const nameW = 150;
    const colW = (W - M * 2 - nameW) / (days.length || 1);
    const rowH = 17;
    const headerH = 24;
    const perPage = Math.floor((H - M * 2 - 40 - headerH) / rowH);
    const clean = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");

    for (let start = 0; start < people.length; start += perPage) {
      const page = pdf.addPage([W, H]);
      let y = H - M;
      page.drawText(clean(heading), { x: M, y: y - 14, size: 14, font: bold, color: dark });
      y -= 34;
      // header row
      page.drawRectangle({ x: M, y: y - headerH, width: W - M * 2, height: headerH, borderColor: grid, borderWidth: 0.8 });
      page.drawText("Name", { x: M + 4, y: y - 15, size: 9, font: bold, color: dark });
      days.forEach((dz, i) => {
        const x = M + nameW + i * colW;
        if (dz.dow === 0 || dz.dow === 6)
          page.drawRectangle({ x, y: y - headerH, width: colW, height: headerH, color: sun });
        page.drawLine({ start: { x, y }, end: { x, y: y - headerH }, thickness: 0.8, color: grid });
        page.drawText(String(dz.d), { x: x + colW / 2 - (dz.d > 9 ? 4.5 : 2.5), y: y - 11, size: 7.5, font: bold, color: dark });
        page.drawText(DAY_LETTERS[dz.dow], { x: x + colW / 2 - 2, y: y - 20, size: 6, font: reg, color: dark });
      });
      y -= headerH;
      // body rows
      for (const person of people.slice(start, start + perPage)) {
        page.drawRectangle({ x: M, y: y - rowH, width: W - M * 2, height: rowH, borderColor: grid, borderWidth: 0.6 });
        let nm = clean(person);
        while (reg.widthOfTextAtSize(nm, 8.5) > nameW - 8 && nm.length > 2) nm = nm.slice(0, -1);
        page.drawText(nm, { x: M + 4, y: y - 12, size: 8.5, font: reg, color: dark });
        days.forEach((dz, i) => {
          const x = M + nameW + i * colW;
          if (dz.dow === 0 || dz.dow === 6)
            page.drawRectangle({ x, y: y - rowH, width: colW, height: rowH, color: sun, opacity: 0.6 });
          page.drawLine({ start: { x, y }, end: { x, y: y - rowH }, thickness: 0.6, color: grid });
        });
        y -= rowH;
      }
      page.drawText("P = Present   A = Absent   L = Leave   H = Holiday", {
        x: M, y: M - 14, size: 8, font: reg, color: dark, opacity: 0.6,
      });
    }
    downloadBlob(await pdf.save(), `attendance-${month}.pdf`, "application/pdf");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Sheet title</Label>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Class 10-B / Site Team A" className="w-56" />
        </div>
        <div className="space-y-1">
          <Label>Month</Label>
          <TextInput type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={skipSun} onChange={(e) => setSkipSun(e.target.checked)} /> Skip Sundays
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={skipSat} onChange={(e) => setSkipSat(e.target.checked)} /> Skip Saturdays
        </label>
      </div>
      <div className="space-y-1">
        <Label>Names — one per line ({people.length})</Label>
        <Textarea rows={7} value={names} onChange={(e) => setNames(e.target.value)} className="!font-sans"
          placeholder={"Aarav Sharma\nDiya Patel\nKabir Khan\n…"} />
      </div>

      {people.length > 0 && days.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900">
                  <th className="sticky left-0 border-b border-r border-slate-200 bg-slate-50 px-2 py-1.5 text-left dark:border-slate-700 dark:bg-slate-900">Name</th>
                  {days.map((dz) => (
                    <th key={dz.d} className={`border-b border-slate-200 px-1 py-1.5 text-center font-medium dark:border-slate-700 ${dz.dow === 0 || dz.dow === 6 ? "bg-indigo-50 dark:bg-indigo-950" : ""}`}>
                      {dz.d}
                      <div className="text-[9px] text-slate-400">{DAY_LETTERS[dz.dow]}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {people.slice(0, 12).map((p, i) => (
                  <tr key={i}>
                    <td className="sticky left-0 border-r border-t border-slate-200 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950">{p}</td>
                    {days.map((dz) => (
                      <td key={dz.d} className={`border-t border-slate-100 px-1 py-1 dark:border-slate-800 ${dz.dow === 0 || dz.dow === 6 ? "bg-indigo-50/60 dark:bg-indigo-950/40" : ""}`} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {people.length > 12 && (
              <p className="border-t border-slate-200 px-2 py-1.5 text-xs text-slate-400 dark:border-slate-700">
                …and {people.length - 12} more rows in the download
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={downloadPdf}>Download printable PDF</Button>
            <Button variant="secondary" onClick={downloadXlsx}>Download Excel (.xlsx)</Button>
          </div>
        </>
      )}
      <p className="text-xs text-slate-400">
        The sheet is generated entirely on your device — names are never uploaded or stored. PDF
        prints on A4 landscape with weekends shaded; the Excel file adds Present/Absent total
        columns for digital marking.
      </p>
    </div>
  );
}
