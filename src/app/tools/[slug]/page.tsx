import type { Metadata } from "next";
import { ldJson } from "@/lib/jsonld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOOLS, getTool, relatedTools, CATEGORIES } from "@/lib/registry";
import { accentForTool, groupForTool, nextTools, toolIcon } from "@/lib/nav";
import { RecentTracker } from "@/components/RecentTools";
import { Reveal } from "@/components/Motion";
import { pairsForTool } from "@/lib/conversions";
import { ToolCard } from "@/components/ToolCard";
import { ToolRenderer } from "@/components/tools/ToolRenderer";
import { AffiliateBox } from "@/components/AffiliateBox";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return {
    title: tool.name,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: `${SITE_URL}/tools/${tool.slug}/` },
  };
}

const PRIVACY_PILL: Record<string, string> = {
  "meeting-minutes":
    "Recording & minutes stay on your device — live transcription uses your browser\u2019s speech engine",
  "text-to-speech":
    "Your text stays in this page — pick a non-(online) voice for fully offline speech",
};

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const cat = CATEGORIES.find((c) => c.id === tool.category)!;
  const group = groupForTool(tool);
  const icon = toolIcon(tool, cat.icon);
  const related = relatedTools(tool);
  const pairs = pairsForTool(tool.slug);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      ...(group
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: `${group.name} Tools`,
              item: `${SITE_URL}/${group.slug}/`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: group ? 3 : 2,
        name: tool.name,
        item: `${SITE_URL}/tools/${tool.slug}/`,
      },
    ],
  };

  const faqJsonLd =
    tool.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: tool.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ldJson(faqJsonLd) }}
        />
      )}

      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>{" "}
        /{" "}
        <Link
          href={group ? `/${group.slug}/` : "/all-tools/"}
          className="hover:text-indigo-600"
        >
          {group ? `${group.name} Tools` : cat.name}
        </Link>{" "}
        / <span className="text-slate-900 dark:text-white">{tool.name}</span>
      </nav>

      {/* Hero */}
      <header className="mb-8">
        <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-4xl">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl sm:h-14 sm:w-14 sm:text-3xl ${accentForTool(tool).chip}`}
          >
            {icon}
          </span>
          {tool.name}
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">{tool.description}</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
          🔒 {PRIVACY_PILL[tool.slug] ?? "Runs locally in your browser — files are never uploaded"}
        </div>
      </header>

      {/* The tool itself */}
      <RecentTracker slug={tool.slug} />
      <section className="anim-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <ToolRenderer slug={tool.slug} />
      </section>

      <AffiliateBox pageKey={tool.slug} />

      {/* Workflow: often used next */}
      {nextTools(tool.slug).length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-500">Often used next:</span>
          {nextTools(tool.slug).map((t) => (
            <Link
              key={t.slug}
              href={`/tools/${t.slug}/`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-indigo-400"
            >
              {toolIcon(t, "🧰")} {t.name} →
            </Link>
          ))}
        </div>
      )}

      {/* How it works */}
      <Reveal>
      <section className="mt-12">
        <h2 className="text-xl font-bold">How it works</h2>
        <ol className="mt-4 space-y-3">
          {tool.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                {i + 1}
              </span>
              <span className="text-slate-600 dark:text-slate-300">{s}</span>
            </li>
          ))}
        </ol>
      </section>
      </Reveal>

      {/* FAQ */}
      {tool.faq.length > 0 && (
        <Reveal>
        <section className="mt-12">
          <h2 className="text-xl font-bold">Frequently asked questions</h2>
          <div className="mt-4 space-y-4">
            {tool.faq.map((f, i) => (
              <details
                key={i}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <summary className="cursor-pointer font-medium">{f.q}</summary>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>
        </Reveal>
      )}

      {/* Direct conversions */}
      {pairs.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold">Popular conversions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {pairs.map((x) => (
              <Link
                key={x.slug}
                href={`/convert/${x.slug}/`}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
              >
                {x.from} → {x.to}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <Reveal>
        <section className="mt-12">
          <h2 className="text-xl font-bold">Related tools</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </section>
        </Reveal>
      )}
    </div>
  );
}
