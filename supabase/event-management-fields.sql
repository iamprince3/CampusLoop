-- Adds optional event-management fields without altering existing registrations.
alter table public.events add column if not exists category text;
alter table public.events add column if not exists department text;
alter table public.events add column if not exists organizer text;
alter table public.events add column if not exists event_mode text check (event_mode in ('online', 'offline', 'hybrid'));
alter table public.events add column if not exists registration_deadline timestamptz;
alter table public.events add column if not exists external_registration_url text;
alter table public.events add column if not exists contact_email text;
