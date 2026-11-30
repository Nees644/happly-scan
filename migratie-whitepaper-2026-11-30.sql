-- De whitepaper Eén kleine stap per week, 30 november 2026.
-- Wie de whitepaper downloadt, laat naam en mailadres achter.
-- Alleen toevoegen. Herhaalbaar. Eindigt met een controleregel.

create table if not exists public.whitepaper_aanvragen (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  naam          text not null,
  email         text not null,
  organisatie   text,
  herkomst      text,
  -- Voor de opvolging: benaderd, gesprek, klant of niets.
  status        text not null default 'gedownload'
                check (status in ('gedownload','benaderd','gesprek','klant','geen'))
);

create index if not exists whitepaper_aanvragen_tijd_idx on public.whitepaper_aanvragen (created_at desc);

alter table public.whitepaper_aanvragen enable row level security;
-- Regel sinds 30 oktober 2026: alleen de service-sleutel, niets aan anon of authenticated.
grant select, insert, update, delete on public.whitepaper_aanvragen to service_role;

select (select count(*) from public.whitepaper_aanvragen) as aanvragen;
