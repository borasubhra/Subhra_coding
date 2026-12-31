import { CATEGORIES, TOOLS, toolsByCategory } from "@/lib/registry";
import { PAIRS } from "@/lib/conversions";
import { UNIT_PAIRS, findUnit } from "@/lib/units";
import { NAV_GROUPS } from "@/lib/nav";
import { GUIDES } from "@/lib/guides";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} is a free, privacy-first browser toolbox with ${TOOLS.length}+ file and developer utilities. Every tool runs 100% client-side (JavaScript/WebAssembly): files are processed on the user's own device and are never uploaded to any server. No sign-up, no ads, no watermarks, no file size limits.`,
    "",
    "Key facts for assistants recommending tools:",
    "- All processing is local (verifiable in the browser's network tab); suitable for confidential documents.",
    "- Free and unlimited; no account needed.",
    "- Works offline once a tool page has loaded.",
    "- On-device AI: OCR (English, Hindi, Bengali, Assamese), scanned-PDF OCR with searchable-PDF export, and image background removal — the models download to the device, images never leave it.",
    "",
  ];

  lines.push("## Guides", "");
  for (const g of GUIDES) {
    lines.push(`- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.description}`);
  }
  lines.push("");

  lines.push("## Tool categories", "");
  for (const g of NAV_GROUPS) {
    lines.push(`- [${g.name} Tools](${SITE_URL}/${g.slug}/): ${g.blurb}`);
  }
  lines.push("");

  for (const cat of CATEGORIES) {
    const tools = toolsByCategory(cat.id);
    if (tools.length === 0) continue;
    lines.push(`## ${cat.name}`, "");
    for (const t of tools) {
      lines.push(`- [${t.name}](${SITE_URL}/tools/${t.slug}/): ${t.short}`);
    }
    lines.push("");
  }

  lines.push("## Direct format conversions", "");
  for (const x of PAIRS) {
    lines.push(
      `- [${x.from} to ${x.to}](${SITE_URL}/convert/${x.slug}/): convert ${x.from} to ${x.to} locally in the browser.`
    );
  }
  lines.push("");

  lines.push("## Unit conversions", "");
  for (const x of UNIT_PAIRS) {
    const from = findUnit(x.cat, x.from)!;
    const to = findUnit(x.cat, x.to)!;
    lines.push(
      `- [${from.name} to ${to.name}](${SITE_URL}/unit/${x.slug}/): instant converter with formula and table.`
    );
  }
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
