import type { Metadata } from "next";
import { ldJson } from "@/lib/jsonld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UNIT_PAIRS, convertUnit, findUnit, getUnitPair } from "@/lib/units";
import UnitConverter from "@/components/tools/calc/UnitConverter";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return UNIT_PAIRS.map((p) => ({ pair: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair: slug } = await params;
  const p = getUnitPair(slug);
  if (!p) return {};
  const from = findUnit(p.cat, p.from)!;
  const to = findUnit(p.cat, p.to)!;
  return {
    title: `${from.name} to ${to.name} Converter`,
    description: `Convert ${from.name.toLowerCase()} to ${to.name.toLowerCase()} instantly, with formula and conversion table. Free, fast, no ads.`,
    keywords: [`${p.from} to ${p.to}`, `${from.name.toLowerCase()} to ${to.name.toLowerCase()}`, "unit converter"],
    alternates: { canonical: `${SITE_URL}/unit/${p.slug}/` },
  };
}

const TABLE_VALUES = [1, 2, 3, 4, 5, 10, 20, 25, 50, 100];

export default async function UnitPairPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair: slug } = await params;
  const p = getUnitPair(slug);
  if (!p) notFound();
  const from = findUnit(p.cat, p.from)!;
  const to = findUnit(p.cat, p.to)!;
  const one = convertUnit(p.cat, p.from, p.to, 1);
  const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 6 });

  const formula =
    p.cat === "temperature"
      ? p.from === "celsius"
        ? "°F = °C × 9/5 + 32"
        : p.from === "fahrenheit"
          ? "°C = (°F − 32) × 5/9"
          : "K-based formula"
      : `${to.name.toLowerCase()} = ${from.name.toLowerCase()} × ${fmt(one)}`;

  const faq = [
    {
      q: `How many ${to.name.toLowerCase()} in 1 ${from.name.toLowerCase().replace(/s$/, "")}?`,
      a: `1 ${from.name.toLowerCase()} = ${fmt(one)} ${to.name.toLowerCase()}. Formula: ${formula}.`,
    },
    {
      q: "Is this converter accurate?",
      a: "Yes — it uses exact internationally defined conversion factors, computed instantly in your browser.",
    },
  ];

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(faqJsonLd) }} />
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-600">Home</Link> /{" "}
        <Link href="/tools/unit-converter/" className="hover:text-indigo-600">Unit Converter</Link> /{" "}
        <span className="text-slate-900 dark:text-white">{from.name} to {to.name}</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">
          {from.name} to {to.name} Converter
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">
          1 {from.name.toLowerCase()} = <strong>{fmt(one)}</strong> {to.name.toLowerCase()}. {p.why}
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <UnitConverter initialCat={p.cat} initialFrom={p.from} initialTo={p.to} hideLinks />
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Formula</h2>
        <p className="mt-2 rounded-lg bg-slate-50 p-4 font-mono text-sm dark:bg-slate-900">{formula}</p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">{from.name} to {to.name} table</h2>
        <table className="mt-4 w-full max-w-md text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-left dark:border-slate-700">
              <th className="py-2 pr-6">{from.name}</th>
              <th className="py-2">{to.name}</th>
            </tr>
          </thead>
          <tbody>
            {TABLE_VALUES.map((v) => (
              <tr key={v} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-1.5 pr-6">{v}</td>
                <td className="py-1.5">{fmt(convertUnit(p.cat, p.from, p.to, v))}</td>
              </tr>
            ))}
          </tbody>
        </table>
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

      <section className="mt-12">
        <h2 className="text-xl font-bold">More unit conversions</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {UNIT_PAIRS.filter((x) => x.slug !== p.slug).map((x) => (
            <Link
              key={x.slug}
              href={`/unit/${x.slug}/`}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
            >
              {x.slug.replace(/-/g, " ")}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
