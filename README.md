# Money Trackrr

Subscription tracker, exported from Floot. React + TypeScript, built with Vite, served by Node.

## Run it

1. `npm install --legacy-peer-deps`
2. Copy `.env.example` to `.env` and fill it in. `FLOOT_DATABASE_URL` and `JWT_SECRET` are required.
3. `npm run build`
4. `npm start`, then open http://localhost:3333

For development, run `npm run dev:api` and `npm run dev:web` in two terminals.
Without a database you can still open `/dashboard?demo=true`.

## Vercel

Pushes to `main` deploy to production. `vercel.json` runs `npm run build:vercel`, which serves `dist/`
as static files and bundles every endpoint into one function (`scripts/build-vercel.mjs`).
Each build also creates any missing database tables (`db/schema.sql`, or run `npm run db:setup`), using
`FLOOT_DATABASE_URL` or, if that is not set, the `DATABASE_URL` that a Vercel database adds.
Set the other variables from `.env.example` in the Vercel project settings (`PORT` is not needed).

## Layout

- `pages/`, `components/`, `helpers/`, `endpoints/`, `static/`, `base.css`: unmodified Floot source
- `server.ts`, `src/main.tsx`, `index.html`, `vite.config.ts`, `scripts/`, `shims/`: added so it runs outside Floot

## Still needed outside Floot

- **Database:** export it from Floot (Services > Data > Floot database > Export) and restore it into
  your own PostgreSQL. The table shapes are described in `helpers/schema.tsx`.
- **Images:** save these from Floot's Storage into `static/_cdn/static/`: `moneytrackrr-logo.jpg`,
  `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`,
  `cb94ee03-d371-4eb5-847c-621aeeabbc97.png`
- **Push notifications:** `@floot/push` only exists on Floot, so `shims/floot-push.ts` stands in and
  sends nothing. The service worker `/floot-push-sw.js` is not included either.
- **Scheduled jobs:** Floot ran three (times in America/New_York). Schedule POST requests with
  `{"json":{"secretKey":"<CRON_SECRET>"}}`:
  - `/_api/notifications/send`, daily 9:00
  - `/_api/notifications/budget-alert`, daily 10:00
  - `/_api/notifications/weekly-digest`, Mondays 8:00

## Known issue

Password reset emails link to `/reset-password`, but no such page exists in the project.
