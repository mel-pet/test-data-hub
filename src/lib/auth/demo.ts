// "Try demo" logs the visitor in to this account, shared by all visitors (AUTH-12).
// Its password is only on the server, in the variable DEMO_PASSWORD.
// supabase/migrations/006_demo_account.sql uses the same email, and 007_data_checks.sql the same email and file limit.
export const DEMO_EMAIL = "demo@example.com";

// So that visitors cannot fill the free storage: 10 files of 50 MB are half of it (AUTH-15).
export const DEMO_MAX_FILES = 10;

// Set on "Try demo", so the Search page shows the welcome popup (AUTH-13).
export const DEMO_POPUP_KEY = "tdh_demo_popup";
