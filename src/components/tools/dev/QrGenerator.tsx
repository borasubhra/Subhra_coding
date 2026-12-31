"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button, Label, Textarea, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

type Mode = "text" | "wifi";

export default function QrGenerator() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("https://example.com");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [size, setSize] = useState(300);
  const [ecl, setEcl] = useState<"L" | "M" | "Q" | "H">("M");
  const [dataUrl, setDataUrl] = useState("");
  const [svg, setSvg] = useState("");

  const payload =
    mode === "text"
      ? text
      : `WIFI:T:WPA;S:${ssid.replace(/([\\;,:"])/g, "\\$1")};P:${password.replace(/([\\;,:"])/g, "\\$1")};;`;

  useEffect(() => {
    if (!payload.trim()) {
      setDataUrl("");
      setSvg("");
      return;
    }
    QRCode.toDataURL(payload, { width: size, errorCorrectionLevel: ecl, margin: 2 })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
    QRCode.toString(payload, { type: "svg", errorCorrectionLevel: ecl, margin: 2 })
      .then(setSvg)
      .catch(() => setSvg(""));
  }, [payload, size, ecl]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button variant={mode === "text" ? "primary" : "secondary"} onClick={() => setMode("text")}>
          URL / Text
        </Button>
        <Button variant={mode === "wifi" ? "primary" : "secondary"} onClick={() => setMode("wifi")}>
          Wi-Fi
        </Button>
      </div>
      {mode === "text" ? (
        <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label>Network name (SSID)</Label>
            <TextInput value={ssid} onChange={(e) => setSsid(e.target.value)} className="w-full" />
          </div>
          <div className="space-y-1">
            <Label>Password</Label>
            <TextInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full"
            />
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label>Size: {size}px</Label>
          <input
            type="range"
            min={100}
            max={1000}
            step={50}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
        </div>
        <div className="space-y-1">
          <Label>Error correction</Label>
          <select
            value={ecl}
            onChange={(e) => setEcl(e.target.value as typeof ecl)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="L">L — smallest</option>
            <option value="M">M — balanced</option>
            <option value="Q">Q — robust</option>
            <option value="H">H — max (logo-safe)</option>
          </select>
        </div>
      </div>
      {dataUrl && (
        <div className="space-y-3">
          <div className="inline-block rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl} alt="Generated QR code" width={Math.min(size, 300)} />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                const blob = await (await fetch(dataUrl)).blob();
                downloadBlob(blob, "qr-code.png");
              }}
            >
              Download PNG
            </Button>
            <Button
              variant="secondary"
              onClick={() => downloadBlob(svg, "qr-code.svg", "image/svg+xml")}
              disabled={!svg}
            >
              Download SVG
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
