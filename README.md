# Lead Wisdom Solutions: admin panel

Private web app for the team to handle what visitors send from the website (**Request a Demo**, **Contact Us** and **Careers** applications) and to manage what the website shows: **Job Openings** (the Careers page) and **Customers** (the customer portfolio and case studies). It reads and writes through the website API (`leadwisdom-website-backend`, `/api/v1/admin`); it has no database of its own.

Next.js 16 · React 19 · Tailwind 4 (the website's design tokens, copied unchanged) · Zod · Zustand · Vitest · Playwright + axe.

## Setup
1. Backend first (see its README, "Admin panel setup"): set `ADMIN_SESSION_SECRET`, add `http://localhost:3001` to `ADMIN_ALLOWED_ORIGINS`, run `npm run db:migrate`, then `npm run admin:create -- --email you@leadwisdoms.com --name "Your Name"`.
2. Here: `cp .env.example .env.local` (only `API_BASE_URL`), `npm install`, `npm run dev`, then open http://localhost:3001/admin.

Sign-in uses a `Secure` cookie. Chrome and Firefox accept it on `http://localhost`; in production, serve the admin app over HTTPS.

## How it works
- **Same origin.** `next.config.ts` forwards `/api/v1/admin/*` to `API_BASE_URL`, so the session cookie (HttpOnly, Secure, SameSite=Strict) is first-party wherever the API is hosted, and `src/proxy.ts` can send signed-out visitors to `/admin/login` before a page renders. The API still checks the session on every call.
- **Roles.** ADMIN can change statuses and reply; VIEWER only reads (the controls are hidden and the API refuses changes with 403).
- **One page per kind, not per form.** `/admin/[type]` and `/admin/[type]/[id]` serve all three forms. Each form's statuses and filter options come from the API's dashboard summary, so they are defined once, in the backend.
- **Statuses:** new · contacted · done (stored as `closed`) · rejected (demo and careers only). Sending a reply moves `new` → `contacted`.
- **Replies** are emailed through the backend. Until an email provider is chosen, the backend's development mailer sends nothing (replies are stored and marked sent).
- **Never indexed:** `robots.txt` disallows everything, and every page is `noindex` with an `X-Robots-Tag: noindex, nofollow` header.
- **Lists:** each row has a status dropdown (ADMIN), Open, Reply (jumps to the reply box) and, for careers, Resume (opens a PDF in a new tab). The sidebar shows how many submissions arrived since you last opened each list; opening it clears the count.
- **Job Openings** (`/admin/job-openings`): create, edit, publish, close, reopen and delete the openings on the website's Careers page.
- **Customers** (`/admin/customers`): create and edit each customer's portfolio card (logo, name, category, product, short description, display order) and case study (summary, challenge, what we delivered, results with an icon each). Draft → Publish; published → Hide from website; hidden → Publish again or Move to draft; Delete only when not published. The logo (PNG, JPEG or WebP, ≤ 512 KB) is uploaded on its own and can be replaced or removed at any time. The website shows changes within about a minute.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Development server on :3001 |
| `npm run build` / `npm start` | Production build / server on :3001 |
| `npm run check` | Lint + typecheck + format check + unit tests |
| `npm test` | Vitest: forms (sign-in, reply, status, job opening, customer) |
| `npm run test:e2e` | Playwright at 1280 and 768 px with axe. Starts the real API on a throwaway in-memory database (`npm run e2e:admin-server` in the backend, :5055) and this app on :3101; Supabase is never touched |

## Where things are
| Path | What |
|---|---|
| `src/app/admin/login` | Sign-in page |
| `src/app/admin/(panel)` | Signed-in pages: dashboard, `[type]` list, `[type]/[id]` detail, `job-openings/`, `customers/` (list, `new`, `[id]`). `(panel)` is a route group: no URL segment, it keeps the sign-in page outside the sidebar frame |
| `src/components/layout` | Shell and sidebar |
| `src/components/auth` | Sign-in form |
| `src/components/dashboard` | Dashboard view |
| `src/components/submissions` | List, table, filters, pagination, detail sections, reply composer, status form, activity history |
| `src/components/jobOpenings` | Job-opening list, form, new and edit views |
| `src/components/customers` | Customer list, form, results field, logo picker, new and edit views |
| `src/components/forms` | Form parts shared by several features (`BulletListField`) |
| `src/components/ui` | Button, Icon, Field, StatusChip, loading/empty/error states, toasts (same look as the website) |
| `src/services/` | The only place that calls the API: one service per area (`auth`, `dashboard`, `submission`, `jobOpening`, `customer`) on a shared axios client (`api/apiClient.ts`). URLs are in `src/constants/apiConstants.ts` |
| `src/constants/` | One file per area: `routeConstants`, `navigationConstants`, `submissionConstants`, `jobOpeningConstants`, `customerConstants`, `appConstants` (shared limits and messages), `apiConstants` |
| `src/types/` | One file per area: `auth`, `submission`, `jobOpening`, `customer`, `forms`, `api` |
| `src/schemas/` | One Zod schema per form, plus `sharedFieldSchemas.ts` (Zod setup, shared helpers, `validate`) |
| `src/zustand` | Signed-in admin + dashboard summary; toasts |
| `src/styles/globals.css` | Design tokens copied from the website |
