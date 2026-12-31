import Link from "next/link";

const ITEMS: { lead?: "new" | "guide"; text: string; href: string }[] = [
  { lead: "new", text: "Meeting Notes Pro — 60-minute recordings + Word export, \u20B9199 one-time", href: "/tools/meeting-minutes/" },
  { lead: "new", text: "DPDP Pro — downloadable audit report mapped to DPDP Act provisions, \u20B9199", href: "/tools/dpdp-sanitizer/" },
  { lead: "new", text: "Attendance Sheet Maker — printable PDF & Excel register for any month", href: "/tools/attendance-sheet/" },
  { lead: "new", text: "Offer Letter Builder — formal offer letter with CTC in words, as PDF or Word", href: "/tools/offer-letter/" },
  { lead: "new", text: "Meeting Notes — record a meeting, get Minutes with action items", href: "/tools/meeting-minutes/" },
  { text: "🎙️ One button records up to 60 minutes — decisions, owners & next steps on Stop", href: "/tools/meeting-minutes/" },
  { lead: "new", text: "DPDP Compliance Checker & Data Sanitizer", href: "/tools/dpdp-sanitizer/" },
  { lead: "guide", text: "🏠 Pay lakhs less interest on your home loan", href: "/guides/home-loan-emi-pay-less-interest/" },
  { lead: "guide", text: "🧾 Make a GST invoice free — correct CGST/SGST split", href: "/guides/gst-invoice-free/" },
  { lead: "guide", text: "🎬 Compress a video for WhatsApp without losing quality", href: "/guides/compress-video-for-whatsapp/" },
  { lead: "guide", text: "📱 Free UPI & WiFi QR codes that never expire", href: "/guides/free-qr-code-upi-wifi-link/" },
  { lead: "guide", text: "🔴 Record your screen free — no watermark", href: "/guides/record-screen-free-no-watermark/" },
  { lead: "guide", text: "✍️ Sign a PDF without printing it", href: "/guides/sign-pdf-without-printing/" },
];

/** Slim infinite-scroll announcement strip: new tools + fresh guides, each item clickable. */
export function NewToolTicker() {
  const row = (ariaHidden: boolean) => (
    <span
      aria-hidden={ariaHidden || undefined}
      className="ft-ticker-row inline-flex shrink-0 items-center"
    >
      {ITEMS.map((x, i) => (
        <span key={i} className="inline-flex items-center">
          <Link
            href={x.href}
            tabIndex={ariaHidden ? -1 : undefined}
            className="whitespace-nowrap px-6 hover:text-indigo-600 hover:underline dark:hover:text-indigo-300"
          >
            {x.lead === "new" && (
              <strong className="mr-1.5 font-extrabold text-red-600 dark:text-red-400">NEW**</strong>
            )}
            {x.lead === "guide" && (
              <strong className="mr-1.5 font-bold tracking-wide text-indigo-500 dark:text-indigo-400">GUIDE:</strong>
            )}
            {x.text}
          </Link>
          <span className="text-indigo-300 dark:text-indigo-600">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="ft-ticker mt-4 flex items-center overflow-hidden rounded-full border border-indigo-200 bg-indigo-50 text-sm font-medium text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">
      <span className="z-10 m-1 shrink-0 rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold tracking-wide text-white shadow-sm">
        NEW
      </span>
      <span className="relative flex-1 overflow-hidden py-2">
        <span className="ft-ticker-track flex w-max" style={{ animationDuration: "84s" }}>
          {row(false)}
          {row(true)}
        </span>
      </span>
    </div>
  );
}
