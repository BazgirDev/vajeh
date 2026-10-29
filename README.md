# Vajeh / واژه
Persian word game. Next.js App Router + TypeScript + self-hosted Vazirmatn + Neon PostgreSQL / Drizzle. Working name.

## Run
Node 22+; npm ci; npm run dev. npm run build produces a Vercel-compatible app.
Run npm test and npm run lint before pushing.

## Current implementation
Playable offline practice with a small original development pack, Persian normalization, duplicate-letter evaluation, category/length selection, six attempts, 60-second deadline, local session recovery, definitions after play, result copying, responsive monochrome glass UI.
Production service worker caches the shell and static assets after first online load. Development intentionally does not register it.

Online matches, login, billing and Bluetooth are not enabled yet. No fabricated players or rankings. The schema is a foundation, not a complete online backend.

## Database
Set DATABASE_URL (pooled Neon URL) in .env.local and Vercel. CLI commands need this environment variable explicitly loaded (for example node --env-file=.env.local node_modules/drizzle-kit/bin.cjs migrate).
npm run db:generate creates reviewed SQL migrations; npm run db:migrate applies them. Never put database credentials in client code.
Neon HTTP driver used for short queries; money and admission operations must use a single atomic SQL statement or supported transaction API, not unsupported interactive HTTP transactions.
Schema contains users, dictionary, matches, rounds, round plays, wallets, token ledger, purchase records. Authentication and authorization must be implemented before exposing any match/wallet mutations.

## Agreed rules
Android via Bazaar/Myket; iPhone via web. Android-only Bluetooth prototype.
Six shared words per match, each player plays all six; each chooses three categories/lengths.
24-hour turn deadline; missing it forfeits the match. 60 seconds once a round starts.
Four active matches free; entering each additional match costs tokens. Every active match counts toward capacity.
Fewer guesses give more points, hints reduce points. Exact formula and hint stages/prices deferred.
Web users cannot earn/buy/spend tokens at launch. Leagues later.
Offline/Bluetooth play is unranked and cannot mint valuable currency.

## Important match design issue
Do not reveal a shared answer/definition to the first player before the opponent completes that same word. The requested immediate definition reveal can leak the answer. This requires an explicit product decision before online implementation.

## Remaining launch work
Connect Neon; apply migrations; choose auth and implement sessions/authorization/rate limits.
Implement atomic match admission, server deadlines, idempotent guesses/hints, forfeits and scoring.
Verify dictionary provenance; import/clean data; curate answer words and categories.
Native Android shell, offline storage, Bluetooth real-device prototype, separate store billing integrations with server receipt verification.
Scoring, hint ladder, prices and auth remain intentionally undecided.
Serverless first. Backend rewrite is not required by scale alone.
