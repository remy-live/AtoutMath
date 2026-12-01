// LA FICHE « EN TABLEAU », MESURÉE DANS LES VRAIES FENÊTRES.
//
// Rémy, 1er décembre, devant sa fiche de parcours :
//   « tu dessine des rectangles et non des lignes et surtout ca déborde »
//   « La couleur des traits ne change rien. »
//   « Ce serait bien quand on met champs remplissables de voir les champs »
//   « pour les fractions pour le poly, ce n'est carrément pas centré verticalement »
//
//   node tools/sondeFicheEnTableau.mjs
//
// Elle ouvre la fiche d'un parcours (deux exercices de fractions, un de
// calcul, six questions chacun), puis la fiche d'un exercice seul, et dit :
// les rangées sont-elles pleines, le tableau tient-il dans le bandeau, les
// pastilles suivent-elles l'encre, « Imprimer en couleur » colore-t-il les
// traits, voit-on les champs, la fraction est-elle au milieu de sa case.
// Elle laisse deux images dans tools/tmp/.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rates = 0;
const dire = (quoi, ok, detail = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '✔' : '✘'} ${quoi}${detail ? ' — ' + detail : ''}`);
};

/** Ce que l'aperçu d'une fenêtre montre de son tableau. */
const tableau = (page, apercu, pfx) => page.evaluate(({ apercu, pfx }) => {
    const a = document.querySelector(apercu);
    const cases = [...a.querySelectorAll('.fq-cellule')];
    const boites = cases.map(c => c.getBoundingClientRect());
    const bandeau = a.querySelector('.fx-bandeau').getBoundingClientRect();
    const rangees = {};
    boites.forEach(c => { const y = Math.round(c.top / 3); rangees[y] = (rangees[y] || 0) + 1; });
    const champ = document.querySelector(`[data-champ="${pfx}-filet"]`);
    // À DROITE, PAS EN HAUT : un côté non tracé rend la couleur du texte.
    const st = getComputedStyle(cases[0]);
    return {
        parRangee: [...new Set(Object.values(rangees))].join(' '),
        gauche: Math.round((Math.min(...boites.map(c => c.left)) - bandeau.left) * 10) / 10,
        droite: Math.round((Math.max(...boites.map(c => c.right)) - bandeau.right) * 10) / 10,
        trait: st.borderRightColor,
        encre: document.querySelector(`#${pfx}-couleur`).value,
        pastilles: getComputedStyle(champ.querySelector('.st-pastille')).filter,
        note: !champ.querySelector('.st-note').hidden && champ.querySelector('.st-note').getBoundingClientRect().height > 0
    };
}, { apercu, pfx });

const s = await ouvrirSonde({ largeur: 1500, hauteur: 1400 });
try {
    await s.identifier();

    // ── 1. LA FICHE D'UN PARCOURS ────────────────────────────────────────────
    console.log('\nLA FICHE DU PARCOURS, « En tableau »');
    await s.page.evaluate(async () => {
        try { localStorage.removeItem('mathbox-polycopie-mode'); } catch (e) { /* privé */ }
        const { makeStep, makePath } = await import('./js/core/path.js');
        const { politiquePerso } = await import('./js/core/mesExercices.js');
        const pp = await import('./js/ui/printParcours.js');
        pp.ouvrirFicheParcours(makePath('Essai', ['frac-egalite', 'frac-add', 'calc-add']
            .map((id, i) => makeStep(id, {}, { stepId: 'e' + i, nbItems: 6 })), politiquePerso()));
    });
    await dormir(3000);
    await s.doitExister('#pp-tableau', 'le menu « Présentation » de la fiche du parcours');
    await s.deplier('#pp-tableau');
    await s.page.selectOption('#pp-tableau', 'tableau');
    await dormir(1500);
    let m = await tableau(s.page, '#pp-apercu', 'pp');
    dire('toutes les rangées sont pleines', m.parRangee === '4', `cases par rangée : ${m.parRangee}`);
    dire('le tableau tient dans le bandeau', Math.abs(m.gauche) <= 1 && Math.abs(m.droite) <= 1,
        `${m.gauche} px à gauche, ${m.droite} px à droite`);
    dire('en noir et blanc, les pastilles sont grises et la note le dit',
        m.encre === 'nb' && m.pastilles === 'grayscale(1)' && m.note, `encre « ${m.encre} », ${m.pastilles}`);

    // LA FRACTION AU MILIEU DE SA CASE. On mesure la BOÎTE de la fraction : elle
    // dépasse l'encre de 0,5 mm en haut et 0,6 en bas, à peu près autant.
    const centre = await s.page.evaluate(() => {
        const a = document.querySelector('#pp-apercu');
        const cases = [...a.querySelectorAll('.fq-cellule')].map(c => c.getBoundingClientRect());
        const pxParMm = a.querySelector('.fq-page').getBoundingClientRect().width / 210;
        return [...a.querySelectorAll('.fq-page:not(.fq-page--sol) .fx-frac')].map(f => {
            const r = f.getBoundingClientRect();
            const milieu = (r.top + r.bottom) / 2;
            const c = cases.find(b => r.left >= b.left - 1 && r.right <= b.right + 1 && milieu > b.top && milieu < b.bottom);
            return c ? [(r.top - c.top) / pxParMm, (c.bottom - r.bottom) / pxParMm] : null;
        }).filter(Boolean);
    });
    const pire = Math.max(...centre.map(([h, b]) => Math.abs(h - b)));
    const serre = Math.min(...centre.flat());
    dire('la fraction est au milieu de sa case', centre.length >= 12 && pire <= 0.8 && serre >= 1,
        `${centre.length} fractions, écart haut/bas ${pire.toFixed(2)} mm au pire, ${serre.toFixed(2)} mm du trait au plus près`);

    await s.doitExister('[data-champ="pp-filet"] [data-valeur="orange"]', 'la pastille orange des traits');
    await s.page.click('[data-champ="pp-filet"] [data-valeur="orange"]');
    await dormir(700);
    const gris = (await tableau(s.page, '#pp-apercu', 'pp')).trait;
    await s.page.click('[data-champ="pp-filet"] .st-vers-couleur');
    await dormir(1300);
    m = await tableau(s.page, '#pp-apercu', 'pp');
    dire('« Imprimer en couleur » passe l\'impression en couleur', m.encre === 'couleur' && !m.note && m.pastilles === 'none');
    dire('et les traits orange SONT orange', m.trait === 'rgb(249, 146, 60)', `${gris} en noir et blanc → ${m.trait}`);

    // LA ROUE D'UN EXERCICE dit la même chose que la fenêtre.
    await s.page.selectOption('#pp-couleur', 'nb');
    await dormir(900);
    await s.doitExister('#pp-apercu [data-reglage]', 'la roue d\'un exercice dans l\'aperçu');
    await s.page.click('#pp-apercu [data-reglage]');
    await dormir(600);
    await s.doitExister('.pp-roue-panneau [data-champ="ppx-filet"] .st-note', 'la note d\'encre dans la roue');
    const roue = await s.page.evaluate(() => {
        const c = document.querySelector('.pp-roue-panneau [data-champ="ppx-filet"]');
        return { gris: c.classList.contains('st-champ--gris'), note: !c.querySelector('.st-note').hidden };
    });
    dire('la roue d\'un exercice a les pastilles grises et la note', roue.gris && roue.note);
    await s.page.keyboard.press('Escape');
    await s.page.mouse.click(5, 5);
    await dormir(300);

    // LES CHAMPS REMPLISSABLES SE VOIENT.
    await s.page.selectOption('#pp-couleur', 'couleur');
    await s.deplier('#pp-champs');
    await s.page.setChecked('#pp-champs', true);
    await dormir(1500);
    const champs = await s.page.evaluate(() => {
        const a = document.querySelector('#pp-apercu');
        const trous = [...a.querySelectorAll('.fx-trou--champ')];
        return { trous: trous.length, boites: a.querySelectorAll('.fx-champ').length,
            hautMin: Math.min(...trous.map(e => e.getBoundingClientRect().height)),
            cadre: trous.every(e => getComputedStyle(e).boxShadow !== 'none') };
    });
    dire('les champs remplissables se voient', champs.trous >= 6 && champs.hautMin >= 8 && champs.cadre && champs.boites >= 6,
        `${champs.trous} trous encadrés (le plus bas : ${champs.hautMin.toFixed(1)} px), ${champs.boites} boîtes de réponse`);
    await s.page.locator('#pp-apercu').screenshot({ path: 'tools/tmp/fiche-en-tableau-parcours.png' });
    await s.page.evaluate(() => document.querySelector('#print-parcours-modal')?.remove());

    // ── 2. LA FICHE D'UN EXERCICE SEUL ───────────────────────────────────────
    console.log('\nLA FICHE D\'UN EXERCICE, « En tableau »');
    await s.page.evaluate(async () => {
        try { localStorage.removeItem('mathbox-polycopie-mode'); } catch (e) { /* privé */ }
        const fr = await import('/js/ui/ficheRendu.js');
        fr.reglerModePolycopie('nb');
        const pq = await import('/js/ui/printQuestions.js');
        const ps = await import('/js/ui/printSheet.js');
        const { getExerciseById } = await import('/js/data/catalog.js');
        const e = getExerciseById('frac-egalite');
        pq.ouvrirFicheQuestions(e, { ...(e.params || {}) }, ps.chargerJsPDF);
    });
    await dormir(2500);
    await s.doitExister('#fq-tableau', 'le menu « Présentation » de la fiche d\'un exercice');
    await s.deplier('#fq-tableau');
    await s.page.selectOption('#fq-tableau', 'tableau');
    await dormir(1500);
    m = await tableau(s.page, '#fq-apercu', 'fq');
    dire('toutes les rangées sont pleines', !m.parRangee.includes(' '), `cases par rangée : ${m.parRangee}`);
    dire('le tableau tient dans le bandeau', Math.abs(m.gauche) <= 1 && Math.abs(m.droite) <= 1,
        `${m.gauche} px à gauche, ${m.droite} px à droite`);
    dire('en noir et blanc, les pastilles sont grises et la note le dit', m.pastilles === 'grayscale(1)' && m.note);
    await s.page.click('[data-champ="fq-filet"] .st-vers-couleur');
    await dormir(1200);
    m = await tableau(s.page, '#fq-apercu', 'fq');
    dire('« Imprimer en couleur » passe l\'impression en couleur', m.encre === 'couleur' && !m.note && m.pastilles === 'none');
    await s.page.locator('#fq-apercu').screenshot({ path: 'tools/tmp/fiche-en-tableau-exercice.png' });

    dire('aucune erreur de page, aucune fenêtre native', s.erreurs.length === 0 && s.fenetresNatives.length === 0,
        `${s.erreurs.length} erreur(s), ${s.fenetresNatives.length} fenêtre(s)`);
    if (s.erreurs.length) console.log(s.erreurs.slice(0, 3));
} finally { await s.fermer(); }

console.log(rates ? `\n${rates} MESURE(S) NE PASSE(NT) PAS.` : '\nTOUT PASSE.');
process.exit(rates ? 1 : 0);
