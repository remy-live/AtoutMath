// LA FENÊTRE « FICHE DU PARCOURS » : VOIT-ON LA FEUILLE PENDANT QU'ON LA RÈGLE ?
//
//   node tools/sondeFenetreDeLaFiche.mjs
//
// RÉMY, devant la capture de cette fenêtre : « idem pour la fiche de parcours »
// — quelque chose le dérangeait —, puis, devant sept maquettes : « Le E ».
// E : la feuille d'abord, les réglages dans une colonne.
//
// Ce que la sonde MESURE, à quatre tailles d'écran, réglages dépliés :
//   · à quelle hauteur commence la feuille, et combien on en voit ;
//   · si l'on voit EN MÊME TEMPS un réglage (le menu « Impression ») et la feuille ;
//   · si « Télécharger le PDF » est à l'écran sans défiler.
//
// Ce qu'elle EXIGE, sur un grand écran (1180 px de large et plus) :
//   · la feuille commence dans le premier quart de la fenêtre ;
//   · on en voit au moins 60 % de la hauteur de l'écran ;
//   · le menu « Impression » et la feuille sont visibles ensemble ;
//   · changer d'encre redessine la feuille sans qu'on ait défilé ;
//   · le bouton du PDF est à l'écran.
// Et sur un écran étroit : rien ne déborde en largeur, tout reste atteignable.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const mesurer = (s) => s.page.evaluate(() => {
    const vu = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        // Ce qui est réellement à l'écran : la boîte, rognée par la fenêtre.
        const haut = Math.max(0, r.top), bas = Math.min(innerHeight, r.bottom);
        return { y: Math.round(r.top), h: Math.round(r.height), visible: Math.max(0, Math.round(bas - haut)), l: Math.round(r.width) };
    };
    const cadre = document.querySelector('#print-parcours-modal .fp-apercu-cadre');
    const encre = document.querySelector('#pp-couleur');
    const dl = document.querySelector('#pp-dl');
    const feuille = vu(cadre), menu = vu(encre), bouton = vu(dl);
    // Qui est vraiment sous le doigt au centre du menu : un réglage replié ou
    // défilé hors du cadre a une boîte, et pourtant on ne le voit pas.
    const r = encre.getBoundingClientRect();
    const dessus = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
        ecran: [innerWidth, innerHeight], feuille, menu, bouton,
        menuVu: !!dessus && (dessus === encre || encre.contains(dessus)),
        page: Math.round((document.querySelector('#pp-apercu') || cadre).getBoundingClientRect().width),
        deborde: document.documentElement.scrollWidth > innerWidth,
        panneau: vu(document.querySelector('#print-parcours-modal .fp-panel'))
    };
});

for (const [largeur, hauteur] of [[1920, 1080], [1440, 900], [1280, 720], [1024, 768], [390, 844]]) {
    console.log(`── ${largeur} × ${hauteur}`);
    const s = await ouvrirSonde({ largeur, hauteur });
    try {
        await s.identifier();
        await s.page.evaluate(async () => {
            const { makeStep, makePath } = await import('./js/core/path.js');
            const { politiquePerso } = await import('./js/core/mesExercices.js');
            const pp = await import('./js/ui/printParcours.js');
            pp.ouvrirFicheParcours(makePath('Relatifs — séance 3', ['num-relatifs-melange-sprint', 'logi-pont-lampe', 'calc-add', 'logi-kakuro']
                .map((id, i) => makeStep(id, {}, { stepId: 'e' + i, nbItems: 6 })), politiquePerso()));
        });
        await dormir(3500);
        await s.doitExister('#print-parcours-modal .fp-apercu-cadre');
        await s.deplier('#pp-couleur');          // comme sur la capture de Rémy : réglages dépliés
        await dormir(600);
        const m = await mesurer(s);
        const part = m.feuille.visible / m.ecran[1];
        console.log(`    la feuille commence à ${m.feuille.y} px ; on en voit ${m.feuille.visible} px (${Math.round(part * 100)} % de l'écran), large de ${m.page} px`);
        console.log(`    « Impression » à ${m.menu.y} px, ${m.menuVu ? 'visible' : 'PAS visible'} ; « Télécharger » à ${m.bouton.y} px, ${m.bouton.visible ? 'à l\'écran' : 'HORS écran'}`);
        if (largeur >= 1180) {
            exiger(m.feuille.y <= m.ecran[1] * 0.25, 'la feuille commence dans le premier quart', `${m.feuille.y} px sur ${m.ecran[1]}`);
            exiger(part >= 0.6, 'on voit au moins 60 % de hauteur de feuille', `${Math.round(part * 100)} %`);
            exiger(m.menuVu && m.feuille.visible > 200, 'le menu « Impression » et la feuille sont visibles ensemble');
            exiger(m.page >= 640, 'la feuille garde sa largeur', `${m.page} px`);
            // Changer d'encre SANS DÉFILER, et voir la feuille changer.
            const avant = await s.page.evaluate(() => document.querySelector('#pp-apercu').innerHTML.length);
            await s.page.selectOption('#pp-couleur', 'couleur');
            await dormir(1500);
            const apres = await s.page.evaluate(() => ({ n: document.querySelector('#pp-apercu').innerHTML.length,
                teinte: [...document.querySelectorAll('#pp-apercu [data-dessin-enigme] rect')].some(e => /rgb\(30, 41, 99\)/.test(getComputedStyle(e).fill)) }));
            exiger(apres.teinte, 'passer en couleur redessine la feuille sous les yeux', `aperçu ${avant} → ${apres.n} signes`);
            await s.page.selectOption('#pp-couleur', 'nb');

            // ── LA COLONNE N'EST PAS UN INVENTAIRE ──────────────────────────
            // RÉMY : « Ça ne reste pas trop lourd niveau option pour le poly ? »,
            // « couleur de filet ne veut rien dire ». MESURÉ AVANT : quinze
            // commandes visibles en « En liste », une colonne de 796 px pour 627.
            const colonne = () => s.page.evaluate(() => {
                const rail = document.querySelector('#print-parcours-modal .pp-rail');
                // `checkVisibility` : un réglage dans un repli fermé garde une
                // boîte, et se compterait « visible ».
                const vu = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility(); };
                return {
                    commandes: [...rail.querySelectorAll('input:not([type=hidden]), select, #pp-regen')].filter(vu).length,
                    pastilles: [...rail.querySelectorAll('.st-champ')].filter(vu).map(e => e.querySelector('.st-eti').textContent.trim()),
                    defile: rail.scrollHeight > rail.clientHeight + 2,
                    rares: { ouvert: document.querySelector('#pp-rares').open, dit: document.querySelector('#pp-rares-etat').textContent.trim() },
                    texte: rail.innerText
                };
            });
            const enListe = await colonne();
            // NEUF : les sept de tous les jours, et les deux qui précisent le
            // corrigé — ils restent avec lui, c'est une remarque de Rémy.
            exiger(enListe.commandes <= 9, 'en liste, la colonne montre neuf commandes au plus', `${enListe.commandes} (quinze avant)`);
            exiger(enListe.pastilles.length === 0, 'aucune pastille de couleur tant qu\'il n\'y a pas de tableau', enListe.pastilles.join(' · '));
            if (hauteur >= 900) exiger(!enListe.defile, 'la colonne tient à l\'écran sans défiler');
            exiger(!/filet|alternance/i.test(enListe.texte), 'le mot « filet » n\'est plus écrit nulle part');
            exiger(!enListe.rares.ouvert && enListe.rares.dit === '', 'les réglages rares sont repliés, et n\'ont rien à signaler');

            await s.page.selectOption('#pp-tableau', 'zebre');
            await dormir(900);
            const zebre = await colonne();
            exiger(zebre.pastilles.join(' | ') === 'Couleur des traits | Teinte d\'une ligne sur deux',
                'en tableau zébré, les deux couleurs apparaissent, nommées par ce qu\'on voit', zebre.pastilles.join(' | '));
            await s.page.selectOption('#pp-tableau', 'tableau');
            await dormir(700);
            exiger((await colonne()).pastilles.join(' | ') === 'Couleur des traits', 'en tableau simple, seulement celle des traits');
            await s.page.selectOption('#pp-tableau', 'liste');
            await dormir(700);

            // Un réglage rare qu'on change se NOMME à côté du titre replié.
            await s.deplier('#pp-numerotation');
            await s.page.selectOption('#pp-numerotation', 'exercice');
            await s.page.setChecked('#pp-champs', true);
            await dormir(900);
            await s.page.click('#pp-rares > summary');
            await dormir(400);
            const rares = (await colonne()).rares;
            exiger(!rares.ouvert && /champs remplissables/.test(rares.dit) && /numéros par exercice/.test(rares.dit),
                'replié, le titre nomme les réglages rares qui ne sont pas à leur valeur habituelle', `« ${rares.dit} »`);
            await s.page.screenshot({ path: `tools/tmp/fenetre-rares-${largeur}.png` });
            await s.deplier('#pp-numerotation');
            await s.page.selectOption('#pp-numerotation', 'continue');
            await s.page.setChecked('#pp-champs', false);
            await dormir(500);
            await s.page.click('#pp-rares > summary');
            await dormir(300);
            exiger((await colonne()).rares.dit === '', 'remis à leur valeur, ils ne disent plus rien');
        }
        exiger(m.bouton.visible > 20, '« Télécharger le PDF » est à l\'écran sans défiler', `à ${m.bouton.y} px`);
        exiger(!m.deborde, 'rien ne déborde en largeur');
        await s.page.screenshot({ path: `tools/tmp/fenetre-fiche-${largeur}.png` });
        exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
        exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
    } finally { await s.fermer(); }
}

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;
