"use client";

import { useEffect, useState } from "react";
import { typeLabel } from "@/lib/fileTypes";
import { formatFromName, kindOf } from "@/lib/files/detect";
import { formatSize } from "@/lib/files/search";
import { deleteUpload, listHistory, listUploads, type HistoryEntry, type UploadedFile } from "@/lib/files/uploads";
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
  const done = action === "upload" ? "Uploaded" : "Downloaded";
  return format ? `${done} · ${typeLabel(kindOf(format), format)}` : done;
}

// "Your files" and "History" in the Account panel (ACC-1..ACC-3).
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
              <OwnFile
                key={file.uploadId}
                file={file}
                onDeleted={() => setFiles(files.filter((other) => other !== file))}
              />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3>History</h3>
        {history === "loading" ? (
          LOADING
        ) : history === "failed" ? (
          FAILED
        ) : history.length === 0 ? (
          <p className="muted">Your uploads and downloads will appear here.</p>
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

function OwnFile({ file, onDeleted }: { file: UploadedFile; onDeleted: () => void }) {
  const [state, setState] = useState<"ready" | "asking" | "deleting" | "failed">("ready");

  async function remove() {
    setState("deleting");
    try {
      await deleteUpload(file);
      onDeleted();
    } catch {
      setState("failed");
    }
  }

  return (
    <li>
      <div className={styles.fileRow}>
        <div className={styles.fileText}>
          <p className={styles.fileName}>{file.name}</p>
          <p className="muted">{`${typeLabel(file.kind, file.format)} · ${formatSize(file.sizeBytes)}`}</p>
        </div>
        {(state === "ready" || state === "failed") && (
          <button
            type="button"
            className={styles.delete}
            aria-label={`Delete ${file.name}`}
            onClick={() => setState("asking")}
          >
            Delete
          </button>
        )}
      </div>
      {(state === "asking" || state === "deleting") && (
        <div role="group" aria-label={`Delete ${file.name}?`} className={styles.confirm}>
          <p>Delete this file for everyone?</p>
          <button type="button" className={styles.confirmDelete} disabled={state === "deleting"} onClick={remove}>
            {state === "deleting" ? "Deleting…" : "Yes, delete"}
          </button>
          <button
            type="button"
            className={styles.delete}
            autoFocus
            disabled={state === "deleting"}
            onClick={() => setState("ready")}
          >
            Cancel
          </button>
        </div>
      )}
      {state === "failed" && (
        <p role="alert" className={styles.error}>
          The file could not be deleted. Check your connection and try again.
        </p>
      )}
    </li>
  );
}
