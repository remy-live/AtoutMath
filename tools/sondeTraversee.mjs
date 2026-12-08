// LA TRAVERSÉE PIÉGÉE DANS LE LOGICIEL — ce qu'on voit, ce qui compte, ce qui s'arrête.
//
//   node tools/sondeTraversee.mjs [largeur hauteur] [niveau] [notion]
//
// Rémy, remarques 113 à 115. Elle ouvre l'exercice comme une séance, regarde
// le menu (niveau imposé, rythme au choix), lance une partie, joue SANS SE
// TROMPER — elle ne saute que sur un radeau qui vérifie la règle — jusqu'à
// trois paliers, puis exige :
//   · que chaque palier ait compté pour l'étape, et que rien n'ait été écrit
//     au carnet d'erreurs (« Pas de carnet ») ;
//   · que les fractions du bandeau soient empilées, et le moins le vrai moins ;
//   · qu'en quittant, la boucle, le clavier et le son s'arrêtent.
// Photos : tools/tmp/traversee-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1300', H = '900', NIVEAU = '4e', NOTION = 'carres4'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/traversee-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    // SIX PALIERS À L'ÉTAPE, pour que la sonde garde la main : à trois, le
    // meneur ferme le jeu au troisième palier — mesuré, la boîte disparaissait
    // sous la sonde, et c'était le succès qu'elle cherchait.
    const rate = await s.ouvrirExercice('calc-traversee-piegee', { niveau: NIVEAU, mode: 'zen' }, { questions: 6 });
    exiger(!rate, 'l\'exercice s\'ouvre', rate || '');
    await s.doitExister('#game-layer .tp-hote', 'la boîte du jeu');
    const dansLOmbre = (f, arg) => s.page.evaluate(([code, a]) => {
        const hote = document.querySelector('#game-layer .tp-hote');
        if (!hote) return { disparu: true };
        // eslint-disable-next-line no-new-func
        return new Function('r', 'jeu', 'a', code)(hote.shadowRoot, hote.jeuTraversee, a);
    }, [f, arg]);

    const menu = await dansLOmbre(`
        const vu = (sel) => { const el = r.querySelector(sel); return !!el && el.getClientRects().length > 0; };
        return { niveaux: vu('#start-grades'), rythme: vu('#play-modes'), jouer: vu('#btn-play'),
                 notions: [...r.querySelectorAll('#topic-select option')].map(o => o.textContent) };`);
    exiger(!menu.niveaux && menu.rythme === false && menu.jouer, 'le niveau et le rythme imposés quittent le menu ; JOUER reste',
        JSON.stringify({ niveaux: menu.niveaux, rythme: menu.rythme }));
    exiger(menu.notions.length > 1 && menu.notions[0].includes(NIVEAU.replace('e', 'ème')), 'les notions sont celles du niveau imposé', menu.notions.join(' | '));
    await s.photo('#game-layer .tp-hote', nom('menu'));

    // La notion, comme l'élève la choisit, puis JOUER.
    await dansLOmbre(`const sel = r.getElementById('topic-select'); sel.value = a; sel.dispatchEvent(new Event('change'));
        r.getElementById('btn-play').click();`, NOTION);
    await dormir(800);
    const bandeau = await dansLOmbre(`const t = r.getElementById('rule-text');
        return { texte: t.textContent, html: t.innerHTML, fraction: !!t.querySelector('.fraction'), plat: /\\d\\/\\d/.test(t.textContent) };`);
    console.log('    bandeau :', bandeau.texte);
    exiger(!bandeau.plat, 'aucune fraction à plat dans le bandeau', bandeau.fraction ? 'empilée' : '(pas de fraction dans cette règle)');
    exiger(!/(^|[\s(])-\d/.test(bandeau.texte), 'pas de trait d\'union pour un moins', bandeau.texte);
    await s.photo('#game-layer .tp-hote', nom('jeu'));

    // ── ELLE JOUE SANS SE TROMPER ──────────────────────────────────────────
    const debut = Date.now();
    let paliers = 0, sauts = 0, chutes = 0;
    while (Date.now() - debut < 90000 && paliers < 3) {
        const d = await dansLOmbre(`
            const st = jeu.jeu.etat();
            const p = st.player;
            if (st.mode === 'gameover') { jeu.jeu.jouer(); return { quoi: 'chute', p: jeu.paliers }; }
            if (st.mode !== 'playing' || p.hopping) return { quoi: 'attente', p: jeu.paliers };
            const suivante = st.lanes.get(Math.round(p.row) + 1);
            if (!suivante) return { quoi: 'attente', p: jeu.paliers };
            if (suivante.type === 'bank') { jeu.jeu.bouger('up'); return { quoi: 'berge', p: jeu.paliers }; }
            const centre = p.col + 0.5;
            const bon = suivante.rafts.find(rf => !rf.sunk && rf.isValid && centre >= rf.x + 0.25 && centre <= rf.x + rf.w - 0.25
                && centre + rf.vx * 0.2 >= rf.x + 0.2 && centre + rf.vx * 0.2 <= rf.x + rf.w - 0.2);
            if (bon) { jeu.jeu.bouger('up'); return { quoi: 'saut', p: jeu.paliers }; }
            return { quoi: 'attente', p: jeu.paliers };`);
        if (d.disparu) { console.log('    (la boîte du jeu a disparu)'); break; }
        if (d.quoi === 'saut') sauts++;
        if (d.quoi === 'chute') chutes++;
        // LE COMPTE DU PONT, pas les secteurs d'une partie : après une chute,
        // l'élève rejoue, et les paliers de chaque partie s'ajoutent. Mesuré :
        // cinq chutes, six paliers, l'étape finie et la boîte fermée sous la
        // sonde, qui lisait encore « secteur 1 ».
        paliers = Math.max(paliers, d.p || 0);
        await dormir(45);
    }
    const fin = await dansLOmbre(`return jeu.paliers;`);
    const parRadeau = typeof fin === 'number' ? fin : paliers;
    exiger(parRadeau >= 3, 'trois paliers atteints sans toucher un piège', `${parRadeau} palier(s), ${sauts} saut(s), ${chutes} chute(s), ${Math.round((Date.now() - debut) / 1000)} s`);
    await s.photo('#game-layer .tp-hote', nom('paliers'));

    const compte = await s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js');
        const essais = journal.all().filter(e => e.type === 'attempt' && /palier du secteur/.test((e.payload && e.payload.questionText) || e.questionText || ''));
        const { state } = await import('./js/core/state.js');
        const carnet = (state.errors || state.carnet || []);
        return { essais: essais.length, faux: essais.filter(e => !((e.payload || e).correct)).length,
                 carnet: Array.isArray(carnet) ? carnet.filter(x => /palier|Traversée|radeau/i.test(JSON.stringify(x))).length : 0,
                 resolues: window.__sondeRunner && window.__sondeRunner.itemsResolved ? window.__sondeRunner.itemsResolved.size : null };
    });
    exiger(compte.essais >= 3 && compte.faux === 0, 'chaque palier compte pour l\'étape, comme une réussite', JSON.stringify(compte));
    exiger(compte.carnet === 0, 'rien au carnet d\'erreurs');

    // ── EN QUITTANT, TOUT S'ARRÊTE ────────────────────────────────────────
    //
    // LA BOÎTE PEUT RESTER dans la couche de jeu, cachée : c'est le meneur qui
    // décide de la vider. Ce qui doit s'ARRÊTER, c'est le jeu — mesuré par son
    // horloge, qui n'avance plus, et par le clavier, qui n'est plus pris.
    await s.page.evaluate(() => { const h = document.querySelector('#game-layer .tp-hote'); window.__tpJeu = h && h.jeuTraversee.jeu; });
    await s.fermerExercice();
    await dormir(400);
    const apres = await s.page.evaluate(async () => {
        const t0 = window.__tpJeu.etat().time;
        await new Promise(ok => setTimeout(ok, 600));
        const t1 = window.__tpJeu.etat().time;
        const e = new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true });
        window.dispatchEvent(e);
        const h = document.querySelector('#game-layer .tp-hote');
        return { horloge: t1 - t0, clavierPris: e.defaultPrevented, pontArrete: !h || !h.jeuTraversee.jeu };
    });
    exiger(apres.horloge === 0 && !apres.clavierPris && apres.pontArrete,
        'en quittant : l\'horloge du jeu s\'arrête, et la flèche du clavier n\'est plus prise', JSON.stringify(apres));

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA TRAVERSÉE PIÉGÉE TIENT DANS LE LOGICIEL.');
