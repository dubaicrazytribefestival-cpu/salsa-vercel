# Salsa On1 Crash Course — Landing Page

Standalone Vite + React + Tailwind v4 build of the B-You Method Salsa On1 landing page.
Deployable to Vercel (or any static host) with a real custom domain — no `.app` subdomain, no redirect.

## Local dev

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs static site to dist/
npm run preview  # preview the production build
```

## Deploy to Vercel

**Option A — GitHub + Vercel dashboard (recommended, auto-deploys on push)**
1. Push this folder to a new GitHub repo.
2. In Vercel: **Add New → Project → Import** the repo.
3. Vercel auto-detects Vite (Build: `npm run build`, Output: `dist`). Click **Deploy**.
4. **Settings → Domains → Add** `salsa.latincrazytribe.com`, then add the CNAME Vercel gives you in your DNS.

**Option B — Vercel CLI**
```bash
npx vercel          # first run: log in + link project
npx vercel --prod   # production deploy
```

## Notes
- SEO meta + JSON-LD (Event, FAQ, DanceSchool) are static in `index.html` — crawler/AI-search friendly.
- The lead form posts to a Google Apps Script web app (URL in `src/App.tsx`, `GOOGLE_SCRIPT_URL`).
- After picking the final domain, update the `canonical` + `og:*` URLs in `index.html` to match.
- Booking/payment stays on Wix (`latincrazytribe.com/event-details/...`); this page funnels into it.
