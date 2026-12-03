-- Gestão de Frotas: schema do banco (Supabase / PostgreSQL)
-- Execute no SQL Editor do Supabase.

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  plate text not null unique,
  brand text not null,
  model text not null,
  fuel_type text not null default 'flex' check (fuel_type in ('gasolina', 'etanol', 'flex', 'diesel', 'gnv', 'eletrico', 'hibrido')),
  current_km integer not null check (current_km >= 0),
  status text not null default 'available' check (status in ('available', 'in_use')),
  created_at timestamptz not null default now()
);

create table usages (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  driver_name text not null,
  departure_date date not null,
  departure_km integer not null check (departure_km >= 0),
  return_date date,
  return_km integer,
  distance_km integer generated always as (return_km - departure_km) stored,
  created_at timestamptz not null default now(),
  check (return_km is null or return_km >= departure_km)
);

-- um veículo só pode ter uma utilização aberta (sem devolução)
create unique index one_open_usage_per_vehicle
  on usages (vehicle_id) where return_km is null;

-- RLS ligado sem políticas: o navegador não acessa as tabelas.
-- Todo acesso passa pelo servidor, com a secret key (papel service_role).
alter table vehicles enable row level security;
alter table usages enable row level security;

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Saída: valida, registra a utilização e muda o status, tudo na mesma transação
create or replace function checkout_vehicle(
  p_vehicle_id uuid, p_driver text, p_date date, p_km integer
) returns void language plpgsql as $$
declare v vehicles%rowtype;
begin
  select * into v from vehicles where id = p_vehicle_id for update;
  if not found then raise exception 'VEHICLE_NOT_FOUND'; end if;
  if v.status = 'in_use' then raise exception 'VEHICLE_IN_USE'; end if;
  if p_km < v.current_km then raise exception 'KM_BELOW_CURRENT'; end if;

  insert into usages (vehicle_id, driver_name, departure_date, departure_km)
  values (p_vehicle_id, p_driver, p_date, p_km);

  update vehicles set status = 'in_use' where id = p_vehicle_id;
end $$;

-- Devolução: fecha a utilização e atualiza status e km do veículo
create or replace function return_vehicle(
  p_usage_id uuid, p_date date, p_km integer
) returns void language plpgsql as $$
declare u usages%rowtype;
begin
  select * into u from usages where id = p_usage_id for update;
  if not found or u.return_km is not null then raise exception 'USAGE_CLOSED'; end if;
  if p_km < u.departure_km then raise exception 'KM_BELOW_DEPARTURE'; end if;
  if p_date < u.departure_date then raise exception 'DATE_BEFORE_DEPARTURE'; end if;

  update usages set return_date = p_date, return_km = p_km where id = p_usage_id;
  update vehicles set current_km = p_km, status = 'available' where id = u.vehicle_id;
end $$;

notify pgrst, 'reload schema';