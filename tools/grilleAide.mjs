// LA GRILLE FINE — remarque 150.
//
// Rémy : « comment pourrait-on bien lire sur un graphique les marches et
// l'adaptabilité », puis, entre trois maquettes, « je pense que 1, c'est
// bien » : une colonne par question, les marches en tête, trois rangées fines
// (2 · 4 · clavier), le plein au plus tôt et le couloir hachuré dessous ; en
// « Je définis », la frise réglée dans chaque marche ou sur tout l'exercice.
//
// On le mesure comme il le verra, par sa porte :
//
//   1. le PROFESSEUR, au téléphone (390 px), ouvre les réglages de l'étape
//      « Prio-Bot Calcul » (deux marches) : la grille montre les deux marches
//      et l'escalier qui recommence dans chacune ; on touche la question 9 et
//      la bulle la montre ;
//   2. il passe à « Je définis » : l'interrupteur paraît, sur « Dans chaque
//      marche » ; la seconde marche reprend la frise, pâlie ; il tire une
//      borne ; il bascule « Sur tout l'exercice », la frise traverse les
//      marches ;
//   3. Pythagore : les marches 1, 2 et 6 n'ont pas de propositions, la grille
//      le dit ; pas d'interrupteur ;
//   4. l'ÉLÈVE fait la séance « Prio-Bot Calcul » réglée « dans chaque
//      marche » : ce qu'il voit à chaque question est noté, et doit être la
//      frise répétée.
//
// Usage :  node tools/grilleAide.mjs      (photos dans tools/tmp/r150-*.png)

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

/** Ce que la grille montre : une lettre par colonne, et ce qui l'entoure. */
const lireGrille = (page) => page.evaluate(() => {
    const bloc = document.querySelector('[data-apercu]');
    if (!bloc) return null;
    const cols = [...bloc.querySelectorAll('.cfg-g-col')].map(c => ({
        q: Number(c.dataset.q), cle: c.dataset.cle || '·',
        couloir: c.querySelectorAll('.cfg-g-couloir').length,
        echo: c.classList.contains('cfg-g-col--echo'),
        ici: c.classList.contains('cfg-g-col--ici'),
        zone: c.dataset.zone ?? null
    }));
    const marches = [...bloc.querySelectorAll('.cfg-g-marche')].map(m => ({
        nom: m.textContent.trim(), col: m.style.gridColumn,
        terne: m.classList.contains('cfg-g-marche--terne'),
        fond: getComputedStyle(m).backgroundColor
    }));
    const rangees = [...bloc.querySelectorAll('.cfg-g-etiq')].map(e => e.className.match(/cfg-zone--(\w)/)[1]);
    const bulle = bloc.querySelector('[data-bulle]');
    const fleche = bulle ? (() => {
        const b = bulle.getBoundingClientRect();
        const avant = getComputedStyle(bulle, '::after');
        return b.left + parseFloat(avant.left);
    })() : null;
    const col = (q) => {
        const c = bloc.querySelector(`.cfg-g-col[data-q="${q}"]`);
        if (!c) return null;
        const b = c.getBoundingClientRect();
        return b.left + b.width / 2;
    };
    return {
        cols, marches, rangees,
        ligne: cols.map(c => c.cle === 'k' ? '⌨' : c.cle).join(' '),
        couloirs: cols.map(c => c.couloir).join(''),
        bulle: bulle ? bulle.textContent.replace(/\s+/g, ' ').trim() : '',
        fleche, col9: col(9), colIci: (() => {
            const ici = bloc.querySelector('.cfg-g-col--ici');
            if (!ici) return null;
            const b = ici.getBoundingClientRect();
            return b.left + b.width / 2;
        })(),
        hauteur: (() => {
            const c = bloc.querySelector('.cfg-g-cols');
            return c ? Math.round(c.getBoundingClientRect().height) : 0;
        })(),
        portee: [...bloc.querySelectorAll('[data-frise]')].map(b =>
            `${b.dataset.frise}${b.getAttribute('aria-pressed') === 'true' ? '*' : ''}`).join(' '),
        titre: (bloc.querySelector('.cfg-apercu-titre span') || {}).textContent || '',
        repartition: (document.querySelector('[data-param="repartition"]') || {}).value,
        // LES FRISES RETOUCHÉES MARCHE PAR MARCHE — remarque 157.
        frises: (document.querySelector('[data-param="frisesMarches"]') || {}).value,
        frise: (document.querySelector('[data-param="frise"]') || {}).value,
        comptes: [...bloc.querySelectorAll('.cfg-g-marche em')].map(x => x.textContent.trim()).join(' · '),
        poignees: bloc.querySelectorAll('[data-borne-grille]').length,
        tiree: !!bloc.querySelector('.cfg-g-poignee--tiree'),
        filVu: !!bloc.querySelector('.cfg-g-fil--on'),
        repMarches: (document.querySelector('[data-repartition-marches]') || {}).value,
        barre: [...document.querySelectorAll('[data-barre-marches] [data-bande-marches] .cfg-zone')]
            .map(z => z.textContent.trim()).join(' '),
        largeurPage: document.documentElement.scrollWidth
    };
});

/**
 * CE QUE L'ÉLÈVE A VU, question par question, sur une séance que le professeur
 * vient de donner : « 2 », « 3 », « ⌨ ». Relevé dans la page toutes les 80 ms
 * au rang que la séance donne — voir la partie 4.
 */
async function vuParLEleve(s, reglages, { politique = null, juste } = {}) {
    await s.donnerUneSeance([['calc-prio-resultat', reglages]],
        { imposer: true, ...(politique ? { politique } : {}) });
    const e = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
    await e.page.evaluate(() => {
        window.__vus = {};
        const vu = (el) => { const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
        setInterval(async () => {
            const { state } = await import('./js/core/state.js');
            const m = state.activeSequenceRunner;
            const it = m && m.session && m.session.item;
            if (!it) return;
            const rang = m.session.history.length;
            const choix = [...document.querySelectorAll('#game-layer [data-val]')]
                .filter(el => !el.closest('.pav-tactile')).filter(vu).length;
            const pave = [...document.querySelectorAll('.numpad-panel, .pav-tactile')].some(vu);
            const avant = window.__vus[rang] || { choix: 0, pave: false };
            window.__vus[rang] = { choix: Math.max(avant.choix, choix), pave: avant.pave || pave };
        }, 80);
    });
    const r = await e.faireLaSeance(juste ? { juste } : {});
    const vus = await e.page.evaluate(() => window.__vus);
    // LA FORME VUE, TELLE QUE LE JOURNAL L'A GARDÉE (remarque 153) : une par
    // question, au premier essai.
    const formes = await e.page.evaluate(async () => {
        const { journal, EventTypes } = await import('./js/core/journal.js');
        return journal.byType(EventTypes.ATTEMPT).map(ev => ev.payload || ev)
            .filter(p => !p.attemptIndex).map(p => p.forme || '?').join(' ');
    });
    const erreurs = [...e.erreurs];
    await e.fermer();
    return {
        fin: r.fin, erreurs, formes,
        ligne: Object.keys(vus).map(Number).sort((a, b) => a - b)
            .map(k => (vus[k].pave ? '⌨' : String(vus[k].choix))).join(' ')
    };
}

/** Les pastilles de la liste à cocher, et leur couleur. */
const lirePuces = (page) => page.evaluate(() => [...document.querySelectorAll('[data-marches] .cfg-puce')]
    .map(p => ({ id: p.dataset.puce, fond: getComputedStyle(p).backgroundColor })));

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();

    console.log('\n── 1 · LE PROFESSEUR, PRIO-BOT CALCUL : L\'EXERCICE S\'ADAPTE ──');
    await s.poserParcours(['calc-prio-resultat']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.doitExister('[data-apercu] .cfg-grille', 'la grille de l\'aide');
    // Douze questions, pour lire deux marches de six.
    await s.page.evaluate(() => {
        const nb = document.querySelector('#cfg-nbitems');
        nb.value = '12';
        nb.dispatchEvent(new Event('input', { bubbles: true }));
        nb.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await dormir(300);
    let g = await lireGrille(s.page);
    console.log(`     colonnes : ${g.ligne}`);
    console.log(`     couloirs : ${g.couloirs}`);
    console.log(`     marches  : ${g.marches.map(m => `${m.nom} [${m.col}]`).join(' | ')}`);
    dire(g.cols.length === 12, 'une colonne par question', `${g.cols.length}`);
    dire(g.marches.length === 2, 'les deux marches en tête de la grille');
    // TROIS, ET NON QUATRE : Prio-Bot ne fabrique que trois propositions, et la
    // grille montre ce que l'élève VERRA (`modeTenable`), pas ce que l'échelle
    // demande.
    dire(g.ligne === '2 2 3 3 ⌨ ⌨ 2 2 3 3 ⌨ ⌨', 'au plus tôt, l\'escalier recommence dans chaque marche', g.ligne);
    dire(g.couloirs.slice(0, 2) === '00' && g.couloirs[6] === '0' && Number(g.couloirs[4]) === 2,
        'le couloir : rien au début d\'une marche, deux paliers sous le clavier', g.couloirs);
    dire(g.rangees.join('') === 'k32', 'trois rangées : clavier, 3, 2', g.rangees.join(''));
    dire(g.hauteur <= 44, 'les trois rangées tiennent en quarante pixels', `${g.hauteur} px`);
    dire(g.largeurPage <= 390, 'la page ne défile pas de côté', `${g.largeurPage} px`);
    const puces = await lirePuces(s.page);
    dire(puces.length >= 2 && puces[0].fond === g.marches[0].fond && puces[1].fond === g.marches[1].fond,
        'les pastilles de la liste ont la couleur de leur bande',
        puces.slice(0, 2).map(p => p.fond).join(' / '));
    dire(!/16, 185, 129|59, 130, 246|124, 58, 237/.test(g.marches.map(m => m.fond).join()),
        'les marches ne prennent aucune couleur de l\'aide', g.marches.map(m => m.fond).join(' / '));
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-1-adapte.png');

    await s.page.locator('[data-apercu] .cfg-g-col[data-q="9"]').click();
    await dormir(200);
    g = await lireGrille(s.page);
    console.log(`     bulle    : ${g.bulle}`);
    dire(/Question 9 · au plus tôt, 3 propositions/i.test(g.bulle), 'la bulle montre la question 9 au plus tôt', g.bulle);
    dire(Math.abs(g.fleche - g.col9) < 3, 'la flèche de la bulle vise la colonne 9',
        `${Math.round(g.fleche)} pour ${Math.round(g.col9)}`);
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-2-question9.png');

    console.log('\n── 2 · « JE DÉFINIS » : DANS CHAQUE MARCHE, PUIS SUR TOUT L\'EXERCICE ──');
    await s.page.locator('[data-apercu] .cfg-prog[data-prog="defini"]').click();
    await dormir(300);
    g = await lireGrille(s.page);
    console.log(`     colonnes : ${g.ligne}  · ${g.titre} · ${g.repartition} · frise=${g.frise}`);
    dire(g.portee === 'marche* exercice', 'l\'interrupteur paraît, sur « Dans chaque marche »', g.portee);
    dire(g.ligne === '2 2 3 3 3 ⌨ 2 2 3 3 3 ⌨', 'la seconde marche reprend la frise de la première', g.ligne);
    dire(g.cols.slice(6).every(c => c.echo) && g.cols.slice(0, 6).every(c => !c.echo),
        'la marche reprise est pâlie, celle qu\'on règle est franche');
    // REMARQUE 157 : chaque marche a sa frise ; le titre nomme celle qu'on règle.
    dire(/dans la marche « [^»]+ » \(6 questions\)/.test(g.titre), 'le titre nomme la marche qu\'on règle', g.titre);
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-3-defini-marche.png');

    // TIRER LA PREMIÈRE BORNE d'une colonne vers la droite.
    const borne = await s.page.locator('[data-apercu] [data-borne="0"]').boundingBox();
    const pas = (await s.page.locator('[data-apercu] .cfg-g-col[data-q="1"]').boundingBox()).width;
    await s.page.mouse.move(borne.x + borne.width / 2, borne.y + borne.height / 2);
    await s.page.mouse.down();
    await s.page.mouse.move(borne.x + borne.width / 2 + pas, borne.y + borne.height / 2, { steps: 4 });
    await s.page.mouse.up();
    await dormir(200);
    g = await lireGrille(s.page);
    console.log(`     colonnes : ${g.ligne}  · ${g.repartition}`);
    // LA BORNE NE DÉPLACE QUE LA FRISE DE SA MARCHE — remarque 157. Rémy :
    // « il met TOUTES les étapes au clavier » ; la même chose valait pour une
    // borne, qui déplaçait les deux marches à la fois.
    dire(g.ligne === '2 2 2 3 3 ⌨ 2 2 3 3 3 ⌨', 'la borne tirée d\'une colonne ne déplace que la frise de sa marche', g.ligne);

    await s.page.locator('[data-apercu] [data-frise="exercice"]').click();
    await dormir(300);
    g = await lireGrille(s.page);
    console.log(`     colonnes : ${g.ligne}  · ${g.titre} · ${g.repartition} · frise=${g.frise}`);
    dire(g.portee === 'marche exercice*' && g.frise === 'exercice', 'l\'interrupteur passe sur « Sur tout l\'exercice »');
    dire(g.ligne === '2 2 2 2 2 2 3 3 3 3 ⌨ ⌨', 'la frise garde sa forme, à la longueur de l\'exercice', g.ligne);
    dire(g.cols.every(c => !c.echo), 'plus rien de pâli : une seule frise traverse les marches');
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-4-defini-exercice.png');

    // On laisse l'étape réglée « dans chaque marche » pour l'élève (partie 4).
    await s.page.locator('[data-apercu] [data-frise="marche"]').click();
    await dormir(300);
    g = await lireGrille(s.page);
    dire(g.ligne === '2 2 2 3 3 ⌨ 2 2 2 3 3 ⌨', 'retour « dans chaque marche » : la frise revient', g.ligne);
    const etape = await s.page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        const st = state.currentPath && state.currentPath.steps[0];
        return st ? { nb: st.nbItems, o: st.overrides } : null;
    });
    console.log(`     étape enregistrée : ${JSON.stringify(etape)}`);
    dire(etape && etape.o && etape.o.frise === 'marche' && etape.o.repartition === g.repartition,
        'l\'étape enregistre la frise et sa portée');

    console.log('\n── 4 · L\'ÉLÈVE JOUE LA FRISE « DANS CHAQUE MARCHE » ──');
    // La séance qu'on vient de régler : douze questions, deux marches, la
    // frise « 3:2,2:4,1:k » dessinée sur une marche.
    await s.donnerUneSeance([['calc-prio-resultat',
        { nbItems: 12, marches: ['1', '2'], repartition: etape.o.repartition, frise: 'marche' }]], { imposer: true });
    const e = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
    // CE QUE L'ÉLÈVE A SOUS LES YEUX, question par question : relevé dans la
    // page toutes les 80 ms, au rang que la séance donne, et le PLUS GRAND
    // nombre de propositions vues — les bulles montent, elles n'arrivent pas
    // toutes ensemble.
    await e.page.evaluate(() => {
        window.__vus = {};
        const vu = (el) => { const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
        setInterval(async () => {
            const { state } = await import('./js/core/state.js');
            const m = state.activeSequenceRunner;
            const it = m && m.session && m.session.item;
            if (!it) return;
            const rang = m.session.history.length;
            const choix = [...document.querySelectorAll('#game-layer [data-val]')]
                .filter(el => !el.closest('.pav-tactile')).filter(vu).length;
            // LE PAVÉ DU MODULE `numeric.js` — `.numpad-panel` ; et le pavé
            // tactile, au cas où l'activité le poserait ailleurs.
            const pave = [...document.querySelectorAll('.numpad-panel, .pav-tactile')].some(vu);
            const avant = window.__vus[rang] || { choix: 0, pave: false };
            window.__vus[rang] = { choix: Math.max(avant.choix, choix), pave: avant.pave || pave };
        }, 80);
    });
    const r = await e.faireLaSeance();
    const vus = await e.page.evaluate(() => window.__vus);
    const ligne = Object.keys(vus).map(Number).sort((a, b) => a - b)
        .map(k => (vus[k].pave ? '⌨' : String(vus[k].choix))).join(' ');
    console.log(`     fin : ${r.fin}, ${r.questions} réponses · vu : ${ligne}`);
    dire(r.fin === 'bilan', 'l\'élève va jusqu\'au bilan', r.fin);
    dire(ligne === '2 2 2 3 3 ⌨ 2 2 2 3 3 ⌨', 'il voit la frise de la marche, répétée dans la seconde', ligne);
    dire(e.erreurs.length === 0, 'aucune erreur de page chez l\'élève', e.erreurs.join(' | '));
    await e.fermer();

    // LES POIGNÉES DES MARCHES, SUR LA GRILLE — remarque 151. Rémy : « et on
    // peut régler la longueur de la marche par des poignées ? »
    console.log('\n── 6 · LES POIGNÉES DES MARCHES, SUR LA GRILLE ──');
    await s.page.locator('[data-apercu] .cfg-prog[data-prog="auto"]').click();
    await dormir(300);
    g = await lireGrille(s.page);
    console.log(`     au départ : ${g.ligne} · ${g.comptes} · barre ${g.barre}`);
    dire(g.poignees === 1, 'une poignée entre les deux marches', `${g.poignees}`);
    dire(g.comptes === '6 q. · 6 q.', 'chaque bande dit son compte', g.comptes);
    const col = (await s.page.locator('[data-apercu] .cfg-g-col[data-q="1"]').boundingBox()).width;
    const tirer = async (sel, dx) => {
        const b = await s.page.locator(sel).boundingBox();
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        await s.page.mouse.move(x, y);
        await s.page.mouse.down();
        await s.page.mouse.move(x + dx * 0.5, y, { steps: 3 });
        const pendant = await lireGrille(s.page);
        await s.page.mouse.move(x + dx, y, { steps: 3 });
        await s.page.mouse.up();
        await dormir(250);
        return pendant;
    };
    const pendant = await tirer('[data-apercu] [data-borne-grille="0"]', 2 * col);
    dire(pendant.tiree && pendant.filVu, 'pendant le geste, la poignée se colore et le fil descend dans la grille');
    g = await lireGrille(s.page);
    console.log(`     tirée de deux colonnes : ${g.ligne} · ${g.comptes} · barre ${g.barre} · ${g.repMarches}`);
    dire(g.repMarches === '8,4', 'le partage passe à 8 et 4, le total ne bouge pas', g.repMarches);
    dire(g.comptes === '8 q. · 4 q.', 'les comptes suivent', g.comptes);
    dire(g.ligne === '2 2 3 3 ⌨ ⌨ ⌨ ⌨ 2 3 3 ⌨', 'l\'escalier se redessine : la marche courte monte plus vite', g.ligne);
    dire(g.barre === '8 4', 'la barre du dessus suit', g.barre);
    dire(!g.tiree && !g.filVu, 'lâchée, la poignée redevient discrète');
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r151-1-poignee.png');

    await tirer('[data-apercu] [data-borne-grille="0"]', 10 * col);
    g = await lireGrille(s.page);
    dire(g.repMarches === '11,1', 'tirée au bout, la marche voisine garde une question', g.repMarches);

    // AU CLAVIER : trois flèches vers la gauche.
    await s.page.locator('[data-apercu] [data-borne-grille="0"]').focus();
    for (let k = 0; k < 3; k++) { await s.page.keyboard.press('ArrowLeft'); await dormir(120); }
    g = await lireGrille(s.page);
    dire(g.repMarches === '8,4', 'trois flèches vers la gauche : trois questions rendues', g.repMarches);

    // ET L'INVERSE : la poignée de la BARRE du dessus fait suivre la grille.
    // La barre est AU-DESSUS, hors de l'écran au téléphone : on défile jusqu'à
    // elle comme une main, sans quoi le doigt se pose à des coordonnées
    // négatives — sur le voile de la fenêtre, qui se ferme.
    await s.page.locator('[data-barre-marches] [data-bande-marches]').scrollIntoViewIfNeeded();
    await dormir(300);
    const barre = await s.page.locator('[data-barre-marches] [data-bande-marches]').boundingBox();
    const borneBarre = await s.page.locator('[data-barre-marches] [data-borne-marche="0"]').boundingBox();
    const bx = borneBarre.x + borneBarre.width / 2, by = borneBarre.y + borneBarre.height / 2;
    await s.page.mouse.move(bx, by);
    await s.page.mouse.down();
    await s.page.mouse.move(barre.x + barre.width * 6 / 12, by, { steps: 5 });
    await s.page.mouse.up();
    await dormir(300);
    g = await lireGrille(s.page);
    if (!g) throw new Error('la grille a disparu après le geste sur la barre — la fenêtre s\'est-elle fermée ?');
    console.log(`     par la barre : ${g.ligne} · ${g.comptes} · ${g.repMarches}`);
    dire(g.repMarches === '6,6' && g.ligne === '2 2 3 3 ⌨ ⌨ 2 2 3 3 ⌨ ⌨',
        'la poignée de la barre ramène 6 et 6, et la grille suit', `${g.repMarches} · ${g.ligne}`);
    const etape2 = await s.page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        const st = state.currentPath && state.currentPath.steps[0];
        return st && st.overrides ? st.overrides.repartitionMarches : null;
    });
    dire(etape2 === '6,6', 'l\'étape enregistre le partage', String(etape2));

    // LE FILET DE « JE DÉFINIS » — remarque 152. Rémy : « et il n'y a pas le
    // mode où je définis mais l'exercice s'adapte si l'élève galère ».
    console.log('\n── 7 · LE FILET DE « JE DÉFINIS » ──');
    await s.page.locator('[data-apercu] .cfg-prog[data-prog="defini"]').click();
    await dormir(300);
    g = await lireGrille(s.page);
    console.log(`     frise neuve : ${g.repartition} · ${g.ligne} · couloirs ${g.couloirs}`);
    dire(g.repartition === '2:2,3:3/2,1:k/32', 'une frise neuve part avec son filet : 2 sous le 3, 3 et 2 sous le clavier',
        g.repartition);
    dire(g.couloirs === '001112001112', 'la grille hachure ce qui est coché, sous chaque zone', g.couloirs);
    await s.page.locator('[data-apercu] .cfg-g-col[data-q="6"]').click();
    await dormir(200);
    const cases = () => s.page.evaluate(() => [...document.querySelectorAll('[data-apercu] [data-zfilet]')]
        .map(b => `${b.dataset.zfilet}${b.getAttribute('aria-pressed') === 'true' ? '✓' : ''}`).join(' '));
    dire(await cases() === '3✓ 2✓', 'sous la zone du clavier, les cases « 3 » et « 2 », cochées', await cases());
    await s.page.locator('[data-apercu] [data-zfilet="2"]').click();
    await dormir(250);
    g = await lireGrille(s.page);
    console.log(`     « 2 » décoché : ${g.repartition} · ${g.frises} · couloirs ${g.couloirs}`);
    // DANS LA MARCHE QU'ON RÈGLE SEULEMENT — remarque 157 : la marche 2 garde
    // son filet, et sa dernière colonne ses deux couloirs.
    dire(g.frises === '1=2:2,3:3/2,1:k/3' && g.couloirs === '001111001112',
        '« 2 » décoché sous le clavier de la marche 1 : elle ne retombe qu\'à 3, la 2 garde son filet',
        `${g.frises} · ${g.couloirs}`);
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r152-1-filet.png');

    // L'ÉLÈVE QUI GALÈRE : il rate les questions 3 et 4.
    const galere = (k) => k !== 2 && k !== 3;
    const reglages = { nbItems: 12, marches: ['1', '2'], repartition: g.repartition, frise: 'marche',
        frisesMarches: g.frises };
    const entr = await vuParLEleve(s, reglages, { juste: galere });
    console.log(`     en entraînement : ${entr.ligne} (${entr.fin})`);
    dire(entr.fin === 'bilan' && entr.ligne === '2 2 3 3 2 3 2 2 3 3 3 ⌨',
        'deux fautes : la 5 en 2 ; deux réussites : la 6 en 3 au lieu du clavier ; la marche 2 repart de la frise',
        entr.ligne);
    dire(entr.erreurs.length === 0, 'aucune erreur de page chez l\'élève', entr.erreurs.join(' | '));
    const eval_ = await vuParLEleve(s, reglages, { juste: galere, politique: { mode: 'evaluation' } });
    console.log(`     en évaluation   : ${eval_.ligne} (${eval_.fin})`);
    dire(eval_.fin === 'bilan' && eval_.ligne === '2 2 3 3 3 ⌨ 2 2 3 3 3 ⌨',
        'en évaluation, pas de filet : la frise pour tout le monde', eval_.ligne);
    // LA FORME VUE EST DANS LE JOURNAL, telle que l'élève l'a vue (remarque 153).
    console.log(`     formes au journal : ${entr.formes}`);
    // LES DOUZE DERNIÈRES : le journal de l'élève garde aussi ses séances
    // d'avant (la partie 4 en est une).
    const dernieres = entr.formes.split(' ').slice(-12).join(' ');
    dire(dernieres === entr.ligne.replace(/⌨/g, 'k'), 'chaque réponse garde la forme que l\'élève avait sous les yeux',
        dernieres);

    // EN SÉANCE NOTÉE, LA GRILLE DE L'ADAPTATIF DIT VRAI — remarque 153.
    console.log('\n── 8 · EN SÉANCE NOTÉE, LA GRILLE DIT CE QUE L\'ÉLÈVE VERRA ──');
    await s.page.locator('.modal-overlay .modal-close-btn').last().click();
    await s.page.waitForFunction(() => ![...document.querySelectorAll('.modal-overlay')]
        .some(m => m.getBoundingClientRect().height > 0), null, { timeout: 5000 });
    await s.page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        state.currentPath.policy = { ...(state.currentPath.policy || {}), mode: 'evaluation' };
    });
    // LA RANGÉE EST PEUT-ÊTRE DÉJÀ DÉPLIÉE : un second toucher la replierait.
    const reglagesEtape = s.page.locator('.path-step button', { hasText: 'Réglages' }).first();
    for (let k = 0; k < 2 && !(await reglagesEtape.isVisible()); k++) {
        await s.cliquer('.path-step', 'la rangée de l\'étape');
        await dormir(300);
    }
    await reglagesEtape.click();
    await s.doitExister('[data-apercu] .cfg-grille', 'la grille de l\'aide');
    if (await s.page.$('[data-apercu] .cfg-prog[data-prog="auto"][aria-pressed="false"]')) {
        await s.page.locator('[data-apercu] .cfg-prog[data-prog="auto"]').click();
        await dormir(300);
    }
    g = await lireGrille(s.page);
    const phrase = await s.page.$eval('[data-apercu] .cfg-prog-dit', el => el.textContent.trim());
    console.log(`     grille : ${g.ligne} · couloirs ${g.couloirs} · « ${phrase} »`);
    dire(g.ligne === '2 2 3 3 3 ⌨ 2 2 3 3 3 ⌨' && /^0+$/.test(g.couloirs),
        'en évaluation, le calendrier, sans couloir', `${g.ligne} · ${g.couloirs}`);
    dire(/En séance notée, il ne s’adapte pas/.test(phrase), 'la phrase sous les onglets le dit, à la place de l\'autre', phrase);
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r153-1-evaluation.png');
    const noteeAdapte = await vuParLEleve(s, { nbItems: 12, marches: ['1', '2'] }, { politique: { mode: 'evaluation' } });
    console.log(`     l'élève, en évaluation, tout juste : ${noteeAdapte.ligne} (${noteeAdapte.fin})`);
    dire(noteeAdapte.fin === 'bilan' && noteeAdapte.ligne === g.ligne,
        'l\'élève voit ce que la grille annonçait', noteeAdapte.ligne);

    dire(s.erreurs.length === 0, 'aucune erreur de page', s.erreurs.join(' | '));
    dire(s.fenetresNatives.length === 0, 'aucune fenêtre native');
} finally {
    await s.fermer();
}

console.log('\n── 3 · PYTHAGORE : DES MARCHES SANS PROPOSITIONS ──');
const s2 = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s2.identifier();
    await s2.poserParcours(['geo-pythagore']);
    await dormir(600);
    await s2.cliquer('.path-step', 'la rangée de l\'étape Pythagore');
    await s2.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s2.doitExister('[data-apercu] .cfg-grille', 'la grille de Pythagore');
    let g = await lireGrille(s2.page);
    console.log(`     colonnes : ${g.ligne}`);
    console.log(`     marches  : ${g.marches.map(m => `${m.nom} [${m.col}]`).join(' | ')}`);
    dire(g.cols.some(c => c.cle === '·') && g.cols.some(c => c.cle === '2'),
        'les marches sans propositions sont grisées, les autres montent');
    dire(g.portee === '', 'pas d\'interrupteur dans Pythagore');
    await s2.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-5-pythagore.png');
    await s2.page.locator('[data-apercu] .cfg-prog[data-prog="defini"]').click();
    await dormir(300);
    g = await lireGrille(s2.page);
    console.log(`     défini   : ${g.ligne}  · ${g.titre}`);
    dire(/dans la marche « /.test(g.titre), 'en « Je définis », le titre nomme la marche à QCM qu\'on règle', g.titre);
    await s2.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-6-pythagore-defini.png');
    dire(s2.erreurs.length === 0, 'aucune erreur de page', s2.erreurs.join(' | '));
} finally {
    await s2.fermer();
}

// ── 5 · AU POSTE : L'INTITULÉ AU SURVOL ──
// Rémy : « peut-être l'intitulé de la question quand on passe la souris
// dessus ». Seulement à la souris : au doigt, toucher la colonne fait venir la
// bulle.
console.log('\n── 5 · AU POSTE (1100 px) : L\'INTITULÉ AU SURVOL ──');
const s3 = await ouvrirSonde({ largeur: 1100, hauteur: 900 });
try {
    await s3.identifier();
    await s3.poserParcours(['calc-prio-resultat']);
    await dormir(600);
    await s3.cliquer('.path-step', 'la rangée de l\'étape');
    await s3.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s3.doitExister('[data-apercu] .cfg-grille', 'la grille de l\'aide');
    // ON DÉFILE D'ABORD, puis on survole — comme une main. Survoler une
    // colonne hors de l'écran la fait défiler, et tout défilement referme
    // l'infobulle (`hideTip` sur `scroll`) : la mesure lirait une bulle que
    // personne n'aurait le temps de voir disparaître.
    await s3.page.locator('[data-apercu] .cfg-g-col[data-q="4"]').scrollIntoViewIfNeeded();
    await dormir(300);
    await s3.page.locator('[data-apercu] .cfg-g-col[data-q="4"]').hover();
    await dormir(250);
    const tip = await s3.page.evaluate(() => {
        const t = document.querySelector('.cfg-tip.cfg-tip--on');
        const col = document.querySelector('[data-apercu] .cfg-g-col[data-q="4"]').getBoundingClientRect();
        const marches = document.querySelector('[data-apercu] .cfg-g-marches');
        const m = marches ? marches.getBoundingClientRect() : null;
        if (!t) return null;
        const b = t.getBoundingClientRect();
        return { texte: t.textContent.trim(), dessous: b.top >= col.bottom, couvreMarches: m ? b.bottom > m.top && b.top < m.bottom : false };
    });
    console.log(`     infobulle : ${tip ? tip.texte : '(aucune)'}`);
    dire(!!tip && /^Question 4\s*:\s*\S/.test(tip.texte), 'au survol, l\'intitulé de la question 4');
    dire(!!tip && tip.dessous && !tip.couvreMarches, 'sous la colonne, sans couvrir les marches');
    await s3.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r150-7-poste-survol.png');
    // LE TROU SOUS LA BULLE (remarque 153) : Rémy en voyait quarante pixels au poste.
    const trou = await s3.page.evaluate(() => {
        const b = document.querySelector('[data-apercu] [data-bulle]').getBoundingClientRect();
        const g = document.querySelector('[data-apercu] .cfg-grille').getBoundingClientRect();
        return Math.round(g.top - b.bottom);
    });
    dire(trou >= 4 && trou <= 22, 'au poste, la bulle se pose sur la grille, sans trou', `${trou} px`);
    dire(s3.erreurs.length === 0, 'aucune erreur de page', s3.erreurs.join(' | '));
} finally {
    await s3.fermer();
}
console.log(rouges ? `\n${rouges} point(s) rouge(s).` : '\nTOUT EST VERT.');
process.exit(rouges ? 1 : 0);
