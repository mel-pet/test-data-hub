# Test cases: security

Basic security checks: can someone see, change or break what they should not?

Not automated separately; "Automated" names the automated case that covers a part. The steps "on the local copy" send
requests straight to a test database made with the scripts from [supabase/migrations](../supabase/migrations), because
a page can hide a button, but only the database can really refuse. Do not do them on the live site.

Check only a site that is your own, or whose owner has agreed to it.

Security cases in other files: [TC-GEN-004](general.md) (other sites cannot show this one inside their pages; found as
a weak place and fixed in PR 47) and [TC-AUTH-028](auth.md) (the password of the demo account).

Not covered here: load testing.

## TC-SEC-001: A user does not see private data of another user

- **Requirement:** ACC-3, CRT-10
- **Priority:** High
- **Automated:** Partly (Your files: TC-ACC-001)
- **Result on 2026-12-23:** Passed, on a local copy of the database

| # | Step | Expected result |
|---|------|-----------------|
| 1 | As user A, create a file on the Create page and upload one | Both are in user A's Your files and History |
| 2 | Log in as user B in another browser and open the account | Nothing of user A is in Your files or History |
| 3 | On the local copy, ask the database as user B for all created files and all History | The answer has no rows of user A |

## TC-SEC-002: A user cannot change or delete data of another user

- **Requirement:** ACC-2, ACC-3, CRT-10
- **Priority:** High
- **Automated:** No (needs a real database)
- **Result on 2026-12-23:** Passed, on a local copy of the database

| # | Step | Expected result |
|---|------|-----------------|
| 1 | As user B, find a file of user A in Search | There is no Delete button |
| 2 | On the local copy, ask the database as user B to delete the files, created files and History of user A | 0 rows are deleted |
| 3 | Ask it to rename a file of user A | The database refuses |
| 4 | Ask it to add a file, a created file or a History entry in the name of user A | The database refuses each one |

## TC-SEC-003: A guest can only search and download

- **Requirement:** AUTH-5, AUTH-7, GEN-2
- **Priority:** High
- **Automated:** Partly (step 1: TC-AUTH-005)
- **Result on 2026-12-23:** Passed: steps 1 and 2 on the live site, step 3 on a local copy of the database

| # | Step | Expected result |
|---|------|-----------------|
| 1 | As a guest, open `/upload`, `/create` and `/account` by their addresses | The login screen opens each time |
| 2 | Ask the database for History and created files without logging in | The database refuses |
| 3 | On the local copy, ask it to add or delete a file without logging in | The database refuses |

## TC-SEC-004: Pages are closed after Log out

- **Requirement:** AUTH-1, AUTH-8, AUTH-16
- **Priority:** High
- **Automated:** Partly (the lists of the previous user: TC-AUTH-029)
- **Result on 2026-12-23:** Passed, on a local copy of the site

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, open Upload, then click **Log out** | The login screen opens |
| 2 | Open `/`, `/upload` and `/create` by their addresses | The login screen opens each time |
| 3 | Click the browser's Back button | The login screen stays |
| 4 | Look at the cookies of the site in the browser's developer tools | No login cookie is left |

## TC-SEC-005: Code typed in Search or put in the address is shown as text

- **Requirement:** SRCH-1
- **Priority:** High
- **Automated:** No
- **Result on 2026-12-23:** Passed, on a local copy of the site

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Type `<b>test</b>` or a small script in the Search field | It stays plain text in the field, and nothing runs |
| 2 | Open `/login?error=<b>test</b>` | The usual login screen opens, and the text from the address is not on the page |

## TC-SEC-006: Code in a file name is shown as text

- **Requirement:** UPL-1, SRCH-1
- **Priority:** High
- **Automated:** No
- **Result on 2026-12-23:** Passed, on a local copy of the site

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Upload a picture named `<b>test</b>.png` (Windows does not allow such a name; use a Mac or Linux) | The name is shown exactly as it is, not in bold |
| 2 | Find it in Search, then open the account | The same in Search, Your files and History, and nothing runs |

## TC-SEC-007: A file that pretends to be a picture is not accepted

- **Requirement:** UPL-3, UPL-4
- **Priority:** High
- **Automated:** Partly (a PDF: TC-UPL-003, a wrong ending: TC-UPL-005)
- **Result on 2026-12-23:** Passed, on a local copy of the site

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Rename a program to `program.jpg`, a PDF to `doc.mp4` and a web page to `page.png`, and choose them on Upload | Each shows "Not uploaded" and "This type is not supported" |
| 2 | Choose an SVG picture (it can hold code) | The same message |
| 3 | Rename a real PNG to `photo.exe` and choose it | It is saved as `photo.exe.png`, and the page says so |

## TC-SEC-008: The database checks new files itself

- **Requirement:** UPL-11
- **Priority:** High
- **Automated:** No (needs a real database)
- **Result on 2026-12-23:** Found as a weak place, then fixed in PR 47. Passed after the fix, on a local copy of the database

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On the local copy, add a file to the list with a name ending that does not fit its type | The database refuses |
| 2 | Add a file whose content is not stored | The database refuses |
| 3 | Upload a normal picture on the site | It is uploaded and is in Search (also checked on the live site) |

## TC-SEC-009: The storage limit of the demo account is kept by the database

- **Requirement:** AUTH-15
- **Priority:** High
- **Automated:** No (needs a real database; the message on the page: TC-AUTH-027)
- **Result on 2026-12-23:** Found as a weak place, then fixed in PR 47. Passed after the fix, on a local copy of the database

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On the local copy, store 10 files with their small pictures in the demo account | All are stored |
| 2 | Store one more | The database refuses |
| 3 | Delete one and store another | It is stored |
| 4 | Store big files until about 520 MB is used, then one more | The database refuses the last one |
| 5 | Store more than 10 files as a normal user | They are stored: the limit is only for the demo |

## TC-SEC-010: A name in History has a maximum length

- **Requirement:** ACC-3
- **Priority:** Medium
- **Automated:** No (needs a real database)
- **Result on 2026-12-23:** Found as a weak place, then fixed in PR 47. Passed after the fix, on a local copy of the database

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On the local copy, add a History entry with a name of 255 characters | It is saved |
| 2 | Add one with 256 characters | The database refuses |

## TC-SEC-011: Demo visitors cannot take over the demo account

- **Requirement:** AUTH-14
- **Priority:** High
- **Automated:** No (needs a real database)
- **Result on 2026-12-23:** Passed, on a local copy of the database. On the live site it is still to be checked that script 006 was run

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On the local copy, change the password of the demo account | The database refuses: "The demo account cannot be changed" |
| 2 | Change its email | The same |
| 3 | Click **Try demo** | The login still works |

## TC-SEC-012: No passwords or secret keys are in the repository or on the site

- **Requirement:** AUTH-12
- **Priority:** High
- **Automated:** Partly (GitHub looks for known kinds of keys on every push)
- **Result on 2026-12-23:** Passed

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Search all files and the whole git history for passwords and secret keys | Only the public address and the publishable key of Supabase are found; they are meant to be public |
| 2 | Open `/.env` and `/.git/config` on the live site | No file is shown: the login screen opens |

## TC-SEC-013: The libraries have no known vulnerabilities

- **Requirement:** —
- **Priority:** Medium
- **Automated:** No
- **Result on 2026-12-23:** Passed: 0 found

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Run `npm audit` in the project folder | "found 0 vulnerabilities" |
