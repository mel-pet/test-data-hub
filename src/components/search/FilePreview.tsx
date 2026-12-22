"use client";

import Image from "next/image";
import { useState } from "react";
import type { TestFile } from "@/lib/files/catalog";
import FileIcon from "./FileIcon";
import PreviewDialog from "./PreviewDialog";
import styles from "./Search.module.css";

// The small picture of a file; a click opens the image bigger or plays the video or audio (SRCH-9, SRCH-10, UPL-9).
export default function FilePreview({ file }: { file: TestFile }) {
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.preview}
        aria-label={`${file.kind === "image" ? "View" : "Play"} ${file.name}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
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
      {isOpen && <PreviewDialog file={file} onClose={() => setOpen(false)} />}
    </>
  );
}
