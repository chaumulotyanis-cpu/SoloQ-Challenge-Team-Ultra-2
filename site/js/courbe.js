// Courbe commune : le winrate de tous les joueurs dans le temps.
// Tout le monde en gris, soi-même en bleu, le joueur survolé ou choisi en doré.
import { esc, fmtPct, fmtDate } from './app.js?v=__V__';

const JOUR = 864e5;
const valeurA = (pts, t) => { let v = null; for (const p of pts) { if (p.t > t) break; v = p.wr; } return v; };

export function courbeCommune(zone, d, moi) {
  const c = d.challenge;
  const actif = c.phase === 'en-cours' || c.phase === 'termine';
  const joueurs = d.joueurs.filter((j) => j.courbe?.length > 1);
  if (!joueurs.length) return;
  const maj = Date.parse(d.majLe);
  const t0 = actif ? Date.parse(c.debut) : maj - 14 * JOUR;
  const t1 = actif ? Date.parse(c.fin) : maj;
  const reperes = actif
    ? Array.from({ length: c.semaines }, (_, i) => ({ t: t0 + i * 7 * JOUR, lib: `Semaine ${i + 1}` }))
    : [0, 3.5, 7, 10.5, 14].map((n) => ({ t: t0 + n * JOUR, lib: fmtDate(t0 + n * JOUR, { day: 'numeric', month: 'short' }) }));

  const valeurs = joueurs.flatMap((j) => j.courbe.map((p) => p.wr));
  const pas = Math.max(...valeurs) - Math.min(...valeurs) > 30 ? 10 : 5;
  const bas = Math.max(0, Math.floor((Math.min(...valeurs, 50) - 1) / pas) * pas);
  const haut = Math.min(100, Math.ceil((Math.max(...valeurs, 50) + 1) / pas) * pas);
  let choisi = null;

  zone.innerHTML = `<h2>Évolution du winrate</h2>
    <div class="carte courbe-carte">
      <div class="courbe-legende" role="group" aria-label="Mettre un joueur en avant">${joueurs.map((j) => `<button type="button" data-j="${esc(j.id)}" aria-pressed="false" class="${j.id === moi ? 'cest-moi' : ''}"><i></i>${esc(j.nom)}</button>`).join('')}</div>
      <div class="courbe-plot"></div>
      <div class="courbe-bulle" hidden></div>
      <details><summary>Voir en tableau</summary><div class="tableau-wrap"><table class="courbe-table"><thead><tr><th>Joueur</th>${colonnes().map((x) => `<th>${x.lib}</th>`).join('')}</tr></thead>
        <tbody>${joueurs.map((j) => `<tr><td>${esc(j.nom)}</td>${colonnes().map((x) => { const v = valeurA(j.courbe, x.t); return `<td class="num">${v === null ? '–' : fmtPct(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>
    </div>`;
  const plot = zone.querySelector('.courbe-plot');
  const bulle = zone.querySelector('.courbe-bulle');

  function colonnes() {
    if (!actif) return reperes;
    return Array.from({ length: c.semaine }, (_, i) => ({ t: Math.min(maj, t0 + (i + 1) * 7 * JOUR - 1), lib: i + 1 === c.semaine && c.phase === 'en-cours' ? 'Maintenant' : `Fin sem. ${i + 1}` }));
  }

  let x, y, L;
  function dessiner() {
    L = Math.max(280, plot.clientWidth);
    const petit = L < 560, H = petit ? 260 : 340;
    const mg = { g: 40, d: petit ? 84 : 120, h: 12, b: 28 };
    x = (t) => mg.g + ((t - t0) / (t1 - t0)) * (L - mg.g - mg.d);
    y = (v) => mg.h + (1 - (v - bas) / (haut - bas)) * (H - mg.h - mg.b);
    const lignesY = [];
    for (let v = bas; v <= haut; v += pas) lignesY.push(v);
    // Noms au bout des lignes, écartés pour ne pas se chevaucher
    const noms = joueurs.map((j) => { const f = j.courbe.at(-1); return { j, x: x(f.t), y0: y(f.wr), y: y(f.wr) }; }).sort((a, b) => a.y0 - b.y0);
    const ecart = 14;
    noms.forEach((n, i) => { if (i) n.y = Math.max(n.y, noms[i - 1].y + ecart); });
    for (let i = noms.length - 1, max = H - mg.b; i >= 0; i--, max -= ecart) noms[i].y = Math.min(noms[i].y, max);
    const taille = petit ? 9 : 16;
    const court = (s) => (s.length > taille ? `${s.slice(0, taille - 1)}…` : s);

    plot.innerHTML = `<svg width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" role="img" aria-label="Winrate de chaque joueur dans le temps">
      ${lignesY.map((v) => `<line x1="${mg.g}" x2="${L - mg.d}" y1="${y(v)}" y2="${y(v)}" class="grille ${v === 50 ? 'moitie' : ''}"/><text x="${mg.g - 8}" y="${y(v) + 4}" text-anchor="end">${v} %</text>`).join('')}
      ${reperes.map((r, i) => (petit && i % 2 ? '' : `<text x="${x(r.t)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : actif ? 'start' : 'middle'}">${petit && actif ? r.lib.replace('Semaine ', 'S') : r.lib}</text>`)).join('')}
      <line class="curseur" y1="${mg.h}" y2="${H - mg.b}" visibility="hidden"/>
      ${noms.map((n) => `<g class="serie-j ${n.j.id === moi ? 'cest-moi' : ''}" data-j="${esc(n.j.id)}">
        <path d="${n.j.courbe.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.wr).toFixed(1)}`).join('')}"/>
        <path class="lien" d="M${n.x + 5},${n.y0}L${n.x + 12},${n.y}"/>
        <circle cx="${n.x}" cy="${n.y0}" r="4"/><text x="${n.x + 15}" y="${n.y + 4}">${esc(court(n.j.nom))}</text></g>`).join('')}
    </svg>`;
    marquer(choisi);
  }

  function marquer(id) {
    plot.querySelectorAll('.serie-j').forEach((g) => g.classList.toggle('actif', g.dataset.j === id));
    zone.querySelectorAll('.courbe-legende button').forEach((b) => { b.classList.toggle('actif', b.dataset.j === id); b.setAttribute('aria-pressed', String(b.dataset.j === choisi)); });
    const g = id && plot.querySelector('.serie-j.actif');
    if (g) g.parentNode.appendChild(g); // au premier plan
  }

  zone.querySelectorAll('.courbe-legende button').forEach((b) => {
    b.addEventListener('click', () => { choisi = choisi === b.dataset.j ? null : b.dataset.j; marquer(choisi); });
    b.addEventListener('mouseenter', () => marquer(b.dataset.j));
    b.addEventListener('mouseleave', () => marquer(choisi));
  });
  plot.addEventListener('pointermove', (e) => {
    const r = plot.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const t = t0 + ((px - x(t0)) / (x(t1) - x(t0))) * (t1 - t0);
    const vus = t < t0 || t > t1 ? [] : joueurs.filter((j) => t <= j.courbe.at(-1).t).map((j) => ({ j, v: valeurA(j.courbe, t) })).filter((o) => o.v !== null).sort((a, b) => b.v - a.v);
    if (!vus.length) return quitter();
    const proche = vus.reduce((a, b) => (Math.abs(y(b.v) - py) < Math.abs(y(a.v) - py) ? b : a));
    marquer(proche.j.id);
    const cur = plot.querySelector('.curseur');
    cur.setAttribute('x1', px); cur.setAttribute('x2', px); cur.setAttribute('visibility', 'visible');
    bulle.innerHTML = `<div class="muted">${fmtDate(t)}</div>${vus.map((o) => `<div class="${o.j === proche.j ? 'actif' : ''}"><strong class="num">${fmtPct(o.v)}</strong> ${esc(o.j.nom)}</div>`).join('')}`;
    bulle.hidden = false;
    const gauche = plot.offsetLeft + px + 14;
    bulle.style.left = `${gauche + bulle.offsetWidth > plot.offsetLeft + L ? Math.max(0, gauche - bulle.offsetWidth - 28) : gauche}px`;
    bulle.style.top = `${plot.offsetTop + 8}px`;
  });
  function quitter() { bulle.hidden = true; plot.querySelector('.curseur')?.setAttribute('visibility', 'hidden'); marquer(choisi); }
  plot.addEventListener('pointerleave', quitter);
  dessiner();
  let largeur = plot.clientWidth;
  new ResizeObserver(() => { if (plot.clientWidth !== largeur) { largeur = plot.clientWidth; dessiner(); } }).observe(plot);
}
