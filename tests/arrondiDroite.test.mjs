// L'ARRONDI SUR LA DROITE — ce que l'élève voit doit être vrai.
//
// Rémy, 29 novembre : « on voit le 2,52 placé entre 2,5 et 2,6 et on clique
// sur 2,5 […] en rappelant que à 2,55 on prend 2,6. Il faut que visuellement
// l'élève comprenne. » Regardé à l'écran (`tools/sondeArrondiDroite.mjs`, en
// 1280 et en 390) ; ce fichier garde les règles qui l'ont été.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import {
    tirerSurLaDroite, jugerCran, droitesArrondiSvg, pourquoiDe, valeurDe, MARCHES_ARRONDI_DROITE
} from '../js/core/arrondiDroite.js';
import { arrondiDroiteGenerator as G } from '../js/core/generators/arrondiDroite.js';

const nb = (t) => Number(t.replace(',', '.'));
const RANGS = ['unite', 'dixieme', 'centieme'];
const MARCHES = MARCHES_ARRONDI_DROITE.map(m => m.id);
const tous = [];
for (const rang of RANGS) for (const marche of MARCHES) for (let i = 0; i < 120; i++) {
    tous.push(tirerSurLaDroite(makeRng(`${rang}-${marche}-${i}`), marche, [rang]));
}

test('le nombre est STRICTEMENT entre ses deux bornes, et les deux sont des petits traits sans nom', () => {
    for (const q of tous) {
        assert.ok(nb(q.basTxt) < nb(q.x) && nb(q.x) < nb(q.hautTxt), `${q.basTxt} < ${q.x} < ${q.hautTxt}`);
        // Les deux bornes sont à trouver : aucune n'est le grand trait nommé du bout.
        assert.ok(q.cranBas >= 1 && q.cranHaut <= 9 && q.cranHaut === q.cranBas + 1, `${q.x} : crans ${q.cranBas}, ${q.cranHaut}`);
    }
});

test('la réponse est la borne la plus PROCHE — et, pile au milieu, celle du DESSUS', () => {
    let milieux = 0;
    for (const q of tous) {
        const dBas = q.N - q.bas, dHaut = q.haut - q.N;
        const attendu = dBas < dHaut ? 'bas' : 'haut';
        assert.equal(q.reponse, attendu, `${q.x} ${q.nomRang}`);
        if (q.N === q.milieu) {
            milieux++;
            assert.equal(q.reponse, 'haut');
            assert.match(pourquoiDe(q), /DESSUS/);
        }
    }
    // La marche du milieu en pose vraiment : c'est la règle qu'on y apprend.
    assert.ok(milieux > 50, `${milieux} nombres pile au milieu`);
});

test('le générateur attend la valeur arrondie, et nomme l\'autre borne avec les deux distances', () => {
    for (let i = 0; i < 300; i++) {
        const it = G.generate({ rangs: RANGS }, { rng: makeRng(`g${i}`), index: i % 12, total: 12 });
        const q = it.meta.arrondiDroite;
        assert.equal(it.answer, valeurDe(q, q.reponse));
        assert.notEqual(it.diagnostics[0].value, it.answer);
        if (q.N !== q.milieu) assert.match(it.diagnostics[0].why, / est à .+ de .+ et à .+ de /);
    }
});

test('les étapes viennent dans l\'ordre de Rémy : voir, encadrer, milieu, seul', () => {
    const vues = Array.from({ length: 12 }, (_, i) =>
        G.generate({}, { rng: makeRng(`o${i}`), index: i, total: 12 }).meta.marche);
    assert.deepEqual([...new Set(vues)], MARCHES);
});

test('encadrer : le trait juste avant, puis juste après — un autre trait dit pourquoi', () => {
    for (const q of tous.slice(0, 200)) {
        assert.ok(jugerCran(q, 'bas', q.cranBas).juste);
        assert.ok(jugerCran(q, 'haut', q.cranHaut).juste);
        assert.match(jugerCran(q, 'bas', q.cranHaut).pourquoi, /APRÈS/);
        assert.match(jugerCran(q, 'haut', q.cranBas).pourquoi, /AVANT/);
        if (q.cranBas > 1) assert.match(jugerCran(q, 'bas', q.cranBas - 1).pourquoi, /plus près/);
    }
});

test('le dessin : neuf traits à toucher pour encadrer, deux bornes pour choisir, la flèche courte en couleur', () => {
    const q = tirerSurLaDroite(makeRng('dessin'), 'encadrer', ['dixieme']);
    const enc = droitesArrondiSvg(q, { large: true, toucherLesCrans: true });
    assert.equal((enc.match(/data-cran="/g) || []).length, 9);
    assert.doesNotMatch(enc, /data-borne=/);
    const choix = droitesArrondiSvg(q, { large: true, loupe: true, milieu: true, bornes: true });
    assert.equal((choix.match(/data-borne="/g) || []).length, 2);
    assert.match(choix, new RegExp(`milieu ${q.milieuTxt}`));
    // Après la réponse, les bornes ne se touchent plus, et la flèche courte est celle de la réponse.
    const apres = droitesArrondiSvg(q, { loupe: true, distances: true, choix: q.reponse });
    assert.doesNotMatch(apres, /data-borne=/);
    assert.equal((apres.match(/ad-fleche--proche/g) || []).length, 1);
    const dCourte = (q.reponse === 'bas' ? q.N - q.bas : q.haut - q.N) / 10 ** (q.d + 1);
    const proche = apres.match(/ad-fleche ad-fleche--proche">[\s\S]*?<text[^>]*>([^<]+)</)[1];
    assert.equal(nb(proche), Number(dCourte.toFixed(q.d + 1)));
});

test('rien ne se tape : l\'écran n\'a ni champ ni clavier', () => {
    const src = sansCommentaires(readFileSync('js/core/activities/arrondiDroite.js', 'utf8'));
    assert.doesNotMatch(src, /<input|numpad|contenteditable/);
});
