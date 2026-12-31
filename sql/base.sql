-- Acesso ao painel: esquema do banco (Postgres da VPS). Idempotente: roda a cada início do servidor.

create table if not exists admins (
  id            serial primary key,
  email         text not null unique,
  name          text not null,
  password_hash text not null,
  role          text not null default 'admin',
  created_at    timestamptz not null default now(),
  last_login_at timestamptz,
  password_changed_at timestamptz not null default now()
);

create table if not exists sessions (
  id          serial primary key,
  admin_id    int not null references admins(id) on delete cascade,
  token_hash  text not null unique,
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at  timestamptz not null,
  revoked_at  timestamptz
);

create table if not exists login_attempts (
  id    bigserial primary key,
  email text,
  ip    text,
  ok    boolean not null,
  at    timestamptz not null default now()
);
create index if not exists login_attempts_ip_at on login_attempts (ip, at desc);
create index if not exists login_attempts_email_at on login_attempts (email, at desc);

create table if not exists audit_log (
  id       bigserial primary key,
  admin_id int references admins(id) on delete set null,
  action   text not null,
  target   text,
  detail   jsonb not null default '{}'::jsonb,
  ip       text,
  at       timestamptz not null default now()
);
create index if not exists audit_log_at on audit_log (at desc);

-- ==== Camadas de segurança: YubiKey, biometria, autenticador e códigos de recuperação ====
alter table sessions add column if not exists method text;
alter table sessions add column if not exists confirmed_at timestamptz;
alter table sessions add column if not exists confirmed_by text;

create table if not exists admin_security (
  admin_id        int primary key references admins(id) on delete cascade,
  totp_enc        text,
  totp_since      timestamptz,
  totp_last_step  bigint not null default 0,
  totp_new_enc    text,
  totp_new_at     timestamptz,
  require_key     boolean not null default false,
  idle_minutes    int not null default 0,
  updated_at      timestamptz not null default now()
);

create table if not exists webauthn_keys (
  id            serial primary key,
  admin_id      int not null references admins(id) on delete cascade,
  kind          text not null check (kind in ('yubikey','biometria')),
  credential_id text not null unique,
  public_key    text not null,
  counter       bigint not null default 0,
  transports    jsonb not null default '[]',
  name          text not null,
  model         text,
  aaguid        text,
  genuine       boolean not null default false,
  created_at    timestamptz not null default now(),
  last_used_at  timestamptz
);

create table if not exists webauthn_challenges (
  id         text primary key,
  purpose    text not null,
  challenge  text not null,
  admin_id   int references admins(id) on delete cascade,
  ip         text,
  expires_at timestamptz not null
);

create table if not exists recovery_codes (
  id         serial primary key,
  admin_id   int not null references admins(id) on delete cascade,
  hash       text not null,
  created_at timestamptz not null default now(),
  used_at    timestamptz
);

-- Senha certa, falta a segunda etapa. Fica fora de "sessions": nada do painel aceita este passe.
create table if not exists login_steps (
  id         serial primary key,
  admin_id   int not null references admins(id) on delete cascade,
  token_hash text not null unique,
  ip         text,
  fails      int not null default 0,
  expires_at timestamptz not null
);
