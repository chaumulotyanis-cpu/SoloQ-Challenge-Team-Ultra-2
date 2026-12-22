import { demarrer, bandeauStatut, avatar, rangHtml, roleFr, topChampions, barreWr, lienJoueur, getMoi, esc, fmtPct, fmtScore } from './app.js?v=__V__';

const d = await demarrer('podium');
if (d) {
  const c = d.challenge;
  const main = document.querySelector('main');
  const moi = getMoi();
  const classes = d.joueurs.filter((j) => j.games > 0 && !j.enPlacement);
  const top = classes.slice(0, 3);
  const suite = d.joueurs.filter((j) => !top.includes(j));

  const sousTitre = {
    'pre-saison': 'Podium de pré-saison · games de la saison en cours',
    'a-venir': 'Podium de pré-saison · le challenge n\'a pas encore commencé',
    'en-cours': `Podium provisoire · semaine ${c.semaine}/${c.semaines}`,
    termine: 'Podium final du challenge',
  }[c.phase];

  const couronne = `<svg class="couronne" viewBox="0 0 64 40" aria-hidden="true"><path d="M4 34 L8 10 L22 22 L32 4 L42 22 L56 10 L60 34 Z" fill="url(#or)" stroke="#f0e6d2" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="8" cy="10" r="3.5" fill="#f0e6d2"/><circle cx="32" cy="4" r="3.5" fill="#f0e6d2"/><circle cx="56" cy="10" r="3.5" fill="#f0e6d2"/>
    <defs><linearGradient id="or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4d27a"/><stop offset="1" stop-color="#a8792a"/></linearGradient></defs></svg>`;

  const place = (j, rang) => !j ? `<div class="pied p${rang} vide-place"><div class="socle"><span class="chiffre">${rang}</span></div></div>` : `
    <div class="pied p${rang} ${j.id === moi ? 'est-moi' : ''}">
      <a class="laureat" href="${lienJoueur(j.id)}">
        ${rang === 1 ? couronne : ''}
        <div class="anneau">${avatar(j)}</div>
        <div class="laureat-nom">${esc(j.nom)}</div>
        ${rang === 1 && c.phase === 'termine' ? '<div class="titre-vainqueur">Vainqueur</div>' : ''}
        <div class="laureat-wr num">${fmtScore(j.score)}<small>score</small></div>
        <div class="laureat-wl num">${fmtPct(j.winrateAjuste)} · <span class="v">${j.victoires}V</span> <span class="d">${j.defaites}D</span></div>
        <div class="laureat-infos">${rangHtml(j.rang)}<span class="muted">${roleFr(j.role)}</span></div>
      </a>
      <div class="laureat-champs">${topChampions(j.champions)}</div>
      <div class="socle"><span class="chiffre">${rang}</span><span class="suffixe">${rang === 1 ? 'er' : 'e'}</span></div>
    </div>`;

  const lignesSuite = suite.map((j) => `
    <a class="suite-ligne ${j.id === moi ? 'est-moi' : ''}" href="${lienJoueur(j.id)}">
      <span class="pos">${j.enPlacement ? '–' : j.position}</span>${avatar(j)}
      <span class="suite-nom"><strong>${esc(j.nom)}</strong><span class="muted">${roleFr(j.role)}</span></span>
      <span class="score num">${j.enPlacement ? '–' : fmtScore(j.score)}</span>${barreWr(j.winrateAjuste)}
      <span class="wl num cache-mobile"><span class="v">${j.victoires}V</span> · <span class="d">${j.defaites}D</span></span>
    </a>`).join('');

  function rendre() {
    main.innerHTML = `${bandeauStatut(d)}
      <section class="scene" aria-label="Podium">
        <div class="paillettes" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 53) % 100}%;--y:${(i * 37) % 70}%;--d:${(i % 6) * 0.6}s"></i>`).join('')}</div>
        ${top.length ? '<div class="faisceaux" aria-hidden="true"><span class="f2"></span><span class="f1"></span><span class="f3"></span></div>' : ''}
        <header class="scene-tete"><h1>Podium</h1><p>${sousTitre}</p></header>
        ${top.length ? `<div class="estrade">${place(top[1], 2)}${place(top[0], 1)}${place(top[2], 3)}</div>`
          : `<div class="vide">Pas encore de podium : ${c.gamesMinClassement > 1 ? `il faut au moins ${c.gamesMinClassement} games pour être classé.` : 'aucune partie jouée pour le moment.'}</div>`}
      </section>
      <button class="bouton rejouer" type="button">↻ Rejouer l'animation</button>
      ${suite.length ? `<h2>Suite du classement</h2><div class="suite">${lignesSuite}</div>` : ''}`;
    main.querySelector('.rejouer').addEventListener('click', () => {
      rendre();
      main.querySelector('.scene').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  rendre();
}
