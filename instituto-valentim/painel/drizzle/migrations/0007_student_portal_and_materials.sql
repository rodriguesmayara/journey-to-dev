-- Migração 0007: Painel de Alunos, Anotações Compartilhadas, Materiais e Lições de Casa

-- 1. Vínculo de e-mail e usuário autenticado no cadastro de alunos
alter table public.students
  add column if not exists email text not null default '',
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create unique index if not exists students_email_unique_idx
  on public.students (lower(email))
  where email <> '';

create index if not exists students_user_id_idx
  on public.students (user_id)
  where user_id is not null;

-- 2. Separar anotações privadas do professor (notes) das anotações compartilhadas com o aluno (shared_notes)
alter table public.lessons
  add column if not exists shared_notes text not null default '';

-- 3. Tabela de materiais (links do Google Drive, YouTube, cifras, partituras)
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  title text not null,
  instrument text not null default 'Geral',
  kind text not null default 'PDF',
  level text not null default 'Todos',
  description text not null default '',
  url text not null,
  is_public boolean not null default false,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.materials to authenticated;
grant select on public.materials to anon;
grant all on public.materials to service_role;
alter table public.materials enable row level security;

create policy "own materials" on public.materials
  for all to authenticated
  using (owner_id = auth.uid() or public.is_developer())
  with check (owner_id = auth.uid() or public.is_developer());

create policy "public materials for site" on public.materials
  for select to anon
  using (active = true and is_public = true);

create policy "student materials" on public.materials
  for select to authenticated
  using (
    active = true
    and (
      is_public = true
      or lower(instrument) = 'geral'
      or exists (
        select 1
        from public.students s
        where s.user_id = auth.uid()
          and s.active = true
          and (
            lower(s.instrument) = lower(materials.instrument)
            or exists (
              select 1
              from unnest(s.instruments) as inst
              where lower(inst) = lower(materials.instrument)
            )
          )
      )
    )
  );

-- 4. Tabela de lições de casa / tarefas do professor para o aluno
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  instructions text not null default '',
  material_url text not null default '',
  due_date date,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.assignments to authenticated;
grant all on public.assignments to service_role;
alter table public.assignments enable row level security;

create policy "own assignments" on public.assignments
  for all to authenticated
  using (owner_id = auth.uid() or public.is_developer())
  with check (owner_id = auth.uid() or public.is_developer());

create policy "student view assignments" on public.assignments
  for select to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = assignments.student_id and s.user_id = auth.uid()
    )
  );

create policy "student update assignment status" on public.assignments
  for update to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = assignments.student_id and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students s
      where s.id = assignments.student_id and s.user_id = auth.uid()
    )
  );

-- 5. Políticas de leitura para o aluno autenticado ver seus próprios dados
create policy "student view own profile" on public.students
  for select to authenticated
  using (user_id = auth.uid());

create policy "student view own payments" on public.payments
  for select to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = payments.student_id and s.user_id = auth.uid()
    )
  );

-- 6. Função segura que retorna aulas do aluno SEM expor o campo privado `notes` do professor
create or replace function public.get_my_lessons()
returns table (
  id uuid,
  student_id uuid,
  starts_at timestamptz,
  duration_min int,
  status public.lesson_status,
  topic text,
  progress_score int,
  shared_notes text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    l.id,
    l.student_id,
    l.starts_at,
    l.duration_min,
    l.status,
    l.topic,
    l.progress_score,
    l.shared_notes,
    l.created_at
  from public.lessons l
  join public.students s on s.id = l.student_id
  where s.user_id = auth.uid()
  order by l.starts_at asc;
$$;
grant execute on function public.get_my_lessons() to authenticated;

-- 7. Identificar papel do usuário logado e vincular aluno por e-mail automaticamente
create or replace function public.get_my_role()
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
begin
  if v_uid is null then
    return null;
  end if;

  select lower(email) into v_email from auth.users where id = v_uid;

  if v_email in ('rodriguesmayara1@hotmail.com', 'ma_teclado@hotmail.com')
     or public.is_developer() then
    return 'professor';
  end if;

  -- Se o aluno ainda não estiver vinculado por user_id, vincula pelo e-mail
  update public.students
  set user_id = v_uid
  where user_id is null
    and lower(email) = v_email
    and v_email is not null
    and v_email <> '';

  if exists (
    select 1 from public.students
    where user_id = v_uid and active = true
  ) then
    return 'aluno';
  end if;

  return null;
end;
$$;
grant execute on function public.get_my_role() to authenticated;

-- 8. Atualizar allowlist de cadastro: permite professores autorizados OU alunos ativos cadastrados
create or replace function public.enforce_signup_allowlist()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) in ('rodriguesmayara1@hotmail.com', 'ma_teclado@hotmail.com') then
    return new;
  end if;

  if exists (
    select 1 from public.students s
    where lower(s.email) = lower(coalesce(new.email, ''))
      and s.active = true
  ) then
    return new;
  end if;

  raise exception 'Acesso restrito a professores e alunos cadastrados pelo Instituto Valentim';
end;
$$;

-- Vincular automaticamente o user_id do aluno quando a conta for criada via convite
create or replace function public.link_student_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.students
  set user_id = new.id
  where user_id is null
    and lower(email) = lower(coalesce(new.email, ''));
  return new;
end;
$$;

drop trigger if exists link_student_on_signup on auth.users;
create trigger link_student_on_signup
  after insert on auth.users
  for each row execute function public.link_student_on_signup();
