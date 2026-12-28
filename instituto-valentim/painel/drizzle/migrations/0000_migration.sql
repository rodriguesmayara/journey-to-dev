create type public.lesson_status as enum ('agendada','presente','falta','cancelada');

create table public.students (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  name text not null,
  phone text not null default '',
  instrument text not null default '',
  level text not null default 'Iniciante',
  notes text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.students to authenticated;
grant all on public.students to service_role;
alter table public.students enable row level security;
create policy "own students" on public.students for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  starts_at timestamptz not null,
  duration_min int not null default 50,
  status public.lesson_status not null default 'agendada',
  topic text not null default '',
  progress_score int,
  notes text not null default '',
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.lessons to authenticated;
grant all on public.lessons to service_role;
alter table public.lessons enable row level security;
create policy "own lessons" on public.lessons for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create index on public.lessons(owner_id, starts_at);

create table public.availability (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  weekday int not null,
  start_time time not null,
  end_time time not null
);
grant select, insert, update, delete on public.availability to authenticated;
grant all on public.availability to service_role;
alter table public.availability enable row level security;
create policy "own availability" on public.availability for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());