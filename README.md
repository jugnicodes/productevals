# Evals Lab

Evals Lab teaches people to evaluate AI products. Learners work through case labs built on real open data, practise in a Build Studio with Claude, and get help from mentors.

It runs offline with no keys. You get an embedded Postgres, a Claude simulator whose answers are labeled "simulated", a Stripe test-mode simulator, and a local mailbox.

## Run it

```bash
npm install
npm run dev          # http://localhost:3100
```

The first boot creates the schema and loads demo data into `./.data/pg`.

| Account | Email | Password |
|---|---|---|
| Learner (Pro, 62-day history) | learner@evalslab.local | evalslab-learner |
| Mentor | mentor@evalslab.local | evalslab-mentor |
| Admin | admin@evalslab.local | evalslab-admin |

You can also try it without an account: the app creates a guest session that can open every case brief and Station 1. Signing up keeps the guest's work.

## Useful commands

| Command | What it does |
|---|---|
| `npm run build:cases [id…]` | Rebuilds the sealed case packs from `data/raw/*.json` and `scripts/cases/*.mjs`. Output is deterministic. |
| `npm run typecheck` | Runs TypeScript. |
| `npm run reset` | Deletes the local database. Stop the dev server first. The next start re-seeds it. |

## Turning on real services

Every service is optional; see [.env.example](.env.example).

- **Claude:** set `ANTHROPIC_API_KEY` (or run `ant auth login` and set `CLAUDE_LIVE=1`). Every call goes through the metered gateway in [src/lib/gateway.ts](src/lib/gateway.ts). Each call reserves credits, then charges the real usage. Free accounts get 300 credits a month and Pro accounts 6,000; 1 credit is $0.001. Admins can set caps per user, per plan or globally.
- **Stripe:** set the `STRIPE_*` keys and the price ids. Webhooks go to `/api/stripe/webhook`.
- **Email:** set `RESEND_API_KEY`. Without it, mail shows up at `/dev/mail`.
- **OAuth:** set the Google and GitHub client ids. The callback is `{APP_URL}/api/auth/oauth/{google|github}/callback`.
- **Hosted Postgres:** set `DATABASE_URL` and run `npm i pg`.

## Where things are

| Area | Location |
|---|---|
| Case labs: 10 cases × 10 stations | `/cases`. Answer keys stay on the server, and graded answers only appear after you submit. |
| Eval report and engineering handoff (Markdown and CSV) | `/cases/[id]/report` |
| Daily Trace, streaks, spaced review | `/daily`, `/home`, `/learn` |
| Solved walkthroughs (predict, then reveal) | `/solved` |
| Build Studio, prototype reports, public demo pages | `/build`, `/p/[slug]` |
| Mentor doubts and calls | `/doubts`, `/calls` |
| Mentor and admin portal | `/admin`: inbox, calls, learners, capstones, tokens, billing, content, waitlist, audit |

## Data and licenses

Inputs come from real open datasets; `data/raw/manifest.json` records the source of each case. The model outputs in the case labs are recorded or simulated, with failures planted at known rates so learners can be graded.

Some datasets have restrictions:
- **Amazon Reviews 2023** is for research use only and not for commercial use.
- **Bitext support dialogues** are synthetic.
- **Spider** ships without its databases, so SQL answers are judged on what the query means.
