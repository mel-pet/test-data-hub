# Account: Your files and History

Requirements: ACC-1..ACC-3 in [docs/requirements.md](../docs/requirements.md).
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
