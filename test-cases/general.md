# General

Requirements: GEN-5, LOGO-5, STY-3 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/general.spec.ts](../tests/e2e/general.spec.ts).

## TC-GEN-001: Site is hidden from search engines

- **Requirement:** GEN-5
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/robots.txt` | It says `User-Agent: *` and `Disallow: /` |
| 2 | Open `/login`, view the page source | There is `<meta name="robots" content="noindex, nofollow">` |

## TC-GEN-002: Browser tab shows the site icon

- **Requirement:** LOGO-5
- **Priority:** Low
- **Automated:** Partly (the icon files are linked and open without login; the look is checked by eye)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` | The browser tab shows a lavender folder with a light-blue cloud, not the default Next.js icon |
| 2 | Open `/favicon.ico` without logging in | The same icon opens; there is no redirect to `/login` |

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
