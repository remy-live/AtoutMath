// LA RELATION DE CHASLES SUR LE PAVAGE — Rémy, 6 décembre : « As tu fais des
// exercices sur la relation de Chasles ? », puis l'exercice 69 de son manuel.
//
// L'ÉPREUVE NE CROIT PAS LE GÉNÉRATEUR SUR PAROLE : elle relit l'égalité dans
// le TEXTE de la question, remplace « … » par la lettre donnée pour juste, et
// refait le calcul sur le pavage. Une question dont la réponse « juste » ne
// vérifie pas sa propre égalité tombe ici.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRng } from '../js/core/ids.js';
import { vecteursPavageGenerator as G, MARCHES, noeudDe, lettreDe, pourLEpreuve }
    from '../js/core/generators/vecteursPavage.js';
import { sansCommentaires } from './helpers.mjs';

const tirer = (marche, graine, index = 0) =>
    G.generate({ marches: [marche] }, { rng: makeRng(`vp:${marche}:${graine}`), index });

/** « −2/3 vecteur IL + vecteur AB » → la somme, en pas du pavage. */
function evaluer(cote) {
    const re = /([+−-])?\s*(\d+(?:\/\d+)?)?\s*vecteur ([A-X])([A-X])/g;
    let m, x = 0, y = 0, n = 0;
    while ((m = re.exec(cote))) {
        n++;
        const signe = m[1] === '−' || m[1] === '-' ? -1 : 1;
        const [h, b] = m[2] ? m[2].split('/').map(Number).concat([1]).slice(0, 2) : [1, 1];
        const p = noeudDe(m[3]), q = noeudDe(m[4]);
        x += signe * h * (q[0] - p[0]) / b;
        y += signe * h * (q[1] - p[1]) / b;
    }
    assert.ok(n > 0, `rien à lire dans « ${cote} »`);
    return [x, y];
}

function verifier(item) {
    const t = item.prompt.text;
    const egalite = t.slice(t.indexOf(':') + 1).trim().replace(/\.$/, '');
    const rempli = egalite.replace('…', item.answer);
    const [g, d] = rempli.split(' = ');
    const vg = evaluer(g), vd = evaluer(d);
    assert.deepEqual(vg.map(v => Math.round(v * 1e9)), vd.map(v => Math.round(v * 1e9)),
        `« ${egalite} » avec ${item.answer} : ${vg} ≠ ${vd}`);
}

test('chaque marche : mille questions, toutes justes, quatre lettres différentes', () => {
    for (const m of MARCHES) {
        for (let k = 0; k < 1000; k++) {
            const item = tirer(m.id, k);
            assert.equal(item.meta.marche, m.id);
            verifier(item);
            const valeurs = item.choices.map(c => c.value);
            assert.equal(valeurs.length, 4, `${m.id} : ${valeurs}`);
            assert.equal(new Set(valeurs).size, 4);
            assert.ok(valeurs.includes(item.answer));
            for (const v of valeurs) assert.ok(noeudDe(v), `${v} n'est pas sur le pavage`);
            assert.equal(item.hints.length, 3);
            assert.equal(item.schemas.length, 3);
        }
    }
});

test('les leurres qui nomment une faute ont VRAIMENT ce défaut', () => {
    // Le leurre « recollé » de la somme est la dernière lettre du second
    // vecteur — la faute XY + ZW = XW.
    let vus = 0;
    for (let k = 0; k < 300; k++) {
        const item = tirer('somme', k);
        const l = item.choices.find(c => !c.correct && /recollé/.test(c.why || ''));
        if (!l) continue;
        vus++;
        const m = /vecteur [A-X]{2} \+ vecteur [A-X]([A-X])/.exec(item.prompt.text);
        assert.equal(l.value, m[1]);
    }
    assert.ok(vus > 200, `seulement ${vus} leurres « recollés »`);
    // Le leurre « ajouté » de la différence est R + FS + NU.
    vus = 0;
    for (let k = 0; k < 300; k++) {
        const item = tirer('difference', k);
        const l = item.choices.find(c => !c.correct && /AJOUTÉ/.test(c.why || ''));
        if (!l) continue;
        vus++;
        const t = item.prompt.text.replace('−', '+');
        const faux = t.replace('…', l.value);
        const egalite = faux.slice(faux.indexOf(':') + 1).trim().replace(/\.$/, '');
        const [g, d] = egalite.split(' = ');
        assert.deepEqual(evaluer(g), evaluer(d));
    }
    assert.ok(vus > 100, `seulement ${vus} leurres « ajoutés »`);
});

test('le pavage est celui du manuel : les quatre égalités de l\'exercice 69 tombent juste', () => {
    // FS − NU = R… → X ; P… = −2/3 IL → N ; A… = 3AE + 2AB → O ;
    // T… = −2AI − 2/3 AD → B. Lues sur la photo de Rémy.
    const { vec, plus, fois } = pourLEpreuve;
    const r1 = plus(noeudDe('R'), [vec('F', 'S')[0] - vec('N', 'U')[0], vec('F', 'S')[1] - vec('N', 'U')[1]]);
    assert.equal(lettreDe(...r1), 'X');
    assert.equal(lettreDe(...plus(noeudDe('P'), fois([-2, 3], vec('I', 'L')))), 'N');
    assert.equal(lettreDe(...plus(plus(noeudDe('A'), fois([3, 1], vec('A', 'E'))), fois([2, 1], vec('A', 'B')))), 'O');
    assert.equal(lettreDe(...plus(plus(noeudDe('T'), fois([-2, 1], vec('A', 'I'))), fois([-2, 3], vec('A', 'D')))), 'B');
});

test('aucune fraction à plat dans ce qui se MONTRE', () => {
    for (let k = 0; k < 200; k++) {
        for (const m of ['multiple', 'combinaison']) {
            const item = tirer(m, k);
            const html = item.prompt.html.replace(/<svg[\s\S]*?<\/svg>/g, '');
            assert.ok(!/\d\s*\/\s*\d/.test(html.replace(/<[^>]+>/g, ' ')),
                `fraction à plat : ${html}`);
        }
    }
});

test('la ligne rouge : on nomme un point, on ne trace rien', () => {
    const src = sansCommentaires(readFileSync(new URL('../js/core/generators/vecteursPavage.js', import.meta.url), 'utf8'));
    assert.match(src, /answerKind: 'choice'/);
    assert.doesNotMatch(src, /pointerdown|mousedown|addEventListener/);
});

test('les deux exercices du catalogue se partagent les six marches', () => {
    const src = readFileSync(new URL('../js/data/geometrie.js', import.meta.url), 'utf8');
    assert.match(src, /marches: \['chasles', 'somme', 'debut', 'difference'\]/);
    assert.match(src, /marches: \['multiple', 'combinaison'\]/);
});
