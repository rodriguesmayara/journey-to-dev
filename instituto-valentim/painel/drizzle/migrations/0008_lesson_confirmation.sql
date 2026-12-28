-- Confirmação de presença pelo aluno (a partir de 24h antes da aula)

alter table public.lessons
  add column if not exists student_confirmation text
  check (student_confirmation in ('confirmado', 'nao_vai'));

drop function if exists public.get_my_lessons();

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
  student_confirmation text,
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
    l.student_confirmation,
    l.created_at
  from public.lessons l
  join public.students s on s.id = l.student_id
  where s.user_id = auth.uid()
  order by l.starts_at asc;
$$;

grant execute on function public.get_my_lessons() to authenticated;

create or replace function public.confirm_my_lesson(
  p_lesson_id uuid,
  p_confirmation text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Não autenticado';
  end if;

  if p_confirmation not in ('confirmado', 'nao_vai') then
    raise exception 'Confirmação inválida';
  end if;

  update public.lessons l
  set student_confirmation = p_confirmation
  where l.id = p_lesson_id
    and l.status = 'agendada'
    and exists (
      select 1
      from public.students s
      where s.id = l.student_id
        and s.user_id = auth.uid()
    );
end;
$$;

grant execute on function public.confirm_my_lesson(uuid, text) to authenticated;
