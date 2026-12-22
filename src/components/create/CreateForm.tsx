"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import { FILE_KINDS, KIND_LABELS, kindOf, type FileFormat, type FileKind } from "@/lib/fileTypes";
import { MB, type TestFile } from "@/lib/files/catalog";
import {
  MAX_CREATE_BYTES,
  MAX_SIDE,
  SIZE_UNITS,
  TooSmallError,
  bytesOf,
  createFile,
  minBytesOf,
  type FileRequest,
  type SizeUnit,
} from "@/lib/files/create";
import { deleteCreated, saveCreated } from "@/lib/files/createdFiles";
import { useDeletedFiles } from "@/lib/files/deletedFiles";
import { addToHistory } from "@/lib/files/uploads";
import FileRow from "@/components/search/FileRow";
import searchStyles from "@/components/search/Search.module.css";
import NumberField from "./NumberField";
import styles from "./CreateForm.module.css";

const KINDS = Object.keys(FILE_KINDS) as FileKind[];
const MAX_MB = MAX_CREATE_BYTES / MB;

// What the video and audio files contain. For images the person chooses the width and height.
const CONTENT: Partial<Record<FileFormat, string>> = {
  mp4: "1280 × 720, 5 seconds",
  webm: "640 × 360, 5 seconds",
  mov: "854 × 480, 5 seconds",
  mp3: "5 seconds of sound",
  wav: "3 seconds of sound",
  ogg: "3 seconds of sound",
};

type Item = {
  id: string;
  file: TestFile;
  /** Finished when the file is in "Your files", or could not be added there. */
  saving: Promise<void>;
};

type Problem = { field: "size" | "width" | "height" | "form"; text: string };

// In many countries a comma is used: 1,5.
const toNumber = (text: string) => (/^\s*\d+([.,]\d+)?\s*$/.test(text) ? Number(text.replace(",", ".")) : NaN);

// The next number after an arrow is pressed. It stays inside the limits; rounding removes 1.2000000000000002.
function step(text: string, change: number, min: number, max: number) {
  const current = toNumber(text);
  if (Number.isNaN(current)) return String(min);
  if (change < 0 && current <= min) return text;
  return String(Math.min(max, Math.max(min, Number((current + change).toFixed(3)))));
}

// Rounded up, so that the shown size is always big enough.
const inKB = (bytes: number) => `${Math.ceil(bytes / 1024)} KB`;

export default function CreateForm() {
  const [format, setFormat] = useState<FileFormat>("jpg");
  const [size, setSize] = useState("5");
  const [unit, setUnit] = useState<SizeUnit>("MB");
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  // The site keeps this list when the person opens another page and comes back.
  const [files, setFiles] = useState<Item[]>([]);
  const [message, setMessage] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  const kind = kindOf(format);
  const minBytes = minBytesOf(format);

  function stepSize(change: number) {
    const min = Math.max(1, Math.ceil(minBytes / SIZE_UNITS[unit]));
    setSize((current) => step(current, change, min, MAX_CREATE_BYTES / SIZE_UNITS[unit]));
  }

  function chooseFormat(next: FileFormat) {
    setFormat(next);
    setProblem(null);
  }

  function check(request: FileRequest): Problem | null {
    const bytes = bytesOf(request);
    if (!(bytes > 0 && bytes >= minBytes && bytes <= MAX_CREATE_BYTES)) {
      const from = minBytes ? `from ${inKB(minBytes)} to` : "up to";
      return { field: "size", text: `Enter a size ${from} ${MAX_MB} MB.` };
    }
    if (kind !== "image") return null;
    for (const side of ["width", "height"] as const) {
      const pixels = request[side];
      if (!(Number.isInteger(pixels) && pixels >= 1 && pixels <= MAX_SIDE)) {
        return { field: side, text: `Enter a ${side} from 1 to ${MAX_SIDE} pixels, without a fraction.` };
      }
    }
    return null;
  }

  function show(next: Problem) {
    setProblem(next);
    form.current?.querySelector<HTMLInputElement>(`input[name="${next.field}"]`)?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isBusy) return;
    const request = { format, size: toNumber(size), unit, width: toNumber(width), height: toNumber(height) };
    const wrong = check(request);
    if (wrong) return show(wrong);

    setProblem(null);
    setBusy(true);
    // Making a big file keeps the browser busy, so first let it draw "Creating…".
    await new Promise((resolve) => setTimeout(resolve, 50));
    try {
      const file = await createFile(request);
      const id = crypto.randomUUID();
      const saving = saveCreated(id, request).catch(() =>
        setMessage(`${file.name} is ready, but it could not be added to Your files. Download it before you leave.`),
      );
      setFiles((current) => [{ id, file, saving }, ...current]);
      setMessage(`${file.name} is ready. You can also find it in your account, in Your files.`);
      void addToHistory("create", file.name);
    } catch (error) {
      if (error instanceof TooSmallError) {
        show({
          field: "size",
          text: `A ${width} × ${height} ${format.toUpperCase()} weighs at least ${inKB(error.minBytes)}. Enter a bigger size, or a smaller width and height.`,
        });
      } else {
        show({ field: "form", text: "The file could not be created. Check your connection and try again." });
      }
    } finally {
      setBusy(false);
    }
  }

  // A file deleted here or in the account panel leaves the list.
  useDeletedFiles(
    useCallback((isDeleted) => setFiles((current) => current.filter(({ id }) => !isDeleted(id))), []),
  );

  // Without a question, because nobody else has the file and it can be made again (CRT-8).
  async function remove({ id, file, saving }: Item) {
    try {
      await saving;
      await deleteCreated(id);
    } catch {
      setMessage(`${file.name} could not be deleted. Check your connection and try again.`);
      return;
    }
    URL.revokeObjectURL(file.url);
    setMessage(`${file.name} is deleted.`);
    // The pressed button is gone, so the keyboard focus needs a new place.
    status.current?.focus();
  }

  const fieldProps = (field: Problem["field"]) => ({
    name: field,
    "aria-invalid": problem?.field === field,
    "aria-describedby": problem?.field === field ? "create-problem" : undefined,
  });

  return (
    <>
      <form ref={form} className={styles.form} onSubmit={submit} noValidate>
        <fieldset className={styles.choice}>
          <legend>Format</legend>
          {KINDS.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="kind"
                checked={kind === option}
                onChange={() => chooseFormat(FILE_KINDS[option][0])}
              />
              <span>{KIND_LABELS[option]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.choice}>
          <legend>Type</legend>
          {FILE_KINDS[kind].map((option) => (
            <label key={option}>
              <input type="radio" name="format" checked={format === option} onChange={() => chooseFormat(option)} />
              <span>{option.toUpperCase()}</span>
            </label>
          ))}
        </fieldset>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="create-size">Size</label>
            <div className={styles.sizeRow}>
              <NumberField
                id="create-size"
                what="size"
                inputMode="decimal"
                value={size}
                onChange={setSize}
                onStep={stepSize}
                {...fieldProps("size")}
              />
              <select
                aria-label="Size unit"
                className={styles.input}
                value={unit}
                onChange={(event) => setUnit(event.target.value as SizeUnit)}
              >
                {Object.keys(SIZE_UNITS).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>

          {kind === "image" && (
            <>
              <div className={styles.field}>
                <label htmlFor="create-width">Width, px</label>
                <NumberField
                  id="create-width"
                  what="width"
                  inputMode="numeric"
                  value={width}
                  onChange={setWidth}
                  onStep={(change) => setWidth((current) => step(current, change, 1, MAX_SIDE))}
                  {...fieldProps("width")}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="create-height">Height, px</label>
                <NumberField
                  id="create-height"
                  what="height"
                  inputMode="numeric"
                  value={height}
                  onChange={setHeight}
                  onStep={(change) => setHeight((current) => step(current, change, 1, MAX_SIDE))}
                  {...fieldProps("height")}
                />
              </div>
            </>
          )}
        </div>

        <p className={styles.hint}>
          {kind === "image"
            ? `Up to ${MAX_MB} MB and ${MAX_SIDE} × ${MAX_SIDE} pixels.`
            : `${CONTENT[format]}. From ${inKB(minBytes)} to ${MAX_MB} MB.`}
        </p>

        {problem && (
          <p id="create-problem" role="alert" className={styles.problem}>
            {problem.text}
          </p>
        )}

        {/* Not "disabled" while busy, because then the keyboard focus would be lost. */}
        <button type="submit" className={styles.submit} aria-disabled={isBusy}>
          {isBusy ? "Creating…" : "Create file"}
        </button>

        <p className={styles.hint}>
          The file opens normally and has exactly the size you choose. To reach it, the site adds empty data that
          programs skip, so the quality does not grow with the size.
        </p>
      </form>

      <p ref={status} role="status" tabIndex={-1} className={searchStyles.count}>
        {message}
      </p>
      {files.length > 0 && (
        <ul aria-label="Created files" className={searchStyles.results}>
          {files.map((item) => (
            <FileRow key={item.id} file={item.file} onDelete={() => remove(item)} />
          ))}
        </ul>
      )}
    </>
  );
}
