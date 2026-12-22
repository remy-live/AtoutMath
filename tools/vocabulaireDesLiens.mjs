// LE VOCABULAIRE DES LIENS CONDENSÉS — fabriqué UNE FOIS, puis gelé.
//
//   node tools/vocabulaireDesLiens.mjs        écrit js/data/vocabulaireDesLiens.js
//
// Voir js/core/codeDense.js. Le lien ne porte que ce que ce texte ne prédit
// pas : les deux appareils doivent donc avoir LE MÊME, à la lettre près. Le
// refaire rendrait illisibles toutes les affiches déjà imprimées ; l'outil
// refuse donc de récrire un fichier existant, et `tests/codeDense.test.mjs`
// garde son empreinte.
//
// UN EXERCICE AJOUTÉ DEMAIN n'est pas dans ce texte, et son lien marche quand
// même : il pèse une dizaine de signes de plus. Le jour où il en manquera trop,
// on fera un vocabulaire 2, à côté, sous un autre préfixe (« M4- »).

import { existsSync, writeFileSync } from 'node:fs';
import '../tests/helpers.mjs';
import '../js/core/activities/index.js';
import { exercices, paramSchemaOf } from '../js/data/catalog.js';
import { Shortcodes } from '../js/core/shortcodes.js';
import { makePath, makeStep, makeMessage } from '../js/core/path.js';
import { faireUneBoite } from '../js/core/boite.js';
import { defaultPolicy, evaluationPolicy, apprentissagePolicy } from '../js/core/policy.js';

const SORTIE = new URL('../js/data/vocabulaireDesLiens.js', import.meta.url);
if (existsSync(SORTIE)) {
    console.error('js/data/vocabulaireDesLiens.js existe : il est GELÉ (voir l\'en-tête de cet outil).');
    process.exit(1);
}

const NOMBRES = [12, 15, 8, 20, 5, 6, 10, 4, 18, 25, 3, 7, 9, 2, 16, 30, 14, 11, 13, 1];
const SEUILS = [8, 11, 6, 14, 4, 4, 7, 3, 13, 18, 2, 5, 6, 1, 11, 21, 10, 8, 9, 1];
const j = JSON.stringify;

const lignes = exercices.map((e, i) => {
    const o = [];
    for (const p of paramSchemaOf(e) || []) {
        const vals = (p.options || []).map(x => (x && typeof x === 'object' ? x.value : x));
        if (p.type === 'text') continue;
        if (p.type === 'select') o.push(`${j(p.id)}:${vals.slice(0, 8).map(j).join(',')}`);
        else if (p.type === 'multiselect') o.push(`${j(p.id)}:${j(vals)}`);
        else if (p.type === 'marches') o.push(`${j(p.id)}:${j((p.marches || []).map(m => m.id))}`);
        else if (/bool|checkbox/.test(p.type)) o.push(`${j(p.id)}:${!p.default}`);
        else o.push(`${j(p.id)}:${j(p.default)}`);
    }
    return `{"e":${j(e.id)},"q":${NOMBRES[i % 20]},"t":${SEUILS[i % 20]}${o.length ? `,"o":{${o.join(',')}}` : ''}},`;
});

// DES SÉANCES ENTIÈRES À LA FIN, telles que `compact` les écrit : le début
// d'un lien ressemble au début d'une séance, et ce qui vient d'être lu compte
// plus que ce qui l'a été il y a cinquante mille signes.
const enClair = (p) => Buffer.from(Shortcodes.codeComplet(p).slice(3), 'base64url').toString();
const pas = (id, o = {}, x = {}) => makeStep(id, o, x);
const modeles = [
    faireUneBoite({ nom: 'Mes jeux', exercices: [{ id: 'calc-sudoku', nbItems: 2 }, { id: 'calc-add', nbItems: 12 }] }),
    makePath('Contrôle : fractions', [pas('calc-add', {}, { nbItems: 10, threshold: null, timeLimit: 300, weight: 2 })], evaluationPolicy()),
    makePath('Révisions', [makeMessage({ titre: 'Bonjour', texte: 'Lis bien la question.' }), pas('calc-mul', {}, { nbItems: 15 }),
        pas('calc-sudoku', {}, { nbItems: 2, bonus: true })], apprentissagePolicy()),
    faireUneBoite({ nom: 'Les jeux de la 6e', exercices: [{ id: 'calc-mathodu', nbItems: 3 }] }),
    makePath('Le Théorème de Pythagore', [pas('geo-pythagore', { marches: ['1', '2'], frise: 'marche',
        repartition: '1:2,2:4,1:k', frisesMarches: '3=4:k;4=4:4' }, { nbItems: 12 })], { ...defaultPolicy(), ordreLibre: true }),
    makePath('Nombres et calculs — 5 exercices', [pas('calc-add', {}, { nbItems: 12 }), pas('calc-sub', {}, { nbItems: 15 })], defaultPolicy())
];

const texte = lignes.join('') + '\n' + modeles.map(enClair).join('\n') + '\n';
writeFileSync(SORTIE, `// LE VOCABULAIRE DES LIENS CONDENSÉS — GELÉ LE 22 DÉCEMBRE 2026, NE PAS RETOUCHER.
//
// Les deux appareils doivent avoir ce texte à la lettre près, sinon le lien ne
// se relit pas : une correction ici rendrait illisibles les affiches déjà
// imprimées. Ce n'est PAS le catalogue, seulement une photo de lui. Voir
// js/core/codeDense.js et tools/vocabulaireDesLiens.mjs, qui l'a fabriqué.

export const VOCABULAIRE = ${j(texte)};
`);
console.log(`${texte.length} signes écrits.`);
