import type { Metadata } from "next";
import { ldJson } from "@/lib/jsonld";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guides — practical how-tos for files, forms and compliance",
  description:
    "Step-by-step guides: compress PDFs to exact KB limits, make passport photos at home, DPDP compliance, OCR in Indian languages, and more — each solvable free in your browser.",
  alternates: { canonical: `${SITE_URL}/guides/` },
};

export default function GuidesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides/` },
    ],
  };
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
        / <span className="text-slate-900 dark:text-white">Guides</span>
      </nav>
      <header className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">📚 Guides</h1>
        <p className="mt-3 max-w-3xl text-slate-500">
          Practical, step-by-step answers to the file problems everyone hits — KB limits on
          government portals, passport photos, PDF wrangling, OCR and DPDP compliance. Every guide
          is solvable end-to-end with {SITE_NAME}&apos;s free, no-upload tools.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}/`}
            className="press group flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-2xl dark:bg-indigo-950">
              {g.icon}
            </div>
            <h2 className="font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
              {g.title}
            </h2>
            <p className="text-sm text-slate-500">{g.description}</p>
            <p className="mt-auto pt-2 text-xs text-slate-400">{g.minutes} min read</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
