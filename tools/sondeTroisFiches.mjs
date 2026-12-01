// LES TROIS FENÊTRES D'IMPRESSION SE RESSEMBLENT-ELLES ?
//
//   node tools/sondeTroisFiches.mjs
//
// RÉMY : « Oui je pense qu il faut absolument de la cohérence ». La fiche du
// parcours est passée en deux colonnes (la maquette E) ; la fiche d'exercices
// et la fiche à imprimer doivent faire pareil — la feuille d'abord, les
// réglages dans une colonne, les mêmes noms de groupes, le même repli des
// réglages rares.
//
// Ce que la sonde exige, sur un grand écran (1440 × 900), DES TROIS :
//   · les réglages sont une colonne à gauche de la feuille ;
//   · on voit au moins 60 % de hauteur de feuille, et elle garde sa largeur ;
//   · le bouton du PDF est à l'écran, en haut à droite ;
//   · « Le papier » est nommé, et « Réglages rares » existe, replié ;
//   · « Champs remplissables » est un réglage rare, dans les trois ;
//   · cocher ce réglage rare l'écrit à côté du titre replié ;
// et sur un écran étroit (1024 × 768, 390 × 844) : la fenêtre s'empile, rien
// ne déborde, le bouton du PDF est à l'écran.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

/** Les trois fenêtres : comment on l'ouvre, et ses crochets. */
const FENETRES = [
    { nom: 'la fiche du parcours', id: 'print-parcours-modal', prefixe: 'pp', pdf: '#pp-dl',
        ouvrir: async () => {
            const { makeStep, makePath } = await import('./js/core/path.js');
            const { politiquePerso } = await import('./js/core/mesExercices.js');
            const pp = await import('./js/ui/printParcours.js');
            pp.ouvrirFicheParcours(makePath('Essai', ['calc-add', 'logi-kakuro'].map((id, i) => makeStep(id, {}, { stepId: 'e' + i, nbItems: 6 })), politiquePerso()));
        } },
    { nom: 'la fiche d\'exercices', id: 'print-questions-modal', prefixe: 'fq', pdf: '#fq-dl, #fq-telecharger',
        ouvrir: async () => {
            const { getExerciseById } = await import('./js/data/catalog.js');
            const ps = await import('./js/ui/printSheet.js');
            const pq = await import('./js/ui/printQuestions.js');
            const e = getExerciseById('calc-add');
            pq.ouvrirFicheQuestions(e, { ...(e.params || {}) }, ps.chargerJsPDF);
        } },
    { nom: 'la fiche à imprimer', id: 'print-sheet-modal', prefixe: 'fp', pdf: '#fp-telecharger',
        ouvrir: async () => {
            const { getExerciseById } = await import('./js/data/catalog.js');
            const ps = await import('./js/ui/printSheet.js');
            const e = getExerciseById('logi-kakuro');
            ps.ouvrirFicheModal(e, { ...(e.params || {}) });
        } }
];

const mesurer = (s, f) => s.page.evaluate(({ id, prefixe, pdf }) => {
    const fen = document.getElementById(id);
    const vu = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility(); };
    const r = (e) => (e ? e.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 });
    const rail = fen.querySelector('.pp-rail'), cadre = fen.querySelector('.fp-apercu-cadre');
    const bouton = [...fen.querySelectorAll(pdf)].find(vu) || [...fen.querySelectorAll('.modal-actions-center button')].pop();
    const cr = r(cadre), rr = r(rail.querySelector('select, input, button')), br = r(bouton);
    const feuille = fen.querySelector('.fp-apercu');
    return {
        ecran: [innerWidth, innerHeight],
        // La colonne existe-t-elle comme COLONNE : ses réglages sont à gauche du cadre de la feuille.
        colonne: getComputedStyle(rail).display !== 'contents' && rr.right <= cr.left + 2,
        feuilleY: Math.round(cr.top), feuilleVue: Math.max(0, Math.round(Math.min(innerHeight, cr.bottom) - Math.max(0, cr.top))),
        feuilleL: Math.round(r(feuille).width),
        pdf: { y: Math.round(br.top), x: Math.round(br.left), vu: vu(bouton) && br.bottom <= innerHeight && br.top >= 0 },
        titres: [...fen.querySelectorAll('.pp-rail-titre')].filter(vu).map(e => e.textContent.trim()),
        rares: (() => { const d = fen.querySelector('.pp-rares'); return d ? { ouvert: d.open, dit: d.querySelector('.fp-repli-etat').textContent.trim(),
            contient: [...d.querySelectorAll('input, select')].map(e => e.id) } : null; })(),
        commandes: [...rail.querySelectorAll('input:not([type=hidden]), select')].filter(vu).length,
        deborde: document.documentElement.scrollWidth > innerWidth
    };
}, { id: f.id, prefixe: f.prefixe, pdf: f.pdf });

for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    for (const f of FENETRES) {
        console.log(`── ${f.nom}, ${largeur} × ${hauteur}`);
        const s = await ouvrirSonde({ largeur, hauteur });
        try {
            await s.identifier();
            await s.page.evaluate(`(${f.ouvrir.toString()})()`);
            await dormir(3500);
            await s.doitExister(`#${f.id} .pp-rail`, 'la colonne des réglages');
            await s.doitExister(`#${f.id} .fp-apercu-cadre`, 'le cadre de la feuille');
            const m = await mesurer(s, f);
            console.log(`    feuille à ${m.feuilleY} px, ${m.feuilleVue} px visibles (${Math.round(100 * m.feuilleVue / m.ecran[1])} %), large de ${m.feuilleL} ; PDF à (${m.pdf.x}, ${m.pdf.y}) ; ${m.commandes} commandes ; titres : ${m.titres.join(' · ') || '—'}`);
            if (largeur >= 1180) {
                exiger(m.colonne, 'les réglages sont une colonne, à gauche de la feuille');
                exiger(m.feuilleVue / m.ecran[1] >= 0.6, 'on voit au moins 60 % de hauteur de feuille', `${Math.round(100 * m.feuilleVue / m.ecran[1])} %`);
                exiger(m.feuilleL >= 600, 'la feuille garde sa largeur', `${m.feuilleL} px`);
                exiger(m.pdf.vu && m.pdf.y < 160 && m.pdf.x > m.ecran[0] / 2, 'le bouton du PDF est en haut à droite, à l\'écran', `(${m.pdf.x}, ${m.pdf.y})`);
                exiger(m.titres.includes('Le papier'), '« Le papier » est nommé', m.titres.join(' · '));
                exiger(!!m.rares && !m.rares.ouvert && m.rares.dit === '', '« Réglages rares » existe, replié, sans rien à signaler');
                exiger(!!m.rares && m.rares.contient.includes(`${f.prefixe}-champs`), '« Champs remplissables » y est', m.rares ? m.rares.contient.join(' ') : '');
                // Un réglage rare changé se nomme à côté du titre.
                await s.deplier(`#${f.prefixe}-champs`);
                await s.page.setChecked(`#${f.prefixe}-champs`, true);
                await dormir(900);
                await s.page.click(`#${f.id} .pp-rares > summary`);
                await dormir(400);
                const dit = (await mesurer(s, f)).rares;
                exiger(!dit.ouvert && /champs remplissables/.test(dit.dit), 'coché puis replié, le titre le nomme', `« ${dit.dit} »`);
                await s.page.screenshot({ path: `tools/tmp/trois-${f.prefixe}-${largeur}.png` });
            } else {
                exiger(!m.colonne, 'la fenêtre s\'empile');
                exiger(m.pdf.vu, 'le bouton du PDF est à l\'écran', `(${m.pdf.x}, ${m.pdf.y})`);
                if (f.prefixe !== 'pp') await s.page.screenshot({ path: `tools/tmp/trois-${f.prefixe}-${largeur}.png` });
            }
            exiger(!m.deborde, 'rien ne déborde en largeur');
            exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
            exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
        } finally { await s.fermer(); }
    }
}

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;
