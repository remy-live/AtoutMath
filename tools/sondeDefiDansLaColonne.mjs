// LE DÉFI DE LA CLASSE, DANS LA COLONNE DU DIRECT, PENDANT QU'IL TOURNE.
//
// Rémy, 1er décembre, sur une vraie classe au travail (fenêtre de 1279 × 752,
// soit environ 632 px de page) :
//   « les marches ne sont pas sélectionnables »
//   « je n'arrive pas à accéder là où je montre la flèche, le scrolling
//     vertical s'arrête »
//   « et aussi quand je regarde en bas, ca remonte tout seul »
//
//   node tools/sondeDefiDansLaColonne.mjs
//
// Sur une classe d'essai immobile, AUCUN des trois ne se voit : il faut que la
// colonne se redessine. La sonde LANCE donc un défi — c'est ce qui fait battre
// la colonne —, puis regarde, deux battements plus tard, si les réglages du
// défi sont ceux qu'elle a choisis, si la colonne est restée où elle l'avait
// défilée, si son bas s'atteint, et si rien ne défile à l'intérieur.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rates = 0;
const dire = (quoi, ok, detail = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '✔' : '✘'} ${quoi}${detail ? ' — ' + detail : ''}`);
};

const s = await ouvrirSonde({ largeur: 1279, hauteur: 632 });
try {
    await s.identifier();
    await s.page.evaluate(async () => { const m = await import('./js/ui/espaceClasses.js'); await m.ouvrirEspaceClasses(); });
    await dormir(2200);
    await s.cliquer(`[data-ouvrir="${s.info.classe}"]`, 'la carte de la classe');
    await dormir(2500);
    await s.cliquer('[data-onglet="direct"]', 'l\'onglet « Le direct »');
    await dormir(2500);
    await s.cliquer('[data-outil="jeux"]', 'l\'onglet « Jeux de classe »');
    await s.cliquer('[data-outil="defi"]', 'l\'outil « Défi de la classe »');
    await dormir(900);
    for (const c of ['exo', 'marche', 'duree', 'mode']) await s.doitExister(`[data-defi-${c}]`, `le réglage « ${c} » du défi`);

    const lire = () => s.page.evaluate(() => {
        const r = (e) => e.getBoundingClientRect();
        const col = document.querySelector('.ec-pilote-panneau');
        const v = (c) => { const e = document.querySelector(`[data-defi-${c}]`); return e ? e.value : null; };
        const visibles = [...col.querySelectorAll('select, input, button')].filter(e => r(e).width > 0);
        const dernier = visibles[visibles.length - 1];
        const dedans = [...col.querySelectorAll('*')].filter(e => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1)
            .map(e => `${e.className.split(' ')[0]} (${e.clientHeight}/${e.scrollHeight})`);
        let bloc = col.parentElement; while (bloc && !/auto|scroll/.test(getComputedStyle(bloc).overflowY)) bloc = bloc.parentElement;
        return { exo: v('exo'), marche: v('marche'), duree: v('duree'), mode: v('mode'),
            defile: Math.round(col.scrollTop), defileMax: col.scrollHeight - col.clientHeight,
            colonne: Math.round(r(col).height), vue: bloc ? bloc.clientHeight : innerHeight, bas: Math.round(r(col).bottom), ecran: innerHeight,
            dernier: dernier ? [(dernier.textContent || '').trim().slice(0, 18) || dernier.tagName, Math.round(r(dernier).bottom)] : null,
            // L'ÉTAT DU DÉFI SE LIT SUR L'ONGLET « JEUX DE CLASSE » depuis que
            // les jeux du direct y sont rangés (remarque 173).
            dedans, onglet: ((document.querySelector('.dir-etat--tourne') || {}).textContent || '').replace(/\s+/g, ' ').trim() };
    });

    // ── IL RÈGLE SON DÉFI ────────────────────────────────────────────────────
    console.log('\nLES RÉGLAGES DU DÉFI');
    // LA LISTE EST FILTRÉE PAR LE NIVEAU DE LA CLASSE depuis qu'on l'a rangée
    // (séance en cours, derniers défis, puis thème et niveau) : une classe
    // d'essai de 6e n'y voit pas les puissances de 4e, et `selectOption`
    // attendait trente secondes une option absente. On ouvre donc d'abord
    // « tous les niveaux », comme le ferait le professeur.
    await s.page.selectOption('[data-defi-niveau]', 'tous');
    await dormir(300);
    await s.page.selectOption('[data-defi-exo]', 'num-puissances-produit');
    await dormir(400);
    await s.page.selectOption('[data-defi-marche]', 'quotient');
    await s.page.selectOption('[data-defi-duree]', '120');
    // (Le mode reste « QCM » : cet exercice ne se joue qu'en propositions, et
    // un défi « Saisie » ne partirait pas — VU au premier essai de cette sonde.)
    await dormir(300);
    let m = await lire();
    dire('la marche se choisit', m.marche === 'quotient' && m.duree === '120', `${m.exo} · ${m.marche} · ${m.duree} s · ${m.mode}`);

    // ── LA COLONNE TIENT DANS CE QU'ON VOIT ──────────────────────────────────
    console.log('\nLA COLONNE, sur une page de 632 px de haut');
    dire('elle n\'est pas plus haute que le bloc qui la montre', m.colonne <= m.vue, `colonne de ${m.colonne} px, bloc de ${m.vue} px`);
    dire('aucun ascenseur À L\'INTÉRIEUR de la colonne', m.dedans.length === 0, m.dedans.join(' ; '));

    // ── LE DÉFI PART : LA COLONNE VA SE REDESSINER ───────────────────────────
    console.log('\nUN DÉFI LANCÉ, DEUX BATTEMENTS PLUS TARD');
    await s.page.evaluate(() => { const b = [...document.querySelectorAll('.ec-pilote button')].find(x => x.textContent.trim() === 'Lancer'); b.scrollIntoView({ block: 'center' }); b.click(); });
    // L'onglet le dit quand le serveur a répondu ET que la colonne s'est
    // redessinée : on attend jusqu'à huit secondes plutôt que de parier sur une.
    for (let t = 0; t < 16; t++) { await dormir(500); m = await lire(); if (/en cours/.test(m.onglet)) break; }
    dire('le défi tourne', /en cours/.test(m.onglet), `l'onglet dit « ${m.onglet} »`);
    // On défile la colonne jusqu'en bas, comme lui pour lire le classement.
    await s.page.evaluate(() => { const c = document.querySelector('.ec-pilote-panneau'); c.scrollTop = c.scrollHeight; });
    await dormir(300);
    const pose = await lire();
    dire('le bas de la colonne s\'atteint', pose.dernier && pose.dernier[1] <= pose.ecran && pose.bas <= pose.ecran,
        `dernière commande « ${pose.dernier && pose.dernier[0]} » à ${pose.dernier && pose.dernier[1]} px, colonne jusqu'à ${pose.bas} px, écran de ${pose.ecran}`);
    await dormir(21000);
    m = await lire();
    dire('les réglages du défi sont restés ceux qu\'il a choisis', m.exo === 'num-puissances-produit' && m.marche === 'quotient' && m.duree === '120',
        `${m.exo} · ${m.marche || 'toutes les marches'} · ${m.duree} s · ${m.mode}`);
    dire('la colonne est restée où il l\'avait défilée', pose.defileMax <= 0 || Math.abs(m.defile - pose.defile) <= 2, `${pose.defile} px avant, ${m.defile} px après (sur ${pose.defileMax})`);
    await s.page.screenshot({ path: 'tools/tmp/defi-colonne.png' });

    // ── « ÇA REMONTE TOUT SEUL » : UN REDESSIN CERTAIN ──────────────────────
    //
    // Sur une classe d'essai personne ne joue : les scores ne bougent pas, et
    // la colonne ne se redessine pas à chaque battement comme chez lui. On
    // provoque donc le redessin que le logiciel fait de lui-même quand un défi
    // finit — « Arrêter » — après avoir défilé la colonne de 100 px, et l'on
    // regarde où elle est ensuite. (La classe d'essai ne reste pas en jeu.)
    await s.page.evaluate(() => { document.querySelector('.ec-pilote-panneau').scrollTop = 100; });
    await dormir(300);
    const avantArret = await lire();
    await s.page.evaluate(() => { const b = [...document.querySelectorAll('.ec-pilote button')].find(x => /Arrêter/.test(x.textContent)); if (b) b.click(); });
    for (let t = 0; t < 16; t++) { await dormir(500); m = await lire(); if (!/en cours/.test(m.onglet)) break; }
    await dormir(600);
    m = await lire();
    const attendu = Math.min(avantArret.defile, Math.max(0, m.defileMax));
    dire('le défi s\'arrête, la colonne se redessine', !/en cours/.test(m.onglet), `l'onglet dit « ${m.onglet} »`);
    dire('et elle ne remonte pas toute seule', avantArret.defile > 0 && Math.abs(m.defile - attendu) <= 2,
        `défilée de ${avantArret.defile} px avant le redessin, ${m.defile} px après (elle peut aller jusqu'à ${m.defileMax})`);
    dire('aucune erreur de page, aucune fenêtre native', s.erreurs.length === 0 && s.fenetresNatives.length === 0, `${s.erreurs.length} / ${s.fenetresNatives.length}`);
    if (s.erreurs.length) console.log(s.erreurs.slice(0, 3));
} finally { await s.fermer(); }
console.log(rates ? `\n${rates} MESURE(S) NE PASSE(NT) PAS.` : '\nTOUT PASSE.');
process.exit(rates ? 1 : 0);
