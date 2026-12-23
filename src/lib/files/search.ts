import { KIND_LABELS, kindOf, type FileFormat, type FileKind } from "@/lib/fileTypes";
import { MB, type TestFile } from "./catalog";

// Size steps in MB (SRCH-4). A step means "bigger than the previous step, up to this one",
// so every file belongs to exactly one step: a file of exactly 5 MB is in "1–5 MB".
export const SIZE_STEPS = [1, 5, 10, 25, 50] as const;
export type SizeStep = (typeof SIZE_STEPS)[number];

export function sizeStepLabel(step: SizeStep) {
  const from = SIZE_STEPS[SIZE_STEPS.indexOf(step) - 1];
  return from ? `${from}–${step} MB` : `Up to ${step} MB`;
}

function isInStep(bytes: number, step: SizeStep) {
  const from = SIZE_STEPS[SIZE_STEPS.indexOf(step) - 1] ?? 0;
  return bytes > from * MB && bytes <= step * MB;
}

export type Filters = {
  name: string;
  kinds: FileKind[];
  formats: FileFormat[];
  sizes: SizeStep[];
};

export const NO_FILTERS: Filters = { name: "", kinds: [], formats: [], sizes: [] };

// The same letter can be stored in two ways: "ї" as one character, or as "і" and two dots (names from a Mac).
// They look equal, so make them equal.
const comparable = (text: string) => text.normalize("NFC").toLowerCase();

// A file is shown only if it passes every filter. An empty filter lets everything through.
// Where several options are ticked (formats, types, sizes), matching any one of them is enough.
export function searchFiles(files: TestFile[], { name, kinds, formats, sizes }: Filters) {
  const words = comparable(name).split(/\s+/).filter(Boolean);

  return files.filter(
    (file) =>
      words.every((word) => comparable(file.name).includes(word)) &&
      (kinds.length === 0 || kinds.includes(file.kind)) &&
      (formats.length === 0 || formats.includes(file.format)) &&
      (sizes.length === 0 || sizes.some((step) => isInStep(file.sizeBytes, step))),
  );
}

// Ticked types that cannot match any ticked Format, e.g. PNG when only Video is ticked (SRCH-12).
export const mismatchedFormats = ({ kinds, formats }: Filters) =>
  kinds.length === 0 ? [] : formats.filter((format) => !kinds.includes(kindOf(format)));

// "PNG is not a video type.", "PNG and GIF are not video or audio types."
export function mismatchText(formats: FileFormat[], kinds: FileKind[]) {
  const types = new Intl.ListFormat("en").format(formats.map((format) => format.toUpperCase()));
  const kindNames = kinds.map((kind) => KIND_LABELS[kind].toLowerCase()).join(" or ");
  if (formats.length > 1) return `${types} are not ${kindNames} types.`;
  return `${types} is not ${/^[aeiou]/.test(kindNames) ? "an" : "a"} ${kindNames} type.`;
}

export function formatSize(bytes: number) {
  if (bytes < MB) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${Number((bytes / MB).toFixed(1))} MB`;
}
