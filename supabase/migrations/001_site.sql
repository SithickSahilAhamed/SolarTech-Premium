begin;

create table public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;

create function public.is_site_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists(select 1 from public.site_admins where user_id = (select auth.uid())); $$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to authenticated;

create table public.site_content (
  kind text not null check (kind in ('service','product','project','settings')),
  slug text not null check (slug ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  published boolean not null default false,
  primary key (kind,slug)
);
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
create policy public_content on public.site_content for select to anon, authenticated using (published);
create policy admin_content on public.site_content for all to authenticated
  using ((select public.is_site_admin())) with check ((select public.is_site_admin()));

create table public.enquiries (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 2 and 100),
  phone text not null check (phone ~ '^\+?[0-9]{10,15}$'),
  email text not null default '' check (length(email) <= 254),
  city text not null check (length(city) between 2 and 120),
  service text not null check (service ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  product text not null default '' check (length(product) <= 80),
  bill integer check (bill between 0 and 10000000),
  message text not null default '' check (length(message) <= 2000),
  consent boolean not null check (consent),
  status text not null default 'New' check (status in ('New','Contacted','Site Visit Scheduled','Quotation Sent','Confirmed','Completed','Closed'))
);
create index enquiries_recent on public.enquiries (created_at desc);
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
grant select, update (status) on public.enquiries to authenticated;
create policy admin_enquiries_read on public.enquiries for select to authenticated using ((select public.is_site_admin()));
create policy admin_enquiries_status on public.enquiries for update to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));

create table public.enquiry_limits (
  ip_key text not null,
  period timestamptz not null,
  attempts smallint not null,
  primary key (ip_key, period)
);
create table public.enquiry_notifications (
  enquiry uuid primary key references public.enquiries on delete cascade,
  available_at timestamptz not null default now(),
  attempts integer not null default 0,
  sent_at timestamptz
);
alter table public.enquiry_limits enable row level security;
alter table public.enquiry_notifications enable row level security;
revoke all on public.enquiry_limits, public.enquiry_notifications from anon, authenticated;

create function public.submit_enquiry(entry jsonb, client_key text) returns text
  language plpgsql security definer set search_path = '' as $$
declare
  request_id uuid := (entry->>'id')::uuid;
  hit_count smallint;
begin
  perform pg_advisory_xact_lock(hashtextextended(request_id::text, 33));
  if exists(select 1 from public.enquiries where id = request_id) then return 'duplicate'; end if;
  insert into public.enquiry_limits as rates(ip_key, period, attempts)
    values (client_key, date_trunc('hour', now()), 1)
    on conflict (ip_key, period) do update set attempts = least(rates.attempts + 1, 6)
    returning attempts into hit_count;
  if hit_count > 5 then return 'limited'; end if;
  insert into public.enquiries(id,name,phone,email,city,service,product,bill,message,consent)
  values (request_id,entry->>'name',entry->>'phone',entry->>'email',entry->>'city',entry->>'service',
    entry->>'product',(entry->>'bill')::integer,entry->>'message',(entry->>'consent')::boolean);
  insert into public.enquiry_notifications(enquiry) values (request_id);
  return 'saved';
end; $$;
revoke all on function public.submit_enquiry(jsonb,text) from public, anon, authenticated;
grant execute on function public.submit_enquiry(jsonb,text) to service_role;

create function public.claim_enquiry_notifications(only_id uuid default null) returns table (enquiry uuid)
  language sql security definer set search_path = '' as $$
  update public.enquiry_notifications as tasks
    set available_at = now() + make_interval(mins => least(720, 15 * (1 + tasks.attempts))), attempts = tasks.attempts + 1
    where tasks.enquiry in (
      select next.enquiry from public.enquiry_notifications next
        where next.sent_at is null and next.attempts < 20 and next.available_at <= now() and (only_id is null or next.enquiry = only_id)
        order by next.available_at limit 10 for update skip locked
    ) returning tasks.enquiry;
$$;
revoke all on function public.claim_enquiry_notifications(uuid) from public, anon, authenticated;
grant execute on function public.claim_enquiry_notifications(uuid) to service_role;
grant select, update (sent_at) on public.enquiry_notifications to service_role;
grant delete on public.enquiry_limits to service_role;

create table public.daily_visits (
  day date primary key,
  views bigint not null check (views >= 0)
);
alter table public.daily_visits enable row level security;
revoke all on public.daily_visits from anon, authenticated;
grant select on public.daily_visits to authenticated;
create policy admin_daily_visits on public.daily_visits for select to authenticated using ((select public.is_site_admin()));
create function public.record_visit() returns void
  language sql security definer set search_path = '' as $$
    insert into public.daily_visits as visits(day,views) values ((now() at time zone 'Asia/Kolkata')::date,1)
    on conflict (day) do update set views = visits.views + 1;
$$;
revoke all on function public.record_visit() from public, anon, authenticated;
grant execute on function public.record_visit() to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values ('site-photos','site-photos',true,5242880,array['image/webp'])
  on conflict (id) do nothing;
create policy admin_photo_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'site-photos' and (select public.is_site_admin()));
create policy admin_photo_read on storage.objects for select to authenticated
  using (bucket_id = 'site-photos' and (select public.is_site_admin()));

commit;
