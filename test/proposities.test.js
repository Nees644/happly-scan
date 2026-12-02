// test/proposities.test.js
// Proposities testen op een eigen adres (2 december 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PROPOSITIES, paginaVoorDomein, propositieVan, bezoekRij, overzicht } from "../proposities.js";

test("een eigen domein toont de pagina van de propositie", () => {
  assert.equal(paginaVoorDomein("100dagenstart.nl"), "/eerste-100-dagen");
  assert.equal(paginaVoorDomein("www.100dagenstart.nl"), "/eerste-100-dagen");
  assert.equal(paginaVoorDomein("scan.happly.nl"), null);
  assert.equal(paginaVoorDomein("happly.nl"), null, "happly.nl staat niet op Vercel");
});

test("een bezoek hoort bij de juiste propositie", () => {
  assert.equal(propositieVan("100dagenstart.nl", "/"), "nieuwe_rol");
  assert.equal(propositieVan("scan.happly.nl", "/eerste-100-dagen"), "nieuwe_rol");
  assert.equal(propositieVan("scan.happly.nl", "/voor-coaches.html"), "coaches");
  assert.equal(propositieVan("happly.nl", "/"), "sterker");
  assert.equal(propositieVan("scan.happly.nl", "/scan"), null);
});

test("bots tellen niet mee en er gaat geen persoonsgegeven mee", () => {
  assert.equal(bezoekRij({ p: "/voor-coaches", h: "scan.happly.nl" }, "Googlebot/2.1"), null);
  const r = bezoekRij({ p: "/voor-coaches", h: "scan.happly.nl", s: "InMail", r: "www.linkedin.com" }, "Mozilla/5.0");
  assert.deepEqual(Object.keys(r).sort(), ["bron", "host", "pad", "propositie", "verwijzer"]);
  assert.equal(r.bron, "inmail"); assert.equal(r.verwijzer, "linkedin.com");
});

test("het overzicht telt bezoeken en conversies per periode", () => {
  const nu = new Date("2026-12-31T12:00:00Z");
  const dag = n => new Date(nu.getTime() - n * 864e5).toISOString();
  const b = [{ propositie: "nieuwe_rol", created_at: dag(1) }, { propositie: "nieuwe_rol", created_at: dag(20) }, { propositie: "nieuwe_rol", created_at: dag(60) }];
  const t = {
    sterker_aanmeldingen: [{ created_at: dag(2), product_code: "SOW-ROL" }, { created_at: dag(2), product_code: "SOW-LEID" }],
    whitepaper_aanvragen: [{ created_at: dag(3), herkomst: "nieuwe_rol" }, { created_at: dag(3), herkomst: "linkedin" }]
  };
  const o = overzicht(b, t, nu).find(x => x.slug === "nieuwe_rol");
  assert.deepEqual(o.bezoeken, { d7: 1, d30: 2, totaal: 3 });
  assert.equal(o.conversies.find(c => c.soort === "aanmelding").totaal, 1);
  assert.equal(o.conversies.find(c => c.soort === "whitepaper").totaal, 1);
  assert.equal(o.ratio30, 100);
});

test("de pagina's meten, de routes en de migratie kloppen", () => {
  for (const f of ["eerste-100-dagen.html", "voor-coaches.html", "whitepaper.html", "proefkwartier.html"])
    assert.ok(readFileSync(new URL("../" + f, import.meta.url), "utf8").includes('sendBeacon("/api/bezoek"'), f);
  assert.ok(readFileSync(new URL("../happly.html", import.meta.url), "utf8").includes('sendBeacon("https://scan.happly.nl/api/bezoek"'));
  const v = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  for (const r of ["bezoek", "proposities"]) assert.ok(v.rewrites.some(x => x.source === "/api/" + r && x.destination === "/api/sterker?r=" + r), r);
  const sql = readFileSync(new URL("../migratie-proposities-2026-12-02.sql", import.meta.url), "utf8");
  assert.ok(sql.includes("to service_role;") && !/to (anon|authenticated)/.test(sql));
  assert.ok(readFileSync(new URL("../middleware.js", import.meta.url), "utf8").includes("paginaVoorDomein(host)"));
  assert.ok(PROPOSITIES.every(p => p.slug && p.naam && p.url && p.conversies.length));
});
