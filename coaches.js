// coaches.js
// Werving van coaches voor Sterker op je werk (30 november 2026).
// Een coach laat zijn gegevens achter op /voor-coaches. De aanmelding komt in
// coach_aanmeldingen, de coach krijgt een bevestiging, hallo@happly.nl een
// bericht, en de coach gaat door naar de kennismaking met naam en mailadres
// alvast ingevuld. Geen bedragen in deze teksten: die komen in het gesprek.

import { stuur, voorwoord, p, ontsnap, MELDING_AAN } from "./sterker.js";

export const CAL_URL = "https://cal.com/maarten-neeskens-aoijqe/kennismaking";

export const ACHTERGRONDEN = {
  loopbaan: "Loopbaan en ontwikkeling",
  leiderschap: "Leiderschap en teams",
  vitaliteit: "Vitaliteit en energie",
  gedrag: "Gedrag en gewoonten",
  anders: "Iets anders"
};

export function fout(melding, status = 400){
  return Object.assign(new Error(melding), { status });
}

const tekst = (v, max = 200) => String(v ?? "").trim().slice(0, max);

export function controleer(invoer = {}){
  const uit = {
    naam: tekst(invoer.naam, 120),
    email: tekst(invoer.email, 200).toLowerCase(),
    telefoon: tekst(invoer.telefoon, 40) || null,
    achtergrond: ACHTERGRONDEN[invoer.achtergrond] ? invoer.achtergrond : null,
    praktijk: tekst(invoer.praktijk, 200) || null,
    toelichting: tekst(invoer.toelichting, 1500) || null,
    herkomst: /^[a-z0-9_-]{1,40}$/i.test(String(invoer.src || "")) ? String(invoer.src).toLowerCase() : null
  };
  if (uit.naam.length < 2) throw fout("Vul je naam in.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(uit.email)) throw fout("Vul een geldig e-mailadres in.");
  if (!uit.achtergrond) throw fout("Kies waar je als coach vooral mee werkt.");
  return uit;
}

export function calLink(a){
  const u = new URL(CAL_URL);
  u.searchParams.set("name", a.naam);
  u.searchParams.set("email", a.email);
  u.searchParams.set("notes", ["Coach voor Sterker op je werk", `Werkt vooral met: ${ACHTERGRONDEN[a.achtergrond]}`, a.praktijk, a.toelichting].filter(Boolean).join("\n"));
  return u.toString();
}

export function coachMail(a){
  const voornaam = ontsnap(a.naam.split(/\s+/)[0]);
  return {
    subject: "Je aanmelding als coach voor Sterker op je werk",
    html: voorwoord(
      p(`${voornaam},`) +
      p("Dank je voor je aanmelding als coach voor Sterker op je werk. In een kennismaking van 20 minuten bespreken we wat het voor jouw praktijk kan betekenen, hoe de opleiding eruitziet en wat het voordeel voor founding coaches is.") +
      p(`Heb je nog geen moment gekozen? <a href="${calLink(a)}" style="color:#D6026F">Plan hier je kennismaking</a>.`) +
      p("Hartelijke groet,<br>Maarten Neeskens<br>Happly")
    )
  };
}

export function meldingMail(a){
  const r = (k, v) => v ? `<tr><td style="padding:3px 12px 3px 0;color:#6A5A78;font-size:13px">${k}</td><td style="font-size:13px">${ontsnap(v)}</td></tr>` : "";
  return {
    subject: `Coach: ${a.naam}`,
    html: voorwoord(p("<b>Nieuwe aanmelding als coach</b>") +
      `<table role="presentation">${r("Naam", a.naam)}${r("E-mail", a.email)}${r("Telefoon", a.telefoon)}${r("Werkt met", ACHTERGRONDEN[a.achtergrond])}${r("Praktijk", a.praktijk)}${r("Toelichting", a.toelichting)}${r("Herkomst", a.herkomst)}</table>`)
  };
}

export async function meldAan(db, invoer){
  const a = controleer(invoer);
  const ins = await db.from("coach_aanmeldingen").insert(a).select("id").single();
  if (ins.error) throw new Error(`aanmelding opslaan mislukt: ${ins.error.message}`);
  try{ await stuur(a.email, coachMail(a)); }catch(e){ /* de link staat ook op de pagina */ }
  try{ await stuur(MELDING_AAN, meldingMail(a)); }catch(e){ /* de aanmelding staat er */ }
  return { cal: calLink(a) };
}
