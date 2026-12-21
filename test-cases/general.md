# General

Requirements: GEN-5 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/general.spec.ts](../tests/e2e/general.spec.ts).

## TC-GEN-001: Site is hidden from search engines

- **Requirement:** GEN-5
- **Priority:** Medium
- **Automated:** Yes

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open `/robots.txt` | It says `User-Agent: *` and `Disallow: /` |
| 2 | Open `/login`, view the page source | There is `<meta name="robots" content="noindex, nofollow">` |
