import { useEffect } from "react";

/** Sent to the window when a user's file was deleted, so that open lists update. */
export const FILES_CHANGED = "files-changed";

const deleted = new Set<string>();

export function announceDeleted(id: string) {
  deleted.add(id);
  window.dispatchEvent(new Event(FILES_CHANGED));
}

/**
 * Calls "update" when a file is deleted in another place, e.g. in the account panel. Next.js keeps a page
 * that was left, but it does not listen meanwhile, so "update" is also called when the page is shown again.
 */
export function useDeletedFiles(update: (isDeleted: (id: string) => boolean) => void) {
  useEffect(() => {
    const run = () => update((id) => deleted.has(id));
    run();
    window.addEventListener(FILES_CHANGED, run);
    return () => window.removeEventListener(FILES_CHANGED, run);
  }, [update]);
}
