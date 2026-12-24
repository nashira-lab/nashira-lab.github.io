"""Raccoglie i titoli sull'IA dai feed pubblici e scrive notizie.json.
Prende solo titolo, link, data e nome della fonte. Solo libreria standard."""
import datetime as dt, html, json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit

# Per aggiungere una fonte: nome, dominio dei link, indirizzo del feed.
FONTI = [
    ("AI4Business", "ai4business.it", "https://www.ai4business.it/feed/"),
    ("Agenda Digitale", "agendadigitale.eu", "https://www.agendadigitale.eu/intelligenza-artificiale-ai/feed/"),
]
PER_FONTE, TOTALE, GIORNI = 6, 10, 7


def leggi(nome, dominio, dati, adesso):
    if b"<!DOCTYPE" in dati[:2000].upper() or b"<!ENTITY" in dati.upper():
        raise ValueError("feed con DTD, scartato")
    voci = []
    for v in ET.fromstring(dati).iter("item"):
        titolo = re.sub(r"<[^>]*>", "", html.unescape(v.findtext("title") or ""))
        titolo = " ".join(titolo.split())
        link = (v.findtext("link") or "").strip()
        try:
            data = parsedate_to_datetime(v.findtext("pubDate") or "").astimezone(dt.timezone.utc)
        except (ValueError, TypeError):
            continue
        u = urlsplit(link)
        host = u.hostname or ""
        if not titolo or u.scheme != "https" or not (host == dominio or host.endswith("." + dominio)):
            continue
        if not dt.timedelta(hours=-2) <= adesso - data <= dt.timedelta(days=GIORNI):
            continue
        if len(titolo) > 140:
            titolo = titolo[:139].rsplit(" ", 1)[0] + "…"
        voci.append({"titolo": titolo, "link": link, "fonte": nome, "data": data.strftime("%Y-%m-%dT%H:%M:%SZ")})
    return sorted(voci, key=lambda x: x["data"], reverse=True)[:PER_FONTE]


def main(uscita):
    adesso = dt.datetime.now(dt.timezone.utc)
    tutte = []
    for nome, dominio, url in FONTI:
        try:
            r = urllib.request.Request(url, headers={"User-Agent": "NashiraLab-notizie/1.0 (+https://nashira-lab.github.io/)"})
            with urllib.request.urlopen(r, timeout=30) as f:
                voci = leggi(nome, dominio, f.read(5_000_000), adesso)
            print(f"{nome}: {len(voci)} notizie")
            tutte += voci
        except Exception as e:  # una fonte guasta non deve fermare le altre
            print(f"::warning::{nome} non letta: {e}")
    viste, buone = set(), []
    for v in sorted(tutte, key=lambda x: x["data"], reverse=True):
        if v["link"] not in viste and v["titolo"].lower() not in viste:
            viste |= {v["link"], v["titolo"].lower()}
            buone.append(v)
    if not buone:
        sys.exit("Nessuna notizia letta: resta online l'elenco precedente.")
    with open(uscita, "w", encoding="utf-8") as f:
        json.dump({"aggiornato": adesso.strftime("%Y-%m-%dT%H:%M:%SZ"), "notizie": buone[:TOTALE]}, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main(sys.argv[1])
