"use client";

import { useEffect, useState } from "react";
import { Button, ErrorBox, Label, Textarea, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";
import { generateInvoiceNotes, polishDescription } from "@/lib/smart";

interface Item {
  description: string;
  qty: number;
  rate: number;
}

const CURRENCIES = [
  { symbol: "$", label: "USD $" },
  { symbol: "€", label: "EUR €" },
  { symbol: "£", label: "GBP £" },
  { symbol: "Rs. ", label: "INR Rs." },
  { symbol: "¥", label: "JPY ¥" },
] as const;

const STORAGE_KEY = "invoice-generator-seller";

export default function InvoiceGenerator() {
  const [seller, setSeller] = useState("");
  const [client, setClient] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("INV-001");
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate((v) => v || new Date().toISOString().slice(0, 10));
  }, []);
  const [dueDate, setDueDate] = useState("");
  const [currency, setCurrency] = useState<string>("$");
  const [items, setItems] = useState<Item[]>([{ description: "", qty: 1, rate: 0 }]);
  const [taxPct, setTaxPct] = useState(0);
  const [discountPct, setDiscountPct] = useState(0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Remember the seller block locally (device-only convenience)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setSeller(saved);
  }, []);
  useEffect(() => {
    if (seller) localStorage.setItem(STORAGE_KEY, seller);
  }, [seller]);

  const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
  const discount = subtotal * (discountPct / 100);
  const tax = (subtotal - discount) * (taxPct / 100);
  const total = subtotal - discount + tax;

  const money = (v: number) =>
    `${currency}${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const setItem = (i: number, patch: Partial<Item>) =>
    setItems((prev) => prev.map((it, j) => (j === i ? { ...it, ...patch } : it)));

  const generate = async () => {
    setBusy(true);
    setError("");
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const page = doc.addPage([595.28, 841.89]); // A4
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const { width } = page.getSize();
      const margin = 50;
      let y = 780;
      const gray = rgb(0.45, 0.45, 0.45);
      const dark = rgb(0.1, 0.1, 0.15);
      const sanitize = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
      const text = (
        s: string,
        opts: { x?: number; size?: number; bold?: boolean; color?: ReturnType<typeof rgb>; right?: boolean }
      ) => {
        const f = opts.bold ? bold : font;
        const size = opts.size ?? 10;
        const clean = sanitize(s);
        const x = opts.right
          ? width - margin - f.widthOfTextAtSize(clean, size)
          : (opts.x ?? margin);
        page.drawText(clean, { x, y, size, font: f, color: opts.color ?? dark });
      };

      text("INVOICE", { size: 26, bold: true });
      text(`# ${invoiceNo}`, { right: true, size: 12, color: gray });
      y -= 18;
      text(`Date: ${date}`, { right: true, size: 10, color: gray });
      if (dueDate) {
        y -= 14;
        text(`Due: ${dueDate}`, { right: true, size: 10, color: gray });
      }
      y -= 36;

      const sellerLines = seller.split("\n").filter(Boolean);
      const clientLines = client.split("\n").filter(Boolean);
      text("From", { size: 9, color: gray, bold: true });
      text("Bill To", { x: width / 2, size: 9, color: gray, bold: true });
      y -= 14;
      const blockLines = Math.max(sellerLines.length, clientLines.length, 1);
      for (let i = 0; i < blockLines; i++) {
        if (sellerLines[i]) text(sellerLines[i], { size: 10, bold: i === 0 });
        if (clientLines[i]) text(clientLines[i], { x: width / 2, size: 10, bold: i === 0 });
        y -= 14;
      }
      y -= 16;

      // Table header
      page.drawRectangle({ x: margin, y: y - 4, width: width - margin * 2, height: 20, color: rgb(0.93, 0.94, 0.98) });
      text("Description", { x: margin + 6, size: 9, bold: true });
      text("Qty", { x: width - margin - 180, size: 9, bold: true });
      text("Rate", { x: width - margin - 120, size: 9, bold: true });
      text("Amount", { right: true, size: 9, bold: true });
      y -= 22;

      for (const it of items.filter((i) => i.description.trim())) {
        text(it.description.slice(0, 60), { x: margin + 6, size: 10 });
        text(String(it.qty), { x: width - margin - 180, size: 10 });
        text(money(it.rate), { x: width - margin - 120, size: 10 });
        text(money(it.qty * it.rate), { right: true, size: 10 });
        y -= 16;
        if (y < 160) break; // single-page v1
      }
      y -= 10;
      page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 0.5, color: gray });
      y -= 18;

      text("Subtotal", { x: width - margin - 180, size: 10, color: gray });
      text(money(subtotal), { right: true, size: 10 });
      if (discountPct > 0) {
        y -= 14;
        text(`Discount (${discountPct}%)`, { x: width - margin - 180, size: 10, color: gray });
        text(`-${money(discount)}`, { right: true, size: 10 });
      }
      if (taxPct > 0) {
        y -= 14;
        text(`Tax (${taxPct}%)`, { x: width - margin - 180, size: 10, color: gray });
        text(money(tax), { right: true, size: 10 });
      }
      y -= 18;
      text("Total", { x: width - margin - 180, size: 13, bold: true });
      text(money(total), { right: true, size: 13, bold: true });

      if (notes.trim()) {
        y -= 40;
        text("Notes", { size: 9, color: gray, bold: true });
        y -= 13;
        for (const line of notes.split("\n").slice(0, 5)) {
          text(line, { size: 9, color: gray });
          y -= 12;
        }
      }

      downloadBlob(await doc.save(), `${invoiceNo || "invoice"}.pdf`, "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>From (your business — one line each: name, address, email…)</Label>
          <Textarea rows={4} value={seller} onChange={(e) => setSeller(e.target.value)} className="!font-sans" placeholder={"Acme Studio\n12 Main Street\nhello@acme.com"} />
        </div>
        <div className="space-y-1">
          <Label>Bill to (client)</Label>
          <Textarea rows={4} value={client} onChange={(e) => setClient(e.target.value)} className="!font-sans" placeholder={"Client Name\nClient address"} />
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Invoice #</Label>
          <TextInput value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-32" />
        </div>
        <div className="space-y-1">
          <Label>Date</Label>
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>Due date</Label>
          <TextInput type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>Currency</Label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {CURRENCIES.map((c) => (
              <option key={c.label} value={c.symbol}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Line items</Label>
        {items.map((it, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <TextInput
              value={it.description}
              onChange={(e) => setItem(i, { description: e.target.value })}
              placeholder="Description of work or product"
              className="min-w-48 flex-1"
            />
            <TextInput
              type="number"
              min={0}
              value={it.qty || ""}
              onChange={(e) => setItem(i, { qty: Number(e.target.value) })}
              placeholder="Qty"
              className="w-20"
            />
            <TextInput
              type="number"
              min={0}
              step="0.01"
              value={it.rate || ""}
              onChange={(e) => setItem(i, { rate: Number(e.target.value) })}
              placeholder="Rate"
              className="w-28"
            />
            <span className="w-24 text-right text-sm text-slate-500">{money(it.qty * it.rate)}</span>
            <Button variant="ghost" onClick={() => setItems((p) => p.filter((_, j) => j !== i))} disabled={items.length === 1}>
              ✕
            </Button>
          </div>
        ))}
        <Button variant="secondary" onClick={() => setItems((p) => [...p, { description: "", qty: 1, rate: 0 }])}>
          + Add item
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Tax %</Label>
          <TextInput type="number" min={0} max={100} value={taxPct || ""} onChange={(e) => setTaxPct(Number(e.target.value))} className="w-24" />
        </div>
        <div className="space-y-1">
          <Label>Discount %</Label>
          <TextInput type="number" min={0} max={100} value={discountPct || ""} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-24" />
        </div>
        <div className="ml-auto rounded-lg bg-slate-50 px-4 py-2 text-right dark:bg-slate-900">
          <div className="text-xs text-slate-500">Total</div>
          <div className="text-xl font-bold">{money(total)}</div>
        </div>
      </div>

      <div className="space-y-1">
        <Label>Notes / payment details (optional)</Label>
        <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="!font-sans" placeholder="Bank details, payment terms, thank-you note…" />
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            variant="secondary"
            onClick={() => {
              const days = dueDate && date ? Math.max(1, Math.round((new Date(dueDate).getTime() - new Date(date).getTime()) / 86400000)) : 15;
              setNotes(generateInvoiceNotes({ dueDays: days, upi: currency === "₹", businessName: seller.split("\n")[0] }));
            }}
          >
            ✨ Write notes &amp; terms
          </Button>
          <Button
            variant="secondary"
            onClick={() => setItems((p) => p.map((it) => ({ ...it, description: polishDescription(it.description) })))}
          >
            ✨ Tidy item descriptions
          </Button>
        </div>
      </div>

      <ErrorBox>{error}</ErrorBox>
      <Button onClick={generate} disabled={busy || subtotal === 0}>
        {busy ? "Generating…" : "Download invoice PDF"}
      </Button>
      <p className="text-xs text-slate-400">
        Your business details are remembered only in this browser (localStorage) — nothing is sent
        to any server.
      </p>
    </div>
  );
}
