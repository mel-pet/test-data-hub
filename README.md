# MediaNeed

**A website with test files for testers: [medianeed.vercel.app](https://medianeed.vercel.app)**

Testing an upload form often needs a file of a certain type and size: a 5 MB JPG, a 50 MB video, a GIF of exactly
1920 × 1080. On MediaNeed you can find such a file, upload your own, or create one of the exact size you need.

To look around without signing up, click **Try demo** (everything is open) or **Continue as guest** (search and
download only).

[![Tests](https://github.com/mel-pet/test-data-hub/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/mel-pet/test-data-hub/actions/workflows/tests.yml)

![Search page: a list of test files with previews, filters and Download buttons](docs/images/search.png)

## What it can do

- **Search** by name, format, type and size, with previews of images, video and audio.
- **Create** a file in the browser, exactly to the chosen size, up to 50 MB.
- **Upload** your own files. The type is detected from the content, not from the name.
- **Account** with your files and a history of uploads, downloads and created files.
- 9 file types: JPG, PNG, GIF, MP4, WebM, MOV, MP3, WAV, OGG.

![Create page: format, type, size, width and height of the file](docs/images/create.png)

## Who did what

I am a QA engineer, and this is my learning and portfolio project. I wanted to see how far a tester can go by directing
AI, so the work is split openly:

| Me | AI (Claude) |
|----|-------------|
| The idea, what the site does and how it looks | The code of the site and the database scripts |
| Tasks, priorities and decisions | Drafts of the requirements and test cases |
| Testing by hand on a laptop and an iPhone, finding bugs | Playwright automated tests |
| Reviewing results and merging every pull request | Exploratory, security and accessibility checks, bug reports |

## How it is tested

| What | Where |
|------|-------|
| Requirements, each with its own ID | [docs/requirements.md](docs/requirements.md) |
| More than 110 test cases, linked to the requirements | [test-cases/](test-cases) |
| More than 140 automated test runs in Playwright, started on every pull request | [tests/e2e/](tests/e2e) |
| Bugs with steps, severity, and expected and actual results | [Issues with the label "bug"](https://github.com/mel-pet/test-data-hub/issues?q=is%3Aissue%20label%3Abug) |
| Security check: access to other people's data, unsafe files, limits | [test-cases/security.md](test-cases/security.md) |
| Accessibility check: keyboard, contrast, axe | [test-cases/accessibility.md](test-cases/accessibility.md) |

A bug goes through the whole cycle: an issue, a fix in a pull request, a test case, and an automated test where it is
possible.

### Some bugs worth reading

- [#37](https://github.com/mel-pet/test-data-hub/issues/37): after Log out, the next user in the same tab saw the
  files of the previous one.
- [#51](https://github.com/mel-pet/test-data-hub/issues/51): the link in the confirmation letter opened another account
  without any message.
- [#56](https://github.com/mel-pet/test-data-hub/issues/56): Download on an iPhone opened the picture instead of saving it.
- [#62](https://github.com/mel-pet/test-data-hub/issues/62): keyboard focus was lost after some buttons. Lighthouse gave
  the checked pages 100 for accessibility, and a check by keyboard still found this.

### What is not covered yet

The automated tests run only in Chromium and use a stand-in for Supabase. Safari, Firefox, a real screen reader and
load have not been tested systematically.

## Found a bug?

Please [open an issue](https://github.com/mel-pet/test-data-hub/issues/new). Write what you did, what you expected
and what happened, and add your browser and device. Ideas are welcome too.

## Stack

- **Site:** [Next.js](https://nextjs.org), React, TypeScript
- **Login, database, files:** [Supabase](https://supabase.com)
- **Automated tests:** [Playwright](https://playwright.dev), TypeScript, axe
- **CI and hosting:** GitHub Actions, [Vercel](https://vercel.com)

Only free plans are used.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. The automated tests need nothing else:

```bash
npm install                        # install dependencies (once)
npx playwright install chromium    # download the test browser (once)
npm test                           # run all automated tests
npm run test:ui                    # run them in Playwright's visual mode
```

To open the site itself, set up your own free Supabase project as described in
[docs/supabase-setup.md](docs/supabase-setup.md), copy `.env.example` to `.env.local`, put your project's values there
and run `npm run dev`. The site opens at http://localhost:3000. The values in `.env.example` belong to the live site,
so please do not test with them.
