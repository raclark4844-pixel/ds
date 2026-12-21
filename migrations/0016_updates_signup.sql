create table if not exists dts_subscribers (
 id uuid primary key,
 email text not null unique,
 name text not null,
 company text not null default '',
 phone text,
 email_ok boolean not null default false,
 sms_ok boolean not null default false,
 code text not null unique,
 code_used_for text check (code_used_for in ('stormscope','custom-project','lead-engine')),
 code_used_at timestamptz,
 code_sent_at timestamptz,
 source_site text not null check (source_site in ('demore','stormscope','lead-engine')),
 unsubscribe_token uuid not null unique,
 created_at timestamptz not null default now(),
 check (not sms_ok or phone is not null)
);
create index if not exists dts_subscribers_phone on dts_subscribers(phone);
-- Permission record: rows are only ever added.
create table if not exists dts_subscriber_events (
 id bigserial primary key,
 subscriber_id uuid not null references dts_subscribers(id),
 kind text not null check (kind in ('email_opt_in','sms_opt_in','email_opt_out','sms_opt_out')),
 contact text not null,
 disclosure text not null default '',
 source text not null default '',
 at timestamptz not null default now()
);
create table if not exists dts_signup_attempts (sender text not null, at timestamptz not null default now());
create index if not exists dts_signup_attempts_at on dts_signup_attempts(at);
create table if not exists dts_broadcasts (
 id uuid primary key,
 subject text not null default '',
 email_body text not null default '',
 sms_body text not null default '',
 audience text not null default 'all' check (audience in ('all','demore','stormscope','lead-engine')),
 approved_by text not null,
 approved_at timestamptz not null default now()
);
create table if not exists dts_broadcast_deliveries (
 broadcast_id uuid not null references dts_broadcasts(id),
 subscriber_id uuid not null references dts_subscribers(id),
 channel text not null check (channel in ('email','sms')),
 status text not null default 'pending' check (status in ('pending','sending','sent','failed','skipped')),
 claimed_at timestamptz,
 error text not null default '',
 primary key (broadcast_id, subscriber_id, channel)
);
