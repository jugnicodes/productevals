// Idempotent schema. Runs on every boot; every statement is IF NOT EXISTS.
export const SCHEMA_SQL = /* sql */ `
create table if not exists users (
  id text primary key,
  email text unique,
  name text not null default '',
  handle text unique,
  password_hash text,
  role text not null default 'learner',          -- learner | mentor | admin
  email_verified boolean not null default false,
  is_guest boolean not null default false,
  avatar_color text not null default '#3346D3',
  job_role text, company text,
  timezone text not null default 'UTC',
  plan text not null default 'free',              -- derived from subscriptions by webhooks only
  public_portfolio boolean not null default false,
  show_heatmap boolean not null default true,
  notify jsonb not null default '{"mentor":true,"calls":true,"streak":false,"tokens":true,"billing":true,"reviews":true}',
  onboarding jsonb not null default '{}',
  confidence jsonb not null default '[]',
  demo boolean not null default false,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

create table if not exists sessions (
  id text primary key,                 -- sha256 of the cookie token
  user_id text not null references users(id) on delete cascade,
  user_agent text, created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions(user_id);

create table if not exists oauth_accounts (
  provider text not null, provider_account_id text not null,
  user_id text not null references users(id) on delete cascade,
  primary key (provider, provider_account_id)
);

create table if not exists email_tokens (
  token text primary key, user_id text not null references users(id) on delete cascade,
  kind text not null, expires_at timestamptz not null, used boolean not null default false
);

create table if not exists outbox (
  id text primary key, to_email text not null, subject text not null, body text not null,
  kind text, created_at timestamptz not null default now()
);

-- Learning
create table if not exists station_work (
  user_id text not null references users(id) on delete cascade,
  case_id text not null, station int not null,
  draft jsonb not null default '{}',
  submission jsonb, result jsonb,
  status text not null default 'draft',   -- draft | submitted
  attempts int not null default 0,
  updated_at timestamptz not null default now(),
  submitted_at timestamptz,
  primary key (user_id, case_id, station)
);

create table if not exists labels (
  user_id text not null references users(id) on delete cascade,
  case_id text not null, trace_id text not null,
  verdict text, failure_type text, severity text, note text,
  updated_at timestamptz not null default now(),
  primary key (user_id, case_id, trace_id)
);

create table if not exists positions (
  user_id text primary key references users(id) on delete cascade,
  href text not null, label text not null, updated_at timestamptz not null default now()
);

create table if not exists bookmarks (
  user_id text not null references users(id) on delete cascade,
  kind text not null, ref text not null, label text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, kind, ref)
);

create table if not exists notes (
  id text primary key, user_id text not null references users(id) on delete cascade,
  ref_kind text not null, ref text not null, label text not null default '', body text not null,
  updated_at timestamptz not null default now(),
  unique (user_id, ref_kind, ref)
);

create table if not exists activity (
  id text primary key, user_id text not null references users(id) on delete cascade,
  kind text not null, ref text, local_day date not null,
  created_at timestamptz not null default now()
);
create index if not exists activity_user_day on activity(user_id, local_day);

create table if not exists freezes (
  user_id text not null references users(id) on delete cascade,
  day date not null, primary key (user_id, day)
);

create table if not exists tutor_messages (
  id text primary key, user_id text not null references users(id) on delete cascade,
  case_id text not null, station int not null, role text not null, content text not null,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  user_id text not null references users(id) on delete cascade,
  item_id text not null, due_day date not null, interval_days int not null default 1,
  streak int not null default 0, primary key (user_id, item_id)
);

create table if not exists daily_answers (
  user_id text not null references users(id) on delete cascade,
  day date not null, trace_ref text not null, verdict text, correct boolean,
  primary key (user_id, day)
);

create table if not exists solved_progress (
  user_id text not null references users(id) on delete cascade,
  solved_id text not null, step int not null, prediction text,
  primary key (user_id, solved_id, step)
);

create table if not exists ratings (
  user_id text not null references users(id) on delete cascade,
  case_id text not null, rating int, confidence int, comment text,
  created_at timestamptz not null default now(), primary key (user_id, case_id)
);

create table if not exists certificates (
  id text primary key, user_id text not null references users(id) on delete cascade,
  title text not null, issued_at timestamptz not null default now(), evidence jsonb not null default '{}'
);

create table if not exists problem_reports (
  id text primary key, user_id text references users(id) on delete set null,
  ref text not null, body text not null, status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Mentoring
create table if not exists doubts (
  id text primary key, user_id text not null references users(id) on delete cascade,
  case_id text, station int, trace_id text, context jsonb not null default '{}',
  title text not null, status text not null default 'open',   -- open | answered | resolved
  is_public boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists doubt_messages (
  id text primary key, doubt_id text not null references doubts(id) on delete cascade,
  author_id text not null references users(id) on delete cascade, body text not null,
  created_at timestamptz not null default now()
);
create table if not exists saved_replies (
  id text primary key, title text not null, body text not null
);
create table if not exists calls (
  id text primary key, user_id text not null references users(id) on delete cascade,
  starts_at timestamptz not null, minutes int not null default 30,
  topic text not null default '', status text not null default 'booked',  -- booked | done | no_show | cancelled
  meet_url text, notes text, paid boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id text primary key, user_id text not null references users(id) on delete cascade,
  kind text not null, title text not null, body text not null default '', href text,
  read boolean not null default false, created_at timestamptz not null default now()
);

-- Tokens
create table if not exists usage_ledger (
  id text primary key, user_id text not null references users(id) on delete cascade,
  feature text not null, model text not null,
  input_tokens int not null default 0, output_tokens int not null default 0, cache_read_tokens int not null default 0,
  credits int not null default 0, cost_usd numeric(12,6) not null default 0,
  status text not null default 'reserved',  -- reserved | charged | released
  simulated boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists usage_user_time on usage_ledger(user_id, created_at);
create table if not exists token_caps (
  scope text not null, key text not null, credits int not null,  -- scope: global | plan | user
  primary key (scope, key)
);
create table if not exists top_ups (
  id text primary key, user_id text not null references users(id) on delete cascade,
  credits int not null, source text not null default 'purchase',
  created_at timestamptz not null default now()
);

-- Billing
create table if not exists subscriptions (
  user_id text primary key references users(id) on delete cascade,
  customer_id text, subscription_id text, plan text not null default 'pro', interval text,
  status text not null,     -- trialing | active | past_due | canceled
  current_period_end timestamptz, cancel_at_period_end boolean not null default false,
  grace_until timestamptz, amount_usd numeric(10,2) not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists stripe_events (
  id text primary key, type text not null, payload jsonb not null,
  processed_at timestamptz not null default now()
);
create table if not exists purchases (
  id text primary key, user_id text not null references users(id) on delete cascade,
  kind text not null, amount_usd numeric(10,2) not null, ref text,
  refunded boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists coupons (
  code text primary key, percent_off int not null, note text, active boolean not null default true
);

-- Build Studio
create table if not exists prototypes (
  id text primary key, user_id text not null references users(id) on delete cascade,
  name text not null, idea jsonb not null default '{}',
  share_slug text unique, capstone_status text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists prototype_versions (
  id text primary key, prototype_id text not null references prototypes(id) on delete cascade,
  version int not null, system_prompt text not null, output_schema text not null default '',
  model text not null default 'claude-sonnet-5-5', note text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists proto_inputs (
  id text primary key, prototype_id text not null references prototypes(id) on delete cascade,
  text text not null, dims jsonb not null default '{}', position int not null default 0
);
create table if not exists runs (
  id text primary key, prototype_id text not null references prototypes(id) on delete cascade,
  version_id text not null references prototype_versions(id) on delete cascade,
  status text not null default 'queued', n int not null default 0, done int not null default 0,
  est_credits int not null default 0, credits int not null default 0, simulated boolean not null default false,
  created_at timestamptz not null default now(), finished_at timestamptz
);
create table if not exists run_outputs (
  id text primary key, run_id text not null references runs(id) on delete cascade,
  input_id text not null references proto_inputs(id) on delete cascade,
  output text not null, latency_ms int not null default 0, credits int not null default 0,
  verdict text, failure_type text, note text, judge_verdict text, judge_reason text
);

-- Content and operations
create table if not exists waitlist (
  id text primary key, email text unique not null, role text, building text,
  created_at timestamptz not null default now(), invited_at timestamptz
);
create table if not exists content_state (
  kind text not null, ref text not null, hidden boolean not null default false,
  primary key (kind, ref)
);
create table if not exists audit_log (
  id text primary key, actor_id text, action text not null, target text, detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table if not exists settings (
  key text primary key, value jsonb not null
);
alter table prototypes add column if not exists capstone_feedback text;
alter table prototypes add column if not exists capstone_reviewed_at timestamptz;
-- runs left 'running' by a restart can't finish (in-process queue): mark them paused so Resume shows
update runs set status='paused' where status='running';
create table if not exists course_tutor (
  user_id text not null, module int not null, state jsonb not null, updated_at timestamptz not null default now(),
  primary key (user_id, module)
);
create table if not exists play_progress (
  user_id text not null, story text not null, act int not null, state jsonb not null, updated_at timestamptz not null default now(),
  primary key (user_id, story, act)
);
`;
