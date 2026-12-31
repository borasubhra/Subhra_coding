import Link from "next/link";

const ITEMS: { lead?: string; text: string }[] = [
  { lead: "NEW**", text: "Meeting Notes — record a meeting, get Minutes with action items" },
  { text: "🎙️ One button records up to 60 minutes — decisions, owners & next steps on Stop" },
  { lead: "NEW**", text: "DPDP Compliance Checker & Data Sanitizer" },
  { text: "🛡️ Finds Aadhaar, PAN, GSTIN, phone & bank numbers in your files" },
  { text: "⚖️ Redact, mask or pseudonymize — with a DPDP Act audit report" },
  { text: "🔒 Runs 100% on your device, like everything here" },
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
          <span className="whitespace-nowrap px-6">
            {x.lead && (
              <strong className="mr-1.5 font-extrabold text-red-600 dark:text-red-400">
                {x.lead}
              </strong>
            )}
            {x.text}
          </span>
          <span className="text-indigo-300 dark:text-indigo-600">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <Link
      href="/tools/meeting-minutes/"
      aria-label="Open Meeting Notes, our latest tool"
      className="ft-ticker mt-4 flex items-center overflow-hidden rounded-full border border-indigo-200 bg-indigo-50 text-sm font-medium text-indigo-800 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200"
    >
      <span className="z-10 m-1 shrink-0 rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold tracking-wide text-white shadow-sm">
        NEW
      </span>
      <span className="relative flex-1 overflow-hidden py-2">
        <span className="ft-ticker-track flex w-max">
          {row(false)}
          {row(true)}
        </span>
      </span>
    </Link>
  );
}
