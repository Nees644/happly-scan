// test/eerste-100-dagen.test.js
// De pagina De eerste 100 dagen als leidinggevende (1 december 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const P = readFileSync(new URL("../eerste-100-dagen.html", import.meta.url), "utf8");

test("twaalf thema's en de vier onderdelen", () => {
  assert.equal((P.match(/class="thema"/g) || []).length, 12);
  for (const w of ["Startgesprek", "Twaalf kwartieren", "Zetjes tussendoor", "Eindgesprek"]) assert.ok(P.includes(w), w);
});

test("geen bedrag in de pagina zelf, het komt uit de database", () => {
  assert.ok(!/€\s?\d|\b695\b|&euro;/.test(P), "geen hardgecodeerd bedrag");
  assert.ok(P.includes("/api/sterker-aanmelden"));
});

test("aanmelden gaat naar het programma voor leidinggevenden", () => {
  assert.ok(P.includes("/sterker-aanmelden?p=leider&amp;src=eerste_100_dagen"));
});

test("taalregels", () => {
  const tekst = P.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  assert.ok(!/—/.test(tekst), "geen gedachtestreepje");
  assert.ok(!/!/.test(tekst.replace("<!DOCTYPE", "")), "geen uitroepteken");
});
