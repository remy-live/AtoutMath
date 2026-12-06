// LA RELATION DE CHASLES, JOUÉE — l'égalité, le pavage, les quatre lettres.
//
//   node tools/sondeVecteurs.mjs              (≈ 1 minute)
//
// RÉMY, 6 décembre : « As tu fais des exercices sur la relation de Chasles ? »
// puis l'exercice 69 de son manuel. `tests/vecteursPavage.test.mjs` garde le
// calcul ; il ne voit pas l'écran. Ici on mesure ce qui se joue à l'œil :
//
//   · que la FLÈCHE du vecteur soit au-dessus des lettres, et le « … » dessous ;
//   · que le pavage se lise (les lettres assez grandes) ET que les quatre
//     lettres à choisir restent dans l'écran d'un téléphone ;
//   · qu'une mauvaise lettre dise SA faute, et que la bonne soit comptée ;
//   · que le dessin de l'indice apparaisse.

import { ouvrirSonde } from './sonde.mjs';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

const ECRANS = [
    { nom: 'telephone', largeur: 390, hauteur: 844 },
    { nom: 'ordinateur', largeur: 1280, hauteur: 800 }
];
const CAS = [
    { exo: 'geo-vecteurs-calcul', marche: 'deux' },
    { exo: 'geo-vecteurs-calcul', marche: 'difference' },
    { exo: 'geo-vecteurs-calcul', marche: 'nul' },
    { exo: 'geo-vecteurs-calcul', marche: 'trou' },
    { exo: 'geo-vecteurs-calcul', marche: 'decomposer' },
    { exo: 'geo-vecteurs-calcul', marche: 'figure' },
    { exo: 'geo-vecteurs-chasles', marche: 'chasles' },
    { exo: 'geo-vecteurs-chasles', marche: 'somme' },
    { exo: 'geo-vecteurs-chasles', marche: 'debut' },
    { exo: 'geo-vecteurs-chasles', marche: 'difference' },
    { exo: 'geo-vecteurs-multiples', marche: 'multiple' },
    { exo: 'geo-vecteurs-multiples', marche: 'combinaison' }
];

for (const ecran of ECRANS) {
    console.log(`\n${ecran.nom.toUpperCase()} — ${ecran.largeur} × ${ecran.hauteur}`);
    const s = await ouvrirSonde({ largeur: ecran.largeur, hauteur: ecran.hauteur });
    // `photo` découpe la page entière : on l'ouvre à la taille de l'écran mesuré.
    await s.identifier();
    for (const c of CAS) {
        const raté = await s.ouvrirExercice(c.exo, { marches: [c.marche] }, { questions: 3 });
        if (raté) { dire(`${c.marche} s'ouvre`, false, raté); continue; }
        await s.doitExister('.vp-egalite', 'l\'égalité');
        // LES EXERCICES CLASSIQUES N'ONT PAS DE PAVAGE : seule la marche du
        // parallélogramme pose une figure, et pas à chaque question.
        const classique = c.exo === 'geo-vecteurs-calcul';
        if (!classique) await s.doitExister('.vp-figure svg', 'le pavage');
        await s.doitExister('.prio-btn', 'les lettres à choisir');
        const m = await s.page.evaluate(() => {
            const b = (el) => { const r = el.getBoundingClientRect(); return { l: r.width, h: r.height, haut: r.top, bas: r.bottom, g: r.left, d: r.right }; };
            const vec = document.querySelector('.vp-vec');
            const avant = getComputedStyle(vec, '::before');
            const svg = document.querySelector('.vp-figure svg');
            const lettre = svg && svg.querySelector('text');
            const btns = [...document.querySelectorAll('.prio-btn')].map(b);
            const r = window.__sondeRunner;
            const item = r && r.session && r.session.item;
            return {
                egalite: document.querySelector('.vp-egalite').textContent.replace(/\s+/g, ' ').trim(),
                fleche: avant.borderTopWidth, flecheH: vec.getBoundingClientRect().height,
                pavage: svg ? b(svg) : null, lettrePx: lettre ? lettre.getBoundingClientRect().height : 0,
                correct: r ? r.session.correctCount : -1,
                btns, hauteurEcran: innerHeight, largeurEcran: innerWidth,
                deborde: document.documentElement.scrollWidth > innerWidth + 1,
                reponse: item ? item.answer : null
            };
        });
        dire(`${c.marche} : « ${m.egalite} » — flèche posée`, m.fleche === '2px', `trait ${m.fleche}`);
        if (m.pavage) dire(`${c.marche} : ${classique ? 'figure' : 'pavage'} lisible`, m.pavage.l >= 220 && m.lettrePx >= 9,
            `${Math.round(m.pavage.l)} × ${Math.round(m.pavage.h)} px, lettres ${m.lettrePx.toFixed(1)} px`);
        const basMax = Math.max(...m.btns.map(x => x.bas));
        dire(`${c.marche} : les lettres à choisir dans l'écran`, m.btns.length >= 2 && m.btns.length <= 4 && basMax <= m.hauteurEcran && !m.deborde,
            `${m.btns.length} boutons, bas ${Math.round(basMax)} / ${m.hauteurEcran}, déborde : ${m.deborde}`);
        if (['somme', 'deux', 'figure'].includes(c.marche) && ecran.nom === 'telephone') await s.photo('#game-container, body', `tools/tmp/vp-${ecran.nom}-${c.marche}.png`).catch(() => {});
        // LA BONNE RÉPONSE EST COMPTÉE.
        await s.page.evaluate((rep) => {
            [...document.querySelectorAll('.prio-btn')].find(x => x.dataset.val === rep).click();
        }, m.reponse);
        await s.page.waitForTimeout(1600);
        const apres = await s.page.evaluate(() => window.__sondeRunner.session.correctCount);
        dire(`${c.marche} : la bonne réponse ${m.reponse} est comptée`, apres === m.correct + 1, `${m.correct} → ${apres}`);
        const suivante = await s.page.evaluate(() => {
            const r = window.__sondeRunner;
            const it = r && r.session && r.session.item;
            return it ? it.answer : null;
        });
        m.reponse = suivante;
        // L'INDICE DESSINÉ.
        const indice = await s.page.evaluate(() => {
            const b = document.querySelector('[data-hint]');
            if (!b) return 'pas de bouton';
            b.click();
            return 'ok';
        });
        await s.page.waitForTimeout(500);
        const dessin = await s.page.evaluate(() => {
            const d = document.querySelector('.hint-schema svg');
            return d ? Math.round(d.getBoundingClientRect().width) : 0;
        });
        if (indice === 'ok' && c.marche !== 'figure') dire(`${c.marche} : l'indice est dessiné`, dessin >= 200, `${dessin} px`);
        // UNE MAUVAISE LETTRE, PUIS LA BONNE.
        const faux = await s.page.evaluate((rep) => {
            const b = [...document.querySelectorAll('.prio-btn')].find(x => x.dataset.val !== rep);
            b.click();
            return b.dataset.val;
        }, m.reponse);
        await s.page.waitForTimeout(700);
        const retour = await s.page.evaluate(() => document.body.innerText);
        dire(`${c.marche} : la mauvaise lettre ${faux} dit sa faute`,
            /Tu |Chasles|retourne|sens|lettre|signe|coefficient|bout/i.test(retour));
        if (c.marche === 'combinaison' && ecran.nom === 'ordinateur') await s.photo('.hint-schema', `tools/tmp/vp-${ecran.nom}-indice.png`).catch(() => {});
    }
    dire('aucune fenêtre native ni erreur de page', s.erreurs.length === 0 && s.fenetresNatives.length === 0,
        [...s.erreurs, ...s.fenetresNatives].join(' | ').slice(0, 300));
    await s.fermer();
}

console.log(ratés ? `\n${ratés} exigence(s) non tenue(s).` : '\nTout tient.');
process.exit(ratés ? 1 : 0);
