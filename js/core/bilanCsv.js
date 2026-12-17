// LE BILAN D'UNE CLASSE, EN TABLEUR.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 100 : « 5. Oui » — à la piste « Un bouton « Tableur (CSV) »
// dans Les bilans » du balayage de décembre (docs/audit-2026-12.md, partie G).
// Labomep exporte un CSV « à retravailler » ; le nôtre doit s'ouvrir tout seul.
//
// LE MÊME FICHIER QUE LES BILLETS, PAR CONSTRUCTION : point-virgule, BOM et
// fins de ligne Windows — les trois choix expliqués dans `ui/billets.js`, qui
// décident si Excel en français l'ouvre d'un double-clic ou s'il faut un
// assistant d'importation.
//
// DES NOMBRES, PAS DES PHRASES. Le tableau de l'écran dit « 67 % » et
// « 1 h 05 » parce qu'on le LIT ; un tableur, lui, CALCULE : une moyenne de
// colonne, un tri, une mise en forme conditionnelle. On écrit donc 67 dans une
// colonne « Du 1er coup (%) », 65 dans « Travail (minutes) », la note et son
// barème dans deux colonnes, et la virgule décimale française (« 13,5 »), que
// le tableur reconnaît comme un nombre. Une case vide, et non « — », quand il
// n'y a rien : « — » est du texte, et une colonne qui en contient ne se somme
// plus.

import { skillLabel } from '../data/skills.js';

/** Une cellule : entre guillemets seulement si elle contient ce qui casse. */
function cellule(v) {
    const s = String(v === null || v === undefined ? '' : v);
    return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/** « 13,5 » : la virgule décimale que lit un tableur français. */
const nombre = (x) => (x === null || x === undefined || x === '' || !Number.isFinite(Number(x))
    ? '' : String(Number(x)).replace('.', ','));

/** « 07/12/2026 » depuis des secondes, vide sans date. */
function jour(secondes) {
    if (!secondes) return '';
    const d = new Date(Number(secondes) * 1000);
    if (Number.isNaN(d.getTime())) return '';
    const p = (x) => String(x).padStart(2, '0');
    return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export const COLONNES_DU_BILAN = ['Classe', 'Élève', 'Questions', 'Du 1er coup (%)',
    'Travail (minutes)', 'Erreurs ouvertes', 'Dernière note', 'Sur', 'Dernière venue',
    'Notions fragiles'];

/**
 * @param {Array<object>} lignes  les élèves de `/teacher/report` (`students`)
 * @param {string} [nomDeClasse]
 * @returns {string} le fichier, BOM compris
 */
export function csvDuBilan(lignes, nomDeClasse = '') {
    const sortie = [COLONNES_DU_BILAN.map(cellule).join(';')];
    for (const l of lignes || []) {
        const rien = !(Number(l.totalQuestions) || 0);
        const taux = rien || l.successRate === null || l.successRate === undefined
            ? '' : Math.round(Number(l.successRate) * 100);
        const note = l.lastNote || null;
        sortie.push([
            nomDeClasse,
            l.firstName || '',
            Number(l.totalQuestions) || 0,
            taux,
            Math.round((Number(l.timeSeconds) || 0) / 60),
            Number(l.openErrors) || 0,
            note ? nombre(note.note) : '',
            note ? nombre(note.sur) : '',
            jour(l.lastSeenAt),
            (l.weakSkills || []).map(w => skillLabel(w.skillId)).join(' · ')
        ].map(cellule).join(';'));
    }
    return '﻿' + sortie.join('\r\n') + '\r\n';
}

/** « bilan-5e-b-2026-12-07.csv » : un nom qu'un système accepte partout. */
/**
 * DES TABLEAUX DÉJÀ LUS, EN UN FICHIER (remarque 222) : chaque tableau est une
 * liste de lignes, chaque ligne une liste de cellules ; une ligne vide les
 * sépare. Même format que le bilan : point-virgule, BOM, fins de ligne Windows.
 *
 * @param {string[][][]} tableaux
 * @returns {string}
 */
export function csvDeTableaux(tableaux) {
    const blocs = (tableaux || []).map(t => (t || []).map(l => (l || []).map(cellule).join(';')).join('\r\n'));
    return '﻿' + blocs.join('\r\n\r\n') + '\r\n';
}

export function nomDuFichierDuBilan(nomDeClasse, quand = new Date()) {
    const base = String(nomDeClasse || 'classe')
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^A-Za-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '').toLowerCase() || 'classe';
    const p = (x) => String(x).padStart(2, '0');
    return `bilan-${base}-${quand.getFullYear()}-${p(quand.getMonth() + 1)}-${p(quand.getDate())}.csv`;
}
