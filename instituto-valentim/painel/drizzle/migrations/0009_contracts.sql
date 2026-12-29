-- Modelos editáveis de contrato e contratos disponibilizados aos alunos

create table if not exists public.contract_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  title text not null,
  plan_type text not null default 'todos',
  body text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.contract_templates enable row level security;

drop policy if exists "own contract templates" on public.contract_templates;
create policy "own contract templates"
  on public.contract_templates
  for all
  to authenticated
  using (owner_id = auth.uid() or public.is_developer())
  with check (owner_id = auth.uid() or public.is_developer());

create table if not exists public.student_contracts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  template_id uuid references public.contract_templates(id) on delete set null,
  title text not null,
  body text not null,
  status text not null default 'pendente' check (status in ('pendente', 'aceito')),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.student_contracts enable row level security;

drop policy if exists "own student contracts" on public.student_contracts;
create policy "own student contracts"
  on public.student_contracts
  for all
  to authenticated
  using (owner_id = auth.uid() or public.is_developer())
  with check (owner_id = auth.uid() or public.is_developer());

drop policy if exists "student view own contracts" on public.student_contracts;
create policy "student view own contracts"
  on public.student_contracts
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.students s
      where s.id = student_contracts.student_id
        and s.user_id = auth.uid()
    )
  );

create or replace function public.accept_my_contract(p_contract_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Não autenticado';
  end if;

  update public.student_contracts c
  set status = 'aceito',
      accepted_at = now()
  where c.id = p_contract_id
    and c.status = 'pendente'
    and exists (
      select 1
      from public.students s
      where s.id = c.student_id
        and s.user_id = auth.uid()
    );
end;
$$;

grant execute on function public.accept_my_contract(uuid) to authenticated;
