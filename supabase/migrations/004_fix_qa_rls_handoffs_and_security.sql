-- JardinAi 40 — Migration 004 (Correções de QA P0/P1)
-- 1. Fecha falha P0: vincula motorista exclusivamente pelo e-mail cadastrado (nunca OR matrícula)
-- 2. Destrava Realtime de publicação (policy SELECT em schedule_versions para motorista)
-- 3. Adiciona FK handoff_point_id em assignments e policy RLS em handoff_points

-- 1. Trigger segura: vincula apenas quando o e-mail autenticado bate com public.drivers.email
create or replace function public.link_driver_profile_on_auth()
returns trigger
language plpgsql
security definer
as $$
declare
  matched_driver_id uuid;
begin
  select d.id into matched_driver_id
  from public.drivers d
  where lower(d.email) = lower(new.email)
    and d.status = 'ACTIVE'
  limit 1;

  if matched_driver_id is not null then
    insert into public.profiles (id, role, driver_id, active)
    values (new.id, 'driver', matched_driver_id, true)
    on conflict (id) do update
      set driver_id = excluded.driver_id,
          active = true;
  end if;

  return new;
end;
$$;

-- 2. Adicionar FK handoff_point_id em assignments (mantendo handoff_location como fallback)
alter table public.assignments
  add column if not exists handoff_point_id uuid references public.handoff_points(id);

-- 3. Policy RLS para motorista ler versões PUBLISHED das próprias escalas (destrava Realtime)
drop policy if exists "driver_read_own_published_versions" on public.schedule_versions;
create policy "driver_read_own_published_versions" on public.schedule_versions
  for select using (
    status = 'PUBLISHED'
    and exists (
      select 1 from public.assignments a
      where a.schedule_version_id = schedule_versions.id
        and a.driver_id = (select p.driver_id from public.profiles p where p.id = auth.uid())
    )
  );

-- 4. Policy RLS para motorista ler os pontos de rendição das próprias escalas publicadas
drop policy if exists "driver_read_own_handoff_points" on public.handoff_points;
create policy "driver_read_own_handoff_points" on public.handoff_points
  for select using (
    exists (
      select 1 from public.assignments a
      join public.schedule_versions sv on sv.id = a.schedule_version_id
      where a.handoff_point_id = handoff_points.id
        and sv.status = 'PUBLISHED'
        and a.driver_id = (select p.driver_id from public.profiles p where p.id = auth.uid())
    )
  );

-- 5. Garantir pontos de rendição iniciais (idempotente)
insert into public.handoff_points (name, city, state)
select 'Terminal Realeza', 'Realeza', 'MG'
where not exists (select 1 from public.handoff_points where name = 'Terminal Realeza');

insert into public.handoff_points (name, city, state)
select 'Rodoviária de Belo Horizonte', 'Belo Horizonte', 'MG'
where not exists (select 1 from public.handoff_points where name = 'Rodoviária de Belo Horizonte');
