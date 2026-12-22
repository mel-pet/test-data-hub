# Login screen and guest mode

Requirements: AUTH-1..AUTH-11 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/auth.spec.ts](../tests/e2e/auth.spec.ts).

## TC-AUTH-001: Opening the site shows only the login screen

- **Requirement:** AUTH-1, AUTH-2
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the site `/` while not logged in | You are sent to `/login` |
| 2 | Look at the page | Large logo, "Log in" heading, Email and Password fields, "Log in" button, "Sign up" link, "Continue as guest" button. No top bar. Background is pale lavender and light blue |

## TC-AUTH-002: Sign up link switches the form

- **Requirement:** AUTH-4
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Sign up" | Heading changes to "Sign up"; Email and Password fields stay |
| 2 | Click "Log in" | Heading changes back to "Log in" |

## TC-AUTH-003: Empty fields are not submitted

- **Requirement:** AUTH-3
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, leave the fields empty, click "Log in" | The browser asks to fill in Email; you stay on `/login` |

## TC-AUTH-004: Guest sees Search but no Upload and Create tabs

- **Requirement:** AUTH-5, AUTH-6
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Continue as guest", close the popup | Search page `/` opens |
| 2 | Look at the top bar | Only the Search tab is shown; no Upload and Create tabs; "Log in" and "Sign up" buttons are on the right instead of the account icon |

## TC-AUTH-005: Guest cannot open Upload and Create by their addresses

- **Requirement:** AUTH-7
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest, close the popup | Search page is shown |
| 2 | Type `/upload` in the address bar, then `/create` | You are sent to `/login` both times |

## TC-AUTH-006: Guest can go back to the login screen

- **Requirement:** AUTH-6
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest, close the popup, click "Log in" in the top bar | Login screen `/login` opens with the Log in form |

## TC-AUTH-007: Sign up with a new email

- **Requirement:** AUTH-4
- **Priority:** High
- **Automated:** No (needs a real mailbox)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Sign up" | Sign up form is shown |
| 2 | Enter a new email and a password that meets all rules (e.g. `Test12!`), click "Sign up" | Message "Check your email…" appears |
| 3 | Open the letter and click the link | Search page opens; Upload tab is visible |

## TC-AUTH-008: Log in with a wrong password

- **Requirement:** AUTH-3
- **Priority:** High
- **Automated:** No (needs a test user)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, enter an existing email and a wrong password, click "Log in" | Error "Invalid login credentials"; you stay on `/login` |

## TC-AUTH-009: Log in and log out

- **Requirement:** AUTH-3, AUTH-8
- **Priority:** High
- **Automated:** No (needs a test user)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in with a correct email and password | Search page opens; Search and Upload tabs and the Account icon are visible |
| 2 | Open `/login` again | You are sent back to Search |
| 3 | Click the Account icon, then "Log out" at the bottom of the side panel | Login screen opens |

## TC-AUTH-010: Eye button shows and hides the password

- **Requirement:** AUTH-9
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, type a password | The password is hidden with dots |
| 2 | Click the eye button in the Password field | The password is shown as text |
| 3 | Click the eye button again | The password is hidden again |

## TC-AUTH-011: Guest can open Sign up from the top bar

- **Requirement:** AUTH-6
- **Priority:** High
- **Automated:** Yes
- **Found as a bug:** in the first preview a guest had no visible way to sign up.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest, close the popup | Search page is shown; "Sign up" button is in the top bar |
| 2 | Click "Sign up" | Login screen opens with the Sign up form (URL `/login?mode=signup`) |

## TC-AUTH-012: Guest mode is remembered for 7 days

- **Requirement:** AUTH-10
- **Priority:** Medium
- **Automated:** Yes (checks the cookie lifetime)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest, close the popup | Search page is shown |
| 2 | Close the browser tab, open the site again | Search page opens as a guest, without the login screen |
| 3 | In browser DevTools → Application → Cookies, look at `tdh_guest` | It expires in 7 days |

## TC-AUTH-013: Sign up shows password rules that tick as you type

- **Requirement:** AUTH-4
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` (Log in form) | No password rules are shown |
| 2 | Click "Sign up" | 4 rules are shown under Password: 6 characters, uppercase letter, digit, symbol |
| 3 | Type `abcdef` | Only "At least 6 characters" turns green |
| 4 | Type `Abcde1!` | All 4 rules are green |

## TC-AUTH-014: Sign up is blocked for a weak password

- **Requirement:** AUTH-4
- **Priority:** High
- **Automated:** Yes (4 variants)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Sign up, enter an email and password `Ab1!` (too short), click "Sign up" | Error "The password does not meet all the rules below the field."; no account is created |
| 2 | Repeat with `abcde1!` (no uppercase) | Same error |
| 3 | Repeat with `Abcdef!` (no digit) | Same error |
| 4 | Repeat with `Abcde12` (no symbol) | Same error |

## TC-AUTH-015: Only one eye button in Microsoft Edge

- **Requirement:** AUTH-9
- **Priority:** Low
- **Automated:** No (Edge's own eye button is not available in the test browser)
- **Found as a bug:** Edge showed two eye buttons in the Password field.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` in Microsoft Edge, type a password | Only one eye button (ours) is shown in the Password field |

## TC-AUTH-016: Guest sees a popup about limited access on the Search page

- **Requirement:** AUTH-11
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Continue as guest" | Search page `/` opens with the popup "Guest access is limited"; it says a guest can search and download, and a free account lets you upload and create files and gives more features |
| 2 | Click "Continue as guest" in the popup | Popup closes; you stay on the Search page |

## TC-AUTH-017: Create account in the guest popup opens Sign up

- **Requirement:** AUTH-11
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Continue as guest", then "Create account" in the popup | The Sign up form opens (URL `/login?mode=signup`) |
| 2 | Click "Log in" under the form | The form switches to Log in (the page is not frozen) |

## TC-AUTH-018: Esc closes the guest popup

- **Requirement:** AUTH-11
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Continue as guest", press Esc | Popup closes; you stay on the Search page as a guest |

## TC-AUTH-019: Guest popup is shown once per entry

- **Requirement:** AUTH-11
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Continue as guest", close the popup, refresh the page | Search page is shown without the popup |
| 2 | Click "Log in" in the top bar, then "Continue as guest" | Search page opens with the popup again |

## TC-AUTH-020: Login form fits on a phone screen

- **Requirement:** AUTH-1
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` on a screen 320 px wide | The **Password** field is as wide as the **Email** field and stays inside the form |
| 2 | Repeat with a screen 375 px wide | Same result |

## TC-AUTH-021: Password is hidden again after Log out

- **Requirement:** AUTH-9
- **Priority:** High
- **Automated:** Yes (without a password saved in the browser)
- **Found as a bug:** the password stayed visible after Log out.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, enter a correct email and password, click the eye button | The password is shown as text |
| 2 | Click "Log in" | Search page opens |
| 3 | Click the Account icon, then "Log out" | Login screen opens. The Password field is empty, or filled in by the browser and hidden with dots |

## TC-AUTH-022: Typed password is cleared after leaving the login screen as a guest

- **Requirement:** AUTH-9
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, type a password, click the eye button | The password is shown as text |
| 2 | Click "Continue as guest", close the popup, click "Log in" in the top bar | Login screen opens. The typed password is gone and the eye button is off |
