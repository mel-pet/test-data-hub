# General

Requirements: GEN-5, LOGO-5 in [docs/requirements.md](../docs/requirements.md).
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
