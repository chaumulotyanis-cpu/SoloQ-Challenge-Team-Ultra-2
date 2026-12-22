// Récap hebdomadaire du challenge, envoyé dans un salon Discord via un webhook.
import { calculerClassement, limitesSemaine, SEMAINE } from './stats.mjs';

const HEURE = 3600 * 1000;
const MEDAILLES = ['🥇', '🥈', '🥉'];
const nb = (x) => x.toFixed(1).replace('.', ',');
const pct = (x) => `${nb(x)} %`;
const nomSur = (s) => String(s).replace(/([\\*_~`|>#[\]()])/g, '\\$1');

/** Numéro de la semaine terminée à annoncer, ou null. On attend 1 h pour que les dernières parties soient finies. */
export function semaineARecapituler({ cfg, now, etat }) {
  if (!cfg.debut) return null;
  const debut = Date.parse(cfg.debut);
  const n = Math.min(cfg.semaines, Math.floor((now - HEURE - debut) / SEMAINE));
  if (n < 1) return null;
  if (now - (debut + n * SEMAINE) > 3 * 24 * HEURE) return null; // trop ancien (date de début mise dans le passé)
  if (etat?.recap?.debut === cfg.debut && etat.recap.semaine >= n) return null;
  return n;
}

const lignesClassement = (joueurs) => joueurs.map((j) => (j.enPlacement
  ? `⏳ **${nomSur(j.nom)}** · en placement (${j.games} games)`
  : `${MEDAILLES[j.position - 1] ?? `**${j.position}.**`} **${nomSur(j.nom)}** · score ${nb(j.score)} · ${pct(j.winrateAjuste)} (${j.victoires}V ${j.defaites}D)`)).join('\n');

const message = (embed, lien) => ({
  username: 'SoloQ Challenge',
  allowed_mentions: { parse: [] }, // un pseudo ne peut pas mentionner @everyone
  embeds: [{ color: 0xc8aa6e, ...(lien ? { url: lien } : {}), ...embed }],
});

export function recapSemaine({ cfg, joueurs, semaine: n, lien }) {
  const debut = Date.parse(cfg.debut);
  const finale = n === cfg.semaines;
  const finSemaine = debut + n * SEMAINE;
  const apres = calculerClassement({ cfg, joueurs, now: finale ? finSemaine : finSemaine - 1 }).joueurs;
  const avant = n > 1 ? calculerClassement({ cfg, joueurs, now: finSemaine - SEMAINE - 1 }).joueurs : [];
  const champs = [];
  const limites = limitesSemaine(cfg, n);

  const progres = apres.map((j) => {
    const a = avant.find((x) => x.id === j.id);
    return a && !a.enPlacement && !j.enPlacement ? { j, gain: Math.round((j.score - a.score) * 10) / 10 } : null;
  }).filter((x) => x && x.gain > 0).sort((a, b) => b.gain - a.gain)[0];
  if (progres) champs.push({ name: '📈 Plus grosse progression', value: `**${nomSur(progres.j.nom)}** · +${nb(progres.gain)} points de score` });

  const bilan = (j) => j.semaines[n - 1];
  const depasse = apres.filter((j) => bilan(j).horsQuota);
  if (depasse.length) champs.push({ name: `🚩 Plafond de ${limites.max} games dépassé`, value: depasse.map((j) => `**${nomSur(j.nom)}** · +${bilan(j).horsQuota}`).join('\n') });
  const { min } = limites;
  const absents = apres.filter((j) => bilan(j).comptees < min);
  if (absents.length) champs.push({ name: `💤 Moins de ${min} games cette semaine`, value: absents.map((j) => `**${nomSur(j.nom)}** · ${bilan(j).comptees}`).join('\n') });

  const vainqueur = finale && apres[0]?.eligible && !apres[0].enPlacement ? apres[0] : null;
  if (finale) champs.unshift({ name: '🏆 Vainqueur', value: vainqueur ? `**${nomSur(vainqueur.nom)}** avec un score de ${nb(vainqueur.score)} (${pct(vainqueur.winrateAjuste)} de winrate) !` : `Personne n'a atteint le minimum de ${cfg.gamesMinTotal} games.` });
  return message({ title: finale ? 'Fin du challenge !' : `Récap de la semaine ${n}/${cfg.semaines}`, description: lignesClassement(apres), fields: champs }, lien);
}

export function recapTest({ cfg, joueurs, now, lien }) {
  const { joueurs: liste } = calculerClassement({ cfg, joueurs, now });
  return message({ title: 'Test : le récap Discord est bien branché', description: lignesClassement(liste) }, lien);
}

export async function envoyerDiscord(webhook, contenu) {
  const res = await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(contenu) });
  if (!res.ok) throw new Error(`envoi refusé (${res.status})`); // jamais l'URL : elle est secrète
}
