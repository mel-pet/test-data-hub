import type { FileFormat, FileKind } from "@/lib/fileTypes";

export type TestFile = {
  /** Only for files uploaded by users: the id in the "files" table. */
  uploadId?: string;
  name: string;
  kind: FileKind;
  format: FileFormat;
  sizeBytes: number;
  /** Address of the stored file. */
  url: string;
  /** Picture shown in the results: the image itself or a frame of the video. Without it an icon is shown. */
  preview?: string;
  /** The stored file is smaller, and the browser enlarges it to sizeBytes on download (SRCH-6). */
  generated?: boolean;
  /** Made on the Create page. History already says "Created", so its download is not added (CRT-7). */
  created?: boolean;
};

export const MB = 1024 * 1024;

const at = (file: string) => `/test-files/${file}`;
const JPG = at("landscape-1920x1080.jpg");
const MP4 = at("test-pattern-720p.mp4");
const MOV = at("test-pattern-480p.mov");
const WAV = at("melody.wav");

// The site's own test files (SRCH-7). The files themselves are in public/test-files.
// Files uploaded by users come from Supabase, see uploads.ts.
export const TEST_FILES: TestFile[] = [
  { name: "landscape-1920x1080.jpg", kind: "image", format: "jpg", sizeBytes: 68720, url: JPG, preview: JPG },
  { name: "landscape-1mb.jpg", kind: "image", format: "jpg", sizeBytes: 1 * MB, url: JPG, preview: JPG, generated: true },
  { name: "landscape-5mb.jpg", kind: "image", format: "jpg", sizeBytes: 5 * MB, url: JPG, preview: JPG, generated: true },
  { name: "shapes-transparent-800x600.png", kind: "image", format: "png", sizeBytes: 25182, url: at("shapes-transparent-800x600.png"), preview: at("shapes-transparent-800x600.png") },
  { name: "bouncing-ball.gif", kind: "image", format: "gif", sizeBytes: 24735, url: at("bouncing-ball.gif"), preview: at("bouncing-ball.gif") },
  { name: "test-pattern-720p.mp4", kind: "video", format: "mp4", sizeBytes: 948200, url: MP4, preview: at("previews/test-pattern-720p.jpg") },
  { name: "test-pattern-25mb.mp4", kind: "video", format: "mp4", sizeBytes: 25 * MB, url: MP4, preview: at("previews/test-pattern-720p.jpg"), generated: true },
  { name: "test-pattern-50mb.mp4", kind: "video", format: "mp4", sizeBytes: 50 * MB, url: MP4, preview: at("previews/test-pattern-720p.jpg"), generated: true },
  { name: "test-pattern-360p.webm", kind: "video", format: "webm", sizeBytes: 577330, url: at("test-pattern-360p.webm"), preview: at("previews/test-pattern-360p.jpg") },
  { name: "test-pattern-480p.mov", kind: "video", format: "mov", sizeBytes: 379594, url: MOV, preview: at("previews/test-pattern-480p.jpg") },
  { name: "test-pattern-10mb.mov", kind: "video", format: "mov", sizeBytes: 10 * MB, url: MOV, preview: at("previews/test-pattern-480p.jpg"), generated: true },
  { name: "tone-440hz.mp3", kind: "audio", format: "mp3", sizeBytes: 81128, url: at("tone-440hz.mp3") },
  { name: "melody.wav", kind: "audio", format: "wav", sizeBytes: 282284, url: WAV },
  { name: "melody-10mb.wav", kind: "audio", format: "wav", sizeBytes: 10 * MB, url: WAV, generated: true },
  { name: "melody.ogg", kind: "audio", format: "ogg", sizeBytes: 11101, url: at("melody.ogg") },
];
