// LA ROUE D'UN EXERCICE ET LE QCM, DANS LA FICHE DU PARCOURS.
//
// Rémy, 1er décembre, capture de la roue de « Histoires d'Argent » :
//   « c'est bizarre la partie droite avec le bareme et cette zone centrale
//     scrollable »
//   « quand tu mets proposer les réponses (donc un qcm), parfois, les réponses
//     se chevauchent (du coup mettre sur deux ligne) et aussi tu laisses les
//     pointillés qui servaient auparavant à écrire la réponse »
//
//   node tools/sondeRoueEtQcm.mjs [exercice …]
//
// Elle ouvre la fiche d'un parcours en tableau zébré dans une fenêtre BASSE
// (730 px, celle de sa capture), ouvre la roue d'un exercice et compte les
// zones qui défilent dedans ; puis coche « Proposer les réponses » et regarde,
// réponse par réponse, si l'une sort de sa case ou en recouvre une autre, et
// s'il reste un pointillé de réponse sous un QCM.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const IDS = process.argv.slice(2).filter(a => !a.startsWith('--'));
// Les trois exercices de sa capture : La Chasse aux Zéros, Compter l'Argent, Histoires d'Argent.
const EXOS = IDS.length ? IDS : ['num-zeros', 'num-argent', 'num-argent-problemes'];
let rates = 0;
const dire = (quoi, ok, detail = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '✔' : '✘'} ${quoi}${detail ? ' — ' + detail : ''}`);
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 730 });
try {
    await s.identifier();
    await s.page.evaluate(async (ids) => {
        try { localStorage.removeItem('mathbox-polycopie-mode'); } catch (e) { /* privé */ }
        const { makeStep, makePath } = await import('./js/core/path.js');
        const { politiquePerso } = await import('./js/core/mesExercices.js');
        const pp = await import('./js/ui/printParcours.js');
        pp.ouvrirFicheParcours(makePath('Essai', ids.map((id, i) => makeStep(id, {}, { stepId: 'e' + i, nbItems: 6 })), politiquePerso()));
    }, EXOS);
    await dormir(3000);
    await s.deplier('#pp-tableau');
    await s.page.selectOption('#pp-tableau', 'zebre');
    await dormir(1200);

    // ── LA ROUE ──────────────────────────────────────────────────────────────
    console.log('\nLA ROUE D\'UN EXERCICE, fenêtre de 730 px de haut');
    await s.doitExister('#pp-apercu [data-reglage]', 'la roue d\'un exercice dans l\'aperçu');
    const roues = await s.page.$$('#pp-apercu [data-reglage]');
    await roues[roues.length - 1].click();
    await dormir(700);
    await s.doitExister('.pp-roue-panneau', 'le panneau de la roue');
    const roue = await s.page.evaluate(() => {
        const p = document.querySelector('.pp-roue-panneau');
        const r = (e) => e.getBoundingClientRect();
        const defilent = [...p.querySelectorAll('*')].filter(e => {
            const st = getComputedStyle(e);
            return /auto|scroll/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 1;
        }).map(e => `${e.className.split(' ')[0]} (${e.clientHeight} px pour ${e.scrollHeight})`);
        const ordre = [...p.children].map(e => (e.matches('[data-r-bareme]') ? 'Barème'
            : e.className.includes('pp-roue-contenu') ? (e.querySelector('.pp-roue-sous-titre') || {}).textContent
                : (e.textContent || '').trim().split(/\s{2,}|\n/)[0].slice(0, 22)));
        const bareme = p.querySelector('[data-r-bareme]');
        const bas = p.querySelector('.pp-roue-autres');
        return { defilent, ordre, baremeVu: r(bareme).height > 0,
            interro: document.querySelector('#pp-interro, [id$="interro"]')?.checked,
            hauteur: Math.round(r(p).height), contenu: p.scrollHeight,
            basVisible: r(bas).bottom <= r(p).bottom + 1 && r(bas).top >= r(p).top,
            dansEcran: r(p).top >= 0 && r(p).bottom <= innerHeight + 1,
            filet: /filet/i.test(p.textContent) };
    });
    dire('aucune zone ne défile À L\'INTÉRIEUR du panneau', roue.defilent.length === 0, roue.defilent.join(' ; ') || `le panneau fait ${roue.hauteur} px pour ${roue.contenu} de contenu, et c'est lui qui défile`);
    dire('le panneau tient dans l\'écran', roue.dansEcran);
    dire('« Autres questions » reste visible en bas', roue.basVisible);
    dire('hors du mode interrogation, le barème ne se montre pas', !roue.baremeVu);
    dire('le barème est rangé avec Questions et Colonnes', roue.ordre.indexOf('Barème') === 3, roue.ordre.join(' › '));
    dire('le mot « filet » n\'y est plus', !roue.filet);
    await s.page.screenshot({ path: 'tools/tmp/roue-apres.png' });
    await s.page.keyboard.press('Escape');
    await s.page.mouse.click(5, 5);
    await dormir(300);

    // ── LE QCM ───────────────────────────────────────────────────────────────
    console.log('\nLE QCM : « Proposer les réponses »');
    await s.doitExister('#pp-choix', 'la case « Proposer les réponses »');
    await s.deplier('#pp-choix');
    await s.page.setChecked('#pp-choix', true);
    await dormir(1800);
    const qcm = await s.page.evaluate(() => {
        const a = document.querySelector('#pp-apercu');
        const r = (e) => e.getBoundingClientRect();
        const cases = [...a.querySelectorAll('.fq-page:not(.fq-page--sol) .fq-cellule')].map(r);
        const choix = [...a.querySelectorAll('.fq-page:not(.fq-page--sol) .fq-choix')].map(r);
        const dans = (b) => cases.find(c => (b.left + 2) >= c.left && (b.left + 2) <= c.right && (b.top + b.bottom) / 2 > c.top && (b.top + b.bottom) / 2 < c.bottom);
        let sortent = 0, pire = 0, seChevauchent = 0;
        choix.forEach((b, i) => {
            const c = dans(b);
            if (c && b.right > c.right + 1) { sortent++; pire = Math.max(pire, b.right - c.right); }
            choix.forEach((d, j) => { if (j > i && b.left < d.right - 1 && d.left < b.right - 1 && b.top < d.bottom - 1 && d.top < b.bottom - 1) seChevauchent++; });
        });
        // Un pointillé de réponse dans une case qui porte des réponses à cocher.
        const pointilles = [...a.querySelectorAll('.fq-page:not(.fq-page--sol) .fq-reponse')].map(r)
            .filter(p => { const c = dans(p); return c && choix.some(b => dans(b) === c); }).length;
        const lignes = new Set(); cases.forEach((c) => { const n = choix.filter(b => dans(b) === c).map(b => Math.round(b.top)); if (n.length) lignes.add(new Set(n).size); });
        return { cases: cases.length, choix: choix.length, sortent, pire: Math.round(pire), seChevauchent, pointilles, lignes: [...lignes].sort().join(', ') };
    });
    dire('des réponses sont proposées', qcm.choix > 0, `${qcm.choix} réponses dans ${qcm.cases} cases, sur ${qcm.lignes} ligne(s) selon la case`);
    dire('aucune réponse ne sort de sa case', qcm.sortent === 0, qcm.sortent ? `${qcm.sortent} sortent, de ${qcm.pire} px au pire` : '');
    dire('aucune réponse n\'en recouvre une autre', qcm.seChevauchent === 0, `${qcm.seChevauchent}`);
    dire('plus de pointillé de réponse sous un QCM', qcm.pointilles === 0, `${qcm.pointilles}`);
    await s.page.locator('#pp-apercu').screenshot({ path: 'tools/tmp/qcm-apres.png' });
    dire('aucune erreur de page, aucune fenêtre native', s.erreurs.length === 0 && s.fenetresNatives.length === 0);
    if (s.erreurs.length) console.log(s.erreurs.slice(0, 3));
} finally { await s.fermer(); }
console.log(rates ? `\n${rates} MESURE(S) NE PASSE(NT) PAS.` : '\nTOUT PASSE.');
process.exit(rates ? 1 : 0);
