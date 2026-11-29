# QA Audit Report — JSD Portfolio

**Date:** 2026-11-29  
**Auditor:** Senior QA/Full-Stack Engineer  
**Application Type:** Static Portfolio Website (React + Vite) + FastAPI Backend  
**Frontend Deploy:** Firebase Hosting  
**Backend Deploy:** Render (Python FastAPI)  
**Status:** 🔴 **CRITICAL ISSUES FOUND — DO NOT LAUNCH**

---

## Executive Summary

This is a **static portfolio website** with a minimal FastAPI backend for:
- Contact form submission (email via SMTP)
- Visitor geo-tracking (stored in local JSON file)
- Owner asset upload (profile photo / resume) — **NOT IMPLEMENTED IN BACKEND**

**The second user request assumed a full-stack app with auth/payments/database — those features do not exist.** This audit covers what *actually* exists.

---

## 🔴 CRITICAL ISSUES (Block Launch)

### 1. **Missing Backend Endpoint: `/api/assets/upload`**
- **File:** `frontend/src/components/portfolio/OwnerUpload.jsx` (lines 61-65)
- **Issue:** Frontend calls `POST ${API}/assets/upload` but `backend/server.py` has **no such route**
- **Impact:** Owner cannot update profile photo or resume — feature completely broken
- **Fix Required:** Implement `/api/assets/upload` in `server.py` with:
  - PIN validation (from `UPLOAD_PIN` env var)
  - File type validation (images: jpeg/png/webp, PDF for resume)
  - File size limits (2MB photo, 5MB resume)
  - Secure file storage (local filesystem or cloud bucket)
  - Return new asset URLs

### 2. **No Content Security Policy (CSP) Headers**
- **Files:** `backend/server.py`, `firebase.json`
- **Issue:** No CSP headers on frontend or backend — vulnerable to XSS via:
  - Contact form message reflection (if ever displayed)
  - Owner upload filenames
  - Third-party scripts (Google Fonts, ip-api.com)
- **Fix Required:** Add CSP headers in `firebase.json` and FastAPI middleware

### 3. **SMTP Credentials Exposed in `.env.example`**
- **File:** `backend/.env.example` (line 13)
- **Issue:** Real email `johndagooc2@gmail.com` committed as example
- **Risk:** Credential stuffing, phishing, account enumeration
- **Fix:** Use placeholder `your-email@gmail.com`

### 4. **Owner Upload PIN in `.env.example`**
- **File:** `backend/.env.example` (line 18)
- **Issue:** `UPLOAD_PIN=jsd-owner-2026` committed — if deployed, anyone can upload
- **Fix:** Remove from example; only set in Render dashboard

### 5. **Insecure Geo Lookup (HTTP, not HTTPS)**
- **File:** `backend/server.py` (line 279)
- **Issue:** `http://ip-api.com/json/{ip}` — MITM can spoof location data
- **Fix:** Use `https://ip-api.com` or switch to a HTTPS provider

---

## 🟠 HIGH SEVERITY

### 6. **No Server-Side File Validation for Owner Upload**
- **Context:** Frontend validates file type/size but backend endpoint missing
- **Risk:** When implemented, must validate:
  - MIME type (not just extension)
  - Magic bytes
  - Size limits
  - Sanitize filenames (path traversal)

### 7. **No Rate Limiting on `/api/visits/geo`**
- **File:** `backend/server.py` (line 335-346)
- **Issue:** Public endpoint returns all visitor locations — can be scraped/DoSed
- **Fix:** Add rate limit bucket for "geo" endpoint

### 8. **Visitor Data on Ephemeral Disk (Render)**
- **File:** `backend/server.py` (lines 40-43, 112-114)
- **Issue:** `visitor_locations.json` stored on Render's ephemeral disk — **data lost on every deploy/restart**
- **Fix:** Use persistent storage (Redis, PostgreSQL, or cloud bucket)

### 9. **No Error Boundaries in React App**
- **Files:** `frontend/src/main.jsx`, `frontend/src/App.jsx`
- **Issue:** Uncaught component errors crash entire app — white screen for users
- **Fix:** Wrap `App` in `<ErrorBoundary>` with fallback UI

### 10. **CORS Origins Include Localhost in Production Config**
- **File:** `backend/server.py` (lines 34-37)
- **Issue:** `DEFAULT_ORIGINS` includes `http://localhost:5173,http://127.0.0.1:5173`
- **Risk:** If deployed without override, localhost origins allowed in prod
- **Fix:** Production `.env` must override; add startup validation

---

## 🟡 MEDIUM SEVERITY

### 11. **Contact Form: No Server-Side Sanitization of Message Body**
- **File:** `backend/server.py` (lines 221-227)
- **Issue:** Message body inserted directly into email — potential for email injection if headers not stripped (name is sanitized but message is not)
- **Fix:** Strip CR/LF from message body too

### 12. **Frontend: No Request Timeout on Visit Ping**
- **File:** `frontend/src/App.jsx` (line 48)
- **Issue:** `fetch('/api/visits/ping')` has no timeout — can hang on slow connections
- **Fix:** Wrap with `AbortController` timeout (5s)

### 13. **Owner Upload: No CSRF Protection**
- **Context:** Modal opened via secret keystroke — but if discoverable, vulnerable to CSRF
- **Fix:** Add CSRF token or require custom header

### 14. **No Automated Tests for Critical Flows**
- **Files:** `frontend/src/components.test.jsx` (only tests Projects + AskMeModal)
- **Missing Tests:**
  - Contact form submission (success, validation, honeypot, rate limit)
  - Owner upload flow
  - Visit ping/geo endpoints
  - Mobile navigation (the recently fixed drawer)
  - Keyboard accessibility (Escape to close modals, Tab order)

### 15. **Accessibility: Focus Management in Modals**
- **Files:** `WelcomeGate.jsx`, `AskMeModal.jsx`, `OwnerUpload.jsx`
- **Issue:** Focus not trapped in modals; `WelcomeGate` has no focus management
- **Fix:** Implement focus trap (focus first focusable on open, restore on close)

### 16. **Reduced Motion: Not Fully Respected**
- **File:** `frontend/src/index.css` (lines 398-409)
- **Issue:** `prefers-reduced-motion` disables CSS animations but Framer Motion animations still run
- **Fix:** Use `useReducedMotion` hook from `framer-motion` to disable `AnimatePresence`/`motion` animations

---

## 🟢 LOW / POLISH

### 17. **Broken External Links (Potential)**
- **File:** `frontend/src/data/portfolio.js`
- **Check Needed:** Verify all `href` values in `PROJECTS.links`, `CERTIFICATIONS.download`, `SOCIALS.href`, `RESUME_URL`
- **Tool:** Run link checker in CI

### 18. **No `robots.txt` / `sitemap.xml`**
- **Impact:** SEO — search engines won't index properly
- **Fix:** Add to `frontend/public/`

### 19. **Font Loading: No `font-display: swap`**
- **File:** `frontend/src/index.css` (line 1)
- **Issue:** Google Fonts import blocks text rendering
- **Fix:** Add `&display=swap` to font URL

### 20. **Bundle Size: No Analysis**
- **Files:** `vite.config.js` (manual chunks only)
- **Fix:** Add `rollup-plugin-visualizer` to analyze bundle

### 21. **No Performance Budget / Lighthouse CI**
- **Fix:** Add Lighthouse CI to GitHub Actions

---

## 📋 TEST PLAN — What to Verify Before Launch

### Backend API (run `pytest test_server.py -v` + manual)
| Endpoint | Test Cases |
|----------|------------|
| `GET /api/health` | Returns 200, `{status: "ok"}` |
| `GET /api/` | Returns 200, message present |
| `POST /api/contact` | Valid payload → 200; Invalid email/name/message → 422; Honeypot filled → 200 (silent drop); Rate limit (5/5min) → 429; Header injection in name → sanitized; Message CR/LF → sanitized (TODO) |
| `POST /api/visits/ping` | Localhost → 200; Valid IP → geo stored; Rate limit (30/min) → 200 (silent accept) |
| `GET /api/visits/geo` | Returns `{locations: [...]}`; No `first_seen`/`last_seen`/`country_code` leakage; Rate limited (TODO) |
| `POST /api/assets/upload` | **NOT IMPLEMENTED** — must implement and test: PIN validation, file type, size, storage |

### Frontend Flows (manual + Playwright)
| Flow | Test Cases |
|------|------------|
| **Mobile Navigation** | Hamburger opens drawer; Links navigate to sections; Drawer closes; Works on low-spec (test Android WebView) |
| **Contact Form** | Validation errors show; Honeypot blocks bots silently; Success toast; Rate limit toast; Network error toast; Timeout toast |
| **WelcomeGate** | Enter button works; Skip button works; Keyboard accessible; Focus trapped |
| **AskMeModal** | Opens from navbar/hero; Quick chips work; Custom input works; Escape closes; Focus trapped |
| **OwnerUpload** | Opens via secret; PIN required; File type validation; Upload success/error; **Backend endpoint missing** |
| **External Links** | All `target="_blank"` have `rel="noopener noreferrer"`; No broken links |
| **Responsive** | 320px, 375px, 768px, 1024px, 1440px — no horizontal scroll; Touch targets ≥44px |
| **Reduced Motion** | All animations disabled via OS setting |
| **Slow Network** | Throttle to 3G — visit ping doesn't block; contact form shows timeout error appropriately |
| **Accessibility** | `axe-core` scan: 0 critical/serious violations; Keyboard navigation complete; Color contrast ≥4.5:1 |

---

## 🛠️ IMMEDIATE ACTION PLAN

### Phase 1: Blockers (Do These First)
1. **Implement `/api/assets/upload`** in `backend/server.py`
2. **Add CSP headers** to `firebase.json` and FastAPI
3. **Fix `.env.example`** — replace real email/PIN with placeholders
4. **Switch geo lookup to HTTPS**
5. **Add rate limiting to `/api/visits/geo`**

### Phase 2: Resilience
6. **Persist visitor data** — migrate JSON file to Redis/Postgres or accept data loss
7. **Add ErrorBoundary** to React app
8. **Add request timeout** to visit ping in `App.jsx`
9. **Sanitize message body** in contact email

### Phase 3: Quality
10. **Write missing tests** (contact, upload, mobile nav, accessibility)
11. **Implement focus traps** in all modals
12. **Respect `prefers-reduced-motion`** in Framer Motion
13. **Add link checker** to CI
14. **Add Lighthouse CI** to GitHub Actions
15. **Add `robots.txt` / `sitemap.xml`**

---

## 📝 NOTES FOR THE USER

> **Your second request asked for audit of: login, signup, payments, user accounts, database, permissions, concurrent users.**  
> **This application has NONE of those.** It is a **static portfolio** with a minimal backend for contact forms and visit tracking. The audit above covers what actually exists.

If you need a full-stack application with auth/payments/database, that is a **separate project** — not this portfolio.

---

## ✅ VERIFICATION CHECKLIST (Pre-Launch)

- [ ] `/api/assets/upload` implemented and tested
- [ ] CSP headers deployed (frontend + backend)
- [ ] `.env.example` sanitized (no real credentials)
- [ ] Geo lookup uses HTTPS
- [ ] `/api/visits/geo` rate limited
- [ ] Visitor data persistence strategy decided
- [ ] ErrorBoundary added to React app
- [ ] Contact form message sanitized
- [ ] All modals have focus traps
- [ ] `prefers-reduced-motion` respected in Framer Motion
- [ ] Link checker passes in CI
- [ ] Lighthouse CI passes (Performance ≥90, Accessibility ≥95, Best Practices ≥90, SEO ≥90)
- [ ] All external links verified working
- [ ] Mobile navigation tested on real low-spec device
- [ ] Contact form tested end-to-end (including rate limit, honeypot, timeout)
- [ ] Owner upload tested end-to-end (PIN, file validation, storage)
- [ ] `robots.txt` and `sitemap.xml` deployed