"use client";

import Image from "next/image";
import { useState } from "react";
import { typeLabel } from "@/lib/fileTypes";
import type { TestFile } from "@/lib/files/catalog";
import { downloadFile } from "@/lib/files/download";
import { formatSize } from "@/lib/files/search";
import { addToHistory } from "@/lib/files/uploads";
import FileIcon from "./FileIcon";
import PreviewDialog from "./PreviewDialog";
import styles from "./Search.module.css";

export default function FileRow({ file }: { file: TestFile }) {
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");
  const [isPreviewOpen, setPreviewOpen] = useState(false);

  async function download() {
    setState("loading");
    try {
      await downloadFile(file);
      setState("ready");
      void addToHistory("download", file.name, file.uploadId);
    } catch {
      setState("failed");
    }
  }

  return (
    <li className={styles.row}>
      <button
        type="button"
        className={styles.preview}
        aria-label={`${file.kind === "image" ? "View" : "Play"} ${file.name}`}
        aria-haspopup="dialog"
        onClick={() => setPreviewOpen(true)}
      >
        {file.preview ? (
          // Already small, so Vercel does not need to resize it (its free plan limits that).
          <Image src={file.preview} alt="" fill unoptimized />
        ) : (
          <FileIcon kind={file.kind} />
        )}
        {file.kind !== "image" && (
          <span className={styles.play}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
            </svg>
          </span>
        )}
      </button>
      <span className={styles.name}>{file.name}</span>
      <span className={styles[file.kind]}>
        {typeLabel(file.kind, file.format)}
      </span>
      <span className={styles.size}>{formatSize(file.sizeBytes)}</span>
      <button
        type="button"
        className={styles.download}
        aria-label={`Download ${file.name}`}
        disabled={state === "loading"}
        onClick={download}
      >
        {state === "loading" ? "Preparing…" : "Download"}
      </button>
      {state === "failed" && (
        <p role="alert" className={styles.error}>
          The file could not be downloaded. Check your connection and try again.
        </p>
      )}
      {isPreviewOpen && <PreviewDialog file={file} onClose={() => setPreviewOpen(false)} />}
    </li>
  );
}
