// Fonctions partagées par toutes les pages.

export const TIERS_FR = {
  IRON: 'Fer', BRONZE: 'Bronze', SILVER: 'Argent', GOLD: 'Or', PLATINUM: 'Platine', EMERALD: 'Émeraude',
  DIAMOND: 'Diamant', MASTER: 'Maître', GRANDMASTER: 'Grand Maître', CHALLENGER: 'Challenger',
};
const ROLES = {
  TOP: { fr: 'Top', icone: 'top' }, JUNGLE: { fr: 'Jungle', icone: 'jungle' },
  MIDDLE: { fr: 'Mid', icone: 'middle' }, MID: { fr: 'Mid', icone: 'middle' },
  BOTTOM: { fr: 'ADC', icone: 'bottom' }, ADC: { fr: 'ADC', icone: 'bottom' },
  UTILITY: { fr: 'Support', icone: 'utility' }, SUPPORT: { fr: 'Support', icone: 'utility' },
};
export const PHASES = { 'pre-saison': 'Pré-saison', 'a-venir': 'Bientôt', 'en-cours': 'En cours', termine: 'Terminé' };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fmtPct = (x) => `${Number(x).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
export const fmtNb = (x) => Number(x).toLocaleString('fr-FR');
export const fmtDate = (iso, opts = { day: 'numeric', month: 'long' }) => new Date(iso).toLocaleDateString('fr-FR', opts);
export const depuis = (t) => {
  const min = Math.round((Date.now() - new Date(t)) / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} j`;
};

let donnees;
export const urlChamp = (c) => `https://ddragon.leagueoflegends.com/cdn/${donnees.ddragon}/img/champion/${c}.png`;
export const urlIcone = (id) => `https://ddragon.leagueoflegends.com/cdn/${donnees.ddragon}/img/profileicon/${id ?? 29}.png`;
const urlEmbleme = (t) => `https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-mini-crests/${t.toLowerCase()}.svg`;
const urlRole = (r) => `https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-${r}.png`;
const cacherSiErreur = `onerror="this.style.visibility='hidden'"`;

export const avatar = (j, cls = '') => `<img class="avatar ${cls}" src="${urlIcone(j.icone)}" alt="" loading="lazy" ${cacherSiErreur}>`;
export const imgChamp = (c, cls = '') => `<img class="${cls}" src="${urlChamp(c)}" alt="${esc(c)}" title="${esc(c)}" loading="lazy" ${cacherSiErreur}>`;

export function rangHtml(r) {
  if (!r) return `<div class="rang"><div><div class="tier t-UNRANKED">Non classé</div></div></div>`;
  const apex = ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(r.tier);
  return `<div class="rang"><img src="${urlEmbleme(r.tier)}" alt="" ${cacherSiErreur}>
    <div><div class="tier t-${r.tier}">${TIERS_FR[r.tier] ?? r.tier}${apex ? '' : ' ' + r.division}</div><div class="lp num">${r.lp} LP</div></div></div>`;
}
export function roleHtml(role) {
  const r = ROLES[(role || '').toUpperCase()];
  if (!r) return '<span class="role">—</span>';
  return `<span class="role"><img src="${urlRole(r.icone)}" alt="" ${cacherSiErreur}>${r.fr}</span>`;
}
export const roleFr = (role) => ROLES[(role || '').toUpperCase()]?.fr ?? '—';
export const barreWr = (wr) => `<div class="barre-wr"><div class="piste"><div class="remplie" style="width:${Math.max(0, Math.min(100, wr))}%"></div></div><span class="val num">${fmtPct(wr)}</span></div>`;
export const carton = (malus, titre = '') => (malus ? `<span class="carton" title="${esc(titre)}">−${malus}</span>` : '');
// Lien vers le profil DPM.LOL (nouvel onglet), avec l'icône officielle du site
export function lienDpm(riotId, grand = false) {
  const [nom, tag] = String(riotId || '').split('#');
  if (!nom || !tag) return '';
  const url = `https://dpm.lol/${encodeURIComponent(nom.trim())}-${encodeURIComponent(tag.trim())}`;
  return `<a class="lien-dpm${grand ? ' grand' : ''}" href="${url}" target="_blank" rel="noopener noreferrer" title="Voir ${esc(riotId)} sur DPM.LOL" aria-label="Voir ${esc(riotId)} sur DPM.LOL">
    <img src="https://www.google.com/s2/favicons?domain=dpm.lol&sz=64" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'DPM'}))"></a>`;
}
// Les 3 champions les plus joués, winrate visible au survol
export function topChampions(champions, n = 3) {
  if (!champions?.length) return '<span class="muted">—</span>';
  return `<div class="top-champs">${champions.slice(0, n).map((c) => `<span class="mini-champ" tabindex="0" data-info="${fmtPct(c.winrate)}" data-bon="${c.winrate >= 50}" aria-label="${esc(c.nom)} : ${fmtPct(c.winrate)} de winrate"><img src="${urlChamp(c.nom)}" alt="" loading="lazy" ${cacherSiErreur}></span>`).join('')}</div>`;
}
let bulle;
function montrerBulle(e) {
  const cible = e.target.closest?.('[data-info]');
  if (!cible) return;
  bulle ||= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'bulle', role: 'tooltip' }));
  bulle.textContent = cible.dataset.info;
  bulle.dataset.bon = cible.dataset.bon;
  const r = cible.getBoundingClientRect();
  bulle.style.left = `${r.left + r.width / 2}px`;
  bulle.style.top = `${r.top - 8}px`;
  bulle.hidden = false;
}
const cacherBulle = (e) => { if (bulle && e.target.closest?.('[data-info]')) bulle.hidden = true; };
document.addEventListener('mouseover', montrerBulle);
document.addEventListener('focusin', montrerBulle);
document.addEventListener('mouseout', cacherBulle);
document.addEventListener('focusout', cacherBulle);
document.addEventListener('scroll', () => bulle && (bulle.hidden = true), true);

export const fmtScore = (x) => x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// Flèche ▲▼ : places gagnées ou perdues depuis la veille
export function evolutionHtml(j) {
  if (!j.evolution) return '';
  const n = Math.abs(j.evolution), haut = j.evolution > 0;
  const texte = `${n} place${n > 1 ? 's' : ''} ${haut ? 'gagnée' : 'perdue'}${n > 1 ? 's' : ''} depuis hier`;
  return `<span class="evo ${haut ? 'haut' : 'bas'}" title="${texte}" aria-label="${texte}">${haut ? '▲' : '▼'}${n}</span>`;
}
// 🔥 à partir de 3 victoires d'affilée, 🧊 à partir de 3 défaites
export function serieHtml(j) {
  const n = Math.abs(j.serie || 0);
  if (n < 3) return '';
  const texte = `${n} ${j.serie > 0 ? 'victoires' : 'défaites'} d'affilée`;
  return `<span class="serie ${j.serie > 0 ? 'feu' : 'glace'}" title="${texte}" aria-label="${texte}">${j.serie > 0 ? '🔥' : '🧊'}${n}</span>`;
}
export const lienJoueur = (id) => `joueur.html?id=${encodeURIComponent(id)}`;

// ---------- Profil "connecté" (mémorisé dans le navigateur)
const CLE_MOI = 'soloq-ultra2-moi';
export const getMoi = () => { try { return localStorage.getItem(CLE_MOI); } catch { return null; } };
export const setMoi = (id) => { try { id ? localStorage.setItem(CLE_MOI, id) : localStorage.removeItem(CLE_MOI); } catch {} };

// ---------- Mise en page commune
export function enTete(actif) {
  const liens = [['index.html', 'Accueil', 'classement'], ['podium.html', '🏆 Podium', 'podium'], ['matchup.html', '1V1 · Matchup', 'matchup'], ['regles.html', 'Règles', 'regles']];
  document.body.insertAdjacentHTML('afterbegin', `
    <header class="entete"><div class="entete-int">
      <a class="logo" href="index.html"><span class="losange"></span>SoloQ Challenge <span>Ultra</span></a>
      <nav>${liens.map(([h, l, k]) => `<a href="${h}" class="${k === actif ? 'actif' : ''}">${l}</a>`).join('')}</nav>
      <div class="profil-zone" id="profil-zone"></div>
    </div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer>
      <p>SoloQ Challenge Team Ultra — site entre amis, mis à jour automatiquement. <a class="lien-admin" href="admin.html" title="Admin" aria-label="Admin">🔒</a></p>
      <p>SoloQ Challenge Team Ultra isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
    </footer>`);
}

function zoneProfil(d) {
  const zone = document.getElementById('profil-zone');
  const moi = getMoi();
  const options = d.joueurs.slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
    .map((j) => `<option value="${esc(j.id)}" ${j.id === moi ? 'selected' : ''}>${esc(j.nom)}</option>`).join('');
  zone.innerHTML = `<label for="choix-moi" class="muted">Mon profil</label>
    <select id="choix-moi">${moi ? '' : '<option value="">—</option>'}${options}</select>`;
  zone.querySelector('select').addEventListener('change', (e) => { setMoi(e.target.value); location.reload(); });
}

export function bandeauStatut(d) {
  const c = d.challenge;
  let texte = '';
  if (c.phase === 'pre-saison') texte = `Dates du challenge pas encore fixées : classement basé sur les games de la saison en cours.`;
  else if (c.phase === 'a-venir') texte = `Début le <strong>${fmtDate(c.debut, { weekday: 'long', day: 'numeric', month: 'long' })}</strong>.`;
  else if (c.phase === 'en-cours') texte = `Semaine <strong>${c.semaine}/${c.semaines}</strong> · fin le ${fmtDate(c.fin)}`;
  else texte = `Challenge terminé le ${fmtDate(c.fin)}.`;
  return `${d.demo ? `<div class="bandeau demo">⚠️ Données de démonstration : ajoute la clé API Riot et les vrais joueurs pour afficher le vrai classement.</div>` : ''}
    <div class="bandeau"><span class="pastille ${c.phase}">${PHASES[c.phase]}</span><span>${texte}</span>
    <span class="muted" style="margin-left:auto">Mis à jour ${depuis(d.majLe)}</span>${boutonMaj()}</div>`;
}

// ---------- Bouton « Mettre à jour » (admin uniquement)
// Le navigateur ne contacte jamais Riot : il dépose un petit fichier dans le dépôt avec le jeton
// GitHub de l'admin, ce qui déclenche la mise à jour sur GitHub Actions (clé Riot gardée secrète).
const CLE_ADMIN = 'soloq-ultra2-admin';
const CLE_DERNIERE_DEMANDE = 'soloq-ultra2-derniere-maj';
const DELAI_MIN = 2 * 60 * 1000;
export const sessionAdmin = () => { try { return JSON.parse(sessionStorage.getItem(CLE_ADMIN)); } catch { return null; } };
export const boutonMaj = () => (sessionAdmin() ? ' <button class="bouton" data-maj>🔄 Mettre à jour les games</button>' : '');

async function demanderMaj({ depot, jeton }) {
  const url = `https://api.github.com/repos/${depot}/contents/data/maj-demandee.json`;
  const headers = { Authorization: `Bearer ${jeton}`, Accept: 'application/vnd.github+json' };
  let sha;
  const lu = await fetch(`${url}?ref=main&t=${Date.now()}`, { headers });
  if (lu.ok) sha = (await lu.json()).sha;
  else if (lu.status !== 404) throw new Error(`GitHub ${lu.status}`);
  const contenu = btoa(JSON.stringify({ demandeLe: new Date().toISOString() }) + '\n');
  const res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ message: 'Admin : demande de mise à jour des stats', content: contenu, sha, branch: 'main' }) });
  if (!res.ok) throw new Error(res.status === 401 ? 'Jeton GitHub expiré : reconnecte-toi à l\'admin.' : `GitHub ${res.status}`);
  return (await res.json()).commit.sha;
}

async function suivreMaj({ depot, jeton }, commit, etat) {
  const fin = Date.now() + 10 * 60 * 1000;
  while (Date.now() < fin) {
    await new Promise((r) => setTimeout(r, 8000));
    const res = await fetch(`https://api.github.com/repos/${depot}/actions/runs?head_sha=${commit}&per_page=1`, { headers: { Authorization: `Bearer ${jeton}` } });
    const run = res.ok ? (await res.json()).workflow_runs?.[0] : null;
    if (!run) { etat('⏳ En attente de GitHub…'); continue; }
    if (run.status !== 'completed') { etat(run.status === 'in_progress' ? '⏳ Récupération des games…' : '⏳ En file d\'attente…'); continue; }
    return run.conclusion === 'success';
  }
  return false;
}

document.addEventListener('click', async (e) => {
  const bouton = e.target.closest('[data-maj]');
  const session = sessionAdmin();
  if (!bouton || !session) return;
  let derniere = 0;
  try { derniere = Number(localStorage.getItem(CLE_DERNIERE_DEMANDE)) || 0; } catch {}
  const reste = derniere + DELAI_MIN - Date.now();
  if (reste > 0) { bouton.textContent = `⏱️ Patiente encore ${Math.ceil(reste / 1000)} s`; return; }
  const etat = (t) => { bouton.textContent = t; };
  bouton.disabled = true;
  try {
    etat('⏳ Demande envoyée…');
    const commit = await demanderMaj(session);
    try { localStorage.setItem(CLE_DERNIERE_DEMANDE, String(Date.now())); } catch {}
    const ok = await suivreMaj(session, commit, etat);
    if (!ok) throw new Error('la mise à jour a échoué ou pris trop de temps (voir l\'onglet Actions sur GitHub).');
    etat('✅ À jour ! Rechargement…');
    setTimeout(() => location.reload(), 1500);
  } catch (err) {
    etat(`❌ ${err.message}`);
    bouton.disabled = false;
  }
});

// Pop-up obligatoire : tant qu'aucun compte n'est choisi, impossible d'utiliser le site
function choisirCompte(d) {
  const dlg = document.createElement('dialog');
  dlg.className = 'choix-compte';
  dlg.setAttribute('aria-labelledby', 'titre-choix');
  const joueurs = d.joueurs.slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  dlg.innerHTML = `<div class="choix-tete"><span class="losange"></span><h2 id="titre-choix">Qui es-tu ?</h2>
      <p class="muted">Choisis ton compte pour accéder au classement.</p></div>
    <div class="choix-grille">${joueurs.map((j) => `<button type="button" class="choix-carte" data-id="${esc(j.id)}">
      ${avatar(j)}<span class="choix-nom">${esc(j.nom)}</span><span class="choix-rid">${esc(j.riotId)}</span>${rangHtml(j.rang)}</button>`).join('')}</div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel', (e) => e.preventDefault()); // Échap ne ferme pas
  dlg.querySelectorAll('.choix-carte').forEach((b) => b.addEventListener('click', () => { setMoi(b.dataset.id); location.reload(); }));
  dlg.showModal();
}

export async function demarrer(actif) {
  enTete(actif);
  const main = document.querySelector('main');
  main.innerHTML = '<div class="chargement">Chargement…</div>';
  try {
    const res = await fetch(`data/stats.json?t=${Date.now()}`);
    if (!res.ok) throw new Error(res.status);
    donnees = await res.json();
  } catch {
    main.innerHTML = `<div class="bandeau erreur">Impossible de charger les statistiques (data/stats.json). Elles seront disponibles après la première mise à jour automatique.</div>`;
    return null;
  }
  zoneProfil(donnees);
  if (!donnees.joueurs.some((j) => j.id === getMoi())) choisirCompte(donnees);
  return donnees;
}
