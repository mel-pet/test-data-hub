// Supported file kinds and formats. See docs/requirements.md, GEN-3.
// Keep in sync with supabase/migrations/001_init.sql.

export const FILE_KINDS = {
  image: ["jpg", "png", "gif"],
  video: ["mp4", "webm", "mov"],
  audio: ["mp3", "wav", "ogg"],
} as const;

export type FileKind = keyof typeof FILE_KINDS;
export type FileFormat = (typeof FILE_KINDS)[FileKind][number];

export const KIND_LABELS: Record<FileKind, string> = { image: "Image", video: "Video", audio: "Audio" };

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB, Supabase free tier limit per file
