import { AffiliateBox } from "@/components/AffiliateBox";
import type { Metadata } from "next";
import { ldJson } from "@/lib/jsonld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide, relatedGuides } from "@/lib/guides";
import { getTool } from "@/lib/registry";
import { toolIcon } from "@/lib/nav";
import { ToolCard } from "@/components/ToolCard";
import { Reveal } from "@/components/Motion";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `${SITE_URL}/guides/${g.slug}/` },
  };
}

function ToolCtas({ slugs }: { slugs?: string[] }) {
  if (!slugs?.length) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {slugs.map((s) => {
        const t = getTool(s);
        if (!t) return null;
        return (
          <Link
            key={s}
            href={`/tools/${s}/`}
            className="press inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300"
          >
            {toolIcon(t, "🧰")} Open {t.name} →
          </Link>
        );
      })}
    </div>
  );
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: g.title,
      description: g.description,
      dateModified: g.updated,
      datePublished: g.updated,
      author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/guides/${g.slug}/`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides/` },
        { "@type": "ListItem", position: 3, name: g.title, item: `${SITE_URL}/guides/${g.slug}/` },
      ],
    },
    g.faq.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: g.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }}
      />

      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/guides/" className="hover:text-indigo-600">
          Guides
        </Link>{" "}
        / <span className="text-slate-900 dark:text-white">{g.title}</span>
      </nav>

      <header className="mb-8">
        <h1 className="flex items-start gap-3 text-2xl font-bold sm:text-3xl">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-2xl dark:bg-indigo-950">
            {g.icon}
          </span>
          {g.title}
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          Updated {new Date(g.updated).toLocaleDateString("en-IN", { year: "numeric", month: "long" })} ·{" "}
          {g.minutes} min read · every step free &amp; on-device
        </p>
      </header>

      <div className="space-y-4 text-slate-600 dark:text-slate-300">
        {g.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {g.sections.map((s, i) => (
        <section key={i} className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{s.h2}</h2>
          {s.paras?.map((p, j) => (
            <p key={j} className="mt-3 text-slate-600 dark:text-slate-300">
              {p}
            </p>
          ))}
          {s.list && (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-600 dark:text-slate-300">
              {s.list.map((li, j) => (
                <li key={j}>{li}</li>
              ))}
            </ul>
          )}
          {s.tip && (
            <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
              💡 {s.tip}
            </p>
          )}
          <ToolCtas slugs={s.tools} />
        </section>
      ))}

      <AffiliateBox pageKey={g.slug} />

      {g.faq.length > 0 && (
        <Reveal>
          <section className="mt-12">
            <h2 className="text-xl font-bold">Frequently asked questions</h2>
            <div className="mt-4 space-y-4">
              {g.faq.map((f, i) => (
                <details
                  key={i}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <summary className="cursor-pointer font-medium">{f.q}</summary>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="mt-12 rounded-2xl bg-slate-50 p-6 dark:bg-slate-900">
          <h2 className="text-lg font-bold">The tools from this guide</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {g.tools.map((s) => {
              const t = getTool(s);
              return t ? <ToolCard key={s} tool={t} compact /> : null;
            })}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-12">
          <h2 className="text-lg font-bold">More guides</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {relatedGuides(g).map((r) => (
              <Link
                key={r.slug}
                href={`/guides/${r.slug}/`}
                className="press rounded-xl border border-slate-200 p-4 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-200"
              >
                {r.icon} {r.title}
              </Link>
            ))}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
