# SplitEasy 🎂

**Celebrate Together. Split Expenses Easily.**

SplitEasy is a full-stack (MERN) web app for planning birthday parties and splitting the
costs fairly. Create a party, invite participants, log who paid for the cake, food,
decorations and gifts, and let SplitEasy work out equal or custom splits, who owes whom,
and the simplest way to settle up — all on a clean purple-and-lavender dashboard.

---

## Features

- **Auth** — register, log in, JWT-protected sessions, profile & password management.
- **Groups** — Week 3: each user owns private groups (2–6 members) with their own expenses.
- **Parties** — create birthday parties with a theme, date, currency and cover gradient.
- **Participants** — add friends/guests, track invite status and re-assign avatars.
- **Expenses** — log cake, food, drinks, decorations, gifts, venue, entertainment and more.
- **Who paid** — every expense records the payer.
- **Equal splits** — automatic, exact distribution of the remainder (₹1000 / 3 → 334/333/333).
- **Custom splits** — assign exact shares; the API rejects any set that does not sum to the total.
- **Balances & "who owes whom"** — a net-balance engine plus greedy debt minimisation
  (settles everyone in at most *n − 1* transfers).
- **Settlements** — record payments, mark them complete, and watch balances update.
- **Analytics** — dashboard KPIs, category donut, spend bar chart, timeline area chart and
  per-party / per-participant breakdowns (Recharts).
- **Responsive** — desktop, tablet and mobile layouts.

All money is stored and calculated in **integer minor units** (paise/cents) — no floating
point rounding errors.

---

## Tech stack

| Layer      | Technology                                                              |
| ---------- | ----------------------------------------------------------------------- |
| Frontend   | React 18, Vite 5, React Router, Tailwind CSS, Lucide icons, Recharts    |
| Backend    | Node.js, Express 4, Mongoose 8 (MVC)                                    |
| Database   | MongoDB (MongoDB Atlas or local)                                         |
| Auth       | JWT (Bearer) + bcryptjs                                                  |
| Validation | Zod                                                                      |
| Security   | Helmet, CORS whitelist, express-rate-limit, morgan                       |
| Tests      | Jest + Supertest + mongodb-memory-server                                 |

---

## Project structure

```
splitease-Shubham_Verma/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/      # UI primitives, layout, charts
│       ├── context/         # Auth + Toast providers
│       ├── hooks/           # useAsync, useParty
│       ├── lib/             # api client, money formatting, constants
│       └── pages/           # Landing, Login, Register, Dashboard, Parties, ...
└── server/                 # Express API (MVC)
    └── src/
        ├── config/          # env validation, db connection
        ├── controllers/     # request handlers
        ├── middleware/      # auth, validation, error handling
        ├── models/          # User, Group, GroupExpense, Party, Participant, Expense, Settlement
        ├── routes/          # route definitions
        ├── services/        # split, balance, party, analytics engines
        ├── utils/           # money, jwt, ApiError
        └── validators/      # Zod schemas
```

---

## Getting started

### Prerequisites

- Node.js 18+ (developed on Node 22)
- npm
- A MongoDB database — either a **MongoDB Atlas** connection string, a local MongoDB, or
  the built-in in-memory database for a quick demo.

### 1. Clone & install

```bash
git clone https://github.com/vermaji99/splitease-Shubham_Verma.git
cd splitease-Shubham_Verma

# Installs both server and client dependencies
npm run install:all
```

### 2. Configure the backend

Copy the example environment file and fill in your values:

```bash
cd server
cp .env.example .env
```

Minimum you need to set:

```env
NODE_ENV=development
PORT=5000

# Option A — real database (recommended)
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/splitease?retryWrites=true&w=majority
# (`MONGO_URI` is accepted as an alias for the line above.)

# Option B — throwaway in-memory database (no install; data resets on restart)
ENABLE_MEMORY_DB=false

JWT_SECRET=change-this-to-a-long-random-secret-string-32chars
CLIENT_ORIGIN=http://localhost:5173
```

> **Quick demo without a database:** set `ENABLE_MEMORY_DB=true` and leave `MONGODB_URI`
> empty. The API spins up a temporary in-memory MongoDB so you can try the app immediately.
> Everything is discarded when the server stops.

### 3. Run the app

From the project root:

```bash
npm run dev
```

This starts **both** services together:

- API → http://localhost:5000
- Web → http://localhost:5173

The Vite dev server proxies `/api` to the backend, so the browser talks to a single origin.

You can also run them separately:

```bash
npm run dev:server   # API only
npm run dev:client   # frontend only
```

### 4. (Optional) Seed demo data

With a real `MONGODB_URI` configured:

```bash
npm run seed
```

This creates a demo account and a fully populated birthday party:

```
Email:    demo@splitease.app
Password: demo1234
```

---

## Available scripts

Run from the project root:

| Command              | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run install:all`| Install server + client dependencies               |
| `npm run dev`        | Run API and web app together (concurrently)        |
| `npm run dev:server` | Run the Express API only                           |
| `npm run dev:client` | Run the Vite frontend only                         |
| `npm run build`      | Production build of the frontend                   |
| `npm test`           | Run the backend test suite                         |
| `npm run seed`       | Seed the database with demo data                   |

---

## API overview

Base URL: `/api` (auth via `Authorization: Bearer <token>`)

| Method | Endpoint                                              | Purpose                        |
| ------ | ----------------------------------------------------- | ------------------------------ |
| POST   | `/auth/register`                                      | Create an account              |
| POST   | `/auth/login`                                         | Log in, receive a JWT          |
| GET    | `/auth/me`                                            | Current user                   |
| PATCH  | `/users/me` · `/users/me/password`                    | Update profile / password      |
| GET    | `/groups`                                             | List your private groups       |
| POST   | `/groups`                                             | Create a group `{ name, members }` |
| GET    | `/groups/:id/expenses` · POST · PUT · DELETE          | Manage a group's expenses      |
| GET    | `/parties`                                            | List accessible parties        |
| POST   | `/parties`                                            | Create a party                 |
| GET    | `/parties/:id`                                        | Party snapshot (balances, etc.)|
| PATCH  | `/parties/:id` · DELETE `/parties/:id`                | Update / delete (host only)    |
| GET    | `/parties/:id/participants` · POST · PATCH · DELETE   | Manage participants            |
| GET    | `/parties/:id/expenses` · POST · PATCH · DELETE       | Manage expenses                |
| GET    | `/parties/:id/settlements` · POST · PATCH · DELETE    | Manage settlements             |
| GET    | `/parties/:id/analytics`                              | Per-party analytics            |
| GET    | `/analytics/overview`                                 | Cross-party analytics          |

### Week 3 — Groups API

Each user owns private groups (2–6 members, stored as a list of names) with their own
expenses. Every route below requires a token (`Authorization: Bearer <token>`).

| Method | Endpoint                            | Purpose                                                          | Success |
| ------ | ----------------------------------- | ---------------------------------------------------------------- | ------- |
| GET    | `/groups`                           | List only your groups                                            | 200     |
| POST   | `/groups`                           | Create a group — body `{ name, members }` (2–6 names)            | 201     |
| DELETE | `/groups/:id`                       | Delete a group **and** all of its expenses                       | 200     |
| GET    | `/groups/:id/expenses`              | List a group's expenses                                          | 200     |
| POST   | `/groups/:id/expenses`              | Add an expense — `{ description, amount, paidBy }`; `paidBy` must be a member | 201 |
| PUT    | `/groups/:id/expenses/:expenseId`   | Edit an expense                                                  | 200     |
| DELETE | `/groups/:id/expenses/:expenseId`   | Delete an expense                                                | 200     |

Use **401** when the token is missing or invalid and **400** for bad input. A group that
does not exist **or belongs to another user** returns **404**, so a user cannot even tell
that someone else's group exists.

**Authorization:** parties are accessible to their creator and members, and mutating
operations are restricted to the party host. Groups and their expenses are private to their
owner.

---

## How the money math works

1. **Every amount is an integer in minor units** (e.g. ₹100.00 → `10000`).
2. **Equal split:** `floor(total / n)` to each participant, then the remainder is
   distributed one minor unit at a time. Shares always sum **exactly** to the total.
3. **Custom split:** shares are validated to sum exactly to the expense total.
4. **Balances:** `net = paid − owed + settlements sent − received`.
   `net > 0` → owed money; `net < 0` → owes money.
5. **Settlement plan:** a greedy algorithm matches largest debtors with largest creditors,
   producing at most *n − 1* transfers.

---

## Testing

```bash
npm test
```

The suite runs against an in-memory MongoDB and covers authentication, party CRUD &
authorization, expense creation (equal + custom splits and validation), balance and
settlement engines, settlement endpoints, and the Week 3 groups API (ownership isolation,
401 for missing tokens and 404 for another user's group).

---

## Notes

- `server/.env` is git-ignored — never commit real secrets.
- For production, build the frontend with `npm run build` and serve `client/dist`, and set
  `CLIENT_ORIGIN` and `VITE_API_URL` to your deployed origins.
