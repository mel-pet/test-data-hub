# Upload

Requirements: UPL-1..UPL-10, SRCH-11 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/upload.spec.ts](../tests/e2e/upload.spec.ts), with a
[stand-in for Supabase](../tests/mock-supabase.mjs). So also check TC-UPL-001 and TC-UPL-007 by hand on the live site.

Precondition for every case: you are logged in and the Upload page is open.

## TC-UPL-001: All 9 types are accepted and recognised

- **Requirement:** UPL-3, UPL-4
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Click the zone and choose a JPG, PNG, GIF, MP4, WebM, MOV, MP3, WAV and OGG file | Each file shows its name, kind and type (e.g. "Image · PNG"), size, then "✓ Uploaded" |

## TC-UPL-002: Files dropped on the zone are uploaded

- **Requirement:** UPL-1
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Drag two files over the zone | The zone gets darker |
| 2 | Drop them | Both are uploaded |

## TC-UPL-003: Other types are rejected, even with a changed name

- **Requirement:** UPL-4, UPL-5
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Rename a PDF to `document.jpg` and choose it | "Not uploaded" and "This type is not supported" are shown |
| 2 | Choose an empty file `empty.png` | "This file is empty" is shown |

## TC-UPL-004: Size limit is 50 MB

- **Requirement:** UPL-5
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Choose a file 1 byte bigger than 50 MB | "This file is too big. The limit is 50 MB." is shown |
| 2 | Download `test-pattern-50mb.mp4` from Search and choose it (exactly 50 MB) | It is uploaded |

## TC-UPL-005: A wrong ending in the name is corrected

- **Requirement:** UPL-3
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Rename `photo.jpg` to `photo.png` and choose it | The name becomes `photo.jpg`; "Renamed from photo.png" is shown |

## TC-UPL-006: Upload after a broken connection

- **Requirement:** UPL-6
- **Priority:** High
- **Automated:** Partly (steps 3 and 4)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Start uploading a big file | The percent grows |
| 2 | Turn the internet off for a few seconds and on again | The upload continues, not from 0% |
| 3 | Turn the internet off for a minute | "The file was not uploaded" and Try again are shown |
| 4 | Turn the internet on, click Try again | The file is uploaded |

## TC-UPL-007: A guest finds, sees and downloads an uploaded file

- **Requirement:** SRCH-11, UPL-7, GEN-2
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Upload a picture, log out, click Continue as guest | Search is open |
| 2 | Type the name of the file | The file is shown with its picture, type and size |
| 3 | Click Download and open the file | It is the same picture |

## TC-UPL-008: Upload page and account panel fit on a phone screen

- **Requirement:** UPL-1, ACC-4
- **Priority:** Medium
- **Automated:** Yes (320 and 375 px wide)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the page on a phone and upload a file | Everything is visible; the page does not scroll sideways |
| 2 | Open the account panel | The Delete button is fully visible |

## TC-UPL-009: An uploaded file can be viewed on the Upload page

- **Requirement:** UPL-9
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Choose an image, a video and an audio file | The image row shows the picture, the video row a frame, the audio row a music note |
| 2 | Click the picture | The image opens bigger over the page |
| 3 | Close it, click the video | The video plays |
| 4 | Close it, click the audio file | The sound plays |
| 5 | Close it, choose an animated GIF | It moves in its row; after a click it moves in the big view |
| 6 | Find the GIF in Search (up to 1 MB) | It moves in the list too |

## TC-UPL-010: An uploaded file can be deleted on the Upload page

- **Requirement:** UPL-10
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Upload two files, click Delete next to one of them | "Delete this file for everyone?" is shown |
| 2 | Click Cancel | The file stays |
| 3 | Turn the internet off, click Delete, then Yes, delete | "The file could not be deleted" is shown; the file stays |
| 4 | Turn the internet on, click Delete, then Yes, delete | The file disappears from the list; the other one stays |
| 5 | Open Search and the account panel | The deleted file is not in Search or in "Your files"; it stays in History |
| 6 | Open Upload again, open the account panel and delete the other file there | It disappears from the Upload list as well |

## TC-UPL-011: Uploaded files are visible under the zone on a laptop

- **Requirement:** UPL-1
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the page on a laptop, browser window at full size | "Up to 50 MB each" is on its own line, in the middle under the file types |
| 2 | Upload two files, do not scroll | Both files are fully visible under the zone |
