-- Proposities testen: bezoeken tellen, 2 december 2026.
-- Geen cookies, geen IP-adres: alleen propositie, pad, domein, bron en het
-- domein waar de bezoeker vandaan kwam.
-- Alleen toevoegen. Herhaalbaar. Eindigt met een controleregel.

create table if not exists public.propositie_bezoeken (
  id          bigserial primary key,
  created_at  timestamptz not null default now(),
  propositie  text not null,
  pad         text,
  host        text,
  bron        text,
  verwijzer   text
);

create index if not exists propositie_bezoeken_idx on public.propositie_bezoeken (propositie, created_at desc);

alter table public.propositie_bezoeken enable row level security;
-- Regel sinds 30 oktober 2026: alleen de service-sleutel, niets aan anon of authenticated.
grant select, insert, update, delete on public.propositie_bezoeken to service_role;
grant usage, select on sequence public.propositie_bezoeken_id_seq to service_role;

select (select count(*) from public.propositie_bezoeken) as bezoeken;
