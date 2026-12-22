# Account: Your files and History

Requirements: ACC-1..ACC-3, ACC-5 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/upload.spec.ts](../tests/e2e/upload.spec.ts).
Opening and closing the panel is in [navigation.md](navigation.md), TC-NAV-004.

## TC-ACC-001: Your files lists only own files, and they can be deleted

- **Requirement:** ACC-1, ACC-2
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, upload a file, open the account panel | The file is under "Your files" |
| 2 | Log in as another user in another browser, open the panel | The file is not there |
| 3 | As the first user click Delete, then Cancel | The file stays |
| 4 | Click Delete, then Yes, delete | The file disappears from "Your files" and from Search; it stays in History |

## TC-ACC-002: History shows uploads and downloads, newest first

- **Requirement:** ACC-3
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, upload a file, then download any file in Search | Both files are saved |
| 2 | Open the account panel | History shows the download first, then the upload, with type, date and time |
| 3 | Log in on another device | The same History is shown |

## TC-ACC-003: Clear history deletes all own history, and the files stay

- **Requirement:** ACC-5
- **Priority:** High
- **Automated:** Yes (step 5 is manual)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in with a new account, open the account panel | History is empty, there is no Clear history button |
| 2 | Upload a file, open the panel, click Clear history, then Cancel | The history stays |
| 3 | Click Clear history, then Yes, clear | "Files you upload, download or create will appear here." is shown; the file stays in "Your files" |
| 4 | Reload the page and open the panel | History is still empty |
| 5 | Log in as another user who has history | Their history is not changed |

## TC-ACC-004: A failed Clear history shows an error and keeps the list

- **Requirement:** ACC-5
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, upload a file, open the panel | The file is in History |
| 2 | Turn the internet off, click Clear history, then Yes, clear | An error is shown, the list stays |
| 3 | Turn the internet on and clear again | History is empty |
