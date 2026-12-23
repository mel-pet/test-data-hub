"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type DragEvent } from "react";
import { FILE_KINDS, MAX_UPLOAD_BYTES, MIME_TYPES, typeLabel, type FileKind } from "@/lib/fileTypes";
import { correctName, detectFormat, kindOf } from "@/lib/files/detect";
import { MB, type TestFile } from "@/lib/files/catalog";
import { useDeletedFiles } from "@/lib/files/deletedFiles";
import { makePreview } from "@/lib/files/preview";
import { DEMO_MAX_FILES } from "@/lib/auth/demo";
import { formatSize } from "@/lib/files/search";
import { DemoFullError, LoggedOutError, uploadFile, type StoredFile, type UploadJob } from "@/lib/files/uploads";
import DeleteFileButton from "@/components/DeleteFileButton";
import FilePreview from "@/components/search/FilePreview";
import styles from "./UploadZone.module.css";

type Item = {
  id: string;
  name: string;
  /** What the file is and how big, e.g. "Image · PNG · 25 KB". */
  details: string;
  status: "waiting" | "uploading" | "done" | "failed" | "rejected";
  percent: number;
  message?: string;
  /** Missing if the file was not accepted. */
  job?: UploadJob;
  /** The file on this device, so looking at it does not use the internet (UPL-9). */
  local?: TestFile;
  /** Set when the file is on the site, so it can be deleted (UPL-10). */
  stored?: StoredFile;
};

const MAX_MB = MAX_UPLOAD_BYTES / MB;
// Both kinds of hints, because systems differ in which one they understand (e.g. for OGG).
const PICKER_TYPES = [
  ...Object.values(MIME_TYPES),
  ...Object.values(FILE_KINDS).flat().map((format) => `.${format}`),
].join(",");
const WRONG_TYPE =
  "This type is not supported. Choose an image (JPG, PNG, GIF), a video (MP4, WebM, MOV) or an audio file (MP3, WAV, OGG).";

// Checks a chosen file: what it really is and how big (UPL-3..UPL-5).
async function checkFile(file: File, drawPreview: (file: File, kind: FileKind) => Promise<Blob | null>): Promise<Item> {
  const id = crypto.randomUUID();
  const size = formatSize(file.size);
  const reject = (message: string): Item => ({
    id,
    name: file.name,
    details: size,
    status: "rejected",
    percent: 0,
    message,
  });

  let start: Uint8Array;
  try {
    start = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  } catch {
    return reject("This cannot be read. Folders cannot be uploaded, only files.");
  }
  if (file.size === 0) return reject("This file is empty.");
  const format = detectFormat(start);
  if (!format) return reject(WRONG_TYPE);
  if (file.size > MAX_UPLOAD_BYTES) return reject(`This file is too big. The limit is ${MAX_MB} MB.`);

  const name = correctName(file.name, format);
  const kind = kindOf(format);
  return {
    id,
    name,
    details: `${typeLabel(kind, format)} · ${size}`,
    status: "waiting",
    percent: 0,
    message: name === file.name ? undefined : `Renamed from ${file.name}, because it is a ${format.toUpperCase()} file.`,
    job: { id, file, name, format, preview: drawPreview(file, kind) },
    local: { name, kind, format, sizeBytes: file.size, url: URL.createObjectURL(file) },
  };
}

export default function UploadZone() {
  const [items, setItems] = useState<Item[]>([]);
  const [isOver, setOver] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  // Files are sent one after another, so that a slow connection is not split between them.
  const queue = useRef(Promise.resolve());
  // Pictures are also drawn one after another: opening many big videos at once is too much for a phone.
  const drawing = useRef<Promise<unknown>>(Promise.resolve());

  function drawPreview(file: File, kind: FileKind) {
    const preview = drawing.current.then(() => makePreview(file, kind));
    drawing.current = preview;
    return preview;
  }

  // A file deleted here or in the account panel, which opens over this page, leaves the list.
  useDeletedFiles(
    useCallback((isDeleted) => setItems((current) => current.filter((item) => !isDeleted(item.id))), []),
  );

  const change = (id: string, update: Partial<Item>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...update } : item)));

  function enqueue(job: UploadJob) {
    queue.current = queue.current.then(async () => {
      change(job.id, { status: "uploading" });
      try {
        const stored = await uploadFile(job, (percent) => change(job.id, { percent }));
        change(job.id, { status: "done", percent: 100, stored });
      } catch (error) {
        change(job.id, {
          status: "failed",
          message:
            error instanceof LoggedOutError
              ? "You are logged out. Log in and try again."
              : error instanceof DemoFullError
                ? `The demo account is full: it holds up to ${DEMO_MAX_FILES} files. Delete one in the account at the top right and try again.`
                : "The file was not uploaded. Check your connection and try again.",
        });
      }
    });
  }

  function showDeleted(name: string) {
    setMessage(`${name} is deleted.`);
    // The pressed button is gone, so the keyboard focus needs a new place.
    status.current?.focus();
  }

  async function addFiles(files: File[]) {
    setMessage("");
    const checked = await Promise.all(files.map((file) => checkFile(file, drawPreview)));
    setItems((current) => [...checked, ...current]);
    for (const { id, job, local } of checked) {
      if (!job) continue;
      enqueue(job);
      void job.preview.then((picture) => {
        if (!picture) return;
        // A GIF is shown itself, because the small picture does not move.
        const preview = job.format === "gif" ? local!.url : URL.createObjectURL(picture);
        change(id, { local: { ...local!, preview } });
      });
    }
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    void addFiles([...event.dataTransfer.files]);
  }

  function retry(item: Item) {
    change(item.id, { status: "waiting", message: undefined });
    enqueue(item.job!);
  }

  return (
    <>
      <button
        type="button"
        className={isOver ? styles.zoneOver : styles.zone}
        aria-describedby="upload-rules"
        onClick={() => picker.current?.click()}
        onDragOver={(event) => {
          event.preventDefault(); // without this the browser opens the file instead
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        <svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M7 18.5a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.6 1.5A3.8 3.8 0 0 1 17.5 18.5M12 20v-8M8.8 14.8 12 11.6l3.2 3.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className={styles.title}>Drop files here or click to choose</span>
        <span id="upload-rules" className={styles.rules}>
          <span>Images: JPG, PNG, GIF</span>
          <span>Videos: MP4, WebM, MOV</span>
          <span>Audio: MP3, WAV, OGG</span>
          <span className={styles.limit}>Up to {MAX_MB} MB each</span>
        </span>
      </button>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        data-testid="file-picker"
        accept={PICKER_TYPES}
        onChange={(event) => {
          void addFiles([...(event.target.files ?? [])]);
          event.target.value = ""; // so the same file can be chosen again
        }}
      />

      <p ref={status} role="status" tabIndex={-1} className={message ? styles.deleted : undefined}>
        {message}
      </p>
      {items.length > 0 && (
        <ul aria-label="Uploads" className={styles.items}>
          {items.map((item) => (
            <li key={item.id}>
              {item.local && <FilePreview file={item.local} />}
              <div className={styles.text}>
                <p className={styles.name}>{item.name}</p>
                <p className="muted">{item.details}</p>
              </div>
              <div role="status" className={styles.status}>
                {item.status === "waiting" && "Waiting…"}
                {item.status === "uploading" && (item.percent < 100 ? `${item.percent}%` : "Finishing…")}
                {item.status === "done" && <span className={styles.done}>✓ Uploaded</span>}
                {item.status === "rejected" && <span className={styles.error}>Not uploaded</span>}
              </div>
              {item.stored && (
                <DeleteFileButton
                  name={item.name}
                  file={item.stored}
                  onDeleted={() => showDeleted(item.name)}
                />
              )}
              {item.status === "failed" && (
                <button type="button" className="button-secondary" onClick={() => retry(item)}>
                  Try again
                </button>
              )}
              {item.status === "uploading" && (
                <progress max={100} value={item.percent} aria-label={`Uploading ${item.name}`} />
              )}
              {item.message && (
                <p
                  role={item.job && item.status !== "failed" ? undefined : "alert"}
                  className={item.job && item.status !== "failed" ? styles.note : styles.message}
                >
                  {item.message}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {items.some((item) => item.status === "done") && (
        <p className={styles.next}>
          Your files are now in <Link href="/">Search</Link>. You can delete them here, or later in your account at the top right.
        </p>
      )}
    </>
  );
}
