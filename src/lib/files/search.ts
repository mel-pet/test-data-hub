import type { FileFormat, FileKind } from "@/lib/fileTypes";
import { MB, type TestFile } from "./catalog";

// Size steps in MB (SRCH-4). A step means "bigger than the previous step, up to this one",
// so every file belongs to exactly one step: a file of exactly 5 MB is in "1–5 MB".
export const SIZE_STEPS = [1, 5, 10, 25, 50] as const;
export type SizeStep = (typeof SIZE_STEPS)[number];

export function sizeStepLabel(step: SizeStep) {
  const from = SIZE_STEPS[SIZE_STEPS.indexOf(step) - 1];
  return from ? `${from}–${step} MB` : `Up to ${step} MB`;
}

export type Filters = {
  name: string;
  kind: FileKind | null;
  formats: FileFormat[];
  size: SizeStep | null;
};

export const NO_FILTERS: Filters = { name: "", kind: null, formats: [], size: null };

// A file is shown only if it passes every filter. An empty filter lets everything through.
export function searchFiles(files: TestFile[], { name, kind, formats, size }: Filters) {
  const words = name.toLowerCase().split(/\s+/).filter(Boolean);
  const from = size ? (SIZE_STEPS[SIZE_STEPS.indexOf(size) - 1] ?? 0) : 0;

  return files.filter(
    (file) =>
      words.every((word) => file.name.toLowerCase().includes(word)) &&
      (!kind || file.kind === kind) &&
      (formats.length === 0 || formats.includes(file.format)) &&
      (!size || (file.sizeBytes > from * MB && file.sizeBytes <= size * MB)),
  );
}

export function formatSize(bytes: number) {
  if (bytes < MB) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${Number((bytes / MB).toFixed(1))} MB`;
}
