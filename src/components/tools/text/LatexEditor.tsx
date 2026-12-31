"use client";

import { useEffect, useRef, useState } from "react";
import { Button, CopyButton, ErrorBox, Label, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const SAMPLE = String.raw`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`;

interface MathJaxLike {
  startup: { promise: Promise<void> };
  tex2svg: (tex: string, opts?: { display?: boolean }) => HTMLElement;
  texReset?: () => void;
}

declare global {
  interface Window {
    MathJax?: unknown;
  }
}

let loader: Promise<MathJaxLike> | null = null;
function loadMathJax(): Promise<MathJaxLike> {
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      window.MathJax = {
        startup: { typeset: false },
        svg: { fontCache: "local" },
      };
      const s = document.createElement("script");
      s.src = "/mathjax/tex-svg.js";
      s.async = true;
      s.onload = async () => {
        const mj = window.MathJax as MathJaxLike;
        await mj.startup.promise;
        resolve(mj);
      };
      s.onerror = () => reject(new Error("Could not load the math engine."));
      document.head.appendChild(s);
    });
  }
  return loader;
}

export default function LatexEditor() {
  const [tex, setTex] = useState(SAMPLE);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    let alive = true;
    loadMathJax()
      .then(() => alive && setReady(true))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(async () => {
      try {
        const mj = await loadMathJax();
        mj.texReset?.();
        const node = mj.tex2svg(tex, { display: true });
        const svg = node.querySelector("svg");
        if (!svg) throw new Error("Could not render this expression.");
        const err = svg.querySelector('[data-mml-node="merror"], [data-mjx-error]');
        setError(err ? (err.getAttribute("data-mjx-error") ?? err.getAttribute("title") ?? "Syntax error in the LaTeX expression.") : "");
        svgRef.current = svg as SVGSVGElement;
        if (previewRef.current) {
          previewRef.current.innerHTML = "";
          previewRef.current.appendChild(svg);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    }, 250);
    return () => clearTimeout(t);
  }, [tex, ready]);

  const svgString = () => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    return new XMLSerializer().serializeToString(clone);
  };

  const downloadSvg = () => {
    const s = svgString();
    if (s) downloadBlob(new TextEncoder().encode(s), "equation.svg", "image/svg+xml");
  };

  const downloadPng = async (transparent: boolean) => {
    const svg = svgRef.current;
    const s = svgString();
    if (!svg || !s) return;
    const rect = svg.getBoundingClientRect();
    const scale = 4;
    const w = Math.max(1, Math.ceil(rect.width * scale));
    const h = Math.max(1, Math.ceil(rect.height * scale));
    const img = new Image();
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => rej(new Error("Could not rasterize the SVG."));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    if (!transparent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);
    const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), "image/png"));
    downloadBlob(new Uint8Array(await blob.arrayBuffer()), "equation.png", "image/png");
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>LaTeX expression</Label>
        <Textarea rows={5} value={tex} onChange={(e) => setTex(e.target.value)} spellCheck={false} />
      </div>
      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
        {["\\frac{a}{b}", "\\sqrt{x}", "x^{2}", "x_{i}", "\\sum_{i=1}^{n}", "\\int_{0}^{\\infty}", "\\alpha \\beta \\pi", "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}"].map(
          (snip) => (
            <button
              key={snip}
              onClick={() => setTex((t) => (t ? t + " " + snip : snip))}
              className="rounded-full border border-slate-200 px-2 py-1 font-mono hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700"
            >
              {snip}
            </button>
          )
        )}
      </div>
      <div className="space-y-1">
        <Label>Preview</Label>
        <div
          ref={previewRef}
          className="flex min-h-28 items-center justify-center overflow-auto rounded-lg border border-slate-200 bg-white p-6 text-xl dark:border-slate-700 dark:bg-slate-950 dark:[&_svg]:fill-white dark:[&_svg]:text-white"
        >
          {!ready && <span className="text-sm text-slate-400">Loading math engine…</span>}
        </div>
      </div>
      <ErrorBox>{error}</ErrorBox>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => downloadPng(false)} disabled={!ready}>
          Download PNG
        </Button>
        <Button variant="secondary" onClick={() => downloadPng(true)} disabled={!ready}>
          PNG (transparent)
        </Button>
        <Button variant="secondary" onClick={downloadSvg} disabled={!ready}>
          Download SVG
        </Button>
        <CopyButton text={tex} label="Copy LaTeX" />
      </div>
      <p className="text-xs text-slate-400">
        Rendered by MathJax running in your browser — nothing is sent anywhere. PNG exports at 4×
        resolution, crisp enough for documents and slides; SVG stays sharp at any size.
      </p>
    </div>
  );
}
