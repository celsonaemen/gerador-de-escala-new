-- JardinAi 40 — Migration inicial (PostgreSQL / Supabase)
-- Execute no SQL Editor do Supabase para criar as tabelas, RLS e Realtime.

create extension if not exists pgcrypto;

-- 1. Unidades operacionais (unidade inicial: Realeza-MG)
create table if not exists public.operating_units (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  state text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.operating_units (code, name, state)
values ('REALEZA-MG', 'Realeza', 'MG')
on conflict (code) do nothing;

-- 2. Motoristas (matrícula única permanente; desativação lógica, nunca DELETE)
create table if not exists public.drivers (
  id uuid primary key default gen_random_uuid(),
  registration_number text not null unique,
  full_name text not null,
  email text unique,
  phone_e164 text,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'INACTIVE')),
  operating_unit_id uuid references public.operating_units(id),
  deactivated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Perfis de usuários autenticados (Gerente, Auxiliar de Tráfego, Motorista)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('manager', 'traffic_assistant', 'driver')),
  driver_id uuid references public.drivers(id),
  operating_unit_id uuid references public.operating_units(id),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Veículos (número do ônibus e placa)
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  vehicle_number text not null unique,
  plate text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Linhas comerciais (catálogo preparado para linhas nacionais)
create table if not exists public.commercial_lines (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  origin text not null,
  destination text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Pontos de rendição
create table if not exists public.handoff_points (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  state text not null,
  created_at timestamptz not null default now()
);

-- 7. Trechos operacionais (uma linha comercial pode ter vários trechos/motoristas)
create table if not exists public.operational_segments (
  id uuid primary key default gen_random_uuid(),
  commercial_line_id uuid not null references public.commercial_lines(id),
  sequence_order int not null default 1,
  origin_label text not null,
  destination_label text not null,
  handoff_point_id uuid references public.handoff_points(id),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Versões de escala (DRAFT -> APPROVED -> PUBLISHED -> SUPERSEDED)
create table if not exists public.schedule_versions (
  id uuid primary key default gen_random_uuid(),
  operating_unit_id uuid references public.operating_units(id),
  period_start date not null,
  period_end date not null,
  version_number int not null default 1,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'APPROVED', 'PUBLISHED', 'SUPERSEDED')),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  published_by uuid references public.profiles(id),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- 9. Alocações da escala (o que o motorista vê quando PUBLISHED)
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  schedule_version_id uuid not null references public.schedule_versions(id) on delete cascade,
  driver_id uuid references public.drivers(id),
  vehicle_id uuid references public.vehicles(id),
  operational_segment_id uuid references public.operational_segments(id),
  service_date date not null,
  presentation_at timestamptz not null,
  start_at timestamptz not null,
  end_at timestamptz,
  handoff_location text,
  coverage_status text not null default 'ASSIGNED' check (coverage_status in ('ASSIGNED', 'UNCOVERED', 'PENDING_REVIEW')),
  created_at timestamptz not null default now()
);

-- 10. Habilitar RLS em todas as tabelas
alter table public.operating_units enable row level security;
alter table public.drivers enable row level security;
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.commercial_lines enable row level security;
alter table public.handoff_points enable row level security;
alter table public.operational_segments enable row level security;
alter table public.schedule_versions enable row level security;
alter table public.assignments enable row level security;

-- Helper para verificar se usuário autenticado é Gerente ou Auxiliar de Tráfego
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and p.role in ('manager', 'traffic_assistant')
  );
$$;

-- Políticas de acesso para Gerente e Auxiliar de Tráfego (mesma tela operacional)
create policy "staff_all_operating_units" on public.operating_units for all using (public.is_staff());
create policy "staff_all_drivers" on public.drivers for all using (public.is_staff());
create policy "staff_all_vehicles" on public.vehicles for all using (public.is_staff());
create policy "staff_all_commercial_lines" on public.commercial_lines for all using (public.is_staff());
create policy "staff_all_handoff_points" on public.handoff_points for all using (public.is_staff());
create policy "staff_all_operational_segments" on public.operational_segments for all using (public.is_staff());
create policy "staff_all_schedule_versions" on public.schedule_versions for all using (public.is_staff());
create policy "staff_all_assignments" on public.assignments for all using (public.is_staff());

-- Perfil próprio
create policy "users_read_own_profile" on public.profiles
  for select using (id = auth.uid() or public.is_staff());

-- Motorista vê SOMENTE a própria escala PUBLICADA (sem horas trabalhadas nem dados de terceiros)
create policy "driver_read_own_published_assignments" on public.assignments
  for select using (
    driver_id = (select p.driver_id from public.profiles p where p.id = auth.uid())
    and exists (
      select 1 from public.schedule_versions sv
      where sv.id = assignments.schedule_version_id
        and sv.status = 'PUBLISHED'
    )
  );

create policy "driver_read_own_vehicles" on public.vehicles
  for select using (
    exists (
      select 1 from public.assignments a
      join public.schedule_versions sv on sv.id = a.schedule_version_id
      where a.vehicle_id = vehicles.id
        and sv.status = 'PUBLISHED'
        and a.driver_id = (select p.driver_id from public.profiles p where p.id = auth.uid())
    )
  );

create policy "driver_read_own_segments" on public.operational_segments
  for select using (
    exists (
      select 1 from public.assignments a
      join public.schedule_versions sv on sv.id = a.schedule_version_id
      where a.operational_segment_id = operational_segments.id
        and sv.status = 'PUBLISHED'
        and a.driver_id = (select p.driver_id from public.profiles p where p.id = auth.uid())
    )
  );

-- 11. Habilitar Realtime para atualização instantânea da escala no Portal do Motorista
alter publication supabase_realtime add table public.assignments;
alter publication supabase_realtime add table public.schedule_versions;
