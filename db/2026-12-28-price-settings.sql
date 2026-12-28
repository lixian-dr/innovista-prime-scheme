-- Prices, offer and "notes ready" list, edited by the owner on admin.html ("Bei na ofa"). One row only.
create table public.sow_settings (
  id boolean primary key default true check (id),
  scheme integer not null default 2000, offer_price integer not null default 1000, offer_until date default '2027-01-11',
  start_price integer not null default 3500, full_price integer not null default 12500,
  lesson_topic integer not null default 3000, notes_topic integer not null default 3000, notes_form integer not null default 12000,
  notes_ready jsonb not null default '{"Biology":["I","II","III"],"Chemistry":["I","II"]}',
  updated_at timestamptz not null default now(),
  check (least(scheme, offer_price, start_price, full_price, lesson_topic, notes_topic, notes_form) >= 100
     and greatest(scheme, offer_price, start_price, full_price, lesson_topic, notes_topic, notes_form) <= 1000000)
);
alter table public.sow_settings enable row level security;
revoke all on public.sow_settings from anon, authenticated;
insert into public.sow_settings default values;

-- Amount on an order: the offer has 6 hours of grace after its last day.
create or replace function public.sow_price(p_pkg text, p_at timestamptz default now()) returns integer
language sql stable security definer set search_path to '' as $$
  select case p_pkg when 'scheme' then case when p_at < ((offer_until + 1)::timestamp at time zone 'Africa/Dar_es_Salaam') + interval '6 hours' then offer_price else scheme end
                    when 'start' then start_price when 'full' then full_price else 2000 end
  from public.sow_settings
$$;
-- What the shop and the website show.
create or replace function public.sow_prices() returns jsonb
language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('offer', o, 'offer_until', offer_until, 'offer_price', offer_price, 'usual', scheme,
    'scheme', case when o then offer_price else scheme end, 'start', start_price, 'full', full_price,
    'lesson_topic', lesson_topic, 'notes_topic', notes_topic, 'notes_form', notes_form, 'notes_ready', notes_ready)
  from (select *, coalesce(now() < (offer_until + 1)::timestamp at time zone 'Africa/Dar_es_Salaam', false) o from public.sow_settings) s
$$;
-- Owner only.
create or replace function public.sow_admin_prices_set(s jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare k text; v jsonb;
begin
  if not public.srs_is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  if jsonb_typeof(s->'notes_ready') is distinct from 'object' then return jsonb_build_object('error','invalid'); end if;
  for k, v in select * from jsonb_each(s->'notes_ready') loop
    if length(k) > 60 or jsonb_typeof(v) <> 'array' or not v <@ '["I","II","III","IV"]'::jsonb then return jsonb_build_object('error','invalid'); end if;
  end loop;
  if nullif(s->>'offer_until','') is not null and (s->>'offer_price')::int >= (s->>'usual')::int then return jsonb_build_object('error','offer_not_lower'); end if;
  update public.sow_settings set scheme = (s->>'usual')::int, offer_price = (s->>'offer_price')::int, offer_until = nullif(s->>'offer_until','')::date,
    start_price = (s->>'start')::int, full_price = (s->>'full')::int, lesson_topic = (s->>'lesson_topic')::int,
    notes_topic = (s->>'notes_topic')::int, notes_form = (s->>'notes_form')::int, notes_ready = s->'notes_ready', updated_at = now()
  where id;
  return public.sow_prices();
exception when check_violation or not_null_violation or invalid_text_representation or numeric_value_out_of_range or datetime_field_overflow or invalid_datetime_format then
  return jsonb_build_object('error','invalid');
end $$;
revoke all on function public.sow_admin_prices_set(jsonb) from public, anon;
grant execute on function public.sow_admin_prices_set(jsonb) to authenticated, service_role;
