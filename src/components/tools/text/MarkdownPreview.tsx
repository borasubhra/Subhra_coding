"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";
import { CopyButton, Textarea } from "@/components/ui";

const SAMPLE = `# Hello Markdown

Write on the **left**, preview on the *right*.

- Lists
- [Links](https://example.com)
- \`inline code\`

> Blockquotes too.
`;

export default function MarkdownPreview() {
  const [md, setMd] = useState(SAMPLE);

  const html = useMemo(() => {
    try {
      return marked.parse(md, { async: false }) as string;
    } catch {
      return "";
    }
  }, [md]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Textarea rows={16} value={md} onChange={(e) => setMd(e.target.value)} />
        <div
          className="prose prose-slate max-h-[26rem] min-h-[10rem] overflow-auto rounded-lg border border-slate-200 p-4 dark:prose-invert dark:border-slate-700 [&_a]:text-indigo-600 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:text-sm dark:[&_code]:bg-slate-800 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      <CopyButton text={html} label="Copy HTML" />
    </div>
  );
}
