'use strict';
// File comune allo store e alla pagina guide.

// Il pacco in cima si vede fino al 6 gennaio 2027, poi sparisce da solo. La scheda resta.
{ const dono = document.getElementById('dono'); if (dono) dono.hidden = new Date() >= new Date(2027, 0, 7); }

// ===== RIGA NOTIZIE IA =====
// L'elenco lo aggiorna GitHub (.github/workflows/notizie.yml) nel ramo "notizie".
// Se non è raggiungibile si usa la copia notizie.json del sito; senza notizie recenti la riga sparisce.
(async () => {
  const riga = document.getElementById('notizie'), giro = document.getElementById('giro'), tasto = document.getElementById('ferma');
  const FONTI = ['https://raw.githubusercontent.com/nashira-lab/nashira-lab.github.io/notizie/notizie.json', '/notizie.json'];
  let voci = [];
  for (const url of FONTI) {
    try {
      const r = await fetch(url, {signal: AbortSignal.timeout(5000)});
      if (!r.ok) continue;
      const d = await r.json();
      voci = d.notizie.filter(n => typeof n.titolo === 'string' && n.titolo && /^https:\/\//.test(n.link) && Date.now() - Date.parse(n.data) < 7 * 864e5).slice(0, 12);
      if (voci.length) break;
    } catch (e) { /* si prova la fonte successiva */ }
  }
  if (!voci.length) { riga.hidden = true; return; }
  const lista = copia => {
    const ul = document.createElement('ul');
    if (copia) ul.setAttribute('aria-hidden', 'true');
    voci.forEach(n => {
      const li = document.createElement('li'), a = document.createElement('a'), f = document.createElement('small');
      a.href = n.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n.titolo;
      if (copia) a.tabIndex = -1;
      f.textContent = String(n.fonte || ''); a.append(f); li.append(a); ul.append(li);
    });
    return ul;
  };
  const prima = lista(false);
  giro.append(prima);
  // con poche notizie o schermi larghi si ripete l'elenco, così non restano vuoti
  const volte = Math.max(1, Math.ceil(giro.parentElement.clientWidth / prima.offsetWidth));
  for (let i = 1; i < volte * 2; i++) giro.append(lista(true));
  giro.style.setProperty('--durata', Math.round(prima.offsetWidth * volte / 55) + 's');
  tasto.onclick = () => {
    const f = riga.classList.toggle('ferma');
    tasto.setAttribute('aria-label', f ? 'Fai ripartire lo scorrimento' : 'Ferma lo scorrimento');
    tasto.querySelector('path').setAttribute('d', f ? 'M4 2l10 6-10 6z' : 'M3 2h4v12H3zM9 2h4v12H9z');
  };
})();
