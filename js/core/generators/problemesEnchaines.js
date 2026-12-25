// LES PROBLÈMES TYPE BREVET, POSÉS UNE QUESTION À LA FOIS.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Les sept histoires et leurs quatre questions vivent dans
// `core/problemesEnchaines.js`. Ici, on en fait des questions ordinaires du
// logiciel : le pavé, les indices, la correction, la note, le direct et « M'améliorer »
// n'ont donc rien eu à apprendre.
//
// ── LES MÊMES NOMBRES PENDANT QUATRE QUESTIONS ─────────────────────────────
//
// La graine d'une question dit tout : « chambre~a8f3kz~2 », c'est la chambre à
// repeindre, avec les nombres de a8f3kz, à sa troisième question. La session
// demande à `graineAuRang` la graine de la suivante ; on y change le dernier
// chiffre. Rejouer cette graine un mois plus tard rend exactement la même
// question, et la graine reste différente d'une question à l'autre — c'est elle
// qui les distingue dans le journal et dans la note.
//
// ── CE QUI RESTE SOUS LES YEUX ─────────────────────────────────────────────
//
// L'énoncé entier, tout le temps : un problème se relit. Et « Ce que tu sais
// déjà » : les résultats d'avant, justes même si l'élève s'était trompé.

import { makeItem } from '../items.js';
import { makeRng } from '../ids.js';
import { paramMarches, marchesCochees, totalDe } from '../progression.js';
import {
    PROBLEMES, PAR_PROBLEME, problemeDe, tirerLesNombres, dejaTrouve, avecUnite, fr
} from '../problemesEnchaines.js';
import { schemaBrevet } from '../schemasBrevet.js';

const SKILL = 'num.probleme.enchaine';
// LE NIVEAU DANS LE NOM : à sept lignes, le panneau n'affiche pas de groupes.
const LISTE = PROBLEMES.map((p, i) => ({ id: p.id, nom: `${i + 1}. ${p.titre} (${p.niveau === '3ème' ? '3ᵉ' : '4ᵉ'}) — ${p.theme}` }));

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
/** Tous les nombres en gras, y compris ceux qui ne servent à rien : le gras ne doit pas trier à la place de l'élève. */
const enGras = (s) => esc(s).replace(/\d(?:[\d\u00a0]*\d)?(?:,\d+)?(?:\s(?:m²|m³|km\/h|km|cm|kg|minutes|min|heures|m|h|L|€|%)(?![\p{L}²³\/]))?/gu, (m) => `<b>${m.trim()}</b>${/\s$/.test(m) ? ' ' : ''}`);

/** « chambre~a8f3kz~2 » → { id, base, k } ; null pour une graine ordinaire. */
export function lireGraine(seed) {
    const m = String(seed || '').split('~');
    return m.length === 3 && problemeDe(m[0]) && /^\d$/.test(m[2]) ? { id: m[0], base: m[1], k: Number(m[2]) % PAR_PROBLEME } : null;
}

/** Les problèmes cochés, dans l'ordre du catalogue. */
const coches = (params) => marchesCochees(params, LISTE).map((m) => m.id);

/**
 * LE PROBLÈME QU'ON OUVRE AU RANG `index`.
 *
 * Quand les questions suffisent à passer tous les problèmes cochés, on les prend
 * DANS L'ORDRE : le professeur a coché une séance, il la retrouve. Quand il y en
 * a trop — sept cochés, huit questions —, on en tire au sort parmi ceux qu'on n'a
 * pas encore vus : sinon toute la classe referait toujours les deux premiers.
 */
function problemeAOuvrir(params, index, total, dejaVus, hasard) {
    const L = coches(params), rang = Math.floor(index / PAR_PROBLEME);
    if (!total || Math.ceil(total / PAR_PROBLEME) >= L.length) return L[rang % L.length];
    const neufs = L.filter((id) => !dejaVus.includes(id));
    const M = neufs.length ? neufs : L;
    return M[Math.floor(makeRng('ouvrir' + hasard).next() * M.length)];
}

/** Tout ce qu'il faut pour écrire la question `k` du problème `id`. */
export function monter(id, base, k) {
    const pb = problemeDe(id), d = tirerLesNombres(pb, makeRng(id + base)), Q = pb.questions(d);
    return { pb, d, Q, q: Q[k], k };
}

/** Les erreurs prévues, sans doublon et sans la bonne réponse. */
function diagnosticsDe(q) {
    const vus = [], out = [];
    for (const p of q.pieges) {
        if (!Number.isFinite(p.v) || Math.abs(p.v - q.v) < 0.0051 || vus.some((v) => Math.abs(v - p.v) < 0.0051)) continue;
        vus.push(p.v);
        out.push({ value: Math.round(p.v * 100) / 100, why: p.m });
    }
    return out;
}

const html = ({ pb, d, Q, q, k }) => {
    const su = dejaTrouve(Q, k);
    // Un programme de calcul est une LISTE : ses lignes ne se suivent pas en paragraphe, même au téléphone.
    const phrases = pb.enonce(d), liste = phrases.some((s) => s.startsWith('•'));
    return `<div class="game-question pbe"><div class="pbe-lire">
        <div class="pbe-tete"><b>${esc(pb.titre)}</b><span>Question ${k + 1} sur ${Q.length}</span></div>
        <div class="pbe-enonce${liste ? ' pbe-enonce--liste' : ''}">${phrases.map((s) => `<p>${enGras(s)}</p>`).join(' ')}</div>
        ${su.length ? `<div class="pbe-su"><span>Ce que tu sais déjà</span>${su.map((s) => `<i>${esc(s.nom)} : <b>${esc(s.vaut)}</b></i>`).join('')}</div>` : ''}
        <div data-schema-ici></div></div><div class="pbe-question">${esc(q.t)}</div></div>`;
};

/** La correction, comme on l'écrit au brevet : le calcul, puis la phrase. */
const corrige = (q) => `${q.calc}${q.choix ? '' : `${/≈/.test(q.calc) ? ', donc' : /π/.test(q.calc) ? ' ≈' : ' ='} ${avecUnite(q.v, q.u)}`}. ${q.phrase}`;

export const problemesEnchainesGenerator = {
    id: 'num.problemes-enchaines',
    label: 'Problèmes à questions enchaînées',
    skills: [SKILL, ...new Set(PROBLEMES.flatMap((p) => p.questions(tirerLesNombres(p, makeRng('skills'))).map((q) => q.skill)).filter((s) => s !== SKILL))],
    answerKinds: ['numeric', 'choice'],
    duree: 'probleme',
    // Deux problèmes : huit questions, le temps d'un vrai exercice de brevet.
    conseil: (p) => PAR_PROBLEME * Math.min(2, coches(p).length),
    params: [{
        ...paramMarches({ marches: LISTE, mot: 'problème', partage: false }),
        prof: true,
        aide: 'Coche les problèmes du jour. Chacun pose quatre questions : compte donc quatre questions par problème. '
            + 'Si tu en coches plus que la séance ne peut en poser, chaque élève en reçoit au hasard.'
    }],

    /** La graine de la question qui vient — voir l'en-tête, et `next()` dans core/itemSession.js. */
    graineAuRang(params, { index, total, precedentes, modele, neuve }) {
        const comme = lireGraine(modele);
        if (comme) return `${comme.id}~${neuve}~${comme.k}`;
        const avant = lireGraine((precedentes || []).at(-1)), k = index % PAR_PROBLEME;
        if (avant && k > 0) return `${avant.id}~${avant.base}~${k}`;
        const vus = (precedentes || []).map((g) => (lireGraine(g) || {}).id).filter(Boolean);
        return `${problemeAOuvrir(params, index, total, vus, neuve)}~${neuve}~${k}`;
    },

    /** La question de ce rang continue-t-elle le problème d'avant ? Le brouillon, alors, reste (core/runner.js). */
    continueLaPrecedente: (rang) => rang % PAR_PROBLEME > 0,

    generate(params, ctx) {
        const rng = ctx.rng, index = ctx.index ?? 0;
        // Une graine ordinaire — une vignette, un aperçu, une épreuve : on la complète par le rang.
        const g = lireGraine(rng.seed) || { id: problemeAOuvrir(params, index, totalDe(ctx, params), [], rng.seed), base: rng.seed, k: index % PAR_PROBLEME };
        const M = monter(g.id, g.base, g.k), { pb, d, Q, q, k } = M;
        const commun = {
            seed: rng.seed, generatorId: 'num.problemes-enchaines', skillId: q.skill,
            prompt: {
                // COURT POUR LE JOURNAL ET LES BILANS, où quatre énoncés entiers
                // noieraient le professeur ; ENTIER partout ailleurs — un duel, un
                // QCM, la voix —, où la question doit se suffire à elle-même.
                court: `${pb.titre} (${k + 1}) : ${q.t}`,
                text: `${pb.titre}. ${pb.enonce(d).join(' ')} ${dejaTrouve(Q, k).map((s) => `On sait déjà — ${s.nom} : ${s.vaut}.`).join(' ')} ${q.t}`.replace(/\s+/g, ' '),
                html: html(M)
            },
            // LE MÊME DESSIN SOUS LES DEUX INDICES : le premier l'ouvre, et il reste
            // dans la carte de l'histoire pendant qu'on calcule.
            hints: q.aides, schemas: q.aides.map(() => schemaBrevet(pb.id, d, k)), explanation: corrige(q), difficulty: pb.niveau === '3ème' ? 4 : 3,
            meta: { probleme: pb.id, question: k, marche: pb.id, unit: q.u, clef: rng.seed }
        };
        if (q.choix) {
            return makeItem({ ...commun, answerKind: 'choice', answer: q.v,
                choices: rng.shuffle(q.choix).map((c) => ({ value: c.v, label: c.label, correct: !!c.juste, ...(c.m ? { why: c.m } : {}) })) });
        }
        return makeItem({ ...commun, answerKind: 'numeric', answer: q.v, diagnostics: diagnosticsDe(q),
            // LA VIRGULE EST TOUJOURS LÀ : ne la montrer que pour les réponses à
            // virgule dirait d'avance que les pots se comptent en entiers.
            meta: { ...commun.meta, decimal: !q.signe, signe: !!q.signe } });
    }
};

/**
 * SUR LE PAPIER, LE PROBLÈME EST ENTIER : l'histoire, puis ses quatre questions,
 * comme sur un sujet. L'élève voit où l'on va, et rédige.
 */
export const problemesEnchainesFicheGenerator = {
    id: 'num.problemes-enchaines-fiche',
    label: 'Problèmes à questions enchaînées, sur feuille',
    skills: [SKILL],
    answerKinds: ['numeric'],
    ecrit: true,
    vautAlEcran: PAR_PROBLEME,
    params: [problemesEnchainesGenerator.params[0]],
    generate(params, ctx) {
        const rng = ctx.rng, L = coches(params), id = L[(ctx.index ?? 0) % L.length];
        const { pb, d, Q } = monter(id, rng.seed, 0);
        const lignes = Q.map((q, i) => `${i + 1}) ${q.t}`);
        // Un programme de calcul garde ses lignes ; une histoire se lit d'un trait.
        const E = pb.enonce(d), phrases = E.join(E.some((s) => s.startsWith('•')) ? '\n' : ' ');
        return makeItem({
            seed: rng.seed, generatorId: 'num.problemes-enchaines-fiche', skillId: SKILL, answerKind: 'numeric',
            prompt: { text: `${pb.titre} : ${pb.enonce(d).join(' ')} ${lignes.join(' ')}`, papier: `${pb.titre}.\n${phrases}\n${lignes.join('\n')}` },
            answer: Q[0].v,
            reponsePapier: Q.map((q, i) => `${i + 1}) ${q.choix ? q.dit : avecUnite(q.v, q.u)}`).join('  ·  '),
            explanation: Q.map((q, i) => `${i + 1}) ${corrige(q)}`).join('\n'),
            difficulty: 4, meta: { marche: id, lignesPapier: 8 }
        });
    }
};
export { fr };
