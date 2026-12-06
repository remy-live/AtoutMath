// LE PAS À PAS, JOUÉ LIGNE À LIGNE — chaque ligne DEMANDÉE doit passer.
//
//   node tools/sondePasAPas.mjs              (≈ 1 minute)
//
// TROUVÉ le 6 décembre en écrivant le brouillon testé (remarque 91) : sur
// « Développer pas à pas », la première ligne attendue de (x + 4)(x + 7) —
// « x×x + x×7 + 4×x + 4×7 » — était refusée par « il reste un produit de deux
// nombres », sans compter d'essai : l'élève restait bloqué devant la ligne
// qu'on lui demandait. Et recopier « (x + 6)(x + 6) » pour (x + 6)² était
// compté comme la RÉPONSE, juste.
//
// La sonde tape, pour chaque question, les lignes que l'item dit attendre
// (`meta.etapes[i].montrer`), puis la réponse ; et elle vérifie que la chaîne
// avance d'une ligne à chaque fois, et que la question est comptée à la fin.

import { ouvrirSonde } from './sonde.mjs';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};
const CAS = [
    ...['1', '4', '5', '6', '8', '9', '10', '11'].map(m => ({ exo: 'dev-pas', marche: m })),
    ...['12', '13'].map(m => ({ exo: 'dev-bilan', marche: m })),
    ...['1', '2', '3', '4', '5', '6', '7'].map(m => ({ exo: 'fac-pas', marche: m }))
];

const s = await ouvrirSonde({ largeur: 1280, hauteur: 800 });
await s.identifier();
const ecrire = (texte) => s.page.evaluate((t) => {
    for (let i = 0; i < 90; i++) document.querySelector('[data-eff]').click();
    const manque = [];
    for (const c of t.replace(/\s+/g, '').replace(/-/g, '−')) {
        const b = [...document.querySelectorAll('[data-t]')].find(x => x.dataset.t === c);
        if (b) b.click(); else manque.push(c);
    }
    return manque.join('');
}, texte);

for (const c of CAS) {
    const raté = await s.ouvrirExercice(c.exo, { marches: [c.marche], etapes: 'oui' }, { questions: 2 });
    if (raté) { dire(`${c.exo} ${c.marche} s'ouvre`, false, raté); continue; }
    await s.doitExister('[data-valider]', 'le bouton « Valider »');
    const q = await s.page.evaluate(() => {
        const it = window.__sondeRunner.session.item;
        const juste = (it.choices || []).find(x => x.correct) || {};
        return { enonce: it.prompt.text, lignes: (it.meta.etapes || []).filter(e => !e.note).map(e => e.montrer),
            reponse: it.reponsePapier || juste.texte || String(juste.label || '').replace(/<[^>]+>/g, '') };
    });
    let ok = true, detail = '';
    for (const [i, ligne] of q.lignes.entries()) {
        const manque = await ecrire(ligne);
        await s.page.evaluate(() => document.querySelector('[data-valider]').click());
        await s.page.waitForTimeout(1000);
        const faites = await s.page.evaluate(() => [...document.querySelectorAll('[data-etape] [data-val]')].filter(x => x.textContent.trim()).length);
        if (manque || faites < i + 1) {
            ok = false;
            detail = `ligne ${i + 1} « ${ligne} » ${manque ? `intapable (${manque})` : 'refusée'} : ${await s.page.evaluate(() => document.querySelector('[data-note]').textContent.slice(0, 90))}`;
            break;
        }
    }
    dire(`${c.exo} ${c.marche} — ${q.enonce} : ${q.lignes.length} ligne(s) demandée(s), toutes acceptées`, ok, detail);
    if (!ok) continue;
    // L'ÉNONCÉ RECOPIÉ N'EST PAS LA RÉPONSE.
    await ecrire(q.reponse.replace(/x2/g, 'x²'));
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(2300);
    const justes = await s.page.evaluate(() => window.__sondeRunner.session.correctCount);
    dire(`${c.exo} ${c.marche} — la réponse ${q.reponse} est comptée`, justes === 1, `justes ${justes}`);
}
dire('aucune fenêtre native ni erreur de page', s.erreurs.length === 0 && s.fenetresNatives.length === 0,
    [...s.erreurs, ...s.fenetresNatives].join(' | ').slice(0, 300));
await s.fermer();
console.log(ratés ? `\n${ratés} exigence(s) non tenue(s).` : '\nTout tient.');
process.exit(ratés ? 1 : 0);
