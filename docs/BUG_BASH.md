# Western Averages bug bash

**146 cases** across 14 areas at revision `90b5100`. 67 happy paths and 79 sad paths, including boundary, failure and recovery checks. Expected results are acceptance criteria to test. All cases start unrun.

## Start here

### Smoke run

Use the [six-course sample](#test-data) or map its records to equivalents and recalculate the expected values. For a read-only run, block outgoing submission requests and stop after step 12. A mocked write cannot establish persistence.

| Steps | Cases | What to check |
| --- | --- | --- |
| 1–2 | [NAV-01, NAV-02](#navigation) | Visit all three destinations from desktop and mobile navigation. |
| 3–5 | [CAT-01, CAT-02, CAT-04](#all-courses) | Check the totals, switch views and open a detail page from each view. |
| 6–7 | [SUB-02, SUB-07](#by-subject) | Search for Computer Science and compare verified, student-only and missing grades. |
| 8–9 | [DET-01](#course-detail), [HIS-01](#student-history) | Open 101. Confirm 92.0% verified, three submissions and an 80.0% student mean. |
| 10–12 | [VER-01](#verification), [POST-07, POST-08](#submit-average) | Confirm the widget loads. Try an unverified form and missing fields. Check that no request leaves the form. |
| 13–14 | [POST-01, POST-02](#submit-average) | On isolated test data, submit 86 once. Reload and confirm four rows, mean 81.5% and unchanged verified grade. |

### Full run

- **Safety** — Use synthetic data and disposable local or staging services. Confirm the database, Redis and tracker destinations before testing. Never submit real grades, upload transcripts or generate quota traffic against a live service.
- **Run order** — Start with the smoke cases. Run POST-01 and POST-02 together, in order. Restore the baseline between other write cases, including quota state and caches. Use separate test data for concurrent testers.
- **Priorities** — P0 covers critical journeys and data integrity. P1 covers normal regression and recovery. P2 covers less common conditions. Run every variant in a row before marking it Pass. Record unsupported conditions as Blocked.
- **Browsers** — Run smoke on desktop Chrome and iOS Safari or Android Chrome. Split the rest across Firefox, Safari and Chromium. Record version, viewport, input method and network conditions.
- **Setup** — Use Node 24, npm ci on a fresh checkout and npm run dev. Open http://localhost:3000. Use the README test environment equivalents for Supabase and Turnstile. Use npm run build && npm start for production-mode checks.

| Area | Happy | Sad | P0 | Suggested tester |
| --- | ---: | ---: | ---: | --- |
| [Navigation](#navigation) | 6 | 2 | 2 | Browser |
| [All Courses](#all-courses) | 10 | 4 | 3 | Browser |
| [By Subject](#by-subject) | 12 | 7 | 3 | Browser |
| [Grade display](#grade-display) | 4 | 3 | 1 | Browser |
| [Course detail](#course-detail) | 4 | 4 | 3 | Browser |
| [Student history](#student-history) | 6 | 5 | 1 | Browser |
| [Submit average](#submit-average) | 7 | 11 | 6 | Forms |
| [Verification](#verification) | 1 | 6 | 1 | Forms |
| [Submission API](#submission-api) | 2 | 18 | 4 | Backend |
| [Catalog API](#catalog-api) | 3 | 7 | 2 | Backend |
| [Accessibility](#accessibility) | 2 | 6 | 1 | Mobile and accessibility |
| [Privacy](#privacy) | 3 | 2 | 3 | Backend |
| [Analytics](#analytics) | 3 | 2 | 1 | Analytics |
| [Data models](#data-models) | 4 | 2 | 0 | Analytics |

## Test data

The six courses below are synthetic. Use equivalent staging data or mock the listed responses. Level 1 renders as 1000. Seed grades oldest first with distinct dates and valid terms. Y means the current calendar year. The first five are in Computer Science. Course 201 is in Arts & Media. A dash in the verified or SQCT column represents null.

| ID | Code | Name | Level | Verified | SQCT | Student grades |
| --- | --- | --- | ---: | ---: | --- | --- |
| 101 | CS 1101 | Algorithms | 1 | 92 | A- | 70, 80, 90 |
| 102 | CS 2202 | Databases | 2 | 85 | B+ | None |
| 103 | CS 3303 | Networks | 3 | — | A+ | 90, 100 |
| 104 | CS 4404 | Systems | 4 | 49.9 | — | 50, 60 |
| 105 | CS 4405 | Theory | 4 | — | — | None |
| 201 | AM 1201 | Studio | 1 | 0 | F | 0 |

- **Large sets** — For pagination, duplicate course shapes with unique IDs and codes up to the requested count. For long histories, use distinct creation times and grades cycling from 60 to 89. Start with a fresh browser cache.
- **Failures** — Use browser network overrides for read errors, delays and offline cases. Use local mocks or a disposable integration environment for server failures, time changes, quotas and concurrency. Mark mocked outcomes in the notes.
- **POST fixture** — Use POST /api/averages from an allowed origin with JSON, courseId 101, average 86, term fall, year 2025 and a fresh turnstileToken. Mock a successful verifier for the configured host and action turnstile-spin-v2.
- **Rejections** — Change one input at a time. Expect success false, a readable error, Cache-Control no-store and no added grade on rejected POSTs. Check totals before and after. Simulate quota boundaries with fixtures.
- **Grade key** — A+ 90, A 85, A- 80, B+ 77, B 73, B- 70, C+ 67, C 63, C- 60, D+ 57, D 53, D- 50, F below 50. A missing grade displays as —.
- **Student reads** — By Subject uses `get_public_course_averages`. Detail reads the course directly and calls `get_public_course_average_stats` and `get_public_student_averages` in parallel. Mock each independently.
- **Data models** — Use [the separate CI fixture](../analytics/ci/bootstrap.sql) only in an empty disposable analytics database. Follow the [dbt guide](DBT_ANALYTICS.md) and [CI workflow](../.github/workflows/ci.yml). The five-submission masking threshold belongs to the marts. The app can show a single submission.

<details>
<summary>Copyable browser overrides for the six-course browsing cases</summary>

Use this as the JSON response for `GET /api/courses`.

```json
[
  {"id":101,"code":"CS 1101","name":"Algorithms","department":"Computer Science","level":1,"avg_grade":92,"sqct_grade":"A-"},
  {"id":102,"code":"CS 2202","name":"Databases","department":"Computer Science","level":2,"avg_grade":85,"sqct_grade":"B+"},
  {"id":103,"code":"CS 3303","name":"Networks","department":"Computer Science","level":3,"avg_grade":null,"sqct_grade":"A+"},
  {"id":104,"code":"CS 4404","name":"Systems","department":"Computer Science","level":4,"avg_grade":49.9,"sqct_grade":null},
  {"id":105,"code":"CS 4405","name":"Theory","department":"Computer Science","level":4,"avg_grade":null,"sqct_grade":null},
  {"id":201,"code":"AM 1201","name":"Studio","department":"Arts & Media","level":1,"avg_grade":0,"sqct_grade":"F"}
]
```

Use this for the `get_public_course_averages` response.

```json
[
  {
    "course_id": 101,
    "unverified_average": 80
  },
  {
    "course_id": 103,
    "unverified_average": 95
  },
  {
    "course_id": 104,
    "unverified_average": 55
  },
  {
    "course_id": 201,
    "unverified_average": 0
  }
]
```

Remove overrides before checking real reads, cache behavior or persistence.

</details>

## High-risk checks

These are hypotheses from code review. Reproduce them on the target build before filing issues.

- **CAT-07 and SUB-09** — The letter sort ties A+ with F on All Courses and with missing grades on By Subject.
- **GRD-02** — Subject summary lookup can convert a true zero to null.
- **HIS-08** — Show All uses the total in its label while the public response is capped at 50.
- **VER-04 and VER-05** — Try again resets an existing widget. Check recovery if the initial load never created one.
- **CAT-14 and DET-07** — Compare a real empty or missing record with an unavailable data source.

## Recording results

Use one copy per run. Replace the blank result with **Pass**, **Fail** or **Blocked** and an issue reference. In a multi-variant case, identify the exact failing input. For ambiguous behavior, record the observation and triage it before marking a failure.

Log case ID, build, device, steps, expected and actual result, frequency, owner and a sanitized screenshot or status code. Keep tokens, cookies, IPs and private records out of evidence. Escalate data exposure, wrong-course writes and duplicate writes immediately. Recheck fixes with the original case and a nearby valid case. Review every failed, blocked and unrun P0 before deciding to release.

```text
Case ID / short title
Build / environment / browser / device
Fixture / preconditions / exact steps
Expected / actual / reproduction frequency
Impact / sanitized evidence / owner / issue
Retest build / result
```

## Navigation

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| NAV-01 | P0 | Happy | On desktop open /, then use By Subject, About SQCT and All Courses in order. | Each destination loads at /subject, /sqct and / respectively. Only the current destination is highlighted and marked current. |  |
| NAV-02 | P0 | Happy | Below 640 px open the menu and follow each link in turn. Reopen it and tap the brand. | Links match desktop. The menu closes after each choice and the brand returns home. |  |
| NAV-03 | P1 | Happy | Open mobile navigation twice, closing once with the toggle and once with Escape. | The open and close labels and expanded state match visibility. Hidden links leave the tab order. |  |
| NAV-04 | P2 | Sad | With the menu open, rotate across 640 px and back. Try each visible control. | Only one navigation is interactive at a time. Links remain reachable and content is unobscured. |  |
| NAV-05 | P1 | Happy | Open /sqct directly and read the guide. Follow Browse all courses. | The guide names Student Questionnaires on Courses and Teaching, explains 2025 feedback separately from grades and links to /. |  |
| NAV-06 | P1 | Happy | Follow the official SQCT link, the home transcript link and LinkedIn on home, subject and detail. Stop before entering data. | New tabs target yourfeedback.uwo.ca/students.cfm, the Google Form and the annas-amar profile. The original tab keeps its state. |  |
| NAV-07 | P1 | Sad | Open /missing and /course without an ID. Revisit to try both browse buttons, the breadcrumb and SQCT guide. | The branded 404 explains the missing page. Each link reaches its indicated destination without a redirect loop. |  |
| NAV-08 | P2 | Happy | Hard-load home and the guide. Inspect the tab, document language and shared link preview metadata. | English is set. The icon resolves, the guide title identifies SQCT, and home has Western course branding and social metadata. |  |

## All Courses

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| CAT-01 | P0 | Happy | Open / with the six-course set and a delayed catalog. Wait for loading to finish. | The notice and transcript link appear. Cards load in verified descending order. Totals show 6 courses, 4 verified, 4 with SQCT and 2 subjects. |  |
| CAT-02 | P0 | Happy | Compare 101, 103 and 105 in Cards, then List, then Cards again. | 101 shows 92.0% and A+. Both missing verified grades show dashes without %. Home hides student averages. Cards show SQCT, list rows omit it. |  |
| CAT-03 | P1 | Happy | Hover then keyboard-focus the SQCT info on 101. Move away and blur. | The explanation identifies the questionnaire and year, disappears on exit and does not navigate on focus. |  |
| CAT-04 | P0 | Happy | Open 101 from its card. Return home and open 103 from its list row. | Each link opens /course/ followed by the selected ID. Code, name, level and department match the original item. |  |
| CAT-05 | P1 | Happy | Open Sort, close with the trigger, reopen and click outside. Reopen and choose the active sort. | Menu closes each time. Active choice, order and page stay unchanged. |  |
| CAT-06 | P1 | Happy | Choose Verified low to high and then high to low. Compare the selected label with both views. | Ascending IDs are 201, 104, 102, 101. Descending reverses them. Both end with 103 and 105 in name order. |  |
| CAT-07 | P1 | Happy | Choose Letter Grade with 101, 102, 104, 201 and missing grades present. | A+ precedes A, then F, then missing. Flag A+ grouped with F or pushed below A. |  |
| CAT-08 | P1 | Happy | Choose SQCT low to high, switch to List, then reverse SQCT and return to Cards. | Ascending IDs are 201, 102, 101, 103. Descending reverses them. 104 and 105 stay last. View changes preserve order. |  |
| CAT-09 | P1 | Happy | With 601 rows, use Next, page 3, Previous and page 1. Check the range after each move. | Ranges are 1–300, 301–600 and 601–601 of 601. The current button follows the range. Each change scrolls to the top. |  |
| CAT-10 | P1 | Happy | On page 2 toggle List, reselect the current sort, then pick a different sort. | First two actions preserve page 2. Changing sort returns to page 1 of the globally sorted set while retaining List. |  |
| CAT-11 | P1 | Sad | Load 299, 300 and 301 rows separately. Try Previous on the first page and Next on the last. | Only 301 needs a pager. Its last page has one row. Disabled controls never produce an empty page or negative range. |  |
| CAT-12 | P2 | Sad | Use 2,101 rows with tied grades across page boundaries. Jump first, middle, last and back. Compare IDs on adjacent pages. | First, last and nearby page numbers stay reachable. Gaps are understandable. No duplicate or skipped ID in a complete pass. |  |
| CAT-13 | P1 | Sad | Return a successful empty array, then restore the catalog and reload. | No courses available, zero counts and no pager appear. Reload restores the full set. |  |
| CAT-14 | P1 | Sad | Separately return 503, disconnect during load and send an invalid catalog object. Restore and reload. | Loading ends without a crash. Flag an outage presented as an empty database or a permanent spinner. Reload recovers. |  |

## By Subject

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| SUB-01 | P0 | Happy | Open /subject without a query. Wait for both catalog and summary requests. | The prompt asks for a subject. Arts & Media has 1 course and Computer Science has 5 courses, in that order. Course controls are initially hidden. |  |
| SUB-02 | P0 | Happy | Type cIeN and choose Computer Science. | The grid narrows to one subject. Selection scrolls to five courses. Badge, breadcrumb, heading and /subject?subject=Computer%20Science agree. |  |
| SUB-03 | P1 | Happy | Clear search with × while Computer Science is selected. Search for Arts, then erase with Backspace. | Clearing restores the grid. Searching changes visible subjects only. The five selected courses remain until selection changes. |  |
| SUB-04 | P1 | Happy | From Computer Science select Arts & Media, copy the URL into a fresh tab and reload. | The URL contains Arts%20%26%20Media. Both tabs show just 201, singular count and the decoded department. |  |
| SUB-05 | P1 | Happy | Select the same tile twice from a clean page. Select again and clear via its badge. | Both clear paths remove the query, breadcrumb, badge and results. Select a Subject returns. |  |
| SUB-06 | P1 | Happy | From a selection click Browse by Subject in the breadcrumb. Reselect and click All Courses. | First link clears the selection. Second opens the full home catalog. |  |
| SUB-07 | P0 | Happy | Compare 101, 102, 103 and 105 in both subject views. | 101 shows verified 92.0% plus unverified 80.0%. 102 shows only 85.0%. 103 labels 95.0% unverified with A+. 105 shows dashes. |  |
| SUB-08 | P1 | Happy | Open Computer Science. Switch verified sorting from default descending to ascending and back. | Verified IDs order as 101, 102, 104 descending and the reverse ascending. 103 and 105 stay last even with a student grade. |  |
| SUB-09 | P1 | Happy | Select Letter Grade for Computer Science. | Verified A+, A and F appear in that order before both missing verified values. Check the grade used for 103. |  |
| SUB-10 | P1 | Happy | Choose Unverified low to high, then high to low. | IDs with submissions order as 104, 101, 103 then 103, 101, 104. 102 and 105 trail both sets. |  |
| SUB-11 | P1 | Happy | Choose both SQCT directions within Computer Science. Toggle List and Cards. | Low to high gives 102, 101, 103, high to low reverses them. Missing SQCT stays last. Both views agree. |  |
| SUB-12 | P1 | Happy | Set List and unverified ascending. Switch subjects and back. Open a row, return, then open a card. | Selection changes preserve the current view and sort within the page. Each link targets the right ID. Back restores the selected subject URL. |  |
| SUB-13 | P1 | Sad | Search for zzz999, a literal angle bracket and a long unmatched string. Clear after each. | No subjects found reflects the input as text. The page remains usable and clearing restores both tiles. |  |
| SUB-14 | P2 | Sad | Search spaces alone, then paste “ Science ” with surrounding spaces. | Spaces alone show all. Record whether extra spaces unexpectedly hide the matching department and whether clearing recovers. |  |
| SUB-15 | P1 | Sad | Load /subject?subject=Unknown, a case-mismatched name and an empty value separately. | Unknown exact names show No courses found with a working clear action. Empty returns to the initial prompt. |  |
| SUB-16 | P1 | Sad | Delay the first subject response. Quickly select Computer Science, Arts & Media, then clear. Release the delayed response. | The latest URL, badge and courses stay consistent. Requests settle without earlier results reappearing. |  |
| SUB-17 | P1 | Sad | Fail get_public_course_averages alone. Restore it and reload. Then fail the catalog alone. | Verified browsing survives a summary failure. Student values return on reload. Flag a catalog outage disguised as a search miss. |  |
| SUB-18 | P1 | Sad | Supply a summary for an unknown course and another with a nonnumeric average. | Neither creates a tile or a spurious grade. Other summaries still attach to the correct IDs. |  |
| SUB-19 | P1 | Sad | Use 301 courses in one subject. Select it, view the last item, then switch subjects. | All 301 are accessible in either view, with no home page cutoff or leftover rows. |  |

## Grade display

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| GRD-01 | P1 | Happy | In Cards, List and detail try grades at each cutoff in the grade key. Repeat 0.1 below each cutoff. | Each cutoff earns the listed letter. A tenth below earns the next lower letter. The same grade agrees across surfaces. |  |
| GRD-02 | P0 | Happy | Check 201 on home, in Arts & Media and on detail. Also try a copy with verified grade null and a single student zero. | Verified zero reads 0.0% and F. Student zero survives as 0.0% in subjects and statistics. Missing verified stays blank on home and detail. |  |
| GRD-03 | P1 | Happy | Replace SQCT values with F, D−, b+, A-, A and A+. Sort both directions on both pages. | Ascending follows that sequence, descending reverses it. Case and the Unicode minus do not change rank. |  |
| GRD-04 | P1 | Happy | Repeat both SQCT sorts with 0, 9, 10, “82%”, “100” and null. | Values sort numerically, including zero. The missing value remains last in both directions. |  |
| GRD-05 | P2 | Sad | Use blank, whitespace, null, two unknown text grades and one recognized grade. Compare coverage, display and sorting. | Only three nonblank values count. Ranked grade comes first, then unknown labels, then missing. Flag whitespace that looks like a lost value. |  |
| GRD-06 | P2 | Sad | Mix SQCT letter grades with percentages. Try A+, 9 and 80% in ascending order. | Current rank scale puts 9 before A+ (12) before 80. Record the sequence for product review if data uses incompatible scales. |  |
| GRD-07 | P1 | Sad | Set verified to 89.96 and a student mean to 79.96. Compare displayed tenths to their letters. | Record any displayed 90.0 with A or 80.0 with B+. Document the raw value and rounding for a grading decision. |  |

## Course detail

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| DET-01 | P0 | Happy | Deep-link to /course/101 and hard-refresh with a slow course read. | Loading course gives way to the expected code, name, department, 1000 level, 92.0%, A+, SQCT A-, details, disclaimer and submission area. |  |
| DET-02 | P0 | Happy | Open 103 and 105 separately from the subject page. | Both verified fields stay dashes. 103 retains SQCT A+ and student stats below. 105 has no SQCT or submissions. |  |
| DET-03 | P1 | Happy | On 201 click the department breadcrumb. Reopen detail, then click All Courses. | Department opens the encoded Arts & Media selection. All Courses returns home. The current crumb is the code. |  |
| DET-04 | P2 | Happy | Use a midday created_at in the browser time zone and then omit it in a mock. | Added to Database uses a readable month, day and year when present. The absent date leaves no invalid date or empty label. |  |
| DET-05 | P1 | Sad | Open /course/0, /course/-1, /course/01, /course/a, /course/1.5 and /course/12345678901. | Each shows Course Not Found without a course lookup or submit form. Back to All Courses works. |  |
| DET-06 | P1 | Sad | Open /course/9999999999 with no matching record. Then follow a stale catalog link to a removed course. | The missing course has a working route home. No prior course data or form appears. |  |
| DET-07 | P1 | Sad | Fail the detail read, restore it and reload the same URL. | A recoverable message replaces loading. Flag connectivity errors reported as a nonexistent course. Reload renders the right record. |  |
| DET-08 | P0 | Sad | Delay 101, navigate back and open 102 before the first response resolves. Check the form and student rows. | The URL, heading, statistics and form all belong to 102. Stale 101 data never replaces them. |  |

## Student history

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| HIS-01 | P0 | Happy | Open 101 and compare Submission Statistics with the three seeded grades. | Total 3, mean 80.0%, median 80.0%, low 70.0%, high 90.0%. Verified 92.0% vs unverified 80.0% shows −12.0%. |  |
| HIS-02 | P1 | Happy | Compare 103, 104 and 201. | 103 has mean and median 95.0% without a comparison. 104 shows +5.1%. 201 shows 0.0% difference and zero for every grade statistic. |  |
| HIS-03 | P1 | Happy | Open 102 before any write. | No student submissions yet and the first-contributor prompt appear. Statistics, recent rows and comparison are absent. |  |
| HIS-04 | P1 | Happy | Give 101 distinct submission times and terms. Read from top to bottom. | Newest first. Each row has one-decimal grade, capitalized term and year, relative or calendar date and Unverified label. |  |
| HIS-05 | P1 | Happy | Set Toronto submission dates to today, 1, 2, 6 and 7 days ago and a prior year. Repeat from a different device time zone. | Today, Yesterday, 2 days ago, 6 days ago and calendar dates appear. Prior-year dates include the year. Toronto dates stay consistent. |  |
| HIS-06 | P2 | Sad | Use submissions just before and after Toronto midnight across spring and fall clock changes. | Each appears on the correct Toronto calendar day. No skipped or duplicated relative day across the change. |  |
| HIS-07 | P1 | Happy | Try 9, 10, 11 and 50 rows separately. Expand and collapse when available. | Initially at most 10 newest rows. Toggle appears at 10. At 11 and 50 it expands to the total. Show Less restores 10. Stats stay constant. |  |
| HIS-08 | P1 | Sad | Seed 51 submissions. Expand Show All and compare the newest, oldest and count. | Statistics include all 51. Only the newest 50 can be returned. Flag a label promising all 51 with no indication of the cap. |  |
| HIS-09 | P1 | Sad | Mock valid numeric strings, an invalid grade, missing year, unknown term and malformed date text in separate recent rows. | Numeric strings render. Invalid grade rows drop out. Incomplete term/year and invalid date text are omitted. No NaN, null or crash. |  |
| HIS-10 | P1 | Sad | Fail the stats request, then the recent request, then return no stats. Restore and reload after each. | Failed to load student averages appears locally. Detail and form remain usable. Reload brings statistics and recent rows back. |  |
| HIS-11 | P2 | Sad | Return positive count with no recent rows, then a null median with a valid mean. | Flag a contradictory empty history or a bare percent sign on a missing statistic. The rest of the page stays usable. |  |

## Submit average

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| POST-01 | P0 | Happy | On fresh 101 choose Fall, 2025 and 86. Complete verification, submit once and wait for refresh. | One POST for 101 returns 201 and success true. Form clears and shows Submitted! for about 2 seconds. Total becomes 4, mean 81.5%, median 83.0%, low 70, high 90 and difference −10.5%. |  |
| POST-02 | P0 | Happy | After POST-01 reload detail, revisit Computer Science with a fresh read, then home. | One new Fall 2025 row shows 86.0%. Subject shows unverified 81.5% alongside verified 92.0%. Home remains 92.0%. Other courses are unchanged. |  |
| POST-03 | P0 | Happy | On empty 102 submit Winter 2000 with 0. Verify the first entry after the refresh. | One accepted zero replaces the empty state. Count 1 and every student grade statistic is 0.0%. Verified stays 85.0%. |  |
| POST-04 | P1 | Happy | On 105 submit Summer in Y+1 with 100. Reload and inspect subject and home. | Accepted upper limits give one 100.0% row. Subject labels 100.0% unverified. Home and detail keep the verified grade missing. |  |
| POST-05 | P1 | Happy | On 103 submit Fall Y with 85.5 using Enter. After reset complete a fresh challenge and submit Winter Y for the same course. | Both distinct terms are accepted once. Stored values preserve tenths, course and year. The second attempt requires fresh verification. |  |
| POST-06 | P1 | Happy | On a fresh form read the notices, fill all fields, then change the term, year and grade before submitting. | Warnings explain unverified status and permanence. Only final values are sent. No edit or removal action appears after success. |  |
| POST-07 | P0 | Sad | Enter valid fields before the challenge completes. Try click and Enter. Then finish verification. | No request until verified. Submit becomes available after verification. |  |
| POST-08 | P0 | Sad | With a verified form omit one required field at a time, including resetting the term to its placeholder. Correct each omission. | Validation identifies the missing field and blocks the POST. Other entries persist. A corrected valid form can proceed. |  |
| POST-09 | P1 | Sad | Try averages −0.1, 100.1, 85.55, nonnumeric paste and a lone decimal point separately. | Invalid or incomplete input is rejected without a write. Correcting to 85.5 clears the validation issue. |  |
| POST-10 | P1 | Sad | Try years 1999, Y+2, 2025.5 and letters one at a time. Correct to Y. | No invalid year reaches storage. A whole year within range passes. |  |
| POST-11 | P2 | Sad | Paste 2.025e3 as the year and 8.5e1 as the grade where number inputs allow it. | Either clear rejection or submission of 2025 and 85. No truncation to 2 or 8 and no silent change of magnitude. |  |
| POST-12 | P0 | Sad | Slow the POST. Double-click, press Enter repeatedly and try to edit while waiting and during confirmation. | Submitting state disables fields and button. Exactly one request and one new row. Controls reset after confirmation. |  |
| POST-13 | P1 | Sad | Abort delivery before the server receives a POST. Reconnect, verify again and retry once. | Error appears, data stays entered and verification resets. Retry succeeds once with no double count. |  |
| POST-14 | P1 | Sad | Simulate a lost response after the write committed. Reload history before considering a retry. | One entry is visible after reload. No automatic resubmission. A second matching submission within cooldown cannot add a second row. |  |
| POST-15 | P1 | Sad | Mock an HTML error response, a 200 with success false and a 201 without JSON separately. | No false success or cleared fields. A readable error appears, verification resets and a valid retry works. |  |
| POST-16 | P1 | Sad | Allow a successful write but fail the following history refresh. Restore reads and reload. | Write acknowledgement is separate from the history error. Reload shows one saved row without another POST. |  |
| POST-17 | P1 | Sad | Submit on 101, navigate to 102 before the two-second refresh and return later. | No success message, draft or grade leaks to 102. Returning to 101 shows the write exactly once. |  |
| POST-18 | P1 | Happy | Expand a history with 12 entries. Submit a new grade for a different term and wait. | The refreshed expanded list contains 13 rows with the new entry first. Collapsing returns to the newest 10. |  |

## Verification

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| VER-01 | P0 | Happy | Load a course in a fresh browser, then navigate away and back after the challenge script has loaded. | One usable widget per form. Loading verification clears. A successful challenge enables that form only. |  |
| VER-02 | P1 | Sad | Complete the challenge, keep the draft open until expiry, then verify again. | Expiry disables submission. Draft fields survive. Fresh verification restores submission. |  |
| VER-03 | P1 | Sad | Simulate a widget verification error and complete a subsequent challenge. | No write on error, no stale approval and no duplicate widget. Completing a new challenge restores the button. |  |
| VER-04 | P1 | Sad | Block the challenge script or stall an existing script beyond 10 seconds. Unblock and choose Try again. | Network guidance appears. Retry should reload verification without submitting the form. Flag a dead retry, unrelated field validation or need for full reload. |  |
| VER-05 | P1 | Sad | Make rendering throw before a widget ID is issued. Restore rendering and retry. | A render error is visible and no POST occurs. Flag retry that cannot recreate the widget. |  |
| VER-06 | P1 | Sad | Build a test instance without the site key. Restore it in a new build. | Configuration message replaces the widget, submit stays disabled and browsing works. Restored build can verify. |  |
| VER-07 | P1 | Sad | Return a verification rejection from the API, then complete a fresh challenge. | The form shows the error and keeps entries. It requires a fresh challenge before a successful retry. |  |

## Submission API

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| API-01 | P0 | Happy | Run the valid POST fixture using a test verifier and disposable database. Check the stored row and response. | 201 with only success true, no-store and exactly one matching grade, term, year and course. No raw IP or user agent is added to the grade record. |  |
| API-02 | P1 | Happy | Use application/json with UTF-8 charset. Pad valid JSON with spaces to exactly 8,192 bytes. Use a 2,048-character synthetic token accepted by the stub. | Both inclusive size limits pass validation. With fresh quota and successful verification the response is 201. |  |
| API-03 | P0 | Sad | In local handler tests omit Origin, then pass a disallowed origin. | 403 before verification. No submission or attempt counter change. |  |
| API-04 | P1 | Sad | Use a permitted origin with missing Content-Type and text/plain separately. | 415 before verification for each request. |  |
| API-05 | P1 | Sad | Pass an empty body, malformed JSON, null, a scalar and an array separately. | 400 for each. No verification or write. |  |
| API-06 | P1 | Sad | Try 8,193 bytes with a declared length and as a stream without length. Separately pass an invalid length to the reader. | Oversized bodies get 413 in both paths. Invalid length gets 400. None reaches verification. |  |
| API-07 | P1 | Sad | Omit each required key in turn. Then use courseId 0, −1, 1.5, “101” and an unsafe integer. | 400 Invalid submission for each invalid shape. No insert. |  |
| API-08 | P1 | Sad | Send average as “85”, null, true, −0.1, 100.1 or 85.55 in separate handler tests. | All receive 400. There is no coercion, rounding or insert. |  |
| API-09 | P1 | Sad | Use term Fall, spring or an empty string. Separately use a string year, a fraction, 1999 or Y+2. | Only lowercase fall, winter, summer and integer years from 2000 to Y+1 pass. Each bad example gets 400. |  |
| API-10 | P1 | Sad | Use a blank, whitespace-only, non-string or 2,049-character token. | Each gets 400 before contacting the verifier. |  |
| API-11 | P0 | Sad | Stub verification failure, wrong hostname and wrong action separately with otherwise valid fields. | All return 403 and success false. No submission RPC runs. |  |
| API-12 | P1 | Sad | Make the verifier return non-2xx, unreadable JSON or take longer than seven seconds. | 503 with a retry message. Timeout ends the wait. No grade is stored. |  |
| API-13 | P1 | Sad | In production-mode local tests remove the verification secret, independent abuse secret or trusted IP separately. Also simulate unavailable attempt checks. | 503 configuration error. No unchecked submission and no credential details in the response. |  |
| API-14 | P1 | Sad | Simulate a valid verification followed by invalid_course, invalid_submission and duplicate_submission errors independently. | Invalid course or values yield 400. Duplicate yields 409 with an already-processed message. No second record. |  |
| API-15 | P1 | Sad | Stub an unexpected insert error, then a thrown database exception. | Returned insert error gives 500. Thrown exception gives 503. Both give generic messages and no false acknowledgement. |  |
| API-16 | P1 | Sad | Preload 299 attempts in a fixed 10-minute test window. Simulate attempts 300 and 301. Advance to the next window. | 300 reaches verification. 301 returns 429 with Retry-After 600 before verification. A new window permits another attempt. |  |
| API-17 | P1 | Sad | Preload four successful client submissions in the last hour. Submit distinct tuples for the fifth and sixth. Age the prior four beyond an hour. | Fifth succeeds. Sixth gets 429 with Retry-After 3600. After expiry a new eligible tuple succeeds. |  |
| API-18 | P1 | Sad | Preload 29 network successes in one hour with the test client below its own limit. Try distinct submissions 30 and 31. | 30 succeeds. 31 gets 429 with Retry-After 3600. No extra grade is written. |  |
| API-19 | P0 | Sad | With fresh tokens repeat the same client, course, term and year with a different grade before 24 hours. Advance past 24 hours. | Repeat gets 429 with Retry-After 86400. Original grade is unchanged. After expiry a fresh eligible entry succeeds. |  |
| API-20 | P1 | Sad | Use two concurrent test transactions for the same eligible tuple with independent test tokens. Also try two different tuples with one quota slot left. | Only one transaction commits per pair. Other receives the applicable 429. Counts and stored rows agree. |  |

## Catalog API

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| GET-01 | P0 | Happy | GET /api/courses twice against an empty test cache with browser caching disabled. | First 200 reports X-Catalog-Cache MISS, second HIT. Same array of id, code, name, department, level, avg_grade and sqct_grade. Cache-Control is private, max-age=60. |  |
| GET-02 | P1 | Happy | Load 1,000 and 1,001 courses, including equal creation times. Compare returned IDs with the source. | Full counts match. Order follows newest created_at then descending ID. Final partial page is present and no duplicate IDs appear. |  |
| GET-03 | P1 | Happy | Set test TTL to 60 seconds. Change a catalog grade, let both cache layers expire and reload home and subject. | A fresh MISS returns the new verified grade. The next HIT agrees. Student history still comes from separate reads. |  |
| GET-04 | P2 | Sad | Test TTL values 60, 86400, 59, 86401, missing, fractional and nonnumeric in the resolver. | The inclusive endpoints are accepted. All invalid or absent values resolve to 3600 seconds. |  |
| GET-05 | P1 | Sad | Omit Redis, then simulate failed connection, timed-out reads and failed lock acquisition independently. | Healthy database still returns the catalog with BYPASS. Home and subject both load. |  |
| GET-06 | P1 | Sad | Place broken JSON, wrong version and a malformed course in separate test cache entries. Reload twice. | Unusable payload is discarded. A fresh database result replaces it and the next request hits a valid entry. |  |
| GET-07 | P2 | Sad | Simulate a cache write failure and then a lock release failure after successful reads. | Current request still returns the database result. Later requests recover without a permanent lock. |  |
| GET-08 | P1 | Sad | Start two overlapping cold loads in one process with a delayed source. Repeat during Redis outage. | Both callers get complete results from one in-flight load per pair. Next call after completion works. |  |
| GET-09 | P2 | Sad | Simulate a second worker filling the cache during lock wait. Repeat with no fill. | First waiter gets HIT. Without a fill the bounded wait ends after about 2 seconds and a database read can complete. |  |
| GET-10 | P0 | Sad | With a cold cache fail the second database page, then restore it and request again. | 503, no-store and Unable to load courses. No partial catalog is cached. Recovery returns every row. |  |

## Accessibility

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| UX-01 | P0 | Happy | At 320, 375 and 390 px wide, browse a subject, open a course, fill the form and complete a test challenge. | Navigation, sort, course data, widget and submit action are reachable without page-wide horizontal scrolling or overlapping text. |  |
| UX-02 | P1 | Happy | Use only Tab, Shift+Tab, Enter, Space and the native select keys from navigation through a submission. | Focus stays visible and logical. Links, menu, sort, cards, history toggle, fields, verification and submit are reachable. Focus can leave every control. |  |
| UX-03 | P1 | Sad | With VoiceOver or NVDA inspect the subject search, clear icon, compact Cards/List and Sort controls, selected tile, pager and breadcrumbs. | Each control has a meaningful name. Current page, selection and expanded states are understandable without color or icons alone. |  |
| UX-04 | P1 | Sad | Use a screen reader for invalid form data, a rejected request, a successful retry and refreshed statistics. | Labels identify inputs. Errors and success are discoverable as they occur. Focus remains useful after refresh. |  |
| UX-05 | P1 | Sad | At 200% zoom and large system text try a long department and course name. Check breadcrumb, tile, badge, details and dropdown. | Content reflows. Full identity remains discoverable. Menu options, grades and controls stay readable and reachable. |  |
| UX-06 | P2 | Sad | Rotate a phone with an open keyboard and populated draft. Move among year, grade and challenge. | Values persist. Keyboard does not permanently conceal controls. Rotation does not submit or duplicate the form. |  |
| UX-07 | P2 | Sad | Try increased contrast and reduced motion. Change page and select a subject. | Text, focus, grade badges and disabled states remain distinguishable. Flag disorienting scrolling or motion that ignores preferences. |  |
| UX-08 | P1 | Sad | Throttle network and CPU on a large catalog. Toggle views and sort while reads finish. Inspect console. | The last choice wins, navigation responds and no hydration failure, uncaught exception or persistent spinner remains. |  |

## Privacy

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| POL-01 | P0 | Happy | Using the test public role, read a course and the three public average RPCs. Inspect returned field names only. | Course reads succeed. Summary gives course ID and mean. Stats gives verified value, count, mean, min, max and median. Recent gives grade, term, year and Toronto date only. |  |
| POL-02 | P0 | Sad | Check disposable database grants for anonymous and authenticated roles after lockdown. Review the migration tests with response bodies suppressed. | No public raw student table access, private quota data, direct submission RPC or legacy visit RPC access. Public reads still work. |  |
| POL-03 | P1 | Happy | For 51 rows request recent results with limit omitted, 0, 1, 50 and 51. | Lengths are 10, 1, 1, 50 and 50, newest first. No stable row ID, timestamp, IP, user agent or fingerprint appears. |  |
| POL-04 | P1 | Happy | Compare two fresh production-mode HTML responses and open a course with verification and test trackers enabled. | Distinct script nonces match each response policy. Framework and intended scripts run. Framing is denied, nosniff, HSTS, referrer and permissions policies are present and X-Powered-By is absent. |  |
| POL-05 | P0 | Sad | Review the test build’s browser configuration, network errors and sanitized logs after a failed submission. | No server credentials appear in the browser. Errors and logs omit submitted tokens and raw network identifiers. Report any exposure without copying the value. |  |

## Analytics

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| EVT-01 | P1 | Happy | Use a production-mode test build with valid test IDs. Visit home, subject, guide and detail via links and browser history. | GA4 and Clarity load once per document. Page views follow navigation once per page change. The session continues across client navigation. |  |
| EVT-02 | P1 | Happy | Type several characters in an empty subject search, clear and type again. Apply and clear a subject. | One course_search per transition to nonblank text with search_type subject. filter_courses records subject apply and clear once each. |  |
| EVT-03 | P1 | Happy | Change sort, view and page. Reselect the same choices. Open a course. | sort_courses, view_mode_change and pagination carry sort_method, view_mode and page_number only on changes. course_view includes course_level. |  |
| EVT-04 | P0 | Sad | Use distinctive synthetic input and inspect custom event parameters and a test replay. | Custom parameters omit search text, subject names, course identity, grades, tokens and personal identifiers. Form contents are masked in replay. Assess standard page URLs separately. |  |
| EVT-05 | P1 | Sad | Run development, then production-mode builds with missing or invalid IDs individually. Finally block each tracker in the browser. | Dev sends neither tracker. Each invalid ID disables its tracker independently. Browsing and test submission work when analytics is blocked. |  |

## Data models

| ID | Priority | Path | Steps | Expected result | Result |
| --- | --- | --- | --- | --- | --- |
| DBT-01 | P1 | Happy | Build dbt against a fresh analytics CI fixture. Compare submission volume by year and term. | Ten submissions total. Fall 2025 has 5 for 1 course, Winter 2026 has 4 for 2, Summer 2026 has 1 for 1. Term sort keys are 3, 1 and 2 respectively. |  |
| DBT-02 | P1 | Happy | Compare course grade quality against the CI rows at the default minimum of five. | CS 1026 has 6 submissions, mean 79.58, median 79.25, range 74–86. CS 1027 and MATH 1600 have counts 3 and 1 with masked grade statistics. |  |
| DBT-03 | P1 | Happy | Compare department overview with course and submission counts. | Computer Science has 2 courses and 9 submissions with mean 77.11. Mathematics has 1 course and 1 submission with masked grade aggregates. |  |
| DBT-04 | P1 | Sad | In an isolated copy test courses and departments with 0, 4 and 5 submissions, including a course with no matches. | Counts survive left joins. Course statuses are no_submissions, insufficient and sufficient. Grade aggregates are null below five and available at five. |  |
| DBT-05 | P1 | Sad | In separate disposable analytics fixtures introduce an out-of-range grade, year 1999 and unsupported term. Run dbt build after each. | The relevant data test fails visibly. Restoring clean data returns a passing build. |  |
| DBT-06 | P1 | Happy | Generate dbt docs. Check reporting access and mart columns against the analytics guide. | Models and lineage resolve. The reporting role reads aggregate marts only. No individual submission identifiers or raw network data appear in marts. |  |

## Reference checks

Run `npm test` for the existing cache and request checks. Use `npm run lint`, `npm run build` and `npm run security:audit` for the release build. Track these separately from manual results.

- [Setup and environment](../README.md) · [Request and database controls](SECURITY.md) · [Tracker configuration](ANALYTICS.md)
- [Home](../src/app/page.tsx) · [Subjects](../src/app/subject/page.tsx) · [Course detail](../src/app/course/%5Bid%5D/page.tsx) · [Components](../src/app/components)
- [Catalog](../src/lib/course-catalog.ts) · [SQCT ranking](../src/lib/sqct.ts) · [Submission handler](../src/app/api/averages/route.ts) · [Database migrations](../supabase/migrations)
