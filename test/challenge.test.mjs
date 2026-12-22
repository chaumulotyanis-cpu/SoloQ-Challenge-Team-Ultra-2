import test from 'node:test';
import assert from 'node:assert/strict';
import { construireStats, scoreClassement, SEMAINE } from '../scripts/stats.mjs';
import { semaineARecapituler, recapSemaine } from '../scripts/discord.mjs';

const J = 864e5, H = 36e5;
const debut = Date.parse('2027-01-10T12:00:00Z');
const cfg = { nom: 'T', debut: new Date(debut).toISOString(), semaines: 4, gamesMaxParSemaine: 15, gamesMinParSemaine: 8, gamesMinTotal: 40, gamesMinClassement: 5, gamesHorsQuota: 'compter', preSaisonGames: 20, sanctions: [] };
let n = 0;
const g = (t, win) => ({ id: `m${n++}`, t, win, duree: 1800, champ: 'Ahri', k: 1, d: 1, a: 1, cs: 1, dmg: 1, vision: 1, kp: 0.5, allies: [], ennemis: [] });
const suite = (t0, motif, pas = H) => [...motif].map((c, i) => g(t0 + i * pas, c === 'V'));
const joueur = (id, matches, rang = null) => ({ id, nom: id, riotId: `${id}#1`, puuid: `p-${id}`, matches, rang });
const par = (s, id) => s.joueurs.find((j) => j.id === id);

test('moins de 5 games : en placement, sous les joueurs classés', () => {
  const s = construireStats({ cfg, now: debut + 2 * J, joueurs: [joueur('un', suite(debut, 'V')), joueur('dix', suite(debut, 'VVVVVVDDDD'))] });
  assert.deepEqual(s.joueurs.map((j) => [j.id, j.enPlacement]), [['dix', false], ['un', true]]);
  assert.equal(par(s, 'un').evolution, null);
});

test('évolution depuis la veille', () => {
  const s = construireStats({ cfg, now: debut + 3 * J, joueurs: [
    joueur('a', suite(debut, 'VVVDD')), joueur('b', [...suite(debut, 'VVDDD'), ...suite(debut + 2.5 * J, 'VVVV')])] });
  assert.equal(par(s, 'b').evolution, 1);
  assert.equal(par(s, 'a').evolution, -1);
});

test('aucune flèche quand le challenge a commencé depuis moins de 24 h', () => {
  const s = construireStats({ cfg, now: debut + 12 * H, joueurs: [joueur('a', suite(debut, 'VVVVV'))] });
  assert.equal(par(s, 'a').evolution, null);
});

test('pré-saison : le bilan de la veille est reconstitué', () => {
  const now = debut;
  const s = construireStats({ cfg: { ...cfg, debut: null }, now, joueurs: [
    joueur('a', suite(now - 5 * H, 'VVVV'), { tier: 'GOLD', division: 'I', lp: 1, wins: 14, losses: 10 }),
    joueur('b', [], { tier: 'GOLD', division: 'I', lp: 1, wins: 11, losses: 9 })] });
  assert.equal(par(s, 'a').evolution, 1);
  assert.deepEqual(par(s, 'a').courbe.map((p) => p.wr), [52.4, 54.5, 56.5, 58.3, 58.3]);
});

test('séries et minimum hebdomadaire', () => {
  const s = construireStats({ cfg, now: debut + SEMAINE + J, joueurs: [joueur('a', suite(debut, 'DDVVV')), joueur('b', suite(debut, 'VVDDDDDD')), joueur('c', [])] });
  assert.equal(par(s, 'a').serie, 3);
  assert.equal(par(s, 'b').serie, -6);
  assert.equal(par(s, 'c').serie, 0);
  assert.match(par(s, 'a').alertes[0], /Semaine 1 : 5 game\(s\) sur 8/);
  assert.equal(par(s, 'b').alertes.length, 0);
});

test('récap : une seule fois par semaine, jamais pour une vieille semaine', () => {
  const now = debut + SEMAINE + 2 * H;
  assert.equal(semaineARecapituler({ cfg, now: debut + SEMAINE + H / 2, etat: {} }), null);
  assert.equal(semaineARecapituler({ cfg, now, etat: {} }), 1);
  assert.equal(semaineARecapituler({ cfg, now, etat: { recap: { debut: cfg.debut, semaine: 1 } } }), null);
  assert.equal(semaineARecapituler({ cfg, now, etat: { recap: { debut: 'autre', semaine: 4 } } }), 1);
  assert.equal(semaineARecapituler({ cfg, now: debut + SEMAINE + 5 * J, etat: {} }), null);
  assert.equal(semaineARecapituler({ cfg, now: debut + 4 * SEMAINE + 2 * H, etat: { recap: { debut: cfg.debut, semaine: 3 } } }), 4);
  assert.equal(semaineARecapituler({ cfg: { ...cfg, debut: null }, now, etat: {} }), null);
});

test('récap : ignore les parties de la semaine suivante, signale dépassements et vainqueur', () => {
  const a = joueur('a', [...suite(debut, 'V'.repeat(17)), ...suite(debut + SEMAINE + H, 'DDDD')]);
  const r = recapSemaine({ cfg, joueurs: [a, joueur('b', suite(debut, 'VD'))], semaine: 1 });
  assert.match(r.embeds[0].description, /\*\*a\*\* · score 68,8 · 100,0 % \(17V 0D\)/);
  assert.match(r.embeds[0].description, /b\*\* · en placement/);
  assert.match(JSON.stringify(r.embeds[0].fields), /\+2/);
  const complet = joueur('c', [0, 1, 2, 3].flatMap((i) => suite(debut + i * SEMAINE, 'VVVVVVDDDD')));
  assert.match(recapSemaine({ cfg, joueurs: [a, complet], semaine: 4 }).embeds[0].fields[0].value, /\*\*c\*\*/);
});

test('score : le nombre de games compte', () => {
  assert.ok(scoreClassement(0.65 * 25, 25) > scoreClassement(6, 8)); // 65 % sur 25 games devant 75 % sur 8
  assert.ok(scoreClassement(24, 40) > scoreClassement(12, 20)); // à winrate égal, plus de games = devant
  const s = construireStats({ cfg, now: debut + 6 * J, joueurs: [joueur('peu', suite(debut, 'VVVVVVDD')), joueur('bcp', suite(debut, 'V'.repeat(16) + 'D'.repeat(9)))] });
  assert.deepEqual(s.joueurs.map((j) => j.id), ['bcp', 'peu']);
});

test('limites propres à une semaine', () => {
  const c = { ...cfg, limitesParSemaine: { 2: { max: 20, min: 12 } } };
  const s = construireStats({ cfg: c, now: debut + 2 * SEMAINE + J, joueurs: [joueur('a', [...suite(debut, 'V'.repeat(17)), ...suite(debut + SEMAINE, 'V'.repeat(18))]), joueur('b', suite(debut + SEMAINE, 'V'.repeat(9)))] });
  assert.deepEqual(par(s, 'a').semaines.map((x) => [x.max, x.horsQuota]), [[15, 2], [20, 0], [15, 0], [15, 0]]);
  assert.ok(par(s, 'b').alertes.includes('Semaine 2 : 9 game(s) sur 12 minimum'));
  assert.equal(s.challenge.gamesMaxParSemaine, 15);
});

test('games au-delà du plafond exclues du score', () => {
  const s = construireStats({ cfg: { ...cfg, gamesHorsQuota: 'exclure' }, now: debut + 2 * J, joueurs: [joueur('a', suite(debut, 'V'.repeat(9) + 'D'.repeat(6) + 'V'.repeat(5)))] });
  assert.deepEqual([par(s, 'a').victoires, par(s, 'a').defaites, par(s, 'a').score], [9, 6, 46.7]);
  assert.match(par(s, 'a').alertes[0], /5 game\(s\) au-delà du plafond de 15/);
});
