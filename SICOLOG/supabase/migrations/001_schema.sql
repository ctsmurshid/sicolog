-- ============================================================
-- SICOLOG DATABASE SCHEMA
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- CUSTOM ID SEQUENCE HELPERS
-- ============================================================

-- Generic padded-integer sequence generator
create or replace function next_padded_id(seq_name text, prefix text, width int default 4)
returns text language plpgsql as $$
declare
  next_val bigint;
begin
  execute format('select nextval(%L)', seq_name) into next_val;
  return prefix || lpad(next_val::text, width, '0');
end;
$$;

-- Sequences
create sequence if not exists sico_seq start 1;
create sequence if not exists sicosp_seq start 1;
create sequence if not exists sicodr_seq start 1;
create sequence if not exists sicohp_seq start 1;
create sequence if not exists sicogl_seq start 1;
create sequence if not exists nsico_seq start 1;
create sequence if not exists sipro_seq start 1;
create sequence if not exists bh_seq start 1;
create sequence if not exists mp_seq start 1;
create sequence if not exists sample_d_seq start 1;
create sequence if not exists sample_ud_seq start 1;
create sequence if not exists sample_rock_seq start 1;

-- ============================================================
-- MODULE 2.1 — SICO FIRMS (DB-1)
-- ============================================================
create table if not exists sico_firms (
  id          uuid primary key default uuid_generate_v4(),
  sico_id     text unique not null,           -- SICO-0001
  co_name     text not null,
  ssm_no      text not null,
  co_address  text not null,
  contact_name  text not null,
  contact_tel   text not null,
  contact_email text not null,
  status      text not null default 'active'  check (status in ('active','suspended','pending')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Auto-assign SICO-XXXX on insert
create or replace function assign_sico_id()
returns trigger language plpgsql as $$
begin
  if new.sico_id is null or new.sico_id = '' then
    new.sico_id := next_padded_id('sico_seq', 'SICO-', 4);
  end if;
  return new;
end;
$$;
create trigger trg_sico_id before insert on sico_firms
  for each row execute function assign_sico_id();

-- ============================================================
-- MODULE 2.2 — SICO TEAM MEMBERS (DB-2)
-- ============================================================
create table if not exists sico_team_members (
  id          uuid primary key default uuid_generate_v4(),
  member_id   text unique not null,           -- SICOSP-0001 / SICODR-0001 etc.
  sico_firm_id uuid references sico_firms(id) on delete cascade,
  role        text not null check (role in ('supervisor','driller','helper','geologist')),
  full_name   text not null,
  tel_no      text not null,
  cidb_no     text not null,
  status      text not null default 'active' check (status in ('active','inactive')),
  -- Supabase Auth link (set when member creates login)
  auth_user_id uuid references auth.users(id) on delete set null,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create or replace function assign_member_id()
returns trigger language plpgsql as $$
declare
  seq_name text;
  prefix   text;
begin
  case new.role
    when 'supervisor' then seq_name := 'sicosp_seq'; prefix := 'SICOSP-';
    when 'driller'    then seq_name := 'sicodr_seq'; prefix := 'SICODR-';
    when 'helper'     then seq_name := 'sicohp_seq'; prefix := 'SICOHP-';
    when 'geologist'  then seq_name := 'sicogl_seq'; prefix := 'SICOGL-';
  end case;
  new.member_id := next_padded_id(seq_name, prefix, 4);
  return new;
end;
$$;
create trigger trg_member_id before insert on sico_team_members
  for each row when (new.member_id is null or new.member_id = '')
  execute function assign_member_id();

-- ============================================================
-- MODULE 3 — NONSICO ORGANISATIONS (DB-3)
-- ============================================================
create table if not exists nonsico_orgs (
  id           uuid primary key default uuid_generate_v4(),
  nsico_id     text unique not null,          -- NSICO-0001
  org_name     text not null,
  category     text not null check (category in (
                  'consultant','project_owner','gov_jkr','gov_jps',
                  'gov_span','gov_tnb','local_authority','developer','other')),
  ssm_no       text,
  co_address   text not null,
  contact_name  text not null,
  contact_tel   text not null,
  contact_email text not null,
  status       text not null default 'active' check (status in ('active','suspended','pending')),
  -- Supabase Auth link
  auth_user_id uuid references auth.users(id) on delete set null,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create or replace function assign_nsico_id()
returns trigger language plpgsql as $$
begin
  if new.nsico_id is null or new.nsico_id = '' then
    new.nsico_id := next_padded_id('nsico_seq', 'NSICO-', 4);
  end if;
  return new;
end;
$$;
create trigger trg_nsico_id before insert on nonsico_orgs
  for each row execute function assign_nsico_id();

-- ============================================================
-- MODULE 4.1 — SIPRO PROJECTS (DB-4)
-- ============================================================
create table if not exists sipro_projects (
  id              uuid primary key default uuid_generate_v4(),
  sipro_id        text unique not null,        -- SIPRO-0000001
  title           text not null,
  start_date      date,
  project_owner_id uuid references nonsico_orgs(id),
  sico_firm_id    uuid references sico_firms(id),
  -- Location
  negeri          text not null,
  daerah          text not null,
  mukim           text,
  seksyen         text,
  -- Requirements
  bh_quantity     int default 0,
  mp_quantity     int default 0,
  other_tests     text,
  bh_depth        numeric(6,2),
  spt_type        text default 'standard',
  sampling_type   text default 'disturbed',
  -- Status & audit
  status          text not null default 'active'
                  check (status in ('active','pending_auth','review','completed','cancelled')),
  registered_by   uuid references sico_team_members(id),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create or replace function assign_sipro_id()
returns trigger language plpgsql as $$
begin
  if new.sipro_id is null or new.sipro_id = '' then
    new.sipro_id := next_padded_id('sipro_seq', 'SIPRO-', 7);
  end if;
  return new;
end;
$$;
create trigger trg_sipro_id before insert on sipro_projects
  for each row execute function assign_sipro_id();

-- ============================================================
-- MODULE 4.2 — SIPRO AUTHORIZATION
-- ============================================================
create table if not exists sipro_access_requests (
  id              uuid primary key default uuid_generate_v4(),
  sipro_id        uuid references sipro_projects(id) on delete cascade,
  nsico_id        uuid references nonsico_orgs(id) on delete cascade,
  purpose         text,
  status          text not null default 'pending'
                  check (status in ('pending','approved','rejected')),
  requested_at    timestamptz default now(),
  reviewed_by     uuid references sico_team_members(id),
  reviewed_at     timestamptz,
  access_level    text check (access_level in ('view','view_download','full'))
);

-- ============================================================
-- MODULE 5 — BOREHOLES (DB-5.1)
-- ============================================================
create table if not exists boreholes (
  id              uuid primary key default uuid_generate_v4(),
  bh_id           text unique not null,        -- BH-0000001
  sipro_id        uuid references sipro_projects(id) on delete cascade,
  bh_date         date,
  planned_depth   numeric(6,2),
  actual_depth    numeric(6,2),
  -- GPS
  latitude        numeric(11,8),
  longitude       numeric(11,8),
  gps_accuracy    numeric(6,2),
  -- Requirements
  spt_interval    text default '1.5m',
  sampling_type   text,
  borehole_test   text,
  -- Team
  supervisor_id   uuid references sico_team_members(id),
  driller_id      uuid references sico_team_members(id),
  helper_id       uuid references sico_team_members(id),
  geologist_id    uuid references sico_team_members(id),
  status          text not null default 'pending'
                  check (status in ('pending','in_progress','complete')),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create or replace function assign_bh_id()
returns trigger language plpgsql as $$
begin
  if new.bh_id is null or new.bh_id = '' then
    new.bh_id := next_padded_id('bh_seq', 'BH-', 7);
  end if;
  return new;
end;
$$;
create trigger trg_bh_id before insert on boreholes
  for each row execute function assign_bh_id();

-- ============================================================
-- MODULE 5 — SPT DATA (DB-5.2)
-- ============================================================
create table if not exists bh_spt (
  id              uuid primary key default uuid_generate_v4(),
  bh_id           uuid references boreholes(id) on delete cascade,
  depth_m         numeric(6,2) not null,
  seating_drive   int,
  n1              int,
  n2              int,
  n3              int,
  n_value         int generated always as (coalesce(n2,0) + coalesce(n3,0)) stored,
  soil_description text,
  created_at      timestamptz default now()
);

-- ============================================================
-- MODULE 5 — BH PHOTOS
-- ============================================================
create table if not exists bh_photos (
  id          uuid primary key default uuid_generate_v4(),
  bh_id       uuid references boreholes(id) on delete cascade,
  storage_path text not null,   -- Supabase Storage path
  photo_type  text,
  caption     text,
  taken_at    timestamptz,
  uploaded_at timestamptz default now()
);

-- ============================================================
-- MODULE 6 — SAMPLING (DB-6 / DB Sampling)
-- ============================================================
create table if not exists samples (
  id              uuid primary key default uuid_generate_v4(),
  sample_id       text unique not null,        -- D-0000001 / UD-0000001 / ROCK-0000001
  sample_type     text not null check (sample_type in ('disturbed','undisturbed','rock')),
  bh_id           uuid references boreholes(id),     -- nullable for independent sampling
  sipro_id        uuid references sipro_projects(id) on delete cascade,
  depth_from      numeric(6,2),
  depth_to        numeric(6,2),
  description     text,
  tested_by       uuid references sico_team_members(id),
  created_at      timestamptz default now()
);

create or replace function assign_sample_id()
returns trigger language plpgsql as $$
declare
  seq_name text;
  prefix   text;
begin
  case new.sample_type
    when 'disturbed'   then seq_name := 'sample_d_seq';    prefix := 'D-';
    when 'undisturbed' then seq_name := 'sample_ud_seq';   prefix := 'UD-';
    when 'rock'        then seq_name := 'sample_rock_seq'; prefix := 'ROCK-';
  end case;
  new.sample_id := next_padded_id(seq_name, prefix, 7);
  return new;
end;
$$;
create trigger trg_sample_id before insert on samples
  for each row when (new.sample_id is null or new.sample_id = '')
  execute function assign_sample_id();

-- ============================================================
-- MODULE 6 — MACKINTOSH PROBE (DB-6.1 / 6.2)
-- ============================================================
create table if not exists mp_probes (
  id          uuid primary key default uuid_generate_v4(),
  mp_id       text unique not null,            -- MP-0000001
  sipro_id    uuid references sipro_projects(id) on delete cascade,
  mp_date     date,
  latitude    numeric(11,8),
  longitude   numeric(11,8),
  supervisor_id uuid references sico_team_members(id),
  driller_id    uuid references sico_team_members(id),
  helper_id     uuid references sico_team_members(id),
  geologist_id  uuid references sico_team_members(id),
  status      text default 'complete',
  created_at  timestamptz default now()
);

create or replace function assign_mp_id()
returns trigger language plpgsql as $$
begin
  if new.mp_id is null or new.mp_id = '' then
    new.mp_id := next_padded_id('mp_seq', 'MP-', 7);
  end if;
  return new;
end;
$$;
create trigger trg_mp_id before insert on mp_probes
  for each row execute function assign_mp_id();

create table if not exists mp_readings (
  id          uuid primary key default uuid_generate_v4(),
  mp_id       uuid references mp_probes(id) on delete cascade,
  depth_m     numeric(6,2) not null,
  blows       int not null,
  remarks     text,
  created_at  timestamptz default now()
);

-- ============================================================
-- UPDATED_AT TRIGGER (reusable)
-- ============================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger trg_sico_updated    before update on sico_firms         for each row execute function set_updated_at();
create trigger trg_member_updated  before update on sico_team_members  for each row execute function set_updated_at();
create trigger trg_nsico_updated   before update on nonsico_orgs       for each row execute function set_updated_at();
create trigger trg_sipro_updated   before update on sipro_projects     for each row execute function set_updated_at();
create trigger trg_bh_updated      before update on boreholes          for each row execute function set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table sico_firms            enable row level security;
alter table sico_team_members     enable row level security;
alter table nonsico_orgs          enable row level security;
alter table sipro_projects        enable row level security;
alter table sipro_access_requests enable row level security;
alter table boreholes             enable row level security;
alter table bh_spt                enable row level security;
alter table bh_photos             enable row level security;
alter table samples               enable row level security;
alter table mp_probes             enable row level security;
alter table mp_readings           enable row level security;

-- Authenticated users can read all (adjust per role as needed)
create policy "authenticated read sico_firms"        on sico_firms            for select to authenticated using (true);
create policy "authenticated read team_members"      on sico_team_members     for select to authenticated using (true);
create policy "authenticated read nonsico_orgs"      on nonsico_orgs          for select to authenticated using (true);
create policy "authenticated read sipro_projects"    on sipro_projects        for select to authenticated using (true);
create policy "authenticated read sipro_access"      on sipro_access_requests for select to authenticated using (true);
create policy "authenticated read boreholes"         on boreholes             for select to authenticated using (true);
create policy "authenticated read bh_spt"            on bh_spt                for select to authenticated using (true);
create policy "authenticated read bh_photos"         on bh_photos             for select to authenticated using (true);
create policy "authenticated read samples"           on samples               for select to authenticated using (true);
create policy "authenticated read mp_probes"         on mp_probes             for select to authenticated using (true);
create policy "authenticated read mp_readings"       on mp_readings           for select to authenticated using (true);

-- Authenticated users can insert/update/delete (tighten per role post-launch)
create policy "authenticated write sico_firms"        on sico_firms            for all to authenticated using (true) with check (true);
create policy "authenticated write team_members"      on sico_team_members     for all to authenticated using (true) with check (true);
create policy "authenticated write nonsico_orgs"      on nonsico_orgs          for all to authenticated using (true) with check (true);
create policy "authenticated write sipro_projects"    on sipro_projects        for all to authenticated using (true) with check (true);
create policy "authenticated write sipro_access"      on sipro_access_requests for all to authenticated using (true) with check (true);
create policy "authenticated write boreholes"         on boreholes             for all to authenticated using (true) with check (true);
create policy "authenticated write bh_spt"            on bh_spt                for all to authenticated using (true) with check (true);
create policy "authenticated write bh_photos"         on bh_photos             for all to authenticated using (true) with check (true);
create policy "authenticated write samples"           on samples               for all to authenticated using (true) with check (true);
create policy "authenticated write mp_probes"         on mp_probes             for all to authenticated using (true) with check (true);
create policy "authenticated write mp_readings"       on mp_readings           for all to authenticated using (true) with check (true);

-- Storage bucket for BH photos (run separately if needed)
-- insert into storage.buckets (id, name, public) values ('bh-photos', 'bh-photos', false);
