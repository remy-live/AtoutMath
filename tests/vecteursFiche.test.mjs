// LES VECTEURS SUR LE PAPIER — Rémy, 6 décembre : « Oui fais le ».
//
// Ce que la feuille ne doit jamais faire : poser une fraction à plat, oublier
// la flèche d'un vecteur, laisser un pointillé dans le corrigé, ou donner pour
// juste une lettre qui ne vérifie pas son égalité.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRng } from '../js/core/ids.js';
import { vecteursPavageGenerator as GP, noeudDe, EGALITES_PAR_BLOC } from '../js/core/generators/vecteursPavage.js';
import { vecteursCalculGenerator as GC, MARCHES as MARCHES_CALCUL } from '../js/core/generators/vecteursCalcul.js';
import { poserJetons, blocPavage, blocCalcul, RENDUS_VECTEURS } from '../js/ui/fiches/vecteurs.js';

const mesure = (s, corps) => String(s).length * corps * 0.62;
const SLOT = { boite: { x: 10, y: 20, w: 90, h: 60 } };
const ETROIT = { boite: { x: 10, y: 20, w: 34, h: 30 } };

/** La valeur d'une suite de jetons sur le pavage, « … » remplacé par la lettre. */
function valeur(jetons, lettre) {
    let x = 0, y = 0, signe = 1, coef = 1;
    for (const j of jetons) {
        if (j.t === 'op') { signe = j.s === '−' ? -1 : 1; coef = 1; }
        else if (j.t === 'coef') coef = Number(j.h) / Number(j.b || 1);
        else {
            const nom = j.nom.replace('…', lettre);
            const p = noeudDe(nom[0]), q = noeudDe(nom[1]);
            x += signe * coef * (q[0] - p[0]); y += signe * coef * (q[1] - p[1]);
            signe = 1; coef = 1;
        }
    }
    return [Math.round(x * 1e6), Math.round(y * 1e6)];
}

test('un bloc de pavage : quatre égalités, chacune vérifiée par sa lettre', () => {
    for (let k = 0; k < 300; k++) {
        const item = GP.generate({}, { rng: makeRng(`f${k}`), index: k % 6, total: 6, papier: true });
        const { egalites } = item.meta;
        assert.equal(egalites.length, EGALITES_PAR_BLOC);
        for (const e of egalites) {
            const coupe = e.jetons.findIndex(j => j.t === 'op' && j.s === '=');
            assert.ok(coupe > 0);
            assert.deepEqual(valeur(e.jetons.slice(0, coupe), e.reponse),
                valeur(e.jetons.slice(coupe + 1), e.reponse), JSON.stringify(e));
            assert.equal(e.jetons.filter(j => j.t === 'vec' && j.nom.includes('…')).length, 1);
        }
    }
});

test('la feuille partage les six marches sur ses blocs', () => {
    const vues = new Set();
    for (let i = 0; i < 6; i++) {
        const item = GP.generate({}, { rng: makeRng(`m${i}`), index: i, total: 6, papier: true });
        item.meta.egalites.forEach(e => vues.add(e.marche));
    }
    assert.equal(vues.size, 6, [...vues].join(' '));
});

test('la pose : une flèche par vecteur, la fraction empilée, jamais de barre oblique', () => {
    const jetons = [{ t: 'vec', nom: 'P…' }, { t: 'op', s: '=' }, { t: 'op', s: '−', colle: true },
        { t: 'coef', h: '2', b: '3' }, { t: 'vec', nom: 'IL' }];
    const { traces, largeur } = poserJetons(jetons, 4, mesure);
    assert.equal(traces.filter(t => t.k === 'pointe').length, 2);
    assert.equal(traces.filter(t => t.k === 'pointille').length, 1);
    assert.ok(!traces.some(t => t.k === 'texte' && t.s.includes('/')));
    const deux = traces.find(t => t.k === 'texte' && t.s === '2');
    const trois = traces.find(t => t.k === 'texte' && t.s === '3');
    assert.ok(deux.y < 0 && trois.y > 0, 'le 2 au-dessus, le 3 au-dessous');
    assert.ok(largeur > 0);
    // LE CORRIGÉ : la lettre en vert, plus de pointillé.
    const sol = poserJetons(jetons, 4, mesure, { lettre: 'N' });
    assert.equal(sol.traces.filter(t => t.k === 'pointille').length, 0);
    assert.ok(sol.traces.some(t => t.k === 'texte' && t.s === 'N' && t.vert));
});

test('les exercices classiques : des places à remplir, et un corrigé sans pointillé', () => {
    for (const m of MARCHES_CALCUL) {
        for (let k = 0; k < 60; k++) {
            const item = GC.generate({ marches: [m.id] }, { rng: makeRng(`c${m.id}${k}`), index: 0, papier: true });
            const p = item.meta.papier;
            const places = p.jetons.filter(j => j.nom === '…').length;
            assert.equal(places, m.id === 'decomposer' ? 2 : 1, `${m.id} : ${JSON.stringify(p.jetons)}`);
            const sujet = blocCalcul(item, SLOT, false, mesure);
            const corrige = blocCalcul(item, SLOT, true, mesure);
            assert.equal(sujet.filter(t => t.k === 'pointille').length, places);
            assert.equal(corrige.filter(t => t.k === 'pointille').length, 0);
            assert.ok(corrige.some(t => t.k === 'texte' && t.vert));
            // RIEN NE SORT DU BLOC, à droite — même dans un bloc ÉTROIT, où
            // l'égalité doit rétrécir pour tenir (trois colonnes couchées).
            for (const t of blocCalcul(item, ETROIT, false, mesure)) {
                if (t.maigre || t.centre) continue;      // la consigne et la figure ont leur place
                const x = t.k === 'texte' ? t.x + mesure(t.s, t.corps) : (t.x2 ?? t.x ?? 0);
                assert.ok(x <= ETROIT.boite.x + ETROIT.boite.w + 0.5, `${m.id} déborde : ${JSON.stringify(t)}`);
            }
        }
    }
});

test('une feuille de douze calculs n\'en pose pas deux fois le même', () => {
    for (let k = 0; k < 40; k++) {
        const items = [];
        for (let i = 0; i < 12; i++) {
            items.push(GC.generate({}, { rng: makeRng(`d${k}:${i}`), index: i, total: 12, papier: true,
                themesExclus: items.map(it => it.meta.theme) }));
        }
        const themes = items.map(it => it.meta.theme);
        assert.equal(new Set(themes).size, themes.length, themes.join('\n'));
    }
});

test('le pavage imprimé porte ses vingt-quatre lettres, et le corrigé ses quatre réponses', () => {
    const item = GP.generate({}, { rng: makeRng('p'), index: 0, total: 3, papier: true });
    const large = { boite: { x: 10, y: 20, w: 190, h: 76 } };
    for (const slot of [large, SLOT]) {
        const t = blocPavage(item, slot, false, mesure);
        assert.equal(t.filter(x => x.k === 'rond').length, 24);
        assert.equal(t.filter(x => x.k === 'pointille').length, 4);
        const c = blocPavage(item, slot, true, mesure);
        assert.equal(c.filter(x => x.k === 'texte' && x.vert).length, 4);
        assert.equal(c.filter(x => x.k === 'pointille').length, 0);
    }
});

test('les trois exercices sont branchés à leur fiche', () => {
    const src = readFileSync(new URL('../js/data/geometrie.js', import.meta.url), 'utf8');
    assert.equal((src.match(/printable: 'vecteursPavage'/g) || []).length, 2);
    assert.equal((src.match(/printable: 'vecteursCalcul'/g) || []).length, 1);
    for (const r of Object.values(RENDUS_VECTEURS)) {
        assert.equal(typeof r.pdfGrille, 'function');
        assert.equal(typeof r.previewGrille, 'function');
    }
});
