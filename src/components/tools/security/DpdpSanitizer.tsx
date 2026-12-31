"use client";

import { useMemo, useState } from "react";
import { Button, ErrorBox, FileDrop, Label } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { useLicense } from "@/lib/license";
import { UnlockPanel } from "@/components/ProGate";
import { DPDP_SEVERITY_ORDER, dpdpNarrative } from "@/lib/smart";
import {
  Action,
  ColumnFinding,
  DEFAULT_ACTIONS,
  Finding,
  PiiType,
  Pseudonymizer,
  QUASI_IDENTIFIERS,
  TYPE_LABELS,
  applyActionToValue,
  buildAuditReport,
  classifyColumns,
  detectInText,
  sanitizeText,
} from "@/lib/dpdp";

type Mode = "text" | "table";

interface TableData {
  sheet: string;
  headers: string[];
  rows: string[][];
}

interface Loaded {
  name: string;
  kind: string;
  mode: Mode;
  text?: string;
  tables?: TableData[];
}

const ACTION_LABELS: Record<Action, string> = {
  redact: "Redact",
  mask: "Mask",
  hash: "Hash (pseudonym)",
  keep: "Keep",
};

const badgeColor: Record<string, string> = {
  AADHAAR: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  CREDIT_CARD: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  DATE_OF_BIRTH: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
};

export default function DpdpSanitizer() {
  const { pro, activate, checking } = useLicense();
  const [showUnlock, setShowUnlock] = useState(false);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [spanFindings, setSpanFindings] = useState<Finding[]>([]);
  const [spanActions, setSpanActions] = useState<Action[]>([]);
  const [colFindings, setColFindings] = useState<ColumnFinding[]>([]);
  const [colActions, setColActions] = useState<Action[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    fileName: string;
    blob: Uint8Array;
    mime: string;
    report: object;
    mapping: Record<string, string> | null;
    changed: number;
  } | null>(null);

  const reset = () => {
    setLoaded(null);
    setSpanFindings([]);
    setSpanActions([]);
    setColFindings([]);
    setColActions([]);
    setResult(null);
    setError("");
  };

  // ---------- parsing ----------
  const onFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    reset();
    setBusy(true);
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("File is larger than 20 MB.");
      const ext = (file.name.split(".").pop() ?? "").toLowerCase();
      let data: Loaded;
      if (["txt", "md", "log"].includes(ext)) {
        data = { name: file.name, kind: ext, mode: "text", text: await file.text() };
      } else if (ext === "csv" || ext === "tsv") {
        const XLSX = await import("xlsx");
        // raw keeps cells as the original strings (no date/number re-formatting)
        const wb = XLSX.read(await file.text(), { type: "string", raw: true });
        data = { name: file.name, kind: ext, mode: "table", tables: wbToTables(XLSX, wb) };
      } else if (["xlsx", "xls", "ods"].includes(ext)) {
        const XLSX = await import("xlsx");
        const wb = XLSX.read(await file.arrayBuffer());
        data = { name: file.name, kind: ext, mode: "table", tables: wbToTables(XLSX, wb) };
      } else if (ext === "docx") {
        const mammoth = await import("mammoth/mammoth.browser");
        const res = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
        const div = document.createElement("div");
        div.innerHTML = res.value;
        data = { name: file.name, kind: "docx", mode: "text", text: div.innerText };
      } else if (ext === "pdf") {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        let text = "";
        for (let p = 1; p <= doc.numPages; p++) {
          const tc = await (await doc.getPage(p)).getTextContent();
          text += tc.items.map((i) => ("str" in i ? i.str : "")).join(" ") + "\n\n";
        }
        if (!text.trim()) throw new Error("This PDF has no text layer. Run it through our PDF OCR tool first.");
        data = { name: file.name, kind: "pdf", mode: "text", text };
      } else {
        throw new Error("Supported: .txt .md .log .csv .tsv .xlsx .ods .docx .pdf");
      }

      if (data.mode === "text") {
        const f = detectInText(data.text!);
        setSpanFindings(f);
        setSpanActions(f.map((x) => DEFAULT_ACTIONS[x.type]));
      } else {
        const all = data.tables!.flatMap((t) => classifyColumns(t.sheet, t.headers, t.rows));
        setColFindings(all);
        setColActions(all.map((x) => DEFAULT_ACTIONS[x.type]));
      }
      setLoaded(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // ---------- derived warnings ----------
  const minorsDetected = colFindings.reduce((n, c) => n + (c.minors ?? 0), 0);
  const keptQuasi = useMemo(() => {
    const kept = new Set<PiiType>();
    colFindings.forEach((c, i) => {
      if (colActions[i] === "keep" && QUASI_IDENTIFIERS.includes(c.type)) kept.add(c.type);
    });
    spanFindings.forEach((f, i) => {
      if (spanActions[i] === "keep" && QUASI_IDENTIFIERS.includes(f.type)) kept.add(f.type);
    });
    return [...kept];
  }, [colFindings, colActions, spanFindings, spanActions]);
  const indicFlagged = spanFindings.some((f) => f.type === "INDIC_TEXT");

  const typesPresent = useMemo(() => {
    const s = new Set<PiiType>();
    spanFindings.forEach((f) => s.add(f.type));
    colFindings.forEach((f) => s.add(f.type));
    return [...s];
  }, [spanFindings, colFindings]);

  const setAllOfType = (t: PiiType, a: Action) => {
    setSpanActions((prev) => prev.map((x, i) => (spanFindings[i]?.type === t ? a : x)));
    setColActions((prev) => prev.map((x, i) => (colFindings[i]?.type === t ? a : x)));
  };

  // ---------- sanitize ----------
  const sanitize = async () => {
    if (!loaded) return;
    setBusy(true);
    setError("");
    try {
      const pseudo = new Pseudonymizer();
      let blob: Uint8Array;
      let mime = "text/plain";
      let outName: string;
      let changed = 0;

      if (loaded.mode === "text") {
        for (const a of spanActions) if (a !== "keep") changed++;
        const clean = await sanitizeText(loaded.text!, spanFindings, spanActions, pseudo);
        blob = new TextEncoder().encode(clean);
        outName = loaded.name.replace(/\.[^.]+$/, "") + "-sanitized.txt";
      } else {
        const XLSX = await import("xlsx");
        const wb = XLSX.utils.book_new();
        for (const t of loaded.tables!) {
          const cols = colFindings
            .map((c, i) => ({ c, a: colActions[i] }))
            .filter((x) => x.c.sheet === t.sheet && x.a !== "keep");
          const rows: string[][] = [];
          for (const row of t.rows) {
            const copy = [...row];
            for (const { c, a } of cols) {
              const v = String(copy[c.index] ?? "");
              if (v.trim()) {
                copy[c.index] = await applyActionToValue(v, c.type, a, pseudo);
                changed++;
              }
            }
            rows.push(copy);
          }
          XLSX.utils.book_append_sheet(
            wb,
            XLSX.utils.aoa_to_sheet([t.headers, ...rows]),
            t.sheet.slice(0, 31)
          );
        }
        if (loaded.kind === "csv" || loaded.kind === "tsv") {
          const first = wb.SheetNames[0];
          blob = new TextEncoder().encode(XLSX.utils.sheet_to_csv(wb.Sheets[first]));
          mime = "text/csv";
          outName = loaded.name.replace(/\.[^.]+$/, "") + "-sanitized.csv";
        } else {
          blob = new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer);
          mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
          outName = loaded.name.replace(/\.[^.]+$/, "") + "-sanitized.xlsx";
        }
      }

      const summaryMap = new Map<string, { type: PiiType; count: number; action: Action }>();
      spanFindings.forEach((f, i) => {
        const k = f.type + spanActions[i];
        const e = summaryMap.get(k) ?? { type: f.type, count: 0, action: spanActions[i] };
        e.count++;
        summaryMap.set(k, e);
      });
      colFindings.forEach((c, i) => {
        const k = c.type + colActions[i];
        const e = summaryMap.get(k) ?? { type: c.type, count: 0, action: colActions[i] };
        e.count++;
        summaryMap.set(k, e);
      });

      const report = buildAuditReport({
        fileName: loaded.name,
        fileKind: loaded.kind,
        findingSummary: [...summaryMap.values()],
        minorsDetected,
        quasiKept: keptQuasi,
        hashedCount: Object.keys(pseudo.mapping).length,
      });

      setResult({
        fileName: outName,
        blob,
        mime,
        report,
        mapping: Object.keys(pseudo.mapping).length ? pseudo.mapping : null,
        changed,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const select =
    "rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs shadow-sm dark:border-slate-700 dark:bg-slate-900";

  const totalFindings = spanFindings.length + colFindings.length;

  const narrative = useMemo(() => {
    const m = new Map<PiiType, { n: number; col: number }>();
    spanFindings.forEach((f) => {
      const e = m.get(f.type) ?? { n: 0, col: 0 };
      e.n++;
      m.set(f.type, e);
    });
    colFindings.forEach((c) => {
      const e = m.get(c.type) ?? { n: 0, col: 0 };
      e.col++;
      m.set(c.type, e);
    });
    const parts: string[] = [];
    m.forEach((v, ty) => {
      if (v.n) parts.push(`${v.n}× ${TYPE_LABELS[ty]}`);
      if (v.col) parts.push(`${v.col === 1 ? "a column" : v.col + " columns"} of ${TYPE_LABELS[ty]}`);
    });
    const sev = DPDP_SEVERITY_ORDER.find((ty) => m.has(ty as PiiType)) as PiiType | undefined;
    const handled = [...spanActions, ...colActions].filter((a) => a !== "keep").length;
    return dpdpNarrative({
      parts,
      severest: sev ? TYPE_LABELS[sev] : undefined,
      minors: minorsDetected,
      quasiKept: keptQuasi.map((ty) => TYPE_LABELS[ty]),
      handled,
      total: spanActions.length + colActions.length,
    });
  }, [spanFindings, colFindings, spanActions, colActions, minorsDetected, keptQuasi]);

  return (
    <div className="space-y-5">
      {!loaded && (
        <>
          <FileDrop
            accept=".txt,.md,.log,.csv,.tsv,.xlsx,.xls,.ods,.docx,.pdf"
            onFiles={onFile}
            hint="Drop a document to check — .txt, .csv, .xlsx, .docx or .pdf"
          />
          <p className="text-xs text-slate-400">
            Checks for Aadhaar (with checksum), PAN, GSTIN, IFSC, Voter ID, passport, phone, email,
            card and account numbers, PIN codes, dates of birth and more — entirely on your device.
          </p>
        </>
      )}
      {busy && !result && <p className="text-sm text-slate-500">Working…</p>}
      <ErrorBox>{error}</ErrorBox>

      {loaded && !result && (
        <>
          <div className="flex items-center justify-between">
            <Label>
              {loaded.name} — {totalFindings} finding{totalFindings === 1 ? "" : "s"}
            </Label>
            <Button variant="ghost" onClick={reset}>
              ✕ Start over
            </Button>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-100">
            🧠 <strong>Plain-English summary:</strong> {narrative}
          </div>

          {minorsDetected > 0 && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
              🚨 <strong>Children's data detected:</strong> {minorsDetected} record(s) appear to
              belong to minors. DPDP s.9 requires verifiable parental consent and bans tracking and
              targeted ads aimed at children.
            </div>
          )}
          {keptQuasi.length >= 2 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
              ⚠️ <strong>Re-identification risk:</strong> you are keeping{" "}
              {keptQuasi.map((t) => TYPE_LABELS[t]).join(" + ")}. Combined, these can identify a
              person even without a name (s.2(t)).
            </div>
          )}
          {indicFlagged && (
            <div className="rounded-xl border border-sky-300 bg-sky-50 p-3 text-sm text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200">
              ℹ️ Assamese/Bengali/Hindi text found. Indic-script content is flagged whole, since
              names inside it can't be reliably separated — choose Keep or Redact for those spans.
            </div>
          )}

          {totalFindings === 0 ? (
            <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
              ✅ No personal data patterns found. Remember automated checks aren't exhaustive.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {typesPresent.map((t) => (
                  <div
                    key={t}
                    className="flex items-center gap-1 rounded-full border border-slate-200 py-1 pl-3 pr-1 text-xs dark:border-slate-700"
                  >
                    <span className="font-medium">{TYPE_LABELS[t]}</span>
                    <select
                      aria-label={`Action for all ${TYPE_LABELS[t]}`}
                      className={select}
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) setAllOfType(t, e.target.value as Action);
                        e.target.value = "";
                      }}
                    >
                      <option value="" disabled>
                        set all…
                      </option>
                      {(Object.keys(ACTION_LABELS) as Action[]).map((a) => (
                        <option key={a} value={a}>
                          {ACTION_LABELS[a]}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900">
                    <tr>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Value / column</th>
                      <th className="px-3 py-2">Where</th>
                      <th className="px-3 py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {colFindings.map((c, i) => (
                      <tr key={`c${i}`}>
                        <td className="px-3 py-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeColor[c.type] ?? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"}`}>
                            {TYPE_LABELS[c.type]}
                          </span>
                          {c.minors ? (
                            <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900 dark:text-red-300">
                              {c.minors} minor{c.minors > 1 ? "s" : ""}
                            </span>
                          ) : null}
                        </td>
                        <td className="max-w-56 truncate px-3 py-2 font-mono text-xs">
                          {c.column} <span className="text-slate-400">({c.samples[0]}…)</span>
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          column · {c.sheet}
                        </td>
                        <td className="px-3 py-2">
                          <select
                            className={select}
                            value={colActions[i]}
                            onChange={(e) =>
                              setColActions((p) => p.map((x, j) => (j === i ? (e.target.value as Action) : x)))
                            }
                          >
                            {(Object.keys(ACTION_LABELS) as Action[]).map((a) => (
                              <option key={a} value={a}>
                                {ACTION_LABELS[a]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {spanFindings.map((f, i) => (
                      <tr key={`s${i}`}>
                        <td className="px-3 py-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeColor[f.type] ?? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"}`}>
                            {TYPE_LABELS[f.type]}
                          </span>
                        </td>
                        <td className="max-w-56 truncate px-3 py-2 font-mono text-xs">{f.value}</td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          char {f.start} · {Math.round(f.confidence * 100)}%
                        </td>
                        <td className="px-3 py-2">
                          <select
                            className={select}
                            value={spanActions[i]}
                            onChange={(e) =>
                              setSpanActions((p) => p.map((x, j) => (j === i ? (e.target.value as Action) : x)))
                            }
                          >
                            {(Object.keys(ACTION_LABELS) as Action[]).map((a) => (
                              <option key={a} value={a}>
                                {ACTION_LABELS[a]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <Button onClick={sanitize} disabled={busy}>
            {busy ? "Sanitizing…" : totalFindings === 0 ? "Generate audit report" : "Sanitize & download"}
          </Button>
        </>
      )}

      {result && (
        <div className="space-y-4">
          <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
            ✅ Done — {result.changed} value{result.changed === 1 ? "" : "s"} sanitized. Nothing
            left your device.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => downloadBlob(result.blob, result.fileName, result.mime)}>
              ⬇ Sanitized file
            </Button>
            {pro ? (
              <Button
                variant="secondary"
                onClick={() =>
                  downloadBlob(
                    new TextEncoder().encode(JSON.stringify(result.report, null, 2)),
                    "dpdp-audit-report.json",
                    "application/json"
                  )
                }
              >
                Audit report (JSON)
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setShowUnlock(true)}>
                🔐 Audit report (Pro)
              </Button>
            )}
            {result.mapping && (
              <Button
                variant="secondary"
                onClick={() =>
                  downloadBlob(
                    new TextEncoder().encode(
                      JSON.stringify(
                        {
                          warning:
                            "KEEP PRIVATE. Never upload this mapping to an AI service — it reverses the pseudonyms.",
                          mapping: result.mapping,
                        },
                        null,
                        2
                      )
                    ),
                    "hash-mapping.json",
                    "application/json"
                  )
                }
              >
                Hash mapping (keep private)
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              Check another file
            </Button>
          </div>
          {!pro && showUnlock && (
            <UnlockPanel
              feature="DPDP audit report"
              bullets={[
                "Download the audit report mapping each finding to its DPDP Act provision",
                "Evidence of your s.8(5) reasonable-safeguards work, file by file",
                "One-time key, works in this browser for good",
              ]}
              activate={activate}
              checking={checking}
            />
          )}
          <p className="text-xs text-slate-400">
            The audit report maps each finding to the DPDP Act provision it concerns — useful
            evidence of your s.8(5) safeguards. Automated checks are not exhaustive and this is not
            legal advice.
          </p>
        </div>
      )}
    </div>
  );
}

function wbToTables(
  XLSX: typeof import("xlsx"),
  wb: import("xlsx").WorkBook
): TableData[] {
  return wb.SheetNames.map((sheet) => {
    const aoa = XLSX.utils.sheet_to_json<string[]>(wb.Sheets[sheet], {
      header: 1,
      raw: false,
      defval: "",
    });
    const headers = (aoa[0] ?? []).map(String);
    return { sheet, headers, rows: aoa.slice(1).map((r) => r.map(String)) };
  });
}
