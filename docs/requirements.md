# MediaNeed — Site Requirements

**Status:** Draft v0.1 (agreed 2026-12-21). It will be adjusted once the first version of the site can be seen.

## 1. Purpose

MediaNeed is a website with test data for testing. Anyone can find, download and upload test files: images, videos and audio of different formats and sizes.

## 2. General

| ID | Requirement |
|----|-------------|
| GEN-1 | The whole site interface is in English. |
| GEN-2 | Logged-in users can search, download, upload and create files. Guests can search and download, but not upload or create (see AUTH-5..AUTH-7). |
| GEN-3 | Supported file formats (9 in total): **Image** — JPG, PNG, GIF; **Video** — MP4, WebM, MOV; **Audio** — MP3, WAV, OGG. |
| GEN-4 | Only free tools and services are used (GitHub, Supabase free tier, Vercel free tier). |
| GEN-5 | Search engines may find and show the site (robots.txt allows it, no page has a "noindex" tag). Without logging in they see only the login screen, and its main address is `https://medianeed.vercel.app/login`. |
| GEN-6 | Other sites cannot show this site inside their own pages. |
| GEN-7 | Each page has its own title in the browser tab: the name of the page, then "MediaNeed", e.g. "Upload · MediaNeed". |
| GEN-8 | The site can be used with the keyboard only. When a pressed button disappears or waits (Log in, Clear all, Download, Delete, Cancel, Clear history), the focus is not lost: it stays on the button, returns to it or moves to a place that makes sense. After Delete and Clear history a short message says what was done. |

## 3. Visual style

| ID | Requirement |
|----|-------------|
| STY-1 | Main colors: soft lavender details with restrained deep purple accents. |
| STY-2 | The look is gentle and calm, but not "girly" (no glitter, no hearts, no excessive pink). |
| STY-3 | Every page has pale clouds in the background, small and large, spread evenly like in the sky, in the same shape as in the logo. They stay behind the content, do not make text harder to read and do not block clicks. On the Search page there are also some around the heading, the search field and the filters, above the list. On tablets and phones there are fewer of them, away from the text. |
| STY-4 | On a phone (up to 600 px wide) the content of the Search, Upload and Create pages is a little smaller than on a computer, so that more fits on the screen. The tabs in the top bar are not made smaller: their text is as big as on a computer (a little smaller only on the narrowest phones, under 375 px). Create and Search are the most compact, for example all three filters of Search are on one line on a common phone (from 390 px wide). The text stays readable, buttons and fields stay easy to tap, and tapping a field does not zoom the page in. |
| STY-5 | Contrast follows WCAG 2.2 AA: at least 4.5:1 for text, on lavender backgrounds too, and at least 3:1 for the borders of text fields. The active field has a dark purple border or outline. |

### Logo

| ID | Requirement |
|----|-------------|
| LOGO-1 | A lavender folder (no wings) with an up arrow and a down arrow inside it (upload / download). |
| LOGO-2 | The folder sits on light-blue clouds of the classic cloud shape. |
| LOGO-3 | Two small clouds float around the folder. |
| LOGO-4 | One more cloud is in front, at the bottom right, partly covering the folder. |
| LOGO-5 | The browser tab icon is a simplified logo: the lavender folder with a light-blue cloud in front and the two arrows on the cloud. It stays readable at 16 px. |

## 4. Login screen

| ID | Requirement |
|----|-------------|
| AUTH-1 | Opening the site without being logged in shows only the login screen: a large logo (smaller on a phone, AUTH-17, and in a low window on a computer, AUTH-20) with the form under it. No top bar, nothing else. |
| AUTH-2 | The screen background is very pale and softly mixed lavender and light blue (not one flat color). |
| AUTH-3 | **Log in** with email and password. A wrong email or password, or no connection, shows a clear error. |
| AUTH-4 | **Sign up** link switches the same form to creating an account. The password must have at least 6 characters, one uppercase letter, one digit and one symbol (a letter of any alphabet is not a symbol); the rules are shown under the field and tick green as they are met (screen readers get "met" or "not met"), and Sign up is blocked until all are met. Log in does not check these rules. After sign up the user confirms the email by the link in the letter; a lost letter can be sent again (AUTH-18). |
| AUTH-18 | The confirmation letter can be sent again with **Send it again**: right after Sign up, and on Log in when the email is not confirmed yet. If the letter was not sent, because it is too soon after the previous one, the limit of letters is reached or there is no connection, a clear error says so. |
| AUTH-19 | The link in the confirmation letter logs the user in, in the browser where the letter was asked for. In another browser the site says that the email is confirmed and asks to log in. If another account is logged in there, a popup says which one, so that it is not taken for the new account. The same popup explains an invalid or expired link. |
| AUTH-5 | **Continue as guest** button at the bottom opens the site without an account. |
| AUTH-6 | A guest sees only the Search tab; the Upload and Create tabs are hidden. Instead of the account icon, the top bar shows **Log in** and **Sign up** buttons. |
| AUTH-7 | A guest who opens the Upload, Create or Account page by its address is sent to the login screen. |
| AUTH-8 | A logged-in user can log out in the Account panel. |
| AUTH-9 | The Password field has an eye button that shows or hides the typed password. After leaving the login screen (Log in, Continue as guest) and coming back, for example by Log out, the password is hidden again and the typed one is cleared. The browser may fill in a password it has saved. |
| AUTH-10 | Guest mode is remembered for 7 days: a guest who comes back within 7 days goes straight to Search. After that, or after clearing cookies, the login screen shows again. |
| AUTH-11 | After **Continue as guest** the Search page opens with a popup, "Guest access is limited": a guest can search and download; to upload files, create new ones and get more features, create a free account. **Create account** opens the Sign up form; **Continue as guest** or Esc closes the popup. It is shown once per entry, not on every page load. |
| AUTH-12 | **Try demo** button above Continue as guest logs the visitor in to one shared demo account with one click, without an email or password. Everything a logged-in user has is open there. The password is kept only on the server. If the demo is not set up, the button is hidden; if it does not work, an error is shown and the rest of the login screen works. |
| AUTH-13 | After **Try demo** the Search page opens with a popup, "Welcome to the demo": all visitors share the account, others can see and delete what is added, nothing personal should be uploaded. It is shown once per entry. The Account panel shows "Demo account" instead of an email. |
| AUTH-14 | Demo visitors cannot change the email or password of the demo account, and Log out in the demo logs out only that visitor. They can delete the demo account's files and clear its history, but not those of other accounts. |
| AUTH-15 | The demo account holds at most 10 uploaded files, so that it cannot fill the storage. When it is full, the Upload page explains that a file must be deleted first. |
| AUTH-16 | After Log out, nothing of the previous user stays for the next one in the same tab: not the lists on Upload and Create, not the search text. If Log out does not work, for example without internet, a message says that the user is still logged in. |
| AUTH-17 | On a phone the logo and the form are smaller, so that on a common phone (from 390 px wide, 650 px of visible height with the browser bars) the whole Log in form is seen without scrolling. On smaller phones at least the fields and the Log in button are. Tapping a field does not zoom the page in. |
| AUTH-20 | On a computer the whole Log in or Sign up form, before any messages, is seen without scrolling in a window from 625 px of visible height (a common 1366 x 768 laptop with the browser bars). For this the logo and the empty space are smaller when the visible height is 900 px or less; the fields and the buttons keep their size. In a higher window the logo is large. |

## 5. Top bar (on every page except the login screen)

| ID | Requirement |
|----|-------------|
| NAV-1 | Logo on the left; clicking it opens the Search page. On the login screen, which has no top bar, the large logo does the same for a guest who opened Log in or Sign up. For a visitor who has not entered yet it is only a picture. |
| NAV-2 | Three tabs: **Search**, **Upload** and **Create**. The active tab is highlighted. |
| NAV-3 | Account icon on the right; it opens the Account panel (ACC-4). Guests see Log in and Sign up buttons there instead (AUTH-6). |
| NAV-4 | On a phone screen (from 320 px wide) the whole top bar fits on one line; the logo is shown without the site name next to it. |
| NAV-5 | The page does not move while it opens: the place of the top bar is kept from the start, even if its tabs and buttons appear a moment later. |

## 6. Search page

| ID | Requirement |
|----|-------------|
| SRCH-1 | Search field: search by file name, or a part of it. Upper and lower case do not matter, nor how the computer stores a letter such as "ї". With several words, a file must contain all of them. Results change while typing. |
| SRCH-2 | **Format** dropdown, multiple choice: Image, Video, Audio. With several ticked, files of any of them are shown. |
| SRCH-3 | **Type** dropdown, multiple choice. It lists only the types of the selected Formats (e.g. Image → JPG, PNG, GIF). With no Format selected it lists all 9. The types are grouped under the headings Image, Video and Audio, so people who do not know the types see what each one is. Changing the Format never changes the ticked types (see SRCH-12). |
| SRCH-4 | **Size** dropdown, multiple choice, steps of 1, 5, 10, 25 and 50 MB: Up to 1 MB, 1–5 MB, 5–10 MB, 10–25 MB, 25–50 MB. The upper limit is included: a file of exactly 5 MB is in 1–5 MB. With several sizes ticked, files of any of them are shown. 1 MB = 1,048,576 bytes. |
| SRCH-5 | Results appear as rows right under the search field. Each row shows: file name, what it is together with its type (e.g. "Image · PNG", "Video · MP4"), size and a **Download** button. All files are listed until a filter is used. |
| SRCH-6 | Large files are not stored, to stay within the free limits. On Download the browser makes them from a small file, exactly to the size shown; they open normally. |
| SRCH-7 | The site has its own test files in all 9 types, made for this project (no third-party content). They are in `public/test-files`. |
| SRCH-8 | If nothing matches, the page says "No files found". **Clear all** resets the name and all filters; it is shown only when something is set. |
| SRCH-9 | Each row starts with a preview, so people see what they download: the picture itself for images, a frame for videos, a music note for audio. A file without a picture shows an icon of its kind. |
| SRCH-10 | Clicking the preview opens it over the page: a video or audio file starts playing with player controls, an image is shown bigger. It closes with the X button, the Esc key or a click outside. |
| SRCH-11 | Files uploaded by users are listed too, newest first, above the site's own files, with the same previews, filters and Download. Guests see them as well. |
| SRCH-12 | If ticked types do not fit the selected Formats, they stay ticked and listed, **Type** is highlighted, and a message explains why, e.g. "PNG is not a video type." If no ticked type fits, the message replaces the empty list, with a **Reset Type** button. If only some do not fit, files of the other types are still shown, and the button removes only the ones that do not fit. |
| SRCH-13 | On an iPhone or iPad, **Download** opens the system menu, where the user picks "Save Image" or "Save to Files", because browsers inside apps open a file instead of saving it. If getting the file ready took too long, the button changes to **Save** and needs one more tap. Closing the menu without saving shows no error and adds nothing to History. The same works for created files. On other devices the file is saved right away. |
| SRCH-14 | The Download button keeps its size and place while its text changes (Download, Preparing…, Save), on a computer and on a phone. The same on Create and in My files. |
| SRCH-15 | On a phone the filters fill the whole line: together they are as wide as the search field above and the list of files below. If they do not fit on one line, each line is that wide. |

## 7. Upload page

| ID | Requirement |
|----|-------------|
| UPL-1 | A large lavender drag-and-drop zone; clicking it also opens the file picker. Several files can be added at once; they are uploaded one after another. The zone is low enough that the first uploaded files are visible under it on a laptop without scrolling. The size limit is on its own line under the types, so that it does not look like one more type. |
| UPL-2 | Only logged-in users can upload. |
| UPL-3 | The site detects the file's format and size automatically. The format is taken from the content, not from the name. If the ending of the name is wrong (a JPG called `photo.png`), it is corrected and the page says so. |
| UPL-4 | The site accepts only the 9 supported formats and shows a clear error for any other file. |
| UPL-5 | The limit is 50 MB per file (50 MB exactly is allowed). The site rejects bigger files and empty files and shows a clear error. |
| UPL-6 | Each file shows its progress in percent, then "Uploaded" or an error with a **Try again** button. If the connection breaks for a moment, the upload continues from the last finished part. |
| UPL-7 | The browser makes a small preview picture of an image or video during the upload. If it cannot open the file, the list shows an icon instead. |
| UPL-8 | The page warns that everyone can find and download uploaded files. |
| UPL-9 | Each accepted file has a preview right away, the same as in Search: a picture, a video frame or a music note. Clicking it shows the image bigger or plays the video or audio. It uses the file on the device, so it does not spend internet traffic. A GIF moves in the preview; in Search this is so for GIFs up to 1 MB, for bigger ones only after a click. |
| UPL-10 | Each uploaded file has a **Delete** button on the Upload page. It asks to confirm, then deletes the file for everyone, the same as in My files (ACC-1, ACC-2). |
| UPL-11 | The database checks each new file too: the ending of its name must fit its type, and its content must already be stored. |

## 8. Create page

| ID | Requirement |
|----|-------------|
| CRT-1 | The page "Create your file" makes a test file by the person's choice: Format (Image, Video, Audio), Type (one of the 9), Size, and for images also Width and Height in pixels. Only logged-in users can use it. |
| CRT-2 | Size is a number in MB or KB, up to 50 MB. A fraction can be written with a dot or a comma (1.5 or 1,5). Width and height are whole numbers from 1 to 4096. A wrong value shows a clear error next to the form. |
| CRT-3 | Video and audio have a fixed picture size and length, shown under the fields together with the smallest possible size. An image that cannot be as light as asked for its width and height shows how much it weighs at least. |
| CRT-4 | The file has exactly the chosen size and opens normally. To reach the size, empty data that programs skip is added; the page says so. |
| CRT-5 | An image shows a sky with clouds, with its width, height, type and size written on it. A GIF moves. |
| CRT-6 | The created file appears under the form with a preview, type, size and a **Download** button, the same as in Search. Several files can be created; the list on this page stays until the person closes or refreshes the site. The name says what is inside, e.g. `image-1920x1080-5mb.png`. |
| CRT-7 | Files are made in the browser and are not stored on the site, so they take no storage and nobody else sees them. History gets the name of the file with "Created". |
| CRT-8 | Each created file has a **Delete** button. It asks to confirm, the same as for uploaded files (UPL-10), then removes the file from the list and from My files. History keeps the "Created" entry. |
| CRT-9 | Size, Width and Height have arrows on the right: up makes the number bigger by 1, down smaller by 1. Holding an arrow keeps changing it, after about a second by 10. The up and down keys of the keyboard work too. The arrows stop at the limits (CRT-2, CRT-3). |
| CRT-10 | A created file is added to My files in the account panel, on every device of the user. The buttons are on the right, the same as for uploaded files. Only the choices (type, size, width, height) are kept in the database, not the file, so it takes no storage; on Download the browser makes the same file again. If it could not be added, the page says so, and the file can still be downloaded. |

## 9. Account panel

| ID | Requirement |
|----|-------------|
| ACC-1 | **My files**: a list of the files the user has uploaded or created (CRT-10), newest first, with type, size and a **Delete** button. Created files also have a **Download** button, because they are not in Search. The site asks to confirm before deleting. |
| ACC-2 | Only the user who uploaded a file can delete it. Other users never see a Delete button for it. |
| ACC-3 | **History**: what the user has uploaded, downloaded and created (CRT-7), with date and time, newest first (the last 50). It is kept in the database, only the user can see it, and it keeps files that were deleted later. Guests have no history. A name in it has at most 255 characters, the same as a file name. |
| ACC-4 | The account opens as a narrow side panel on the right, over the current page, not as a separate page. It shows the user's email, My files (titled "Your files"), History and a **Log out** button that is always visible at the bottom. It closes with the X button, the Esc key or a click outside the panel. |
| ACC-5 | A **Clear history** button deletes the user's whole history for good, after asking to confirm. The uploaded files stay. The button is hidden when History is empty. |

## 10. Open questions

- What to do when the free storage (1 GB for all files together) gets full.
