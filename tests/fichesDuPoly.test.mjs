// LE POLY DE RÉMY, 1er DÉCEMBRE — sept remarques sur des feuilles imprimées.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Il relisait son polycopié de 175 pages, et il a envoyé ce qui l'arrêtait :
//
//   · « tu peux peut être écrire les bornes et le lettres plus grandes »
//       — Ranger, et le Mot Apparaît ;
//   · « par la peine de deux lignes car la réponse est + ou - »
//       — Réflexe des Signes ;
//   · « il faudrait mettre les lignes verticales et horizontales en gris »
//       — le Kakuro, à côté d'un Kakuro du commerce ;
//   · « on ne comprends rien sur le poly et une illustration (optionnelle)
//       serait bien » — Le Pont et la lampe ; « idem pour le loup le chou et
//       la chèvre » ;
//   · « en couleur pour le poly, ca ne change pas grand chose, les pentaminos
//       par exemple restent noir et blanc » ;
//   · « pour l'énigme des cavaliers sur le poly, dessine des cavaliers ».
//
// (La septième — la question de PGCD « pas finie » — est gardée par
// `enonceRepete.test.mjs` : c'était la mise en facteur des fins communes.)
//
// CES ÉPREUVES APPELLENT LES RENDUS EUX-MÊMES, l'aperçu comme le PDF : une
// feuille a deux dessins, et chacune de ces remarques pouvait n'être réparée
// que dans l'un.

import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import '../js/core/activities/index.js';
import { generateurDeFiche } from '../js/core/registry.js';
import { exercices } from '../js/data/catalog.js';
import { fauxPdf, poserUnDocumentDeSecours } from '../tools/fauxPdf.mjs';

poserUnDocumentDeSecours();
const { RENDUS } = await import('../js/ui/printSheet.js');
const { reglerModePolycopie, reglerPolycopieIllustre } = await import('../js/ui/ficheRendu.js');

const CASE = { x: 12, y: 30, taille: 86, numero: 1, tous: null, rang: 0 };

/** Un item de fiche, par la porte que prend la feuille. */
function itemDe(exoId, graine = 'poly', index = 0) {
    const exo = exercices.find(e => e.id === exoId);
    assert.ok(exo, `l'exercice « ${exoId} » a disparu du catalogue`);
    const gen = generateurDeFiche(exo);
    assert.ok(gen, `« ${exoId} » n'a plus de générateur de fiche`);
    const item = gen.generate({ ...(exo.printParams || {}), ...(exo.params || {}) },
        { index, total: 4, rng: makeRng(`${graine}-${exoId}-${index}`), papier: true, themesExclus: [] });
    return { exo, item, rendu: RENDUS[exo.printable] };
}

/** Les couleurs écrites dans un aperçu — un écart de 34 entre canaux, le seuil de la fiche. */
function teintesDe(html) {
    const vues = new Set();
    for (const m of String(html).matchAll(/#([0-9a-f]{6})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/gi)) {
        const c = m[1] ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : [+m[2], +m[3], +m[4]];
        if (Math.max(...c) - Math.min(...c) >= 34) vues.add(c.join(','));
    }
    return vues;
}

/** Rend un aperçu dans une encre donnée, et remet le noir et blanc derrière soi. */
function apercu(rendu, item, encre = 'nb', solution = false) {
    reglerModePolycopie(encre);
    try { return String(rendu.previewGrille(item, CASE, 3, solution, 0, [item])); }
    finally { reglerModePolycopie('nb'); }
}
const textesPdf = (rendu, item, solution = false) => {
    const pdf = fauxPdf();
    rendu.pdfGrille(pdf, item, CASE, solution, null, 0, [item]);
    return pdf.carnet.textes.map(t => t.t);
};

// ── Réflexe des Signes ─────────────────────────────────────────────────────

test('SIGNES : sur le papier, la réponse est UN signe — et l\'énoncé lui laisse sa place', () => {
    const exo = exercices.find(e => e.id === 'num-relatifs-melange-sprint');
    const gen = generateurDeFiche(exo);
    let vus = 0;
    for (let i = 0; i < 40; i++) {
        const it = gen.generate({ ...(exo.params || {}) }, { index: i, total: 40, rng: makeRng('signes' + i), papier: true });
        if (!/^Signe de /.test(it.prompt.papier || '')) continue;
        vus++;
        // « négatif » demandait onze millimètres de pointillés et renvoyait la
        // réponse sous l'énoncé ; « − » en demande huit.
        assert.ok(['+', '−'].includes(it.reponsePapier), `réponse de papier : « ${it.reponsePapier} »`);
        // MESURÉ : avec « : » au bout, il restait 7,99 mm pour 8 exigés.
        assert.ok(!/:\s*$/.test(it.prompt.papier), `« ${it.prompt.papier} » finit par deux-points`);
    }
    assert.ok(vus >= 20, `seulement ${vus} questions de signe tirées sur 40`);
});

// ── L'énigme des cavaliers ─────────────────────────────────────────────────

test('CAVALIERS : la feuille dessine des cavaliers, plus des pions', () => {
    const { item, rendu } = itemDe('logi-cavaliers');
    const pieces = [...item.meta.depart, ...item.meta.arrivee].filter(Boolean).length;
    const html = apercu(rendu, item);
    assert.equal((html.match(/<polygon/g) || []).length, pieces, 'une silhouette par pièce, sur les deux damiers');
    assert.ok(!/border-radius:\s*50%/.test(html), 'il reste un pion rond dans l\'aperçu');
    // Le PDF : la silhouette passe par `lines`, le pion passait par `circle`
    // avec un rayon de trois dixièmes de case.
    const appels = [];
    const pdf = new Proxy(fauxPdf(), { get: (c, k) => (k === 'lines' ? (...a) => appels.push(a) : c[k]) });
    rendu.pdfGrille(pdf, item, CASE, false, null, 0, [item]);
    assert.equal(appels.length, pieces, 'et une silhouette par pièce dans le PDF');
    assert.ok(appels.every(a => a[0].length >= 15), 'un vrai tracé, pas un triangle');
});

test('CAVALIERS : plein et creux en noir et blanc, deux teintes en couleur', () => {
    const { item, rendu } = itemDe('logi-cavaliers');
    assert.equal(teintesDe(apercu(rendu, item, 'nb')).size, 0, 'la photocopie n\'a que du noir et du gris');
    assert.ok(teintesDe(apercu(rendu, item, 'couleur')).size >= 3, 'la couleur a ses deux camps et son damier');
});

// ── Le Pont et la lampe, La Traversée ──────────────────────────────────────

test('PONT : la case dit que ce sont des MINUTES, et ce qu\'on écrit sur une ligne', () => {
    const { item, rendu } = itemDe('logi-pont-lampe');
    for (const [nom, mots] of [['aperçu', apercu(rendu, item)], ['PDF', textesPdf(rendu, item).join(' | ')]]) {
        for (const m of item.meta.marcheurs) {
            assert.ok(mots.includes(`${m.minutes} min`), `${nom} : le temps de ${m.nom} n'a pas son unité`);
        }
        assert.ok(mots.includes('aller →') && mots.includes('retour ←'), `${nom} : « aller » et « retour » en toutes lettres`);
        assert.ok(mots.includes('Qui traverse ?'), `${nom} : l'entête du tableau`);
        assert.ok(mots.includes(`${item.meta.minutes} min`), `${nom} : l'objectif`);
        assert.ok(/lampe/.test(mots), `${nom} : la lampe est nommée sur le dessin`);
    }
    assert.match(item.prompt.papier, /nuit/, 'la consigne dit la nuit');
    assert.match(item.prompt.papier, /UNE lampe/, 'et qu\'il n\'y a qu\'une lampe');
});

test('PONT ET TRAVERSÉE : le dessin est OPTIONNEL, et rien ne se perd sans lui', () => {
    for (const id of ['logi-pont-lampe', 'logi-traversee']) {
        const { item, rendu } = itemDe(id);
        assert.equal(rendu.illustre, true, `${id} : le rendu ne se déclare pas illustré`);
        const avec = apercu(rendu, item);
        reglerPolycopieIllustre(false);
        let sans, haut;
        try { sans = apercu(rendu, item); haut = rendu.proportions().h; } finally { reglerPolycopieIllustre(true); }
        const formes = (h) => (h.match(/<(rect|circle|polygon|polyline)/g) || []).length;
        assert.ok(formes(avec) >= 8, `${id} : le dessin compte ${formes(avec)} formes`);
        assert.equal(formes(sans), 0, `${id} : sans dessin, il reste ${formes(sans)} formes`);
        assert.equal(haut, 1, `${id} : sans dessin, la case redevient carrée`);
        assert.ok(rendu.proportions().h > 1, `${id} : avec dessin, elle s'allonge`);
        assert.ok(sans.includes('aller →'), `${id} : le tableau reste`);
    }
    // Sans dessin, les temps du Pont s'écrivent en toutes lettres.
    const { item, rendu } = itemDe('logi-pont-lampe');
    reglerPolycopieIllustre(false);
    try {
        const m = item.meta.marcheurs[0];
        assert.ok(apercu(rendu, item).includes(`${m.nom} : ${m.minutes} min`));
    } finally { reglerPolycopieIllustre(true); }
});

test('TRAVERSÉE : la case nomme celui qui rame, la barque, et ce qu\'on ne laisse pas seul', () => {
    let classiques = 0;
    for (let i = 0; i < 8; i++) {
        const { item, rendu } = itemDe('logi-traversee', 'trav', i);
        const pdf = textesPdf(rendu, item).join(' | ');
        const html = apercu(rendu, item);
        for (const mots of [pdf, html]) {
            assert.ok(mots.includes('Qui est dans la barque ?'));
            for (const p of item.meta.passagers) assert.ok(mots.includes(p.nom), `« ${p.nom} » manque`);
        }
        if (item.meta.passeur >= 0) {
            classiques++;
            assert.match(pdf, /rame, et n'emmène que UN passager à la fois/);
            assert.match(pdf, /Laissés seuls : l/);
        }
    }
    assert.ok(classiques >= 1, 'aucune histoire à passeur tirée');
});

test('PONT ET TRAVERSÉE : l\'aperçu et le PDF écrivent les MÊMES mots', () => {
    // Une seule description de formes, deux interprètes : ce qu'on voit est
    // ce qui s'imprime.
    for (const id of ['logi-pont-lampe', 'logi-traversee']) {
        for (const solution of [false, true]) {
            const { item, rendu } = itemDe(id);
            const dansLApercu = [...apercu(rendu, item, 'nb', solution).matchAll(/<text[^>]*>([^<]*)<\/text>/g)]
                .map(m => m[1].replace(/&amp;/g, '&').trim());
            assert.deepEqual(textesPdf(rendu, item, solution).map(t => t.trim()), dansLApercu,
                `${id}${solution ? ' (corrigé)' : ''}`);
        }
    }
});

// ── La couleur ─────────────────────────────────────────────────────────────

test('COULEUR : les pentaminos, le Pont et la Traversée changent vraiment d\'une encre à l\'autre', () => {
    for (const id of ['logi-pentaminos', 'logi-pont-lampe', 'logi-traversee']) {
        const { item, rendu } = itemDe(id);
        assert.equal(teintesDe(apercu(rendu, item, 'nb')).size, 0, `${id} : de la couleur sur la photocopie`);
        assert.ok(teintesDe(apercu(rendu, item, 'couleur')).size >= 3,
            `${id} : ${teintesDe(apercu(rendu, item, 'couleur')).size} teinte(s) seulement en couleur`);
    }
});

test('COULEUR : « Ranger » donne une teinte à chaque droite', () => {
    const { item, rendu } = itemDe('num-ranger-le-mot');
    // CE QUE LA COULEUR AJOUTE À LA PHOTOCOPIE — et non « zéro en noir et
    // blanc » : ce rendu écrit depuis toujours un vert, que la feuille passe au
    // gris toute seule. Deux teintes par droite : le trait, et le fond pâle de
    // ses lettres.
    const nb = teintesDe(apercu(rendu, item, 'nb'));
    const enPlus = [...teintesDe(apercu(rendu, item, 'couleur'))].filter(t => !nb.has(t));
    assert.ok(enPlus.length >= 4, `${enPlus.length} teinte(s) de plus en couleur`);
});

// ── Le Kakuro ──────────────────────────────────────────────────────────────

test('KAKURO : chaque case noire a son bord gris, dans l\'aperçu comme dans le PDF', () => {
    const { item, rendu } = itemDe('logi-kakuro');
    const noires = item.meta.cases.filter(c => c.type === 'mur' || c.type === 'indice').length;
    assert.ok(noires >= 4);
    const html = apercu(rendu, item);
    assert.equal((html.match(/border:1px solid #94a3b8; position:absolute;/g) || []).length, noires);
    // Dans le PDF : chaque case noire est remplie, PUIS cernée. On compte les
    // rectangles posés sur une case déjà remplie.
    const pdf = fauxPdf();
    rendu.pdfGrille(pdf, item, CASE, false, null, 0, [item]);
    const cle = (r) => `${r.x.toFixed(2)},${r.y.toFixed(2)}`;
    const parCase = new Map();
    for (const r of pdf.carnet.rects) parCase.set(cle(r), (parCase.get(cle(r)) || 0) + 1);
    const cernees = [...parCase.values()].filter(n => n >= 3).length;
    assert.equal(cernees, noires, 'remplie, quadrillée, puis cernée de gris');
});

// ── Ranger, et le Mot Apparaît ─────────────────────────────────────────────

test('RANGER : les lettres remplissent leur rond, et les bornes sont en gras', () => {
    const { item, rendu } = itemDe('num-ranger-le-mot');
    const html = apercu(rendu, item);
    const rayon = Number((html.match(/<circle[^>]* r="([\d.]+)"/) || [])[1]);
    const lettre = Number((html.match(/font-size:([\d.]+)px; font-weight:800/) || [])[1]);
    assert.ok(rayon > 0 && lettre > 0, 'le rond ou sa lettre ne se retrouvent plus dans l\'aperçu');
    // Treize points au plus ; en dessous, la lettre fait 1,2 fois le rayon.
    assert.ok(lettre >= Math.min(13 * 0.3528 * 3, rayon * 1.15),
        `lettre de ${lettre.toFixed(1)} px dans un rond de rayon ${rayon.toFixed(1)}`);
    const borne = Number((html.match(/font-size:([\d.]+)px; font-weight:700/) || [])[1]);
    assert.ok(borne > 0, 'les bornes ne sont plus en gras');
    const gras = [];
    const pdf = new Proxy(fauxPdf(), { get: (c, k) => (k === 'setFont' ? (n, s) => { gras.push(s); c.setFont(n, s); } : c[k]) });
    rendu.pdfGrille(pdf, item, CASE, false, null, 0, [item]);
    assert.ok(gras.includes('bold'), 'le PDF n\'écrit plus rien en gras');
});
