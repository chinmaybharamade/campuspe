# CampusPe Pre-Production — API Test Report

**Base API URL:** `https://api-preprod.campuspe.com/api`  
**Web Origin:** `https://preprod-5927.campuspe.com`  
**Collection:** [`CampusPe_Preprod_API.postman_collection.json`](../postman/CampusPe_Preprod_API.postman_collection.json)  
**Automated Spec:** [`tests/05_api_validation.spec.js`](../tests/05_api_validation.spec.js)

---

## 1. Executive Summary

Non-destructive API testing was performed against the CampusPe pre-production backend (`api-preprod.campuspe.com`) and CloudFront/S3 frontend (`preprod-5927.campuspe.com`).

- **Authentication & Input Validation:** Strong schema validation (Zod-style `VALIDATION_ERROR` payloads with field-level `details`) and generic `401 INVALID_CREDENTIALS` responses prevent user enumeration.
- **Rate Limiting & Security Headers:** Backend enforces `RateLimit: "50-in-15min"` and Helmet security headers (`HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `COOP: same-origin`).
- **Bot Protection / Blocked Endpoints:** Public jobs API (`/api/jobs/live`) returns `403` to automated/headless clients (`"Automated access to CampusPe is not allowed. See https://www.campuspe.com/robots.txt"`). Authenticated endpoints (profile, resume upload, job application) are **Blocked** due to absence of pre-provisioned test credentials.

---

## 2. API Test Execution Results

| ID | Method & Endpoint | Scenario | Expected Status | Actual Status | Result | Notes |
|---|---|---|---|---|---|---|
| `TC-API-01` | `GET /api/auth/me` | Unauthenticated session check | `200` | `200` | **PASS** | Returns `{"data":{"user":null}}` + `RateLimit` & `nosniff` headers |
| `TC-API-02` | `POST /api/auth/login` | Empty JSON body `{}` | `400` | `400` | **PASS** | `VALIDATION_ERROR` with `email` & `password` details |
| `TC-API-03` | `POST /api/auth/login` | Invalid email format (`not-an-email`) | `400` | `400` | **PASS** | `VALIDATION_ERROR`: `"Enter a valid email address."` |
| `TC-API-04` | `POST /api/auth/login` | Non-existent credentials | `401` | `401` | **PASS** | `INVALID_CREDENTIALS`: `"Email or password is incorrect."` |
| `TC-API-05` | `GET https://preprod-5927.campuspe.com/` | Frontend security headers | `200` | `200` | **PASS** | `X-Frame-Options: DENY`, `HSTS`, `nosniff`, `CSP` present |
| `TC-API-06` | `GET /api/jobs/live?country=india&sort=recommended&limit=20&offset=0` | Live job feed via automated client | `200` | `403` | **BLOCKED / FAIL** | Bot-protection blocks automated UA (`BUG-003`) |
| `TC-API-07` | `POST /api/jobs/live/track` | Job analytics tracking via automated client | `200`/`204` | `403` | **BLOCKED** | Same bot-protection 403 on automated UA (`BUG-003`) |
| `TC-API-08` | Authenticated User / Resume / Apply APIs | Role-protected CRUD & RBAC | `200`/`403` | N/A | **BLOCKED** | No pre-provisioned authorized test accounts provided |

---

## 3. Security & Header Observations

1. **Frontend (`preprod-5927.campuspe.com`):**
   - `Strict-Transport-Security: max-age=31536000`
   - `X-Frame-Options: DENY`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), geolocation=(), payment=(), usb=(), microphone=(self)`
   - `Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me https://api.whatsapp.com`
   - **Recommendation (`BUG-008`):** Add `default-src 'self'` and explicit `script-src` / `connect-src` directives to CSP to mitigate XSS risk.
2. **Backend (`api-preprod.campuspe.com`):**
   - `X-Robots-Tag: noindex, nofollow`
   - `RateLimit: "50-in-15min"` (verified on `/api/auth/me`)
   - Clean JSON error envelope without stack traces or internal DB details.
