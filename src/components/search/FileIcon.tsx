import type { FileKind } from "@/lib/fileTypes";

// Shown when a file has no preview picture: a music note, a film or a picture.
export default function FileIcon({ kind }: { kind: FileKind }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" } as const;

  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      {kind === "audio" && (
        <>
          <path d="M9 18V6l10-2v12" {...line} />
          <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
          <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
        </>
      )}
      {kind === "video" && <path d="M3 5h18v14H3zM8 5v14M16 5v14M3 12h5M16 12h5" {...line} />}
      {kind === "image" && (
        <>
          <path d="M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5" {...line} />
          <circle cx="16" cy="9" r="1.5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
