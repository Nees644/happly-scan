-- Sterker in je nieuwe rol: de eerste 100 dagen als leidinggevende, 1 december 2026.
--
-- Een eigen product naast de drie programma's van 26 november. Voor nieuwe en
-- gepromoveerde leidinggevenden: welkomstgesprek met welkomstkaart, vier weken
-- een half uur en acht weken een kwartier met een vaste coach, Zetjes,
-- eindgesprek en het Leidersbeeld bij start en eind. Bedrag excl. btw.
--
-- Alleen toevoegen. Herhaalbaar. Eindigt met een controleregel.

insert into public.producten
  (code, naam, prijs_ex_btw, interval, soort, fase, groep, prijsniveau, betaalwijze, bevat, voorwaarde)
values
('SOW-ROL', 'Sterker in je nieuwe rol, de eerste 100 dagen', 175000, 'eenmalig', 'programma', 'B', 'SOW', null, 'vooraf',
  'Welkomstgesprek met welkomstkaart, vier weken een half uur en acht weken een kwartier met een vaste coach, Zetjes, eindgesprek en het Leidersbeeld bij start en eind',
  'Per leidinggevende')
on conflict (code) do update set naam = excluded.naam, prijs_ex_btw = excluded.prijs_ex_btw,
  bevat = excluded.bevat, voorwaarde = excluded.voorwaarde, soort = excluded.soort, groep = excluded.groep, actief = true;

-- Controle: het nieuwe product staat er en is actief.
select code, naam, prijs_ex_btw, actief from public.producten where code = 'SOW-ROL';
