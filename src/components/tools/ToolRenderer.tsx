"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

function loading() {
  return <div className="py-10 text-center text-slate-400">Loading tool…</div>;
}

const REGISTRY: Record<string, ComponentType> = {
  // AI
  "image-to-text": dynamic(() => import("./ai/OcrImage"), { loading }),
  "pdf-ocr": dynamic(() => import("./ai/OcrPdf"), { loading }),
  "background-remover": dynamic(() => import("./ai/BackgroundRemover"), { loading }),
  // PDF
  "pdf-editor": dynamic(() => import("./pdf/PdfEditor"), { loading }),
  "sign-pdf": dynamic(() => import("./pdf/PdfEditor"), { loading }),
  "pdf-to-word": dynamic(() => import("./pdf/PdfToWord"), { loading }),
  "word-to-pdf": dynamic(() => import("./pdf/WordToPdf"), { loading }),
  "compress-pdf": dynamic(() => import("./pdf/CompressPdf"), { loading }),
  "unlock-pdf": dynamic(() => import("./pdf/UnlockPdf"), { loading }),
  "protect-pdf": dynamic(() => import("./pdf/ProtectPdf"), { loading }),
  "merge-pdf": dynamic(() => import("./pdf/MergePdf"), { loading }),
  "split-pdf": dynamic(() => import("./pdf/SplitPdf"), { loading }),
  "extract-pdf-pages": dynamic(() => import("./pdf/ExtractPages"), { loading }),
  "rotate-pdf": dynamic(() => import("./pdf/RotatePdf"), { loading }),
  "images-to-pdf": dynamic(() => import("./pdf/ImagesToPdf"), { loading }),
  "pdf-to-images": dynamic(() => import("./pdf/PdfToImages"), { loading }),
  "pdf-watermark": dynamic(() => import("./pdf/PdfWatermark"), { loading }),
  "pdf-page-numbers": dynamic(() => import("./pdf/PdfPageNumbers"), { loading }),
  "crop-pdf": dynamic(() => import("./pdf/CropPdf"), { loading }),
  "compare-pdf": dynamic(() => import("./pdf/ComparePdf"), { loading }),
  "scan-to-pdf": dynamic(() => import("./pdf/ScanToPdf"), { loading }),
  // Image
  "heic-to-jpg": dynamic(() => import("./image/HeicToJpg"), { loading }),
  "compress-image-to-kb": dynamic(() => import("./image/CompressToKb"), { loading }),
  "passport-photo": dynamic(() => import("./image/PassportPhoto"), { loading }),
  "compress-image": dynamic(() => import("./image/CompressImage"), { loading }),
  "resize-image": dynamic(() => import("./image/ResizeImage"), { loading }),
  "convert-image": dynamic(() => import("./image/ConvertImage"), { loading }),
  "flip-rotate-image": dynamic(() => import("./image/FlipRotateImage"), { loading }),
  "image-color-picker": dynamic(() => import("./image/ImageColorPicker"), { loading }),
  "favicon-generator": dynamic(() => import("./image/FaviconGenerator"), { loading }),
  // Developer
  "json-formatter": dynamic(() => import("./dev/JsonFormatter"), { loading }),
  "base64-encode-decode": dynamic(() => import("./dev/Base64Tool"), { loading }),
  "url-encode-decode": dynamic(() => import("./dev/UrlTool"), { loading }),
  "uuid-generator": dynamic(() => import("./dev/UuidGenerator"), { loading }),
  "hash-generator": dynamic(() => import("./dev/HashGenerator"), { loading }),
  "jwt-decoder": dynamic(() => import("./dev/JwtDecoder"), { loading }),
  "regex-tester": dynamic(() => import("./dev/RegexTester"), { loading }),
  "qr-code-generator": dynamic(() => import("./dev/QrGenerator"), { loading }),
  "qr-scanner": dynamic(() => import("./dev/QrScanner"), { loading }),
  "timestamp-converter": dynamic(() => import("./dev/TimestampConverter"), { loading }),
  "color-converter": dynamic(() => import("./dev/ColorConverter"), { loading }),
  // Text
  "word-counter": dynamic(() => import("./text/WordCounter"), { loading }),
  "case-converter": dynamic(() => import("./text/CaseConverter"), { loading }),
  "text-diff": dynamic(() => import("./text/TextDiff"), { loading }),
  "lorem-ipsum": dynamic(() => import("./text/LoremIpsum"), { loading }),
  "slug-generator": dynamic(() => import("./text/SlugGenerator"), { loading }),
  "markdown-preview": dynamic(() => import("./text/MarkdownPreview"), { loading }),
  "markdown-to-html": dynamic(() => import("./text/MarkdownPreview"), { loading }),
  "latex-editor": dynamic(() => import("./text/LatexEditor"), { loading }),
  "typing-test": dynamic(() => import("./text/TypingTest"), { loading }),
  "text-to-speech": dynamic(() => import("./text/TextToSpeech"), { loading }),
  // Data
  "excel-to-json": dynamic(() => import("./data/ExcelToJson"), { loading }),
  "json-to-excel": dynamic(() => import("./data/JsonToExcel"), { loading }),
  "excel-to-csv": dynamic(() => import("./data/ExcelToCsv"), { loading }),
  "csv-to-excel": dynamic(() => import("./data/CsvToExcel"), { loading }),
  "csv-to-json": dynamic(() => import("./data/CsvToJson"), { loading }),
  "json-to-csv": dynamic(() => import("./data/JsonToCsv"), { loading }),
  // Media
  "screen-recorder": dynamic(() => import("./media/ScreenRecorder"), { loading }),
  "voice-recorder": dynamic(() => import("./media/VoiceRecorder"), { loading }),
  "convert-video": dynamic(() => import("./media/ConvertVideo"), { loading }),
  "video-to-gif": dynamic(() => import("./media/VideoToGif"), { loading }),
  "trim-video": dynamic(() => import("./media/TrimVideo"), { loading }),
  "compress-video": dynamic(() => import("./media/CompressVideo"), { loading }),
  "mute-video": dynamic(() => import("./media/MuteVideo"), { loading }),
  "extract-audio": dynamic(() => import("./media/ExtractAudio"), { loading }),
  "audio-converter": dynamic(() => import("./media/ConvertAudio"), { loading }),
  // Calculators
  "unit-converter": dynamic(() => import("./calc/UnitConverter"), { loading }),
  "age-calculator": dynamic(() => import("./calc/AgeCalculator"), { loading }),
  "emi-calculator": dynamic(() => import("./calc/EmiCalculator"), { loading }),
  "sip-calculator": dynamic(() => import("./calc/SipCalculator"), { loading }),
  "gst-calculator": dynamic(() => import("./calc/GstCalculator"), { loading }),
  "percentage-calculator": dynamic(() => import("./calc/PercentageCalculator"), { loading }),
  "bmi-calculator": dynamic(() => import("./calc/BmiCalculator"), { loading }),
  // Business
  "invoice-generator": dynamic(() => import("./business/InvoiceGenerator"), { loading }),
  "resume-builder": dynamic(() => import("./business/ResumeBuilder"), { loading }),
  // Security
  "password-generator": dynamic(() => import("./security/PasswordGenerator"), { loading }),
  "meeting-minutes": dynamic(() => import("./business/MeetingNotes"), { loading }),
  "attendance-sheet": dynamic(() => import("./business/AttendanceSheet"), { loading }),
  "offer-letter": dynamic(() => import("./business/OfferLetter"), { loading }),
  "dpdp-sanitizer": dynamic(() => import("./security/DpdpSanitizer"), { loading }),
};

export function ToolRenderer({ slug }: { slug: string }) {
  const Tool = REGISTRY[slug];
  if (!Tool) {
    return (
      <div className="py-10 text-center text-slate-500">
        This tool is coming soon.
      </div>
    );
  }
  return <Tool />;
}
