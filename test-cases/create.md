# Create your file

Requirements: CRT-1..CRT-10 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/create.spec.ts](../tests/e2e/create.spec.ts), with a
[stand-in for Supabase](../tests/mock-supabase.mjs). So also check TC-CRT-007 and TC-CRT-012 by hand on the live site.

Precondition for every case, except TC-CRT-008: you are logged in and the Create page is open.

## TC-CRT-001: A file of each of the 9 types has the exact size and opens

- **Requirement:** CRT-1, CRT-4, CRT-6
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Choose Image, JPG, size 2 MB, click Create file | The file is in the list with a preview, "Image · JPG" and "2 MB" |
| 2 | Click Download | The file is saved; its size is exactly 2,097,152 bytes |
| 3 | Open the file on the computer | It opens normally |
| 4 | Repeat for the other 8 types | The same result |

## TC-CRT-002: An image has the chosen width and height

- **Requirement:** CRT-1, CRT-5
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Create a PNG with width 300 and height 700 | The picture is 300 × 700 pixels; "300 × 700" is written on it |
| 2 | Create a GIF | The ball on the picture moves |

## TC-CRT-003: Limits of size

- **Requirement:** CRT-2, CRT-3
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Enter 50 MB, click Create file | The file is created, exactly 52,428,800 bytes |
| 2 | Enter 50.1, 0, -1, "abc" or nothing | "Enter a size up to 50 MB." is shown; no file is created |
| 3 | Choose Video, MP4, enter 100 KB | "Enter a size from 927 KB to 50 MB." is shown |

## TC-CRT-004: Limits of width and height

- **Requirement:** CRT-2
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Enter width 4096 and height 1 | The file is created |
| 2 | Enter width 4097, 0 or 10.5 | "Enter a width from 1 to 4096 pixels" is shown; no file is created |

## TC-CRT-005: A size that is too small for the picture

- **Requirement:** CRT-3
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Create a PNG of 4096 × 4096 with size 1 KB | The page says how much such a PNG weighs at least; no file is created |

## TC-CRT-006: A fraction with a dot or a comma

- **Requirement:** CRT-2
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Enter 1,5 MB, create a file | The file is 1.5 MB (1,572,864 bytes) |
| 2 | Enter 1.5 MB, create a file | The same |

## TC-CRT-007: A created file is in History, but not in Search

- **Requirement:** CRT-7, ACC-3
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Create a file, download it, open the account panel | History shows it once, as "Created" |
| 2 | Open Search | The file is not there |
| 3 | Open Create again | The file is still in the list and can be downloaded |

## TC-CRT-008: A guest cannot create files

- **Requirement:** CRT-1, AUTH-6, AUTH-7
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Continue as guest | There is no Create tab |
| 2 | Type `/create` in the address bar | The login screen opens |

## TC-CRT-009: Create page fits on a phone screen

- **Requirement:** CRT-1, NAV-4
- **Priority:** Medium
- **Automated:** Yes (320 and 375 px wide)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open the page on a phone and create a file | Everything is visible, the top bar is on one line, the page does not scroll sideways |

## TC-CRT-010: A created file can be deleted

- **Requirement:** CRT-8
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Create two files, click Delete next to one of them | "Delete this file?" is shown |
| 2 | Click Cancel | The file stays |
| 3 | Click Delete, then Yes, delete | The file disappears; "... is deleted." is shown; the other file stays and can be downloaded |
| 4 | Delete the other one | The list is gone |
| 5 | Open the account panel | Both files are still in History, but not in "Your files" |

## TC-CRT-011: Arrows make a number bigger or smaller

- **Requirement:** CRT-9
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Click the up arrow in Size, then the down arrow twice | 5 becomes 6, then 5 and 4 |
| 2 | Do the same in Width and Height | They change by 1 |
| 3 | Hold the up arrow in Width for two seconds, let go | The number keeps growing, then faster; it stops when you let go |
| 4 | Click into Height, press the up and down keys | The number changes by 1 |
| 5 | Enter size 50 and press up; enter 1 and press down | The number stays |
| 6 | Enter width 4096 and press up; enter 1 and press down | The number stays |

## TC-CRT-012: Created files are in Your files

- **Requirement:** CRT-10, ACC-1
- **Priority:** High
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Create a PNG of 300 × 700 and an MP3, refresh the page, open the account panel | "Your files" shows both, newest first, as "Created", with type and size |
| 2 | Click Download next to the PNG | The file has the same name, size and picture as the one made on the Create page |
| 3 | Log in as another user | The files are not there |

## TC-CRT-013: A created file is deleted in Your files

- **Requirement:** CRT-10, ACC-1
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Create a file, open Search, open the account panel, click Delete, then Yes, delete | The file disappears from "Your files" |
| 2 | Open Create | The file is not in the list there either |

## TC-CRT-014: A created file that could not be added to Your files

- **Requirement:** CRT-10
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Create, turn the internet off, create an image | The file is ready, and the page says it could not be added to Your files |
| 2 | Click Download | The file is saved |
| 3 | Click Delete, then Yes, delete | "could not be deleted" is shown; the file stays |
| 4 | Turn the internet on, click Delete, then Yes, delete | The file disappears |

## TC-CRT-015: Buttons in Your files stand in one column on the right

- **Requirement:** CRT-10, ACC-1
- **Priority:** Low
- **Automated:** Yes (320, 375 and 1280 px wide)
- **Found as a bug:** the buttons of created files were on the left, and of uploaded files on the right.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Upload a file, create a file, open the account panel | All Download and Delete buttons are at the right edge and equally wide |
