// whitepaper.js
// De whitepaper Eén kleine stap per week (30 november 2026). Wie hem wil
// lezen, laat naam en mailadres achter. De aanvraag komt in
// whitepaper_aanvragen, de lezer krijgt de downloadlink direct op de pagina en
// per mail, en hallo@happly.nl krijgt een bericht voor de opvolging.

import { stuur, voorwoord, p, ontsnap, MELDING_AAN } from "./sterker.js";

export const PAD = "/downloads/whitepaper-sterker-op-je-werk.pdf";
export const DOWNLOAD_URL = "https://scan.happly.nl" + PAD;
export const LEIDERSBEELD_URL = "https://scan.happly.nl/leidersbeeld?src=whitepaper_mail";

export function fout(melding, status = 400){
  return Object.assign(new Error(melding), { status });
}

const tekst = (v, max = 200) => String(v ?? "").trim().slice(0, max);

export function controleer(invoer = {}){
  const uit = {
    naam: tekst(invoer.naam, 120),
    email: tekst(invoer.email, 200).toLowerCase(),
    organisatie: tekst(invoer.organisatie, 160) || null,
    herkomst: /^[a-z0-9_-]{1,40}$/i.test(String(invoer.src || "")) ? String(invoer.src).toLowerCase() : null
  };
  if (uit.naam.length < 2) throw fout("Vul je naam in.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(uit.email)) throw fout("Vul een geldig e-mailadres in.");
  return uit;
}

const knop = (t, url) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:18px 0 8px"><tr><td style="background:#D6026F;border-radius:999px">
  <a href="${url}" style="display:inline-block;padding:13px 28px;font-family:'DM Sans',Arial,sans-serif;font-size:14px;font-weight:600;color:#fff;text-decoration:none">${t}</a></td></tr></table>`;

export function lezerMail(a){
  const voornaam = ontsnap(a.naam.split(/\s+/)[0]);
  return {
    subject: "Je whitepaper: Eén kleine stap per week",
    html: voorwoord(
      p(`${voornaam},`) +
      p("Dank je voor je interesse. Hier is de whitepaper over waarom kleine stappen meer veranderen dan grote trainingen, en hoe Sterker op je werk daarop is gebouwd.") +
      knop("Download de whitepaper", DOWNLOAD_URL) +
      p(`Wil je weten waar jouw eerste stap ligt? <a href="${LEIDERSBEELD_URL}" style="color:#D6026F">Doe het gratis Leidersbeeld</a>, in drie minuten.`) +
      p("Hartelijke groet,<br>Maarten Neeskens<br>Happly")
    )
  };
}

export function meldingMail(a){
  const r = (k, v) => v ? `<tr><td style="padding:3px 12px 3px 0;color:#6A5A78;font-size:13px">${k}</td><td style="font-size:13px">${ontsnap(v)}</td></tr>` : "";
  return {
    subject: `Whitepaper: ${a.naam}${a.organisatie ? `, ${a.organisatie}` : ""}`,
    html: voorwoord(p("<b>Nieuwe download van de whitepaper</b>") +
      `<table role="presentation">${r("Naam", a.naam)}${r("E-mail", a.email)}${r("Organisatie", a.organisatie)}${r("Herkomst", a.herkomst)}</table>`)
  };
}

export async function vraagAan(db, invoer){
  const a = controleer(invoer);
  const ins = await db.from("whitepaper_aanvragen").insert(a).select("id").single();
  if (ins.error) throw new Error(`aanvraag opslaan mislukt: ${ins.error.message}`);
  try{ await stuur(a.email, lezerMail(a)); }catch(e){ /* de link staat ook op de pagina */ }
  try{ await stuur(MELDING_AAN, meldingMail(a)); }catch(e){ /* de aanvraag staat er */ }
  return { download: PAD };
}
