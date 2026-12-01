-- Rebuilds bonlifeoil.info (Vercel deploy hook in Vault: bonlife_vercel_deploy_hook) so
-- blog posts are published as prebuilt pages: 5+ minutes after the last change to a
-- published post (debounced, checked every 10 minutes), and once a day regardless.
-- Applied to project zabbeoqmhoomxgtagvaz on 2026-11-20 (timeout raised to 30 s the same day).
create table if not exists public.bonlife_site_rebuild (
  id int primary key default 1 check (id = 1),
  requested_at timestamptz,
  last_triggered_at timestamptz,
  last_request_id bigint
);
alter table public.bonlife_site_rebuild enable row level security;
insert into public.bonlife_site_rebuild (id) values (1) on conflict do nothing;

create or replace function public.bonlife_request_site_rebuild()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if not (old.status = 'published' or new.status = 'published') then return null; end if;
    if new.status is not distinct from old.status
       and new.slug is not distinct from old.slug
       and new.title is not distinct from old.title
       and new.content is not distinct from old.content
       and new.excerpt is not distinct from old.excerpt
       and new.meta_description is not distinct from old.meta_description
       and new.schema_markup is not distinct from old.schema_markup
       and new.published_at is not distinct from old.published_at
       and new.town_id is not distinct from old.town_id then
      return null;
    end if;
  elsif tg_op = 'INSERT' then
    if new.status is distinct from 'published' then return null; end if;
  elsif tg_op = 'DELETE' then
    if old.status is distinct from 'published' then return null; end if;
  end if;
  update public.bonlife_site_rebuild set requested_at = now() where id = 1;
  return null;
end $$;

drop trigger if exists bonlife_blog_posts_rebuild on public.blog_posts;
create trigger bonlife_blog_posts_rebuild
  after insert or update or delete on public.blog_posts
  for each row execute function public.bonlife_request_site_rebuild();

create or replace function public.bonlife_site_rebuild_tick(force boolean default false)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  s public.bonlife_site_rebuild;
  hook text;
begin
  select * into s from public.bonlife_site_rebuild where id = 1 for update;
  if not force and (s.requested_at is null or s.requested_at > now() - interval '5 minutes') then
    return false;
  end if;
  select decrypted_secret into hook from vault.decrypted_secrets where name = 'bonlife_vercel_deploy_hook';
  if hook is null then raise warning 'bonlife_vercel_deploy_hook missing from Vault'; return false; end if;
  update public.bonlife_site_rebuild
     set last_request_id = net.http_post(url := hook, body := '{}'::jsonb, timeout_milliseconds := 30000),
         last_triggered_at = now(),
         requested_at = null
   where id = 1;
  return true;
end $$;

revoke all on function public.bonlife_site_rebuild_tick(boolean) from public, anon, authenticated;
revoke all on function public.bonlife_request_site_rebuild() from public, anon, authenticated;
revoke all on table public.bonlife_site_rebuild from anon, authenticated;

select cron.schedule('bonlife-blog-rebuild-check', '*/10 * * * *', $$select public.bonlife_site_rebuild_tick(false)$$);
select cron.schedule('bonlife-daily-site-rebuild', '41 9 * * *', $$select public.bonlife_site_rebuild_tick(true)$$);
