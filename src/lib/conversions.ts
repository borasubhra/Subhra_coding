import { getTool, type Tool } from "@/lib/registry";

/**
 * Programmatic "X to Y" landing pages. Each reuses an existing tool component;
 * the page adds pair-specific copy, FAQ and metadata for search.
 */

export interface ConversionPair {
  slug: string; // e.g. "mov-to-mp4"
  from: string; // display name of source format
  to: string;
  toolSlug: string; // the tool component that performs it
  /** one-sentence answer to "why would someone search this?" */
  why: string;
  /** optional usage hint shown under the title */
  hint?: string;
}

const p = (
  slug: string,
  from: string,
  to: string,
  toolSlug: string,
  why: string,
  hint?: string
): ConversionPair => ({ slug, from, to, toolSlug, why, hint });

export const PAIRS: ConversionPair[] = [
  // ---- video → MP4 / WebM (convert-video) ----
  p("mov-to-mp4", "MOV", "MP4", "convert-video", "MOV is Apple's QuickTime format — converting to MP4 makes iPhone and Mac videos play on Windows, Android and the web."),
  p("mkv-to-mp4", "MKV", "MP4", "convert-video", "MKV is a flexible container that many TVs, phones and editors don't accept — MP4 plays everywhere."),
  p("avi-to-mp4", "AVI", "MP4", "convert-video", "AVI is a 1992-era format with huge files and patchy support — MP4 is smaller and universally supported."),
  p("webm-to-mp4", "WebM", "MP4", "convert-video", "WebM screen recordings and downloads often won't open in video editors or on iPhones — MP4 does."),
  p("wmv-to-mp4", "WMV", "MP4", "convert-video", "WMV is a Windows-only legacy format — MP4 plays on every modern device."),
  p("flv-to-mp4", "FLV", "MP4", "convert-video", "FLV is the old Flash video format, unplayable almost everywhere since Flash died — MP4 rescues those files."),
  p("3gp-to-mp4", "3GP", "MP4", "convert-video", "3GP comes from older mobile phones — converting to MP4 makes those memories playable and shareable again."),
  p("mp4-to-webm", "MP4", "WebM", "convert-video", "WebM is the open, royalty-free format preferred for embedding video on websites.", "Pick WebM as the output format below."),

  // ---- video → GIF (video-to-gif) ----
  p("mp4-to-gif", "MP4", "GIF", "video-to-gif", "GIFs autoplay silently in chats, docs, READMEs and issue trackers where video embeds don't work."),
  p("mov-to-gif", "MOV", "GIF", "video-to-gif", "Turn iPhone screen recordings (MOV) into GIFs you can paste anywhere."),
  p("webm-to-gif", "WebM", "GIF", "video-to-gif", "Turn WebM screen captures into GIFs for docs, chats and pull requests."),

  // ---- video → audio (extract-audio) ----
  p("mp4-to-mp3", "MP4", "MP3", "extract-audio", "Pull the soundtrack out of a video — a talk, a song, a voice memo recorded as video — as a standard MP3."),
  p("mp4-to-wav", "MP4", "WAV", "extract-audio", "Extract lossless WAV audio from a video for editing or transcription.", "Pick WAV as the output format below."),

  // ---- audio (audio-converter) ----
  p("wav-to-mp3", "WAV", "MP3", "audio-converter", "WAV files are huge (about 10 MB per minute) — MP3 shrinks them ~10× with barely audible difference."),
  p("m4a-to-mp3", "M4A", "MP3", "audio-converter", "M4A voice memos and Apple Music files don't open everywhere — MP3 does."),
  p("flac-to-mp3", "FLAC", "MP3", "audio-converter", "FLAC is lossless but large and unsupported by many players — MP3 plays on everything."),
  p("ogg-to-mp3", "OGG", "MP3", "audio-converter", "OGG is common on Linux and in games but patchy elsewhere — MP3 is universal."),
  p("opus-to-mp3", "Opus", "MP3", "audio-converter", "Opus voice notes (WhatsApp, Telegram, Discord) won't open in many apps — MP3 will."),
  p("aac-to-mp3", "AAC", "MP3", "audio-converter", "Raw AAC streams aren't accepted by every player or editor — MP3 is."),
  p("mp3-to-wav", "MP3", "WAV", "audio-converter", "Audio editors and samplers often want uncompressed WAV input.", "Pick WAV as the output format below."),
  p("mp3-to-ogg", "MP3", "OGG", "audio-converter", "OGG Vorbis is the royalty-free format used by games and open-source software.", "Pick OGG as the output format below."),

  // ---- images (convert-image / heic-to-jpg) ----
  p("png-to-jpg", "PNG", "JPG", "convert-image", "JPG is far smaller for photos — perfect when a form or site rejects large PNG files."),
  p("jpg-to-png", "JPG", "PNG", "convert-image", "PNG is lossless and supported anywhere a 'no JPG' rule applies, like print assets and logos."),
  p("webp-to-jpg", "WebP", "JPG", "convert-image", "WebP images saved from the web won't open in many older apps and uploaders — JPG always does."),
  p("webp-to-png", "WebP", "PNG", "convert-image", "Convert WebP to lossless PNG with transparency preserved."),
  p("png-to-webp", "PNG", "WebP", "convert-image", "WebP cuts image size ~30% versus PNG — great for faster websites."),
  p("jpg-to-webp", "JPG", "WebP", "convert-image", "WebP compresses photos better than JPG at the same quality — ideal for web performance."),
  p("heic-to-png", "HEIC", "PNG", "heic-to-jpg", "Convert iPhone HEIC photos to lossless PNG.", "Pick PNG as the output format below."),

  // ---- images ↔ PDF ----
  p("jpg-to-pdf", "JPG", "PDF", "images-to-pdf", "Combine photos and scans into a single PDF for emailing, archiving or submitting forms."),
  p("png-to-pdf", "PNG", "PDF", "images-to-pdf", "Turn screenshots and graphics into a shareable PDF document."),
  p("pdf-to-jpg", "PDF", "JPG", "pdf-to-images", "Export every PDF page as a JPG image to paste into slides, docs or chats."),
];

export function getPair(slug: string): ConversionPair | undefined {
  return PAIRS.find((x) => x.slug === slug);
}

export function pairsForTool(toolSlug: string): ConversionPair[] {
  return PAIRS.filter((x) => x.toolSlug === toolSlug);
}

export function pairTool(pair: ConversionPair): Tool {
  const t = getTool(pair.toolSlug);
  if (!t) throw new Error(`conversion ${pair.slug} points at unknown tool ${pair.toolSlug}`);
  return t;
}

export function pairFaq(pair: ConversionPair): { q: string; a: string }[] {
  return [
    {
      q: `How do I convert ${pair.from} to ${pair.to} for free?`,
      a: `Drop your ${pair.from} file above — it is converted to ${pair.to} by your own browser, with no upload, sign-up, watermark or file limit. ${pair.why}`,
    },
    {
      q: "Is my file uploaded to a server?",
      a: "No. The conversion runs entirely on your device using WebAssembly. You can open your browser's network tab and verify that the file never leaves your computer — or go offline after the page loads.",
    },
    {
      q: "Is there a file size or usage limit?",
      a: "No fixed limits — since your own device does the work, there's nothing for us to meter. Large files simply take longer.",
    },
  ];
}
