// L'ONGLET « APERÇU » DES RÉGLAGES D'UNE ÉTAPE : OÙ L'ON EN EST, ET LA VRAIE QUESTION.
//
// Rémy, remarque 158 : « je trouverais cela bien que dans l'aperçu, on voie où
// on en est et que ça montre le bon aperçu avec la bonne question », puis,
// devant trois maquettes : « Maquette A sans hésitation ».
//
// Son cas, tel quel : Pythagore, seize questions, marches 1 à 4, « Je
// définis » ; la marche 3 garde la frise de départ (2, 4, 4, clavier), la 4 est
// passée au clavier par le modèle. Puis l'onglet « Aperçu », et l'on avance
// d'une question à la fois, comme lui. À chaque rang on lit :
//   · la ligne « Question n sur 16 · marche », et la colonne fléchée ;
//   · ce que le JEU pose : sa consigne (donc sa marche) et sa forme — combien
//     de propositions, ou le pavé ;
//   · si les propositions se VOIENT dans le cadre (au téléphone, avant, elles
//     étaient coupées sous la figure).
//
// Usage : node tools/apercuEtape.mjs            (390 px, au doigt)
//         LARGEUR=1100 node tools/apercuEtape.mjs
// Les photos : tools/tmp/apercu-etape-<largeur>-q<n>.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const LARGEUR = Number(process.env.LARGEUR || 390);
let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur: LARGEUR, hauteur: LARGEUR < 768 ? 844 : 900 });

/** Ce que montre l'onglet : la ligne, la colonne fléchée, et le jeu. */
const lire = () => s.page.evaluate(async () => {
    const { NIVEAUX } = await import('./js/core/pythagore.js');
    const toile = document.querySelector('.re-apercu-toile');
    const cadre = document.querySelector('.re-apercu-cadre');
    const ligne = ((document.querySelector('[data-rang-apercu]') || {}).textContent || '').replace(/\s+/g, ' ').trim();
    const ici = document.querySelector('[data-ou] [data-ou-q][aria-current="true"]');
    const colonnes = [...document.querySelectorAll('[data-ou] [data-ou-q]')];
    const consigne = ((toile && toile.querySelector('[data-consigne]')) || {}).textContent || '';
    const niveau = NIVEAUX.find(n => n.consigne === consigne.trim());
    // SE VOIT-ELLE ? Dans le cadre, et c'est bien elle au centre : une
    // proposition rognée par son conteneur a une boîte, mais rien à l'écran.
    const bc = cadre ? cadre.getBoundingClientRect() : null;
    const seVoit = (el) => {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height || !bc) return false;
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        if (x < bc.left || x > bc.right || y < bc.top || y > bc.bottom) return false;
        const qui = document.elementFromPoint(x, y);
        return !!qui && (qui === el || el.contains(qui));
    };
    const choix = toile ? [...toile.querySelectorAll('.py-choix-btn')] : [];
    const visibles = choix.filter(b => b.getBoundingClientRect().width > 2);
    const pave = toile ? [...toile.querySelectorAll('.pav-tactile, .py-saisie, [data-egalite]')]
        .some(e => e.getBoundingClientRect().width > 2) : false;
    return {
        ligne, rang: Number((/Question (\d+)/.exec(ligne) || [])[1]) || null,
        grille: colonnes.length, fleche: ici ? Number(ici.dataset.ouQ) : null,
        attendue: ici ? (ici.dataset.cle || '') : null,
        marche: niveau ? niveau.id : null,
        forme: visibles.length ? String(visibles.length) : (pave ? 'k' : '-'),
        vues: visibles.filter(seVoit).length
    };
});

try {
    await s.identifier();
    await s.poserParcours([['geo-pythagore', { nbItems: 16 }]]);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape Pythagore');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.doitExister('[data-apercu]', 'le bloc « Comment l\'élève répond »');
    const CASE = 'input[type="checkbox"][data-param="marches"]';
    for (const c of await s.page.$$eval(CASE, cs => cs.map(x => ({ v: x.value, on: x.checked })))) {
        if (['1', '2', '3', '4'].includes(c.v) !== c.on) {
            await s.page.locator(`label:has(${CASE}[value="${c.v}"])`).first().click();
            await dormir(150);
        }
    }
    // SEIZE QUESTIONS, À LA MAIN : depuis la remarque 160, les six marches
    // d'office en ouvrent 24 (quatre chacune), et le nombre ne redescend pas
    // tout seul quand on en décoche.
    await s.page.fill('#cfg-nbitems', '16');
    await s.page.locator('#cfg-nbitems').dispatchEvent('change');
    await dormir(800);
    for (let k = 0; k < 3; k++) {
        await s.page.locator('[data-apercu] .cfg-prog[data-prog="defini"]').first().click();
        await dormir(500);
        const rep = await s.page.$eval('[data-param="repartition"]', e => e.value);
        console.log(`   essai ${k + 1} de « Je définis » : ${rep}`);
        if (rep !== 'auto') break;
    }
    // LE PREMIER CLIC SUFFIT — remarque 160 : il se perdait après la saisie
    // du nombre de questions.
    console.log('   réglé :', JSON.stringify(await s.page.evaluate(() => ({ nb: document.querySelector('#cfg-nbitems').value,
        rep: document.querySelector('[data-param="repartition"]').value, progs: document.querySelectorAll('[data-apercu] .cfg-prog').length,
        ici: (document.querySelector('[data-apercu] .cfg-prog--ici') || {}).textContent,
        bandes: [...document.querySelectorAll('[data-apercu] .cfg-g-marche')].map(b => b.textContent.replace(/\s+/g, ' ').trim() + (b.dataset.choisirMarche ? ' ↺' : '')) }))));
    // LA 4 AU CLAVIER, par le modèle, comme Rémy (remarque 157).
    await s.doitEtreUnique('[data-apercu] [data-choisir-marche="4"]');
    await s.page.locator('[data-apercu] [data-choisir-marche="4"]').click();
    await dormir(300);
    await s.page.locator('[data-apercu] summary.cfg-modeles-btn').click();
    await dormir(150);
    await s.page.locator('[data-apercu] [data-modele="k"]').click();
    await dormir(400);
    console.log('   frises :', await s.page.$eval('[data-param="frisesMarches"]', e => e.value).catch(() => '?'));

    console.log(`\n── L'ONGLET « APERÇU », ${LARGEUR} px ──`);
    await s.doitEtreUnique('.re-onglet[data-vue="apercu"]');
    await s.page.locator('.re-onglet[data-vue="apercu"]').click();
    await dormir(1500);

    const vus = [];
    for (let k = 0; k < 16; k++) {
        const v = await lire();
        vus.push(v);
        console.log(`   ${String(k + 1).padStart(2)} · ${v.ligne.padEnd(46)} · flèche ${v.fleche ?? '—'} (${v.attendue || '·'})`
            + ` · jeu : marche ${v.marche ?? '?'}, ${v.forme}${v.forme !== '-' && v.forme !== 'k' ? ` (${v.vues} vue(s))` : ''}`);
        if ([9, 10, 13].includes(k + 1)) {
            await s.page.screenshot({ path: `tools/tmp/apercu-etape-${LARGEUR}-q${k + 1}.png` });
        }
        await s.page.locator('[data-rejouer]').click();
        await dormir(1300);
    }

    dire(vus.every(v => v.grille === 16), 'la grille de l\'étape est en tête, une colonne par question',
        `${vus[0].grille} colonne(s)`);
    dire(vus.every((v, k) => v.rang === k + 1 && v.fleche === k + 1),
        '« Question suivante » avance d\'UNE question, et la flèche la suit', vus.map(v => `${v.rang}/${v.fleche}`).join(' '));
    const marcheAttendue = (r) => Math.ceil(r / 4);
    dire(vus.every((v, k) => v.marche === marcheAttendue(k + 1)), 'le jeu pose la question de la marche annoncée',
        vus.map(v => v.marche).join(' '));
    const formes = vus.map(v => v.forme).join('');
    dire(formes === '--------244kkkkk', 'la forme est celle de la frise, rang par rang', formes);
    dire(vus.every(v => v.attendue === null || v.attendue === '' || v.attendue === v.forme),
        'la colonne fléchée et le jeu disent la même forme');
    const qcm = vus.filter(v => /^\d$/.test(v.forme));
    dire(qcm.length > 0 && qcm.every(v => v.vues === Number(v.forme)), 'toutes les propositions se voient dans le cadre',
        qcm.map(v => `${v.vues}/${v.forme}`).join(' '));

    // TOUCHER UNE COLONNE Y VA ; « ‹ » RECULE.
    if (vus[0].grille) {
        await s.page.locator('[data-ou] [data-ou-q="13"]').click();
        await dormir(1300);
        const t = await lire();
        dire(t.rang === 13 && t.marche === 4 && t.forme === 'k', 'toucher la colonne 13 montre la marche 4, au pavé',
            `${t.ligne} · ${t.forme}`);
        await s.doitEtreUnique('[data-precedente]');
        await s.page.locator('[data-precedente]').click();
        await dormir(1300);
        const p = await lire();
        dire(p.rang === 12 && p.marche === 3 && p.forme === 'k', '« ‹ » revient à la 12, marche 3, au pavé', `${p.ligne} · ${p.forme}`);
        await s.page.locator('[data-ou] [data-ou-marche="3"]').click();
        await dormir(1300);
        const m = await lire();
        dire(m.rang === 9 && m.forme === '2', 'toucher la bande de la marche 3 va à sa première question', `${m.ligne} · ${m.forme}`);
    }
    dire(s.erreurs.length === 0 && s.fenetresNatives.length === 0, 'aucune erreur de page, aucune fenêtre native',
        [...s.erreurs, ...s.fenetresNatives].join(' | '));
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nL\'APERÇU DIT OÙ L\'ON EN EST : TOUT EST VERT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);
