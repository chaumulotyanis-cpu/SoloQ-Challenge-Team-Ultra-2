import { demarrer, bandeauStatut, fmtDate, fmtScore } from './app.js?v=__V__';

const d = await demarrer('regles');
if (d) {
  const c = d.challenge;
  const { victoires: dv, defaites: dd } = c.depart;
  const score = (wr, n) => fmtScore(((wr * n) / 100 + dv) / (n + dv + dd) * 100);
  const varie = (cle) => c.limites.some((l) => l[cle] !== c.limites[0][cle]);
  const parSemaine = (cle) => ` ${c.limites.map((l, i) => `Semaine ${i + 1} : <strong>${l[cle]}</strong>`).join(' · ')}.`;
  const regle = (titre, texte) => `<div class="regle"><h3>${titre}</h3><p>${texte}</p></div>`;
  document.querySelector('main').innerHTML = `${bandeauStatut(d)}<h1>Règles du challenge</h1>
    <div class="regles">
      ${regle('🗓️ Durée', `${c.semaines} semaines${c.debut ? `, du ${fmtDate(c.debut)} au ${fmtDate(c.fin)}` : ' — dates annoncées après le reset de la saison'}.`)}
      ${regle('🎯 Objectif', `Chaque joueur joue sur <strong>son compte habituel</strong>. Comme les rangs de départ sont différents, le gagnant est celui qui a <strong>le meilleur score</strong> à la fin du challenge, et non le meilleur rang.`)}
      ${regle('🧮 Calcul du score', `Le score part du winrate et tient compte du nombre de games : chacun commence avec <strong>${dv} victoires et ${dd} défaites fictives</strong>, qui pèsent de moins en moins à mesure qu'on joue. Exemple : 65 % sur 25 games (score ${score(65, 25)}) passe devant 75 % sur 8 games (score ${score(75, 8)}). À score égal, le nombre de victoires départage, puis le rang.`)}
      ${regle('🎮 File', `Seules les parties <strong>classées Solo/Duo</strong> comptent. Les remakes ne sont pas comptés.`)}
      ${regle('🧭 Rôle', `Chaque joueur a un rôle défini à l'avance. Il est indiqué sur le classement mais n'a aucun impact sur le résultat.`)}
      ${regle('🚫 Pas de duo en placement', `Interdiction de jouer en duo pendant les <strong>${c.duoInterditPremieresGames} premières parties</strong>. `)}
      ${regle('⏱️ Plafond hebdomadaire', `${varie('max') ? `Un nombre maximum de games est fixé pour chaque semaine.${parSemaine('max')}` : `<strong>${c.gamesMaxParSemaine} games maximum par semaine</strong>.`} Une fois le plafond atteint, il est interdit de relancer sur ce compte jusqu'à la semaine suivante, sous peine de malus.${c.gamesHorsQuota === 'exclure' ? ' Les parties au-delà du plafond ne comptent pas dans le score.' : ''}`)}
      ${c.gamesMinClassement > 1 ? regle('🐣 Placement', `Il faut <strong>${c.gamesMinClassement} games</strong> pour entrer dans le classement. Avant, le joueur est affiché « En placement », sous les joueurs classés.`) : ''}
      ${c.limites.some((l) => l.min) ? regle('📆 Minimum par semaine', `${varie('min') ? `Un nombre minimum de games est fixé pour chaque semaine.${parSemaine('min')}` : `Chaque joueur doit jouer au moins <strong>${c.gamesMinParSemaine} games par semaine</strong>.`} Une semaine en dessous est signalée par un 🚩.`) : ''}
      ${regle('📉 Quota minimum', `Il faut avoir joué au moins <strong>${c.gamesMinTotal} games</strong> sur l'ensemble du challenge pour pouvoir le gagner.`)}
      ${regle('⚖️ Sanctions', `Toute règle enfreinte peut entraîner un <span class="carton">carton rouge</span> : des points retirés au score (ex. <span class="carton">−3</span>), affichés sur le classement et le profil du joueur.`)}
    </div>`;
}
