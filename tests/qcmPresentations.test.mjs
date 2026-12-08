// LE QCM SUR PAPIER, EN TROIS PRÉSENTATIONS (remarque 104).
//
// Rémy : « Au niveau présentation du pdf on peut faire plusieurs
// présentations soit celle que tu as fait soit les réponses en lignes soit
// dans un tableau. Tu me fais des propositions ».
//
// Les six maquettes (trois présentations × grille à part ou cases sur le
// sujet) ont été REGARDÉES, page par page, avant d'écrire ces épreuves ; on
// garde ici ce qu'elles ont montré de faux :
//
//   · le tableau réglait ses colonnes sur la plus longue proposition et ne
//     laissait que 38 mm à la question : « Combien font 2 × 3 ? » tenait sur
//     deux lignes ;
//   · réglé ensuite sur la fraction EMPILÉE, il coupait « 3/16 » en « 3/1 »
//     et « 6 » : la coupure des lignes mesure le texte à plat ;
//   · dans une rangée, le « 1 » posé à côté de « 4/8 » flottait à la hauteur
//     du numérateur ; le numéro « 4. » d'une question à fraction aussi ;
//   · une question qui tenait juste en bas de page laissait sa dernière
//     proposition partir seule sur la page suivante.
//
// jsPDF ne se charge pas sous Node : on dessine dans le faux jsPDF du dépôt
// (`tools/fauxPdf.mjs`), avec sa COUPURE DE LIGNES qui fait ce que fait la
// vraie — un mot plus long que la place est cassé —, sans quoi le défaut du
// « 3/16 » ne pourrait pas se voir.

import './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poserUnDocumentDeSecours, fauxPdf } from '../tools/fauxPdf.mjs';

poserUnDocumentDeSecours();
const rendu = await import('../js/ui/ficheRendu.js');
const { fabriquerLePdf } = await import('../js/ui/impressionQcm.js');

const MARGE = 15;
const COL_NUM = 9;

/** Dessiner un QCM ; rend le journal ordonné des textes, des cadres et des traits, page comprise. */
function dessiner(qcm, o) {
    // `couper` : la coupure des lignes qui casse un mot trop long, et le gras
    // plus large que le romain — sans quoi ni « 3/16 » coupé ni une hauteur
    // mesurée dans la mauvaise police ne se verraient.
    const doc = fauxPdf({ couper: true });
    let page = 1;
    const journal = [];
    doc.addPage = () => { page++; };
    doc.getNumberOfPages = () => page;
    const text0 = doc.text;
    doc.text = (t, x, y, ...r) => {
        text0(t, x, y, ...r);
        const dit = Array.isArray(t) ? t.join(' ') : String(t ?? '');
        if (dit.trim()) journal.push({ quoi: 'texte', t: dit, x: +x, y: +y, page });
    };
    const rect0 = doc.rect;
    doc.rect = (x, y, w, h, style) => { rect0(x, y, w, h, style); journal.push({ quoi: 'cadre', x, y, w, h, style, page }); };
    const line0 = doc.line;
    doc.line = (x1, y1, x2, y2) => { line0(x1, y1, x2, y2); journal.push({ quoi: 'trait', x1, y1, x2, y2, page }); };
    function Faux() { return doc; }
    fabriquerLePdf(Faux, { ...rendu, teindreDoc: d => d }, qcm, { deux: false, corrige: false, ...o });
    return { journal, coupures: doc.carnet.coupures, pages: page };
}

const pr = (t, j = false) => ({ texte: t, juste: j });
const QCM_COURT = { id: 'court', titre: 'Fractions', reglages: {}, questions: [
    { texte: 'Combien font 3/4 + 1/4 ?', propositions: [pr('1', true), pr('4/8'), pr('3/16'), pr('4/4', true)] },
    { texte: 'Quelle fraction est égale à 2/3 ?', propositions: [pr('4/6', true), pr('3/2'), pr('2/6'), pr('12/25')] },
    ...Array.from({ length: 6 }, (_, i) => ({ texte: `Combien font ${i + 2} × ${i + 3} ?`,
        propositions: [pr(String((i + 2) * (i + 3)), true), pr(String((i + 2) * (i + 3) + 1)), pr(String(2 * i + 5))] }))
] };
const QCM_LONG = { id: 'long', titre: 'Pythagore', reglages: {}, questions: [
    { texte: 'Le triangle ABC est rectangle en A. Quelle égalité est vraie ?',
        propositions: [pr('BC² = AB² + AC²', true), pr('AB² = BC² + AC²'), pr('AC² = AB² + BC²'), pr('BC = AB + AC')] },
    { texte: 'Combien font 2 × 3 ?', propositions: [pr('6', true), pr('5'), pr('23'), pr('8')] }
] };
const PRESENTATIONS = ['liste', 'ligne', 'tableau'];
const OU = [true, false];   // grille-réponse à part, ou cases sur le sujet

test('LE TABLEAU LAISSE AU MOINS 64 MM À LA QUESTION, même quand les propositions sont longues', () => {
    for (const grille of OU) {
        const { journal } = dessiner(QCM_LONG, { presentation: 'tableau', grille });
        const verticaux = [...new Set(journal.filter(e => e.quoi === 'trait' && e.x1 === e.x2 && Math.abs(e.y2 - e.y1) > 2)
            .map(e => Math.round(e.x1 * 10) / 10))].sort((a, b) => a - b);
        // Le premier trait est celui du numéro ; le second ouvre la colonne A.
        assert.equal(verticaux[0], MARGE + COL_NUM);
        assert.ok(verticaux[1] - verticaux[0] >= 64,
            `grille ${grille} : la question n'a que ${(verticaux[1] - verticaux[0]).toFixed(1)} mm`);
    }
});

test('UN MOT NE SE CASSE PAS DANS SA CASE : « 3/16 » reste « 3/16 », même quand toutes les propositions sont courtes', () => {
    for (const qcm of [QCM_COURT, QCM_LONG]) {
        for (const grille of OU) {
            const { coupures } = dessiner(qcm, { presentation: 'tableau', grille });
            const textes = new Set(qcm.questions.flatMap(q => q.propositions.map(p => p.texte)).filter(t => !t.includes(' ')));
            const cassees = coupures.filter(c => textes.has(c.t) && c.lignes.length > 1);
            assert.deepEqual(cassees.map(c => `${c.t} → ${c.lignes.join(' | ')}`), [], `${qcm.id}, grille ${grille}`);
        }
    }
});

test('DANS UNE RANGÉE, LES LETTRES SONT SUR LA MÊME LIGNE : le « 1 » voisin de « 4/8 » ne flotte pas au numérateur', () => {
    for (const grille of OU) {
        const { journal } = dessiner(QCM_COURT, { presentation: 'ligne', grille });
        const textes = journal.filter(e => e.quoi === 'texte');
        // Les lettres de la question 1 : de « 1. » à « 2. ».
        const debut = textes.findIndex(e => e.t === '1.');
        const fin = textes.findIndex(e => e.t === '2.');
        const lettres = textes.slice(debut, fin).filter(e => /^[A-D]\.$/.test(e.t));
        assert.equal(lettres.length, 4);
        assert.equal(new Set(lettres.map(e => e.y.toFixed(2))).size, 1,
            `grille ${grille} : ${lettres.map(e => `${e.t} ${e.y.toFixed(2)}`).join(', ')}`);
        // Et le « 1 » de la proposition A (après la lettre : l'énoncé a aussi
        // un 1, au numérateur de 1/4) est sur la ligne de sa lettre.
        const iA = textes.indexOf(lettres[0]);
        const a = textes.slice(iA, fin).find(e => e.t === '1');
        assert.equal(a.y.toFixed(2), lettres[0].y.toFixed(2));
    }
});

test('LE NUMÉRO D\'UNE QUESTION À FRACTION EST SUR LA LIGNE DE SON TEXTE, pas à la hauteur du numérateur', () => {
    for (const presentation of PRESENTATIONS) {
        const { journal } = dessiner(QCM_COURT, { presentation, grille: false });
        const textes = journal.filter(e => e.quoi === 'texte');
        for (const [num, debut] of [['1', 'Combien font'], ['2', 'Quelle fraction']]) {
            const n = textes.find(e => e.t === (presentation === 'tableau' ? num : `${num}.`) && e.x < MARGE + COL_NUM);
            const t = textes.find(e => e.t.startsWith(debut) && e.y > (n ? n.y - 6 : 0));
            assert.ok(n && t, `${presentation} : question ${num} introuvable`);
            assert.equal(n.y.toFixed(2), t.y.toFixed(2), `${presentation}, question ${num}`);
        }
    }
});

test('UNE QUESTION NE SE COUPE PAS ENTRE DEUX PAGES — ni son énoncé de ses propositions, ni une proposition des autres', () => {
    // LA FENÊTRE DU DÉFAUT ÉTAIT ÉTROITE : 10 mm de seuil, moins une ligne de
    // 5,8 mm, moins les 4 mm d'écart — 0,2 mm. La maquette y était tombée,
    // à la question 6, À UN CHEVEU DE VIRGULE FLOTTANTE PRÈS : la proposition
    // C commençait à 272,0000…1 mm pour un seuil de 272. Quarante QCM
    // fabriqués n'y tombaient pas ; on garde donc la maquette elle-même, et
    // les quarante pour le reste.
    const sorte = (i, v) => (i * 7 + v * 3 + Math.floor(i / 3) * v) % 5;
    const question = (i, v) => {
        const k = sorte(i, v);
        const texte = k === 3 ? `Le nombre ${i} est-il un multiple de 3, de 5, de 7 ou de 11 ? On regarde bien chaque proposition.`
            : `Combien font ${i} + ${v} ?`;
        const n = k === 1 ? 2 : k === 2 ? 4 : 3;
        return { texte, plusieurs: k === 4,
            propositions: Array.from({ length: n }, (_, j) => pr(k === 2 ? `${j + 1}/${i + 2}` : String(2 * i + j), j === 0 || (k === 4 && j === 1))) };
    };
    const MAQUETTE = { id: 'maquette', titre: 'Fractions, rappels', reglages: {}, questions: [
        { texte: 'Combien font 3/4 + 1/4 ?', plusieurs: true, propositions: [pr('1', true), pr('4/8'), pr('3/16'), pr('4/4', true)] },
        { texte: 'Quels nombres sont pairs ?', plusieurs: true, propositions: [pr('12', true), pr('7'), pr('30', true)] },
        { texte: 'Le triangle ABC est rectangle en A. Quelle égalité est vraie, d\'après le théorème de Pythagore ?',
            propositions: [pr('BC² = AB² + AC²', true), pr('AB² = BC² + AC²'), pr('AC² = AB² + BC²')] },
        { texte: 'Quelle fraction est égale à 2/3 ?', propositions: [pr('4/6', true), pr('3/2'), pr('2/6'), pr('5/6')] },
        ...Array.from({ length: 8 }, (_, i) => ({ texte: `Combien font ${i + 2} × ${i + 3} ?`,
            propositions: [pr(String((i + 2) * (i + 3)), true), pr(String((i + 2) * (i + 3) + 1)), pr(String(2 * i + 5))] }))
    ] };
    const coupees = [];
    for (let v = -1; v < 40; v++) {
        const qcm = v < 0 ? MAQUETTE
            : { id: `v${v}`, titre: 'Quarante', reglages: {}, questions: Array.from({ length: 30 }, (_, i) => question(i, v)) };
        for (const presentation of ['liste', 'ligne']) {
            for (const grille of OU) {
                const { journal } = dessiner(qcm, { presentation, grille });
                let courante = null;
                for (const e of journal) {
                    if (e.quoi !== 'texte') continue;
                    if (/^\d+\.$/.test(e.t) && e.x === MARGE) courante = e;
                    else if (/GRILLE-RÉPONSE/.test(e.t)) courante = null;
                    else if (courante && /^[A-E]\.$/.test(e.t) && e.page !== courante.page) {
                        coupees.push(`QCM ${v}, ${presentation}, grille ${grille} : question ${courante.t}`);
                        courante = null;
                    }
                }
            }
        }
    }
    assert.deepEqual(coupees, []);
});

test('DANS LE TABLEAU, TOUT CE QU\'ÉCRIT UNE LIGNE TIENT DANS SA LIGNE — « Plusieurs réponses possibles » compris', () => {
    // LA HAUTEUR D'UNE LIGNE SE MESURE DANS LA POLICE OÙ L'ON ÉCRIT. Mesurée
    // en gras (la police que laisse l'en-tête du tableau), une question se
    // coupait ailleurs qu'à l'écriture : la fraction passait sur une ligne
    // qui n'en portait pas à la mesure, la ligne du tableau était trop basse,
    // et « Plusieurs réponses possibles » débordait sur la suivante. Le
    // défaut ne se voit que si la coupure tombe JUSTE entre les deux polices :
    // on fait donc varier la longueur de la première question.
    const fautes = [];
    for (let k = 0; k < 24; k++) {
        const qcm = { id: `plusieurs-${k}`, titre: 'Plusieurs', reglages: {}, questions: [
            { texte: `Parmi ${'ces '.repeat(k)}fractions, lesquelles valent 1/2 ? Attention : 3/6 et 4/8 se ressemblent.`,
                propositions: [pr('2/4', true), pr('3/6', true), pr('4/6'), pr('5/10', true)] },
            ...QCM_COURT.questions
        ].map(q => ({ ...q, plusieurs: q.propositions.filter(p => p.juste).length > 1 })) };
        for (const grille of OU) {
            const { journal } = dessiner(qcm, { presentation: 'tableau', grille });
            // Le cadre d'une ligne (trait, pas fond) se trace APRÈS ce qu'elle
            // écrit : tout texte d'avant lui, et d'après le cadre précédent,
            // est à elle.
            let depuis = journal.findIndex(e => e.quoi === 'cadre' && e.style === 'S' && e.h === 7) + 1;
            const lignes = journal.map((e, i) => ({ e, i }))
                .filter(({ e }) => e.quoi === 'cadre' && e.style === 'S' && e.x === MARGE && e.h !== 7);
            assert.equal(lignes.length, qcm.questions.length);
            for (const { e: cadre, i } of lignes) {
                for (const t of journal.slice(depuis, i).filter(e => e.quoi === 'texte')) {
                    if (!(t.y > cadre.y && t.y <= cadre.y + cadre.h + 0.01)) {
                        fautes.push(`k ${k}, grille ${grille} : « ${t.t} » à ${t.y.toFixed(1)}, hors de [${cadre.y.toFixed(1)} ; ${(cadre.y + cadre.h).toFixed(1)}]`);
                    }
                }
                depuis = i + 1;
            }
        }
    }
    assert.deepEqual(fautes, []);
});

test('LA FENÊTRE PROPOSE LES TROIS PRÉSENTATIONS ET OÙ L\'ÉLÈVE COCHE, et les passe au PDF', async () => {
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/impressionQcm.js', 'utf8'));
    for (const cle of PRESENTATIONS) assert.match(src, new RegExp(`carte\\('${cle}'`), `la carte « ${cle} » manque`);
    assert.match(src, /presentation: racine\.querySelector\('\[name="qr-presentation"\]:checked'\)\.value/);
    assert.match(src, /grille: racine\.querySelector\('\[name="qr-grille"\]:checked'\)\.value === 'a-part'/);
    assert.match(src, /fabriquerLePdf\(JsPDF, rendu, qcm, o\)/);
    // Sans grille à part, on n'imprime pas de grille — la feuille ramassée est le sujet.
    const { pages: avec } = dessiner(QCM_COURT, { presentation: 'ligne', grille: true });
    const { pages: sans } = dessiner(QCM_COURT, { presentation: 'ligne', grille: false });
    assert.equal(avec, sans + 1);
});

// ── REMARQUE 106 : « à la suite » par défaut, en colonnes alignées ─────────

/** Les lettres écrites, question par question, avec leur position. */
function lettresParQuestion(journal) {
    const par = [];
    for (const e of journal.filter(x => x.quoi === 'texte')) {
        if (/^\d+\.$/.test(e.t) && e.x === MARGE) par.push([]);
        else if (par.length && /^[A-H]\.$/.test(e.t)) par[par.length - 1].push(e);
    }
    return par;
}

test('À LA SUITE, LES LETTRES SONT EN COLONNES : toutes les A l\'une sous l\'autre, toutes les B…', () => {
    // Des propositions de largeurs très différentes : rangées selon leur
    // longueur, le B de la question 2 ne tombait pas sous celui de la 1 (vu
    // sur la planche des propositions).
    const largeurs = [['1', '2', '3', '4'], ['123 456', '7', '4/8', '12'], ['0,5', '1 000 000', '9', '3/16'], ['8', '88', '888', '8 888']];
    const qcm = { id: 'colonnes', titre: 'Colonnes', reglages: {}, questions: largeurs.map((l, i) => ({
        texte: `Question ${i + 1} ?`, propositions: l.map((t, k) => pr(t, k === 0)) })) };
    for (const grille of OU) {
        const par = lettresParQuestion(dessiner(qcm, { presentation: 'ligne', grille }).journal);
        assert.equal(par.length, 4);
        for (let k = 0; k < 4; k++) {
            const xs = new Set(par.map(l => l[k].x.toFixed(2)));
            assert.equal(xs.size, 1, `grille ${grille}, lettre ${'ABCD'[k]} : ${[...xs].join(', ')}`);
        }
        assert.ok(par.every(l => new Set(l.map(e => e.y.toFixed(2))).size === 1), 'les quatre sur une rangée');
    }
});

test('UNE PROPOSITION TROP LONGUE POUR SA COLONNE : la question passe en deux colonnes, A B puis C D, toujours alignées', () => {
    const qcm = { id: 'deux-col', titre: 'Deux colonnes', reglages: {}, questions: [
        { texte: 'Court ?', propositions: ['1', '2', '3', '4'].map((t, k) => pr(t, k === 0)) },
        { texte: 'Long ?', propositions: ['Le triangle est rectangle en A', 'Le triangle est isocèle en B',
            'Le triangle est équilatéral', 'On ne peut pas savoir'].map((t, k) => pr(t, k === 0)) }
    ] };
    const [court, long] = lettresParQuestion(dessiner(qcm, { presentation: 'ligne', grille: false }).journal);
    assert.equal(long[0].y.toFixed(2), long[1].y.toFixed(2), 'A et B sur la même rangée');
    assert.equal(long[2].y.toFixed(2), long[3].y.toFixed(2), 'C et D sur la même rangée');
    assert.ok(long[2].y > long[0].y, 'C et D en dessous');
    assert.equal(long[0].x.toFixed(2), long[2].x.toFixed(2), 'C sous A');
    assert.equal(long[1].x.toFixed(2), long[3].x.toFixed(2), 'D sous B');
    assert.equal(long[0].x.toFixed(2), court[0].x.toFixed(2), 'la colonne A est celle des autres questions');
});

test('LA CONSIGNE NE PARLE DE CASES CARRÉES QUE S\'IL Y EN A — sur le sujet comme sur la grille', () => {
    const une = { id: 'une', titre: 'Une', reglages: {}, questions: [
        { texte: 'a ?', propositions: [pr('1', true), pr('2'), pr('3'), pr('4')] }] };
    const deux = { id: 'deux', titre: 'Deux', reglages: {}, questions: [
        { texte: 'a ?', plusieurs: true, propositions: [pr('1', true), pr('2', true), pr('3'), pr('4')] }] };
    for (const grille of OU) {
        const dit = (qcm) => dessiner(qcm, { presentation: 'ligne', grille }).journal
            .filter(e => e.quoi === 'texte').map(e => e.t).join(' ');
        assert.doesNotMatch(dit(une), /carrée/, `grille ${grille} : une case carrée annoncée sur une feuille qui n'en a pas`);
        assert.match(dit(une), /une seule bonne réponse par question/);
        assert.match(dit(deux), /case carrée/);
    }
});

test('« À LA SUITE » EST LA PRÉSENTATION PAR DÉFAUT (remarque 105 : « J\'aime bien la 2 »)', async () => {
    const qcm = { id: 'defaut', titre: 'Défaut', reglages: {}, questions: [
        { texte: 'a ?', propositions: ['1', '2', '3', '4'].map((t, k) => pr(t, k === 0)) }] };
    const [l] = lettresParQuestion(dessiner(qcm, { grille: false }).journal);
    assert.equal(new Set(l.map(e => e.y.toFixed(2))).size, 1, 'sans présentation demandée, les quatre sont sur une rangée');
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const src = sansCommentaires(readFileSync('js/ui/impressionQcm.js', 'utf8'));
    assert.match(src, /PRESENTATIONS\.includes\(v\.presentation\) \? v\.presentation : 'ligne'/, 'la fenêtre coche « à la suite » la première fois');
});
