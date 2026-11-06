-- @file 05-source/database/15-auth/auth-tables.sql
-- @purpose Schema auth + bảng của Better Auth 1.7 (user, session, account, verification, twoFactor) viết tay; chỉ vai trò classplay_auth được đọc/ghi
-- @sql-object auth.*
-- @standards SEC-12 (thư viện auth, không tự viết phiên), SEC-22 (app không chạm bảng auth), SQL-03
-- @change openspec/changes/server-auth
create schema auth;
revoke all on schema auth from public;

create table auth."user" (
  id                 text primary key,
  name               text not null check (length(name) between 1 and 120),
  email              text not null unique check (length(email) between 3 and 254),
  "emailVerified"    boolean not null default false,
  image              text,
  "createdAt"        timestamptz not null default now(),
  "updatedAt"        timestamptz not null default now(),
  "twoFactorEnabled" boolean not null default false,
  "schoolId"         text check ("schoolId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  role               text not null default 'teacher' check (role in ('teacher', 'school_admin', 'platform_admin'))
);

create table auth.session (
  id          text primary key,
  "expiresAt" timestamptz not null,
  token       text not null unique,
  "createdAt" timestamptz not null,
  "updatedAt" timestamptz not null,
  "ipAddress" text,
  "userAgent" text,
  "userId"    text not null references auth."user" (id) on delete cascade
);
create index session_user_idx on auth.session ("userId");

create table auth.account (
  id                      text primary key,
  "accountId"             text not null,
  "providerId"            text not null,
  "userId"                text not null references auth."user" (id) on delete cascade,
  "accessToken"           text,
  "refreshToken"          text,
  "idToken"               text,
  "accessTokenExpiresAt"  timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope                   text,
  password                text check (password is null or password like '$argon2id$%'),
  "createdAt"             timestamptz not null,
  "updatedAt"             timestamptz not null
);
create index account_user_idx on auth.account ("userId");

create table auth.verification (
  id          text primary key,
  identifier  text not null,
  value       text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null,
  "updatedAt" timestamptz not null
);

create table auth."twoFactor" (
  id                        text primary key,
  secret                    text not null,
  "backupCodes"             text not null,
  "userId"                  text not null references auth."user" (id) on delete cascade,
  verified                  boolean,
  "failedVerificationCount" integer,
  "lockedUntil"             timestamptz
);
create index two_factor_user_idx on auth."twoFactor" ("userId");
