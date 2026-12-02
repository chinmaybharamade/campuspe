# CampusPe — Software Testing Internship Assignment

Independent QA evaluation, automated Playwright test suite, API validation, Postman collection, defect reports with screenshot evidence, and release readiness assessment for the **CampusPe Pre-Production Platform**.

- **Web Environment:** `https://preprod-5927.campuspe.com/` (React SPA hosted on AWS S3 + CloudFront)
- **API Environment:** `https://api-preprod.campuspe.com/api` (Node/Express with Zod validation & Helmet)
- **Testing Constraints Followed:** Non-destructive testing only; no unauthorized account creation, intrusive scanning, load testing, or real job applications; unavailable/unauthenticated modules marked **Blocked** with justification.

---

## 1. Repository Structure

```text
campuspe/
├── docs/
│   ├── 01_Test_Plan.md                  # Scope, test strategy, risks, entry & exit criteria
│   ├── 02_Test_Cases_and_Execution.md   # 26 test cases (Positive, Negative, Boundary, Edge, E2E, API, A11y)
│   ├── 03_Bug_Report.md                 # 8 verified defects (BUG-001 to BUG-008) with repro steps & impact
│   ├── 04_API_Test_Report.md            # API validation results, rate-limit & security header analysis
│   ├── 05_UI_UX_and_Compatibility.md    # Desktop/Mobile responsiveness, WCAG 2.1 audit & performance metrics
│   ├── 06_Final_QA_Summary.md           # Executive summary, blocked areas & release recommendation
│   └── CampusPe_QA_Workbook.xlsx        # Multi-sheet Excel workbook (Summary, Test Cases, Bug Report, API Tests)
├── postman/
│   └── CampusPe_Preprod_API.postman_collection.json  # Importable Postman v2.1 API test collection
├── tests/
│   ├── 01_landing_and_navigation.spec.js             # Landing page smoke, CTA routing & broken image audit
│   ├── 02_auth_and_roles.spec.js                     # Sign In validation, Forgot Password & Sign Up role routing
│   ├── 03_routing_and_404.spec.js                    # Direct URL SPA fallback, 404 handling & /jobs UI
│   ├── 04_responsive_and_a11y.spec.js                # Desktop/Mobile overflow, mobile menu, perf & empty headings
│   └── 05_api_validation.spec.js                     # Auth API validation, rate limits & security headers
├── evidence/                            # Captured PNG screenshots of pages, flows, and defects
├── playwright-report/                   # Generated interactive HTML report (after running tests)
├── test-results/                        # Generated JSON results & failure screenshots/traces
├── playwright.config.js                 # Playwright runner configuration (Chromium, reporters, timeouts)
├── package.json                         # Project dependencies & npm scripts
├── .gitignore                           # Excludes node_modules/, test-results/, playwright-report/
└── README.md                            # This file
```

---

## 2. Prerequisites & Setup

### System Requirements
- **Node.js:** v18 or higher (verified on `v26.13.0`)
- **npm:** v9 or higher (verified on `11.20.0`)
- **Postman** *(optional, to run the API collection in Postman UI)*

### Installation Steps
1. **Clone or extract** this project directory and open a terminal in the root folder (`campuspe/`).
2. **Install Node dependencies:**
   ```bash
   npm install
   ```
3. **Install Playwright Chromium browser binaries:**
   ```bash
   npx playwright install chromium
   ```

---

## 3. How to Run the Tests

### Run the Full Automated Suite (17 Tests)
Executes all 5 Playwright spec files (UI, Auth, Routing, Responsive/A11y, Performance, and API) and generates HTML + JSON reports:
```bash
npm test
```

### Run Specific Suites
```bash
# Run only UI, Routing, Accessibility & Performance specs (tests 01–04)
npm run test:ui

# Run only API & Security Header validation spec (test 05)
npm run test:api

# Run a single spec file
npx playwright test tests/02_auth_and_roles.spec.js

# Run a single test by title
npx playwright test -g "TC-AUTO-04"

# Run in headed mode (watch the browser execute)
npx playwright test --headed
```

### View the Interactive HTML Report
After running `npm test`, open the Playwright HTML report in your browser:
```bash
npm run report
```
The raw machine-readable JSON output is also saved to `test-results/results.json`.

### Run the Postman API Collection
1. Open **Postman** and click **Import**.
2. Select `postman/CampusPe_Preprod_API.postman_collection.json`.
3. Click **Run collection** (uses `https://api-preprod.campuspe.com/api` and `https://preprod-5927.campuspe.com` via collection variables).

---

## 4. Test Coverage & Execution Summary

### Overall QA Coverage (26 Test Cases)
| Category | Count | Details |
|---|---|---|
| **Passed** | **15** | Smoke, CTA routing, Sign In/Forgot Password/Sign Up validation, `/jobs` UI shell, Desktop & Mobile overflow, API `200`/`400`/`401` validation, Security headers |
| **Failed (Defects Logged)** | **6** | Broken app image (`BUG-004`), Dead footer links (`BUG-005`/`006`), Direct-load 404 (`BUG-001`), Blank 404 page (`BUG-002`), Empty DOM headings (`BUG-007`), Cold-load `>5s` budget |
| **Blocked** | **5** | Automated `/api/jobs/live` (`BUG-003`), Authenticated Candidate Login/Profile/Resume/Apply (no pre-provisioned test accounts & live applications prohibited), College & Employer Dashboards (*Coming Soon*) |

### Automated Playwright Suite Breakdown (`12 Passed / 5 Failed`)
> **Note on the 5 Failing Automated Tests:** These tests are intentionally written as regression assertions against observed defects so CI catches them until fixed:
- `TC-AUTO-03` (`tests/01_landing_and_navigation.spec.js`) — Fails because `assets/iPhone%2012%20Pro.webp` fails to load (`naturalWidth: 0`) (**BUG-004**).
- `TC-AUTO-07` (`tests/03_routing_and_404.spec.js`) — Fails because direct navigation/refresh on `/coming-soon/college` returns `HTTP 404` instead of `200` SPA fallback (**BUG-001**).
- `TC-AUTO-08` (`tests/03_routing_and_404.spec.js`) — Fails because unknown routes render a completely blank `<body>` on `HTTP 404` (**BUG-002**).
- `TC-AUTO-11` (`tests/04_responsive_and_a11y.spec.js`) — Fails when cold-cache full `load` exceeds `5000 ms` (`5442.7 ms` observed; warm cache is `468 ms`, `TTFB` is `57 ms`).
- `TC-AUTO-12` (`tests/04_responsive_and_a11y.spec.js`) — Fails because 9 empty `<h2>`/`<h3>` elements exist in the landing page DOM (**BUG-007**).

---

## 5. Key Defects Found

| Bug ID | Severity | Priority | Summary |
|---|---|---|---|
| **BUG-001** | High | P1 | Direct URL load or page refresh on `/coming-soon/college` & `/coming-soon/company` returns `HTTP 404` blank page (missing S3/CloudFront SPA rewrite) |
| **BUG-002** | High | P1 | Unknown routes return a completely blank `HTTP 404` page with no error message or Home link |
| **BUG-003** | High | P1 (QA) | Bot-protection blocks automated/headless access to `/api/jobs/live` & `/explore/*` with `HTTP 403` (`robots.txt`), preventing automated E2E job feed verification |
| **BUG-004** | Medium | P2 | Broken image asset (`assets/iPhone%2012%20Pro.webp`) in the Download App section (`naturalWidth: 0`) |
| **BUG-005** | Medium | P2 | 17 dead placeholder links (`href="#"`) in Footer and App Store badges silently jump to top of page |
| **BUG-006** | Low | P3 | Footer `Privacy Policy` points to production (`www.campuspe.com/privacy`); LinkedIn slug has typo (`campupe-official`) |
| **BUG-007** | Medium | P2 | WCAG 2.1 A11y issues: 9 empty `<h2>`/`<h3>` tags, 26+ images with `alt=""` (incl. partner logos), and unlabeled icon-only social links |
| **BUG-008** | Low | P3 | `Content-Security-Policy` header omits `default-src` and `script-src` directives |

Full reproduction steps, user impact, and screenshot references are documented in [docs/03_Bug_Report.md](docs/03_Bug_Report.md) and [docs/CampusPe_QA_Workbook.xlsx](docs/CampusPe_QA_Workbook.xlsx).

---

## 6. Release Readiness Recommendation

**Recommendation: CONDITIONAL NO-GO for Full Public Release**

Core landing page performance (warm cache), authentication modal validation, API error handling (`400`/`401`), rate limiting (`50-in-15min`), and responsive layout (`1440px` & `375px`) are solid. However, **P1 SPA routing/404 handling (`BUG-001`, `BUG-002`), the broken showcase image (`BUG-004`), dead footer links (`BUG-005`), and accessibility gaps (`BUG-007`)** should be resolved prior to production release, alongside provisioning QA test accounts and a pre-prod automation allowlist (`BUG-003`) for full CI regression coverage.
