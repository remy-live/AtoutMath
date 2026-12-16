// LA LIGUE EN DÉMONSTRATION — une classe fictive, et un faux serveur.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « il y a un mode démo pour comprendre ? », puis « oui je pense qu'il
// faut faire cela ». Sur le modèle de la visite du tournoi
// (core/tournoiDeDemo.js) : le vrai mécanisme vit au serveur
// (api/lib/ligue.php) et a besoin d'une classe, d'élèves connectés et de
// cotes en base — tout ce qu'une démonstration ne doit PAS toucher. Ce fichier
// rejoue donc les MÊMES RÈGLES, ici, sur quinze élèves inventés :
//
//   · LES RÈGLES SONT CELLES DE js/core/ligue.js — l'Elo, le vainqueur, la
//     série de revanche, les adversaires à sa mesure, l'appariement de manche.
//     Aucune n'est réécrite : une démo qui calculerait autrement mentirait ;
//   · LE FAUX SERVEUR répond aux mêmes actions que la route `/ligue`
//     (`resultat`, `duel`, `entrainement`, `revanche`) et rend les mêmes
//     formes que `ligueDuelVue` et `ligueRevancheVue`. C'est ce qui permet aux
//     écrans du premier lot (ui/ligueUI.js) de jouer la démo SANS ÊTRE
//     RECOPIÉS : on leur passe `appel`, et rien ne part au vrai serveur ;
//   · LA MANCHE se joue toute seule, avec un hasard qui se rejoue : la même
//     visite montre la même manche.

import {
    QUESTIONS_PAR_DUEL, BONUS_ENTRAINEMENT, deltaElo, divisionDe, vainqueur,
    adversairesALaMesure, composerSerie, serieDeRevanche, apparierLaManche, brassage
} from './ligue.js';

/** La notion de la démo : les tables, en QCM à quatre bulles (« Flash Mult »). */
export const NOTION_DE_DEMO = 'calc-mult-flash';
/** L'élève dont on voit la page, et l'adversaire que le professeur affronte. */
export const MOI_DE_DEMO = 'lina';

/** Quinze prénoms inventés, des cotes variées : les trois divisions sont peuplées. */
export const CLASSE_DE_DEMO = [
    ['ines', 'Inès', 1236], ['sami', 'Sami', 1188], ['lea', 'Léa', 1142], ['noah', 'Noah', 1104],
    ['jade', 'Jade', 1076], ['adam', 'Adam', 1052], ['chloe', 'Chloé', 1031], ['yanis', 'Yanis', 1012],
    ['lina', 'Lina', 1000], ['hugo', 'Hugo', 994], ['manon', 'Manon', 975], ['rayan', 'Rayan', 958],
    ['zoe', 'Zoé', 940], ['emma', 'Emma', 921], ['lucas', 'Lucas', 897]
];

/** Le jour de la démo : fixe, pour que la visite soit la même chaque fois. */
const JOUR = 'demo';

/** Un hasard qui se rejoue. */
export function hasard(graine) {
    let x = (Number(graine) >>> 0) || 1;
    return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
}

/** La classe fictive, neuve : chacun a déjà quelques duels derrière lui. */
export function classeDeDemo() {
    return CLASSE_DE_DEMO.map(([id, prenom, cote], i) => ({ id, prenom, cote, duels: 4 + (i % 5) }));
}

/**
 * UN ADVERSAIRE QUI RÉPOND TOUT SEUL : cinq réponses, une ou deux fausses
 * selon sa cote, et un RYTHME — 2,2 à 4 s par question, comme un élève qui
 * lit. `instants` dit quand tombe chaque réponse (en ms depuis le départ) :
 * c'est ce que l'écran du duel anime pendant que le professeur joue.
 */
export function joueurAutomatique(cote, graine, { contreLeProfesseur = false } = {}) {
    const alea = hasard(brassage(`${graine}`));
    // MESURÉ à la première sonde : avec 0,62 à 0,92 et une erreur imposée à
    // tous, sept duels sur huit finissaient « 4–4 », départagés au temps — la
    // règle, mais un mur qui ne raconte rien. Un éventail plus large, et
    // l'erreur imposée seulement contre le professeur.
    const p = Math.max(0.45, Math.min(0.9, 0.5 + (Number(cote) - 900) / 800));
    const reponses = [];
    const instants = [];
    let t = 0;
    for (let i = 0; i < QUESTIONS_PAR_DUEL; i++) {
        t += 2200 + Math.round(alea() * 1800);
        instants.push(t);
        reponses.push({ juste: alea() < p, donnee: 0 });
    }
    // AU MOINS UNE ERREUR quand on joue contre le professeur : un adversaire
    // parfait ferait perdre à coup sûr celui qui hésite une fois.
    if (contreLeProfesseur && reponses.every(r => r.juste)) reponses[Math.floor(alea() * QUESTIONS_PAR_DUEL)].juste = false;
    return { reponses, instants, ms: t, bonnes: reponses.filter(r => r.juste).length };
}

/** « Ma ligue » de l'élève fictif — la forme exacte de `ligueEtat` au serveur. */
export function etatDeMaLigue(classe, moiId = MOI_DE_DEMO) {
    const moi = classe.find(x => x.id === moiId);
    const div = divisionDe(moi.cote);
    const memes = classe.filter(x => divisionDe(x.cote) === div).sort((x, y) => y.cote - x.cote);
    return {
        active: true, notions: 1,
        moi: { id: moi.id, prenom: moi.prenom, cote: moi.cote, division: div,
            rang: memes.findIndex(x => x.id === moiId) + 1, surCombien: memes.length, duels: moi.duels },
        adversaires: adversairesALaMesure(moi, classe, 3, JOUR)
            .map(x => ({ id: x.id, prenom: x.prenom, cote: x.cote, division: divisionDe(x.cote) })),
        revanches: [], duels: [], recents: [],
        rappels: { attente: 0, echus: 0 }, manche: null
    };
}

/**
 * LE FAUX SERVEUR. `appel(chemin, corps)` répond comme `/ligue` ; rien ne sort
 * de cette fonction. `surQuoi(action)` prévient la démo à chaque geste, pour
 * qu'elle change sa bulle au bon moment.
 */
export function fauxServeur(classe, o = {}) {
    const surQuoi = o.surQuoi || (() => {});
    const qui = (id) => classe.find(x => x.id === id);
    const duels = new Map();
    const revanches = new Map();
    let n = 0;

    const creerDuel = (aId, bId, revancheDe = null) => {
        const id = `demo-duel-${++n}`;
        const graine = `demo${n}`;
        duels.set(id, {
            id, a: aId, b: bId, notion: NOTION_DE_DEMO, serie: composerSerie(NOTION_DE_DEMO, graine, []),
            statut: 'ouvert', res: { a: null, b: null }, vainqueur: null, delta: { a: null, b: null },
            revancheDe, prevu: { b: joueurAutomatique(qui(bId).cote, graine, { contreLeProfesseur: true }) }
        });
        return duels.get(id);
    };

    const revancheVue = (r) => ({
        id: r.id, duelId: r.duelId, notion: r.notion, adversaire: { id: r.gagnant, prenom: qui(r.gagnant).prenom },
        serie: r.serie, ouverte: r.ouverte, question: { ex: r.notion, graine: `rv${r.id}`, n: r.question }
    });

    /** Le duel tel que `moiId` le voit — la forme de `ligueDuelVue`. */
    const vue = (d, moiId) => {
        const moi = d.a === moiId ? 'a' : 'b';
        const lui = moi === 'a' ? 'b' : 'a';
        const sien = d.res[lui] ? { ...d.res[lui], reponses: d.res[lui].reponses.map(r => ({ juste: !!r.juste })) } : null;
        const rev = [...revanches.values()].find(r => r.duelId === d.id && r.perdant === moiId && !r.utilisee);
        const adv = qui(d[lui]);
        return {
            id: d.id, notion: d.notion, statut: d.statut, serie: d.serie,
            adversaire: { id: adv.id, prenom: adv.prenom, cote: adv.cote },
            moi: d.res[moi], lui: sien,
            gagne: d.statut !== 'fini' ? null : (d.vainqueur === null ? 'nul' : (d.vainqueur === moiId ? 'moi' : 'lui')),
            delta: d.statut === 'fini' ? d.delta[moi] : null, expire: 0, revancheDe: d.revancheDe,
            revanche: rev ? revancheVue(rev) : null, mancheId: null, fantome: false
        };
    };

    const finir = (d) => {
        const q = vainqueur(d.res.a, d.res.b);
        const a = qui(d.a), b = qui(d.b);
        const delta = deltaElo(a.cote, b.cote, q === 'a' ? 1 : q === 'b' ? 0 : 0.5);
        d.statut = 'fini';
        d.vainqueur = q === 'a' ? d.a : q === 'b' ? d.b : null;
        d.delta = { a: delta, b: -delta };
        a.cote += delta; b.cote -= delta; a.duels++; b.duels++;
        if (d.vainqueur === null) return;
        const perdant = d.vainqueur === d.a ? 'b' : 'a';
        const reps = d.res[perdant].reponses;
        const k = d.serie.findIndex((s, i) => !(reps[i] && reps[i].juste));
        const id = `demo-rev-${d.id}`;
        revanches.set(id, { id, duelId: d.id, perdant: d[perdant], gagnant: d.vainqueur,
            notion: k >= 0 ? d.serie[k].ex : d.notion, serie: 0, question: 0, ouverte: false, utilisee: false });
    };

    const appel = async (chemin, corps = {}) => {
        const action = corps.action;
        surQuoi(action, corps);
        if (action === 'resultat' || action === 'duel') {
            const d = duels.get(corps.duelId);
            if (!d) throw new Error('HTTP 404 {"message":"Ce duel n\'existe pas dans la démo."}');
            if (action === 'resultat') {
                const moi = d.a === (o.moiId || MOI_DE_DEMO) ? 'a' : 'b';
                const reponses = (corps.reponses || []).map(r => ({ juste: !!r.juste, donnee: Number(r.donnee) }));
                d.res[moi] = { bonnes: reponses.filter(r => r.juste).length, ms: Math.max(3000, Number(corps.ms) || 0), reponses };
                // L'ADVERSAIRE AUTOMATIQUE REND SON DUEL EN MÊME TEMPS : la démo
                // ne fait pas attendre le professeur.
                const lui = moi === 'a' ? 'b' : 'a';
                if (!d.res[lui]) {
                    const p = d.prevu[lui] || joueurAutomatique(qui(d[lui]).cote, d.id);
                    d.res[lui] = { bonnes: p.bonnes, ms: p.ms, reponses: p.reponses };
                }
                finir(d);
            }
            return { duel: vue(d, corps.vu || (o.moiId || MOI_DE_DEMO)) };
        }
        if (action === 'entrainement') {
            const r = revanches.get(corps.revancheId);
            if (!r) throw new Error('HTTP 404 {"message":"Cette revanche n\'existe plus."}');
            if (!r.ouverte && Number(corps.question) === r.question) {
                const s = serieDeRevanche({ serie: r.serie, ouverte: false }, !!corps.juste);
                r.serie = s.serie;
                r.question++;
                if (s.ouverte) { r.ouverte = true; qui(r.perdant).cote += BONUS_ENTRAINEMENT; }
            }
            return { revanche: revancheVue(r) };
        }
        if (action === 'revanche') {
            const r = revanches.get(corps.revancheId);
            if (!r || !r.ouverte) throw new Error('HTTP 403 {"message":"Réussis d\'abord 3 questions de suite."}');
            r.utilisee = true;
            const d = creerDuel(r.perdant, r.gagnant, r.duelId);
            // CELUI QUI DEMANDE SA REVANCHE JOUE « a » : c'est lui qu'on voit.
            o.moiId = r.perdant;
            return { duel: vue(d, r.perdant) };
        }
        throw new Error('HTTP 400 {"message":"La démo ne connaît pas ce geste."}');
    };

    return {
        appel,
        creerDuel: (aId, bId) => vue(creerDuel(aId, bId), aId),
        /** L'adversaire qui joue en même temps : ce que `jouerLeDuel` anime. */
        direct: (duel) => {
            const d = duels.get(duel && duel.id);
            return d ? d.prevu.b : null;
        },
        vueDe: (duelId, moiId) => vue(duels.get(duelId), moiId),
        get moiId() { return o.moiId || MOI_DE_DEMO; },
        set moiId(v) { o.moiId = v; }
    };
}

/**
 * UNE MANCHE QUI SE JOUE TOUTE SEULE, sur la classe fictive (tout le monde est
 * « en ligne »). Rend la suite des résultats dans l'ordre où ils tombent : les
 * paires par `apparierLaManche`, et le fantôme pour le seul dès le premier
 * résultat — exactement comme `ligueApresUnResultat` au serveur.
 */
export function jouerUneManche(classe, graine = 3, numero = 1, evite = []) {
    const { paires, seul } = apparierLaManche(classe, { jour: `${JOUR}-${numero}`, evite });
    const alea = hasard(graine);
    const essai = (id) => {
        const j = joueurAutomatique(classe.find(x => x.id === id).cote, `${graine}-${numero}-${id}`);
        return { bonnes: j.bonnes, ms: j.ms - Math.round(alea() * 900), reponses: j.reponses };
    };
    // L'ORDRE OÙ LES DUELS SE FINISSENT : mélangé (Fisher-Yates), comme dans
    // une vraie salle où chacun va à son rythme.
    const ordre = paires.map(([a, b]) => ({ a, b, ra: essai(a), rb: essai(b), fantome: false }));
    for (let i = ordre.length - 1; i > 0; i--) {
        const j = Math.floor(alea() * (i + 1));
        [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
    }
    if (seul) {
        const source = ordre[0];
        ordre.splice(2, 0, { a: seul, b: source.a, ra: essai(seul), rb: source.ra, fantome: true });
    }
    return { numero, paires, seul, ordre };
}

/**
 * APPLIQUE UN RÉSULTAT DE MANCHE AUX COTES — contre un fantôme, seul celui qui
 * a joué bouge (la règle de `ligueFinaliser`). Rend le duel tel que
 * `ligueMancheVue` le décrit.
 */
export function appliquer(classe, r) {
    const a = classe.find(x => x.id === r.a), b = classe.find(x => x.id === r.b);
    const q = vainqueur(r.ra, r.rb);
    const delta = deltaElo(a.cote, b.cote, q === 'a' ? 1 : q === 'b' ? 0 : 0.5);
    a.cote += delta; a.duels++;
    if (!r.fantome) { b.cote -= delta; b.duels++; }
    return { a: a.prenom, b: b.prenom, fantome: r.fantome, aJoue: true, bJoue: true, statut: 'fini',
        bonnesA: r.ra.bonnes, bonnesB: r.rb.bonnes, delta,
        gagnant: q === 'a' ? a.prenom : q === 'b' ? b.prenom : null,
        gagnantId: q === 'a' ? a.id : q === 'b' ? b.id : null, perdantId: q === 'a' ? b.id : q === 'b' ? a.id : null };
}

/**
 * CE QUE MONTRENT LE BLOC DU PROFESSEUR ET LE MUR, `joues` résultats après le
 * départ — les formes de `ligueMancheVue` et de `ligueMur`.
 *
 * @param {Array} classe       les cotes d'AVANT la manche (on la rejoue)
 */
export function etatsDeLaManche(classeAvant, manche, joues) {
    const classe = classeAvant.map(x => ({ ...x }));
    const prenom = (id) => classe.find(x => x.id === id).prenom;
    const duels = [];
    const fil = [];
    manche.ordre.slice(0, joues).forEach(r => {
        const d = appliquer(classe, r);
        duels.push(d);
        fil.unshift({ nul: d.gagnant === null, revanche: false,
            fantome: r.fantome ? prenom(r.b) : null, gagneFantome: r.fantome && d.gagnantId === r.b,
            gagnant: prenom(d.gagnantId || r.a), perdant: prenom(d.perdantId || r.b),
            bonnesG: Math.max(d.bonnesA, d.bonnesB), bonnesP: Math.min(d.bonnesA, d.bonnesB),
            notion: NOTION_DE_DEMO });
    });
    // LES DUELS PAS ENCORE RENDUS, dans l'ordre de la manche ; le fantôme
    // n'existe qu'après le premier résultat.
    const fantomeNe = joues >= 1;
    manche.ordre.slice(joues).forEach(r => {
        if (r.fantome && !fantomeNe) return;
        duels.push({ a: prenom(r.a), b: prenom(r.b), fantome: r.fantome, aJoue: false, bJoue: r.fantome,
            statut: 'ouvert', bonnesA: null, bonnesB: null, gagnant: null, delta: null });
    });
    const total = manche.ordre.length;
    const enCours = joues < total;
    const pasFini = manche.ordre.slice(joues).filter(r => !r.fantome || fantomeNe)
        .flatMap(r => (r.fantome ? [prenom(r.a)] : [prenom(r.a), prenom(r.b)]));
    const vueManche = {
        numero: manche.numero, enCours, joues, total,
        attente: manche.seul && !fantomeNe ? prenom(manche.seul) : null, pasFini, duels
    };
    const ecart = new Map(classe.map(x => [x.id, x.cote - classeAvant.find(y => y.id === x.id).cote]));
    const divisions = { or: [], argent: [], bronze: [] };
    for (const j of classe) {
        const e = ecart.get(j.id);
        divisions[divisionDe(j.cote)].push({ prenom: j.prenom, cote: j.cote, ecart: e,
            promu: ['bronze', 'argent', 'or'].indexOf(divisionDe(j.cote - e)) < ['bronze', 'argent', 'or'].indexOf(divisionDe(j.cote)) });
    }
    Object.values(divisions).forEach(l => l.sort((x, y) => y.cote - x.cote));
    return {
        classe,
        manche: vueManche,
        mur: { divisions, pasEncore: 0, fil: fil.slice(0, 12), revues: 0, entrainements: 0, manche: vueManche },
        enLigne: classe.length
    };
}

