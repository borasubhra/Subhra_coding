import Link from "next/link";
import { CATEGORIES, TOOLS, toolsByCategory } from "@/lib/registry";
import { ToolCard } from "@/components/ToolCard";
import { ToolSearch } from "@/components/ToolSearch";
import { SITE_TAGLINE } from "@/lib/site";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="py-16 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
          {SITE_TAGLINE.split(".")[0]}.
          <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Nothing ever uploaded.
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500">
          {TOOLS.length} free tools for PDFs, images, data and code — running{" "}
          <strong>100% in your browser</strong>. No sign-up. No ads. No
          tracking. Your files never leave your device.
        </p>
        <div className="mx-auto mt-8 max-w-2xl">
          <ToolSearch />
        </div>
      </section>

      {/* Category sections */}
      {CATEGORIES.map((c) => {
        const tools = toolsByCategory(c.id);
        if (tools.length === 0) return null;
        return (
          <section key={c.id} className="py-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  {c.icon} {c.name}
                </h2>
                <p className="text-sm text-slate-500">{c.blurb}</p>
              </div>
              <Link
                href="/all-tools/"
                className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {tools.slice(0, 4).map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        );
      })}

      {/* Trust section */}
      <section className="my-12 rounded-2xl bg-slate-50 p-8 dark:bg-slate-900">
        <h2 className="text-center text-2xl font-bold">Why local tools?</h2>
        <div className="mt-6 grid gap-6 text-center sm:grid-cols-3">
          <div>
            <div className="text-3xl">🔒</div>
            <h3 className="mt-2 font-semibold">Truly private</h3>
            <p className="mt-1 text-sm text-slate-500">
              Files are processed by your own browser. Open DevTools and watch:
              zero network uploads.
            </p>
          </div>
          <div>
            <div className="text-3xl">⚡</div>
            <h3 className="mt-2 font-semibold">Instant</h3>
            <p className="mt-1 text-sm text-slate-500">
              No upload / queue / download round-trip. Processing starts the
              moment you drop a file.
            </p>
          </div>
          <div>
            <div className="text-3xl">💸</div>
            <h3 className="mt-2 font-semibold">Free forever</h3>
            <p className="mt-1 text-sm text-slate-500">
              No servers crunching your files means no costs to pass on. No
              ads, no accounts, no limits.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
