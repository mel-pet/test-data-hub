// Opens a page with a full load, for when the person who uses the site changes (Log in, Log out).
// Next.js keeps the pages that were left in memory with everything on them, so without this
// the next person in the same tab would see the lists of the previous one (AUTH-16).
export function openFresh(path: string) {
  // The Back button of some browsers shows an old page exactly as it was. Load it again instead.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.location.reload();
  });
  window.location.replace(path);
}
