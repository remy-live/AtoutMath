// LE CHAT GÉOMÈTRE — la scène bouge-t-elle quand on lance le programme ?
//
//   node tools/sondeChatGeometre.mjs
//
// Rémy, 2 décembre : « tu peux revoir le chat géométre, faire des carreaux plus
// grand et un carreau c'est soit un pas, soit 10 pas et vérifié que c'est bon,
// là j'ai l'impression que le dessin change quand je lance le programme ».
//
// POUR CHAQUE FIGURE, on ouvre l'exercice sur elle seule, on lit la scène (ce
// que vaut un carreau, combien de pixels il mesure), on clique « ⚑ Lancer »
// comme un élève — avec ce qui est déjà posé dans l'atelier —, et on relit.
//
// CE QU'ELLE A MESURÉ AVANT LA CORRECTION, sur les douze figures d'alors :
// la scène changeait de taille au lancement sur TOUTES (14,4 px par carreau,
// puis 14,7) ; sur « L'angle droit », un carreau passait de 10 pas à 20 ; et
// un carreau mesurait de 13,0 à 18,6 px.
//
// Puis la même chose au carreau d'UN pas, et sur quatre autres écrans — une
// mesure qui ne regarde qu'un ordinateur de bureau ne dit rien de la tablette
// d'un élève.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import '../tests/helpers.mjs';
import { NIVEAUX_SCRATCH } from '../js/core/generators/scratch.js';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

/** Le mode d'emploi, s'il est ouvert : ce qu'on y voit. */
const emploi = (s) => s.page.evaluate(() => {
    // LA FENÊTRE DU STYLO PORTE LA MÊME LISTE : c'est son bouton qui les
    // distingue. Lue par sa classe seule, elle passait pour le mode d'emploi.
    const ok = document.querySelector('[data-emploi-ok]');
    const liste = ok && ok.parentElement.querySelector('.sc-emploi-liste');
    if (!liste || liste.getBoundingClientRect().height === 0) return null;
    const premier = liste.querySelector('.sc-emploi-geste').getBoundingClientRect();
    return {
        gestes: [...liste.querySelectorAll('.sc-emploi-texte b')].map((b) => b.textContent),
        pieces: liste.querySelectorAll('.sc-emploi-piece svg').length,
        premierVisible: premier.top >= 0 && premier.bottom <= innerHeight
    };
});

/** Ouvre une figure, lit la scène, lance, relit. */
async function passer(s, niveau, reglages = {}, photo = '') {
    await s.ouvrirExercice('geo-chat-geometre', { marches: [niveau.marche], ...reglages }, { questions: 1 });
    await dormir(500);
    // LE MODE D'EMPLOI S'OUVRE SEUL LA PREMIÈRE FOIS, et il couvre l'écran : on
    // le ferme comme le fait un élève. La sonde le retient, pour vérifier plus
    // bas qu'il ne s'est ouvert qu'une fois.
    const vu = await emploi(s);
    if (vu) {
        passer.emplois.push({ id: niveau.id, ...vu });
        if (photo) await s.page.screenshot({ path: 'tools/tmp/chat-mode-emploi.png' });
        await s.page.click('[data-emploi-ok]');
        await dormir(300);
    }
    // LE STYLO S'EXPLIQUE SEUL LA PREMIÈRE FOIS QU'UNE FIGURE S'EN SERT —
    // Rémy, 3 décembre : « et explique le lever de stylo ». On le ferme comme
    // un élève, et l'on retient où il s'est ouvert.
    const stylo = await s.page.evaluate(() => {
        const b = document.querySelector('[data-stylo-ok]');
        return b && b.getBoundingClientRect().height > 0
            ? { svg: !!document.querySelector('.sc-stylo-dessin'), pieces: document.querySelectorAll('.sc-emploi-liste .sc-emploi-piece').length }
            : null;
    });
    if (stylo) {
        passer.stylos.push({ id: niveau.id, ...stylo });
        if (photo) await s.page.screenshot({ path: 'tools/tmp/chat-stylo.png' });
        await s.page.click('[data-stylo-ok]');
        await dormir(300);
    }
    const mesure = () => s.page.evaluate(() => {
        const c = document.querySelector('#game-layer .sc-canvas');
        return c && c.mesure ? c.mesure() : null;
    });
    const avant = await mesure();
    if (!avant) return null;
    if (photo) await s.page.locator('#game-layer .sc-scene').screenshot({ path: `tools/tmp/${photo}-avant.png` });
    await s.doitExister('#game-layer [data-run]', 'le bouton « Lancer »');
    await s.page.click('#game-layer [data-run]');
    let apres = null;
    for (let i = 0; i < 80; i++) { await dormir(100); apres = await mesure(); if (apres && !apres.enCours && i > 3) break; }
    if (photo) await s.page.locator('#game-layer .sc-scene').screenshot({ path: `tools/tmp/${photo}-apres.png` });
    return { id: niveau.id, avant, apres };
}
passer.emplois = [];
passer.stylos = [];
/** Le rang d'une figure dans la progression, par son identifiant : l'ordre change quand on en ajoute. */
const rang = (id) => NIVEAUX_SCRATCH.findIndex((n) => n.id === id);
/**
 * LES CASES SONT-ELLES CARRÉES ? Rémy, 2 décembre : « attention a ce que les
 * case soit carré pas des rectangles ». Un carreau n'a qu'UN nombre de pixels
 * pour ses deux côtés — mais une toile étirée par le style, sans être
 * redessinée, en fait un rectangle quand même. On compare donc la taille
 * DESSINÉE à la taille À L'ÉCRAN, avant et après « Lancer ».
 */
const carrees = (l) => [l.avant, l.apres].every((m) =>
    m.aLEcran[0] === m.largeur && m.aLEcran[1] === m.hauteur && Number.isInteger(m.pixelsParCarreau));
const aBouge = (l) => l.apres.carreau !== l.avant.carreau || l.apres.pixelsParCarreau !== l.avant.pixelsParCarreau
    || l.apres.largeur !== l.avant.largeur || l.apres.hauteur !== l.avant.hauteur;

// ── SUR UN ORDINATEUR, LES DIX-SEPT FIGURES ────────────────────────────────
let s = await ouvrirSonde({ largeur: 1100, hauteur: 900 });
const lignes = [];
try {
    await s.identifier();
    for (const [i, niveau] of NIVEAUX_SCRATCH.entries()) {
        const l = await passer(s, niveau, {}, `chat-${String(i + 1).padStart(2, '0')}`);
        if (!l) { exiger(false, `figure ${i + 1} : la scène se lit`); continue; }
        lignes.push(l);
        console.log(`  ${String(i + 1).padStart(2)} ${l.id.padEnd(13)} 1 carreau = ${String(l.avant.carreau).padStart(2)} pas, ${String(l.avant.pixelsParCarreau).padStart(2)} px`
            + ` (${l.avant.colonnes} × ${l.avant.rangees} carreaux dans ${l.avant.largeur} × ${l.avant.hauteur})`
            + ` → après « Lancer » : ${String(l.apres.carreau).padStart(2)} pas, ${String(l.apres.pixelsParCarreau).padStart(2)} px`
            + `${aBouge(l) ? '   ← LA SCÈNE A CHANGÉ' : ''}${l.apres.sorti ? '   (le chat sort de la feuille)' : ''}`);
    }
    console.log('');
    exiger(lignes.length === NIVEAUX_SCRATCH.length, `les ${NIVEAUX_SCRATCH.length} figures s'ouvrent`);

    // ── « EXPLIQUER COMMENT ON MANIPULE LES BLOCS » ──────────────────────────
    const e0 = passer.emplois[0];
    exiger(passer.emplois.length === 1 && e0.id === 'trait',
        'le mode d\'emploi s\'ouvre seul sur la première figure, et une seule fois',
        passer.emplois.map((e) => e.id).join(', ') || '(jamais)');
    exiger(!!e0 && e0.gestes.length === 6 && e0.pieces === 4 && e0.premierVisible,
        'six gestes, quatre vraies pièces, et le premier geste est sous les yeux à l\'ouverture',
        e0 ? e0.gestes.join(' · ') : '');
    // ── LE STYLO, EXPLIQUÉ UNE FOIS ─────────────────────────────────────────
    const s0 = passer.stylos[0];
    exiger(passer.stylos.length === 1 && s0.id === 'trait-coupe',
        'la fenêtre « Le stylo du chat » s\'ouvre seule sur la première figure à stylo, et une seule fois',
        passer.stylos.map((e) => e.id).join(', ') || '(jamais)');
    exiger(!!s0 && s0.svg && s0.pieces === 2, 'elle montre le trait coupé, et les deux vraies pièces du stylo',
        s0 ? `dessin ${s0.svg}, ${s0.pieces} pièce(s)` : '');

    // ── PLUS DE « VALIDER » : « LANCER » JUGE ───────────────────────────────
    //
    // Rémy, 3 décembre : « enlève le bouton valider pour le chat géomètre. Si
    // le chat fait le bon parcours, un message pour dire que c'est bon et on
    // passe à la question suivante. » Sur la première figure, le bloc posé dit
    // 30 pour un trait de 6 carreaux : on lance tel quel, puis le bon programme.
    await s.ouvrirExercice('geo-chat-geometre', { marches: ['1', '13'] }, { questions: 2 });
    await dormir(500);
    const lireScene = () => s.page.evaluate(() => document.querySelector('#game-layer .sc-canvas').mesure());
    const verdict = () => s.page.evaluate(() => {
        const v = document.querySelector('#game-layer [data-verdict]');
        return v ? { texte: v.textContent.trim(), genre: v.dataset.genre || '' } : null;
    });
    const titre = () => s.page.evaluate(() => (document.querySelector('#game-layer .sc-titre') || {}).textContent || '');
    exiger(!(await s.page.evaluate(() => !!document.querySelector('#game-layer [data-valider]'))), 'il n\'y a plus de bouton « Valider »');
    const tranquille = await lireScene();
    await s.page.click('#game-layer [data-run]');
    let v1 = null;
    for (let i = 0; i < 40 && !(v1 && v1.texte); i++) { await dormir(150); v1 = await verdict(); }
    const sousLeVerdict = await lireScene();
    await s.page.screenshot({ path: 'tools/tmp/chat-pas-encore.png' });
    exiger(!!v1 && v1.genre === 'pas-encore' && /^Pas encore : .*trop PETITE.*Compte les carreaux/.test(v1.texte),
        'un trait de 3 carreaux pour 6, lancé : « Pas encore », et la phrase dit de compter', v1 ? v1.texte : '(rien)');
    exiger(await titre() === 'Un seul trait', 'un lancer faux ne fait pas passer à la figure suivante');
    exiger(sousLeVerdict.pixelsParCarreau === tranquille.pixelsParCarreau && sousLeVerdict.hauteur === tranquille.hauteur
        && sousLeVerdict.aLEcran[0] === sousLeVerdict.largeur && sousLeVerdict.aLEcran[1] === sousLeVerdict.hauteur,
        'la phrase sur la feuille ne change pas la scène, et la toile n\'est pas étirée',
        `dessinée ${sousLeVerdict.largeur} × ${sousLeVerdict.hauteur}, à l'écran ${sousLeVerdict.aLEcran.join(' × ')}, ${sousLeVerdict.pixelsParCarreau} px par carreau (avant : ${tranquille.pixelsParCarreau})`);
    const surLaCarte = await s.page.evaluate(() => [...document.querySelectorAll('button')]
        .some((x) => /J'ai compris/.test(x.textContent) && x.getBoundingClientRect().height > 0));
    exiger(!surLaCarte, 'un lancer faux n\'ouvre aucune carte d\'erreur : on corrige et l\'on relance');
    // LE BON PROGRAMME, posé dans l'atelier (voir `poserLeProgramme`), puis lancé.
    await s.page.evaluate(() => window.__sondeRunner.handle.poserLeProgramme(window.__sondeRunner.session.current.meta.modele));
    exiger(!(await verdict()).texte, 'retoucher le programme efface la phrase d\'avant');
    await s.page.click('#game-layer [data-run]');
    let v2 = null;
    for (let i = 0; i < 40 && !(v2 && v2.genre === 'bon'); i++) { await dormir(150); v2 = await verdict(); }
    await s.page.screenshot({ path: 'tools/tmp/chat-c-est-bon.png' });
    exiger(!!v2 && v2.genre === 'bon' && /C'est bon/.test(v2.texte), 'le bon parcours : « C\'est bon », sur la feuille', v2 ? v2.texte : '');
    let suivante = '';
    for (let i = 0; i < 40; i++) { await dormir(200); suivante = await titre(); if (suivante !== 'Un seul trait') break; }
    exiger(suivante === 'À toi de poser le bloc', 'et l\'on passe tout seul à la figure suivante', suivante);

    await s.cliquer('#game-layer [data-emploi]', 'le bouton « Comment faire »');
    await dormir(400);
    const rouvert = await emploi(s);
    exiger(!!rouvert && rouvert.gestes.length === 6, 'et « Comment faire » le rouvre quand on veut');
    await s.page.click('[data-emploi-ok]');
    await dormir(300);
    exiger(!(await emploi(s)), '« J\'ai compris » le referme');
    exiger(lignes.every((l) => l.avant.carreau === 10), 'un carreau vaut 10 pas, sur chaque figure',
        lignes.filter((l) => l.avant.carreau !== 10).map((l) => `${l.id} : ${l.avant.carreau}`).join(', '));
    exiger(lignes.every((l) => !aBouge(l)), 'lancer le programme ne change ni la toile, ni la taille du carreau, ni sa valeur',
        lignes.filter(aBouge).map((l) => l.id).join(', '));
    const px = lignes.map((l) => l.avant.pixelsParCarreau);
    exiger(Math.min(...px) >= 32, 'un carreau mesure au moins 32 px (il en faisait 13 à 19)', `de ${Math.min(...px)} à ${Math.max(...px)} px`);
    exiger(lignes.every((l) => Number.isInteger(l.avant.pixelsParCarreau)), 'et toujours un nombre entier de pixels');
    exiger(lignes.every(carrees), `les cases sont carrées sur les ${NIVEAUX_SCRATCH.length} figures, avant comme après « Lancer »`,
        lignes.filter((l) => !carrees(l)).map((l) => `${l.id} dessinée ${l.apres.largeur}×${l.apres.hauteur}, à l'écran ${l.apres.aLEcran.join('×')}`).join(', '));

    // ── LE CARREAU D'UN PAS : LA MÊME SCÈNE, DES NOMBRES DIX FOIS PLUS PETITS ─
    const unPas = [];
    for (const i of ['trait', 'carre-main', 'triangle', 'rosace'].map(rang)) {
        const l = await passer(s, NIVEAUX_SCRATCH[i], { carreau: '1' });
        if (l) unPas.push({ ...l, reference: lignes[i] });
    }
    exiger(unPas.length === 4 && unPas.every((l) => l.avant.carreau === 1 && !aBouge(l)),
        'au réglage « 1 pas », un carreau vaut 1 pas et ne bouge pas non plus');
    exiger(unPas.every((l) => l.avant.pixelsParCarreau === l.reference.avant.pixelsParCarreau),
        'et la figure occupe exactement les mêmes carreaux',
        unPas.map((l) => `${l.id} ${l.avant.pixelsParCarreau}/${l.reference.avant.pixelsParCarreau}`).join(', '));
    const nombres = await s.page.evaluate(() =>
        [...document.querySelectorAll('#game-layer .sc-palette text, #game-layer .sc-atelier text')]
            .map((t) => t.textContent.trim()).filter((t) => /^\d+$/.test(t)).join(' '));
    console.log(`     (nombres visibles dans les blocs de la rosace au carreau d'un pas : ${nombres})`);

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}

// ── SUR D'AUTRES ÉCRANS ────────────────────────────────────────────────────
const ECRANS = [
    { nom: 'portable 1366 × 768', largeur: 1366, hauteur: 768, mini: 28 },
    { nom: 'tablette couchée 1024 × 768', largeur: 1024, hauteur: 768, mini: 26 },
    { nom: 'tablette debout 768 × 1024', largeur: 768, hauteur: 1024, mini: 28 },
    { nom: 'téléphone 390 × 844', largeur: 390, hauteur: 844, mini: 18 },
    { nom: 'petit téléphone 360 × 640', largeur: 360, hauteur: 640, mini: 9 }
];
for (const e of ECRANS) {
    s = await ouvrirSonde({ largeur: e.largeur, hauteur: e.hauteur });
    try {
        await s.identifier();
        const vus = [];
        for (const i of ['trait', 'angle-droit', 'triangle', 'message-secret'].map(rang)) {
            const l = await passer(s, NIVEAUX_SCRATCH[i], {}, i === rang('triangle') ? `chat-${e.largeur}` : '');
            if (l) vus.push(l);
        }
        const px = vus.map((l) => l.avant.pixelsParCarreau);
        // CE QUE LA SCÈNE A PRIS, ELLE NE DOIT PAS L'AVOIR PRIS AUX BLOCS : on
        // lit la hauteur de l'atelier, et si les boutons restent atteignables.
        const page = await s.page.evaluate(() => {
            const h = (sel) => { const el = document.querySelector(sel); return el ? Math.round(el.getBoundingClientRect().height) : 0; };
            const bas = (sel) => { const el = document.querySelector(sel); return el ? Math.round(el.getBoundingClientRect().bottom) : 0; };
            const cadre = document.querySelector('#game-layer .canvas-area') || document.querySelector('#game-layer');
            // QUI EST POSÉ SUR « LANCER » ? Un bouton recouvert se mesure
            // « visible » et ne répond pas : c'est arrivé sur le portable.
            const bouton = document.querySelector('#game-layer [data-run]').getBoundingClientRect();
            const dessus = document.elementFromPoint(bouton.left + bouton.width / 2, bouton.top + 4);
            return { scene: h('#game-layer .sc-scene'), studio: h('#game-layer .sc-studio'),
                surLancer: dessus ? `${dessus.tagName}.${String(dessus.className).split(' ')[0]}` : 'rien',
                lancer: bas('#game-layer [data-run]'), fenetre: innerHeight,
                defile: cadre ? cadre.scrollHeight - cadre.clientHeight : 0 };
        });
        console.log(`     ${e.nom} : scène ${page.scene} px de haut, atelier ${page.studio} px, « Lancer » finit à ${page.lancer} sur ${page.fenetre}, défilement ${page.defile} px`);
        exiger(page.studio >= 200 && page.lancer <= page.fenetre, `${e.nom} : l'atelier garde 200 px et « Lancer » reste à l'écran`,
            `atelier ${page.studio} px, Lancer à ${page.lancer}/${page.fenetre}`);
        exiger(/^BUTTON\.sc-btn/.test(page.surLancer), `${e.nom} : rien ne recouvre le bouton « Lancer »`, page.surLancer);
        exiger(vus.every(carrees), `${e.nom} : les cases sont carrées`,
            vus.filter((l) => !carrees(l)).map((l) => `${l.id} ${l.apres.largeur}×${l.apres.hauteur} / ${l.apres.aLEcran.join('×')}`).join(', '));
        exiger(vus.length === 4 && vus.every((l) => !aBouge(l)) && Math.min(...px) >= e.mini,
            `${e.nom} : rien ne bouge, et un carreau fait au moins ${e.mini} px`,
            `${vus.map((l) => `${l.id} ${l.avant.pixelsParCarreau} px`).join(', ')}${s.erreurs.length ? ` — ERREURS ${s.erreurs.join(' | ')}` : ''}`);
    } finally {
        await s.fermer();
    }
}

if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA SCÈNE NE BOUGE PAS, ET UN CARREAU SE COMPTE.');
