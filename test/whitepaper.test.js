// test/whitepaper.test.js
// De whitepaper Eén kleine stap per week (30 november 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { controleer, vraagAan, lezerMail, PAD, DOWNLOAD_URL } from "../whitepaper.js";

function nepDb(){
  const rijen = [];
  return { rijen, from(){ return { insert(r){ rijen.push(r); return { select(){ return { single: async () => ({ data: { id: "x" } }) }; } }; } }; } };
}

test("de aanvraag wordt gecontroleerd", () => {
  const a = controleer({ naam: "Sanne de Vries", email: "Sanne@Voorbeeld.nl", src: "site_vragen" });
  assert.equal(a.email, "sanne@voorbeeld.nl"); assert.equal(a.herkomst, "site_vragen"); assert.equal(a.organisatie, null);
  assert.throws(() => controleer({ naam: "S", email: "s@v.nl" }), /naam/);
  assert.throws(() => controleer({ naam: "Sanne", email: "geen" }), /e-mailadres/);
});

test("een aanvraag wordt opgeslagen en geeft de downloadlink", async () => {
  const db = nepDb();
  const uit = await vraagAan(db, { naam: "Sanne de Vries", email: "sanne@voorbeeld.nl" });
  assert.equal(uit.download, PAD);
  assert.equal(db.rijen.length, 1);
});

test("de pdf, de voorkant en de mail kloppen", () => {
  assert.ok(existsSync(new URL(".." + PAD, import.meta.url)), "de pdf ontbreekt");
  assert.ok(existsSync(new URL("../downloads/whitepaper-voorkant.png", import.meta.url)));
  const m = lezerMail({ naam: "Sanne de Vries" });
  assert.ok(m.html.includes(DOWNLOAD_URL)); assert.ok(m.html.includes("Sanne,"));
  assert.ok(!/[—!]/.test(m.html + m.subject), "geen gedachtestreepje of uitroepteken");
});

test("de migratie geeft alleen de service-sleutel toegang", () => {
  const sql = readFileSync(new URL("../migratie-whitepaper-2026-11-30.sql", import.meta.url), "utf8");
  assert.ok(sql.includes("grant select, insert, update, delete on public.whitepaper_aanvragen to service_role;"));
  assert.ok(!/to (anon|authenticated)/.test(sql));
});

test("de route en de site wijzen naar de whitepaper", () => {
  const v = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.ok(v.rewrites.some(r => r.source === "/api/whitepaper" && r.destination === "/api/sterker?r=whitepaper"));
  const site = readFileSync(new URL("../happly.html", import.meta.url), "utf8");
  assert.ok((site.match(/scan\.happly\.nl\/whitepaper/g) || []).length >= 2);
  assert.ok(site.includes("STAP-methode"));
  const pagina = readFileSync(new URL("../whitepaper.html", import.meta.url), "utf8");
  assert.ok(pagina.includes("/api/whitepaper")); assert.ok(!/[—!]/.test(pagina.replace(/<!DOCTYPE/,"").replace(/!==|!r\.ok|!u\.ok/g,"")));
});
