# CampusPe Pre-Production — Master Test Plan

**Project:** CampusPe Web Platform (`https://preprod-5927.campuspe.com/`)  
**API Environment:** `https://api-preprod.campuspe.com/api`  
**Prepared By:** QA Engineering Candidate  
**Date:** 2 December 2026  

---

## 1. Objective & Scope

Evaluate the CampusPe pre-production platform independently to validate core user journeys, identify functional/UI/UX/accessibility/API defects, document blocked capabilities, and provide an actionable production-readiness recommendation.

### 1.1 In-Scope Modules
- **Landing Page & Marketing Funnel:** Hero section, role cards (`College`, `I'm Looking for a Job`, `I'm Hiring`), opportunity feed preview, resume/JD upload previews, app showcase, and footer navigation.
- **Navigation & SPA Routing:** Client-side route transitions, direct URL loads, page refreshes, and 404 error handling.
- **Authentication & Role Onboarding:** Sign In modal (validation, error handling, Forgot Password), Sign Up role selector (`Candidate`, `I Represent a College`, `I'm Hiring`), and Google OAuth entry point.
- **Job Search UI (`/jobs`):** Filter controls (`Job Type`, `India`/`Worldwide`, `Work Mode`, `Experience`, `Sort By`), search inputs (`Location`, `Ask CampusPe anything...`), and error/empty state handling.
- **API & Security Headers:** Unauthenticated session endpoint (`/api/auth/me`), login validation (`/api/auth/login`), rate limiting, and HTTP security headers.
- **UI/UX, Accessibility & Responsiveness:** Desktop (`1440×900`) and Mobile (`375×812`) viewports, semantic HTML, image `alt` attributes, and page load performance.

### 1.2 Out-of-Scope / Blocked Modules
- **College Portal & Employer Portal:** Marked *"Coming Soon"* in pre-production (`/coming-soon/college`, `/coming-soon/company`).
- **Authenticated Candidate Workflows (Profile, Resume Upload, Job Apply, Application Tracker):** Blocked due to no pre-provisioned authorized test accounts (per assignment rules, no spam/synthetic account creation or unauthorized access was performed).
- **Live Job Feed Data (`/api/jobs/live`):** Blocked in headless/automated Chromium sessions due to server-side `403` bot-protection (`robots.txt` enforcement).
- **Destructive / High-Volume Load Testing & Live Job Applications:** Explicitly prohibited by assignment instructions.

---

## 2. Test Strategy & Types

| Test Type | Approach | Tools |
|---|---|---|
| **Smoke & Functional Testing** | Verify critical landing flows, CTAs, modals, forms, and routing | Playwright + Manual Chromium |
| **Exploratory Testing** | Unscripted inspection of edge cases, footer links, direct URLs, and 404s | Chromium + DevTools |
| **API & Integration Testing** | Validate HTTP status codes, Zod error schemas, headers, and rate limits | Playwright `request` + Postman |
| **Authentication & Access Control** | Validate empty/invalid/wrong-credential states and role routing | Playwright + Manual |
| **UI/UX, A11y & Compatibility** | Check broken assets, `alt` tags, headings, desktop/mobile overflow, and timings | Playwright DOM Audits |
| **Regression Automation** | 17 automated tests across 5 spec files with HTML & JSON reporting | `@playwright/test` |

---

## 3. Entry & Exit Criteria

- **Entry Criteria:** Pre-production URL (`https://preprod-5927.campuspe.com/`) is reachable (`HTTP 200`), Playwright + Chromium installed, non-destructive test data prepared.
- **Exit Criteria:** All planned in-scope test cases executed; all blocked features documented with root cause; all defects logged with reproduction steps and screenshot evidence; automated suite executed with final HTML/JSON report.

---

## 4. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Bot-protection (`403`) on `/api/jobs/live` & `/explore/*` | Blocks automated job-list verification | Documented as `BUG-003` / Blocked; UI shell & filters still verified |
| No pre-provisioned test credentials | Blocks post-login RBAC & dashboard testing | Documented as Blocked; validated unauthenticated & negative auth paths |
| Pre-prod cold-cache latency | Occasional `>5s` full page load | Captured exact `TTFB` (`57 ms`) vs cold `loadTime` (`5442 ms`) |
