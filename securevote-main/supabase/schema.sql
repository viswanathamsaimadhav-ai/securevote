-- SecureVote Supabase schema (college demonstration build)
-- Run this entire file once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  role text not null default 'voter' check (role in ('voter','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), 'voter')
  on conflict (id) do update set email = excluded.email;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.elections (
  id uuid primary key default gen_random_uuid(), title text not null, description text,
  start_date timestamptz not null, end_date timestamptz not null,
  status text not null default 'upcoming' check (status in ('upcoming','active','closed')),
  total_votes integer not null default 0, image_url text,
  created_at timestamptz not null default now(),
  constraint election_dates_valid check (end_date > start_date)
);
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(), election_id uuid not null references public.elections(id) on delete cascade,
  name text not null, party text, bio text, image_url text, vote_count integer not null default 0,
  position integer not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(), election_id uuid not null references public.elections(id) on delete cascade,
  candidate_id uuid not null references public.candidates(id), voter_id uuid not null references auth.users(id) on delete cascade,
  voter_email text not null, vote_hash text not null unique, block_number bigint,
  timestamp timestamptz not null default now(), created_at timestamptz not null default now(),
  constraint one_vote_per_election unique (election_id, voter_id)
);

alter table public.profiles enable row level security;
alter table public.elections enable row level security;
alter table public.candidates enable row level security;
alter table public.votes enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Profiles: users can read their own profile; admins can read all. Role changes are admin-only.
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Elections and candidates are readable to signed-in demo participants; only admins mutate them.
drop policy if exists elections_read on public.elections;
create policy elections_read on public.elections for select to authenticated using (true);
drop policy if exists elections_admin_all on public.elections;
create policy elections_admin_all on public.elections for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists candidates_read on public.candidates;
create policy candidates_read on public.candidates for select to authenticated using (true);
drop policy if exists candidates_admin_all on public.candidates;
create policy candidates_admin_all on public.candidates for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Voters can read their own receipt; admins can audit all receipts.
drop policy if exists votes_read_self_or_admin on public.votes;
create policy votes_read_self_or_admin on public.votes for select to authenticated using (voter_id = auth.uid() or public.is_admin());

-- One atomic, server-validated vote operation. Never expose service-role credentials in the browser.
create or replace function public.cast_vote(p_election_id uuid, p_candidate_id uuid, p_vote_hash text)
returns setof public.votes language plpgsql security definer set search_path = public as $$
declare v_user_id uuid := auth.uid(); v_email text; v_election public.elections; v_vote public.votes;
begin
  if v_user_id is null then raise exception 'You must be signed in to vote'; end if;
  select email into v_email from auth.users where id = v_user_id;
  select * into v_election from public.elections where id = p_election_id for update;
  if not found then raise exception 'Election not found'; end if;
  if v_election.status <> 'active' or now() < v_election.start_date or now() > v_election.end_date then raise exception 'This election is not currently open'; end if;
  if not exists(select 1 from public.candidates where id = p_candidate_id and election_id = p_election_id) then raise exception 'Candidate does not belong to this election'; end if;
  if exists(select 1 from public.votes where election_id = p_election_id and voter_id = v_user_id) then raise exception 'You have already voted in this election'; end if;
  insert into public.votes(election_id,candidate_id,voter_id,voter_email,vote_hash)
  values(p_election_id,p_candidate_id,v_user_id,coalesce(v_email,''),p_vote_hash) returning * into v_vote;
  update public.candidates set vote_count = vote_count + 1 where id = p_candidate_id;
  update public.elections set total_votes = total_votes + 1 where id = p_election_id;
  return next v_vote;
exception when unique_violation then raise exception 'You have already voted in this election';
end; $$;
revoke all on function public.cast_vote(uuid,uuid,text) from public;
grant execute on function public.cast_vote(uuid,uuid,text) to authenticated;

-- Admin promotion: after creating your account, run this manually with your account email.
-- update public.profiles set role = 'admin' where email = 'YOUR_EMAIL@example.com';
