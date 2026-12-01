-- Private supplier list, cost sheet and supplier quote requests for the /suministros
-- catalog. Schema only: the rows (suppliers, costs) live in the database, not in this
-- public repository. RLS on with no policies, so the website (anon key) can't read them.
-- Applied to project zabbeoqmhoomxgtagvaz on 2026-12-01.
create table if not exists public.bonlife_supplier (
  id text primary key,
  name text not null,
  phone text, whatsapp text, email text, address text, website text, notes text
);
create table if not exists public.bonlife_supply_cost (
  product_slug text primary key,
  product text not null,
  unit text,
  supplier_id text references public.bonlife_supplier(id),
  supplier_product text,
  supplier_url text,
  cost_rd numeric,               -- supplier's listed price
  cost_includes_itbis boolean,   -- null = not stated
  sale_price_rd numeric,         -- our website price (ITBIS included)
  markup numeric generated always as (round(sale_price_rd / nullif(cost_rd, 0), 2)) stored,
  status text not null,          -- confirmed | price_rose | estimated | quote_only
  checked_on date not null default current_date,
  notes text
);

-- Quote requests emailed from jeffrey@bonlifeoil.info. Insert a row, then call
-- public.bonlife_send_quote_request(id): it posts to the bonlife-automation edge function
-- (route quote-request) with the cron secret, which sends via Resend and records the result.
create table if not exists public.bonlife_quote_request (
  id uuid primary key default gen_random_uuid(),
  supplier_id text references public.bonlife_supplier(id),
  to_email text not null,
  subject text not null,
  body_text text not null,
  for_customer text,             -- which client order this quote is for
  status text not null default 'queued',  -- queued | sent | failed | answered
  resend_id text,
  error text,
  reply_summary text,            -- supplier's answer (prices), filled in when it arrives
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.bonlife_supplier enable row level security;
alter table public.bonlife_supply_cost enable row level security;
alter table public.bonlife_quote_request enable row level security;
revoke all on public.bonlife_supplier, public.bonlife_supply_cost, public.bonlife_quote_request from anon, authenticated;

create or replace function public.bonlife_send_quote_request(p_id uuid)
returns bigint language sql security definer set search_path = public as $$
  select net.http_post(
    url := 'https://zabbeoqmhoomxgtagvaz.supabase.co/functions/v1/bonlife-automation/quote-request',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'bonlife_cron_secret' limit 1)),
    body := jsonb_build_object('id', p_id),
    timeout_milliseconds := 30000);
$$;
revoke all on function public.bonlife_send_quote_request(uuid) from public, anon, authenticated;
