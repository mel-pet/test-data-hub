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

## Why I made it

I am a QA engineer. The main goal was not the site itself but to get to know AI in practice: to work with an AI assistant
and agents, and to take my own project through every stage of the software development life cycle (SDLC). On the way
I tried the roles of creator, designer, product manager, project manager and tester. The one role I did not take is
developer: the code was written by AI (Claude), not by me.

| Stage | What I did | What AI did |
|-------|------------|-------------|
| Idea and requirements | Decided what the site is for and what it must do | Wrote the [requirements](docs/requirements.md) down |
| Design | Chose the style, colors and logo idea, asked for changes after seeing the pages | Drew the logo and made the pages |
| Planning | Set the tasks and their order | Split them into pull requests |
| Development | Reviewed the results and merged every pull request | Wrote the code and the database scripts |
| Testing | Tested by hand on a laptop and an iPhone, found some of the bugs, chose what to check and what to fix | Wrote the test cases, automated tests and bug reports, found the rest of the bugs in exploratory, security and accessibility checks |
| Release | Set up the accounts, ran the database scripts, checked the live site | Set up the automatic test run, wrote the instructions |

## What I learned

**Even when AI writes the code, a tester still matters.** Bugs kept turning up during the work, also in features whose
automated tests had passed. Many of them could be seen only by using the site like a real person: on a real phone, with
a second account, with a letter opened in another browser.

**AI and a tester find different bugs, and it works best together.** I found some of the bugs by using the
site by hand, and AI found the others with its checks. Each issue says how the bug was found.

## Testing in numbers

As of 23 December 2026:

| How many | What | Where |
|----------|------|-------|
| **27** | bugs found by me and AI together, all fixed | [Issues with the label "bug"](https://github.com/mel-pet/test-data-hub/issues?q=is%3Aissue%20label%3Abug) |
| **118** | test cases linked to the requirements, 103 of them automated fully or partly | [test-cases/](test-cases) |
| **153** | automated tests in Playwright, run on every pull request | [tests/e2e/](tests/e2e) |

There are also separate [security](test-cases/security.md) and [accessibility](test-cases/accessibility.md) checks.

### The most interesting bugs

- [#37](https://github.com/mel-pet/test-data-hub/issues/37): after Log out, the next user in the same tab saw the
  files of the previous one. *Found by AI, then I reproduced it by hand on the live site.*
- [#51](https://github.com/mel-pet/test-data-hub/issues/51): the link in the confirmation letter opened another account
  without any message. *Found by me.*
- [#56](https://github.com/mel-pet/test-data-hub/issues/56): Download on an iPhone opened the picture instead of saving it.
  *Found by me.*
- [#62](https://github.com/mel-pet/test-data-hub/issues/62): keyboard focus was lost after some buttons. Lighthouse gave
  the checked pages 100 for accessibility, and a check by keyboard still found this. *Found by AI.*
- [#71](https://github.com/mel-pet/test-data-hub/issues/71): two automated tests failed from time to time. The tests
  were right: the page really jumped down while it was opening. *Found by the automated tests.*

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
