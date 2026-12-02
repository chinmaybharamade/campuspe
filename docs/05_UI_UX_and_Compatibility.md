# CampusPe Pre-Production — UI/UX, Accessibility & Compatibility Report

**Environment:** `https://preprod-5927.campuspe.com/`  
**Viewports Tested:** Desktop (`1440×900`) & Mobile (`375×812`)  

---

## 1. Responsive Design & Layout
- **Desktop (`1440×900`):** Clean visual hierarchy, zero horizontal overflow (`scrollWidth = 1440 === innerWidth = 1440`), crisp typography, and clear role cards (`College`, `I'm Looking for a Job`, `I'm Hiring`).
- **Mobile (`375×812`):** Zero horizontal overflow (`scrollWidth = 375 === innerWidth = 375`). Mobile hamburger menu (`Open menu`) renders cleanly and exposes navigation + `Sign In` / `Sign Up` actions.
- **Job Search (`/jobs`):** Filter pills (`All Types`, `Full-Time`, `Part-Time`, `Internship`, `India`, `Worldwide`, `Work Mode`, `Experience`, `Sort By`) and search inputs (`Location`, `Ask CampusPe anything...`) render without layout breakage.

---

## 2. UI/UX Findings
1. **Broken App Showcase Image (`BUG-004`):** `assets/iPhone%2012%20Pro.webp` fails to load (`naturalWidth: 0`), leaving a missing image in the "Download App Now" section.
2. **Dead Placeholder Links (`BUG-005`):** 17 footer and store-badge links use `href="#"`, causing an unexpected scroll-to-top jump when clicked. Using disabled badges or a toast ("Coming Soon") would prevent user confusion.
3. **Blank 404 & Refresh Failures (`BUG-001`, `BUG-002`):** Refreshing `/coming-soon/college` or visiting an unknown URL produces an unstyled blank white page.
4. **Inconsistent Copy / Typo (`BUG-006`):** LinkedIn link uses `campupe-official` (missing `s`).

---

## 3. Accessibility (WCAG 2.1 AA) Audit
- **Empty Headings (`BUG-007`):** 9 empty `<h2>` / `<h3>` elements exist in the landing page DOM, which confuses screen reader heading navigation.
- **Missing `alt` Attributes (`BUG-007`):** 26+ `<img>` tags have `alt=""`, including informative partner logos (`TalentSpotify`, `Radiant`, `DPIIT`) and mobile app interface screens.
- **Unlabeled Icon Links:** Footer social media links render icon-only anchors without visible text or `aria-label`.
- **Form Usability (Positive):** `Sign In` and `Candidate Sign Up` modals disable submit buttons until required fields are valid, and display clear inline error messages (`"Email or password is incorrect."`).

---

## 4. Performance Observations
- **Warm Cache:** `TTFB = 57 ms`, `DOMContentLoaded = 467 ms`, `Load = 468 ms`, `FCP = 676 ms` (36 resources, `732 KB` total transfer, main JS bundle `main-BFI5YBDI.js` = `316 KB`).
- **Cold Cache (`TC-AUTO-11`):** Full `load` event reached `5,442.7 ms` in one run, slightly exceeding the `5,000 ms` budget. Deferring non-critical below-the-fold images (`loading="lazy"`) and optimizing hero/app assets will improve cold-load LCP.
