-- The whole Magnify database: profiles, visions, goals, tracking and journals.
-- Every table is private to its owner through row-level security.

create type public.vision_type as enum ('gods-will', 'personal', 'financial');
create type public.tracker_frequency as enum ('daily', 'weekly');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  photo_url text,
  accent_color text,
  timezone text,
  tracker_default public.tracker_frequency default 'daily',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.visions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.vision_type not null,
  title text not null,
  description text,
  tracker_frequency public.tracker_frequency default 'daily',
  reminder_time time,
  visibility text default 'private',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  vision_id uuid not null references public.visions (id) on delete cascade,
  title text not null,
  category text,
  target_value numeric,
  current_value numeric default 0,
  target_date date,
  completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.tracker_entries (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals (id) on delete cascade,
  date date not null,
  status text not null check (status in ('done', 'partial', 'skipped')),
  note text,
  created_at timestamptz default now(),
  unique (goal_id, date)
);

create table public.journals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vision_id uuid references public.visions (id) on delete set null,
  title text not null,
  body text,
  mood_tag text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index visions_user_id_idx on public.visions (user_id);
create index goals_vision_id_idx on public.goals (vision_id);
create index journals_user_id_idx on public.journals (user_id);
create index journals_vision_id_idx on public.journals (vision_id);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.visions for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.goals for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.journals for each row execute function public.set_updated_at();

-- Every new account gets a profile, which its visions and journals then point to.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, coalesce(new.email, ''), nullif(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.visions enable row level security;
alter table public.goals enable row level security;
alter table public.tracker_entries enable row level security;
alter table public.journals enable row level security;

revoke all on public.profiles, public.visions, public.goals, public.tracker_entries, public.journals from anon;
grant select, insert, update, delete
  on public.profiles, public.visions, public.goals, public.tracker_entries, public.journals to authenticated;

create policy "Own profile" on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Own visions" on public.visions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Goals of own visions" on public.goals for all to authenticated
  using (exists (select 1 from public.visions v where v.id = vision_id and v.user_id = (select auth.uid())))
  with check (exists (select 1 from public.visions v where v.id = vision_id and v.user_id = (select auth.uid())));

create policy "Entries of own goals" on public.tracker_entries for all to authenticated
  using (exists (select 1 from public.goals g join public.visions v on v.id = g.vision_id
                 where g.id = goal_id and v.user_id = (select auth.uid())))
  with check (exists (select 1 from public.goals g join public.visions v on v.id = g.vision_id
                      where g.id = goal_id and v.user_id = (select auth.uid())));

create policy "Own journals" on public.journals for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (vision_id is null
         or exists (select 1 from public.visions v where v.id = vision_id and v.user_id = (select auth.uid())))
  );
