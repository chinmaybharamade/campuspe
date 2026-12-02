# CampusPe Pre-Production — Test Cases & Execution Results

**Environment:** `https://preprod-5927.campuspe.com/` (Chromium Desktop `1440×900` & Mobile `375×812`)  
**Execution Summary:** **26 Total Test Cases** — **15 Passed**, **6 Failed (Defects Logged)**, **5 Blocked**

---

## 1. Functional, E2E, Negative & Boundary Test Cases

| ID | Category | Test Case Title | Type | Steps | Expected Result | Actual Result | Status | Defect / Note |
|---|---|---|---|---|---|---|---|---|
| `TC-01` | Landing | Landing page loads with HTTP 200 & zero console errors | Smoke / Positive | Navigate to `/` and wait for `networkidle` | HTTP 200, title `"CampusPe — Jobs, internships and colleges in India"`, `h1` = `"Connect 10X Faster."`, 0 console errors | HTTP 200, expected title & `h1`, 0 console errors | **PASS** | Automated (`TC-AUTO-01`) |
| `TC-02` | Landing | Hero & role CTAs route to `/jobs` and `/coming-soon/college` | Positive / E2E | Click `Explore opportunities`; return home and click `Join Waitlist` | Navigates to `/jobs` (`Job Search`) and `/coming-soon/college` (`CampusPe for College`) | Both client-side navigations succeed | **PASS** | Automated (`TC-AUTO-02`) |
| `TC-03` | Landing | All images on landing page load cleanly | Functional | Audit all `<img>` tags for `complete && naturalWidth > 0` | Zero broken images | `assets/iPhone%2012%20Pro.webp` fails (`naturalWidth: 0`) | **FAIL** | `BUG-004` (`TC-AUTO-03`) |
| `TC-04` | Footer | Footer & app store links navigate to valid destinations | Functional | Inspect all `<a>` links in footer and download section | Valid routes/URLs for all listed items | 15+ links use dead `href="#"`; `Privacy Policy` points to prod; LinkedIn slug typo `campupe-official` | **FAIL** | `BUG-005`, `BUG-006` |
| `TC-05` | Auth | Sign In submit button disabled when fields empty | Boundary / Negative | Open `Sign In` modal; inspect submit button state | Submit button disabled until valid email + password entered | `button[type="submit"].si-primary` is disabled | **PASS** | Automated (`TC-AUTO-04`) |
| `TC-06` | Auth | Sign In submit disabled for invalid email + short password | Negative | Enter `invalid-email` and `123` | Submit button remains disabled | Submit button remains disabled | **PASS** | Automated (`TC-AUTO-04`) |
| `TC-07` | Auth | Sign In with wrong credentials shows error without enumeration | Negative | Enter `qa-nonexistent@campuspe.test` + `WrongPassword123!` and submit | HTTP 401; UI displays `"Email or password is incorrect."` | Displays `"Email or password is incorrect."` | **PASS** | Automated (`TC-AUTO-04`) |
| `TC-08` | Auth | Forgot Password flow opens from Sign In | Positive | Click `Forgot password?` inside Sign In modal | Displays `"Reset Password"`, 6-digit code prompt, `Send Code` button | Renders Reset Password modal cleanly | **PASS** | Automated (`TC-AUTO-05`) |
| `TC-09` | Auth | Sign Up role selector displays all 3 roles & routes correctly | Positive / E2E | Click `Sign Up`; test `Candidate`, `I Represent a College`, `I’m Hiring` | Candidate opens registration form; College -> `/coming-soon/college`; Hiring -> `/coming-soon/company` | All 3 role flows behave as expected | **PASS** | Automated (`TC-AUTO-06`) |
| `TC-10` | Auth | Candidate registration submit disabled with invalid phone/email/unchecked terms | Negative / Boundary | Fill 5-digit phone, invalid email, 3-char password, unchecked Terms | `Create Account` button stays disabled | `Create Account` button stays disabled | **PASS** | Verified via Playwright |
| `TC-11` | Routing | Direct URL / refresh on `/coming-soon/college` & `/coming-soon/company` | Functional / Edge | Open `/coming-soon/college` directly in browser | HTTP 200 SPA fallback renders Coming Soon page | Server returns HTTP 404 blank white screen | **FAIL** | `BUG-001` (`TC-AUTO-07`) |
| `TC-12` | Routing | Unknown route renders user-friendly 404 page | Negative / Edge | Navigate to `/non-existent-route-qa-check` | HTTP 404 with branded error page & Home link | HTTP 404 completely blank `<body>` | **FAIL** | `BUG-002` (`TC-AUTO-08`) |
| `TC-13` | Jobs | `/jobs` page renders search bar and filter controls | Positive | Navigate to `/jobs` | `Job Search` heading, Location & AI search inputs, Job Type/Work Mode/Sort filters | All UI controls render cleanly | **PASS** | Automated (`TC-AUTO-09`) |
| `TC-14` | Jobs | `/jobs` live job feed & `/explore/internships`, `/explore/full-time-jobs` | Functional / E2E | Load `/jobs`, `/explore/internships`, `/explore/full-time-jobs` | Live job listings load (`200 OK`) | Automated Chromium receives HTTP `403` (`robots.txt` block), showing `"0 available jobs"` | **BLOCKED / FAIL** | `BUG-003` |
| `TC-15` | Compatibility | Desktop (`1440×900`) & Mobile (`375×812`) layout + mobile menu | UI / Responsive | Check horizontal overflow on desktop & mobile; open mobile menu | Zero horizontal overflow; mobile drawer opens with `Sign In` | `scrollWidth === innerWidth` on both; mobile menu works | **PASS** | Automated (`TC-AUTO-10`) |
| `TC-16` | Performance | Landing page TTFB < 1000ms and full Load < 5000ms | Non-Functional | Measure `navigation` timing entries on `/` | `TTFB < 1000ms`, `loadTime < 5000ms` | `TTFB` = `57ms` (Pass), cold `loadTime` = `5442.7ms` (Fail on cold run; `468ms` warm) | **FAIL** | Automated (`TC-AUTO-11`) |
| `TC-17` | Accessibility | Semantic headings & image `alt` attributes on landing page | A11y (WCAG) | Audit `h1-h3` text and `img[alt]` attributes | No empty headings; meaningful `alt` text on informative images | 9 empty `H2`/`H3` tags; 26+ images with `alt=""` (incl. partner logos) | **FAIL** | `BUG-007` (`TC-AUTO-12`) |
| `TC-18` | API | `GET /api/auth/me` unauthenticated state & security headers | API / Positive | Send `GET` to `/api/auth/me` | HTTP 200 `{"data":{"user":null}}`, `RateLimit` & `nosniff` headers | Matches expected response & headers | **PASS** | Automated (`TC-API-01`) |
| `TC-19` | API | `POST /api/auth/login` empty payload validation | API / Negative | Send `POST {}` to `/api/auth/login` | HTTP 400 `VALIDATION_ERROR` with `details` | Returns HTTP 400 `VALIDATION_ERROR` | **PASS** | Automated (`TC-API-02`) |
| `TC-20` | API | `POST /api/auth/login` invalid email format | API / Negative | Send `{"email":"not-an-email","password":"Password123!"}` | HTTP 400 `VALIDATION_ERROR` | Returns HTTP 400 `"Enter a valid email address."` | **PASS** | Automated (`TC-API-03`) |
| `TC-21` | API | `POST /api/auth/login` wrong credentials | API / Negative | Send non-existent email + password | HTTP 401 `INVALID_CREDENTIALS` | Returns HTTP 401 `INVALID_CREDENTIALS` | **PASS** | Automated (`TC-API-04`) |
| `TC-22` | Security | Frontend HTTP security headers on `/` | Security | Inspect response headers of `https://preprod-5927.campuspe.com/` | `HSTS`, `X-Frame-Options: DENY`, `nosniff`, `CSP` present | All present (note: CSP omits `default-src`/`script-src`) | **PASS** | Automated (`TC-API-05`), see `BUG-008` |

---

## 2. Blocked Test Cases (With Justification)

| ID | Feature / Area | Reason Blocked |
|---|---|---|
| `TC-23` | Authenticated Candidate Login, Session Persistence & Logout | No pre-provisioned authorized Candidate test account provided; assignment prohibits creating unauthorized/spam accounts. |
| `TC-24` | Candidate Resume Upload & AI Job Matching Accuracy | Requires authenticated Candidate session + live `/api/jobs/live` access. |
| `TC-25` | Candidate Job Application & Application Tracker | Assignment explicitly prohibits submitting actual job applications; Application Tracker link is `href="#"`. |
| `TC-26` | College & Employer Dashboards (Post Job, Admissions, Fee, Placements) | Features marked *"Coming Soon"* in pre-prod; role selection routes to waitlist pages (`/coming-soon/college`, `/coming-soon/company`). |
