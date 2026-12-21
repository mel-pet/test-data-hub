// Guests can search and download, but not upload. A guest is marked with this cookie.
export const GUEST_COOKIE = "tdh_guest";

// The browser remembers guest mode for 7 days (AUTH-10). After that the login screen shows again.
export const GUEST_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
