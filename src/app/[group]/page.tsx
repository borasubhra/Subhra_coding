import type { Metadata } from "next";
import { ldJson } from "@/lib/jsonld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NAV_GROUPS, accentForGroup, getGroup, toolsForGroup } from "@/lib/nav";
import { ToolCard } from "@/components/ToolCard";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/Motion";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return NAV_GROUPS.map((g) => ({ group: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ group: string }>;
}): Promise<Metadata> {
  const { group } = await params;
  const g = getGroup(group);
  if (!g) return {};
  const count = toolsForGroup(g).length;
  return {
    title: `${g.name} Tools — ${count} Free Online ${g.name} Tools (No Upload)`,
    description: `${g.intro} ${count} free tools on ${SITE_NAME}.`,
    alternates: { canonical: `${SITE_URL}/${g.slug}/` },
  };
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ group: string }>;
}) {
  const { group } = await params;
  const g = getGroup(group);
  if (!g) notFound();
  const tools = toolsForGroup(g);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: `${g.name} Tools`, item: `${SITE_URL}/${g.slug}/` },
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
    <div className="mx-auto max-w-6xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }}
      />

      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>{" "}
        / <span className="text-slate-900 dark:text-white">{g.name} Tools</span>
      </nav>

      <header className="mb-8">
        <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-4xl">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl sm:h-14 sm:w-14 sm:text-3xl ${accentForGroup(g.slug).chip}`}
          >
            {g.icon}
          </span>
          {g.name} Tools
        </h1>
        <p className="mt-3 max-w-3xl text-slate-500">{g.intro}</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
          🔒 {tools.length} free tools — everything runs on your device
        </div>
      </header>

      <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((t) => (
          <StaggerItem key={t.slug}>
            <ToolCard tool={t} />
          </StaggerItem>
        ))}
      </StaggerGrid>

      {g.faq.length > 0 && (
        <Reveal>
        <section className="mt-14">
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

      <section className="mt-14">
        <h2 className="text-xl font-bold">More on {SITE_NAME}</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {NAV_GROUPS.filter((x) => x.slug !== g.slug).map((x) => (
            <Link
              key={x.slug}
              href={`/${x.slug}/`}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
            >
              {x.icon} {x.name} Tools
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
