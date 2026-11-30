// test/coaches.test.js
// Werving van coaches voor Sterker op je werk (30 november 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { controleer, calLink, meldAan, coachMail, CAL_URL } from "../coaches.js";

function nepDb(){
  const rijen = [];
  return { rijen, from(){ return { insert(r){ rijen.push(r); return { select(){ return { single: async () => ({ data: { id: "x" } }) }; } }; } }; } };
}
const GOED = { achtergrond: "leiderschap", naam: "Pieter Jansen", email: "Pieter@Coach.nl", praktijk: "jansencoaching.nl", src: "inmail" };

test("de aanmelding wordt gecontroleerd", () => {
  const a = controleer(GOED);
  assert.equal(a.email, "pieter@coach.nl"); assert.equal(a.herkomst, "inmail");
  assert.throws(() => controleer({ ...GOED, achtergrond: "iets" }), /Kies waar/);
  assert.throws(() => controleer({ ...GOED, email: "geen" }), /e-mailadres/);
});

test("de aanmelding wordt opgeslagen en gaat door naar de kennismaking", async () => {
  const db = nepDb();
  const uit = await meldAan(db, GOED);
  const u = new URL(uit.cal);
  assert.equal(u.origin + u.pathname, CAL_URL);
  assert.equal(u.searchParams.get("email"), "pieter@coach.nl");
  assert.match(u.searchParams.get("notes"), /Leiderschap en teams/);
  assert.equal(db.rijen.length, 1);
});

test("pagina en mail noemen geen bedragen en beloven geen klanten", () => {
  const pagina = readFileSync(new URL("../voor-coaches.html", import.meta.url), "utf8");
  const mail = coachMail(controleer(GOED)).html;
  for (const t of [pagina, mail]){
    assert.ok(!/€|&euro;|\beuro\b/i.test(t), "geen bedragen");
    assert.ok(!/klanten (voor je|krijg)|wij zorgen voor de klanten/i.test(t), "geen belofte van klanten");
    assert.ok(!/—/.test(t), "geen gedachtestreepje");
  }
  assert.ok(pagina.includes("Jij coacht.<br><em>Wij doen de rest.</em>"));
  assert.ok(pagina.includes("/api/coach"));
});

test("de migratie geeft alleen de service-sleutel toegang", () => {
  const sql = readFileSync(new URL("../migratie-coaches-2026-11-30.sql", import.meta.url), "utf8");
  assert.ok(sql.includes("grant select, insert, update, delete on public.coach_aanmeldingen to service_role;"));
  assert.ok(!/to (anon|authenticated)/.test(sql));
});

test("route en site wijzen naar de pagina voor coaches", () => {
  const v = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.ok(v.rewrites.some(r => r.source === "/api/coach" && r.destination === "/api/sterker?r=coach"));
  const site = readFileSync(new URL("../happly.html", import.meta.url), "utf8");
  assert.ok((site.match(/scan\.happly\.nl\/voor-coaches/g) || []).length >= 2);
});
