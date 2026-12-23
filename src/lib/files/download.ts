import { MIME_TYPES } from "@/lib/fileTypes";
import type { TestFile } from "./catalog";
import { enlarge } from "./enlarge";

/** Gets the file ready to be saved: loads it and, if needed, enlarges it (SRCH-6). */
export async function prepareFile(file: TestFile): Promise<File> {
  const response = await fetch(file.url);
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);
  const stored = new Uint8Array(await response.arrayBuffer());
  const content = file.generated ? enlarge(stored, file.format, file.sizeBytes) : stored;
  return new File([content], file.name, { type: MIME_TYPES[file.format] });
}

/** "blocked": the iPhone needs one more tap, because getting the file ready took too long. */
export type SaveResult = "saved" | "cancelled" | "blocked";

export async function saveFile(file: File): Promise<SaveResult> {
  if (!isAppleMobile() || !navigator.canShare?.({ files: [file] })) {
    saveWithLink(file);
    return "saved";
  }
  // Browsers inside iPhone apps open a file from a link instead of saving it, and they cannot be told
  // apart from Safari. The system menu saves it everywhere: "Save Image" or "Save to Files" (SRCH-13).
  try {
    await navigator.share({ files: [file] });
    return "saved";
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    if (name === "AbortError") return "cancelled";
    if (name === "NotAllowedError") return "blocked";
    throw error;
  }
}

export function saveWithLink(file: File) {
  // The browser saves a file when a link with the "download" attribute is clicked.
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  // Free the memory, but only after the browser has had time to save the file.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

// An iPad calls itself a Mac, but a Mac has no touch screen.
const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
