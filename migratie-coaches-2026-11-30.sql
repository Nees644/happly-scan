-- Werving van coaches voor Sterker op je werk, 30 november 2026.
-- Een coach meldt zich aan op /voor-coaches en gaat door naar de kennismaking.
-- Alleen toevoegen. Herhaalbaar. Eindigt met een controleregel.

create table if not exists public.coach_aanmeldingen (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  naam          text not null,
  email         text not null,
  telefoon      text,
  achtergrond   text not null check (achtergrond in ('loopbaan','leiderschap','vitaliteit','gedrag','anders')),
  praktijk      text,
  toelichting   text,
  herkomst      text,
  -- Voor de opvolging: kennismaking, opleiding, gecertificeerd of niet verder.
  status        text not null default 'aangemeld'
                check (status in ('aangemeld','kennismaking','opleiding','gecertificeerd','geen'))
);

create index if not exists coach_aanmeldingen_tijd_idx on public.coach_aanmeldingen (created_at desc);

alter table public.coach_aanmeldingen enable row level security;
-- Regel sinds 30 oktober 2026: alleen de service-sleutel, niets aan anon of authenticated.
grant select, insert, update, delete on public.coach_aanmeldingen to service_role;

select (select count(*) from public.coach_aanmeldingen) as aanmeldingen;
