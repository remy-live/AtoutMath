// LE RÉSULTAT D'UN ÉLÈVE SANS COMPTE, DANS UN QR CODE — remarque 254.
//
// RÉMY, 23 décembre : « Oui 1 et 2 ». La première idée disait : « Un QR code de
// résultat, pour que tu voies quelque chose. À la fin, l'élève tape son prénom
// et un QR code s'affiche. Tu le scannes avec ta tablette et tu vois son score,
// ses points forts et ce qui reste à travailler. De chez lui, il peut t'envoyer
// un lien à la place. »
//
// ── RIEN NE PASSE PAR LE SERVEUR, ET C'EST TOUT LE SUJET ───────────────────
//
// Le résultat est ENTIER dans le code. Et l'adresse le porte après un « # » :
// ce morceau-là n'est jamais envoyé au site, le navigateur le garde pour lui.
// Le prénom ne s'écrit donc ni dans la base, ni dans les journaux du serveur —
// même quand le lien est ouvert (la règle du billet, `ui/posteEleve.js`).
//
// ── CE N'EST PAS UNE PREUVE, ET ON NE LE PRÉTEND PAS ───────────────────────
//
// Sans serveur, rien n'empêche un élève bricoleur de fabriquer un beau
// résultat. On repère seulement le cas simple : le MÊME travail montré sous deux
// prénoms (`id`, l'empreinte de la partie). Rémy l'a lu avant de dire oui :
// « c'est bien pour suivre un devoir, pas pour mettre une note ».

import { serrer, desserrer } from './codeDense.js';
import { empreinte32 } from './shortcodes.js';
import { skillLabel } from '../data/skills.js';
import { competencesATravailler, competencesSues } from './amelioration.js';

export const PREFIXE_RESULTAT = 'R1-';

/** Au-delà, le QR code devient trop fin pour une tablette. Les fragiles d'abord. */
const NOTIONS_MAX = 14;
const PRENOM_MAX = 24;
const NOM_MAX = 48;

/** Le séparateur ne doit pas se trouver dans un prénom, ni un retour à la ligne. */
export const propre = (t, max) => String(t ?? '').replace(/[|,*\u0000-\u001f]+/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, max).trim();

const entier = (v, max = 99999) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
};

/**
 * CE QUE LE PROFESSEUR VERRA, tiré du bilan que l'élève a sous les yeux.
 *
 * @param {object} bilan   tel que `gradeRun` le rend
 * @param {object} o       `{ prenom, quand, avancement: {faites, total} }`
 */
export function resultatDuBilan(bilan, { prenom = '', quand = Date.now(), avancement = null } = {}) {
    const b = bilan || {};
    return {
        prenom: propre(prenom, PRENOM_MAX),
        parcours: propre(b.pathName, NOM_MAX),
        id: (empreinte32(String(b.runId || '')) >>> 0).toString(36),
        quand: Math.floor(quand / 60000) * 60000,
        secondes: entier(b.tempsTotal, 359999),
        questions: entier(b.totalQuestions), premier: entier(b.premierEssai), reussies: entier(b.totalReussies),
        // UNE NOTE CACHÉE LE RESTE : l'élève lirait dans son propre lien ce que
        // le professeur a choisi de ne pas lui montrer.
        note: b.note !== null && b.note !== undefined && !b.noteCachee ? Number(b.note) : null,
        sur: b.note !== null && b.note !== undefined && !b.noteCachee ? Number(b.sur) || 20 : null,
        faites: avancement ? entier(avancement.faites, 99) : 0,
        total: avancement ? entier(avancement.total, 99) : 0,
        notions: [...competencesATravailler(b), ...competencesSues(b)].slice(0, NOTIONS_MAX).map(c => ({
            skillId: String(c.skillId || ''), questions: entier(c.questions, 999),
            premier: entier(c.premierEssai, 999), reussies: entier(c.reussies, 999)
        }))
    };
}

/** « R1-… », à mettre au bout de l'adresse. */
export async function coderLeResultat(r) {
    const t36 = (n) => Math.round(n).toString(36);
    return PREFIXE_RESULTAT + await serrer([
        r.prenom, r.parcours, r.id, t36(r.quand / 60000), t36(r.secondes),
        r.questions, r.premier, r.reussies,
        r.note === null ? '' : `${r.note}/${r.sur}`,
        r.total ? `${r.faites}/${r.total}` : '',
        r.notions.map(n => [n.skillId, n.questions, n.premier, n.reussies].join('*')).join(',')
    ].join('|'));
}

/** Le code porté par ce qu'on vient de lire — une adresse, un message, le code nu. */
export function resultatDansLeTexte(texte) {
    const m = /(?:^|[#\s=/])(R1-[A-Za-z0-9_-]{8,})/.exec(String(texte || ''));
    return m ? m[1] : '';
}

export const adresseDuResultat = (code) => window.location.origin
    + window.location.pathname.replace(/[^/]*$/, '') + '#' + code;

/**
 * LIRE UN RÉSULTAT, ou rien. Ce qu'on lit vient d'un inconnu : tout est borné,
 * et une notion que ce logiciel ne connaît pas garde un nom lisible.
 */
export async function lireLeResultat(texte) {
    const code = resultatDansLeTexte(texte);
    if (!code) return null;
    const brut = await desserrer(code.slice(PREFIXE_RESULTAT.length));
    if (!brut) return null;
    const c = brut.split('|');
    if (c.length < 11) return null;
    const de36 = (s) => { const n = parseInt(s, 36); return Number.isFinite(n) ? n : 0; };
    const couple = (s) => { const m = /^([\d.]+)\/([\d.]+)$/.exec(s); return m ? [Number(m[1]), Number(m[2])] : null; };
    const note = couple(c[8]), av = couple(c[9]);
    const questions = entier(c[5]);
    const auPlus = (v, max) => Math.min(entier(v), max);
    return {
        prenom: propre(c[0], PRENOM_MAX) || 'Sans prénom', parcours: propre(c[1], NOM_MAX) || 'Un parcours',
        id: propre(c[2], 12), quand: de36(c[3]) * 60000, secondes: Math.min(de36(c[4]), 359999),
        questions, premier: auPlus(c[6], questions), reussies: auPlus(c[7], questions),
        note: note ? note[0] : null, sur: note ? note[1] : null,
        faites: av ? av[0] : 0, total: av ? av[1] : 0,
        notions: c[10].split(',').filter(Boolean).slice(0, NOTIONS_MAX).map((n) => {
            const [skillId, q, p, r] = n.split('*');
            const nb = Math.min(entier(q), 999);
            return { skillId: String(skillId || '').slice(0, 60), nom: skillLabel(skillId),
                questions: nb, premier: auPlus(p, nb), reussies: auPlus(r, nb) };
        })
    };
}

/** Le même seuil que le bilan de l'élève : ce qu'il lit, le professeur le lit. */
export const tauxDe = (n) => (n.questions ? n.premier / n.questions : 0);
export const aTravailler = (r) => r.notions.filter(n => tauxDe(n) < 0.8);
export const pointsForts = (r) => r.notions.filter(n => tauxDe(n) >= 0.8);
