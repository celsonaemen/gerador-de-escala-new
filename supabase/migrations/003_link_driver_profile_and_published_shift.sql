-- JardinAi 40 — Migration 003
-- Corrige o vínculo automático entre auth.users -> profiles -> drivers (RLS do Portal do Motorista)
-- e registra no banco real a escala publicada do motorista matrícula 12345678.

-- 1. Função + Trigger: ao autenticar um motorista, vincula automaticamente em public.profiles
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
     or (
       new.raw_user_meta_data ? 'registration_number'
       and d.registration_number = new.raw_user_meta_data->>'registration_number'
     )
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

drop trigger if exists trg_link_driver_profile_on_auth on auth.users;
create trigger trg_link_driver_profile_on_auth
after insert or update on auth.users
for each row execute function public.link_driver_profile_on_auth();

-- 2. Inserir dados reais no banco (idempotente)
do $$
declare
  v_unit_id uuid;
  v_driver_id uuid;
  v_vehicle_id uuid;
  v_line_id uuid;
  v_segment_id uuid;
  v_version_id uuid;
  v_auth_user_id uuid;
begin
  select id into v_unit_id from public.operating_units where code = 'REALEZA-MG' limit 1;

  -- Motorista de referência (substitua pelos dados reais ao executar manualmente no SQL Editor)
  insert into public.drivers (registration_number, full_name, email, status, operating_unit_id)
  values ('12345678', 'Motorista Demonstracao', 'motorista.demo@exemplo.local', 'ACTIVE', v_unit_id)
  on conflict (registration_number) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        status = 'ACTIVE'
  returning id into v_driver_id;

  -- Vincular usuário auth.users já existente (substitua pelo e-mail real ao executar)
  select id into v_auth_user_id from auth.users where lower(email) = 'motorista.demo@exemplo.local' limit 1;
  if v_auth_user_id is not null then
    insert into public.profiles (id, role, driver_id, operating_unit_id, active)
    values (v_auth_user_id, 'manager', v_driver_id, v_unit_id, true)
    on conflict (id) do update
      set driver_id = excluded.driver_id,
          operating_unit_id = excluded.operating_unit_id,
          active = true;
  end if;

  -- Veículo 217260
  insert into public.vehicles (vehicle_number, plate, active)
  values ('217260', 'A informar', true)
  on conflict (vehicle_number) do update set active = true
  returning id into v_vehicle_id;

  -- Linha e trecho Realeza x Belo Horizonte
  insert into public.commercial_lines (code, name, origin, destination, active)
  values ('REALEZA-BH', 'Realeza x Belo Horizonte', 'Realeza/MG', 'Belo Horizonte/MG', true)
  on conflict (code) do update set active = true
  returning id into v_line_id;

  select id into v_segment_id
  from public.operational_segments
  where commercial_line_id = v_line_id and sequence_order = 1
  limit 1;

  if v_segment_id is null then
    insert into public.operational_segments (commercial_line_id, sequence_order, origin_label, destination_label, active)
    values (v_line_id, 1, 'Realeza', 'Belo Horizonte', true)
    returning id into v_segment_id;
  end if;

  -- Versão publicada de escala
  select id into v_version_id
  from public.schedule_versions
  where status = 'PUBLISHED' and operating_unit_id = v_unit_id
  order by created_at desc
  limit 1;

  if v_version_id is null then
    insert into public.schedule_versions (operating_unit_id, period_start, period_end, version_number, status, published_at)
    values (v_unit_id, current_date, current_date + 7, 1, 'PUBLISHED', now())
    returning id into v_version_id;
  end if;

  -- Alocação publicada do motorista 12345678 às 13:30 (apresentação 13:00)
  if not exists (
    select 1 from public.assignments
    where schedule_version_id = v_version_id
      and driver_id = v_driver_id
      and service_date = current_date
  ) then
    insert into public.assignments (
      schedule_version_id,
      driver_id,
      vehicle_id,
      operational_segment_id,
      service_date,
      presentation_at,
      start_at,
      handoff_location,
      coverage_status
    )
    values (
      v_version_id,
      v_driver_id,
      v_vehicle_id,
      v_segment_id,
      current_date,
      (current_date + time '13:00') at time zone 'America/Sao_Paulo',
      (current_date + time '13:30') at time zone 'America/Sao_Paulo',
      'Belo Horizonte',
      'ASSIGNED'
    );
  end if;
end $$;
