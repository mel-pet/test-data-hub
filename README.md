# MediaNeed

A website with test data for testing. Anyone can find, download and upload test files:
images (JPG, PNG, GIF), videos (MP4, WebM, MOV) and audio (MP3, WAV, OGG) of different sizes,
or create a file of the exact size they need.

This is a learning and portfolio project: the site, test cases and automated tests are built
with AI agents, directed and reviewed by a QA engineer.

## Stack

- **Site:** [Next.js](https://nextjs.org) + TypeScript
- **Automated tests:** [Playwright](https://playwright.dev) + TypeScript
- **CI:** GitHub Actions runs the tests on every pull request
- **Login, database, files:** Supabase · **Hosting:** Vercel

## Project structure

| Folder | What is inside |
|--------|----------------|
| `docs/` | [Requirements](docs/requirements.md) for the site |
| `src/` | The site code |
| `test-cases/` | Manual test cases in markdown |
| `tests/e2e/` | Playwright automated tests |
| `.github/workflows/` | CI that runs the tests |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install                        # install dependencies (once)
npx playwright install chromium    # download the test browser (once)
npm run dev                        # start the site at http://localhost:3000
npm test                           # run all automated tests (they use a stand-in for Supabase)
npm run test:ui                    # run tests in Playwright's visual mode
npm run test:report                # open the last test report
```
