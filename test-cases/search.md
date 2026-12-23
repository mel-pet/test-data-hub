# Search

Requirements: SRCH-1..SRCH-15 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/search.spec.ts](../tests/e2e/search.spec.ts) (as a guest).

Precondition for every case: the Search page `/` is open as a guest, the popup is closed.

## TC-SRCH-001: All files are listed at first

- **Requirement:** SRCH-5, SRCH-7
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Look at the list | 15 files; every row has a name, a label with the kind and type (e.g. "Image · PNG"), size and Download button; all 9 types are present |

## TC-SRCH-002: Search by name

- **Requirement:** SRCH-1
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Type `MELODY` | Only the 3 "melody" files are shown |
| 2 | Type `landscape 5mb` | Only `landscape-5mb.jpg` is shown |
| 3 | Upload a file named `їжак.png` with "ї" stored as two characters (names from a Mac), type `їжак` | The file is shown |

## TC-SRCH-003: Format filter limits the Type list

- **Requirement:** SRCH-2, SRCH-3
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Type | All 9 types are listed under the headings Image (JPG, PNG, GIF), Video (MP4, WEBM, MOV) and Audio (MP3, WAV, OGG) |
| 2 | Tick PNG and MP4 | Only PNG and MP4 files are shown |
| 3 | Untick both, tick Format: Image | Only image files are shown |
| 4 | Open Type | Only the Image heading with JPG, PNG and GIF is listed |
| 5 | Tick Format: Audio as well | Image and audio files are shown, no videos |
| 6 | Open Type | The Image and Audio headings are listed |

## TC-SRCH-004: Size filter and its limits

- **Requirement:** SRCH-4
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Tick Up to 1 MB | `landscape-1mb.jpg` (exactly 1 MB) is shown |
| 2 | Tick only 1–5 MB | Only `landscape-5mb.jpg` is shown; the 1 MB file is not |
| 3 | Tick only 5–10 MB | The two 10 MB files are shown |
| 4 | Tick only 10–25 MB | Only the 25 MB file is shown |
| 5 | Tick only 25–50 MB | Only the 50 MB file is shown |
| 6 | Tick 1–5 MB as well | The 5 MB and 50 MB files are shown; the list stays open while you tick |

## TC-SRCH-005: Nothing found, Clear all

- **Requirement:** SRCH-8
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Look at the filters | There is no Clear all button |
| 2 | Tick Format: Audio and type `landscape` | "No files found" is shown |
| 3 | Click Clear all | The field is empty, Format is Any, all 15 files are shown |

## TC-SRCH-006: Downloaded files have the right name, size and content

- **Requirement:** SRCH-5, SRCH-6
- **Priority:** High
- **Automated:** Yes (every file: name, exact size, opens in the browser)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Click Download on each file | The file is saved under the name shown in the row |
| 2 | Check the file size | It is the size shown in the row |
| 3 | Open the file | The picture is shown, or the video or audio plays |

## TC-SRCH-007: Failed download shows an error

- **Requirement:** SRCH-5
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Turn the internet off and click Download | "The file could not be downloaded" is shown under the row |
| 2 | Turn the internet on and click Download again | The error disappears, the file is saved |

## TC-SRCH-008: Dropdowns work with the keyboard

- **Requirement:** SRCH-2
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Move to Format with Tab, press Enter | The list opens |
| 2 | Press Tab, then Space | Image is ticked; the list stays open |
| 3 | Press Esc | The list closes, the choice stays |

## TC-SRCH-009: Search page fits on a phone screen

- **Requirement:** SRCH-5
- **Priority:** Medium
- **Automated:** Yes (320 and 375 px wide)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the page on a phone and open each dropdown | Everything is fully visible; the page does not scroll sideways |

## TC-SRCH-010: Each file has a preview

- **Requirement:** SRCH-9
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Look at the image files | Each row shows the picture itself |
| 2 | Look at the video files | Each row shows a frame of the video |
| 3 | Look at the audio files | Each row shows a music note |

## TC-SRCH-011: Files play and open on the site

- **Requirement:** SRCH-10
- **Priority:** High
- **Automated:** Yes (step 4: Esc and X only)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Click the preview of a video | A window opens with the file name; the video plays |
| 2 | Click the preview of an audio file | A window opens with a player; the sound plays |
| 3 | Click the preview of an image | The image is shown bigger |
| 4 | Close with X, Esc, or a click outside | The window closes, the sound stops |

## TC-SRCH-012: Each list is as wide as its button

- **Requirement:** SRCH-2, SRCH-3, SRCH-4
- **Priority:** Low
- **Automated:** Yes (320, 390 and 1280 px wide)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Format, Type and Size one by one | Each list starts and ends exactly under its button |
| 2 | Tick an option in each list and look again | The list and the button still have the same width |

## TC-SRCH-013: Type does not fit the Format

- **Requirement:** SRCH-3, SRCH-12
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Tick Type: PNG, then Format: Video | Type still says PNG and is highlighted; instead of a list there is "PNG is not a video type." and a Reset Type button |
| 2 | Open Type | PNG is ticked, under the Image heading; the video types are listed too |
| 3 | Click Reset Type | Type is Any and not highlighted; the message is gone; all video files are shown |
| 4 | Click Clear all, tick Type: PNG and MP4, then Format: Video | Only MP4 files are shown; Type is highlighted; "PNG is not a video type." with a Remove PNG button |
| 5 | Click Remove PNG | Type is MP4 and not highlighted; the same MP4 files are shown |
| 6 | Tick Format: Image as well, then untick Format: Video | "MP4 is not an image type."; no files are shown |
| 7 | Tick Format: Video again | The message is gone; Type is still MP4; the MP4 files are shown |

## TC-SRCH-014: Every Type and Format mismatch is explained

- **Requirement:** SRCH-12
- **Priority:** Medium
- **Automated:** Yes (all 18 combinations)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Tick one Type, then a Format it does not belong to | The Type stays ticked; the message names that Type and Format |
| 2 | Repeat for every Type with both other Formats | The same each time |

## TC-SRCH-015: Download on an iPhone opens the system menu

- **Requirement:** SRCH-13
- **Priority:** High
- **Automated:** Partly (the site's side, with a stand-in for the system menu; the menu itself needs a real iPhone)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On an iPhone open the site in Safari and tap Download on a picture | The system menu opens; the file has the name from the row |
| 2 | Choose Save Image | The picture is in Photos |
| 3 | Tap Download on a video and an audio file, choose Save to Files | The files are in Files and open |
| 4 | Tap Download and close the menu without saving | The button says Download again; there is no error; History has no new entry |
| 5 | Open the site from a link in another app (e.g. a messenger) and repeat steps 1–2 | The same; the picture does not open on the whole screen instead of being saved |
| 6 | Tap Download on `test-pattern-50mb.mp4` | The menu opens, or the button changes to Save and the menu opens after tapping it |
| 7 | On a computer click Download | The file is saved right away, without the menu |

## TC-SRCH-016: Download button does not change its size

- **Requirement:** SRCH-14
- **Priority:** Medium
- **Automated:** Yes (Search, phone and computer width); Create and My files by hand

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On a phone tap Download on a large file, e.g. `landscape-5mb.jpg`, and watch the button | It says Preparing… and then Download again; its size and place stay the same |
| 2 | Repeat on the Create page and in My files | The same |
| 3 | Repeat on a computer | The same |

## TC-SRCH-017: Filters are as wide as the search field on a phone

- **Requirement:** SRCH-15
- **Priority:** Low
- **Automated:** Yes (320, 375, 390 and 402 px wide)
- **Found by:** manual check on an iPhone

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the page on a phone and look at the edges of the search field, the filters and the list of files | They start and end at the same place on the left and on the right |
| 2 | Tick an option in each filter and look again | The same, also when the filters take several lines |
