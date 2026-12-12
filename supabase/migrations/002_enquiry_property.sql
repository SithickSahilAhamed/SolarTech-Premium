alter table public.enquiries
  add column property text not null default ''
    check (property in ('', 'residential', 'commercial', 'other'));

alter table public.enquiries drop constraint enquiries_status_check;
alter table public.enquiries add constraint enquiries_status_check
  check (status in ('New','Contacted','Site Visit Scheduled','Quotation Sent','Confirmed',
    'Installation In Progress','Completed','Closed'));

create or replace function public.submit_enquiry(entry jsonb, client_key text) returns text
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

  insert into public.enquiries(id,name,phone,email,city,service,product,bill,message,consent,property)
  values (request_id,entry->>'name',entry->>'phone',entry->>'email',entry->>'city',entry->>'service',
    entry->>'product',(entry->>'bill')::integer,entry->>'message',(entry->>'consent')::boolean,
    coalesce(entry->>'property', ''));
  insert into public.enquiry_notifications(enquiry) values (request_id);
  return 'saved';
end; $$;
