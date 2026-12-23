// D'OÙ L'ÉCRAN DU PROFESSEUR TIENT CE QU'IL MONTRE.
//
// Deux sources, la même forme : la vraie classe (par le serveur), et une classe
// fictive qui joue toute seule dans la page. L'écran ne sait pas laquelle il
// regarde — ce que le professeur essaie chez lui est donc exactement ce qu'il
// aura en classe.

import { appeler } from './reseau.js?e=1';
import { nouvellePartie, appliquer, gesteDuRobot } from './partie.js?e=1';

export function sourceClasse({ code, cle }) {
    let manche = -1;
    let gestes = [];
    return {
        demo: false, code, pas: 1500,
        async lire(quoi = 'etat', avec = {}) {
            const v = await appeler('prof', { code, cle, quoi, avec, manche, depuis: gestes.map((g) => g.length) });
            if (v.efface) return v;
            if (v.manche !== manche || gestes.length !== v.equipes.length) { manche = v.manche; gestes = v.equipes.map(() => []); }
            v.equipes.forEach((e, i) => {
                e.gestes.forEach((g, j) => { if (e.depuis + j === gestes[i].length) gestes[i].push(g); });
                e.gestes = gestes[i];
            });
            return v;
        }
    };
}

const PRENOMS = ['Manon', 'Hugo', 'Léa', 'Adam', 'Jade', 'Nora', 'Paul', 'Tom', 'Zoé', 'Malik', 'Sami', 'Lina', 'Inès',
    'Nolan', 'Élise', 'Noé', 'Rose', 'Ilyes', 'Anna', 'Louis', 'Maya', 'Théo', 'Lou', 'Yanis', 'Eva', 'Karim', 'Lucie', 'Ethan', 'Chloé', 'Axel'];

/** LE TEMPS VA SIX FOIS PLUS VITE : une partie de vingt minutes se regarde en trois. */
const VITESSE = 6;

export function sourceFictive(nombre = 15) {
    const v = { code: 'DÉMO', phase: 'salon', pause: false, mode: 'silence', manche: 0, pb: 'chambre', graine: 1, t: 0, eleves: [], equipes: [] };
    let parties = [];
    let avant = Date.now();
    let endormi = null;         // un élève qui ne fait rien, tant qu'on ne lui fait pas signe
    let coupe = null;           // un autre qui perd la connexion un moment
    const peupler = (n) => { v.eleves = PRENOMS.slice(0, n).map((p, i) => ({ id: `e${i}`, p, niv: Math.min(2, Math.floor(i / Math.max(1, n / 3))), la: true })); };
    peupler(nombre);
    const ajouter = (i, qui, quoi, avec = null) => {
        const g = [Math.round(v.t), qui, quoi, avec];
        v.equipes[i].gestes.push(g);
        appliquer(parties[i], g);
    };
    function vivre() {
        const ecart = (Date.now() - avant) / 1000 * VITESSE;
        avant = Date.now();
        if (v.phase !== 'jeu' || v.pause) return;
        v.t += ecart;
        parties.forEach((S, i) => {
            if (S.finie || Math.random() < 0.4) return;
            const m = v.equipes[i].membres;
            const debut = Math.floor(Math.random() * m.length);
            for (let k = 0; k < m.length; k++) {
                const w = m[(debut + k) % m.length].id;
                const g = w === endormi ? null : gesteDuRobot(S, w);
                if (g) { ajouter(i, w, ...g); return; }
            }
        });
        if (endormi && v.t > 420) endormi = null;
        const i = v.equipes.length - 1;
        const e = coupe && v.eleves.find((x) => x.id === coupe);
        if (e && v.t > 60 && v.t < 200 && e.la) { e.la = false; ajouter(i, coupe, 'parti'); }
        if (e && v.t >= 200 && !e.la) { e.la = true; ajouter(i, coupe, 'revenu'); }
    }
    return {
        demo: true, code: 'DÉMO', pas: 900,
        nombre(n) { if (v.phase === 'salon') peupler(n); },
        async lire(quoi = 'etat', a = {}) {
            const eleve = v.eleves.find((e) => e.id === a.id);
            if (quoi === 'etat') vivre();
            else if (quoi === 'niveau' && eleve) eleve.niv = a.niv;
            else if (quoi === 'retirer') v.eleves = v.eleves.filter((e) => e.id !== a.id);
            else if (quoi === 'lancer') {
                Object.assign(v, { phase: 'jeu', pause: false, pb: a.pb, mode: a.mode, manche: v.manche + 1, t: 0, graine: Math.floor(Math.random() * 1e6) });
                v.equipes = a.equipes.map((ids) => ({ gestes: [], membres: ids.map((id) => ({ id, p: v.eleves.find((e) => e.id === id).p })) }));
                parties = v.equipes.map((e, i) => nouvellePartie({ pb: v.pb, graine: v.graine + i * 7919, membres: e.membres }));
                endormi = v.equipes[Math.min(1, v.equipes.length - 1)].membres[0].id;
                coupe = v.equipes.length > 2 ? v.equipes.at(-1).membres.at(-1).id : null;
                v.eleves.forEach((e) => { e.la = true; });
                avant = Date.now();
            } else if (quoi === 'pause') v.pause = !!a.oui;
            else if (quoi === 'indice') ajouter(a.i, 'prof', 'indice');
            else if (quoi === 'signe') { ajouter(a.i, a.id, 'signe'); if (a.id === endormi) endormi = null; }
            else if (quoi === 'finir') v.phase = 'fini';
            else if (quoi === 'salon') { v.phase = 'salon'; v.equipes = []; parties = []; }
            else if (quoi === 'effacer') return { efface: true };
            return { ...v, t: Math.round(v.t) };
        }
    };
}
