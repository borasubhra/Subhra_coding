import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `What ${SITE_NAME} is, how local browser processing works, and why your files are never uploaded.`,
};

export default function AboutPage() {
  return (
    <div className="prose prose-slate mx-auto max-w-3xl px-4 py-12 dark:prose-invert">
      <h1 className="text-3xl font-bold">About {SITE_NAME}</h1>
      <div className="mt-6 space-y-4 text-slate-600 dark:text-slate-300">
        <p>
          {SITE_NAME} is a collection of free utilities — PDF, image, developer,
          text and data tools — that run <strong>entirely in your web browser</strong>.
        </p>
        <h2 className="pt-4 text-xl font-semibold text-slate-900 dark:text-white">
          How can it work without uploads?
        </h2>
        <p>
          Modern browsers are powerful: with JavaScript and WebAssembly they can
          merge PDFs, compress images and parse data at native-like speed. When
          you drop a file onto one of our tools, it is read into your
          browser&apos;s memory, processed on your own CPU, and handed back to
          you as a download. There is no server in the loop.
        </p>
        <h2 className="pt-4 text-xl font-semibold text-slate-900 dark:text-white">
          How do I verify that?
        </h2>
        <p>
          Open your browser&apos;s DevTools (F12) → Network tab, then use any
          tool. You&apos;ll see no file upload requests. You can even disconnect
          from the internet after the page loads — the tools keep working.
        </p>
        <h2 className="pt-4 text-xl font-semibold text-slate-900 dark:text-white">
          Is it really free?
        </h2>
        <p>
          Yes. Because processing happens on your device, running this site
          costs almost nothing — so there is no need for ads, accounts or
          premium tiers on core tools.
        </p>
        <h2 className="pt-4 text-xl font-semibold text-slate-900 dark:text-white">
          Complaints, feedback & grievances
        </h2>
        <p>
          Found a bug, have a suggestion, or want to raise a complaint
          (including anything related to data protection)? Write to{" "}
          <a className="font-medium text-indigo-600 hover:underline dark:text-indigo-400" href="mailto:akbtechnology05@gmail.com">
            akbtechnology05@gmail.com
          </a>{" "}
          — we read everything. Since your files never reach us, we can never
          see the document you worked on; include a description or screenshot
          of the problem instead.
        </p>

        <h2 className="mt-8 text-xl font-bold text-slate-900 dark:text-white">Affiliate disclosure</h2>
        <p className="mt-2">
          Some pages (for example the EMI calculator and loan guides) show clearly marked partner
          links to rate-comparison sites. If a partner link earns FatafatTools a commission, it
          costs you nothing extra and never changes our calculators&apos; results or our advice.
          Tools and files always run on your device regardless.
        </p>
      </div>
    </div>
  );
}
