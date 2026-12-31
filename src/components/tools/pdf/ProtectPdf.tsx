"use client";

import { useState } from "react";
import { Button, ErrorBox, FileDrop, Label, TextInput } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

export default function ProtectPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const protect = async () => {
    if (!file || !password) return;
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib-plus-encrypt");
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      await doc.encrypt({ userPassword: password, ownerPassword: password });
      const bytes = await doc.save();
      downloadBlob(bytes, file.name.replace(/\.pdf$/i, "") + "-protected.pdf", "application/pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf" onFiles={(f) => setFile(f[0])} />
      {file && (
        <>
          <p className="text-sm text-slate-500">
            <strong>{file.name}</strong>
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="space-y-1">
              <Label>Password</Label>
              <TextInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-64"
              />
            </div>
            <div className="space-y-1">
              <Label>Confirm password</Label>
              <TextInput
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
          <ErrorBox>{error}</ErrorBox>
          <Button onClick={protect} disabled={busy || !password}>
            {busy ? "Encrypting…" : "Protect & download"}
          </Button>
          <p className="text-xs text-slate-400">
            The PDF is encrypted on your device — the password is never sent anywhere, so there is
            no way to recover it if you forget it. Keep it safe.
          </p>
        </>
      )}
    </div>
  );
}
