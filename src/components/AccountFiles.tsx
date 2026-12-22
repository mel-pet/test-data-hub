"use client";

import { useEffect, useState } from "react";
import { typeLabel } from "@/lib/fileTypes";
import { formatFromName, kindOf } from "@/lib/files/detect";
import { formatSize } from "@/lib/files/search";
import { bytesOf, createFile } from "@/lib/files/create";
import { deleteCreated, listCreated, type CreatedFile } from "@/lib/files/createdFiles";
import { downloadFile } from "@/lib/files/download";
import { clearHistory, listHistory, listUploads, type HistoryEntry, type UploadedFile } from "@/lib/files/uploads";
import ConfirmButton from "./ConfirmButton";
import DeleteFileButton from "./DeleteFileButton";
import styles from "./AccountPanel.module.css";

type OwnFile = UploadedFile | CreatedFile;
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

// Uploaded and created files together, newest first.
async function listOwnFiles(userId: string): Promise<OwnFile[]> {
  const [uploaded, created] = await Promise.all([listUploads(userId), listCreated()]);
  return [...uploaded, ...created].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

function UploadedRow({ file, onDeleted }: { file: UploadedFile; onDeleted: () => void }) {
  return (
    <li className={styles.fileRow}>
      <div className={styles.fileText}>
        <p className={styles.fileName}>{file.name}</p>
        <p className="muted">{`Uploaded · ${typeLabel(file.kind, file.format)} · ${formatSize(file.sizeBytes)}`}</p>
      </div>
      <DeleteFileButton name={file.name} file={file} onDeleted={onDeleted} />
    </li>
  );
}

// A created file is not in Search, so it can be downloaded here. The browser makes it again (CRT-10).
function CreatedRow({ file, onDeleted }: { file: CreatedFile; onDeleted: () => void }) {
  const [state, setState] = useState<"ready" | "busy" | "failed">("ready");
  const { format } = file.request;

  async function download() {
    setState("busy");
    // Making a big file keeps the browser busy, so first let it draw "Preparing…".
    await new Promise((resolve) => setTimeout(resolve, 50));
    try {
      const made = await createFile(file.request);
      await downloadFile(made);
      URL.revokeObjectURL(made.url);
      setState("ready");
    } catch {
      setState("failed");
    }
  }

  return (
    <li className={styles.fileRow}>
      <div className={styles.wideFileText}>
        <p className={styles.fileName}>{file.name}</p>
        <p className="muted">
          {`Created · ${typeLabel(kindOf(format), format)} · ${formatSize(bytesOf(file.request))}`}
        </p>
      </div>
      <button
        type="button"
        className={styles.download}
        aria-label={`Download ${file.name}`}
        disabled={state === "busy"}
        onClick={download}
      >
        {state === "busy" ? "Preparing…" : "Download"}
      </button>
      <ConfirmButton
        label="Delete"
        name={`Delete ${file.name}`}
        question="Delete this file?"
        confirmLabel="Yes, delete"
        busyLabel="Deleting…"
        errorText="The file could not be deleted. Check your connection and try again."
        action={async () => {
          await deleteCreated(file.id);
          onDeleted();
        }}
      />
      {state === "failed" && (
        <p role="alert" className={styles.error}>
          The file could not be downloaded. Check your connection and try again.
        </p>
      )}
    </li>
  );
}

// "Your files" and "History" in the Account panel (ACC-1..ACC-3, ACC-5).
export default function AccountFiles({ userId }: { userId: string }) {
  const [files, setFiles] = useState<List<OwnFile>>("loading");
  const [history, setHistory] = useState<List<HistoryEntry>>("loading");

  useEffect(() => {
    listOwnFiles(userId).then(setFiles, () => setFiles("failed"));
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
          <p className="muted">Files you upload or create will appear here.</p>
        ) : (
          <ul aria-label="Your files" className={styles.list}>
            {files.map((file) => {
              const onDeleted = () => setFiles(files.filter((other) => other !== file));
              return "request" in file ? (
                <CreatedRow key={file.id} file={file} onDeleted={onDeleted} />
              ) : (
                <UploadedRow key={file.uploadId} file={file} onDeleted={onDeleted} />
              );
            })}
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
