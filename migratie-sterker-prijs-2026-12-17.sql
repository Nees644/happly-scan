-- Sterker op je werk: nieuwe prijzen, 17 december 2026.
--
-- Besluit 17 december 2026: het traject is meer dan drie uur coaching. Elke
-- week drie momenten: het kwartier met de coach, dezelfde dag een korte mail
-- met de stap van de week, en halverwege de week een zetje. Daarbij hoort een
-- hogere prijs: 595 voor de start (was 395) en 795 voor leidinggevenden (was
-- 695). De jaarplek blijft 990. Bedragen excl. btw.
--
-- Werkregel: een prijswijziging is een nieuwe rij, de oude gaat op inactief.
-- Bestaande aanmeldingen houden hun bevroren bedrag.
--
-- Alleen toevoegen. Herhaalbaar. Eindigt met een controleregel.

insert into public.producten
  (code, naam, prijs_ex_btw, interval, soort, fase, groep, prijsniveau, betaalwijze, bevat, voorwaarde)
values
('SOW-START-2', 'Sterker op je werk, twaalf weken', 59500, 'eenmalig', 'programma', 'B', 'SOW', null, 'vooraf',
  'Twaalf weken elke week een kwartier met een vaste coach, de stap van de week per mail, een zetje halverwege de week en Zetjes voor tussendoor', 'Per deelnemer'),
('SOW-LEID-2', 'Sterker op je werk voor leidinggevenden, twaalf weken', 79500, 'eenmalig', 'programma', 'B', 'SOW', null, 'vooraf',
  'Twaalf weken elke week een kwartier met een vaste coach, de stap van de week per mail, een zetje halverwege de week, het Leidersbeeld en het team in beeld bij start en eind', 'Per leidinggevende')
on conflict (code) do update set naam = excluded.naam, prijs_ex_btw = excluded.prijs_ex_btw,
  bevat = excluded.bevat, voorwaarde = excluded.voorwaarde, soort = excluded.soort, groep = excluded.groep, actief = true;

update public.producten set actief = false where code in ('SOW-START', 'SOW-LEID');

-- Controle: de nieuwe rijen staan aan, de oude uit.
select code, prijs_ex_btw, actief from public.producten
 where code in ('SOW-START', 'SOW-LEID', 'SOW-START-2', 'SOW-LEID-2') order by code;
