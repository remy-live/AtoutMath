// L'ESCALIER DE L'AIDE RECOMMENCE À CHAQUE MARCHE (remarque 146).
//
// Rémy : « On peut séparer une marche en qcm à 2 puis 4 puis réponse libre ? »
// Puis, à la question du défaut : « par défaut partout ».
//
//   node tools/escalierParMarche.mjs
//
// COMME UN ÉLÈVE, PAR SA PORTE. Le professeur donne « Priorités : le
// résultat » (des bulles, un nombre à trouver), douze questions sur deux
// marches — six chacune. L'élève répond juste à tout. Avant de répondre à
// chaque question, on lit ce qu'il a sous les yeux : combien de propositions,
// ou le pavé.
//
// ATTENDU, une marche de six : 2, 2, puis 4 (ici 3, tout ce que l'exercice
// donne), puis le clavier — et
// la seconde marche RECOMMENCE à deux propositions. Avant, l'escalier courait
// sur les douze : la seconde marche commençait au clavier.
//
// Puis la case décochée (`escalierParMarche: false`) : l'ancien escalier.

import { ouvrirSonde } from './sonde.mjs';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

/** Ce que l'élève a sous les yeux : « 2 », « 4 », ou « ⌨ » pour le pavé. */
async function forme(page) {
    return page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        const r = (window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item)
            ? window.__sondeRunner : state.activeSequenceRunner;
        const s = r && r.session;
        const vu = (el) => { const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
        const pave = [...document.querySelectorAll('#game-layer .numpad-device, #game-layer .pav-tactile')].some(vu);
        const bulles = [...document.querySelectorAll('#game-layer .bubble, #game-layer [data-choix-i]')]
            .filter(vu).filter(el => el.dataset.eliminated !== '1' && !el.closest('.pav-tactile')).length;
        return { dit: pave ? '⌨' : String(bulles), marche: s && s.marche ? s.marche.id : '—' };
    });
}

async function jouer(s, reglages) {
    await s.donnerUneSeance([['calc-prio-resultat', { nbItems: 12, marches: ['1', '2'], ...reglages }]],
        { imposer: true, politique: { mode: 'apprentissage' } });
    const e = await s.entrerCommeEleve();
    const vus = [];
    const repondre = e.repondre.bind(e);
    // AVANT CHAQUE RÉPONSE, ON REGARDE : c'est l'écran de la question, pas
    // celui de la correction.
    e.repondre = async (o) => { vus.push(await forme(e.page)); return repondre(o); };
    const r = await e.faireLaSeance({ juste: true, questions: 12 });
    if (process.env.SONDE_DIRE) console.log(JSON.stringify({ fin: r.fin, ecrans: r.ecrans, derniers: r.derniers, ecran: r.ecran }).slice(0, 900));
    await e.fermer();
    return { vus, fin: r.fin };
}

const s = await ouvrirSonde({ largeur: 1280, hauteur: 900 });
try {
    await s.identifier();

    console.log('\n── 1 · PAR DÉFAUT : L\'ESCALIER RECOMMENCE À CHAQUE MARCHE ──');
    const a = await jouer(s, {});
    console.log('   ' + a.vus.map(v => `${v.dit}`).join(' · ') + `   (marches : ${a.vus.map(v => v.marche).join('')})`);
    const m1 = a.vus.filter(v => v.marche === '1').map(v => v.dit);
    const m2 = a.vus.filter(v => v.marche === '2').map(v => v.dit);
    dire(a.vus.length === 12, 'douze questions jouées', `${a.vus.length} (${a.fin})`);
    // LE PALIER DU MILIEU, C'EST « PLUS DE DEUX » : « 4 propositions » veut dire
    // « jusqu'à quatre », et cet exercice n'en donne que trois.
    const plus = (l) => l.some(d => d !== '⌨' && Number(d) > 2);
    dire(m1[0] === '2' && plus(m1) && m1[m1.length - 1] === '⌨', 'la marche 1 monte : 2, puis plus, puis le clavier', m1.join(' '));
    dire(m2[0] === '2', 'la marche 2 RECOMMENCE à deux propositions', m2.join(' '));
    dire(plus(m2) && m2[m2.length - 1] === '⌨', 'et remonte jusqu\'au clavier', m2.join(' '));

    console.log('\n── 2 · CASE DÉCOCHÉE : L\'ANCIEN ESCALIER, SUR L\'EXERCICE ENTIER ──');
    const b = await jouer(s, { escalierParMarche: false });
    console.log('   ' + b.vus.map(v => `${v.dit}`).join(' · '));
    const b2 = b.vus.filter(v => v.marche === '2').map(v => v.dit);
    dire(b2.length > 0 && b2[0] === '⌨', 'la marche 2 reste au clavier, comme avant', b2.join(' '));

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const er of s.erreurs.slice(0, 3)) console.log('  !', er);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nL\'ESCALIER RECOMMENCE À CHAQUE MARCHE.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);
