# General

Requirements: GEN-5, LOGO-5, STY-3, STY-4 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/general.spec.ts](../tests/e2e/general.spec.ts).

## TC-GEN-001: Search engines may find the site

- **Requirement:** GEN-5
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/robots.txt` | It says `User-Agent: *` and `Allow: /`, and there is no `Disallow` |
| 2 | Open `/login`, view the page source | There is no `<meta name="robots">` with "noindex" |
| 3 | In the same source find `rel="canonical"` | Its address is `https://medianeed.vercel.app/login` |
| 4 | Open `/login?mode=signup`, view the page source | The canonical address is the same |

## TC-GEN-002: Browser tab shows the site icon

- **Requirement:** LOGO-5
- **Priority:** Low
- **Automated:** Partly (the icon files are linked and open without login; the look is checked by eye)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` | The browser tab shows a lavender folder with a light-blue cloud, not the default Next.js icon |
| 2 | Open `/favicon.ico` without logging in | The same icon opens; there is no redirect to `/login` |

## TC-GEN-005: Search, Upload and Create are a little smaller on a phone

- **Requirement:** STY-4
- **Priority:** Medium
- **Automated:** Partly (390 x 650 px; the look and the zoom are checked by eye)
- **Found by:** manual check on an iPhone

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in on a phone (or make the window 390 x 650 px) and open Search, Upload and Create | The headings are smaller than on a computer, the tabs at the top have text as big as on a computer and fit on one line, the text is easy to read and the clouds are not behind it |
| 2 | Look at each page without scrolling | Search shows the three filters on one line and at least 5 files, Create the whole form, Upload the whole upload zone; "Up to 50 MB each" is under the types, in the middle |
| 3 | Tap each tab, also a little above and below its text | The page of that tab opens |
| 4 | On an iPhone tap the search field and the **Size** field | The page does not zoom in |

## TC-GEN-003: Clouds are shown in the background and do not block the page

- **Requirement:** STY-3
- **Priority:** Low
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` | Pale clouds, small and large, are visible behind the logo and the form |
| 2 | Click **Continue as guest**, close the popup | The Search page opens; the clouds are visible behind the content |
| 3 | Click an empty place where there is a cloud | Nothing happens: the click goes to the page, not to the cloud |

## TC-GEN-004: Other sites cannot show this site inside their pages

- **Requirement:** GEN-6
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open a page of another site that shows `/login` in a frame | The frame stays empty: the browser refuses to show the site there |
