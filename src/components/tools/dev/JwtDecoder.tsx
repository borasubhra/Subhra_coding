"use client";

import { useState } from "react";
import { CopyButton, ErrorBox, Textarea } from "@/components/ui";

function b64urlDecode(seg: string): string {
  const pad = seg.length % 4 === 0 ? "" : "=".repeat(4 - (seg.length % 4));
  const b64 = seg.replaceAll("-", "+").replaceAll("_", "/") + pad;
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

interface Decoded {
  header: string;
  payload: string;
  claims: Record<string, unknown>;
}

export default function JwtDecoder() {
  const [input, setInput] = useState("");
  const [decoded, setDecoded] = useState<Decoded | null>(null);
  const [error, setError] = useState("");

  const decode = (val: string) => {
    setInput(val);
    setError("");
    setDecoded(null);
    const token = val.trim();
    if (!token) return;
    const parts = token.split(".");
    if (parts.length < 2) {
      setError("A JWT has three dot-separated parts: header.payload.signature");
      return;
    }
    try {
      const header = JSON.parse(b64urlDecode(parts[0]));
      const claims = JSON.parse(b64urlDecode(parts[1]));
      setDecoded({
        header: JSON.stringify(header, null, 2),
        payload: JSON.stringify(claims, null, 2),
        claims,
      });
    } catch {
      setError("Could not decode — is this a valid JWT?");
    }
  };

  const ts = (v: unknown) =>
    typeof v === "number" ? new Date(v * 1000).toLocaleString() : null;

  const exp = decoded?.claims.exp as number | undefined;
  const expired = exp !== undefined && exp * 1000 < Date.now();

  return (
    <div className="space-y-4">
      <Textarea
        rows={5}
        value={input}
        onChange={(e) => decode(e.target.value)}
        placeholder="Paste a JWT (eyJhbGciOi…)"
      />
      <ErrorBox>{error}</ErrorBox>
      {decoded && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="font-semibold">Header</h3>
            <Textarea rows={6} readOnly value={decoded.header} />
            <CopyButton text={decoded.header} />
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">Payload</h3>
            <Textarea rows={6} readOnly value={decoded.payload} />
            <CopyButton text={decoded.payload} />
          </div>
          <div className="md:col-span-2 space-y-1 text-sm">
            {exp !== undefined && (
              <p>
                <strong>exp:</strong> {ts(exp)}{" "}
                {expired ? (
                  <span className="font-medium text-red-600">— expired</span>
                ) : (
                  <span className="font-medium text-emerald-600">— valid</span>
                )}
              </p>
            )}
            {decoded.claims.iat !== undefined && (
              <p>
                <strong>iat:</strong> {ts(decoded.claims.iat)}
              </p>
            )}
            {decoded.claims.nbf !== undefined && (
              <p>
                <strong>nbf:</strong> {ts(decoded.claims.nbf)}
              </p>
            )}
            <p className="text-slate-500">
              Signature is not verified — that requires the signing key.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
