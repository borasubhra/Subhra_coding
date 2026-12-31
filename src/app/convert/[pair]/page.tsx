import type { Metadata } from "next";
import { ldJson } from "@/lib/jsonld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PAIRS, getPair, pairFaq, pairTool, pairsForTool } from "@/lib/conversions";
import { ToolRenderer } from "@/components/tools/ToolRenderer";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return PAIRS.map((x) => ({ pair: x.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair: slug } = await params;
  const pair = getPair(slug);
  if (!pair) return {};
  const title = `${pair.from} to ${pair.to} Converter — Free, No Upload`;
  const description = `Convert ${pair.from} to ${pair.to} free in your browser. No upload, no sign-up, no watermark, no file size limit — your file never leaves your device.`;
  return {
    title,
    description,
    keywords: [
      `${pair.from.toLowerCase()} to ${pair.to.toLowerCase()}`,
      `convert ${pair.from.toLowerCase()} to ${pair.to.toLowerCase()}`,
      `${pair.from.toLowerCase()} to ${pair.to.toLowerCase()} converter free`,
      `${pair.from.toLowerCase()} to ${pair.to.toLowerCase()} online`,
    ],
    alternates: { canonical: `${SITE_URL}/convert/${pair.slug}/` },
  };
}

export default async function ConversionPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair: slug } = await params;
  const pair = getPair(slug);
  if (!pair) notFound();
  const tool = pairTool(pair);
  const faq = pairFaq(pair);
  const siblings = pairsForTool(pair.toolSlug).filter((x) => x.slug !== pair.slug);
  const others = PAIRS.filter((x) => x.toolSlug !== pair.toolSlug).slice(0, 8);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(faqJsonLd) }}
      />

      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-600">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/tools/${tool.slug}/`} className="hover:text-indigo-600">
          {tool.name}
        </Link>{" "}
        /{" "}
        <span className="text-slate-900 dark:text-white">
          {pair.from} to {pair.to}
        </span>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">
          {pair.from} to {pair.to} Converter
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">
          Convert {pair.from} to {pair.to} right here in your browser — free, no upload, no
          watermark. {pair.why}
        </p>
        {pair.hint && (
          <p className="mt-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            💡 {pair.hint}
          </p>
        )}
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
          🔒 Runs locally in your browser — files are never uploaded
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <ToolRenderer slug={tool.slug} />
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">How to convert {pair.from} to {pair.to}</h2>
        <ol className="mt-4 space-y-3">
          {[
            `Drop your ${pair.from} file into the box above.`,
            pair.hint ?? `The right output (${pair.to}) is selected — adjust any options you like.`,
            `Click convert, then download your ${pair.to} file.`,
          ].map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                {i + 1}
              </span>
              <span className="text-slate-600 dark:text-slate-300">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          {faq.map((f, i) => (
            <details key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {(siblings.length > 0 || others.length > 0) && (
        <section className="mt-12">
          <h2 className="text-xl font-bold">More conversions</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {[...siblings, ...others].map((x) => (
              <Link
                key={x.slug}
                href={`/convert/${x.slug}/`}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
              >
                {x.from} → {x.to}
              </Link>
            ))}
            <Link
              href={`/tools/${tool.slug}/`}
              className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300"
            >
              All options: {tool.name} →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
