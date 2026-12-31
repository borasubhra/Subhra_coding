"use client";

import { useEffect, useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { Button, CopyButton, Textarea } from "@/components/ui";
import { downloadBlob } from "@/lib/download";

const SAMPLE = `# Hello Markdown

Write on the **left**, preview on the *right*.

- Lists
- [Links](https://example.com)
- \`inline code\`

> Blockquotes too.
`;

export default function MarkdownPreview() {
  const [md, setMd] = useState(SAMPLE);

  const raw = useMemo(() => {
    try {
      return marked.parse(md, { async: false }) as string;
    } catch {
      return "";
    }
  }, [md]);
  // Sanitize the live preview so pasted markdown can't run scripts; the
  // downloaded HTML uses the same sanitized output.
  const [html, setHtml] = useState("");
  useEffect(() => setHtml(DOMPurify.sanitize(raw)), [raw]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Textarea rows={16} value={md} onChange={(e) => setMd(e.target.value)} />
        <div
          className="prose prose-slate max-h-[26rem] min-h-[10rem] overflow-auto rounded-lg border border-slate-200 p-4 dark:prose-invert dark:border-slate-700 [&_a]:text-indigo-600 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:text-sm dark:[&_code]:bg-slate-800 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            const doc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Document</title>
<style>
body{max-width:720px;margin:2rem auto;padding:0 1rem;font-family:system-ui,sans-serif;line-height:1.6;color:#1e293b}
code{background:#f1f5f9;padding:.1em .35em;border-radius:4px;font-size:.92em}
pre{background:#f1f5f9;padding:1em;border-radius:8px;overflow:auto}
pre code{background:none;padding:0}
blockquote{border-left:4px solid #cbd5e1;margin-left:0;padding-left:1em;color:#475569}
img{max-width:100%}
table{border-collapse:collapse}
td,th{border:1px solid #cbd5e1;padding:.4em .7em}
a{color:#4f46e5}
</style>
</head>
<body>
${html}
</body>
</html>`;
            downloadBlob(new TextEncoder().encode(doc), "document.html", "text/html");
          }}
        >
          Download .html
        </Button>
        <CopyButton text={html} label="Copy HTML" />
      </div>
    </div>
  );
}
