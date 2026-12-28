create or replace function public.is_developer()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() = '93edfe9c-51f0-449c-b093-320fba338978'::uuid
$$;
grant execute on function public.is_developer() to authenticated;

create policy "developer students" on public.students for all to authenticated using (public.is_developer()) with check (public.is_developer());
create policy "developer lessons" on public.lessons for all to authenticated using (public.is_developer()) with check (public.is_developer());
create policy "developer payments" on public.payments for all to authenticated using (public.is_developer()) with check (public.is_developer());
create policy "developer availability" on public.availability for all to authenticated using (public.is_developer()) with check (public.is_developer());

create or replace function public.enforce_signup_allowlist()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(new.email,'')) not in ('rodriguesmayara1@hotmail.com','ma_teclado@hotmail.com') then
    raise exception 'Acesso restrito a usuários autorizados';
  end if;
  return new;
end $$;

create trigger enforce_signup_allowlist before insert on auth.users
for each row execute function public.enforce_signup_allowlist();