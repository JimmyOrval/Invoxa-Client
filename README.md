# Invoxa Client

The web client for [Invoxa](https://github.com/JimmyOrval/Invoxa), an AI-assisted invoice extraction and reconciliation system for small businesses (USD/LBP, Arabic/English). It needs the Invoxa API to run.

Final-year capstone project, Haigazian University.

## What's in it

- **Upload** of invoices, purchase orders, payment vouchers and bank records, from a phone camera or as a file.
- **Document list and review screen**: the scan sits beside the extracted values, with flags, editing, a Verify step, and Reject.
- **Reconciliation cases**: the document chain, discrepancies, resolve/dismiss with a note, "Explain this" (AI wording of computed facts), and manual link/unlink.
- **Vendor spend report** per month and currency, with CSV export.
- **Admin**: user management, Reopen, and a manual reconciliation run.
- **Bilingual UI** (English and Arabic, full RTL support).
- Automatic sign-out after inactivity, with a warning.

## Stack

Vite, React 19 (with the React Compiler), TypeScript, Tailwind CSS 4, shadcn/ui, TanStack Query, React Router, react-i18next, Firebase Auth (sign-in only), Vitest.

## Running it locally

Prerequisites: Node.js, a running Invoxa API, and a Firebase project with test users.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The dev server runs on port 5173 (fixed), which must match `Cors:AllowedOrigins` on the API.

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | yes | URL of the Invoxa API |
| `VITE_FIREBASE_API_KEY` | yes | Firebase web config (public) |
| `VITE_FIREBASE_AUTH_DOMAIN` | yes | |
| `VITE_FIREBASE_PROJECT_ID` | yes | |
| `VITE_FIREBASE_APP_ID` | yes | |
| `VITE_IDLE_TIMEOUT_MINUTES` | no | Inactivity sign-out, default 15 |

Save `.env.local` as UTF-8 **without** a BOM, or the first variable may be ignored.

## Scripts

```bash
npm run dev      # development server
npm run build    # type-check and production build
npm run lint     # Oxlint
npm run test     # Vitest (17 tests)
```

## Design notes

- **Server state** is handled by TanStack Query, with one typed API module that attaches the Firebase token to every request.
- **The scan is fetched with the token** and shown through a blob URL, because an `<img>` tag cannot send an auth header.
- **The client never decides what counts as a mismatch.** It shows the server's findings and the real values.
- **Client-side checks are a convenience.** The server is the enforcement. Hiding Admin-only buttons from an Accountant is cosmetic, and the API returns 403 regardless.
- **Spend totals never mix currencies.** `Other` currency is shown as a count only, never as a total.
- **Stale screens are protected.** Corrections and Verify send the document version the screen was based on, so a stale save is refused and the user must reload.
- **RTL from the start.** The app uses logical Tailwind utilities, and numbers always stay left-to-right.

## Limitations

- The inactivity sign-out is browser-side only. The server has no idle limit, and an issued token stays valid until it expires.
- No client-side image compression, so a photo over 10 MB is rejected.
- No hosted deployment. The local stack is the demo.
- The CSV export covers the spend report only.
