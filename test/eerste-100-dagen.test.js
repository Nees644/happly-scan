// test/eerste-100-dagen.test.js
// De pagina De eerste 100 dagen als leidinggevende (1 december 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const P = readFileSync(new URL("../eerste-100-dagen.html", import.meta.url), "utf8");

test("twaalf thema's en de vier onderdelen", () => {
  assert.equal((P.match(/class="thema"/g) || []).length, 12);
  for (const w of ["Welkomstgesprek", "welkomstkaart", "Vier weken een half uur", "Acht weken een kwartier", "Eindgesprek", "Sterker in je<br><em>nieuwe rol.</em>"]) assert.ok(P.includes(w), w);
  assert.ok(P.includes("/whitepaper?src=nieuwe_rol"), "whitepaper");
});

test("geen bedrag in de pagina zelf, het komt uit de database", () => {
  assert.ok(!/€\s?\d|\b695\b|\b1\.?750\b|&euro;/.test(P), "geen hardgecodeerd bedrag");
  assert.ok(P.includes('x.soort === "nieuwe_rol"'));
  assert.ok(P.includes("/api/sterker-aanmelden"));
});

test("aanmelden gaat naar Sterker in je nieuwe rol", () => {
  assert.ok(P.includes("/sterker-aanmelden?p=nieuwe_rol&amp;src=nieuwe_rol"));
  const sql = readFileSync(new URL("../migratie-nieuwe-rol-2026-12-01.sql", import.meta.url), "utf8");
  assert.match(sql, /'SOW-ROL', 'Sterker in je nieuwe rol, de eerste 100 dagen', 175000/);
});

test("taalregels", () => {
  const tekst = P.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  assert.ok(!/—/.test(tekst), "geen gedachtestreepje");
  assert.ok(!/!/.test(tekst.replace("<!DOCTYPE", "")), "geen uitroepteken");
});

test("100dagenstart.nl toont de pagina op de voordeur", () => {
  const mw = readFileSync(new URL("../middleware.js", import.meta.url), "utf8");
  assert.ok(mw.includes("100dagenstart") && mw.includes('new URL("/eerste-100-dagen", request.url)'));
});
