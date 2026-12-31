"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

/* ------------------------------------------------------------------ types */

interface PageState {
  /** index in the original document (0-based) */
  orig: number;
  /** extra rotation we applied, degrees clockwise (0/90/180/270) */
  rot: number;
  thumb?: string; // dataURL
  w1: number; // viewport width at scale 1, rotation 0
  h1: number;
}

interface Annot {
  id: number;
  kind: "text" | "img";
  /** coords in scale-1 viewport space at the rotation the page had when placed */
  x: number;
  y: number;
  placedRot: number;
  // text
  text?: string;
  size?: number;
  color?: string;
  // img (signature)
  dataUrl?: string;
  w?: number; // display width in scale-1 units
  h?: number;
}

type PdfJs = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfJs> | null = null;
async function getPdfjs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((m) => {
      m.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      return m;
    });
  }
  return pdfjsPromise;
}

/* ------------------------------------------------------------------ component */

export default function PdfEditor() {
  const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState("document.pdf");
  const [pages, setPages] = useState<PageState[]>([]);
  const [annots, setAnnots] = useState<Record<number, Annot[]>>({}); // key: orig index
  const [tab, setTab] = useState<"organize" | "annotate">("organize");
  const [current, setCurrent] = useState(0); // index into pages[] for annotate view
  const [selected, setSelected] = useState<number | null>(null); // annot id
  const [placing, setPlacing] = useState<"text" | "img" | null>(null);
  const [pendingSig, setPendingSig] = useState<string | null>(null);
  const [sigOpen, setSigOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const docRef = useRef<import("pdfjs-dist").PDFDocumentProxy | null>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [viewScale, setViewScale] = useState(1);
  const nextId = useRef(1);
  const dragRef = useRef<{ id: number; dx: number; dy: number } | null>(null);

  /* ---------------------------------------------------------------- load */

  const onFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError("");
    setBusy(true);
    setStatus("Reading PDF…");
    try {
      const bytes = await f.arrayBuffer();
      const pdfjs = await getPdfjs();
      const doc = await pdfjs.getDocument({ data: bytes.slice(0) }).promise;
      docRef.current = doc;
      setFileBytes(bytes);
      setFileName(f.name);
      setAnnots({});
      setTab("organize");
      setCurrent(0);
      const list: PageState[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        setStatus(`Rendering page ${i} of ${doc.numPages}…`);
        const page = await doc.getPage(i);
        const v1 = page.getViewport({ scale: 1 });
        const scale = 150 / v1.width;
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(vp.width);
        canvas.height = Math.ceil(vp.height);
        await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
        list.push({ orig: i - 1, rot: 0, thumb: canvas.toDataURL("image/jpeg", 0.7), w1: v1.width, h1: v1.height });
      }
      setPages(list);
      setStatus("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("");
    } finally {
      setBusy(false);
    }
  };

  /* ---------------------------------------------------------------- organize ops */

  const move = (i: number, dir: -1 | 1) =>
    setPages((p) => {
      const j = i + dir;
      if (j < 0 || j >= p.length) return p;
      const copy = [...p];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const rotate = (i: number) =>
    setPages((p) => p.map((pg, k) => (k === i ? { ...pg, rot: (pg.rot + 90) % 360 } : pg)));

  const remove = (i: number) =>
    setPages((p) => {
      const copy = p.filter((_, k) => k !== i);
      if (current >= copy.length) setCurrent(Math.max(0, copy.length - 1));
      return copy;
    });

  /* ---------------------------------------------------------------- annotate view */

  const renderCurrent = useCallback(async () => {
    const doc = docRef.current;
    const canvas = viewRef.current;
    const pg = pages[current];
    if (!doc || !canvas || !pg) return;
    const page = await doc.getPage(pg.orig + 1);
    const base = page.getViewport({ scale: 1, rotation: (page.rotate + pg.rot) % 360 });
    const maxW = Math.min(wrapRef.current?.clientWidth ?? 700, 700);
    const scale = maxW / base.width;
    setViewScale(scale);
    const vp = page.getViewport({ scale, rotation: (page.rotate + pg.rot) % 360 });
    canvas.width = Math.ceil(vp.width);
    canvas.height = Math.ceil(vp.height);
    canvas.style.width = `${Math.ceil(vp.width)}px`;
    canvas.style.height = `${Math.ceil(vp.height)}px`;
    await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
  }, [pages, current]);

  useEffect(() => {
    if (tab === "annotate") void renderCurrent();
  }, [tab, renderCurrent]);

  const pageAnnots = pages[current] ? (annots[pages[current].orig] ?? []) : [];

  const addAnnotAt = (e: React.MouseEvent) => {
    if (!placing || !pages[current]) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (e.clientX - rect.left) / viewScale;
    const y = (e.clientY - rect.top) / viewScale;
    const pg = pages[current];
    const id = nextId.current++;
    const a: Annot =
      placing === "text"
        ? { id, kind: "text", x, y, placedRot: pg.rot, text: "Edit me", size: 16, color: "#111111" }
        : (() => {
            const img = new Image();
            img.src = pendingSig!;
            const w = 180;
            return { id, kind: "img" as const, x, y, placedRot: pg.rot, dataUrl: pendingSig!, w, h: w * 0.4 };
          })();
    setAnnots((m) => ({ ...m, [pg.orig]: [...(m[pg.orig] ?? []), a] }));
    setSelected(id);
    setPlacing(null);
    setPendingSig(null);
  };

  const updateAnnot = (id: number, patch: Partial<Annot>) => {
    const pg = pages[current];
    if (!pg) return;
    setAnnots((m) => ({
      ...m,
      [pg.orig]: (m[pg.orig] ?? []).map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const deleteAnnot = (id: number) => {
    const pg = pages[current];
    if (!pg) return;
    setAnnots((m) => ({ ...m, [pg.orig]: (m[pg.orig] ?? []).filter((a) => a.id !== id) }));
    setSelected(null);
  };

  const onDrag = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const rect = wrapRef.current!.getBoundingClientRect();
    updateAnnot(d.id, {
      x: (e.clientX - rect.left) / viewScale - d.dx,
      y: (e.clientY - rect.top) / viewScale - d.dy,
    });
  };

  /* ---------------------------------------------------------------- export */

  const exportPdf = async () => {
    if (!fileBytes || pages.length === 0) return;
    setBusy(true);
    setError("");
    setStatus("Building PDF…");
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = await import("pdf-lib");
      const pdfjs = await getPdfjs();
      const srcView = await pdfjs.getDocument({ data: fileBytes.slice(0) }).promise;
      const src = await PDFDocument.load(fileBytes);
      const out = await PDFDocument.create();
      const font = await out.embedFont(StandardFonts.Helvetica);
      const copied = await out.copyPages(src, pages.map((p) => p.orig));

      for (let i = 0; i < pages.length; i++) {
        const st = pages[i];
        const page = copied[i];
        const baseRot = page.getRotation().angle;
        const eff = (((baseRot + st.rot) % 360) + 360) % 360;
        if (st.rot !== 0) page.setRotation(degrees(eff));
        out.addPage(page);

        const list = annots[st.orig] ?? [];
        if (list.length === 0) continue;
        const jsPage = await srcView.getPage(st.orig + 1);
        for (const a of list) {
          const vp = jsPage.getViewport({ scale: 1, rotation: (jsPage.rotate + a.placedRot) % 360 });
          const rotWhenPlaced = (((baseRot + a.placedRot) % 360) + 360) % 360;
          if (a.kind === "text" && a.text) {
            const [px, py] = vp.convertToPdfPoint(a.x, a.y + (a.size ?? 16));
            const hex = (a.color ?? "#111111").replace("#", "");
            const col = rgb(
              parseInt(hex.slice(0, 2), 16) / 255,
              parseInt(hex.slice(2, 4), 16) / 255,
              parseInt(hex.slice(4, 6), 16) / 255
            );
            const safe = a.text.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
            page.drawText(safe, {
              x: px,
              y: py,
              size: a.size ?? 16,
              font,
              color: col,
              rotate: degrees(rotWhenPlaced),
            });
          } else if (a.kind === "img" && a.dataUrl) {
            const png = await out.embedPng(a.dataUrl);
            const w = a.w ?? 180;
            const h = a.h ?? w * 0.4;
            const [px, py] = vp.convertToPdfPoint(a.x, a.y + h);
            page.drawImage(png, { x: px, y: py, width: w, height: h, rotate: degrees(rotWhenPlaced) });
          }
        }
      }
      const bytes = await out.save();
      downloadBlob(bytes, fileName.replace(/\.pdf$/i, "") + "-edited.pdf", "application/pdf");
      setStatus("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("");
    } finally {
      setBusy(false);
    }
  };

  /* ---------------------------------------------------------------- render */

  if (!fileBytes) {
    return (
      <div className="space-y-4">
        <FileDrop accept="application/pdf,.pdf" onFiles={onFile} hint="Edited on your device — never uploaded" />
        {status && <p className="text-sm text-slate-500">{status}</p>}
        <ErrorBox>{error}</ErrorBox>
      </div>
    );
  }

  const sel = pageAnnots.find((a) => a.id === selected);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant={tab === "organize" ? "primary" : "secondary"} onClick={() => setTab("organize")}>
          1 · Organize pages
        </Button>
        <Button variant={tab === "annotate" ? "primary" : "secondary"} onClick={() => setTab("annotate")}>
          2 · Add text & signature
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" onClick={() => { setFileBytes(null); setPages([]); }}>
            ← Different file
          </Button>
          <Button onClick={exportPdf} disabled={busy || pages.length === 0}>
            {busy ? "Working…" : "Download edited PDF"}
          </Button>
        </div>
      </div>
      {status && <p className="text-sm text-slate-500">{status}</p>}
      <ErrorBox>{error}</ErrorBox>

      {tab === "organize" && (
        <>
          <p className="text-sm text-slate-500">
            Reorder, rotate or delete pages. Tip: rotate pages <em>before</em> adding text or
            signatures to them.
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((pg, i) => (
              <div key={`${pg.orig}-${i}`} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                <div className="flex items-center justify-center overflow-hidden rounded bg-slate-50 dark:bg-slate-900" style={{ height: 150 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pg.thumb}
                    alt={`Page ${i + 1}`}
                    style={{ transform: `rotate(${pg.rot}deg)`, maxHeight: pg.rot % 180 === 0 ? 146 : 100, maxWidth: pg.rot % 180 === 0 ? "100%" : 146 }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>#{i + 1}</span>
                  <span className="flex gap-1">
                    <button title="Move left" className="rounded px-1 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>←</button>
                    <button title="Move right" className="rounded px-1 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30" disabled={i === pages.length - 1} onClick={() => move(i, 1)}>→</button>
                    <button title="Rotate 90°" className="rounded px-1 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => rotate(i)}>↻</button>
                    <button title="Delete page" className="rounded px-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950" onClick={() => remove(i)}>✕</button>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "annotate" && pages.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Label>Page</Label>
            <select
              value={current}
              onChange={(e) => { setCurrent(Number(e.target.value)); setSelected(null); }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {pages.map((_, i) => (
                <option key={i} value={i}>{i + 1} of {pages.length}</option>
              ))}
            </select>
            <Button variant={placing === "text" ? "primary" : "secondary"} onClick={() => setPlacing(placing === "text" ? null : "text")}>
              + Text
            </Button>
            <Button variant="secondary" onClick={() => setSigOpen(true)}>+ Signature / drawing</Button>
            {placing && <span className="text-sm text-indigo-500">Click on the page to place it</span>}
          </div>

          {sel && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-2 text-sm dark:border-slate-700">
              {sel.kind === "text" ? (
                <>
                  <TextInput value={sel.text ?? ""} onChange={(e) => updateAnnot(sel.id, { text: e.target.value })} className="min-w-48 flex-1" />
                  <Label>Size</Label>
                  <input type="range" min={8} max={48} value={sel.size ?? 16} onChange={(e) => updateAnnot(sel.id, { size: Number(e.target.value) })} />
                  <input type="color" value={sel.color ?? "#111111"} onChange={(e) => updateAnnot(sel.id, { color: e.target.value })} />
                </>
              ) : (
                <>
                  <Label>Width</Label>
                  <input type="range" min={60} max={400} value={sel.w ?? 180} onChange={(e) => { const w = Number(e.target.value); updateAnnot(sel.id, { w, h: w * ((sel.h ?? 72) / (sel.w ?? 180)) }); }} />
                </>
              )}
              <Button variant="ghost" onClick={() => deleteAnnot(sel.id)}>Delete</Button>
            </div>
          )}

          <div
            ref={wrapRef}
            className="relative inline-block max-w-full overflow-hidden rounded-lg border border-slate-300 shadow-sm dark:border-slate-700"
            style={{ cursor: placing ? "crosshair" : "default", touchAction: "none" }}
            onClick={addAnnotAt}
            onPointerMove={onDrag}
            onPointerUp={() => (dragRef.current = null)}
          >
            <canvas ref={viewRef} className="block" />
            {pageAnnots.map((a) => (
              <div
                key={a.id}
                onClick={(e) => { e.stopPropagation(); setSelected(a.id); }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelected(a.id);
                  const rect = wrapRef.current!.getBoundingClientRect();
                  dragRef.current = {
                    id: a.id,
                    dx: (e.clientX - rect.left) / viewScale - a.x,
                    dy: (e.clientY - rect.top) / viewScale - a.y,
                  };
                }}
                className={`absolute select-none ${selected === a.id ? "outline outline-2 outline-indigo-500" : ""}`}
                style={{ left: a.x * viewScale, top: a.y * viewScale, cursor: "move" }}
              >
                {a.kind === "text" ? (
                  <span style={{ fontSize: (a.size ?? 16) * viewScale, color: a.color, fontFamily: "Helvetica, Arial, sans-serif", whiteSpace: "pre", lineHeight: 1 }}>
                    {a.text}
                  </span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.dataUrl} alt="signature" style={{ width: (a.w ?? 180) * viewScale, height: (a.h ?? 72) * viewScale }} draggable={false} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {sigOpen && (
        <SignaturePad
          onDone={(dataUrl) => {
            setSigOpen(false);
            if (dataUrl) {
              setPendingSig(dataUrl);
              setPlacing("img");
            }
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ signature pad */

function SignaturePad({ onDone }: { onDone: (dataUrl: string | null, ratio: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff00";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1e3a8a";
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => onDone(null, 0.4)}>
      <div className="rounded-xl bg-white p-4 shadow-xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <p className="mb-2 text-sm font-medium">Draw your signature</p>
        <canvas
          ref={ref}
          width={500}
          height={200}
          className="rounded-lg border border-dashed border-slate-300 bg-white dark:border-slate-600"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => {
            drawing.current = true;
            dirty.current = true;
            const ctx = ref.current!.getContext("2d")!;
            const [x, y] = pos(e);
            ctx.beginPath();
            ctx.moveTo(x, y);
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const ctx = ref.current!.getContext("2d")!;
            const [x, y] = pos(e);
            ctx.lineTo(x, y);
            ctx.stroke();
          }}
          onPointerUp={() => (drawing.current = false)}
        />
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => { ref.current!.getContext("2d")!.clearRect(0, 0, 500, 200); dirty.current = false; }}>
            Clear
          </Button>
          <Button variant="secondary" onClick={() => onDone(null, 0.4)}>Cancel</Button>
          <Button onClick={() => onDone(dirty.current ? ref.current!.toDataURL("image/png") : null, 0.4)}>
            Use signature
          </Button>
        </div>
      </div>
    </div>
  );
}
