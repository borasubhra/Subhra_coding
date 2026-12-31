import type { Metadata } from "next";
import { TOOLS } from "@/lib/registry";
import { ToolSearch } from "@/components/ToolSearch";

export const metadata: Metadata = {
  title: `All ${TOOLS.length} Free Browser Tools`,
  description: `Directory of all ${TOOLS.length} free local browser tools: PDF, image, developer, text, data and security utilities. No uploads, no sign-up.`,
};

export default function AllToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold">All {TOOLS.length} tools</h1>
      <p className="mt-2 text-slate-500">
        Every tool runs locally in your browser — your files are never
        uploaded.
      </p>
      <div className="mt-8">
        <ToolSearch />
      </div>
    </div>
  );
}
