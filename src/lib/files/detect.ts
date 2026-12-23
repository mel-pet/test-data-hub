import { FILE_KINDS, type FileFormat, type FileKind } from "@/lib/fileTypes";

// Finds out what a file really is from its first bytes (UPL-3). The name is not enough:
// "photo.png" can be a JPG inside, and a PDF renamed to .jpg is still a PDF.
export function detectFormat(start: Uint8Array): FileFormat | null {
  const text = (from: number, to: number) => String.fromCharCode(...start.subarray(from, to));
  const startsWith = (...bytes: number[]) => bytes.every((byte, i) => start[i] === byte);

  if (startsWith(0xff, 0xd8, 0xff)) return "jpg";
  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (["GIF87a", "GIF89a"].includes(text(0, 6))) return "gif";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WAVE") return "wav";
  // OGG can also hold a video (Theora), which is not one of our types.
  if (text(0, 4) === "OggS") return text(0, 512).includes("theora") ? null : "ogg";
  // MKV starts the same way as WebM, but names itself "matroska".
  if (startsWith(0x1a, 0x45, 0xdf, 0xa3)) return text(0, 64).includes("webm") ? "webm" : null;

  // MP4, MOV and some other types share one structure; the 4 letters after "ftyp" tell which it is.
  if (text(4, 8) === "ftyp") {
    const brand = text(8, 12);
    if (brand === "qt  ") return "mov";
    // Apple audio, iPhone photos, AVIF pictures and old phone videos.
    return /^(M4A|M4B|M4P|hei|hev|mif1|msf1|avi|3g|crx)/.test(brand) ? null : "mp4";
  }
  // Old MOV files have no "ftyp".
  if (["moov", "mdat", "wide"].includes(text(4, 8))) return "mov";

  // MP3 starts with a tag, or right away with sound: 11 bits set to 1, then "Layer III".
  if (text(0, 3) === "ID3") return "mp3";
  if (start[0] === 0xff && (start[1] & 0xe6) === 0xe2) return "mp3";

  return null;
}

export const kindOf = (format: FileFormat) =>
  (Object.keys(FILE_KINDS) as FileKind[]).find((kind) =>
    (FILE_KINDS[kind] as readonly string[]).includes(format),
  )!;

// The same endings as in supabase/migrations/007_data_checks.sql.
const EXTENSIONS: Record<FileFormat, string[]> = {
  jpg: ["jpg", "jpeg", "jpe", "jfif"],
  png: ["png"],
  gif: ["gif"],
  mp4: ["mp4", "m4v"],
  webm: ["webm"],
  mov: ["mov", "qt"],
  mp3: ["mp3"],
  wav: ["wav", "wave"],
  ogg: ["ogg", "oga", "opus"],
};

export function formatFromName(name: string) {
  const extension = name.split(".").pop()!.toLowerCase();
  return (Object.keys(EXTENSIONS) as FileFormat[]).find((format) => EXTENSIONS[format].includes(extension));
}

const MAX_NAME_LENGTH = 255; // the same limit as in the "files" table

// The name to save the file under. If the ending does not match what the file really is, it is
// corrected, because otherwise the downloaded file may not open.
export function correctName(name: string, format: FileFormat) {
  const current = formatFromName(name);
  const dot = name.lastIndexOf(".");
  const base = current && dot > 0 ? name.slice(0, dot) : name;
  const ending = current === format && dot > 0 ? name.slice(dot) : `.${format}`;
  return base.slice(0, MAX_NAME_LENGTH - ending.length) + ending;
}
