// proposities.js
// Proposities testen op een eigen adres (2 december 2026).
//
// Elke propositie staat hier één keer: naam, pagina, eventueel een eigen
// domein, en welke aanvragen als conversie tellen. Een nieuwe propositie is een
// regel erbij, plus het domein in Vercel en de DNS. De middleware leest de
// domeinen hieruit; de overzichtspagina /proposities telt bezoeken en
// conversies per propositie. Werkt een propositie, dan krijgt hij een blok op
// happly.nl en blijft het eigen adres bestaan.
//
// Bezoeken tellen zonder cookies en zonder IP-adres: alleen pad, domein, bron
// en het domein waar de bezoeker vandaan kwam.

export const PROPOSITIES = [
  {
    slug: "nieuwe_rol",
    naam: "Sterker in je nieuwe rol",
    url: "https://100dagenstart.nl",
    pad: "/eerste-100-dagen",
    domeinen: ["100dagenstart.nl"],
    conversies: [
      { soort: "aanmelding", tabel: "sterker_aanmeldingen", producten: ["SOW-ROL"] },
      { soort: "whitepaper", tabel: "whitepaper_aanvragen", bronnen: ["nieuwe_rol", "eerste_100_dagen"] }
    ]
  },
  {
    slug: "sterker",
    naam: "Sterker op je werk (happly.nl)",
    url: "https://happly.nl",
    pad: null,
    domeinen: ["happly.nl"],
    conversies: [
      { soort: "aanmelding", tabel: "sterker_aanmeldingen", producten: ["SOW-START", "SOW-LEID", "SOW-JAAR"] }
    ]
  },
  {
    slug: "coaches",
    naam: "Voor coaches",
    url: "https://scan.happly.nl/voor-coaches",
    pad: "/voor-coaches",
    domeinen: [],
    conversies: [{ soort: "coachaanmelding", tabel: "coach_aanmeldingen" }]
  },
  {
    slug: "whitepaper",
    naam: "Whitepaper STAP-methode",
    url: "https://scan.happly.nl/whitepaper",
    pad: "/whitepaper",
    domeinen: [],
    conversies: [{ soort: "whitepaper", tabel: "whitepaper_aanvragen" }]
  },
  {
    slug: "proefkwartier",
    naam: "Gratis proefkwartier",
    url: "https://scan.happly.nl/proefkwartier",
    pad: "/proefkwartier",
    domeinen: [],
    conversies: [{ soort: "proefkwartier", tabel: "proefkwartier_aanvragen" }]
  }
];

const schoon = h => String(h || "").toLowerCase().replace(/^www\./, "").split(":")[0];

// Het domein dat de middleware herschrijft naar de pagina van de propositie.
// happly.nl staat niet op Vercel en doet hier dus niet mee.
export function paginaVoorDomein(host){
  const h = schoon(host);
  const p = PROPOSITIES.find(x => x.pad && x.domeinen.includes(h));
  return p ? p.pad : null;
}

// Bij welke propositie hoort een bezoek: eerst het eigen domein, dan het pad.
export function propositieVan(host, pad){
  const h = schoon(host);
  const p = String(pad || "/").replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  return (PROPOSITIES.find(x => x.domeinen.includes(h) && (x.pad === null || p === "/" || p === x.pad))
    || PROPOSITIES.find(x => x.pad && p === x.pad) || null)?.slug || null;
}

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget/i;
const tekst = (v, max) => String(v ?? "").trim().slice(0, max) || null;

// Controleert een bezoek; geeft null terug als het niet meetelt.
export function bezoekRij(invoer, ua){
  if (BOT.test(String(ua || ""))) return null;
  const propositie = propositieVan(invoer?.h, invoer?.p);
  if (!propositie) return null;
  const bron = /^[a-z0-9_-]{1,40}$/i.test(String(invoer?.s || "")) ? String(invoer.s).toLowerCase() : null;
  return { propositie, pad: tekst(invoer?.p, 120), host: tekst(schoon(invoer?.h), 80), bron, verwijzer: tekst(schoon(invoer?.r), 80) };
}

// Telt bezoeken en conversies per propositie, voor 7 dagen, 30 dagen en totaal.
// bezoeken: [{propositie, created_at}], tabellen: {tabelnaam: [{created_at, herkomst, product_code?}]}
export function overzicht(bezoeken, tabellen, nu = new Date()){
  const grens = d => new Date(nu.getTime() - d * 864e5);
  const tel = (rijen, dagen) => dagen ? rijen.filter(r => new Date(r.created_at) >= grens(dagen)).length : rijen.length;
  return PROPOSITIES.map(p => {
    const b = bezoeken.filter(r => r.propositie === p.slug);
    const conversies = p.conversies.map(c => {
      let rijen = tabellen[c.tabel] || [];
      if (c.producten) rijen = rijen.filter(r => c.producten.includes(r.product_code));
      if (c.bronnen) rijen = rijen.filter(r => c.bronnen.includes(String(r.herkomst || "")));
      return { soort: c.soort, d7: tel(rijen, 7), d30: tel(rijen, 30), totaal: tel(rijen) };
    });
    const conv30 = conversies.reduce((s, c) => s + c.d30, 0);
    const bez30 = tel(b, 30);
    return {
      slug: p.slug, naam: p.naam, url: p.url,
      bezoeken: { d7: tel(b, 7), d30: bez30, totaal: tel(b) },
      conversies,
      ratio30: bez30 ? Math.round(conv30 / bez30 * 1000) / 10 : null
    };
  });
}

// Het meetscript voor een pagina. sendBeacon met tekst: geen cookies, geen
// voorafgaande controle door de browser, en het blokkeert de pagina niet.
export function meetscript(eindpunt = "/api/bezoek"){
  return `<script>try{var q=new URLSearchParams(location.search),r="";try{r=document.referrer?new URL(document.referrer).hostname:""}catch(e){}navigator.sendBeacon("${eindpunt}",JSON.stringify({p:location.pathname,h:location.hostname,s:q.get("src"),r:r}))}catch(e){}</script>`;
}
