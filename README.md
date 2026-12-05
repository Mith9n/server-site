# Bookclub API

Express 5 + MongoDB service behind the Bookclub client. It exposes the eight book and borrow
routes required by the assignment and validates a BetterAuth-issued JWT on every protected call.

## Setup

```bash
npm install
cp .env.example .env   # fill in MONGODB_URI and friends
npm run seed           # optional demo books
npm run dev            # http://127.0.0.1:5000
```

For a deployed client, set `CLIENT_ORIGIN` to the public frontend URL and, where available,
configure `AUTH_ISSUER` and `AUTH_AUDIENCE` to pin JWT validation to that deployment.

## Deploying to Vercel

This folder is the Vercel project root. `vercel.json` rewrites `/api/:path*` to the
`api/[...path].js` function; without that rewrite a plain `@vercel/node` catch-all file matches a
single path segment only, so `/api/books/:id` and `/api/borrows/:id` 404 at the platform before
Express ever sees them. The function strips the `?path=` query the rewrite appends.

Set for Production (and Preview, if you deploy previews): `MONGODB_URI`, `MONGODB_DB`,
`CLIENT_ORIGIN` (the deployed client origin), `AUTH_JWKS_URL`
(`<client origin>/api/auth/jwks`) and optionally `AUTH_ISSUER` / `AUTH_AUDIENCE`. `MONGODB_URI` is
mandatory — the app throws at startup without it, which surfaces as a 500
`FUNCTION_INVOCATION_FAILED`.

Check a deployment with `GET /` or `GET /api` (service index), `GET /api/health` (probe) and
`GET /api/books?limit=1`.

Environment variables:

| Name | Purpose |
| --- | --- |
| `PORT` | HTTP port (default `5000`) |
| `HOST` | Bind address (default `127.0.0.1`; set `0.0.0.0` on a hosted container) |
| `MONGODB_URI` | Atlas or local connection string |
| `MONGODB_DB` | Database name (default `readora`) |
| `CLIENT_ORIGIN` | Allowed CORS origin(s), comma-separated, e.g. `https://client.example.vercel.app,http://localhost:3000` |
| `AUTH_JWKS_URL` | BetterAuth JWKS endpoint, e.g. `http://localhost:3000/api/auth/jwks` |
| `BORROW_DAYS` | Loan length in days (default `14`) |

`CLIENT_ORIGIN` and `AUTH_JWKS_URL` both contain the client's deployed URL. When that URL changes,
update both and redeploy: `AUTH_JWKS_URL` defaults to `${CLIENT_ORIGIN}/api/auth/jwks`, so a stale
`CLIENT_ORIGIN` alone breaks CORS, and a stale `AUTH_JWKS_URL` makes every JWT fail verification
(401 on all protected routes).

## Routes

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/books?limit=60&offset=0` | Public | All books, newest first (MongoDB `sort` + `skip` + `limit`; `limit` defaults to 60, max 100) |
| GET | `/api/books/:id` | Public | One book with owner details |
| POST | `/api/books` | JWT | Add a book; owner comes from the token |
| PATCH | `/api/books/:id` | JWT | Update your own book (copies adjust around active loans) |
| DELETE | `/api/books/:id` | JWT | Delete your own book and its borrows |
| POST | `/api/borrows` | JWT | Borrow a copy; atomic `$inc` and duplicate guard |
| GET | `/api/borrows` | JWT | The signed-in reader’s borrows |
| DELETE | `/api/borrows/:id` | JWT | Return a book and put the copy back |
| GET | `/api/health` | Public | Health probe |

## Collections

- `books` — `title`, `author`, `category`, `image`, `description`, `totalCopies`,
  `availableCopies`, `addedBy { userId, name, email }`, `createdAt`, `updatedAt`.
- `borrows` — `bookId`, `bookTitle`, `bookImage`, `userId`, `userEmail`, `userName`,
  `borrowDate`, `returnDate`, plus a unique `{ userId, bookId }` index.

BetterAuth owns the `user`, `session`, `account` and `verification` collections in the same
database.

## JWT verification

`src/middleware/auth.js` builds a remote JWKS from `AUTH_JWKS_URL` (cached for five minutes)
and verifies the bearer token with `jose`. The subject claim becomes `req.user.id`, which is
used for ownership checks on books and borrows.

## Responses

Successful calls return `{ book }`, `{ books, total }`, `{ borrow }`, `{ borrows, total }` or
`{ message, id }`. Errors return `{ message, errors? }` with a matching HTTP status (401 for a
missing/expired token, 403 for someone else’s book, 404 for missing documents, 409 for
unavailable or duplicate borrows, 422 for validation failures).
