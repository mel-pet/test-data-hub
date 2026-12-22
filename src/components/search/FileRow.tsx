"use client";

import { useState, type ReactNode } from "react";
import { typeLabel } from "@/lib/fileTypes";
import type { TestFile } from "@/lib/files/catalog";
import { downloadFile } from "@/lib/files/download";
import { formatSize } from "@/lib/files/search";
import { addToHistory } from "@/lib/files/uploads";
import FilePreview from "./FilePreview";
import styles from "./Search.module.css";

type Props = {
  file: TestFile;
  /** Adds a Delete button (only on the Create page). */
  deleteButton?: ReactNode;
};

export default function FileRow({ file, deleteButton }: Props) {
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");

  async function download() {
    setState("loading");
    try {
      await downloadFile(file);
      setState("ready");
      if (!file.created) void addToHistory("download", file.name, file.uploadId);
    } catch {
      setState("failed");
    }
  }

  return (
    <li className={deleteButton ? styles.rowWithDelete : styles.row}>
      <FilePreview file={file} />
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
      {deleteButton && <div className={styles.delete}>{deleteButton}</div>}
      {state === "failed" && (
        <p role="alert" className={styles.error}>
          The file could not be downloaded. Check your connection and try again.
        </p>
      )}
    </li>
  );
}
