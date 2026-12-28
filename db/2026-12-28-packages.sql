-- Packages in the scheme-of-work shop. Orders sent without a package (old page still open) keep the old price and the logbook.
alter table public.sow_orders add column if not exists pkg text not null default 'legacy';
alter table public.sow_orders drop constraint if exists sow_orders_pkg_check;
alter table public.sow_orders add constraint sow_orders_pkg_check check (pkg in ('legacy','scheme','start','full'));

-- The price list. The opening offer is advertised until 11 Jan 2027; orders get 6 hours of grace after midnight.
create or replace function public.sow_price(p_pkg text, p_at timestamptz default now()) returns integer
language sql immutable set search_path to '' as $$
  select case p_pkg when 'scheme' then case when p_at < timestamptz '2027-01-12 06:00:00+03' then 1000 else 2000 end
                    when 'start' then 3500 when 'full' then 12500 else 2000 end
$$;
create or replace function public.sow_prices() returns jsonb
language sql stable set search_path to '' as $$
  select jsonb_build_object('offer', now() < timestamptz '2027-01-12 00:00:00+03',
    'scheme', case when now() < timestamptz '2027-01-12 00:00:00+03' then 1000 else 2000 end,
    'start', public.sow_price('start'), 'full', public.sow_price('full'))
$$;
revoke all on function public.sow_price(text, timestamptz) from public;
revoke all on function public.sow_prices() from public;
grant execute on function public.sow_price(text, timestamptz), public.sow_prices() to anon, authenticated, service_role;

create or replace function public.sow_azam_create(p_key text, o jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $function$
declare ph text := public.sow_phone(o->>'phone'); r public.sow_orders; pk text := coalesce(nullif(o->>'pkg',''),'legacy');
begin
  if not public.sow_server_ok(p_key) then raise exception 'not allowed' using errcode = '42501'; end if;
  if (select count(*) from public.sow_orders where phone = ph and status = 'pending') >= 5 then
    return jsonb_build_object('error','too_many');
  end if;
  insert into public.sow_orders (lang,name,phone,region,district,school,subject,form,term,ppw,txn,pay_method,provider,pkg,amount)
  values (coalesce(o->>'lang','sw'), trim(o->>'name'), ph, o->>'region', o->>'district', trim(o->>'school'),
          o->>'subject', o->>'form', o->>'term', (o->>'ppw')::int,
          'AZP-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)), 'azampay', o->>'provider', pk, public.sow_price(pk))
  returning * into r;
  return jsonb_build_object('id', r.id, 'txn', r.txn, 'amount', r.amount, 'phone', r.phone);
exception when check_violation or invalid_text_representation or not_null_violation then
  return jsonb_build_object('error','invalid');
end $function$;

create or replace function public.sow_create_order(o jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $function$
declare ph text := public.sow_phone(o->>'phone'); t text := public.sow_extract_txn(o->>'txn'); pk text := coalesce(nullif(o->>'pkg',''),'legacy');
        pp text := nullif(public.sow_phone(coalesce(o->>'pay_phone', o->>'phone')), ''); r public.sow_orders; m text;
begin
  if (select count(*) from public.sow_orders where phone = ph and status = 'pending') >= 5 then
    return jsonb_build_object('error','too_many');
  end if;
  if exists (select 1 from public.sow_orders where public.sow_txn_key(txn) = public.sow_txn_key(t) and status <> 'rejected') then
    return jsonb_build_object('error','txn_used');
  end if;
  insert into public.sow_orders (lang,name,phone,region,district,school,subject,form,term,ppw,txn,pay_phone,pkg,amount)
  values (coalesce(o->>'lang','sw'), trim(o->>'name'), ph, o->>'region', o->>'district', trim(o->>'school'),
          o->>'subject', o->>'form', o->>'term', (o->>'ppw')::int, t, case when pp ~ '^[0-9]{9}$' then pp end, pk, public.sow_price(pk))
  returning * into r;
  m := public.sow_try_match(r.id);
  return jsonb_build_object('id', r.id, 'txn', t, 'pkg', r.pkg, 'amount', r.amount, 'status', case when m = 'confirmed' then 'confirmed' else r.status end);
exception when check_violation or invalid_text_representation or not_null_violation then
  return jsonb_build_object('error','invalid');
end $function$;

create or replace function public.sow_lookup(p_phone text, p_txn text) returns jsonb
language sql stable security definer set search_path to '' as $function$
  select coalesce((select jsonb_build_object('id', id, 'status', status, 'subject', subject, 'form', form, 'term', term, 'pkg', pkg, 'amount', amount,
           'token', case when status = 'confirmed' then token end)
    from public.sow_orders where phone = public.sow_phone(p_phone) and public.sow_txn_key(txn) = public.sow_txn_key(public.sow_extract_txn(p_txn))
    order by created_at desc limit 1), jsonb_build_object('error','not_found'))
$function$;

-- Owner only: a customer who paid the difference moves to a package; the same download page then opens the logbook.
create or replace function public.sow_admin_pkg(p_id uuid, p_pkg text) returns jsonb
language plpgsql security definer set search_path to '' as $function$
begin
  if not public.srs_is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_pkg is null or p_pkg not in ('start','full') then raise exception 'bad package'; end if;
  update public.sow_orders set pkg = p_pkg, amount = public.sow_price(p_pkg) where id = p_id and status = 'confirmed' and pkg = 'scheme';
  return jsonb_build_object('ok', found);
end $function$;
revoke all on function public.sow_admin_pkg(uuid, text) from public, anon;
grant execute on function public.sow_admin_pkg(uuid, text) to authenticated, service_role;
