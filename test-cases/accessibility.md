# Accessibility

Requirements: GEN-7, GEN-8, STY-5, AUTH-4 in [docs/requirements.md](../docs/requirements.md).
Automated in: [tests/e2e/accessibility.spec.ts](../tests/e2e/accessibility.spec.ts).

The rules come from [WCAG 2.2](https://www.w3.org/TR/WCAG22/), levels A and AA. Automatic tools such as axe and
Lighthouse find only a part of the problems, so the keyboard is checked separately.
Not checked yet: a real screen reader (VoiceOver, NVDA), Safari.

## TC-A11Y-001: The keyboard focus is not lost on Search

- **Requirement:** GEN-8 (WCAG 2.4.3)
- **Priority:** Medium
- **Automated:** Yes
- **Bug:** [#62](https://github.com/mel-pet/test-data-hub/issues/62)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Search and type `png` in the search field | **Clear all** appears |
| 2 | Press Tab until **Clear all** is highlighted, then Enter | All files are shown again; the highlight is on the search field |
| 3 | Tick **PNG** in Type and **Video** in Format, go to **Reset Type** with Tab and press Enter | The type is unticked; the highlight is on the search field |
| 4 | Go to **Download** of any file with Tab and press Enter | The file is downloaded; the highlight stays on the same button |

## TC-A11Y-002: The keyboard focus is not lost after Cancel, Delete and Clear history

- **Requirement:** GEN-8 (WCAG 2.4.3, 4.1.3)
- **Priority:** Medium
- **Automated:** Yes
- **Bug:** [#62](https://github.com/mel-pet/test-data-hub/issues/62)

Use only the keyboard: Tab and Enter.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Log in, upload a file, press **Delete**, then **Cancel** | The highlight is on **Delete** again |
| 2 | Press **Delete**, then **Yes, delete** | The message "(name) is deleted." is shown and has the focus |
| 3 | Create a file, open the account panel and delete the file there | The same message is shown in the panel and has the focus |
| 4 | Press **Clear history**, then **Yes, clear** | The message "The history is cleared." is shown and has the focus |

## TC-A11Y-003: Screen readers get the state of the password rules

- **Requirement:** AUTH-4 (WCAG 1.3.1)
- **Priority:** Medium
- **Automated:** Yes (the accessibility tree; a real screen reader is checked by hand)
- **Bug:** [#63](https://github.com/mel-pet/test-data-hub/issues/63)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Sign up and type `Ab1` in Password | On the screen two rules have a green tick |
| 2 | Look at the list of rules in DevTools > Accessibility | The same two rules have "(met)", the other two "(not met)" |
| 3 | Look at the Password field there | Its description has the rules |

## TC-A11Y-004: Text and fields have enough contrast

- **Requirement:** STY-5 (WCAG 1.4.3, 1.4.11)
- **Priority:** Medium
- **Automated:** Yes
- **Bugs:** [#64](https://github.com/mel-pet/test-data-hub/issues/64), [#65](https://github.com/mel-pet/test-data-hub/issues/65)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Run axe on Log in, Sign up, Search with a ticked filter, Upload and Create | No problems of WCAG A and AA |
| 2 | Move the mouse over the upload zone and check the grey text again | Contrast is at least 4.5:1 |
| 3 | Compare the border of the fields on Log in, Search and Create with white | At least 3:1 |
| 4 | Click **Email** on Log in | The border becomes dark purple |

## TC-A11Y-005: Each page has its own title

- **Requirement:** GEN-7 (WCAG 2.4.2)
- **Priority:** Low
- **Automated:** Yes
- **Bug:** [#66](https://github.com/mel-pet/test-data-hub/issues/66)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | Open Log in, then switch to Sign up | The browser tab says "Log in · MediaNeed", then "Sign up · MediaNeed" |
| 2 | Log in and open Search, Upload and Create by the tabs | "Search · MediaNeed", "Upload · MediaNeed", "Create · MediaNeed" |

## TC-A11Y-006: The keyboard focus is not lost after a failed Log in

- **Requirement:** GEN-8 (WCAG 2.4.3)
- **Priority:** Medium
- **Automated:** Yes
- **Bug:** [#62](https://github.com/mel-pet/test-data-hub/issues/62)

| # | Step | Expected result |
|---|------|-----------------|
| 1 | On Log in type an email and a wrong password | |
| 2 | Go to the **Log in** button with Tab and press Enter | An error is shown; the highlight stays on the button |
