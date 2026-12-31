"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, FileDrop, Textarea } from "@/components/ui";

function encodeUnicode(str: string): string {
  return btoa(String.fromCharCode(...new TextEncoder().encode(str)));
}
function decodeUnicode(b64: string): string {
  const bytes = Uint8Array.from(atob(b64.trim()), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function Base64Tool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const encode = () => {
    setError("");
    try {
      setOutput(encodeUnicode(input));
    } catch (e) {
      setError(String(e));
    }
  };
  const decode = () => {
    setError("");
    try {
      setOutput(decodeUnicode(input));
    } catch {
      setError("Not valid Base64.");
    }
  };

  const onFile = (files: File[]) => {
    const f = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      setOutput(reader.result as string); // data URI
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-4">
      <Textarea
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste text or Base64 here…"
      />
      <div className="flex gap-2">
        <Button onClick={encode} disabled={!input}>
          Encode →
        </Button>
        <Button variant="secondary" onClick={decode} disabled={!input}>
          ← Decode
        </Button>
      </div>
      <div className="text-sm text-slate-500">Or convert a file to a Base64 data URI:</div>
      <FileDrop onFiles={onFile} />
      <ErrorBox>{error}</ErrorBox>
      {output && (
        <div className="space-y-2">
          <Textarea rows={6} readOnly value={output} />
          <CopyButton text={output} />
        </div>
      )}
    </div>
  );
}
