# CLAUDE.md

> Stacks on the workspace root `CLAUDE.md`, which loads by itself. Only what the code does not show.

MERN marketplace that connects language learners with tutors (Stripe booking, flashcards, tests), built by a team at a hackathon. Not hosted: the Render service answers 503 (checked 2026-12-29).

## Run and check

```
npm run fb-install              # root, client and server dependencies
npm run start                   # API on :5000, client on :3000
npm run demo                    # the same on an in-memory MongoDB with seed data
npm test                        # server API tests
npm run frontend-build
docker compose up --build       # mongo, API (seeded if empty) and client on :3000
```

`npm test` downloads a MongoDB binary on first use. CI also runs `node --check` on every server file and builds the client. The client has no test runner; `npm run screenshots` recaptures `docs/screenshots/` from a running demo. Demo logins are in `server/scripts/seed.js`; Stripe and OTP mail need real keys.

## Not visible in the code

- `server/.env` holds `PORT`, `DB_CONNECTION_STRING` (not `MONGODB_URI`), `JWT_SECRET`, `JWT_SALT_ROUNDS`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `EMAIL_ID` and `EMAIL_PASSWORD` (not `EMAIL_USER` or `EMAIL_PASS`) and `CLIENT_URL`.
- The client reads an optional `VITE_API_URL`; without it, a build on any host but localhost calls the dead Render URL.
- `openapi.test.js` fails when a route has no entry in `docs/openapi.yaml`, or when the spec version differs from the root `package.json` version.

## Gotchas

- Booking happens only in `POST /stripe/webhook`, never in the checkout route. The webhook router stays mounted before `express.json()`, because the signature covers the raw body.
- Keep the `app.use(prefix, router)` mounts written out one by one: in a loop, CodeQL loses sight of the app-wide rate limiter.
- `server/scripts/seed.js` wipes the database. It refuses a non-local `DB_CONNECTION_STRING` unless given `--force`; do not pass it against a real database.

## Rules here

- Request values go through `server/utils/sanitize.js` before a query or a log line (`forLog()` for logs), and account lookups through `findAccount()`, which stops operator injection.
- Every route that changes a record checks that the caller owns it and returns 403 otherwise.
- npm, not pnpm (an exception to the global default): the lockfiles and scripts assume it.
- Server code is CommonJS; do not convert it to ESM piecemeal.
- The `overrides` in the root and server `package.json` are security pins; keep them.
