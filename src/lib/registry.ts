export type CategoryId =
  | "ai"
  | "pdf"
  | "image"
  | "developer"
  | "text"
  | "data"
  | "media"
  | "calculators"
  | "business"
  | "security"
  | "office";

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  blurb: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Tool {
  slug: string;
  name: string;
  short: string;
  description: string;
  category: CategoryId;
  keywords: string[];
  steps: string[];
  faq: Faq[];
}

export const CATEGORIES: Category[] = [
  {
    id: "office",
    name: "Office & Compliance",
    icon: "🏢",
    blurb:
      "Meeting minutes and DPDP compliance - serious office work, done privately on your device.",
  },
  {
    id: "ai",
    name: "AI Tools",
    icon: "✨",
    blurb:
      "Real AI that runs on YOUR device — models load into your browser, your files still never leave it.",
  },
  {
    id: "pdf",
    name: "PDF Tools",
    icon: "📄",
    blurb: "Merge, split, convert and edit PDFs — processed locally, never uploaded.",
  },
  {
    id: "image",
    name: "Image Tools",
    icon: "🖼️",
    blurb: "Compress, resize, convert and inspect images right in your browser.",
  },
  {
    id: "developer",
    name: "Developer Tools",
    icon: "🛠️",
    blurb: "Formatters, encoders, generators and testers for everyday dev work.",
  },
  {
    id: "text",
    name: "Text Tools",
    icon: "✏️",
    blurb: "Count, convert, compare and clean up text instantly.",
  },
  {
    id: "data",
    name: "Data Tools",
    icon: "📊",
    blurb: "Convert between CSV, JSON and other data formats locally.",
  },
  {
    id: "media",
    name: "Video & Audio Tools",
    icon: "🎬",
    blurb: "Convert, trim and compress video and audio — all on your device.",
  },
  {
    id: "calculators",
    name: "Calculators",
    icon: "🧮",
    blurb: "Everyday calculators — age, loans, investments, tax and health.",
  },
  {
    id: "business",
    name: "Business Tools",
    icon: "🧾",
    blurb: "Invoices and business documents, created privately on your device.",
  },
  {
    id: "security",
    name: "Security Tools",
    icon: "🔐",
    blurb: "Passwords and hashes, generated on your device only.",
  },
];

const PRIVACY_FAQ: Faq = {
  q: "Are my files uploaded to a server?",
  a: "No. This tool runs 100% in your browser using JavaScript and WebAssembly. Your files never leave your device — you can verify in your browser's DevTools Network tab that nothing is uploaded.",
};

export const TOOLS: Tool[] = [
  // ---------------- AI ----------------
  {
    slug: "image-to-text",
    name: "Image to Text (OCR)",
    short: "Extract text from photos & scans — English, Hindi, Bengali, Assamese.",
    description:
      "Free OCR that extracts text from images, photos and scans in English, Hindi (हिन्दी), Bengali (বাংলা) and Assamese (অসমীয়া), using AI that runs entirely in your browser. No uploads, no sign-up — your documents never leave your device.",
    category: "ai",
    keywords: [
      "ocr online",
      "extract text from image",
      "photo to text",
      "scan to text",
      "free ocr",
      "hindi ocr",
      "bengali ocr",
      "bangla ocr",
      "assamese ocr",
    ],
    steps: [
      "Choose the document language (English, Hindi, Bengali or Assamese).",
      "Drop an image (photo, screenshot or scan) into the box — the OCR engine reads it locally.",
      "Copy or download the extracted text.",
    ],
    faq: [
      {
        q: "Is my document uploaded to a server?",
        a: "No. The OCR engine (Tesseract, compiled to WebAssembly) downloads into your browser once and then processes your image on your own device. You can verify in DevTools that your image is never uploaded.",
      },
      {
        q: "Which languages are supported?",
        a: "English, Hindi (हिन्दी), Bengali (বাংলা) and Assamese (অসমীয়া) — including mixed documents (e.g. Hindi + English). Each language model (0.5–2 MB) is cached by your browser after first use. More languages are coming.",
      },
      {
        q: "How accurate is it?",
        a: "Very good on clear scans, screenshots and printed text. Accuracy drops on handwriting, low-resolution photos or skewed text — crop and straighten the image for best results.",
      },
    ],
  },
  {
    slug: "pdf-ocr",
    name: "PDF OCR (Scanned PDF to Text)",
    short: "Scanned PDF → text or a searchable PDF, on your device.",
    description:
      "Free OCR for scanned PDFs: extract text from scanned or photographed PDF documents in English, Hindi (हिन्दी), Bengali (বাংলা) and Assamese (অসমীয়া), or download a searchable PDF with an invisible text layer. Every page is read by AI running entirely in your browser — your documents are never uploaded.",
    category: "ai",
    keywords: [
      "pdf ocr",
      "scanned pdf to text",
      "extract text from scanned pdf",
      "ocr pdf online free",
      "searchable pdf",
      "hindi pdf ocr",
      "bengali pdf ocr",
    ],
    steps: [
      "Choose the document language (English, Hindi, Bengali or Assamese).",
      "Drop a scanned PDF — each page is rendered and read locally, with per-page progress.",
      "Copy the text, download it as .txt, or download a searchable PDF (your scan + an invisible, selectable text layer).",
    ],
    faq: [
      {
        q: "Is my PDF uploaded to a server?",
        a: "No. The PDF is rendered page by page with PDF.js and read by the Tesseract OCR engine (WebAssembly), all inside your browser. Nothing is transmitted — you can verify in your DevTools Network tab.",
      },
      {
        q: "How long does a large PDF take?",
        a: "Roughly 2–5 seconds per page on a typical laptop, since your own device does the work. A progress bar shows which page is being read. Very large PDFs are fine — there is no page limit.",
      },
      {
        q: "What is a searchable PDF?",
        a: "Your original scan, pixel for pixel, with the recognized words added as an invisible layer at their exact positions — so you can select, copy and Ctrl+F the document. The invisible layer currently supports Latin (English) text; for Hindi, Bengali and Assamese use the .txt export.",
      },
      {
        q: "My PDF already has selectable text — do I need OCR?",
        a: "No. If you can select text in the PDF, it isn't scanned. OCR is for PDFs that are images inside (scans, photos, faxes), where text can't be selected or copied.",
      },
    ],
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    short: "Remove image backgrounds with on-device AI.",
    description:
      "Remove the background from any photo using an AI model that runs 100% in your browser. Free, unlimited, no sign-up — and your photos are never uploaded anywhere.",
    category: "ai",
    keywords: ["remove background", "transparent background", "background eraser", "cutout"],
    steps: [
      "Drop a photo into the box.",
      "The AI model (~45 MB) loads into your browser once, then cuts out the subject locally.",
      "Preview the result and download a transparent PNG.",
    ],
    faq: [
      {
        q: "Is my photo uploaded to a server?",
        a: "No. The segmentation model downloads into your browser (cached after the first use) and the photo is processed by your own CPU. Nothing is transmitted — verify it in your DevTools Network tab.",
      },
      {
        q: "Why does the first run take a while?",
        a: "The AI model (~45 MB) has to download and initialize the first time. After that it's cached by your browser and runs much faster.",
      },
      {
        q: "Is it really free and unlimited?",
        a: "Yes. Because your device does the computing, there are no server costs — so there's no credit system, watermark or daily limit.",
      },
    ],
  },

  // ---------------- PDF ----------------
  {
    slug: "pdf-editor",
    name: "PDF Editor",
    short: "Reorder, rotate, delete pages; add text & signatures.",
    description:
      "Free visual PDF editor in your browser: reorder, rotate and delete pages, add text and draw your signature, then download — the document never leaves your device.",
    category: "pdf",
    keywords: ["pdf editor free", "edit pdf online", "sign pdf", "add text to pdf", "rearrange pdf pages", "delete pdf pages"],
    steps: [
      "Drop a PDF — every page appears as a thumbnail.",
      "Reorder, rotate or delete pages; then switch to the annotate tab to place text or draw a signature anywhere.",
      "Download the edited PDF.",
    ],
    faq: [
      {
        q: "Is this really private? I'm signing contracts.",
        a: "Yes — this is exactly the use case we built it for. The PDF is rendered, edited and rebuilt by your own browser. Nothing (not the document, not your signature) is ever transmitted. You can disconnect from the internet after the page loads and it still works.",
      },
      {
        q: "Can I edit the PDF's existing text?",
        a: "Not yet — this editor adds new text, signatures and page operations on top of the original content, which covers filling forms, signing, and fixing page order. Rewriting existing text requires rebuilding the document's internals and is on our roadmap.",
      },
      {
        q: "Is the drawn signature legally valid?",
        a: "In many jurisdictions a drawn electronic signature is acceptable for everyday agreements, but requirements vary — for high-stakes documents check whether a certificate-based digital signature is required.",
      },
    ],
  },
  {
    slug: "sign-pdf",
    name: "Sign PDF",
    short: "Draw your signature and place it on any PDF — private.",
    description:
      "Sign a PDF free: draw your signature, place and resize it on any page, add text like dates and names, and download. The document and your signature never leave your device.",
    category: "pdf",
    keywords: ["sign pdf", "esign pdf free", "add signature to pdf", "pdf signature online", "sign document online free"],
    steps: [
      "Drop the PDF and open the 'Add text & signature' tab.",
      "Draw your signature on the pad, place it, then drag and resize it; add text for dates or names.",
      "Download the signed PDF.",
    ],
    faq: [
      {
        q: "Is it safe to sign contracts here?",
        a: "This is the safest way to sign online: other e-sign sites receive your contract and your signature on their servers. Here everything happens in your browser — you can even go offline after the page loads.",
      },
      {
        q: "Is a drawn signature legally valid?",
        a: "In many jurisdictions a drawn electronic signature is acceptable for everyday agreements, but requirements vary — for high-stakes documents check whether a certificate-based digital signature is required.",
      },
      {
        q: "Can I also fix page order while signing?",
        a: "Yes — the first tab lets you reorder, rotate and delete pages before you sign.",
      },
    ],
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    short: "Convert a PDF to an editable Word (.docx) file.",
    description:
      "Convert PDF to Word free in your browser: get an editable .docx with text, sizes and bold formatting preserved — no upload, no sign-up, no watermark, no page limit.",
    category: "pdf",
    keywords: ["pdf to word", "pdf to docx", "convert pdf to word free", "pdf to word converter online", "editable pdf"],
    steps: [
      "Drop a PDF — conversion starts immediately on your device.",
      "Each page's text is rebuilt as editable paragraphs with sizes and bold kept.",
      "The .docx downloads automatically; open it in Word, Google Docs or LibreOffice.",
    ],
    faq: [
      {
        q: "Is my document uploaded anywhere?",
        a: "No — unlike most PDF-to-Word sites, the conversion runs entirely in your browser. Contracts, statements and reports never leave your device.",
      },
      {
        q: "Will it look exactly like the PDF?",
        a: "Text, reading order, font sizes and bold are preserved, and every page starts on a new page. Complex layouts (multi-column pages, floating boxes, images) come out simplified — all the text is there and editable, but heavy layouts may need tidying.",
      },
      {
        q: "My PDF is a scan and the Word file is empty — why?",
        a: "Scanned PDFs contain pictures of text, not text. Run the file through our free PDF OCR tool first (it supports English, Hindi, Bengali and Assamese), download the searchable PDF, then convert that to Word.",
      },
    ],
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    short: "Convert .docx documents to clean PDFs.",
    description:
      "Convert Word to PDF free in your browser: headings, bold/italic, lists, tables and images carried into a clean PDF — no upload, no sign-up, no watermark.",
    category: "pdf",
    keywords: ["word to pdf", "docx to pdf", "convert word to pdf free", "doc to pdf online"],
    steps: [
      "Drop a .docx file — conversion starts immediately on your device.",
      "Headings, formatting, lists, tables and images are laid out on clean A4 pages.",
      "The PDF downloads automatically.",
    ],
    faq: [
      {
        q: "Is my document uploaded?",
        a: "No — the .docx is parsed and the PDF is built entirely by your browser. Confidential documents stay on your device.",
      },
      {
        q: "Will the PDF match Word exactly?",
        a: "It produces a clean, consistently typeset PDF with your headings, emphasis, lists, tables and images. It's a simplified re-layout rather than a pixel clone — fine for sharing and printing text documents.",
      },
      {
        q: "Does it take old .doc files?",
        a: "Only .docx (Word 2007 and newer). For an old .doc, open it in Word or Google Docs and save as .docx first.",
      },
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    short: "Shrink a PDF's file size with quality presets.",
    description:
      "Compress PDF files to a fraction of their size with three quality presets. Great for scanned documents and email attachments — processed entirely in your browser, no uploads.",
    category: "pdf",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "pdf compressor free"],
    steps: [
      "Drop a PDF file into the box.",
      "Pick a compression level (high quality, balanced or smallest).",
      "Compare before/after sizes and download.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "How much smaller will my PDF get?",
        a: "Scanned and image-heavy PDFs typically shrink 50–90%. The tool re-encodes each page as an optimized image; if your PDF is already small and text-only, compression may not help and the tool will tell you.",
      },
      {
        q: "Will the text still be selectable?",
        a: "No — pages are re-encoded as images, which is how the big savings are achieved. If you need selectable text afterwards, run the result through our free PDF OCR tool.",
      },
    ],
  },
  {
    slug: "unlock-pdf",
    name: "Unlock PDF",
    short: "Remove a PDF password or restrictions.",
    description:
      "Remove password protection and restrictions from a PDF you own. The password is used only on your device — the file is never uploaded.",
    category: "pdf",
    keywords: ["unlock pdf", "remove pdf password", "decrypt pdf", "pdf password remover"],
    steps: [
      "Drop the locked PDF. If it needs a password to open, enter it.",
      "The PDF is decrypted and rebuilt on your device.",
      "Download the unlocked copy — no password, no restrictions.",
    ],
    faq: [
      {
        q: "Is my password or file sent anywhere?",
        a: "No. The PDF is decrypted by your own browser; the password never leaves your device. You can verify in DevTools that nothing is uploaded.",
      },
      {
        q: "Can it crack a password I don't know?",
        a: "No — you need the password for password-protected PDFs. This tool is for removing protection from documents you own or are authorized to use.",
      },
    ],
  },
  {
    slug: "protect-pdf",
    name: "Protect PDF",
    short: "Add password encryption to a PDF.",
    description:
      "Password-protect a PDF with encryption, right in your browser. The password and file never leave your device — safer than any upload-based tool.",
    category: "pdf",
    keywords: ["password protect pdf", "encrypt pdf", "lock pdf", "secure pdf"],
    steps: [
      "Drop a PDF file into the box.",
      "Choose a password (and keep it safe — it can't be recovered).",
      "Download the encrypted PDF; it will require the password to open.",
    ],
    faq: [
      {
        q: "Is this safer than online PDF protectors?",
        a: "Yes — most sites upload your document and password to their servers. Here the encryption happens in your browser, so the unprotected file and the password never exist anywhere but your device.",
      },
      {
        q: "What if I forget the password?",
        a: "It cannot be recovered — there's no server copy and the encryption is real. Keep the password somewhere safe, and keep your original unprotected file.",
      },
    ],
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    short: "Combine multiple PDFs into one file.",
    description:
      "Merge two or more PDF files into a single document, in the order you choose. Free, private and processed entirely in your browser — no uploads.",
    category: "pdf",
    keywords: ["combine pdf", "join pdf", "pdf merger"],
    steps: [
      "Drop two or more PDF files into the box (or click to browse).",
      "Reorder the files if needed.",
      "Click Merge and download the combined PDF.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Is there a file size or page limit?",
        a: "No hard limit. Since everything runs on your device, the only limit is your computer's memory. Hundreds of pages are no problem.",
      },
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    short: "Split a PDF into separate pages or ranges.",
    description:
      "Split a PDF into individual pages or extract a custom page range. Download results as separate PDFs in a ZIP. 100% local processing.",
    category: "pdf",
    keywords: ["pdf splitter", "separate pdf pages", "extract pages"],
    steps: [
      "Drop a PDF file into the box.",
      "Choose to split every page, or enter ranges like 1-3, 5, 8-10.",
      "Download the resulting PDFs as a ZIP file.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "How do I write page ranges?",
        a: "Use commas and dashes: \"1-3, 5, 8-10\" produces one PDF with pages 1–3, one with page 5, and one with pages 8–10.",
      },
    ],
  },
  {
    slug: "extract-pdf-pages",
    name: "Extract PDF Pages",
    short: "Pull selected pages out into a new PDF.",
    description:
      "Extract specific pages from a PDF into a new document. Enter page numbers or ranges and download instantly — nothing is uploaded.",
    category: "pdf",
    keywords: ["pdf page extractor", "select pdf pages"],
    steps: [
      "Drop a PDF file into the box.",
      "Enter the pages to keep, e.g. 2, 4-6, 9.",
      "Download the new PDF containing only those pages.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    short: "Rotate all pages or selected pages.",
    description:
      "Rotate PDF pages by 90°, 180° or 270°. Fix scanned documents in seconds, privately, in your browser.",
    category: "pdf",
    keywords: ["rotate pdf pages", "fix pdf orientation"],
    steps: [
      "Drop a PDF file into the box.",
      "Choose the rotation angle and which pages to rotate.",
      "Download the rotated PDF.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    short: "Turn JPG, PNG or WebP images into a PDF.",
    description:
      "Convert one or many images (JPG, PNG, WebP) into a single PDF document. Reorder pages before export. Free and fully local.",
    category: "pdf",
    keywords: ["jpg to pdf", "png to pdf", "image to pdf converter"],
    steps: [
      "Drop images into the box in any order.",
      "Reorder them and pick a page size.",
      "Click Convert and download your PDF.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Which image formats are supported?",
        a: "JPG, PNG and WebP. Each image becomes one PDF page, scaled to fit the page size you choose.",
      },
    ],
  },
  {
    slug: "pdf-to-images",
    name: "PDF to Images",
    short: "Export each PDF page as a PNG or JPG.",
    description:
      "Convert PDF pages to high-quality PNG or JPG images. Choose the resolution and download all pages as a ZIP. Processed on your device.",
    category: "pdf",
    keywords: ["pdf to png", "pdf to jpg", "pdf page image"],
    steps: [
      "Drop a PDF file into the box.",
      "Pick the image format and quality/scale.",
      "Download all pages as images in a ZIP.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "pdf-watermark",
    name: "Watermark PDF",
    short: "Stamp text diagonally across every page.",
    description:
      "Add a text watermark (like CONFIDENTIAL or DRAFT) across every page of a PDF. Control size, color and opacity. No uploads, no sign-up.",
    category: "pdf",
    keywords: ["add watermark pdf", "stamp pdf", "confidential watermark"],
    steps: [
      "Drop a PDF file into the box.",
      "Type your watermark text and adjust size and opacity.",
      "Download the watermarked PDF.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "pdf-page-numbers",
    name: "Add Page Numbers to PDF",
    short: "Number every page, bottom center or corners.",
    description:
      "Add page numbers to a PDF in your chosen position and starting number. Everything happens locally in your browser.",
    category: "pdf",
    keywords: ["pdf page numbers", "number pdf pages"],
    steps: [
      "Drop a PDF file into the box.",
      "Choose the position and starting number.",
      "Download the numbered PDF.",
    ],
    faq: [PRIVACY_FAQ],
  },

  {
    slug: "crop-pdf",
    name: "Crop PDF",
    short: "Trim margins off every page, with a live preview.",
    description:
      "Crop PDF margins free in your browser: set top, bottom, left and right trims in millimetres, preview the crop box on the first page, and download. No uploads, no sign-up.",
    category: "pdf",
    keywords: ["crop pdf", "trim pdf margins", "cut pdf whitespace", "pdf crop online"],
    steps: [
      "Drop a PDF into the box.",
      "Set the margins to trim — the preview shows the crop area.",
      "Download the cropped PDF.",
    ],
    faq: [
      {
        q: "Is the cropped area deleted from the file?",
        a: "Cropping sets the visible page area, so viewers and printers show only the cropped region. The original content stays inside the file; to permanently remove sensitive content, use redaction instead of cropping.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "compare-pdf",
    name: "Compare PDF",
    short: "See exactly what changed between two versions.",
    description:
      "Compare two PDF files free in your browser: a page-by-page view highlights every added and removed piece of text between the original and the edited version. No uploads, no sign-up.",
    category: "pdf",
    keywords: ["compare pdf", "pdf diff", "difference between two pdfs", "compare contract versions"],
    steps: [
      "Drop the original PDF on the left and the changed PDF on the right.",
      "Click Compare — differences are highlighted page by page.",
      "Added text shows in green, removed text in red.",
    ],
    faq: [
      {
        q: "What kinds of changes does it detect?",
        a: "It compares the text of each page, so edits, insertions and deletions are highlighted. Changes to images, fonts or layout are not detected, and scanned PDFs need OCR first (our PDF OCR tool can make them searchable).",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "scan-to-pdf",
    name: "Scan to PDF",
    short: "Camera or photos → clean multi-page PDF.",
    description:
      "Scan documents to PDF free with your phone or laptop camera: capture pages, or add existing photos, apply a black-and-white document filter, reorder, and download one PDF. Nothing is uploaded.",
    category: "pdf",
    keywords: ["scan to pdf", "camera scanner", "photo to pdf scanner", "document scanner online"],
    steps: [
      "Open the camera and capture each page, or add photos from your gallery.",
      "Reorder or remove pages in the preview strip.",
      "Download the combined PDF.",
    ],
    faq: [
      {
        q: "Do my document photos get uploaded?",
        a: "No. The camera feed, the filter and the PDF assembly all run on your device. The page never sends your captures anywhere.",
      },
      PRIVACY_FAQ,
    ],
  },

  // ---------------- IMAGE ----------------
  {
    slug: "compress-image",
    name: "Compress Image",
    short: "Shrink JPG/PNG/WebP file size with a quality slider.",
    description:
      "Compress images to a smaller file size without visible quality loss. Live before/after size comparison. Your photos never leave your device.",
    category: "image",
    keywords: ["image compressor", "reduce image size", "shrink photo"],
    steps: [
      "Drop one or more images into the box.",
      "Adjust the quality slider and output format.",
      "Compare sizes and download the compressed images.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "How much smaller will my image get?",
        a: "Typically 60–90% smaller for photos converted to WebP or JPG at quality 70–80, with little visible difference.",
      },
    ],
  },
  {
    slug: "resize-image",
    name: "Resize Image",
    short: "Resize to exact pixels or a percentage.",
    description:
      "Resize images to exact dimensions or by percentage, with optional aspect-ratio lock. Fast, free and fully private.",
    category: "image",
    keywords: ["image resizer", "resize photo", "change image dimensions"],
    steps: [
      "Drop an image into the box.",
      "Enter a new width/height or a percentage.",
      "Download the resized image.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "convert-image",
    name: "Convert Image",
    short: "Convert between PNG, JPG and WebP.",
    description:
      "Convert images between PNG, JPG and WebP formats in one click. Batch-friendly and processed entirely in your browser.",
    category: "image",
    keywords: ["png to jpg", "jpg to webp", "webp to png", "image converter"],
    steps: [
      "Drop one or more images into the box.",
      "Pick the output format (PNG, JPG or WebP).",
      "Download the converted files.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "flip-rotate-image",
    name: "Flip & Rotate Image",
    short: "Rotate 90°/180° or mirror horizontally/vertically.",
    description:
      "Rotate images in 90° steps or flip them horizontally and vertically. Instant preview, no uploads.",
    category: "image",
    keywords: ["rotate image", "flip image", "mirror photo"],
    steps: [
      "Drop an image into the box.",
      "Click rotate or flip buttons until it looks right.",
      "Download the result.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "image-color-picker",
    name: "Image Color Picker",
    short: "Click anywhere on an image to get its color.",
    description:
      "Pick colors from any image: click to get HEX, RGB and HSL values with a copy button and palette history. Runs locally.",
    category: "image",
    keywords: ["color picker from image", "get hex from photo", "eyedropper"],
    steps: [
      "Drop an image into the box.",
      "Click any pixel to sample its color.",
      "Copy the HEX/RGB/HSL value.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "favicon-generator",
    name: "Favicon Generator",
    short: "Make favicons in all sizes from one image.",
    description:
      "Generate a complete favicon set (16–512px PNGs plus favicon.ico and HTML snippet) from a single square image. Fully local.",
    category: "image",
    keywords: ["favicon maker", "ico generator", "site icon"],
    steps: [
      "Drop a square-ish image (ideally 512×512 or larger).",
      "Preview the generated sizes.",
      "Download the full set as a ZIP with an HTML snippet.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Which sizes are included?",
        a: "favicon.ico (16/32/48), plus PNGs at 16, 32, 48, 180 (Apple touch), 192 and 512 pixels — everything a modern site needs.",
      },
    ],
  },

  {
    slug: "compress-image-to-kb",
    name: "Compress Image to 20KB / 50KB / 100KB",
    short: "Hit an exact file-size limit for forms and portals.",
    description:
      "Compress a photo to an exact size limit — 20 KB, 50 KB, 100 KB or any custom target — for government forms, exam portals and job applications. Processed on your device, never uploaded.",
    category: "image",
    keywords: ["compress image to 20kb", "compress image to 50kb", "compress jpg to 100kb", "reduce photo size in kb", "photo size reducer for forms"],
    steps: [
      "Drop your photo (JPG, PNG, WebP…).",
      "Pick the KB limit your form demands, or type a custom one.",
      "Download a JPG guaranteed at or under that size.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "How does it hit the exact size?",
        a: "It searches for the best JPG quality that fits under your limit, and only shrinks the dimensions if even the lowest quality is too big — so you keep the most detail possible within the limit.",
      },
      {
        q: "Why is the output always JPG?",
        a: "JPG gives the smallest files for photos, and the portals that enforce KB limits almost always accept (or require) JPG.",
      },
    ],
  },
  {
    slug: "passport-photo",
    name: "Passport Size Photo Maker",
    short: "Print-ready passport photos with background change — private.",
    description:
      "Make passport size photos free: crop to 35×45 mm (India/UK/EU), 2×2 in (US) or 35×35 mm at 300 DPI, change the background to white, blue or red with on-device AI, and download a single photo or a 4×6 print sheet. Your photo never leaves your device.",
    category: "image",
    keywords: ["passport size photo maker", "passport photo online free", "35x45 photo", "2x2 photo maker", "passport photo background white"],
    steps: [
      "Upload a photo and pick the size your document requires.",
      "Drag and zoom so the face fills the frame; optionally switch the background to white, blue or red (AI runs on your device).",
      "Download the single photo or a 4×6 inch print sheet full of copies.",
    ],
    faq: [
      {
        q: "Is this safe for an ID photo?",
        a: "Safer than any other passport-photo site: the photo and the AI background removal run entirely on your device. Your face is never uploaded to anyone's server.",
      },
      {
        q: "Will it print at the right physical size?",
        a: "Yes — output is 300 DPI, so 35×45 mm comes out exactly 413×531 pixels. The 4×6 inch sheet prints at any photo studio or home printer with cut guides included.",
      },
      {
        q: "Which size do I need?",
        a: "India, the UK and most of Europe use 35×45 mm; the US uses 2×2 inches. Always check your specific form — then pick that preset.",
      },
    ],
  },
  {
    slug: "heic-to-jpg",
    name: "HEIC to JPG",
    short: "Convert iPhone photos (HEIC) to JPG or PNG.",
    description:
      "Convert iPhone HEIC/HEIF photos to JPG or PNG right in your browser. Batch convert supported — your photos are never uploaded.",
    category: "image",
    keywords: ["heic to jpg", "heic converter", "iphone photo converter", "heif to jpeg", "open heic file"],
    steps: [
      "Drop one or more .heic photos (straight from your iPhone).",
      "Pick JPG or PNG and the quality.",
      "Download the converted photos.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Why can't my computer open HEIC files?",
        a: "HEIC is Apple's default photo format since iOS 11, but Windows and many apps can't open it without extra codecs. Converting to JPG makes photos work everywhere.",
      },
      {
        q: "Is there a limit on how many photos I can convert?",
        a: "No — convert as many as you like. Everything runs on your device, so there's nothing to limit.",
      },
    ],
  },

  // ---------------- DEVELOPER ----------------
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    short: "Pretty-print, minify and validate JSON.",
    description:
      "Format, validate and minify JSON with clear error messages showing exactly where parsing failed. Your data stays in your browser.",
    category: "developer",
    keywords: ["json beautifier", "json validator", "json minify", "pretty print json"],
    steps: [
      "Paste JSON into the input panel.",
      "Click Format or Minify — errors are pinpointed instantly.",
      "Copy or download the result.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Can it handle large JSON files?",
        a: "Yes — multi-megabyte JSON formats in well under a second since there's no network round-trip.",
      },
    ],
  },
  {
    slug: "base64-encode-decode",
    name: "Base64 Encode / Decode",
    short: "Convert text and files to/from Base64.",
    description:
      "Encode text or files to Base64 and decode Base64 back to text, with full Unicode support and data-URI output for files.",
    category: "developer",
    keywords: ["base64 encoder", "base64 decoder", "file to base64", "data uri"],
    steps: [
      "Paste text (or drop a file) into the input.",
      "Choose Encode or Decode.",
      "Copy the result or data URI.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "url-encode-decode",
    name: "URL Encode / Decode",
    short: "Percent-encode or decode URLs and query strings.",
    description:
      "Encode text for safe use in URLs or decode percent-encoded strings, with component and full-URL modes.",
    category: "developer",
    keywords: ["url encoder", "percent encoding", "uri decode"],
    steps: [
      "Paste your text or URL.",
      "Choose Encode or Decode (component or full URL).",
      "Copy the result.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "uuid-generator",
    name: "UUID Generator",
    short: "Generate v4 UUIDs, one or in bulk.",
    description:
      "Generate cryptographically random UUID v4 identifiers — single or in bulk, with uppercase and no-dash options.",
    category: "developer",
    keywords: ["uuid v4", "guid generator", "random id"],
    steps: [
      "Choose how many UUIDs you need.",
      "Click Generate.",
      "Copy one or all.",
    ],
    faq: [
      {
        q: "Are these UUIDs secure and unique?",
        a: "They're generated with your browser's crypto.randomUUID / getRandomValues — cryptographically strong randomness with a collision chance that is negligible in practice.",
      },
    ],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    short: "MD5, SHA-1, SHA-256, SHA-512 for text and files.",
    description:
      "Compute MD5, SHA-1, SHA-256 and SHA-512 hashes of text or files — useful for checksums and integrity verification. Files are hashed locally.",
    category: "developer",
    keywords: ["sha256 generator", "md5 hash", "checksum calculator"],
    steps: [
      "Paste text or drop a file.",
      "All hashes are computed instantly.",
      "Copy the one you need.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Should I still use MD5?",
        a: "MD5 and SHA-1 are fine for non-security checksums (like verifying a download) but broken for security purposes — use SHA-256 or stronger for anything security-sensitive.",
      },
    ],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    short: "Decode JWT header & payload, check expiry.",
    description:
      "Decode JSON Web Tokens to inspect the header and payload, with human-readable timestamps and expiry status. The token never leaves your browser.",
    category: "developer",
    keywords: ["jwt debugger", "decode json web token", "jwt viewer"],
    steps: [
      "Paste a JWT.",
      "Header and payload are decoded instantly; exp/iat shown as dates.",
      "Copy any decoded part.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Does this verify the signature?",
        a: "No — it decodes the token for inspection. Signature verification requires the signing key and should be done server-side.",
      },
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    short: "Test regular expressions with live highlighting.",
    description:
      "Test JavaScript regular expressions against sample text with live match highlighting, flags, and capture-group output.",
    category: "developer",
    keywords: ["regex101 alternative", "regular expression tester", "regex match"],
    steps: [
      "Enter a pattern and flags.",
      "Paste test text — matches highlight live.",
      "Inspect capture groups in the match list.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "qr-scanner",
    name: "QR Code Scanner",
    short: "Scan QR codes from photos, screenshots or your camera.",
    description:
      "Free QR code scanner: decode QR codes from uploaded photos and screenshots or with your camera, right in the browser — the image never leaves your device.",
    category: "developer",
    keywords: ["qr code scanner online", "scan qr code from image", "qr code reader", "decode qr code from screenshot"],
    steps: [
      "Upload a photo or screenshot containing the QR code — or start the camera.",
      "The code is decoded instantly on your device.",
      "Copy the result, or open it directly if it's a link.",
    ],
    faq: [
      {
        q: "Can I scan a QR code from a screenshot?",
        a: "Yes — that's the main use case: someone sends you a QR code image and your phone camera can't scan its own screen. Upload the image here instead.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    short: "Create QR codes for URLs, text or Wi-Fi.",
    description:
      "Generate QR codes for links, text, or Wi-Fi credentials with adjustable size and error correction. Download as PNG or SVG — created locally.",
    category: "developer",
    keywords: ["qr maker", "wifi qr code", "url to qr"],
    steps: [
      "Enter a URL, text or Wi-Fi details.",
      "Adjust size and error-correction level.",
      "Download the QR as PNG or SVG.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Do these QR codes expire?",
        a: "Never. The data is encoded directly in the image (no redirect service), so the code works forever and nobody can track scans.",
      },
    ],
  },
  {
    slug: "timestamp-converter",
    name: "Unix Timestamp Converter",
    short: "Convert between Unix time and human dates.",
    description:
      "Convert Unix timestamps (seconds or milliseconds) to human-readable dates and back, in local time and UTC, with a live current-timestamp display.",
    category: "developer",
    keywords: ["epoch converter", "unix time", "timestamp to date"],
    steps: [
      "Paste a timestamp or pick a date.",
      "See the conversion in local time and UTC.",
      "Copy the value you need.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "color-converter",
    name: "Color Converter",
    short: "HEX ↔ RGB ↔ HSL with live preview.",
    description:
      "Convert colors between HEX, RGB and HSL with a live swatch preview and one-click copy for each format.",
    category: "developer",
    keywords: ["hex to rgb", "rgb to hsl", "color code converter"],
    steps: [
      "Enter a color in any format (or use the picker).",
      "All formats update live with a preview swatch.",
      "Copy the format you need.",
    ],
    faq: [PRIVACY_FAQ],
  },

  // ---------------- TEXT ----------------
  {
    slug: "word-counter",
    name: "Word Counter",
    short: "Words, characters, sentences & reading time.",
    description:
      "Count words, characters (with and without spaces), sentences, paragraphs and estimated reading time as you type. Nothing is sent anywhere.",
    category: "text",
    keywords: ["character count", "word count tool", "reading time"],
    steps: [
      "Paste or type your text.",
      "Counts update live as you type.",
      "Check reading time and keyword density.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "case-converter",
    name: "Case Converter",
    short: "UPPER, lower, Title, camelCase, snake_case…",
    description:
      "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case and kebab-case.",
    category: "text",
    keywords: ["uppercase converter", "title case", "camelcase converter"],
    steps: [
      "Paste your text.",
      "Click the case style you want.",
      "Copy the converted text.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "text-diff",
    name: "Text Diff Checker",
    short: "Compare two texts, see changes highlighted.",
    description:
      "Compare two blocks of text line by line with added and removed lines highlighted — like a git diff, right in your browser.",
    category: "text",
    keywords: ["compare text", "diff tool online", "text comparison"],
    steps: [
      "Paste the original text on the left.",
      "Paste the changed text on the right.",
      "Review highlighted additions and deletions.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    short: "Placeholder paragraphs, sentences or words.",
    description:
      "Generate Lorem Ipsum placeholder text by paragraphs, sentences or words, with an option to start with the classic opening.",
    category: "text",
    keywords: ["placeholder text", "dummy text generator"],
    steps: [
      "Choose paragraphs, sentences or words and the amount.",
      "Click Generate.",
      "Copy the placeholder text.",
    ],
    faq: [],
  },
  {
    slug: "slug-generator",
    name: "Slug Generator",
    short: "Turn any title into a clean URL slug.",
    description:
      "Convert titles into clean, SEO-friendly URL slugs: lowercase, hyphenated, accents removed, special characters stripped.",
    category: "text",
    keywords: ["url slug", "slugify", "seo url generator"],
    steps: [
      "Paste a title or sentence.",
      "The slug appears instantly.",
      "Copy it for your URL.",
    ],
    faq: [],
  },
  {
    slug: "markdown-preview",
    name: "Markdown Preview",
    short: "Live side-by-side Markdown editor & preview.",
    description:
      "Write Markdown and see rendered HTML side by side in real time, with copy-as-HTML export. Everything stays on your device.",
    category: "text",
    keywords: ["markdown editor online", "md preview", "markdown to html"],
    steps: [
      "Type or paste Markdown on the left.",
      "The rendered preview updates live on the right.",
      "Copy the generated HTML if needed.",
    ],
    faq: [PRIVACY_FAQ],
  },

  // ---------------- DATA ----------------
  {
    slug: "excel-to-json",
    name: "Excel to JSON",
    short: "Convert .xlsx spreadsheets to JSON, sheet by sheet.",
    description:
      "Convert Excel to JSON free in your browser: drop an .xlsx, .xls or .ods file and get clean JSON per sheet — no upload, no sign-up, works offline.",
    category: "data",
    keywords: ["excel to json", "xlsx to json converter", "convert excel to json online free", "spreadsheet to json"],
    steps: [
      "Drop an Excel file (.xlsx, .xls or .ods).",
      "Pick a sheet — each row becomes a JSON object keyed by the header row.",
      "Copy the JSON or download it as a .json file.",
    ],
    faq: [
      {
        q: "Is my spreadsheet uploaded?",
        a: "No — the file is parsed entirely by your browser, so financial and business data stays on your device.",
      },
      {
        q: "How are the JSON keys chosen?",
        a: "The first row of the sheet is used as the header: each following row becomes an object with those column names as keys. Empty cells become null.",
      },
    ],
  },
  {
    slug: "json-to-excel",
    name: "JSON to Excel",
    short: "Turn a JSON array into a downloadable .xlsx file.",
    description:
      "Convert JSON to Excel free: paste a JSON array of objects and download a real .xlsx spreadsheet — generated in your browser with nothing sent to a server.",
    category: "data",
    keywords: ["json to excel", "json to xlsx converter", "convert json to excel online free", "json to spreadsheet"],
    steps: [
      "Paste a JSON array of objects (or an array of arrays for raw rows).",
      "Click Download — the keys become column headers.",
      "Open the .xlsx in Excel, Google Sheets or LibreOffice.",
    ],
    faq: [
      {
        q: "What JSON shapes are supported?",
        a: "An array of objects (keys become columns) or an array of arrays (each inner array is a row). A single object is treated as one row.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "excel-to-csv",
    name: "Excel to CSV",
    short: "Convert .xlsx sheets to plain CSV files.",
    description:
      "Convert Excel to CSV free in your browser: drop an .xlsx, .xls or .ods file and download each sheet as a clean CSV — no upload, no sign-up.",
    category: "data",
    keywords: ["excel to csv", "xlsx to csv converter", "convert excel to csv online free"],
    steps: [
      "Drop an Excel file.",
      "Pick a sheet and preview the CSV.",
      "Copy it or download the .csv file.",
    ],
    faq: [
      {
        q: "Will formulas be converted?",
        a: "The CSV contains each cell's last calculated value, which is what Excel stores in the file — formulas themselves aren't carried into CSV since the format doesn't support them.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "csv-to-excel",
    name: "CSV to Excel",
    short: "Turn CSV data into a real .xlsx spreadsheet.",
    description:
      "Convert CSV to Excel free: paste CSV or drop a .csv file and download a proper .xlsx spreadsheet — generated entirely in your browser.",
    category: "data",
    keywords: ["csv to excel", "csv to xlsx converter", "convert csv to excel online free", "open csv in excel"],
    steps: [
      "Drop a .csv file or paste CSV text.",
      "Click Download Excel.",
      "Open the .xlsx anywhere — columns arrive properly separated, no import wizard needed.",
    ],
    faq: [
      {
        q: "Why convert CSV to Excel at all?",
        a: "Opening CSV directly in Excel often mangles columns, dates and leading zeros depending on your locale. Converting to .xlsx first gives everyone the same clean columns.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "csv-to-json",
    name: "CSV to JSON",
    short: "Convert CSV (paste or file) into JSON.",
    description:
      "Convert CSV data to JSON arrays of objects, with delimiter detection, header handling and quoted-field support. Local and instant.",
    category: "data",
    keywords: ["csv converter", "csv to json online", "parse csv"],
    steps: [
      "Paste CSV or drop a .csv file.",
      "Check the delimiter and header options.",
      "Copy or download the JSON.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "json-to-csv",
    name: "JSON to CSV",
    short: "Flatten a JSON array into CSV.",
    description:
      "Convert a JSON array of objects to CSV with automatic column detection and proper quoting. Download as a .csv file.",
    category: "data",
    keywords: ["json converter", "json to csv online", "export csv"],
    steps: [
      "Paste a JSON array of objects.",
      "Columns are detected automatically.",
      "Copy or download the CSV.",
    ],
    faq: [PRIVACY_FAQ],
  },

  // ---------------- MEDIA ----------------
  {
    slug: "screen-recorder",
    name: "Screen Recorder",
    short: "Record your screen, tab or window — no install, no upload.",
    description:
      "Free online screen recorder: capture your screen, a window or a browser tab with optional microphone voice-over and system audio. No extension, no install, no watermark, no time limit — the recording never leaves your device.",
    category: "media",
    keywords: ["screen recorder online", "record screen free", "screen capture no download", "record browser tab", "screen recording with audio"],
    steps: [
      "Choose whether to include tab/system audio and your microphone.",
      "Click Start and pick the screen, window or tab to record.",
      "Click Stop, preview the recording, and download it.",
    ],
    faq: [
      {
        q: "Is the recording uploaded while I record?",
        a: "No — it's captured by your own browser straight to your device's memory. Nothing is streamed or uploaded, which also means no time limits and no watermarks.",
      },
      {
        q: "Can I record audio too?",
        a: "Yes: your microphone (for voice-overs) and, when you share a browser tab in Chrome or Edge, the tab's own audio. Both at once are mixed into the recording.",
      },
      {
        q: "What format is the recording, and can I get MP4?",
        a: "WebM, which plays in every modern browser and player. For MP4, run the file through our WebM to MP4 converter — that's on-device too.",
      },
    ],
  },
  {
    slug: "voice-recorder",
    name: "Voice Recorder",
    short: "Record from your microphone with a live level meter.",
    description:
      "Free online voice recorder: record from your microphone with pause/resume and a live level meter, then play back and download. No install — and the audio never leaves your device.",
    category: "media",
    keywords: ["voice recorder online", "audio recorder free", "record microphone", "online dictaphone", "record voice memo"],
    steps: [
      "Click Start and allow microphone access.",
      "Watch the level meter; pause and resume as needed.",
      "Stop, listen to the playback, and download.",
    ],
    faq: [
      {
        q: "Is my voice uploaded while recording?",
        a: "No — the recording is captured straight to your device's memory by your browser. Nothing is streamed anywhere, so there are no time limits either.",
      },
      {
        q: "What format do I get, and can I convert it?",
        a: "WebM with the high-quality Opus codec. For MP3 or WAV, run the file through our Audio Converter — also on-device.",
      },
    ],
  },
  {
    slug: "convert-video",
    name: "Video Converter",
    short: "Convert MOV, MKV, AVI, WebM… to MP4 or WebM.",
    description:
      "Convert videos between formats (MOV, MKV, AVI, WebM, MP4 and more) right in your browser — no upload, no file size limit, no watermark.",
    category: "media",
    keywords: ["video converter", "mov to mp4", "mkv to mp4", "avi to mp4", "webm to mp4", "convert video online free"],
    steps: [
      "Drop a video file (MOV, MKV, AVI, WebM…).",
      "Pick MP4 (plays everywhere) or WebM.",
      "Wait while your device converts it, then download.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Is there a file size limit?",
        a: "No fixed limit — conversion runs on your own device, so it depends on your computer's memory. Note that long videos take a while to convert, since there's no server farm doing the work.",
      },
      {
        q: "Which output format should I pick?",
        a: "MP4 (H.264) plays on practically every device and platform — pick it unless you specifically need WebM.",
      },
    ],
  },
  {
    slug: "video-to-gif",
    name: "Video to GIF",
    short: "Turn a video clip into a high-quality GIF.",
    description:
      "Convert video clips to GIF with control over frame rate, width, start time and duration. Palette-optimized output, processed entirely on your device.",
    category: "media",
    keywords: ["video to gif", "mp4 to gif", "gif maker", "convert video to gif free"],
    steps: [
      "Drop a video and choose frame rate and width.",
      "Optionally set a start time and duration to grab just a moment.",
      "Convert and download your GIF.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Why is my GIF so large?",
        a: "GIF is an inefficient 90s format — every frame is stored as an image. Keep clips under ~10 seconds, use 10 fps and 480px width for a good balance.",
      },
    ],
  },
  {
    slug: "trim-video",
    name: "Trim Video",
    short: "Cut a clip out of a video, with a lossless fast mode.",
    description:
      "Trim a video to a start and end time. Fast mode cuts without re-encoding (instant, zero quality loss); frame-accurate mode re-encodes for exact cuts. All on your device.",
    category: "media",
    keywords: ["trim video online", "cut video", "video cutter free", "shorten video"],
    steps: [
      "Drop a video file.",
      "Enter start and end times (like 0:10 and 1:30).",
      "Download the trimmed clip.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "What's the difference between fast and frame-accurate?",
        a: "Fast mode copies the video stream without re-encoding — instant and lossless, but cuts land on keyframes so they can be off by a second or two. Frame-accurate mode re-encodes the clip for exact cut points.",
      },
    ],
  },
  {
    slug: "compress-video",
    name: "Compress Video",
    short: "Shrink video file size with quality presets.",
    description:
      "Compress videos to a fraction of their size with three presets (H.264, smart downscaling). Great for sharing by chat or email — your video never leaves your device.",
    category: "media",
    keywords: ["compress video", "reduce video size", "video compressor free", "shrink video for whatsapp"],
    steps: [
      "Drop a video file.",
      "Pick a compression level.",
      "Wait for your device to re-encode it, then download.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "How much smaller will it get?",
        a: "Typically 50–90% smaller depending on the source: phone recordings compress a lot (they're lightly compressed), while already-optimized downloads shrink less.",
      },
      {
        q: "Why does it take long?",
        a: "Video encoding is heavy work being done by your own CPU rather than a server. The upside: a 2 GB private video never gets uploaded anywhere.",
      },
    ],
  },
  {
    slug: "mute-video",
    name: "Mute Video (Remove Audio)",
    short: "Strip the audio track — no quality loss, instant.",
    description:
      "Remove the audio track from a video without re-encoding: zero quality loss and nearly instant, processed on your device.",
    category: "media",
    keywords: ["remove audio from video", "mute video online", "delete sound from video"],
    steps: [
      "Drop a video file.",
      "Click Remove audio — the video stream is copied untouched.",
      "Download the silent video.",
    ],
    faq: [PRIVACY_FAQ],
  },
  {
    slug: "extract-audio",
    name: "Extract Audio from Video",
    short: "Save a video's soundtrack as MP3, WAV or M4A.",
    description:
      "Extract the audio track from any video as MP3, lossless WAV or M4A — processed entirely in your browser, no upload.",
    category: "media",
    keywords: ["extract audio from video", "video to mp3", "mp4 to mp3", "rip audio"],
    steps: [
      "Drop a video file.",
      "Choose MP3, WAV or M4A.",
      "Download the audio file.",
    ],
    faq: [
      PRIVACY_FAQ,
      {
        q: "Which format should I choose?",
        a: "MP3 for maximum compatibility, M4A for slightly better quality at the same size, WAV for lossless editing (large files).",
      },
    ],
  },
  {
    slug: "audio-converter",
    name: "Audio Converter",
    short: "Convert between MP3, WAV, OGG and M4A.",
    description:
      "Convert audio files between MP3, WAV, OGG and M4A (AAC) formats in your browser. FLAC and other inputs supported — nothing is uploaded.",
    category: "media",
    keywords: ["audio converter", "wav to mp3", "m4a to mp3", "ogg to mp3", "flac to mp3"],
    steps: [
      "Drop an audio file (MP3, WAV, OGG, M4A, FLAC…).",
      "Pick the output format.",
      "Download the converted file.",
    ],
    faq: [PRIVACY_FAQ],
  },

  // ---------------- CALCULATORS ----------------
  {
    slug: "unit-converter",
    name: "Unit Converter",
    short: "Length, weight, volume, area and temperature.",
    description:
      "Free unit converter for length, weight, volume, area and temperature — cm to inches, kg to lbs, Celsius to Fahrenheit and more, with exact conversion factors.",
    category: "calculators",
    keywords: ["unit converter", "cm to inches", "kg to lbs", "celsius to fahrenheit", "metric to imperial"],
    steps: [
      "Pick a category: length, weight, volume, area or temperature.",
      "Choose the from/to units and type a value.",
      "The result updates instantly; use ⇄ to swap direction.",
    ],
    faq: [
      {
        q: "How accurate are the conversions?",
        a: "Exact — they use the internationally defined conversion factors (an inch is exactly 25.4 mm, a pound exactly 0.45359237 kg).",
      },
    ],
  },
  {
    slug: "text-to-speech",
    name: "Text to Speech",
    short: "Read any text aloud with your device's natural voices.",
    description:
      "Free text to speech: have any text read aloud with natural voices, with speed and pitch control — many languages supported. Your text stays in the browser; voices marked (online) are synthesized by your browser\u2019s own speech service.",
    category: "text",
    keywords: ["text to speech", "read text aloud", "tts online free", "text reader", "speech synthesis"],
    steps: [
      "Paste or type the text.",
      "Pick a voice (grouped by language) and adjust speed and pitch.",
      "Press Speak — pause, resume or stop anytime.",
    ],
    faq: [
      {
        q: "Is my text sent to a server?",
        a: "Your text stays in the browser page. Voices installed on your device speak fully offline; some browser voices (the ones marked (online), like Chrome\u2019s Google voices) are synthesized by the browser\u2019s own speech service. Pick an unmarked voice for a fully offline read-aloud.",
      },
      {
        q: "Which languages and voices are available?",
        a: "Whatever your operating system provides — typically dozens of voices across many languages (English, Hindi, Bengali and more). The list in the tool shows exactly what your device offers.",
      },
      {
        q: "Can I download the speech as an MP3?",
        a: "Not yet — browsers can play built-in voices but don't let pages capture them as a file. A downloadable, on-device AI voice is on our roadmap.",
      },
    ],
  },
  {
    slug: "latex-editor",
    name: "LaTeX Equation Editor",
    short: "Type LaTeX, see the equation live, export PNG or SVG.",
    description:
      "Free online LaTeX equation editor: type LaTeX, preview the rendered equation instantly, and download it as a high-resolution PNG or sharp SVG — rendered in your browser by MathJax, nothing uploaded.",
    category: "text",
    keywords: ["latex equation editor", "latex to image", "latex to png", "equation editor online free", "math equation maker"],
    steps: [
      "Type or paste a LaTeX expression — the preview updates as you type.",
      "Use the snippet chips for fractions, roots, sums, integrals and matrices.",
      "Download the equation as PNG (4× resolution, white or transparent) or SVG.",
    ],
    faq: [
      {
        q: "Which LaTeX commands are supported?",
        a: "Everything MathJax supports — effectively all standard math-mode LaTeX plus AMS extensions: fractions, roots, sums, integrals, Greek letters, matrices, cases, aligned environments and more.",
      },
      {
        q: "Can I paste the equation into Word or Google Docs?",
        a: "Yes — download the PNG and insert it as an image. The 4× export looks crisp in documents and slides; use the transparent version over colored backgrounds.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "markdown-to-html",
    name: "Markdown to HTML",
    short: "Convert Markdown to clean HTML — copy or download.",
    description:
      "Convert Markdown to HTML free in your browser: live preview, copy the HTML fragment, or download a complete styled .html page. No upload, no sign-up.",
    category: "text",
    keywords: ["markdown to html", "md to html converter", "convert markdown to html online free", "markdown converter"],
    steps: [
      "Paste or write Markdown on the left — the preview renders live on the right.",
      "Copy the HTML fragment for pasting into an existing page or CMS.",
      "Or download a complete, cleanly styled .html file ready to open or host.",
    ],
    faq: [
      {
        q: "What's the difference between Copy HTML and Download .html?",
        a: "Copy gives you just the converted fragment (for pasting into an existing site or editor). Download wraps it in a complete standalone page with clean typography, ready to open in any browser.",
      },
      PRIVACY_FAQ,
    ],
  },
  {
    slug: "typing-test",
    name: "Typing Speed Test",
    short: "Measure your WPM and accuracy in 15, 30 or 60 seconds.",
    description:
      "Free typing speed test: type the words for 15, 30 or 60 seconds and get your WPM (words per minute), accuracy and correct-word count. No sign-up, nothing tracked.",
    category: "text",
    keywords: ["typing test", "wpm test", "typing speed test online", "words per minute test", "typing practice"],
    steps: [
      "Pick a duration (the timer starts on your first keystroke).",
      "Type the highlighted words, pressing space after each.",
      "See your WPM, accuracy and score — then try to beat it.",
    ],
    faq: [
      {
        q: "How is WPM calculated?",
        a: "The standard way: correctly typed characters ÷ 5 per minute. Only correct words count, so mashing keys won't inflate the score.",
      },
      {
        q: "What's a good typing speed?",
        a: "The average is around 40 WPM; 60–80 WPM is considered fast, and professional typists reach 90+ with high accuracy.",
      },
    ],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    short: "Exact age in years, months and days from a date of birth.",
    description:
      "Free age calculator: find your exact age in years, months and days (plus total weeks, days and hours) from your date of birth, as of today or any date — great for forms, exams and eligibility checks.",
    category: "calculators",
    keywords: ["age calculator", "calculate age from date of birth", "how old am i", "age in days", "dob calculator"],
    steps: [
      "Pick your date of birth.",
      "Optionally change the 'as of' date (defaults to today).",
      "Read your exact age in years, months and days, plus totals and next birthday.",
    ],
    faq: [
      {
        q: "How is the age calculated?",
        a: "Calendar-accurate: whole years first, then whole months, then remaining days — the same way government forms and banks count age. Leap years are handled automatically.",
      },
      {
        q: "Can I calculate age on a specific date, like an exam cutoff?",
        a: "Yes — set the 'as of' date to the cutoff date (say, 1 January) to check eligibility rules such as 'must be 18 as on…'.",
      },
    ],
  },
  {
    slug: "emi-calculator",
    name: "EMI Calculator",
    short: "Monthly EMI, total interest and payment for any loan.",
    description:
      "Free EMI calculator for home, car and personal loans: enter amount, interest rate and tenure to get your monthly EMI, total interest and total payment instantly.",
    category: "calculators",
    keywords: ["emi calculator", "home loan emi calculator", "car loan emi", "personal loan calculator", "loan interest calculator"],
    steps: [
      "Enter the loan amount, yearly interest rate and tenure.",
      "The EMI, total interest and total payment update instantly.",
      "Tweak the numbers to compare offers.",
    ],
    faq: [
      {
        q: "What formula is used?",
        a: "The standard reducing-balance formula banks use: EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), where r is the monthly rate and n the number of months.",
      },
      {
        q: "Why does my bank's EMI differ slightly?",
        a: "Banks may add processing fees, insurance or round differently. The interest math itself is identical.",
      },
    ],
  },
  {
    slug: "sip-calculator",
    name: "SIP Calculator",
    short: "Future value of monthly SIP or lumpsum investments.",
    description:
      "Free SIP calculator: see what a monthly investment grows to at an expected return — invested amount, estimated returns and total value, with a lumpsum mode too.",
    category: "calculators",
    keywords: ["sip calculator", "mutual fund calculator", "sip return calculator", "lumpsum calculator", "investment calculator"],
    steps: [
      "Enter your monthly SIP amount (or switch to lumpsum).",
      "Set the expected yearly return and time period.",
      "See the invested amount, estimated returns and final value.",
    ],
    faq: [
      {
        q: "What return should I assume?",
        a: "Long-term Indian equity funds have historically returned around 10–14% a year, but past performance doesn't guarantee the future — try a conservative and an optimistic number.",
      },
      {
        q: "How is the SIP value calculated?",
        a: "Standard annuity-due compounding: FV = P × ((1+i)ⁿ − 1) ÷ i × (1+i), with monthly rate i and each installment invested at the start of the month.",
      },
    ],
  },
  {
    slug: "gst-calculator",
    name: "GST Calculator",
    short: "Add or remove GST at any rate, with CGST/SGST split.",
    description:
      "Free GST calculator: add GST to a base price or extract GST from an inclusive price at the current slabs - 5%, 18% or 40%, plus the special 0.25% and 3% rates - with the CGST/SGST split shown. The pre-September-2025 rates (12%, 28%) are kept for older bills.",
    category: "calculators",
    keywords: ["gst calculator", "gst calculator india", "reverse gst calculator", "remove gst from total", "18 percent gst"],
    steps: [
      "Choose whether to add GST to a net price or remove it from an inclusive price.",
      "Enter the amount and pick the GST slab.",
      "Read the net amount, GST and gross total, with the CGST/SGST split.",
    ],
    faq: [
      {
        q: "How do I find the price before GST?",
        a: "Use 'Remove GST': net = inclusive ÷ (1 + rate/100). For example ₹1,180 at 18% → ₹1,000 net + ₹180 GST.",
      },
      {
        q: "What are CGST, SGST and IGST?",
        a: "Within a state the GST is split half-half into Central and State GST; across states it's charged whole as Integrated GST. The total tax is the same.",
      },
    ],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    short: "X% of Y, X as a % of Y, and % increase/decrease.",
    description:
      "Free percentage calculator covering the three everyday cases: what is X% of Y, X is what percent of Y, and the percentage change between two numbers.",
    category: "calculators",
    keywords: ["percentage calculator", "percent of a number", "percentage increase calculator", "percent change", "marks percentage"],
    steps: [
      "Use the row matching your question — each calculates instantly as you type.",
      "For marks: 'X is what % of Y' with your score and the maximum.",
      "For discounts and growth: the % change row.",
    ],
    faq: [
      {
        q: "How do I calculate my exam percentage?",
        a: "Use the middle row: your total marks as X and the maximum marks as Y. 432 out of 500 → 86.4%.",
      },
    ],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    short: "Body-mass index with WHO category and healthy range.",
    description:
      "Free BMI calculator in metric or imperial units: get your body-mass index, WHO weight category and the healthy weight range for your height.",
    category: "calculators",
    keywords: ["bmi calculator", "body mass index", "bmi calculator kg cm", "healthy weight calculator", "am i overweight"],
    steps: [
      "Pick metric (cm/kg) or imperial (ft-in/lb).",
      "Enter your height and weight.",
      "Read your BMI, category and the healthy weight range for your height.",
    ],
    faq: [
      {
        q: "What's a healthy BMI?",
        a: "The WHO defines 18.5–24.9 as the normal range; below is underweight, 25–29.9 overweight, 30+ obese. BMI is a screening measure — athletes with high muscle mass can read high without excess fat.",
      },
      {
        q: "Is my health data stored?",
        a: "Nothing is sent or stored anywhere — the calculation runs in your browser and is forgotten when you leave.",
      },
    ],
  },

  // ---------------- BUSINESS ----------------
  {
    slug: "resume-builder",
    name: "Resume Builder",
    short: "A clean, ATS-friendly PDF resume — free, no sign-up.",
    description:
      "Free resume builder: fill in your details, experience, education and skills and download a clean, ATS-friendly PDF resume. No sign-up, no watermark — and your data stays on your device.",
    category: "business",
    keywords: ["resume builder free", "cv maker", "resume maker no sign up", "ats friendly resume", "pdf resume"],
    steps: [
      "Fill in your details, summary, experience (one achievement per line), education and skills.",
      "Your progress is saved in this browser automatically — come back anytime.",
      "Download the finished PDF resume, free and watermark-free.",
    ],
    faq: [
      {
        q: "Is my personal data uploaded or stored on a server?",
        a: "No — everything you type is kept only in your browser's localStorage so you can return and edit it. Nothing is ever transmitted, which is more private than any resume site with an account.",
      },
      {
        q: "Is the layout ATS-friendly?",
        a: "Yes — it's a single-column layout with real selectable text, standard section headings and no tables, graphics or columns, which is exactly what applicant-tracking systems parse best.",
      },
      {
        q: "Is it really free? No watermark on the PDF?",
        a: "Completely free, unlimited downloads, no watermark, no account. The PDF is generated by your own browser.",
      },
    ],
  },
  {
    slug: "invoice-generator",
    name: "Invoice Generator",
    short: "Create a professional PDF invoice in a minute.",
    description:
      "Free invoice generator: add your details, line items, tax and discount, and download a clean PDF invoice. No sign-up, no watermark — and your business data stays on your device.",
    category: "business",
    keywords: ["invoice generator free", "invoice maker", "pdf invoice", "billing", "invoice template"],
    steps: [
      "Fill in your business details, the client, and your line items.",
      "Add tax or discount — the total updates live.",
      "Download the finished PDF invoice (no watermark, ever).",
    ],
    faq: [
      {
        q: "Is my business or client data stored anywhere?",
        a: "Only on your own device: your 'From' details are remembered in your browser's localStorage so you don't retype them. Nothing is ever sent to a server.",
      },
      {
        q: "Is it really free with no watermark?",
        a: "Yes — unlimited invoices, no watermark, no account. The PDF is generated by your browser.",
      },
      {
        q: "Which currencies are supported?",
        a: "USD, EUR, GBP, INR and JPY symbols are built in, and the numbers work for any currency.",
      },
    ],
  },

  // ---------------- SECURITY ----------------
  {
    slug: "password-generator",
    name: "Password Generator",
    short: "Strong random passwords with your rules.",
    description:
      "Generate strong random passwords with control over length, symbols, numbers and ambiguous characters — created with your browser's secure randomness, never transmitted.",
    category: "security",
    keywords: ["strong password", "random password maker", "secure password"],
    steps: [
      "Set the length and character options.",
      "Click Generate (as many times as you like).",
      "Copy your password.",
    ],
    faq: [
      {
        q: "Is it safe to generate passwords in a browser?",
        a: "Yes — this tool uses crypto.getRandomValues (cryptographic randomness) and runs entirely on your device. The password is never sent anywhere; you can verify in DevTools.",
      },
    ],
  },
  {
    slug: "meeting-minutes",
    name: "Meeting Notes - Voice to Minutes (MoM)",
    short: "One button records your meeting; press Stop and the minutes are ready - decisions, actions, owners.",
    description:
      "Turn a meeting into professional Minutes of Meeting in your browser. Capture speech live in Indian English, Hindi or Bengali (or paste any transcript), and the on-device engine extracts key discussion points, decisions, action items with owners and next steps - then downloads a clean MoM PDF. The recording and the minutes stay on your device; live transcription uses your browser's speech engine (in Chrome, Google may process the audio for that step) - paste a transcript instead for a fully offline flow.",
    category: "office",
    keywords: [
      "meeting minutes generator free",
      "voice to minutes of meeting",
      "mom generator online",
      "meeting notes ai free",
      "transcript to action items",
    ],
    steps: [
      "Open the Record & minutes generator tab, choose your language and press Start meeting recording - no names or details to type.",
      "Press Stop when it ends - the minutes are generated automatically, and the audio recording is yours to download.",
      "Review decisions, action items and owners, then download the MoM PDF or copy it as text.",
    ],
    faq: [
      {
        q: "How does it find decisions and action items?",
        a: "An on-device language engine classifies every sentence: commitments with words like will / needs to / by Friday become action items (with the owner detected from the sentence itself, like \"Priya will...\"), sentences with decided / agreed / approved become decisions, and the most information-dense remaining sentences become key points.",
      },
      {
        q: "Is the meeting audio uploaded?",
        a: "FatafatTools never receives it. Live capture uses your browser's built-in speech engine - in Chrome, Google may process audio for transcription. For a fully offline flow, paste a transcript instead; minutes generation itself is 100% on-device.",
      },
      {
        q: "How long can I record?",
        a: "Free recordings run up to 15 minutes - enough for most stand-ups and reviews. A one-time Pro key extends that to 60 minutes and adds the Word export. Audio stays on your device either way.",
      },
      {
        q: "Which languages work for voice capture?",
        a: "Indian English, Hindi and Bengali (plus US English) in Chrome and Edge. The minutes extraction works best on English transcripts.",
      },
      {
        q: "Can I edit the result?",
        a: "Edit the transcript freely and regenerate as often as you like - the minutes rebuild instantly. The PDF is a clean, single-column document ready to mail.",
      },
      {
        q: "Does it work for online meetings?",
        a: "Yes - keep the tab open while the meeting plays on your speakers, or paste the transcript your meeting app produced (Teams, Meet and Zoom all export one).",
      },
    ],
  },
  {
    slug: "attendance-sheet",
    name: "Attendance Sheet Maker",
    short: "Monthly attendance register for any class, office or site team - printable PDF and Excel, made on your device.",
    description:
      "Free attendance sheet maker: pick a month, paste the names, and download a printable A4 register (PDF) or an Excel sheet with Present/Absent columns. Weekends are detected and shaded automatically, Sundays can be skipped, and nothing you type is uploaded anywhere.",
    category: "office",
    keywords: [
      "attendance sheet maker",
      "monthly attendance sheet pdf",
      "attendance register format",
      "attendance sheet excel download",
      "class attendance sheet printable",
    ],
    steps: [
      "Enter a title, pick the month, and paste the names - one per line, up to 200.",
      "Choose whether to skip Sundays or Saturdays; weekends are shaded automatically.",
      "Download the printable A4 PDF register or the Excel sheet with totals columns.",
    ],
    faq: [
      {
        q: "Are the names uploaded anywhere?",
        a: "No. The sheet is generated entirely in your browser - the list of names never leaves your device and nothing is stored when you close the tab.",
      },
      {
        q: "How many people and which months does it handle?",
        a: "Up to 200 names per sheet, any month of any year. The PDF paginates automatically when the list is longer than one page.",
      },
      {
        q: "Can I mark attendance digitally instead of printing?",
        a: "Yes - download the Excel version. It has one column per working day plus Present and Absent total columns you can fill with formulas or by hand.",
      },
      {
        q: "Does it know the correct weekdays?",
        a: "Yes - every date is mapped to its real weekday for the chosen month, weekend columns are shaded, and you can exclude Sundays (and Saturdays) from the sheet entirely.",
      },
    ],
  },
  {
    slug: "offer-letter",
    name: "Offer Letter Builder",
    short: "Fill a form, get a formal offer letter - CTC in words, probation and acceptance block - as PDF or Word.",
    description:
      "Free offer letter generator in the standard Indian format: position, CTC written out in words (lakh/crore), joining date, probation, document checklist and a signed acceptance block. Live preview, then download as PDF or editable Word - with candidate and salary details never leaving your device.",
    category: "office",
    keywords: [
      "offer letter format",
      "offer letter template india",
      "free offer letter generator",
      "job offer letter pdf download",
      "appointment letter format word",
    ],
    steps: [
      "Fill in the company, candidate, position, CTC and joining date - the letter composes itself as you type.",
      "Review the live preview; the CTC is written out in words (lakh/crore) the way HR teams expect.",
      "Download as PDF for sending or Word for further editing, or copy the plain text.",
    ],
    faq: [
      {
        q: "Is the candidate's data uploaded?",
        a: "No - the letter is composed and exported entirely in your browser. Names, salary figures and dates never reach any server.",
      },
      {
        q: "Is the format legally valid in India?",
        a: "It follows the standard Indian private-sector format: designation, CTC, joining date, probation, document verification and acceptance signature. It is a solid template, not legal advice - have unusual terms (bonds, non-competes) reviewed professionally.",
      },
      {
        q: "Does it write the salary in words?",
        a: "Yes - the annual CTC is automatically written out in the Indian system (e.g. Rupees Six Lakh Fifty Thousand Only), which banks and HR records expect.",
      },
      {
        q: "Can I edit the letter after downloading?",
        a: "Download the Word (.docx) version - it opens in Word, Google Docs or LibreOffice for any wording changes. The PDF is best for sending as-is, and you can sign it with our Sign PDF tool.",
      },
    ],
  },
  {
    slug: "dpdp-sanitizer",
    name: "DPDP Compliance Checker & Data Sanitizer",
    short: "Find and remove personal data from files before you share them — DPDP Act ready.",
    description:
      "Check documents and spreadsheets for personal data covered by India's DPDP Act, 2023 — Aadhaar, PAN, GSTIN, phone numbers, emails, dates of birth and more — then redact, mask or pseudonymize them and download an audit report. Everything runs in your browser; files never leave your device.",
    category: "office",
    keywords: [
      "dpdp compliance checker",
      "dpdp act data sanitizer",
      "remove personal data from file",
      "aadhaar pan redaction tool",
      "pii detection online free",
    ],
    steps: [
      "Drop a .txt, .csv, .xlsx, .docx or .pdf file — it is scanned on your device.",
      "Review each finding and choose Redact, Mask, Hash or Keep (or set a whole category at once).",
      "Download the sanitized file, the DPDP audit report, and the private hash-mapping if you pseudonymized values.",
    ],
    faq: [
      {
        q: "What does this tool detect?",
        a: "Indian identifiers with real checksum validation — Aadhaar (Verhoeff), GSTIN (mod-36), card numbers (Luhn) — plus PAN, IFSC, Voter ID, passport numbers, phone numbers, emails, bank accounts, PIN codes, IP addresses and dates of birth, in free text and in spreadsheet columns.",
      },
      {
        q: "Is my document uploaded anywhere?",
        a: "No. Detection, sanitization and report generation all happen in your browser. That is the point: clean a file of personal data before it goes to an AI service, a vendor or an email thread.",
      },
      {
        q: "What is in the audit report?",
        a: "Every finding type with its count, the action you applied, and the DPDP Act provision it concerns (data minimisation s.4/s.6, security safeguards s.8(5), children's data s.9, retention s.8(7)) — useful evidence of your safeguards. It is not legal advice.",
      },
      {
        q: "What do the children's-data and re-identification warnings mean?",
        a: "If dates of birth show anyone under 18, the tool flags DPDP section 9 (verifiable parental consent, no tracking/ads). If you keep two or more quasi-identifiers (DOB, PIN code, phone, voter ID, address), it warns that the combination can re-identify a person.",
      },
      {
        q: "What does Hash do?",
        a: "It replaces each value with a consistent pseudonym like PERSON_3f9c2a71d0, so you can still ask an AI meaningful questions about the data. A private mapping file lets you translate answers back — never share that file.",
      },
    ],
  },
];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

export function toolsByCategory(id: CategoryId): Tool[] {
  return TOOLS.filter((t) => t.category === id);
}

export function relatedTools(tool: Tool, n = 4): Tool[] {
  return TOOLS.filter(
    (t) => t.category === tool.category && t.slug !== tool.slug
  ).slice(0, n);
}
