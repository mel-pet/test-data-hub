import type { TestFile } from "./catalog";
import { enlarge } from "./enlarge";

const MIME_TYPES: Record<TestFile["format"], string> = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
};

export async function downloadFile(file: TestFile) {
  const response = await fetch(file.url);
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);
  const stored = new Uint8Array(await response.arrayBuffer());
  const content = file.generated ? enlarge(stored, file.format, file.sizeBytes) : stored;

  // The browser saves a file when a link with the "download" attribute is clicked.
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: MIME_TYPES[file.format] }));
  link.download = file.name;
  link.click();
  // Free the memory, but only after the browser has had time to save the file.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
