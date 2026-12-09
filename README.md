# ServiceBook Administration

Administration and support console for the ServiceBook Management System
(SBMS), rebuilt against the revision-2 requirement report. It is a separate
client from the client/provider web app and calls the Express API at
`/api/v1` for every operation — there is no direct database access, no
Supabase client and no payment gateway in the browser.

The console is intended for the two platform-facing roles:

| Role | Can do |
|---|---|
| `support_agent` | Review the verification queue, triage and answer issues, review trust reports, read platform reports and the activity log |
| `administrator` | Everything a support agent can do, plus approve/reject verifications, grant badges, manage users and roles, categories, meeting places, platform settings, feature flags, notification templates and localization |

Permissions are data-driven and seeded by the API from the revision-2 matrix
(4 roles, 18 permissions, 42 grants). The UI only hides affordances; the API
enforces every check.

## Stack

| Concern | Choice |
|---|---|
| UI | React 18, Material UI 5, Emotion |
| State | Redux Toolkit |
| Routing | React Router 6 |
| HTTP | Axios with access-token refresh |
| Notifications | React Hot Toast |
| Build | Vite 7 |
| Lint | ESLint 9 (flat config) |

## Getting started

```bash
cp .env.example .env
npm install
npm run dev
```

The dev server proxies `/api` to the Express API. Point `VITE_API_PROXY` at
the API origin (default `http://localhost:4242`). Production builds default to
the Render API `https://api-l6yn.onrender.com/api/v1`; set `VITE_API_BASE_URL`
to override it. The API must list the deployed origin in `CORS_ORIGINS`, and
its refresh cookie uses `SameSite=None; Secure` so the cross-origin session
works.

```bash
npm run build
npm run lint
```

## Authentication

* `POST /auth/login` accepts a phone number or email plus password.
* Only accounts holding `support_agent` or `administrator` may use this
  console. After sign-in, the client switches the active role to the highest
  console role the account holds.
* The API sets the refresh token as an **HttpOnly cookie**; the browser keeps
  only the short-lived access token (`sbms_access_token`).
* On a 401 the Axios client calls `POST /auth/refresh` once, retries the
  original request, and clears the session if the refresh fails.
* A stable `X-Device-ID` is generated per browser and sent on every request.
* `X-Client-Platform` is `admin` (configurable with `VITE_CLIENT_PLATFORM`).

## Routes

| Path | Surface |
|---|---|
| `/` | Administration overview: queue health, bookings, recent activity |
| `/verifications` | Verification queue; administrators approve/reject and grant level |
| `/issues`, `/issues/:id` | Support inbox, conversation, status/priority, SLA |
| `/trust` | Incident reports, risk flags, blacklist |
| `/reports` | Aggregated platform report; administrator-only exports |
| `/activity` | Append-only audit log |
| `/users` | Search, suspend, restore and maintain role assignments |
| `/categories` | Category tree: create, edit, move, disable |
| `/places` | Curated safe meeting places |
| `/platform-settings` | Runtime settings read by the API |
| `/flags` | Feature flags |
| `/templates` | Bilingual notification templates |
| `/localization` | English and Amharic locale strings |
| `/settings` | The signed-in operator's own profile and preferences |

## Layout and theme

The existing MUI theme, light/dark palettes, typography, responsive
`MainLayout`, collapsible sidebar and header were retained. Navigation is
grouped into Operations, Insight, Administration and Account, and each item is
filtered by the active permission set.
