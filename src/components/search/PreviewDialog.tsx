"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { TestFile } from "@/lib/files/catalog";
import styles from "./Search.module.css";

// Opens over the page to play a video or audio file, or to show an image bigger (SRCH-10).
// Enlarged files (SRCH-6) have the same content as the small stored one, so that one is played.
export default function PreviewDialog({ file, onClose }: { file: TestFile; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const media = {
    src: file.url,
    controls: true,
    autoPlay: true,
    "aria-label": file.name,
    onError: () => setFailed(true),
  };

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={file.name}
      onClose={onClose}
      // The content fills the whole dialog, so a click on the dialog itself is a click outside it.
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className={styles.dialogContent}>
        <div className={styles.dialogHeader}>
          <h2>{file.name}</h2>
          <button
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {failed ? (
          <p role="alert">This browser cannot play the file. You can still download it.</p>
        ) : file.kind === "image" ? (
          <div className={styles.bigImage}>
            <Image src={file.url} alt={file.name} fill unoptimized onError={() => setFailed(true)} />
          </div>
        ) : file.kind === "video" ? (
          <video {...media} playsInline className={styles.player} />
        ) : (
          <audio {...media} className={styles.player} />
        )}
      </div>
    </dialog>
  );
}
