// LE PLAN DU LIVRE — quelles énigmes, dans quel ordre, et quelle lettre chacune donne à la phrase secrète. Voir complet.mjs.
import { ENIGMES } from '../../../js/core/enigmes/liste.js'; import { mkdirSync, writeFileSync } from 'node:fs';
const D = { d1: 2, d2: 1, d3: 2, d4: 2, d6: 3, d7: 3, d8: 3, d10: 3, d11: 3, d12: 4, d14: 2, d15: 4, d16: 1, d18: 2, d19: 4, d22: 2, d23: 1, d24: 1, d25: 4, d26: 1 };
const M = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 19, 22, 23, 25, 28, 29, 31, 34, 37, 39, 40, 43, 46, 47, 48, 49];
const L = [...Object.keys(D), ...M.map(n => 'm' + n)].map(id => { const e = ENIGMES.find(x => x.id === id); return { ...e, dur: D[id] || e.dur }; });
const PHRASE = 'BRAVO MAINTENANT A TOI D INVENTER CELLE DE LA DERNIERE PAGE', T = PHRASE.replace(/ /g, ''); console.log(L.length, T.length);
// rang souhaité : par difficulté, décors et muettes mêlés
const parDur = [1, 2, 3, 4, 5].flatMap(d => { const a = L.filter(e => e.dur === d && e.id[0] === 'd'), b = L.filter(e => e.dur === d && e.id[0] === 'm'), r = []; while (a.length || b.length) { r.push((a.length / (b.length || .1) > .8 ? a : b).shift() || a.shift() || b.shift()); } return r; });
const n = 49, rang = new Map(parDur.map((e, i) => [e.id, i])), cout = (e, j) => (e.reponse.includes(T[j]) ? (rang.get(e.id) - j) ** 2 : 1e6);
// Hongrois
const u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
for (let i = 1; i <= n; i++) { p[0] = i; let j0 = 0; const minv = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false); do { used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0; for (let j = 1; j <= n; j++) if (!used[j]) { const c = cout(L[i0 - 1], j - 1) - u[i0] - v[j]; if (c < minv[j]) { minv[j] = c; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } } for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; j0 = j1; } while (p[j0] !== 0); do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0); }
const ordre = Array.from({ length: n }, (_, j) => { const e = L[p[j + 1] - 1], r = e.reponse.replace(/ /g, ''), k = [...r].flatMap((c, i) => (c === T[j] ? [i + 1] : [])); return { n: j + 1, id: e.id, dur: e.dur, lettre: T[j], rangLettre: k[0] || 0, reponse: e.reponse, titre: e.titre }; });
ordre.push({ n: 50, id: 'm50', dur: 5, reponse: 'CHAMPION', titre: 'La dernière porte' });
const T1 = new URL('../../tmp/enigmes/livre/', import.meta.url); mkdirSync(T1, { recursive: true }); writeFileSync(new URL('plan.json', T1), JSON.stringify({ phrase: PHRASE, ordre }, null, 1));
console.log(ordre.map(o => `${o.n}:${o.id}(${o.dur})${o.lettre || ''}${o.rangLettre || ''}`).join(' ')); console.log('sans lettre', ordre.filter(o => o.lettre && !o.rangLettre).length);
for (const o of ordre) { const e = ENIGMES.find(x => x.id === o.id), t = [...e.pouces, ...e.solution, e.phrase].join(' '); if (/(énigme|page|feuille)s? (n° ?)?\d/i.test(t)) console.log('RENVOI', o.id, t.match(/.{30}(énigme|page|feuille)s? (n° ?)?\d.{20}/i)?.[0]); }
const z = ENIGMES.find(x => x.id === 'm50'); console.log(z.pouces, z.solution);
