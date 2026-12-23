// LA PARTIE D'UNE ÉQUIPE : UNE SUITE DE GESTES, REJOUÉE À L'IDENTIQUE PARTOUT.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// LE SERVEUR NE CONNAÎT AUCUNE RÈGLE. Il range les gestes d'une équipe dans
// l'ordre où ils arrivent — « Léa pose la carte sol », « Tom est d'accord » — et
// les redonne. Chaque tablette, et l'écran du professeur, rejouent cette liste
// avec les fonctions d'ici. Un seul endroit où les règles sont écrites : écrites
// une seconde fois en PHP, elles finiraient par ne plus dire la même chose.
//
// UN GESTE QUI N'A PLUS DE SENS EST IGNORÉ, jamais une erreur. Deux élèves
// touchent leur écran dans la même seconde : le serveur en met un premier, et le
// second peut porter sur une proposition déjà retirée. C'est normal, et c'est
// pour ça que « d'accord » nomme la proposition par son numéro.
//
// RÉMY : « les élèves se parlent mais je sais que si j'inclus un chat ça va
// partir en vrille ». AUCUN GESTE NE TRANSPORTE DE TEXTE : une carte, une nature
// d'information, un calcul en chiffres, un accord, une raison prise dans une
// liste. Il n'y a pas de phrase à modérer, parce qu'il n'y a pas de phrase.

import { valeur, fr, avecUnite, aere, hasard, unDe, melanger } from './calcul.js?e=1';
import { problemeDe, tirerLesNombres } from './problemes.js?e=1';

/** Les raisons d'un refus. Une liste, pas un champ : on ne peut rien y écrire. */
export const RAISONS = ['Il manque une carte', 'Ce n\'est pas la bonne opération', 'Refais le calcul'];

export const ESSAIS = 2;                 // après deux réponses fausses, on donne la valeur
export const REFUS_AVANT_MAJORITE = 3;   // au-delà, un seul têtu ne bloque plus l'équipe
export const SECONDES_AVANT_LA_MAIN = 90;
const POINTS = [100, 50];
const POINTS_CARTE_INUTILE = 10;

/** Les formes qui servent de noms d'équipe, et leur dessin dans un carré de 24. */
export const FORMES = [
    ['Triangle', '#d97706', '12,2 23,21 1,21'], ['Carré', '#0284c7', '3,3 21,3 21,21 3,21'],
    ['Losange', '#7c3aed', '12,1 22,12 12,23 2,12'], ['Pentagone', '#15803d', '12,1 23,9 19,22 5,22 1,9'],
    ['Hexagone', '#be185d', '6,2 18,2 23,12 18,22 6,22 1,12'], ['Trapèze', '#0f766e', '7,4 17,4 23,20 1,20'],
    ['Croix', '#b91c1c', '8,2 16,2 16,8 22,8 22,16 16,16 16,22 8,22 8,16 2,16 2,8 8,8'],
    ['Octogone', '#4f46e5', '8,1 16,1 23,8 23,16 16,23 8,23 1,16 1,8'],
    ['Étoile', '#a16207', '12,1 15,9 23,9 17,14 19,22 12,17 5,22 7,14 1,9 9,9'],
    ['Flèche', '#9333ea', '12,1 22,12 16,12 16,23 8,23 8,12 2,12'],
    ['Rectangle', '#0369a1', '1,6 23,6 23,18 1,18'], ['Parallélogramme', '#c2410c', '7,5 23,5 17,19 1,19'],
    ['Éclair', '#4d7c0f', '14,1 4,14 11,14 9,23 20,9 13,9']
];

/**
 * LES ÉQUIPES : TROIS PAR TROIS, ET QUATRE QUAND ÇA NE TOMBE PAS JUSTE.
 *
 * Rémy : « si j'ai 15 élèves, faire des groupes de façon automatique ». On range
 * par niveau, puis on distribue comme des cartes : chaque équipe reçoit un élève
 * à l'aise, un moyen, un plus fragile. Le hasard ne joue qu'à niveau égal.
 *
 * @param {Array<{id:string, niv?:number}>} eleves  niv : 0 à l'aise, 1 moyen, 2 fragile
 */
export function former(eleves, r = Math.random) {
    const n = eleves.length;
    if (!n) return [];
    let k = Math.max(1, Math.floor(n / 3));
    if (n - 3 * k > k) k++;                       // cinq élèves : 3 et 2, pas une équipe de 5
    const rang = melanger(r, eleves).map((e) => ({ e, niv: e.niv ?? 1 })).sort((a, b) => a.niv - b.niv);
    const equipes = Array.from({ length: k }, () => []);
    rang.forEach(({ e }, i) => equipes[i % k].push(e.id));
    return equipes;
}

/**
 * QUI A QUELLES CARTES. Trois règles, et l'épreuve les vérifie toutes :
 *   · celui qui calcule la question n'a JAMAIS la carte qu'elle demande — sinon
 *     il joue seul (à deux joueurs aussi : c'est l'autre qui l'a) ;
 *   · chacun a au moins une carte indispensable, donc personne ne regarde ;
 *   · les cartes inutiles vont à ceux qui en ont le moins, pour que « j'en ai
 *     beaucoup » ne dise rien.
 */
export function distribuer(cartes, n, r) {
    const mains = Array.from({ length: n }, () => []);
    const utiles = new Array(n).fill(0);
    if (n === 1) return [cartes.map((c) => c.id)];
    for (const c of cartes.filter((x) => x.q !== undefined).sort((a, b) => a.q - b.q)) {
        let qui = -1;
        for (let k = 0; k < n; k++) {
            const i = (c.q + 1 + k) % n;
            if (i === c.q % n) continue;
            if (qui < 0 || utiles[i] < utiles[qui]) qui = i;
        }
        mains[qui].push(c.id);
        utiles[qui]++;
    }
    for (const c of melanger(r, cartes.filter((x) => x.q === undefined))) {
        const min = Math.min(...mains.map((m) => m.length));
        mains[mains.findIndex((m) => m.length === min)].push(c.id);
    }
    return mains.map((m) => melanger(r, m));
}

/**
 * Une partie neuve. `membres` arrive dans l'ordre où l'on calcule : le premier
 * calcule la question 1, le deuxième la question 2, et ainsi de suite.
 */
export function nouvellePartie({ pb, graine, membres }) {
    const probleme = problemeDe(pb);
    const r = hasard(graine);
    const d = tirerLesNombres(probleme, r);
    const cartes = probleme.cartes(d);
    const questions = probleme.questions(d);
    const mains = distribuer(cartes, membres.length, r);
    return {
        probleme, d, cartes, questions, membres,
        natures: [...new Set(cartes.map((c) => c.k))].sort((a, b) => a.localeCompare(b, 'fr')),
        mains: Object.fromEntries(membres.map((m, i) => [m.id, mains[i]])),
        q: 0, table: [], res: [], prop: null, no: 0, ok: [], essais: 0, refus: 0,
        cherche: null, main: null, absents: [], fil: [], points: 0, inutiles: 0,
        signe: null, tQuestion: 0, geste: Object.fromEntries(membres.map((m) => [m.id, 0])),
        poses: Object.fromEntries(membres.map((m) => [m.id, 0])),
        finie: false, tFin: null, t: 0, dernier: 0
    };
}

export const nomDe = (S, id) => (S.membres.find((m) => m.id === id) || {}).p || '…';
export const carteDe = (S, id) => S.cartes.find((c) => c.id === id);
export const surLaTable = (S, id) => S.table.some((x) => x.c === id);
export const presents = (S) => S.membres.filter((m) => !S.absents.includes(m.id));

/** Celui qui calcule la question en cours — en sautant ceux qui ont perdu la connexion. */
export function calculateur(S) {
    if (S.main && !S.absents.includes(S.main)) return S.main;
    const n = S.membres.length;
    for (let k = 0; k < n; k++) {
        const m = S.membres[(S.q + k) % n];
        if (!S.absents.includes(m.id)) return m.id;
    }
    return S.membres[S.q % n].id;
}

/** Combien d'accords il faut pour que la réponse parte. */
export function accordsVoulus(S) {
    const autres = presents(S).filter((m) => m.id !== (S.prop ? S.prop.w : calculateur(S))).length;
    return S.refus >= REFUS_AVANT_MAJORITE ? Math.min(1, autres) : autres;
}

const pres = (a, b) => Math.abs(a - b) < 0.0051;
export const lireReponse = (t) => (/^\d{1,8}(,\d{1,3})?$/.test(String(t)) ? Number(String(t).replace(',', '.')) : NaN);

/** Une réponse fausse, et ce qu'on peut en dire d'utile : le piège reconnu, sinon rien de précis. */
export function diagnostic(question, reponse) {
    for (const p of question.pieges || []) {
        const v = p.c !== undefined ? valeur(p.c) : p.v;
        if (pres(v, reponse)) return p.m;
    }
    return 'Ce n\'est pas encore ça. Relisez la question et vérifiez vos cartes.';
}

const dire = (S, w, h, c = '') => { S.fil.unshift({ w, h, c, t: S.t }); if (S.fil.length > 60) S.fil.pop(); };

function verdict(S) {
    const q = S.questions[S.q];
    const r = lireReponse(S.prop.rep);
    const juste = pres(r, q.v);
    S.essais++;
    if (juste || S.essais >= ESSAIS) {
        if (juste) {
            S.points += POINTS[S.essais - 1] || 0;
            dire(S, null, `Juste ! ${q.nom} : ${avecUnite(q.v, q.u)}.`, 'bon');
        } else {
            dire(S, null, `${diagnostic(q, r)} La réponse était ${avecUnite(q.v, q.u)}, vous continuez avec elle.`, 'faux');
        }
        S.res.push({ nom: q.nom, v: q.v, u: q.u, essai: juste ? S.essais : 0 });
        S.q++;
        S.essais = 0; S.refus = 0; S.cherche = null; S.main = null; S.tQuestion = S.t;
        if (S.q === S.questions.length) { S.finie = true; S.tFin = S.t; }
    } else {
        dire(S, null, diagnostic(q, r), 'faux');
    }
    S.prop = null;
    S.ok = [];
}

const siAccord = (S) => { if (S.prop && S.ok.length >= accordsVoulus(S)) verdict(S); };

const GESTES = {
    poser(S, w, id, auto = false) {
        if (surLaTable(S, id) || !(S.mains[w] || []).includes(id)) return;
        const c = carteDe(S, id);
        S.table.push({ c: id, w });
        if (!auto) {
            S.poses[w]++;
            if (c.q === undefined) { S.inutiles++; S.points -= POINTS_CARTE_INUTILE; }
            dire(S, w, `pose « ${c.n} »`);
        }
        if (S.cherche && S.cherche.w !== w && S.cherche.k === c.k) S.cherche = null;
    },
    demander(S, w, i) {
        const k = S.natures[i];
        if (!k) return;
        S.cherche = { w, k };
        dire(S, w, `cherche ${k}`);
    },
    proposer(S, w, a) {
        if (S.prop || calculateur(S) !== w || !Array.isArray(a)) return;
        const [calc, rep] = a;
        if (Number.isNaN(valeur(calc)) || Number.isNaN(lireReponse(rep))) return;
        S.prop = { w, calc: String(calc), rep: String(rep), no: ++S.no };
        S.ok = [];
        dire(S, w, `propose ${aere(calc)}, réponse ${rep} ${S.questions[S.q].u}`);
        siAccord(S);
    },
    oui(S, w, no) {
        if (!S.prop || S.prop.no !== no || S.prop.w === w || S.ok.includes(w)) return;
        S.ok.push(w);
        dire(S, w, 'est d\'accord');
        siAccord(S);
    },
    non(S, w, a) {
        if (!S.prop || !Array.isArray(a) || S.prop.no !== a[0] || S.prop.w === w || !RAISONS[a[1]]) return;
        dire(S, w, `n'est pas d'accord : ${RAISONS[a[1]].toLowerCase()}`);
        // AU-DELÀ DE TROIS REFUS, UN SEUL « NON » NE RETIRE PLUS LA PROPOSITION :
        // l'élève qui refuse tout pour s'amuser bloquerait les deux autres.
        if (S.refus >= REFUS_AVANT_MAJORITE) return;
        S.refus++;
        S.prop = null;
        S.ok = [];
    },
    main(S, w) {
        const c = calculateur(S);
        if (S.prop || c === w || S.t - Math.max(S.tQuestion, S.geste[c] || 0) < SECONDES_AVANT_LA_MAIN - 2) return;
        S.main = w;
        dire(S, w, `prend le calcul à la place de ${nomDe(S, c)}`);
    },
    parti(S, w) {
        if (S.absents.includes(w)) return;
        S.absents.push(w);
        dire(S, w, 'a perdu la connexion. Ses cartes utiles sont sur la table.');
        // SEULES SES CARTES UTILES : poser aussi les autres pénaliserait l'équipe
        // de deux informations de trop, pour une panne qui n'est pas la sienne.
        for (const id of S.mains[w] || []) if (carteDe(S, id).q !== undefined) GESTES.poser(S, w, id, true);
        siAccord(S);
    },
    revenu(S, w) {
        if (!S.absents.includes(w)) return;
        S.absents = S.absents.filter((x) => x !== w);
        dire(S, w, 'est de retour');
    },
    indice(S) { dire(S, null, `Indice du professeur : ${S.questions[S.q].aide}`, 'indice'); },
    signe(S, w) { S.signe = { w, t: S.t }; }
};

/** Un geste de plus. `ev` = [secondes, qui, quoi, avec quoi] — la forme rangée au serveur. */
export function appliquer(S, ev) {
    const [t, w, f, a] = ev;
    S.t = Math.max(S.t, Number(t) || 0);
    if (S.finie && f !== 'revenu' && f !== 'parti') return S;
    if (!Object.hasOwn(GESTES, f)) return S;
    if (f !== 'indice' && !S.membres.some((m) => m.id === w)) return S;
    GESTES[f](S, w, a);
    if (!['parti', 'revenu', 'signe', 'indice'].includes(f)) S.geste[w] = S.dernier = S.t;
    return S;
}

export function rejouer(depart, gestes) {
    const S = nouvellePartie(depart);
    for (const g of gestes) appliquer(S, g);
    return S;
}

/** Points montrés : jamais au-dessous de zéro, une équipe n'a pas de dette. */
export const pointsDe = (S) => Math.max(0, S.points);

/** Les cartes qu'il faut pour la question en cours et qui ne sont pas encore posées. */
export const cartesQuiManquent = (S) => S.cartes.filter((c) => c.q !== undefined && c.q <= S.q && !surLaTable(S, c.id));

/**
 * CE QU'ON ATTEND D'UN ÉLÈVE, LÀ, MAINTENANT — ou null s'il a fait sa part.
 *
 * « N'a rien fait depuis deux minutes » accuserait à tort : un élève qui a posé
 * ses cartes et n'a rien à approuver ATTEND, et c'est normal. On ne signale au
 * professeur que celui dont l'équipe a besoin, en disant pour quoi.
 */
export function attenduDe(S, w) {
    if (S.finie || S.absents.includes(w)) return null;
    if (S.prop) return S.prop.w === w || S.ok.includes(w) ? null : 'n\'a pas donné son avis sur le calcul proposé';
    const manque = cartesQuiManquent(S);
    if (manque.some((c) => S.mains[w].includes(c.id))) return 'a une carte utile et ne l\'a pas posée';
    return !manque.length && calculateur(S) === w ? 'doit proposer un calcul' : null;
}

// ─── LES ÉQUIPIERS TENUS PAR L'ORDINATEUR (« Essayer seul ») ─────────────────
//
// Ils passent par LES MÊMES GESTES que les élèves, et se trompent comme eux :
// un calcul sur cinq suit un des pièges du problème, une carte inutile s'invite
// de temps en temps. Un équipier qui a toujours raison n'apprend à personne à
// vérifier ce qu'on lui propose.
export function gesteDuRobot(S, w, r = Math.random) {
    if (S.finie || S.absents.includes(w)) return null;
    const q = S.questions[S.q];
    const manque = cartesQuiManquent(S);
    if (S.prop) {
        if (S.prop.w === w || S.ok.includes(w)) return null;
        if (pres(lireReponse(S.prop.rep), q.v) || r() < 0.2 || S.refus >= 2) return ['oui', S.prop.no];
        const bonCalcul = pres(valeur(S.prop.calc), valeur(q.calc));
        return ['non', [S.prop.no, manque.length ? 0 : bonCalcul ? 2 : 1]];
    }
    const mien = manque.find((c) => S.mains[w].includes(c.id));
    if (mien && (r() < 0.55 || (S.cherche && S.cherche.k === mien.k))) return ['poser', mien.id];
    if (calculateur(S) === w) {
        const autre = manque.find((c) => !S.mains[w].includes(c.id));
        if (autre) return S.cherche && S.cherche.w === w ? null : ['demander', S.natures.indexOf(autre.k)];
        if (mien) return ['poser', mien.id];
        const faux = (q.pieges || []).filter((p) => p.c !== undefined);
        if (S.essais === 0 && S.refus === 0 && faux.length && r() < 0.25) {
            const c = unDe(r, faux).c;
            return ['proposer', [c, fr(valeur(c))]];
        }
        return ['proposer', [q.calc, fr(q.v)]];
    }
    const inutile = S.cherche && S.cherche.w !== w && S.mains[w].map((id) => carteDe(S, id))
        .find((c) => c.q === undefined && c.k === S.cherche.k && !surLaTable(S, c.id));
    return inutile && r() < 0.15 ? ['poser', inutile.id] : null;
}
