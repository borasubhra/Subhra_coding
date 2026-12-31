import Link from "next/link";

const ITEMS = [
  "🆕 Latest tool: DPDP Compliance Checker & Data Sanitizer",
  "🛡️ Finds Aadhaar, PAN, GSTIN, phone & bank numbers in your files",
  "⚖️ Redact, mask or pseudonymize — with a DPDP Act audit report",
  "🔒 Runs 100% on your device, like everything here",
];

/** Slim infinite-scroll announcement strip for the newest tool. */
export function NewToolTicker() {
  const row = (ariaHidden: boolean) => (
    <span
      aria-hidden={ariaHidden || undefined}
      className="ft-ticker-row inline-flex shrink-0 items-center"
    >
      {ITEMS.map((x, i) => (
        <span key={i} className="inline-flex items-center">
          <span className="whitespace-nowrap px-6">{x}</span>
          <span className="text-indigo-300 dark:text-indigo-600">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <Link
      href="/tools/dpdp-sanitizer/"
      aria-label="Open the DPDP Compliance Checker & Data Sanitizer, our latest tool"
      className="ft-ticker mt-4 block overflow-hidden rounded-full border border-indigo-200 bg-indigo-50 py-2 text-sm font-medium text-indigo-800 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200"
    >
      <span className="ft-ticker-track flex w-max">
        {row(false)}
        {row(true)}
      </span>
    </Link>
  );
}
