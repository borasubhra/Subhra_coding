"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorBox, Textarea } from "@/components/ui";

export default function UrlTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"component" | "full">("component");

  const encode = () => {
    setError("");
    setOutput(mode === "component" ? encodeURIComponent(input) : encodeURI(input));
  };
  const decode = () => {
    setError("");
    try {
      setOutput(mode === "component" ? decodeURIComponent(input) : decodeURI(input));
    } catch {
      setError("Not a valid percent-encoded string.");
    }
  };

  return (
    <div className="space-y-4">
      <Textarea
        rows={5}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste text or a URL…"
      />
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          <Button onClick={encode} disabled={!input}>
            Encode
          </Button>
          <Button variant="secondary" onClick={decode} disabled={!input}>
            Decode
          </Button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            checked={mode === "component"}
            onChange={() => setMode("component")}
          />
          Component (encodes &amp; ? / #)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" checked={mode === "full"} onChange={() => setMode("full")} />
          Full URL (keeps structure)
        </label>
      </div>
      <ErrorBox>{error}</ErrorBox>
      {output && (
        <div className="space-y-2">
          <Textarea rows={5} readOnly value={output} />
          <CopyButton text={output} />
        </div>
      )}
    </div>
  );
}
