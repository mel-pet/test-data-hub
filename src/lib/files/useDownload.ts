import { useRef, useState } from "react";
import { saveFile, saveWithLink } from "./download";

/** The state of a Download button. `prepare` makes the file, `onSaved` is called after it is saved. */
export function useDownload(prepare: () => Promise<File>, onSaved?: () => void) {
  const [state, setState] = useState<"ready" | "busy" | "waiting" | "failed">("ready");
  // The file that is ready and waits for one more tap (SRCH-13).
  const waiting = useRef<File | null>(null);

  async function download() {
    if (state === "busy") return;
    const prepared = waiting.current;
    waiting.current = null;
    setState("busy");
    try {
      const file = prepared ?? (await prepare());
      const result = await saveFile(file);
      if (result === "blocked" && !prepared) {
        waiting.current = file;
        setState("waiting");
        return;
      }
      // Blocked right after a tap: this browser does not allow the system menu at all.
      if (result === "blocked") saveWithLink(file);
      setState("ready");
      if (result !== "cancelled") onSaved?.();
    } catch {
      setState("failed");
    }
  }

  return {
    download,
    busy: state === "busy",
    failed: state === "failed",
    /** The word for screen readers: "Download photo.jpg" or "Save photo.jpg". */
    verb: state === "waiting" ? "Save" : "Download",
    label: state === "busy" ? "Preparing…" : state === "waiting" ? "Save" : "Download",
  };
}
