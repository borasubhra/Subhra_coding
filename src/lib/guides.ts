/**
 * SEO guides: long-form how-to pages that answer real searches and funnel
 * readers into the tools. Pure data — rendered by /guides and /guides/[slug].
 */

export interface GuideSection {
  h2: string;
  paras?: string[];
  list?: string[];
  tip?: string;
  /** tool slugs to show as CTA cards after this section */
  tools?: string[];
}

export interface Guide {
  slug: string;
  title: string; // H1 + <title>
  description: string; // meta description + card blurb
  icon: string;
  updated: string; // ISO date
  minutes: number; // reading time
  intro: string[];
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  /** primary tools, shown in the closing CTA */
  tools: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "meeting-minutes-automatically",
    title: "How to Record a Meeting and Get Minutes (MoM) Automatically - Free, No Upload",
    description:
      "Press one button when your meeting starts, press Stop when it ends, and download ready Minutes of Meeting with decisions, action items and owners - free, on your device, nothing uploaded.",
    icon: "\u{1F5E3}\u{FE0F}",
    updated: "2026-12-31",
    minutes: 5,
    intro: [
      "Someone has to write the minutes - and that someone usually spends half the meeting typing instead of talking, then another half hour cleaning notes into decisions, action items and owners. Paid transcription apps solve it by uploading your meeting audio to their servers, which is exactly where a confidential discussion should not go.",
      "FatafatTools' Meeting Notes tool does the whole job in your browser: one button records, and the moment you press Stop, structured Minutes of Meeting appear - with the audio and the text staying on your device. Here is exactly how to use it, and how to get the best results.",
    ],
    sections: [
      {
        h2: "Step 1: Press record when the meeting starts",
        paras: [
          "Open the Meeting Notes tool in Chrome or Edge, pick the meeting language (English - India, Hindi, Bengali or English - US) and press Start meeting recording. Allow the microphone when asked - that is the only setup there is.",
          "Then just run your meeting. A timer and a live word counter show it is working; you can record up to 60 minutes, free, and the tool auto-stops at the limit. Keep the tab open and the laptop reasonably close to the speakers.",
        ],
        tools: ["meeting-minutes"],
      },
      {
        h2: "Step 2: Press Stop - the minutes write themselves",
        paras: [
          "When the meeting ends, press Stop & generate minutes. Within a second or two you get a structured MoM, built from what was actually said:",
        ],
        list: [
          "Decisions - sentences with \"we agreed\", \"decided\", \"approved\", \"finalized\".",
          "Action items with owners - \"Priya will redesign the onboarding screens by Friday\" becomes an action item owned by Priya, detected from the sentence itself.",
          "Next steps - anything about the next meeting, call or review.",
          "Key discussion points - the most information-dense sentences from the rest.",
        ],
        tip: "Say commitments out loud in a full sentence during the meeting - \"Rahul will send the budget by Tuesday\" - and they land in the minutes pre-assigned. A good chair was doing this long before software.",
      },
      {
        h2: "Step 3: Fix anything, then regenerate",
        paras: [
          "Speech recognition is good, not perfect. Open View / edit transcript, correct any mis-heard words or names, and press Regenerate minutes - the MoM rebuilds instantly from your corrected text.",
          "The same box is also the no-microphone path: paste a transcript exported from Teams, Google Meet or Zoom and generate minutes from that. This works in any browser, including Firefox.",
        ],
      },
      {
        h2: "Step 4: Download the PDF, the audio, or a blank Word template",
        paras: [
          "Download MoM PDF gives you a clean, dated document ready to mail. You can also download the meeting audio itself (about 20MB per hour, saved only on your device).",
          "Need to circulate the minutes without exposing who said what? Switch to the Word document tab: the .docx it generates mirrors the minutes but leaves Meeting, Date, Attendees and every action owner as blank lines to fill in by hand - no names or dates are written into the file at all.",
        ],
        tools: ["meeting-minutes", "word-to-pdf"],
      },
      {
        h2: "Is the meeting private? An honest answer",
        paras: [
          "The audio recording, the transcript and the minutes never reach FatafatTools - there is no server, no account and no storage involved. One nuance worth knowing: live voice capture uses your browser's built-in speech engine, and in Chrome that engine may send audio to Google for transcription.",
          "For a fully offline flow, record with the tool (the audio stays local), get the transcript from your meeting platform instead, paste it in and generate. And before sharing minutes that mention ID numbers or payment details, run the text through the DPDP Data Sanitizer - also free, also on-device.",
        ],
        tools: ["dpdp-sanitizer", "voice-recorder"],
      },
      {
        h2: "Tips for sharper minutes",
        list: [
          "Open the meeting by saying the agenda - those sentences anchor the key points.",
          "Name owners explicitly: \"Amit will…\" beats \"someone should…\" in real life and in the minutes.",
          "Close with a round-up: \"So we agreed to X, Rahul sends Y by Friday, next meeting Monday.\" That one habit near-guarantees a complete MoM.",
          "For hybrid rooms, put the recording laptop near the speakerphone, not the presenter.",
        ],
      },
    ],
    faq: [
      {
        q: "Is the meeting audio uploaded anywhere?",
        a: "No. The recording lives only in your browser's memory and is discarded when you close the tab unless you download it. The minutes are generated on your device. Live transcription uses the browser's speech engine (in Chrome, Google may process audio for that step) - the paste-a-transcript path avoids even this.",
      },
      {
        q: "How long can I record, and what does it cost?",
        a: "Up to 60 minutes per meeting, completely free. The tool auto-stops at the limit and generates your minutes.",
      },
      {
        q: "Which languages work?",
        a: "Live capture supports English (India), Hindi, Bengali and English (US) in Chrome and Edge. Pasted transcripts work in any language the generator's keyword rules cover - English works best.",
      },
      {
        q: "How are action-item owners detected?",
        a: "From the sentences themselves: when a sentence starts with a name followed by a commitment - \"Priya will…\", \"Rahul needs to…\" - that name becomes the owner. Sentences like \"The team will…\" correctly get no owner.",
      },
      {
        q: "Can I get minutes without recording?",
        a: "Yes - paste any transcript into the View / edit transcript box and press Generate minutes. This is also the fully offline path and works in every browser.",
      },
    ],
    tools: ["meeting-minutes", "voice-recorder", "dpdp-sanitizer"],
  },
  {
    slug: "home-loan-emi-pay-less-interest",
    title: "How to Calculate Your Home Loan EMI - and Pay Lakhs Less Interest",
    description:
      "Work out your exact EMI in seconds, see how much of it is interest, and learn the two levers - shorter tenure and a lower rate - that save lakhs over a home loan.",
    icon: "\u{1F3E0}",
    updated: "2026-12-31",
    minutes: 5,
    intro: [
      "A \u20B925 lakh home loan at 8.5% for 20 years costs about \u20B927 lakh in interest - more than the loan itself. Most borrowers never see that number; they only see the EMI and ask \"can I afford the month?\" The right question is \"what does the whole loan cost, and how do I shrink it?\"",
      "This guide shows how to compute your EMI properly, read the interest split, and use two simple levers that routinely save lakhs.",
    ],
    sections: [
      {
        h2: "Step 1: Get your real EMI and the interest split",
        paras: [
          "Open the EMI calculator, enter the loan amount, the yearly interest rate from your sanction letter, and the tenure. You get three numbers: the monthly EMI, the total interest, and the total you will repay.",
          "Look at the donut chart, not just the EMI. On long tenures the interest share is routinely 40-55% of everything you pay - that share is what the next two steps attack. The Smart insights box below the chart does this arithmetic for you in plain words.",
        ],
        tools: ["emi-calculator"],
      },
      {
        h2: "Lever 1: Shorten the tenure - the brutal but honest lever",
        paras: [
          "EMI falls as tenure grows, which is why banks suggest 20-25 years. But interest grows with every extra year. Re-run the calculator at 15 years instead of 20: the EMI rises some thousands, and the total interest falls by lakhs.",
        ],
        list: [
          "Rule of thumb: if you can absorb a 10-15% higher EMI, pick the shorter tenure - the savings are disproportionate.",
          "Same effect, more flexible: keep the long tenure but prepay one extra EMI a year; most floating-rate home loans in India allow prepayment without penalty.",
          "Every prepayment in the early years kills far more interest than the same amount later - front-load them.",
        ],
        tip: "Before signing, ask the bank to quote total interest for both 15 and 20 years in writing. Seeing both numbers side by side changes most decisions.",
      },
      {
        h2: "Lever 2: Negotiate the rate - 0.5% is worth a phone call",
        paras: [
          "Rates are not fixed in stone. Existing borrowers can ask their bank for a rate review (often a small conversion fee), or refinance to another lender. Run the calculator at your current rate and at 0.5% lower - on a \u20B925 lakh / 20 year loan that half percent is roughly \u20B91.8 lakh.",
          "If you invest the EMI difference instead, the SIP calculator shows what that monthly amount compounds to over the same 20 years - often a bigger number than people expect.",
        ],
        tools: ["emi-calculator", "sip-calculator"],
      },
      {
        h2: "Reading the numbers like a banker",
        list: [
          "EMI is flat, but its composition changes: early EMIs are mostly interest, late EMIs mostly principal.",
          "The advertised \"flat rate\" on some loans is not the same as the reducing-balance rate banks use for home loans - a 9% flat rate is roughly a 16-17% reducing rate.",
          "Processing fees, insurance add-ons and conversion fees belong in your comparison, not just the rate.",
        ],
      },
    ],
    faq: [
      {
        q: "Is this EMI figure what my bank will charge?",
        a: "It uses the standard reducing-balance formula every Indian bank uses, so it matches to within a few rupees. Small differences come from fees, disbursal dates and rounding.",
      },
      {
        q: "Should I pick a lower EMI or a shorter tenure?",
        a: "If the higher EMI fits your budget with room to spare, the shorter tenure almost always wins - the interest saved is disproportionate. Keep an emergency buffer first.",
      },
      {
        q: "Does prepaying a home loan have penalties?",
        a: "Floating-rate home loans to individuals in India cannot carry prepayment penalties per RBI rules. Fixed-rate loans can - check your sanction letter.",
      },
      {
        q: "Is my loan data uploaded?",
        a: "No. The calculator runs entirely in your browser - nothing you type is sent anywhere.",
      },
    ],
    tools: ["emi-calculator", "sip-calculator"],
  },
  {
    slug: "gst-invoice-free",
    title: "How to Make a GST Invoice for Free (With the Right CGST/SGST Split)",
    description:
      "Create a professional GST invoice in your browser - correct CGST/SGST or IGST split, invoice numbering rules, and a ready PDF - free, with nothing uploaded.",
    icon: "\u{1F9FE}",
    updated: "2026-12-31",
    minutes: 5,
    intro: [
      "Every registered business in India has to issue GST-compliant invoices, and small businesses often pay monthly subscriptions for what is essentially a form with arithmetic. The arithmetic - and the form - are free here, and your client data never leaves your device.",
      "This guide covers making the invoice, getting the tax split right, and the numbering rules that keep your CA happy.",
    ],
    sections: [
      {
        h2: "Step 1: Fill the invoice and let the totals compute themselves",
        paras: [
          "Open the Invoice Generator, enter your business details, the client's details with their GSTIN, and the line items. Taxes, totals and amount-in-words are computed as you type, and the Smart Assist button writes the notes and payment terms for you.",
          "Download the PDF and send it - no watermark, no account, no upload.",
        ],
        tools: ["invoice-generator"],
      },
      {
        h2: "Step 2: Get the CGST/SGST vs IGST split right",
        paras: [
          "The split depends on the place of supply, not where the money comes from. Selling within your own state: split the GST equally as CGST + SGST. Selling to another state: one combined IGST at the full rate.",
          "Use the GST calculator to check any amount both ways - it shows the exact split and what share of the final price is tax.",
        ],
        list: [
          "Intra-state, 18% on \u20B910,000: CGST \u20B9900 + SGST \u20B9900.",
          "Inter-state, same sale: IGST \u20B91,800.",
          "Price quoted \"inclusive of GST\"? Use the calculator's Remove GST mode to back out the base amount.",
        ],
        tools: ["gst-calculator"],
      },
      {
        h2: "The rules that trip people up",
        list: [
          "Invoice numbers must be consecutive, unique within a financial year, and at most 16 characters - a simple INV-2025-001 series works.",
          "B2B invoices must show the client's GSTIN and the place of supply; B2C above \u20B950,000 needs address details too.",
          "Keep issued invoices for at least 72 months (6 years) from the annual return due date.",
          "Services need the SAC code, goods the HSN code - 4 digits is enough below \u20B95 crore turnover.",
        ],
        tip: "Before mailing an invoice to a new client, run it through the DPDP sanitizer if it contains personal data beyond business details - takes seconds and builds the habit.",
        tools: ["dpdp-sanitizer"],
      },
    ],
    faq: [
      {
        q: "Is this invoice legally GST-compliant?",
        a: "It carries all mandatory fields - supplier and recipient details with GSTIN, consecutive invoice number, date, line items with amounts, tax split and totals. For e-invoicing mandates (above \u20B95 crore turnover) you additionally need IRN generation on the government portal.",
      },
      {
        q: "Is my client data uploaded anywhere?",
        a: "No - the invoice is built and turned into a PDF entirely in your browser. FatafatTools never sees it.",
      },
      {
        q: "When do I charge IGST instead of CGST+SGST?",
        a: "When the place of supply is a different state from your GST registration - one combined IGST at the full rate. Within your own state, split equally as CGST + SGST.",
      },
      {
        q: "Can I use this without GST registration?",
        a: "Yes - leave the GST fields empty and you get a regular invoice (a \"bill of supply\" style document). You must not charge GST without a GSTIN.",
      },
    ],
    tools: ["invoice-generator", "gst-calculator"],
  },
  {
    slug: "compress-video-for-whatsapp",
    title: "How to Compress a Video for WhatsApp Without Losing Quality",
    description:
      "Shrink any video under WhatsApp's limits in your browser - free, no watermark, nothing uploaded. Plus trimming, muting and GIF tricks that cut size further.",
    icon: "\u{1F3AC}",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "WhatsApp caps media at 16MB for many devices and compresses anything you send into mush. A one-minute phone video is often 100MB+ - so the trick is compressing it yourself, on your terms, before WhatsApp touches it.",
      "Everything below runs in your browser with no upload - the video never leaves your phone or laptop - and works for status videos, family clips and business demos alike.",
    ],
    sections: [
      {
        h2: "Step 1: Compress the video",
        paras: [
          "Open Compress Video, drop the file in, and pick a target quality. The tool re-encodes the video on your device using the same engine (FFmpeg) that professional software uses. For WhatsApp, medium quality at 720p is the sweet spot - the picture stays sharp on a phone screen while the size drops 70-90%.",
        ],
        list: [
          "1080p \u2192 720p alone roughly halves the size with little visible difference on mobile.",
          "The first compression pass is the big one; compressing an already-compressed video again gains little and looks worse.",
          "Processing happens locally, so a long video takes a few minutes on a modest laptop - leave the tab open.",
        ],
        tools: ["compress-video"],
      },
      {
        h2: "Step 2: Trim first - the cheapest megabytes you will ever save",
        paras: [
          "Ten seconds of fumbling at the start of a clip can be a quarter of its size. Trim the video to just the part that matters before compressing; the two tools chain naturally.",
        ],
        tools: ["trim-video"],
      },
      {
        h2: "Step 3: Situational tricks",
        list: [
          "Talking video where only the visuals matter? Mute it - the audio track can be 10-20% of the file.",
          "Short reaction clip? Convert to GIF for instant autoplay in chats (good for under ~10 seconds; longer GIFs get big fast).",
          "Need a different format for another app? Convert Video handles MP4/WebM and friends.",
        ],
        tools: ["mute-video", "video-to-gif", "convert-video"],
      },
    ],
    faq: [
      {
        q: "Is the video uploaded to a server?",
        a: "No. The FFmpeg engine runs inside your browser - the file never leaves your device, which also means no upload wait and no privacy risk.",
      },
      {
        q: "Why does WhatsApp still compress my video?",
        a: "WhatsApp always re-encodes media, but it degrades a pre-compressed 720p video far less than a raw 100MB file. Sending as a document (attachment) skips WhatsApp's compression entirely.",
      },
      {
        q: "What settings for WhatsApp Status?",
        a: "Status clips are capped at 30 seconds per segment - trim to 30s, compress at 720p medium, and the result posts clean.",
      },
      {
        q: "Does this add a watermark?",
        a: "Never. Free means free.",
      },
    ],
    tools: ["compress-video", "trim-video"],
  },
  {
    slug: "free-qr-code-upi-wifi-link",
    title: "How to Create a Free QR Code for UPI, WiFi or Any Link",
    description:
      "Generate permanent, never-expiring QR codes for payments, WiFi sharing and links in your browser - free, no sign-up, no tracking, downloadable as PNG.",
    icon: "\u{1F4F1}",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "QR codes are free technology - yet half the generators online want a subscription, and their \"free\" codes quietly route through tracking redirects that expire when you stop paying. A QR code is just text drawn as squares; it should cost nothing and last forever.",
      "This guide makes permanent codes for the three things people actually need: taking payments, sharing WiFi, and linking to anything.",
    ],
    sections: [
      {
        h2: "UPI payment QR for your shop or stall",
        paras: [
          "Build a UPI string in this format: upi://pay?pa=YOURID@bank&pn=YourName - replace with your real UPI ID and name. Paste it into the QR generator, download the PNG, and print it. Any UPI app (GPay, PhonePe, Paytm, BHIM) scans it and opens a payment to you.",
          "Add &am=199 to fix the amount (for a product with one price), or leave it out so customers type the amount.",
        ],
        list: [
          "Test the printed code with two different UPI apps before laminating it.",
          "This is a static QR - payments go directly through UPI; no middleman, no fees, and it never expires.",
        ],
        tools: ["qr-code-generator"],
      },
      {
        h2: "WiFi QR for guests",
        paras: [
          "Format: WIFI:T:WPA;S:YourNetworkName;P:YourPassword;; - paste, generate, print, stick it near the door. Guests point their camera and join without anyone spelling out the password.",
        ],
        tip: "Change the WiFi password? Just regenerate - takes ten seconds and the old sticker is the only casualty.",
      },
      {
        h2: "Link QR for menus, catalogs and visiting cards",
        paras: [
          "Paste any URL - your menu PDF hosted anywhere, a Google Maps pin, your website - and download the PNG at a large size for print. Scanning a code you received instead? The QR Scanner reads codes from your camera or a photo, entirely on-device.",
        ],
        list: [
          "Print at least 2\u00D72 cm for arm's-length scanning; bigger for posters.",
          "Dark code on light background scans best - avoid inverting colors.",
          "Our codes are direct: the URL is in the squares themselves, with no redirect service that can expire or track scans.",
        ],
        tools: ["qr-code-generator", "qr-scanner"],
      },
    ],
    faq: [
      {
        q: "Do these QR codes expire?",
        a: "Never. The data is encoded directly in the image - there is no server or redirect behind it, so it works as long as the destination (your UPI ID, WiFi network or URL) exists.",
      },
      {
        q: "Is a UPI QR made this way safe?",
        a: "Yes - it encodes only your public UPI ID and name, the same information on any payment sticker. Money can only be sent to you, never taken.",
      },
      {
        q: "Is anything tracked when someone scans?",
        a: "No. Unlike \"free\" QR services that route through their servers to count scans, these codes go straight to the destination.",
      },
      {
        q: "Can I scan a code from a screenshot?",
        a: "Yes - the QR Scanner tool reads codes from uploaded images as well as the camera, all on your device.",
      },
    ],
    tools: ["qr-code-generator", "qr-scanner"],
  },
  {
    slug: "record-screen-free-no-watermark",
    title: "How to Record Your Screen for Free - No Watermark, No Time Limit App",
    description:
      "Record your screen, a window or a tab with optional mic narration, right from the browser - free, no installation, no watermark, and the video stays on your device.",
    icon: "\u{1F534}",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "Screen recording is built into your browser - most people just never find the door. You do not need to install anything, watch ads, or accept a watermark for a simple demo, bug report or tutorial.",
      "This guide records a clean screen video with narration, then tidies it for sharing.",
    ],
    sections: [
      {
        h2: "Step 1: Record the screen",
        paras: [
          "Open the Screen Recorder, choose whether to capture the whole screen, one window or one browser tab, and whether to include your microphone. Press record; a browser prompt confirms what is shared - nothing is captured until you approve it.",
          "When you stop, the video is ready to download immediately as WebM - it never left your machine.",
        ],
        list: [
          "Recording one window beats the whole screen: notifications and other apps stay private.",
          "Tab capture includes the tab's audio - ideal for recording a video call or a web app with sound.",
          "Speak while you record to narrate; the mic track is mixed in automatically.",
        ],
        tools: ["screen-recorder"],
      },
      {
        h2: "Step 2: Tidy the recording",
        paras: [
          "Nobody needs the three seconds of you finding the stop button. Trim the start and end, and compress the result if you are mailing it or posting to WhatsApp - screen content compresses beautifully because most of the frame barely changes.",
        ],
        tools: ["trim-video", "compress-video", "convert-video"],
      },
      {
        h2: "Recording a voiceover separately?",
        paras: [
          "For a narrated demo where you want to script the audio after recording the visuals, record the screen silently, then record your narration with the Voice Recorder while watching the playback - or go further and let Meeting Notes turn a spoken walkthrough into written documentation.",
        ],
        tools: ["voice-recorder", "meeting-minutes"],
      },
    ],
    faq: [
      {
        q: "Is there a watermark or time limit?",
        a: "No watermark, ever. Practical length is bounded by your device's memory - long recordings make large files, so trim and compress afterwards.",
      },
      {
        q: "Where does the video go?",
        a: "Straight to your downloads as a WebM file. Nothing is uploaded; FatafatTools never sees a frame of it.",
      },
      {
        q: "Can I record a video call?",
        a: "Technically yes via tab or screen capture with audio - but recording people without their consent may be illegal where you live. Tell participants first.",
      },
      {
        q: "WebM will not open in my editor - what now?",
        a: "Run it through Convert Video to get an MP4 - same quality, universal compatibility.",
      },
    ],
    tools: ["screen-recorder", "trim-video"],
  },
  {
    slug: "sign-pdf-without-printing",
    title: "How to Sign a PDF Without Printing It (Free & Private)",
    description:
      "Draw or type your signature straight onto any PDF in your browser - no printing, scanning, accounts or uploads. Plus how to protect the signed file before sending.",
    icon: "\u{270D}\u{FE0F}",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "The print-sign-scan ritual wastes paper, time and image quality - and uploading a rental agreement or offer letter to a random \"free e-sign\" site is worse. Signing a PDF is a 60-second job your browser can do locally.",
      "Here is the clean way to sign, date and send a PDF - and keep control of it afterwards.",
    ],
    sections: [
      {
        h2: "Step 1: Sign it",
        paras: [
          "Open Sign PDF, load the document, and add your signature - draw it with mouse or finger, or type it in a script font. Drag it over the signature line, resize to fit, add the date as a text box, and download the signed PDF.",
          "Because it runs on your device, the agreement's contents - salary, rent, bank details - are never uploaded anywhere.",
        ],
        list: [
          "Sign on a phone if your mouse signature looks shaky - finger-drawn signatures come out far more natural.",
          "Add initials on every page when the other side asks for it - duplicate the signature element.",
          "Need to fill form fields too? The PDF Editor handles text boxes anywhere on the page.",
        ],
        tools: ["sign-pdf", "pdf-editor"],
      },
      {
        h2: "Step 2: Send only what they need",
        paras: [
          "Before mailing, strip pages that are not required (nobody needs 40 pages back when they asked for the signature page) and compress if the scan is heavy. If the portal caps upload size, compress to the exact KB target.",
        ],
        tools: ["extract-pdf-pages", "compress-pdf", "compress-image-to-kb"],
      },
      {
        h2: "Step 3: Protect the signed file",
        paras: [
          "A signed PDF is an artifact worth guarding. Password-protect it before sending over email or WhatsApp, and share the password on a different channel (tell them on a call). The recipient opens it with any PDF reader.",
        ],
        tip: "Is a drawn signature legally valid? In India, electronic signatures are recognized under the IT Act for most private contracts - rental agreements, offers, invoices. Certain documents (property sale deeds, wills, negotiable instruments) still require wet ink or registered signatures.",
        tools: ["protect-pdf"],
      },
    ],
    faq: [
      {
        q: "Is my document uploaded while signing?",
        a: "No - the PDF is opened, signed and saved entirely in your browser. It never touches a server.",
      },
      {
        q: "Is a drawn signature legally binding?",
        a: "For most private contracts in India, yes - the IT Act recognizes electronic execution, and courts look at intent. Property deeds, wills and cheques still need traditional signatures. When the stakes are high, ask for confirmation of acceptance by reply email.",
      },
      {
        q: "Can I sign on my phone?",
        a: "Yes, and finger-drawn signatures usually look better than mouse-drawn ones. The tool works in any modern mobile browser.",
      },
      {
        q: "How do I sign on a specific line?",
        a: "Drag the signature anywhere and resize it - it is a floating element until you download, so you can position it precisely on the line.",
      },
    ],
    tools: ["sign-pdf", "protect-pdf", "pdf-editor"],
  },
  {
    slug: "compress-pdf-to-100kb",
    title: "How to Compress a PDF to 100KB or Less (Free, No Upload)",
    description:
      "Step-by-step guide to shrinking a PDF under 100KB for email, government portals and job applications — free, in your browser, with nothing uploaded.",
    icon: "🗜️",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "Portals for exams, visas, bank KYC and job applications routinely demand PDFs under 100KB — or 200KB, or 500KB — and reject anything bigger with a vague error. The fix is compression, and you do not need to install software or upload your document to a stranger's server to do it.",
      "This guide shows exactly how to hit a size target, why PDFs get bloated in the first place, and what to do when a file refuses to shrink.",
    ],
    sections: [
      {
        h2: "Step 1: Compress the PDF in your browser",
        paras: [
          "Open the Compress PDF tool, drop your file in, and pick a compression level. The tool re-encodes the images inside your PDF (usually the real culprit) at a lower quality and strips redundant data. Processing happens on your own device — important when the PDF is an ID, a bank statement or a signed contract.",
        ],
        list: [
          "Medium compression typically cuts a scanned PDF by 60–80% with no visible difference on screen.",
          "Strong compression is the one to use for sub-100KB targets; text stays sharp because text is not an image.",
          "Check the before/after size shown, then download.",
        ],
        tools: ["compress-pdf"],
      },
      {
        h2: "Step 2: If it's still too big, shrink the source images",
        paras: [
          "A 5-page scan at 300 DPI simply contains more pixels than 100KB can hold. In that case, compress the page images before they become a PDF: convert the PDF to images, compress each image to a KB target, and rebuild the PDF.",
          "Our Compress Image to KB tool is built for exactly this — you type the target (say 25KB per page) and it finds the quality setting for you.",
        ],
        tools: ["pdf-to-images", "compress-image-to-kb", "images-to-pdf"],
      },
      {
        h2: "Step 3: Remove pages you don't need",
        paras: [
          "Portals usually want specific pages, not the whole document. Extracting just the needed pages before compressing often gets you under the limit without any quality loss at all.",
        ],
        tools: ["extract-pdf-pages"],
      },
      {
        h2: "Why your PDF is so large",
        list: [
          "Scans saved at 300+ DPI when 120–150 DPI is plenty for reading.",
          "Phone photos embedded at full 12-megapixel resolution.",
          "Hidden duplicate fonts and metadata added by editing apps.",
          "Pages that are images of text instead of actual text.",
        ],
        tip: "Scanning fresh? Set your scanner app to 150 DPI grayscale for documents — files come out 5–10× smaller before you compress anything.",
      },
    ],
    faq: [
      {
        q: "Will compressing make my PDF unreadable?",
        a: "Text in a true PDF never blurs — compression only affects embedded images. For scanned documents, medium compression is usually indistinguishable on screen; only very strong compression shows artifacts.",
      },
      {
        q: "Is it safe to compress an Aadhaar card or bank statement PDF here?",
        a: "Yes — the compression runs in your own browser. The file is never uploaded; you can verify in your browser's network tab.",
      },
      {
        q: "The portal wants 50KB. Possible?",
        a: "For 1–2 pages, yes: extract only the required pages, convert to images, compress each to ~20KB, rebuild the PDF. Beyond a few pages, 50KB requires visibly reduced quality.",
      },
    ],
    tools: ["compress-pdf", "compress-image-to-kb", "extract-pdf-pages"],
  },
  {
    slug: "dpdp-compliance-checklist",
    title: "DPDP Act Compliance Checklist for Small Businesses (2026)",
    description:
      "A practical checklist for India's Digital Personal Data Protection Act: what counts as personal data, the seven duties every business has, children's data rules, and how to sanitize files before sharing them.",
    icon: "🛡️",
    updated: "2026-12-31",
    minutes: 7,
    intro: [
      "India's Digital Personal Data Protection Act, 2023 (DPDP Act) applies to practically every business that handles customer information digitally — including small firms, agencies, schools and clinics. With the DPDP Rules now notified, enforcement is no longer theoretical, and penalties scale up to ₹250 crore for serious security failures.",
      "This checklist translates the Act's language into actions a small business can actually take this quarter. It is practical guidance, not legal advice — for high-stakes decisions, involve a lawyer.",
    ],
    sections: [
      {
        h2: "First: know what counts as personal data (s.2(t))",
        paras: [
          "Any data about an identifiable individual: names, phone numbers, emails, addresses, Aadhaar/PAN/voter ID numbers, dates of birth, bank details, photos, even an IP address. Combinations matter too — a PIN code plus a date of birth plus a phone number can identify someone even without a name.",
        ],
      },
      {
        h2: "The core duties, in plain words",
        list: [
          "Consent (s.6): collect data only after a clear, specific, informed request — no pre-ticked boxes, no bundled consent.",
          "Purpose limitation (s.4): use the data only for the purpose you stated. Marketing to a list collected 'for delivery updates' violates this.",
          "Data minimisation: collect only what the purpose needs. A pizza order does not need a date of birth.",
          "Security safeguards (s.8(5)): take reasonable measures — encryption, access control, and sanitizing files before they leave your organisation.",
          "Breach notification (s.8(6)): inform the Data Protection Board and affected users of a personal data breach.",
          "Erasure (s.8(7)): delete personal data once the purpose is served or consent is withdrawn — including from backups and spreadsheets on laptops.",
          "Grievance officer (s.8(10)): publish a working contact for data questions and answer them.",
        ],
      },
      {
        h2: "Children's data is special (s.9)",
        paras: [
          "For anyone under 18 you need verifiable parental consent, and you may not track children, profile them or target ads at them. If your customer spreadsheets contain dates of birth, check them: one 16-year-old in a marketing list is a section 9 problem.",
        ],
        tip: "Our DPDP sanitizer parses DOB columns in your files and flags records belonging to minors automatically.",
        tools: ["dpdp-sanitizer"],
      },
      {
        h2: "The habit that prevents most leaks: sanitize before sharing",
        paras: [
          "Most small-business data exposure is mundane: a customer spreadsheet mailed to a vendor, a KYC scan pasted into a chat with an AI assistant, a database export attached to a support ticket. Each of those is 'processing' under the Act, and each is avoidable.",
          "Before any file leaves your organisation, strip or mask what the recipient does not need. The DPDP Data Sanitizer finds Aadhaar, PAN, GSTIN, phone numbers, emails, account numbers and more (with real checksum validation), lets you redact, mask or pseudonymize each one, and gives you a section-mapped audit report as evidence of your s.8(5) safeguards — all in your browser, so the sensitive file itself never goes anywhere.",
        ],
        tools: ["dpdp-sanitizer"],
      },
      {
        h2: "Your 30-minute starter audit",
        list: [
          "List every place customer data lives: billing software, Excel sheets, WhatsApp, email, paper forms.",
          "Delete exports and backups you no longer need (s.8(7) duty — and less to leak).",
          "Lock spreadsheets that must stay: password-protect them and limit who can open them.",
          "Pick one person as grievance contact and put their email on your website.",
          "Make 'sanitize before sending' the rule for any file that leaves the company.",
        ],
        tools: ["protect-pdf"],
      },
    ],
    faq: [
      {
        q: "Does the DPDP Act apply to my 5-person business?",
        a: "Yes, if you process personal data digitally. Some obligations are heavier for 'Significant Data Fiduciaries', but consent, security, erasure and grievance duties apply to everyone.",
      },
      {
        q: "What are the penalties?",
        a: "Up to ₹250 crore for failing to take reasonable security safeguards, ₹200 crore for children's-data violations, and other slabs for lesser breaches — per instance, decided by the Data Protection Board.",
      },
      {
        q: "Can I keep using customer data collected before the Act?",
        a: "Yes, but you must notify those users as soon as practicable about the data you hold and its purpose, and honor withdrawal and erasure requests.",
      },
    ],
    tools: ["dpdp-sanitizer", "protect-pdf", "excel-to-csv"],
  },
  {
    slug: "passport-photo-at-home",
    title: "Make a Passport-Size Photo at Home (India Specs, Free)",
    description:
      "Turn a phone photo into a compliant passport-size photo: exact Indian dimensions, white background, correct head size, and a printable sheet — free and private.",
    icon: "🪪",
    updated: "2026-12-31",
    minutes: 5,
    intro: [
      "Studio passport photos cost ₹100–300 and a trip; your phone camera is more than good enough. What actually matters is meeting the specification: size, background, head position and file size. Here's how to get all four right at home.",
    ],
    sections: [
      {
        h2: "Step 1: Take the right source photo",
        list: [
          "Stand facing a window (soft, even light) — not under a ceiling bulb.",
          "Neutral expression, both ears visible where required, no glasses glare.",
          "Have someone shoot from chest height, 1.5–2 metres away — selfies distort faces.",
          "Any background works: you'll replace it in the next step.",
        ],
      },
      {
        h2: "Step 2: Get a pure white background",
        paras: [
          "Indian passport, visa, PAN and most exam forms demand a plain white or off-white background. Instead of hunting for a white wall, remove the background with on-device AI and let the tool fill it white — the photo never leaves your phone or computer.",
        ],
        tools: ["background-remover"],
      },
      {
        h2: "Step 3: Crop to the exact size",
        paras: [
          "The Passport Photo Maker crops to Indian passport spec (51×51mm / 2×2 inch, face 70–80% of height) and other common sizes, positions the head correctly, and can lay out a 4×6 inch printable sheet with 6–8 copies — the same sheet photo studios charge for.",
        ],
        tools: ["passport-photo"],
      },
      {
        h2: "Step 4: Hit the upload size limit",
        paras: [
          "Government portals typically demand 10–50KB for the photo and 4–30KB for the signature. Compress the final JPG to the exact KB target the portal states.",
        ],
        tools: ["compress-image-to-kb"],
      },
    ],
    faq: [
      {
        q: "Which size does an Indian passport need?",
        a: "51mm × 51mm (2×2 inch), colour, white background, face covering 70–80% of the frame, neutral expression. The Passport Photo Maker's India preset matches this.",
      },
      {
        q: "Can I use this for OCI, US visa or PAN card photos?",
        a: "Yes — US visa uses the same 2×2 inch spec; the tool also has presets for other common sizes, and custom dimensions for anything else.",
      },
      {
        q: "Is the AI background removal private?",
        a: "Yes. The model downloads to your device and runs there; the photo is never uploaded.",
      },
    ],
    tools: ["passport-photo", "background-remover", "compress-image-to-kb"],
  },
  {
    slug: "image-size-for-govt-forms",
    title: "Resize a Photo or Signature to 20KB–50KB for Government Forms",
    description:
      "SSC, UPSC, banking and university portals demand photos between 20KB and 50KB and signatures as small as 10KB. Here's how to hit any KB target exactly, free and offline.",
    icon: "📐",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "Every Indian government and exam portal has its own upload rules — '20KB to 50KB, JPG, 200×230 pixels' — and rejects anything else. Normal photo editors let you change quality blindly until you get lucky. The faster way: tools that target the KB number directly.",
    ],
    sections: [
      {
        h2: "Photos: compress to the exact KB range",
        paras: [
          "Open Compress Image to KB, drop the photo, type the upper limit (e.g. 50KB, or a touch under like 48KB), and download. The tool searches for the best quality that fits your number, so you keep maximum sharpness.",
        ],
        tools: ["compress-image-to-kb"],
      },
      {
        h2: "When the portal also fixes pixel dimensions",
        paras: [
          "Many forms specify pixels too — 200×230 for photos, 140×60 for signatures are common SSC/IBPS values. Resize to those pixels first, then compress to the KB target. Doing it in this order preserves the most quality.",
        ],
        tools: ["resize-image", "compress-image-to-kb"],
      },
      {
        h2: "Signatures: scan with your phone",
        list: [
          "Sign with a black or blue pen on plain white paper.",
          "Photograph it from directly above in good light.",
          "Crop tightly to the signature, resize to the stated pixels, compress to the KB limit.",
        ],
        tip: "If the portal wants a specific format (JPG vs PNG), convert it — PNG signatures are often 3–4× larger than JPG at the same size.",
        tools: ["convert-image"],
      },
      {
        h2: "Common portal requirements (quick reference)",
        list: [
          "SSC: photo 20–50KB (200×230px), signature 10–20KB (140×60px).",
          "IBPS/SBI: photo 20–50KB (200×230px), signature 10–20KB (140×60px), thumb impression 20–50KB.",
          "UPSC: photo & signature 20KB–300KB each, 350×350 to 1000×1000px.",
          "Passport Seva: photo up to 1MB, 4.5×3.5cm.",
          "Always re-check your year's notification — limits change.",
        ],
      },
    ],
    faq: [
      {
        q: "Why does the portal keep rejecting my file even at the right KB?",
        a: "Usually the pixel dimensions or format are wrong, not the size. Match all three: format (JPG/PNG), pixels, and KB range.",
      },
      {
        q: "Is a 20KB photo going to look terrible?",
        a: "At 200×230 pixels, 20KB is plenty — that's a small image. Resize to the required pixels first and the quality will look fine.",
      },
    ],
    tools: ["compress-image-to-kb", "resize-image", "convert-image"],
  },
  {
    slug: "extract-text-from-image",
    title: "Extract Text from Images in Hindi, Bengali, Assamese & English (Free OCR)",
    description:
      "Turn photos, screenshots and scans into editable text with on-device OCR that reads English, Hindi, Bengali and Assamese — nothing uploaded, no sign-up.",
    icon: "🔎",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "Retyping a printed page or a screenshot is wasted time. OCR (optical character recognition) does it in seconds — and modern OCR runs entirely inside your browser, which matters when the document is a contract, a certificate or anything you'd rather not upload to an unknown server.",
    ],
    sections: [
      {
        h2: "For photos and screenshots",
        paras: [
          "Open Image to Text, choose the language (English, Hindi, Bengali or Assamese — a rarity among free OCR tools), and drop the image. The recognition model downloads to your device on first use and runs locally; you get selectable, copyable text plus a confidence score.",
        ],
        list: [
          "Shoot straight-on, fill the frame with the text, avoid shadows.",
          "Higher-contrast images (dark text, light paper) read dramatically better.",
          "For two-column layouts, crop each column and run them separately.",
        ],
        tools: ["image-to-text"],
      },
      {
        h2: "For scanned PDFs",
        paras: [
          "A scanned PDF is just images in a wrapper — you can't search or copy from it. PDF OCR reads every page and gives you the full text; it can also rebuild the file as a searchable PDF, where an invisible text layer sits behind the scan so Ctrl+F and copy-paste work while the document looks unchanged.",
        ],
        tools: ["pdf-ocr"],
      },
      {
        h2: "After extraction: clean up and reuse",
        list: [
          "Count words or characters for forms with limits.",
          "Fix letter case in one click (UPPERCASE ↔ Title Case).",
          "Have the text read aloud to proof it against the original.",
        ],
        tools: ["word-counter", "case-converter", "text-to-speech"],
      },
    ],
    faq: [
      {
        q: "How accurate is it for Hindi and Bengali?",
        a: "On clean print (books, letters, certificates), accuracy is high. Handwriting, decorative fonts and low-light photos reduce it — a sharper, straighter photo is the biggest single improvement you can make.",
      },
      {
        q: "Is anything uploaded?",
        a: "No. The OCR engine (Tesseract compiled to WebAssembly) and its language models run in your browser. Your images never leave your device.",
      },
      {
        q: "Can it read Assamese?",
        a: "Yes — Assamese is a first-class language option, which almost no free online OCR offers.",
      },
    ],
    tools: ["image-to-text", "pdf-ocr", "word-counter"],
  },
  {
    slug: "pdf-to-word-free",
    title: "Convert PDF to Word Free — Without Uploading Your Document",
    description:
      "Turn a PDF into an editable .docx in your browser, what converts well vs. what doesn't, and how to handle scanned PDFs with OCR first.",
    icon: "📝",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "The top search results for 'PDF to Word' are upload services: your contract or offer letter goes to their server, with a privacy policy you'll never read. For most documents that trade-off is unnecessary — conversion can happen right in your browser.",
    ],
    sections: [
      {
        h2: "The 60-second conversion",
        paras: [
          "Open PDF to Word, drop the file, download the .docx. The tool reads each page's real text (not a picture of it), reconstructs paragraphs and headings, and builds a Word file you can edit anywhere — Word, Google Docs, LibreOffice.",
        ],
        tools: ["pdf-to-word"],
      },
      {
        h2: "What converts well — and what to expect",
        list: [
          "Letters, reports, articles: near-perfect text with paragraphs intact.",
          "Multi-column layouts: text arrives in reading order, but you'll re-flow columns yourself.",
          "Tables: content comes through; intricate borders may need a touch-up.",
          "Forms with boxes and lines: expect to rebuild layout — PDFs store position, not structure.",
        ],
      },
      {
        h2: "Scanned PDF? OCR it first",
        paras: [
          "If you can't select text in your PDF viewer, it's a scan — there is no text to convert yet. Run it through PDF OCR first (English, Hindi, Bengali, Assamese), then convert the result, or just copy the recognized text straight into Word.",
        ],
        tools: ["pdf-ocr"],
      },
      {
        h2: "Going the other way",
        paras: [
          "Finished editing? Word to PDF rebuilds a clean, universally readable PDF — same privacy, nothing uploaded.",
        ],
        tools: ["word-to-pdf"],
      },
    ],
    faq: [
      {
        q: "Will my formatting be identical?",
        a: "Text, paragraphs and basic styling convert faithfully. Complex magazine-style layouts won't be pixel-identical — that's true of every converter, because PDF stores printed positions, not document structure.",
      },
      {
        q: "Is there a page or size limit?",
        a: "No artificial limits — processing power is your own device's. Very large files simply take longer.",
      },
    ],
    tools: ["pdf-to-word", "pdf-ocr", "word-to-pdf"],
  },
  {
    slug: "merge-organize-pdf",
    title: "Merge, Reorder and Number PDF Pages — the Clean Way",
    description:
      "Combine multiple PDFs into one professional document: merge files, drag pages into order, delete extras, add page numbers and a watermark — all offline in your browser.",
    icon: "🧩",
    updated: "2026-12-31",
    minutes: 4,
    intro: [
      "Submitting a tender, a visa application or a project report usually means turning a folder of PDFs into one tidy document, in the right order, with page numbers. Here's the clean workflow — no installs, no uploads, no watermark-stamped trial software.",
    ],
    sections: [
      {
        h2: "Step 1: Merge the files",
        paras: [
          "Drop all your PDFs into Merge PDF, drag them into the right order, and combine. File order is preserved exactly as you arrange it.",
        ],
        tools: ["merge-pdf"],
      },
      {
        h2: "Step 2: Fix the pages",
        paras: [
          "Open the merged file in the PDF Editor to see every page as a thumbnail: drag to reorder, rotate the sideways scans, delete blank or duplicate pages. This visual pass catches the mistakes that make applications look careless.",
        ],
        tools: ["pdf-editor"],
      },
      {
        h2: "Step 3: Add page numbers",
        paras: [
          "Reviewers expect 'page 4 of 12' to mean something. Add Page Numbers stamps clean numbering in your chosen corner and format.",
        ],
        tools: ["pdf-page-numbers"],
      },
      {
        h2: "Optional: watermark and protect",
        paras: [
          "Sharing a draft or something confidential? Stamp a diagonal DRAFT or CONFIDENTIAL watermark, and password-protect the final file before it goes out.",
        ],
        tools: ["pdf-watermark", "protect-pdf"],
      },
    ],
    faq: [
      {
        q: "Does merging reduce quality?",
        a: "No — pages are copied into the new file untouched. If you also need the result smaller, compress it as a final step.",
      },
      {
        q: "Can I merge 50 files at once?",
        a: "Yes. Everything runs on your device, so the only limit is your computer's memory — far beyond what upload services allow on free tiers.",
      },
    ],
    tools: ["merge-pdf", "pdf-editor", "pdf-page-numbers"],
  },
  {
    slug: "free-resume-pdf",
    title: "Make a Clean, ATS-Friendly Resume PDF — Free, No Sign-Up",
    description:
      "Build a professional single-page resume PDF in your browser: what ATS-friendly actually means, what to include, and how to keep the file lean for job portals.",
    icon: "📋",
    updated: "2026-12-31",
    minutes: 5,
    intro: [
      "Most 'free resume builders' charge at the download button or stamp a watermark. And over-designed templates backfire anyway: applicant tracking systems (ATS) read resumes as text, and two-column graphics-heavy layouts confuse them. A clean single-column PDF wins on both fronts.",
    ],
    sections: [
      {
        h2: "Build it in the browser",
        paras: [
          "The Resume Builder gives you a live preview as you type: contact details, a summary, experience with bullet points, education and skills. It generates a real text-based PDF (not an image), which is exactly what ATS systems parse best. Your draft autosaves locally in your browser — nothing is sent anywhere.",
        ],
        tools: ["resume-builder"],
      },
      {
        h2: "What ATS-friendly means in practice",
        list: [
          "Single column, standard section headings (Experience, Education, Skills).",
          "Real text, not graphics — no photos, icons, charts or text boxes.",
          "Simple bullet points starting with verbs: built, led, reduced, shipped.",
          "Dates in a consistent format; no headers/footers carrying key info.",
        ],
      },
      {
        h2: "Content that gets interviews",
        list: [
          "Lead each bullet with the result: 'Cut report preparation time 40% by automating exports' beats 'Responsible for reports'.",
          "Mirror the job posting's keywords where they're honestly true — ATS matching is largely keyword matching.",
          "One page for under ~8 years of experience; recruiters skim in seconds.",
        ],
      },
      {
        h2: "Before you upload it",
        paras: [
          "Job portals often cap resume uploads at 500KB–1MB. A text-based PDF sails under that, but if you've added anything heavy, compress it. Sending to a specific company? Consider a quick personalised cover note — then PDF it the same way.",
        ],
        tools: ["compress-pdf", "word-to-pdf"],
      },
    ],
    faq: [
      {
        q: "Is the resume builder really free?",
        a: "Completely — no account, no watermark, unlimited downloads. The PDF is generated by your own browser.",
      },
      {
        q: "Where is my resume data stored?",
        a: "Only in your browser's local storage on your device, so you can come back and edit. It is never uploaded; clearing browser data removes it.",
      },
      {
        q: "Should I add a photo?",
        a: "For India, US and UK applications: no — ATS systems can't read it and many recruiters prefer no photo. (Photos are customary in some EU and Gulf markets; know your market.)",
      },
    ],
    tools: ["resume-builder", "compress-pdf"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function relatedGuides(guide: Guide, n = 3): Guide[] {
  return GUIDES.filter((g) => g.slug !== guide.slug).slice(0, n);
}
