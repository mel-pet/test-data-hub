# General

Requirements: GEN-5, STY-3 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/general.spec.ts](../tests/e2e/general.spec.ts).

## TC-GEN-001: Site is hidden from search engines

- **Requirement:** GEN-5
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/robots.txt` | It says `User-Agent: *` and `Disallow: /` |
| 2 | Open `/login`, view the page source | There is `<meta name="robots" content="noindex, nofollow">` |

## TC-GEN-002: Clouds are shown in the background and do not block the page

- **Requirement:** STY-3
- **Priority:** Low
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/login` | Small pale clouds are visible behind the logo and the form |
| 2 | Click **Continue as guest**, close the popup | The Search page opens; the clouds are visible behind the content |
| 3 | Click an empty place where there is a cloud | Nothing happens: the click goes to the page, not to the cloud |
