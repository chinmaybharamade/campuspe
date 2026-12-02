# CampusPe Pre-Production — Bug Report

**Environment:** `https://preprod-5927.campuspe.com/` & `https://api-preprod.campuspe.com/api`  
**Browser:** Chromium 159 (Playwright) — Desktop (`1440×900`) & Mobile (`375×812`)  
**Total Defects Logged:** 8 (3 High, 3 Medium, 2 Low)

---

### BUG-001: Direct URL Load or Page Refresh on `/coming-soon/*` Routes Returns HTTP 404 Blank Page
- **Severity:** High | **Priority:** P1
- **Environment:** `https://preprod-5927.campuspe.com/coming-soon/college`, `/coming-soon/company`
- **Steps to Reproduce:**
  1. Navigate to `https://preprod-5927.campuspe.com/` and click `Join Waitlist` (client-side navigation works and shows `/coming-soon/college`).
  2. Press browser **Refresh (F5)** or open `https://preprod-5927.campuspe.com/coming-soon/college` directly in a new tab.
- **Expected Result:** Server/CDN (S3 + CloudFront) rewrites SPA routes to `index.html` with `HTTP 200` so the Coming Soon page renders.
- **Actual Result:** Server returns `HTTP 404` with a completely blank white screen.
- **User Impact:** Any user refreshing the waitlist page or opening a shared link lands on a broken blank page.
- **Evidence:** [`route_coming_soon_college.png`](../evidence/route_coming_soon_college.png), Automated test `TC-AUTO-07`.

---

### BUG-002: Unknown Routes Return a Completely Blank 404 Page Without Error UI or Navigation
- **Severity:** High | **Priority:** P1
- **Environment:** `https://preprod-5927.campuspe.com/<any-invalid-route>`
- **Steps to Reproduce:**
  1. Navigate to `https://preprod-5927.campuspe.com/non-existent-route-404-test`.
- **Expected Result:** A branded 404 Not Found page explaining the page doesn't exist with a CTA to return to Home (`/`) or Jobs (`/jobs`).
- **Actual Result:** `HTTP 404` with empty `<title>` and empty `<body>` (`innerText.length === 0`).
- **User Impact:** Users hitting mistyped or outdated URLs see a dead white screen with no recovery path.
- **Evidence:** [`route_non_existent_route_404_test.png`](../evidence/route_non_existent_route_404_test.png), Automated test `TC-AUTO-08`.

---

### BUG-003: Bot Protection Blocks Automated/Headless Access to `/api/jobs/live` and `/explore/*` with HTTP 403
- **Severity:** High | **Priority:** P1 (for QA/Pre-prod)
- **Environment:** `https://preprod-5927.campuspe.com/jobs`, `/explore/internships`, `/explore/full-time-jobs`, `https://api-preprod.campuspe.com/api/jobs/live`
- **Steps to Reproduce:**
  1. Open `/jobs` or `/explore/internships` in Playwright/Chromium headless.
  2. Observe network response for `GET /api/jobs/live?country=india&sort=recommended&limit=20&offset=0`.
- **Expected Result:** Pre-prod environment allows authorized QA automation (or provides a test-env header/allowlist) to load job listings.
- **Actual Result:** Returns `HTTP 403`: `"Automated access to CampusPe is not allowed. See https://www.campuspe.com/robots.txt"`, causing `/jobs` to show `"0 available jobs"` and `"We couldn't load jobs right now"`.
- **User Impact:** Blocks automated E2E regression testing of job search, filtering, and job detail flows in pre-production.
- **Evidence:** [`07_jobs_page.png`](../evidence/07_jobs_page.png), [`route_explore_internships.png`](../evidence/route_explore_internships.png).

---

### BUG-004: Broken Image Asset (`iPhone 12 Pro.webp`) on Landing Page
- **Severity:** Medium | **Priority:** P2
- **Environment:** `https://preprod-5927.campuspe.com/`
- **Steps to Reproduce:**
  1. Load `https://preprod-5927.campuspe.com/`.
  2. Scroll to the mobile app / "Download App Now" section and inspect `img[alt="CampusPe mobile app on two phones"]`.
- **Expected Result:** Image `https://preprod-5927.campuspe.com/assets/iPhone%2012%20Pro.webp` loads with `complete === true` and `naturalWidth > 0`.
- **Actual Result:** Image fails to load (`complete === false`, `naturalWidth === 0`).
- **User Impact:** Broken/missing visual in the app showcase section degrades brand polish and trust.
- **Evidence:** Automated test `TC-AUTO-03` failure output.

---

### BUG-005: 15+ Dead Placeholder Links (`href="#"`) in Footer and App Download Section
- **Severity:** Medium | **Priority:** P2
- **Environment:** `https://preprod-5927.campuspe.com/` (Footer & Download section)
- **Steps to Reproduce:**
  1. Scroll to the Download section and Footer.
  2. Click `Part-time & Gig`, `Application Tracker`, `Admissions`, `Fee Collection`, `Placements`, `About Us`, `Blogs`, `Careers`, `Refund & Cancellation Policy`, `Cookie Policy`, `Grievance Redressal`, `Job & Internship Disclaimer`, `View all policies →`, `Twitter`, `Facebook`, `Google Play`, or `App Store`.
- **Expected Result:** Links either route to valid pages/coming-soon notices or are clearly disabled/non-clickable badges.
- **Actual Result:** All 17 links point to `href="#"`, silently scrolling the user back to the top of the page.
- **User Impact:** Confusing UX; users expecting policy documents or feature pages are jumped to the top of the landing page.

---

### BUG-006: Footer `Privacy Policy` Points to Production Domain & LinkedIn Slug Has Typo
- **Severity:** Low | **Priority:** P3
- **Environment:** `https://preprod-5927.campuspe.com/` (Footer)
- **Steps to Reproduce:**
  1. Inspect `Privacy Policy` and `LinkedIn` links in the footer.
- **Expected Result:** `Privacy Policy` uses environment-relative path (`/privacy`); LinkedIn URL uses correct company slug.
- **Actual Result:** `Privacy Policy` hardcodes `https://www.campuspe.com/privacy`; LinkedIn points to `https://in.linkedin.com/company/campupe-official` (missing `s` in `campuspe`).
- **User Impact:** Pre-prod testing of privacy policy leaves pre-prod environment; potential broken social link if slug is unintentional.

---

### BUG-007: Accessibility (WCAG 2.1) Issues — Empty Headings, Missing `alt` Text, and Unlabeled Icon Links
- **Severity:** Medium | **Priority:** P2
- **Environment:** `https://preprod-5927.campuspe.com/`
- **Steps to Reproduce:**
  1. Run DOM accessibility audit on `/`.
- **Expected Result:** Headings contain descriptive text; informative images (partner logos, app previews) have descriptive `alt` text; icon-only social links have `aria-label`.
- **Actual Result:** 9 empty `<h2>`/`<h3>` elements in DOM; 26+ images have `alt=""` (including `partner-talentspotify.png`, `partner-radiant.png`, `partner-dpiit.png`); social links have empty text.
- **User Impact:** Screen reader users cannot navigate headings cleanly or identify partner logos and social media links.
- **Evidence:** Automated test `TC-AUTO-12`.

---

### BUG-008: Content Security Policy (CSP) Omits `default-src` and `script-src` Directives
- **Severity:** Low | **Priority:** P3
- **Environment:** `https://preprod-5927.campuspe.com/` HTTP response headers
- **Steps to Reproduce:**
  1. Inspect `content-security-policy` header on `GET https://preprod-5927.campuspe.com/`.
- **Expected Result:** CSP includes `default-src 'self'` and explicit `script-src` / `connect-src` restrictions.
- **Actual Result:** CSP only sets `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me https://api.whatsapp.com`.
- **User Impact:** Reduced defense-in-depth against XSS script injection.
