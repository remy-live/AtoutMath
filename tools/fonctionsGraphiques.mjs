// LES GRAPHIQUES DES FONCTIONS — associer, lire une courbe — mesurés en jouant.
//
//   node tools/fonctionsGraphiques.mjs
//
// Remarques 123 et 124 (Rémy, 8 décembre). Au téléphone et au poste :
//   · « Quel Graphique pour Quelle Fonction ? » : QUATRE propositions dès la
//     première question (l'escalier d'aide en montrait deux) ; les repères
//     rangés en grille, dans l'écran ; un leurre choisi dit POURQUOI il est
//     faux ; la bonne proposition est jugée juste ;
//   · « Lire une Courbe » : une vraie courbe dans le repère ; deux cases pour
//     deux antécédents ; tapés DANS L'AUTRE ORDRE, ils sont jugés justes ;
//     « Valider » pas plus bas que la même question sur une droite.
// Photos : tools/tmp/fgr-*.png

import { ouvrirSonde } from './sonde.mjs';

const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
/** La question en cours, lue chez le meneur de la sonde. */
const question = (s) => s.page.evaluate(() => {
    const it = window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item;
    return it ? { answer: String(it.answer), choices: (it.choices || []).map(c => ({ value: c.value, correct: !!c.correct })) } : null;
});
/** Tape un nombre (avec son signe) au pavé, puis « Suivant » / « Valider ». */
const taper = async (s, n) => {
    for (const c of String(Math.abs(n))) await s.page.click(`#game-layer .numpad-key[data-key="${c}"]`);
    if (n < 0) await s.page.click('#game-layer .numpad-key[data-key="±"]');
    await s.page.click('#game-layer [data-validate]');
    await dormir(150);
};
const verdict = (s) => s.page.evaluate(() => ({
    ko: !!document.querySelector('.fb-card--ko'),
    message: ((document.querySelector('.fb-message') || {}).textContent || '').replace(/\s+/g, ' ').trim()
}));

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();
    for (const [l, h] of [[390, 844], [1366, 768]]) {
        await s.page.setViewportSize({ width: l, height: h });
        for (const m of ['assoc-droite', 'assoc-formule']) {
            console.log(`\n${m} (${l} × ${h}) :`);
            await s.ouvrirExercice('alg-fonction-associer', { marches: [m] });
            const q = await question(s);
            const vu = await s.page.evaluate(() => {
                const bs = [...document.querySelectorAll('#game-layer .prio-btn')];
                const r = bs.map(b => b.getBoundingClientRect());
                return { n: bs.length, repères: bs.filter(b => b.querySelector('svg.fd-repere')).length,
                    bas: Math.round(Math.max(...r.map(x => x.bottom))),
                    rangées: new Set(r.map(x => Math.round(x.top / 20))).size,
                    deborde: document.documentElement.scrollWidth - innerWidth };
            });
            exiger(vu.n === 4, 'quatre propositions dès la première question', `${vu.n}`);
            if (m === 'assoc-droite') {
                exiger(vu.repères === 4 && vu.rangées <= (l < 768 ? 2 : 1), 'quatre repères en grille', JSON.stringify(vu));
                await s.page.screenshot({ path: `tools/tmp/fgr-${m}-${l}.png` });
            }
            exiger(vu.bas <= h && vu.deborde <= 0, 'tout dans l\'écran', `${vu.bas} / ${h}`);
            // UN LEURRE D'ABORD : il doit dire pourquoi.
            const faux = q.choices.find(c => !c.correct);
            await s.page.click(`#game-layer .prio-btn[data-val="${faux.value}"]`);
            await dormir(700);
            const v1 = await verdict(s);
            exiger(v1.ko && /coupe|marche|signe|échangés|monte|descend/.test(v1.message), 'un leurre dit pourquoi il est faux', v1.message.slice(0, 110));
            if (m === 'assoc-droite' && l === 390) await s.page.screenshot({ path: `tools/tmp/fgr-leurre-${l}.png` });
        }

        for (const m of ['graph-courbe-antecedents', 'tab-antecedents']) {
            console.log(`\n${m} (${l} × ${h}) :`);
            await s.ouvrirExercice('alg-fonction-courbes', { marches: [m] });
            const q = await question(s);
            const vu = await s.page.evaluate(() => ({
                trous: document.querySelectorAll('#game-layer [data-trou]').length,
                courbe: !!document.querySelector('#game-layer .fd-repere path[stroke-linejoin="round"]'),
                bas: Math.round(document.querySelector('#game-layer [data-validate]').getBoundingClientRect().bottom)
            }));
            exiger(vu.trous === 2, 'deux cases pour deux antécédents', `${vu.trous}`);
            if (m === 'graph-courbe-antecedents') {
                exiger(vu.courbe, 'une vraie courbe dans le repère');
                // La même question sur une DROITE en était déjà à 852 px au téléphone.
                exiger(l >= 768 ? vu.bas <= h : vu.bas <= 853, '« Valider » pas plus bas que sur une droite', `${vu.bas}`);
                await s.page.screenshot({ path: `tools/tmp/fgr-${m}-${l}.png` });
            }
            // DANS L'AUTRE ORDRE : le plus grand d'abord.
            const [x1, x2] = q.answer.split('|').map(Number);
            await taper(s, Math.max(x1, x2));
            await taper(s, Math.min(x1, x2));
            await dormir(600);
            const v = await verdict(s);
            exiger(!v.ko, `tapés dans l'autre ordre (${Math.max(x1, x2)} puis ${Math.min(x1, x2)}), jugés justes`, v.message.slice(0, 80));
        }
    }
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLES GRAPHIQUES SE CHOISISSENT ET LES COURBES SE LISENT.');
