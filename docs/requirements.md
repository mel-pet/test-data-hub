# Test Data Hub — Site Requirements

**Status:** Draft v0.1 (agreed 2026-12-21). It will be adjusted once the first version of the site can be seen.

## 1. Purpose

Test Data Hub is a website where anyone who needs test files (QA engineers, developers, designers and others) can find, download and upload them: images, videos and audio of different formats and sizes.

## 2. General

| ID | Requirement |
|----|-------------|
| GEN-1 | The whole site interface is in English. |
| GEN-2 | Searching, downloading and uploading are available only to logged-in users. |
| GEN-3 | Supported file formats (9 in total): **Image** — JPG, PNG, GIF; **Video** — MP4, WebM, MOV; **Audio** — MP3, WAV, OGG. |
| GEN-4 | Only free tools and services are used (GitHub, Supabase free tier, Vercel free tier). |

## 3. Visual style

| ID | Requirement |
|----|-------------|
| STY-1 | Main colors: soft lavender details with restrained deep purple accents. |
| STY-2 | The look is gentle and calm, but not "girly" (no glitter, no hearts, no excessive pink). |

### Logo

| ID | Requirement |
|----|-------------|
| LOGO-1 | A lavender folder (no wings) with an up arrow and a down arrow inside it (upload / download). |
| LOGO-2 | The folder sits on light-blue clouds of the classic cloud shape. |
| LOGO-3 | Two small clouds float around the folder. |
| LOGO-4 | One more cloud is in front, at the bottom right, partly covering the folder. |

## 4. Top bar (on every page)

| ID | Requirement |
|----|-------------|
| NAV-1 | Logo on the left; clicking it opens the Search page. |
| NAV-2 | Two tabs: **Search** and **Upload**. The active tab is highlighted. |
| NAV-3 | Account icon on the right; it opens the Account page (or Log in, if the user is not logged in). |

## 5. Search page

| ID | Requirement |
|----|-------------|
| SRCH-1 | Search field: search by file name. |
| SRCH-2 | **Format** dropdown, single choice: Image, Video, Audio. |
| SRCH-3 | **Type** dropdown, multiple choice. It lists only the types of the selected Format (e.g. Image → JPG, PNG, GIF). |
| SRCH-4 | **Size** filter: 1 MB, 5 MB, 10 MB, 25 MB, 50 MB. |
| SRCH-5 | Results appear as rows right under the search field. Each row shows: file name, format, size and a **Download** button. |
| SRCH-6 | Large files should ideally be generated in the browser instead of being stored, to stay within the free storage limit. |

## 6. Upload page

| ID | Requirement |
|----|-------------|
| UPL-1 | A large lavender drag-and-drop zone; clicking it also opens the file picker. |
| UPL-2 | Only logged-in users can upload. |
| UPL-3 | The site detects the file's format and size automatically. |
| UPL-4 | The site accepts only the 9 supported formats and shows a clear error for any other file. |
| UPL-5 | The site rejects files over the size limit and shows a clear error. |

## 7. Account page

| ID | Requirement |
|----|-------------|
| ACC-1 | **My files**: a list of the files the user has uploaded. |
| ACC-2 | Only the user who uploaded a file can delete it. Other users never see a Delete button for it. |
| ACC-3 | **History**: what the user has uploaded and downloaded, with dates. |

## 8. Open questions

- Exact upload size limit (Supabase free tier allows up to 50 MB per file).
- Which large sizes are generated in the browser and which are stored.
- How users log in (email + password, or a magic link by email).
