import { demarrer, PHASES, boutonMaj, depuis, fmtDate, avatar, rangHtml, roleHtml, barreWr, lienJoueur, lienDpm, topChampions, evolutionHtml, serieHtml, carton, getMoi, esc, fmtPct, fmtScore } from './app.js?v=__V__';
import { courbeCommune } from './courbe.js?v=__V__';

const d = await demarrer('classement');
if (d) {
  const c = d.challenge;
  const actif = c.phase === 'en-cours' || c.phase === 'termine';
  const moi = d.joueurs.find((j) => j.id === getMoi());
  const main = document.querySelector('main');

  const totalGames = d.joueurs.reduce((n, j) => n + (actif ? j.games : 0), 0);
  const jours = c.debut ? Math.ceil((new Date(c.debut) - Date.now()) / 864e5) : null;
  const statut = {
    'pre-saison': 'Dates annoncées après le reset de la saison',
    'a-venir': `Début ${jours <= 1 ? 'demain' : `dans ${jours} jours`} · ${fmtDate(c.debut)}`,
    'en-cours': `Semaine ${c.semaine}/${c.semaines} · fin le ${fmtDate(c.fin)}`,
    termine: `Terminé le ${fmtDate(c.fin)}`,
  }[c.phase];
  const puces = [
    `<span class="pastille ${c.phase}">${PHASES[c.phase]}</span>`,
    `<span class="puce"><b>◆</b>${statut}</span>`,
    `<span class="puce"><b>${d.joueurs.length}</b>participants</span>`,
    actif ? `<span class="puce"><b>${totalGames}</b>games jouées</span>` : `<span class="puce"><b>${c.gamesMaxParSemaine}</b>games max / semaine</span>`,
  ].join('');

  let carte = '';
  if (moi) {
    const suffixe = moi.position === 1 ? 'er' : 'e';
    const bas = c.phase === 'en-cours'
      ? `<div class="carte-quota"><div class="carte-quota-txt"><span>Cette semaine</span><strong class="num">${moi.gamesSemaine}/${c.gamesMaxParSemaine}</strong></div>
          <div class="piste"><div class="remplie ${moi.restantSemaine === 0 ? 'plein' : ''}" style="width:${(moi.gamesSemaine / c.gamesMaxParSemaine) * 100}%"></div></div>
          <div class="${moi.restantSemaine === 0 ? 'quota plein' : 'muted'}">${moi.restantSemaine === 0 ? '⛔ Plafond atteint : ne relance plus' : `Encore ${moi.restantSemaine} game(s)`}</div></div>`
      : `<div class="carte-bas">${rangHtml(moi.rang)}<span class="wl num"><span class="v">${moi.victoires}V</span> · <span class="d">${moi.defaites}D</span></span></div>`;
    carte = `<a class="ma-carte" href="${lienJoueur(moi.id)}">
        <span class="ma-carte-etiquette">Ma carte</span>
        <div class="ma-carte-haut"><div class="anneau-or">${avatar(moi)}</div>
          <div><div class="ma-carte-nom">${esc(moi.nom)} ${serieHtml(moi)}</div><div class="ma-carte-pos">${moi.enPlacement ? `En placement · ${moi.games}/${c.gamesMinClassement} games` : `<strong>${moi.position}<sup>${suffixe}</sup></strong> / ${d.joueurs.length} ${evolutionHtml(moi)}`}</div></div>
          <div class="ma-carte-wr num">${fmtScore(moi.score)}<small>score</small><small class="wr">${fmtPct(moi.winrateAjuste)}</small></div></div>
        ${bas}</a>`;
  }

  const entete = `${d.demo ? '<div class="bandeau demo">⚠️ Données de démonstration.</div>' : ''}
    <section class="banniere">
      <div class="banniere-texte">
        <div class="sur-titre">League of Legends · Solo/Duo</div>
        <h1>SoloQ Challenge<br><span>Team Ultra</span></h1>
        <p class="accroche">${actif ? `Le meilleur score sur ${c.semaines} semaines remporte le challenge : gagne souvent, et joue.` : 'En attendant le début du challenge, place au classement de la saison.'}</p>
        <div class="banniere-puces">${puces}</div>
        <div class="banniere-maj">Mis à jour ${depuis(d.majLe)}${boutonMaj()}</div>
      </div>
      ${carte}
    </section>`;

  const lignes = d.joueurs.map((j) => {
    let statut = '';
    if (j.erreur) statut = `<span title="${esc(j.erreur)}">⚠️</span>`;
    if (j.malus) statut += carton(j.malus, j.sanctions.map((s) => s.raison).join('\n'));
    if (j.alertes.length) statut += ` <span title="${esc(j.alertes.join('\n'))}">🚩</span>`;
    if (c.phase === 'termine') statut += j.eligible ? ' ✅' : ' <span title="Quota minimum non atteint">❌</span>';
    const quota = c.phase === 'en-cours'
      ? `<td class="quota num ${j.restantSemaine === 0 ? 'plein' : ''}">${j.gamesSemaine}/${c.gamesMaxParSemaine}</td>` : '';
    const total = actif ? `<td class="num col-opt ${j.eligible ? '' : 'muted'}">${j.games}/${c.gamesMinTotal}</td>` : '';
    return `<tr data-id="${esc(j.id)}" class="${j.id === moi?.id ? 'c-moi' : ''} ${j.enPlacement ? 'en-placement' : ''}">
      <td class="pos">${j.enPlacement ? '–' : j.position}${evolutionHtml(j)}</td>
      <td><div class="joueur">${avatar(j)}<div><div class="nom">${esc(j.nom)} ${serieHtml(j)}</div><div class="rid">${esc(j.riotId)}</div></div>${lienDpm(j.riotId)}</div></td>
      <td class="col-opt">${topChampions(j.champions)}</td>
      <td class="col-opt">${roleHtml(j.role)}</td>
      <td class="score num">${j.enPlacement ? '–' : fmtScore(j.score)}</td>
      <td>${rangHtml(j.rang)}</td>
      <td>${barreWr(j.winrateAjuste)}${j.enPlacement ? `<div class="placement">En placement · ${j.games}/${c.gamesMinClassement} games</div>` : ''}</td>
      <td class="wl num"><span class="v">${j.victoires}V</span> · <span class="d">${j.defaites}D</span></td>
      ${quota}${total}<td class="statut">${statut}</td></tr>`;
  }).join('');

  main.innerHTML = `${entete}
    <div class="titre-classement"><h2>Classement</h2><a class="bouton" href="podium.html">🏆 Voir le podium</a></div>
    <div class="tableau-wrap"><table>
      <thead><tr><th>#</th><th>Joueur</th><th class="col-opt">Champions</th><th class="col-opt">Rôle</th><th>Score</th><th>Rang</th><th>Winrate</th><th>V / D</th>
        ${c.phase === 'en-cours' ? '<th>Semaine</th>' : ''}${actif ? '<th class="col-opt">Total</th>' : ''}<th></th></tr></thead>
      <tbody>${lignes || '<tr><td colspan="10" class="vide">Aucun joueur inscrit pour le moment.</td></tr>'}</tbody>
    </table></div>
    <p class="muted" style="font-size:.8rem;margin-top:10px"><strong>Score</strong> = winrate pondéré par le nombre de games : à winrate proche, celui qui a joué plus est devant (<a href="regles.html">détail</a>). ${actif
      ? `Winrate calculé uniquement sur les parties Solo/Duo du challenge${c.gamesHorsQuota === 'exclure' ? ', hors parties au-delà du plafond hebdomadaire' : ''}. <span class="carton"></span> = sanction (points retirés au score) · 🚩 = plafond dépassé ou minimum hebdomadaire non atteint.`
      : 'Winrate de la saison Solo/Duo en cours. Le vrai classement démarrera avec le challenge.'} ▲▼ = places gagnées ou perdues depuis hier · 🔥 / 🧊 = au moins 3 victoires / défaites d'affilée.</p>
    <section id="courbe"></section>`;
  courbeCommune(document.getElementById('courbe'), d, moi?.id);

  main.querySelectorAll('tbody tr[data-id]').forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a')) location.href = lienJoueur(tr.dataset.id); }));
}
