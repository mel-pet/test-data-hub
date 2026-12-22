"use client";

import { useEffect, useState } from "react";
import { typeLabel } from "@/lib/fileTypes";
import { formatFromName, kindOf } from "@/lib/files/detect";
import { formatSize } from "@/lib/files/search";
import { clearHistory, listHistory, listUploads, type HistoryEntry, type UploadedFile } from "@/lib/files/uploads";
import ConfirmButton from "./ConfirmButton";
import DeleteFileButton from "./DeleteFileButton";
import styles from "./AccountPanel.module.css";

type List<T> = T[] | "loading" | "failed";

const LOADING = <p className="muted">Loading…</p>;
const FAILED = (
  <p role="alert" className={styles.error}>
    Could not load the list. Check your connection and open the panel again.
  </p>
);

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

function historyLabel({ action, file_name }: HistoryEntry) {
  const format = formatFromName(file_name);
  const done = { upload: "Uploaded", download: "Downloaded", create: "Created" }[action];
  return format ? `${done} · ${typeLabel(kindOf(format), format)}` : done;
}

// "Your files" and "History" in the Account panel (ACC-1..ACC-3, ACC-5).
export default function AccountFiles({ userId }: { userId: string }) {
  const [files, setFiles] = useState<List<UploadedFile>>("loading");
  const [history, setHistory] = useState<List<HistoryEntry>>("loading");

  useEffect(() => {
    listUploads(userId).then(setFiles, () => setFiles("failed"));
    listHistory().then(setHistory, () => setHistory("failed"));
  }, [userId]);

  return (
    <>
      <section>
        <h3>Your files</h3>
        {files === "loading" ? (
          LOADING
        ) : files === "failed" ? (
          FAILED
        ) : files.length === 0 ? (
          <p className="muted">Files you upload will appear here.</p>
        ) : (
          <ul aria-label="Your files" className={styles.list}>
            {files.map((file) => (
              <li key={file.uploadId} className={styles.fileRow}>
                <div className={styles.fileText}>
                  <p className={styles.fileName}>{file.name}</p>
                  <p className="muted">{`${typeLabel(file.kind, file.format)} · ${formatSize(file.sizeBytes)}`}</p>
                </div>
                <DeleteFileButton
                  name={file.name}
                  file={file}
                  onDeleted={() => setFiles(files.filter((other) => other !== file))}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3>History</h3>
        {Array.isArray(history) && history.length > 0 && (
          <ConfirmButton
            label="Clear history"
            question="Clear all history? Your files will stay."
            confirmLabel="Yes, clear"
            busyLabel="Clearing…"
            errorText="The history could not be cleared. Check your connection and try again."
            action={async () => {
              await clearHistory(userId);
              setHistory([]);
            }}
          />
        )}
        {history === "loading" ? (
          LOADING
        ) : history === "failed" ? (
          FAILED
        ) : history.length === 0 ? (
          <p className="muted">Files you upload, download or create will appear here.</p>
        ) : (
          <ul aria-label="History" className={styles.list}>
            {history.map((entry) => (
              <li key={entry.id}>
                <p className={styles.fileName}>{entry.file_name}</p>
                <p className="muted">{historyLabel(entry)}</p>
                <p className="muted">{formatDate(entry.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
