# Navigation (top bar)

Requirements: NAV-1, NAV-2, NAV-3 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/navigation.spec.ts](../tests/e2e/navigation.spec.ts) (as a guest).
TC-NAV-003 and TC-NAV-004 need a logged-in test user, so for now they are checked by hand.

## TC-NAV-001: Search page opens by default

- **Requirement:** NAV-2
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the site home page `/` | Page title is "Search · MediaNeed" |
| 2 | Look at the page | "Search" heading is shown; the Search tab is highlighted |

## TC-NAV-002: Top bar shows logo, tabs and account icon

- **Requirement:** NAV-1, NAV-2, NAV-3
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/` as a guest | Logo is on the left, Search tab is visible, Log in and Sign up buttons are on the right |
| 2 | Open `/` logged in | Search, Upload and Create tabs are visible |

## TC-NAV-003: Upload tab opens the Upload page

- **Requirement:** NAV-2
- **Priority:** High
- **Automated:** No (needs a test user)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in and open `/` | Search page is shown |
| 2 | Click the "Upload" tab | URL is `/upload`; "Upload" heading is shown; the Upload tab is highlighted |

## TC-NAV-004: Account icon opens the Account side panel

- **Requirement:** NAV-3, ACC-4
- **Priority:** Medium
- **Automated:** No (needs a test user)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in and open `/` | Search page is shown |
| 2 | Click the Account icon | A panel opens on the right over the Search page; URL is still `/`; your email, "Your files", "History" and "Log out" are shown |
| 3 | Click the X button | The panel closes |
| 4 | Open the panel again, press Esc | The panel closes |
| 5 | Open the panel again, click outside it | The panel closes |
| 6 | Type `/account` in the address bar | Search page is shown |

## TC-NAV-005: Logo opens the Search page

- **Requirement:** NAV-1
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/` as a guest | Search page is shown |
| 2 | Click the logo | URL is `/`; "Search" heading is shown |

## TC-NAV-006: Top bar fits on a phone screen

- **Requirement:** NAV-4
- **Priority:** Medium
- **Automated:** Yes (320 and 375 px wide)
- **Found as a bug:** the "Sign up" button was cut off on a narrow screen.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/` as a guest on a phone (or make the window 375 px wide) | Logo picture, Search tab, Log in and Sign up are on one line and fully visible |

## TC-NAV-007: Logo on the login screen takes a guest back to Search

- **Requirement:** NAV-1, AUTH-1
- **Priority:** Medium
- **Automated:** Yes (computer and phone 375 px)
- **Found as a bug:** a guest who opened Log in or Sign up could not go back by the logo.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest, close the popup, click "Log in" in the top bar | Login screen opens |
| 2 | Click the large logo | Search page opens, without the guest popup |
| 3 | Click "Sign up" in the top bar, then the large logo | Search page opens |
| 4 | Clear the site cookies, open the site and click the large logo | Nothing happens: the login screen stays, the logo is not a link |

## TC-NAV-008: Page does not jump down when the top bar appears

- **Requirement:** NAV-5
- **Priority:** Medium
- **Automated:** Yes (phone 320 and 375 px, computer 1280 px; guest and logged-in user)
- **Found as a bug:** the page moved down when the top bar appeared a moment later than the page; found by unstable automated tests.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/` as a guest on a slow connection (DevTools > Network > Slow 4G) and watch the heading "Search" | An empty white bar is at the top at first; when the tabs and buttons appear in it, the heading and the filters stay in place |
| 2 | Repeat as a logged-in user on Search, Upload and Create | The same |
| 3 | Log out and open `/login` on the slow connection | No white bar appears at the top |
