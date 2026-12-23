# Login screen and guest mode

Requirements: AUTH-1..AUTH-16 in [docs/requirements.md](../docs/requirements.md).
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
- **Automated:** Yes (5 variants)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Sign up, enter an email and password `Ab1!` (too short), click "Sign up" | Error "The password does not meet all the rules below the field."; no account is created |
| 2 | Repeat with `abcde1!` (no uppercase) | Same error |
| 3 | Repeat with `Abcdef!` (no digit) | Same error |
| 4 | Repeat with `Abcde12` (no symbol) | Same error |
| 5 | Repeat with `Abcd1ї` (a Cyrillic letter is not a symbol) | Same error |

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

## TC-AUTH-023: Try demo opens the whole site without email and password

- **Requirement:** AUTH-12, AUTH-13
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, click "Try demo" | Search page opens with the popup "Welcome to the demo" |
| 2 | Click "Start exploring", then reload the page | The popup closes and does not come back |
| 3 | Open the Upload and Create tabs | Both pages open |
| 4 | Open the account panel | "Demo account" is shown instead of an email, with Your files and History |

## TC-AUTH-024: A guest can switch to the demo

- **Requirement:** AUTH-12
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest, click "Log in" in the top bar | Login screen opens |
| 2 | Click "Try demo", then "Start exploring" | Upload tab is visible; the guest popup is not shown |

## TC-AUTH-025: If the demo does not work, the login screen explains it

- **Requirement:** AUTH-12
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, turn the internet off, click "Try demo" | "The demo is not available right now…" is shown |
| 2 | Turn the internet on, click "Continue as guest" | Search page opens |

## TC-AUTH-026: Log out in the demo does not log out other visitors

- **Requirement:** AUTH-14
- **Priority:** High
- **Automated:** Yes (checks the request; two browsers are manual)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Click "Try demo" in two different browsers | Both are in the demo |
| 2 | Log out in the first browser | Login screen opens there |
| 3 | Use the site in the second browser for more than an hour | It is still in the demo |

## TC-AUTH-027: A full demo account explains why a file is not uploaded

- **Requirement:** AUTH-15
- **Priority:** Medium
- **Automated:** Yes (with a pretended list of 10 files)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | In the demo, upload files until there are 10 | All are uploaded |
| 2 | Upload one more | "The demo account is full…" is shown |
| 3 | Delete a file, click "Try again" | The file is uploaded |

## TC-AUTH-028: Demo visitors cannot change the password

- **Requirement:** AUTH-14
- **Priority:** High
- **Automated:** No (needs the real Supabase)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | In Supabase, SQL Editor, run `update auth.users set encrypted_password = 'x' where email = 'demo@example.com';` | Error "The demo account cannot be changed" |
| 2 | Click "Try demo" on the site | The demo opens |

## TC-AUTH-029: The next user in the same tab does not see the lists of the previous one

- **Requirement:** AUTH-16
- **Priority:** High
- **Automated:** Yes
- **Found as a bug:** the files of the previous user stayed on Create and Upload after Log out.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, upload a file, create a file, type something in Search | The files are in the lists on Upload and Create |
| 2 | Log out, do not refresh the page, log in as another user | The search field is empty |
| 3 | Open Upload, then Create | There are no files in the lists |

## TC-AUTH-030: Log out without internet says that it did not work

- **Requirement:** AUTH-8, AUTH-16
- **Priority:** Medium
- **Automated:** Yes
- **Found as a bug:** nothing happened and there was no message.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, open the account panel, turn the internet off, click Log out | "You are still logged in. Check your connection and try again." is shown |
| 2 | Turn the internet on, click Log out | Login screen opens |

## TC-AUTH-031: Log in and Sign up without internet show a clear error

- **Requirement:** AUTH-3
- **Priority:** Low
- **Automated:** Yes
- **Found as a bug:** the technical text "Failed to fetch" was shown.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login`, enter an email and a password, turn the internet off, click "Log in" | "Could not connect. Check your connection and try again." is shown |
| 2 | Repeat with "Sign up" | The same error |

## TC-AUTH-034: A lost confirmation letter can be sent again from Log in

- **Requirement:** AUTH-18
- **Priority:** High
- **Automated:** Yes (with pretended answers of Supabase; the real letter is manual)
- **Found as a bug:** only "Email not confirmed" was shown, with no way to get a new letter.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Sign up with a new email and delete the letter | "Almost done!…" is shown on the site |
| 2 | Wait a minute, open Log in, enter the same email and password | "Your email is not confirmed yet…" with the button "Send it again" |
| 3 | Click "Send it again" | "A new letter is on its way to…" with the right email; the letter arrives |
| 4 | Click the link in the new letter | The site opens, the user is logged in |

## TC-AUTH-035: The confirmation letter can be sent again right after Sign up

- **Requirement:** AUTH-18
- **Priority:** Medium
- **Automated:** Yes (with pretended answers of Supabase)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Sign up with a new email | "Almost done!…" with the button "Send it again" |
| 2 | Wait a minute, click "Send it again" | "A new letter is on its way to…"; the letter arrives |

## TC-AUTH-036: If the letter was not sent again, the error says so

- **Requirement:** AUTH-18
- **Priority:** High
- **Automated:** Yes (with pretended answers of Supabase)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Sign up with a new email and click "Send it again" at once | "The letter was not sent: it is too soon…" with the number of seconds. "A new letter is on its way" is not shown |
| 2 | Ask for letters until the limit of the whole site is reached (a few an hour) | "The letter was not sent: the site has reached its limit of letters for now. Try again in an hour." |
| 3 | Turn the internet off, click "Send it again" | "Could not connect. Check your connection and try again." |
| 4 | Turn the internet on, wait, click "Send it again" | "A new letter is on its way to…" |

## TC-AUTH-037: The confirmation link opened where another account is logged in explains it

- **Requirement:** AUTH-19
- **Priority:** High
- **Automated:** Yes (with a pretended link; the real letter is manual)
- **Found as a bug:** the other account opened without any message.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Sign up with a new email in a private window. In a normal window log in with another account | Both windows work |
| 2 | Open the link from the letter in the normal window | Popup "Your email is confirmed" with the email of the account that is logged in |
| 3 | Click "OK", then reload the page | The popup closes and does not come back |
| 4 | Open the same link once more | Popup "The confirmation link did not work" |

## TC-AUTH-038: The confirmation link opened in another browser asks to log in

- **Requirement:** AUTH-19
- **Priority:** Medium
- **Automated:** Yes (with a pretended link; the real letter is manual)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Sign up with a new email, open the link from the letter in another browser where nobody is logged in | Login screen with "Your email is confirmed. Log in with your email and password." |
| 2 | Open the same link once more | "The confirmation link is invalid or expired…" |

## TC-AUTH-032: Continue as guest cannot be clicked while the login is in progress

- **Requirement:** AUTH-11
- **Priority:** Low
- **Automated:** Yes
- **Found as a bug:** a logged-in user saw the popup for guests.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On a slow connection enter a correct email and password, click "Log in" | "Try demo" and "Continue as guest" are switched off |
| 2 | Wait | Search page opens without the popup |

## TC-AUTH-033: Log in form is seen on a phone without scrolling

- **Requirement:** AUTH-17
- **Priority:** Medium
- **Automated:** Yes (screens 390 x 650 and 375 x 550; the zoom only by the text size of the fields)
- **Found by:** manual check on an iPhone

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` on a phone (or make the window 390 x 650 px) | Everything from the logo to the text under "Continue as guest" is seen without scrolling |
| 2 | Repeat on a small phone (375 x 550 px) | The logo, both fields and the "Log in" button are seen without scrolling |
| 3 | On an iPhone tap the **Email** field | The page does not zoom in |
| 4 | Open `/login` on a computer | The logo is bigger than on the phone; for low windows see TC-AUTH-039 |

## TC-AUTH-039: Log in and Sign up forms are seen on a laptop without scrolling

- **Requirement:** AUTH-20
- **Priority:** Medium
- **Automated:** Yes (visible part of the page 1536 x 730, 1366 x 625 and 1920 x 950)
- **Found by:** manual check on a laptop

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` on a laptop, browser window at full size, zoom 100% | Everything from the logo to the text under "Continue as guest" is seen; the page has no scroll bar |
| 2 | Click "Sign up" | The whole Sign up form with the password rules is seen; the page has no scroll bar |
| 3 | Open `/login` on a big monitor (more than 900 px of visible height) | The logo is large, the form is fully seen |
