// UN QCM SUR LE PAPIER : LES RÉPONSES TIENNENT DANS LEUR CASE, ET L'ON RÉPOND
// EN COCHANT — PAS SUR UN POINTILLÉ.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 1er décembre : « quand tu mets proposer les réponses (donc un qcm),
// parfois, les réponses se chevauchent (du coup mettre sur deux ligne) et aussi
// tu laisses les pointillés qui servaient auparavant à écrire la réponse mais
// du coup, là ce n'est plus utile ».
//
// MESURÉ AVANT, dans le moteur (huit questions, quatre réponses dont « un
// parallélogramme ») : sur deux colonnes, la ligne de réponses dépassait la
// case de 34 mm ; sur trois, de 66 mm ; et huit pointillés sur huit. Dans la
// vraie fenêtre (tools/sondeRoueEtQcm.mjs, « La Chasse aux Zéros » sur trois
// colonnes) : deux lignes de réponses sorties de leur case, de 71 px au pire,
// écrites par-dessus l'énoncé de la question voisine.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    composerBlocs, rangerLesChoix, CASE_DES_CHOIX, CORPS_DES_CHOIX
} from '../js/core/fiche.js';
import { sansCommentaires } from './helpers.mjs';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const mesurer = (t, taille) => String(t).length * taille * 0.5;
const CHOIX = ['un losange', 'un rectangle', 'un carré', 'un parallélogramme'];

function feuille(colonnes, opts = {}, question = {}) {
    const questions = Array.from({ length: 6 }, (_, i) => ({
        texte: `Quelle est la nature du quadrilatère n° ${i + 1} ?`, choix: CHOIX, reponse: 'un carré', ...question
    }));
    const mise = composerBlocs([{ titre: 'QCM', id: 'q', consigne: 'Coche.', questions, colonnes, numeroter: true }],
        { orientation: 'portrait', avecChoix: true, ...opts }, mesurer);
    return { mise, q: mise.pages.flatMap(p => p.items.filter(i => i.type === 'q')) };
}
/** Jusqu'où va la réponse la plus à droite d'une ligne, depuis le début de l'énoncé. */
const finDe = (ligne, o) => {
    const d = ligne[ligne.length - 1];
    return d.x + CASE_DES_CHOIX.cote * o.taille + CASE_DES_CHOIX.blanc + mesurer(d.texte, o.taille * CORPS_DES_CHOIX);
};

test('« LES RÉPONSES SE CHEVAUCHENT » — elles passent à la ligne dans la case', () => {
    for (const colonnes of [1, 2, 3]) {
        const { mise, q } = feuille(colonnes);
        assert.equal(q.length, 6);
        for (const it of q) {
            assert.ok(Array.isArray(it.choixLignes), 'la mise en page ne dit pas où poser les réponses');
            // Rien de perdu, rien de doublé, et dans l'ordre.
            assert.deepEqual(it.choixLignes.flat().map(c => c.texte), CHOIX);
            for (const ligne of it.choixLignes) {
                assert.ok(finDe(ligne, mise.opts) <= it.texteW + 0.01,
                    `${colonnes} colonne(s) : une ligne de réponses fait ${finDe(ligne, mise.opts).toFixed(1)} mm dans une case de ${it.texteW.toFixed(1)}`);
            }
        }
    }
    // Sur trois colonnes, il FAUT plusieurs lignes : l'épreuve ne garderait
    // rien si tout tenait déjà sur une.
    assert.ok(feuille(3).q[0].choixLignes.length > 1);
    assert.equal(feuille(1).q[0].choixLignes.length, 1);
});

test('LA HAUTEUR DE LA CASE COMPTE CHAQUE LIGNE DE RÉPONSES', () => {
    // Sans cela la seconde ligne s'écrirait sur la question du dessous.
    const une = feuille(1), trois = feuille(3);
    const o = trois.mise.opts;
    const lignes = trois.q[0].choixLignes.length;
    const yDesQ = [...new Set(trois.q.map(it => it.y))].sort((a, b) => a - b);
    assert.ok(yDesQ.length >= 2);
    const pas = yDesQ[1] - yDesQ[0];
    assert.ok(pas >= (trois.q[0].lignes.length + lignes) * o.interligne - 0.01,
        `les rangées sont à ${pas.toFixed(1)} mm l'une de l'autre pour ${trois.q[0].lignes.length} + ${lignes} lignes`);
    assert.equal(une.q[0].choixLignes.length, 1);
});

test('UNE RÉPONSE PLUS LARGE QUE LA CASE RESTE ENTIÈRE, SEULE SUR SA LIGNE', () => {
    const rangees = rangerLesChoix(['oui', 'une réponse vraiment très longue', 'non'], 20, (t) => t.length * 2, 4);
    assert.deepEqual(rangees.map(l => l.map(c => c.texte)),
        [['oui'], ['une réponse vraiment très longue'], ['non']]);
    assert.ok(rangees.every(l => l[0].x === 0));
});

test('« LES POINTILLÉS […] CE N\'EST PLUS UTILE » — sur un QCM, on coche', () => {
    for (const colonnes of [1, 2, 3]) {
        const { q } = feuille(colonnes);
        assert.ok(q.every(it => it.rep === null), `${colonnes} colonne(s) : un pointillé de réponse reste sous un QCM`);
    }
    // SANS « Proposer les réponses », rien ne change : les mêmes questions
    // gardent leur ligne pour écrire.
    const sans = feuille(2, { avecChoix: false });
    assert.ok(sans.q.every(it => it.rep && it.choix === null));
});

test('LES LIGNES QUE L\'EXERCICE DÉCLARE CÈDENT ; CELLES QUE LA FEUILLE DEMANDE RESTENT', () => {
    // « Histoires d'Argent » déclare deux lignes (« écris ton calcul, puis la
    // réponse ») : elles disaient où RÉPONDRE, et l'on répond en cochant.
    assert.ok(feuille(1, {}, { lignes: 2 }).q.every(it => it.rep === null));
    // Mais des lignes demandées sur la FEUILLE sont de la place pour chercher.
    const demandees = feuille(1, { lignesReponse: 2, ligneReponse: 14 });
    assert.ok(demandees.q.every(it => it.rep && it.rep.lignes === 2));
});

test('LES DEUX RENDUS SUIVENT LA MISE EN PAGE, ILS NE DÉCIDENT PLUS OÙ COUPER', () => {
    const FR = sansCommentaires(lire('js/ui/ficheRendu.js'));
    assert.match(FR, /const lignesDeChoix = it\.choixLignes \|\|/);
    assert.match(FR, /left:\$\{\(it\.texteX \+ c\.x\) \* k\}px;/);
    assert.match(FR, /top:\$\{\(it\.choixY \+ iLigne \* o\.interligne\) \* k\}px;/);
    assert.match(FR, /poser\(c\.texte, it\.texteX \+ c\.x, it\.choixY \+ iLigne \* o\.interligne\)/);
    // La même case, le même blanc, le même corps des deux côtés.
    assert.match(FR, /const cote = o\.taille \* CASE_DES_CHOIX\.cote;/);
    assert.match(FR, /font-size:\$\{o\.taille \* k \* CORPS_DES_CHOIX\}px/);
});
