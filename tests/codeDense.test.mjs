// LE LIEN CONDENSÉ (remarque 251) — quinze exercices réglés dans un QR code.
//
// Rémy, 22 décembre : « si je mets genre 15 exercices modifiés ça va être
// tellement long voire même trop long pour un QR code ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { condenser, deplier, estDense } from '../js/core/codeDense.js';
import { VOCABULAIRE } from '../js/data/vocabulaireDesLiens.js';
import { Shortcodes, empreinte32 } from '../js/core/shortcodes.js';
import { exercices, paramSchemaOf } from '../js/data/catalog.js';
import { makePath, makeStep, makeMessage } from '../js/core/path.js';
import { faireUneBoite } from '../js/core/boite.js';
import { defaultPolicy, evaluationPolicy } from '../js/core/policy.js';
import { qrcode } from '../js/core/qrcode.js';

const lire = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const enTexte = (m2) => Buffer.from(m2.slice(3), 'base64url').toString();

/** Une valeur qui n'est pas celle d'usine, quand le schéma en donne une. */
function autreValeur(p) {
    const vals = (p.options || []).map(o => (o && typeof o === 'object' ? o.value : o));
    if (p.type === 'select') return vals.find(v => v !== p.default);
    if (p.type === 'multiselect') return vals.slice(0, 2);
    if (p.type === 'marches') return (p.marches || []).slice(-2).map(m => m.id);
    if (/bool|checkbox/.test(p.type)) return !p.default;
    if (p.type === 'number') return Number(p.default || 0) + 1;
    return undefined;
}
const regle = (exo) => {
    const o = {};
    for (const p of (paramSchemaOf(exo) || []).slice(0, 3)) {
        const v = autreValeur(p);
        if (v !== undefined) o[p.id] = v;
    }
    return makeStep(exo.id, o, { nbItems: 7 });
};
const reglables = exercices.filter(e => (paramSchemaOf(e) || []).length);

test('QUINZE EXERCICES RÉGLÉS TIENNENT DANS UN QR CODE LISIBLE, trente aussi', async () => {
    for (const [combien, plafond] of [[15, 69], [30, 97]]) {
        // Pris à intervalles réguliers : pas une famille où tout se ressemble.
        const pas = Math.floor(reglables.length / combien);
        const p = makePath('Révisions du chapitre 3',
            Array.from({ length: combien }, (_, i) => regle(reglables[i * pas])), defaultPolicy());
        const avant = Shortcodes.codeComplet(p);
        const dense = await condenser(avant);
        assert.ok(dense.length * 4 < avant.length, `${combien} : ${avant.length} → ${dense.length}`);
        const qr = qrcode('https://atout-math.fr/?code=' + dense);
        assert.ok(qr && qr.taille <= plafond, `${combien} exercices : ${qr ? qr.taille + ' carreaux' : 'pas de QR'}`);
        assert.equal(await deplier(dense), avant, 'il ne se relit pas à la lettre');
    }
});

test('CHAQUE EXERCICE DU CATALOGUE FAIT L\'ALLER-RETOUR AVEC SES RÉGLAGES', async () => {
    for (let i = 0; i < exercices.length; i += 12) {
        const code = Shortcodes.codeComplet(makePath('Lot ' + i, exercices.slice(i, i + 12).map(regle), defaultPolicy()));
        assert.equal(await deplier(await condenser(code)), code, `exercices ${i} à ${i + 11}`);
    }
});

test('TOUT LE RESTE PASSE AUSSI : message, accents, note, boîte, réglage de demain', async () => {
    const cas = [
        faireUneBoite({ nom: 'Les jeux de Zoé 🎲', exercices: ['calc-add', 'calc-sudoku'] }),
        makePath('Contrôle n°2 — « à rendre »', [
            makeMessage({ titre: 'Bon courage !', texte: 'Écris $\\frac{3}{4}$ en décimal.\nPuis vérifie : 0,75 €.' }),
            makeStep('calc-add', {}, { nbItems: 12, timeLimit: 300, weight: 2 })], evaluationPolicy()),
        makePath('Demain', [makeStep('exercice-qui-nexiste-pas-encore', { reglageInvente: { a: [1, null, 'œ'] } }, { nbItems: 4 })], defaultPolicy()),
        makePath('', [makeStep('calc-add', {}, {})], defaultPolicy())
    ];
    for (const p of cas) {
        const code = Shortcodes.codeComplet(p);
        assert.equal(await deplier(await condenser(code)), code, enTexte(code));
    }
});

test('UN LIEN ABÎMÉ EST REFUSÉ, jamais lu de travers', async () => {
    const dense = await condenser(Shortcodes.codeComplet(makePath('X', [regle(reglables[3]), regle(reglables[40])], defaultPolicy())));
    assert.ok(estDense(dense));
    for (let i = 3; i < dense.length; i++) {
        const faux = dense.slice(0, i) + (dense[i] === 'A' ? 'B' : 'A') + dense.slice(i + 1);
        const lu = await deplier(faux);
        // Le dernier signe de base64 a des bits qui ne portent rien : le même
        // contenu peut s'écrire de deux façons. Un AUTRE contenu, jamais.
        assert.ok(lu === '' || lu === await deplier(dense), `signe ${i} : ${lu && enTexte(lu)}`);
    }
    for (const n of [4, 5, 10, Math.floor(dense.length / 2)]) assert.equal(await deplier(dense.slice(0, n)), '');
    assert.equal(await deplier('M3-'), '');
    assert.equal(await deplier('M3-!!!'), '');
    assert.equal(await deplier('LCR-12'), 'LCR-12', 'ce qui n\'est pas condensé passe sans y toucher');
});

test('UNE AFFICHE IMPRIMÉE LE 22 DÉCEMBRE 2026 S\'OUVRE POUR TOUJOURS', async () => {
    // SI CETTE ÉPREUVE TOMBE, NE PAS LA RÉCRIRE. On a touché au vocabulaire ou
    // au calcul, et tous les QR codes déjà punaisés sont devenus illisibles.
    // Pour faire mieux : un nouveau préfixe, « M4- », à côté de celui-ci.
    assert.equal(empreinte32(VOCABULAIRE), 4240257476, 'data/vocabulaireDesLiens.js est GELÉ');
    const affiche = 'M3-ef96ZUpVFvySPSSNZqJ_bG782plALadJR8qmMB-WUUIYjg';
    assert.equal(enTexte(await deplier(affiche)), '{"n":"Mon exemple","s":[{"e":"geo-pythagore","q":15,"t":11,"o":{"marches":["1","3"]}},{"e":"calc-micro-math","q":8,"t":6,"o":{"circuit":"stade","vitesse":"lente"}},{"e":"calc-sudoku","q":2,"t":2,"o":{"taille":4}}]}');
});

test('AUCUN CALCUL QUI CHANGE D\'UN APPAREIL À L\'AUTRE', () => {
    // `Math.exp`, `Math.log`, `Math.pow` n'ont pas le même dernier chiffre
    // partout : un seul pari différent, et la suite du lien est perdue.
    const src = sansCommentaires(lire('js/core/codeDense.js'));
    assert.doesNotMatch(src, /Math\.(exp|log|pow|sqrt|sin|cos|tanh|random)|\*\*|Float32Array/);
});

test('LE SCANNER, L\'ADRESSE ET LA RÉSERVE HORS LIGNE CONNAISSENT LE CONDENSÉ', () => {
    const src = sansCommentaires(lire('js/ui/studentCodeUI.js'));
    assert.match(src, /estDense\(lu\) \? lu/, 'le scanner continue de viser devant un code condensé');
    assert.match(src, /if \(estDense\(code\)\) code = await deplier\(code\);/);
    // Une tablette ne demande le vocabulaire que le jour où elle n'a plus de réseau.
    assert.match(src, /setTimeout\(mettreEnReserve/);
    assert.match(sansCommentaires(lire('js/ui/partagerParcours.js')), /condenser\(Shortcodes\.codeComplet\(aPartager\)\)/);
});
