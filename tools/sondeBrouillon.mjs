// LE BROUILLON TESTÉ, JOUÉ — écrire ses lignes, les tester, valider à la fin.
//
//   node tools/sondeBrouillon.mjs              (≈ 1 minute)
//
// RÉMY, 6 décembre, deux photos de Labomep : « On a ce genre d exercice la ».
// Son écran : « Appuie sur la touche Entrée pour tester tes calculs. Clique sur
// OK seulement pour répondre à la question. Il reste 5 essais et une
// validation. » Ce que cette sonde mesure, en cliquant comme un élève :
//
//   · une ligne FAUSSE se teste, se barre, coûte un essai — et NE COMPTE PAS
//     pour la séance ;
//   · une ligne ÉGALE s'ajoute à la chaîne, vide le champ, offre « Recopier » ;
//   · valider une ligne égale mais PAS FINIE coûte une validation, dit
//     pourquoi, et ne soumet pas ;
//   · la bonne réponse, validée, est comptée ;
//   · deux validations fausses soumettent une erreur ;
//   · et tout cela tient dans l'écran d'un téléphone.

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

for (const ecran of ECRANS) {
    console.log(`\n${ecran.nom.toUpperCase()} — ${ecran.largeur} × ${ecran.hauteur}`);
    const s = await ouvrirSonde({ largeur: ecran.largeur, hauteur: ecran.hauteur });
    await s.identifier();

    /** Écrire au pavé, touche par touche — c'est ce que fait un doigt. */
    const ecrire = (texte) => s.page.evaluate((t) => {
        const manque = [];
        for (const c of t.replace(/\s+/g, '').replace(/-/g, '−')) {
            const b = [...document.querySelectorAll('[data-t]')].find(x => x.dataset.t === c);
            if (b) b.click(); else manque.push(c);
        }
        return manque.join('');
    }, texte);
    const etat = () => s.page.evaluate(() => {
        const r = window.__sondeRunner;
        const b = (el) => { if (!el) return null; const x = el.getBoundingClientRect(); return { bas: x.bottom, l: x.width }; };
        return {
            reste: (document.querySelector('[data-reste]') || {}).textContent || '',
            lignes: [...document.querySelectorAll('[data-brouillon] li')].map(li => ({
                egale: li.classList.contains('ls-ligne--egale'),
                texte: li.querySelector('.ls-membre').textContent.replace(/\s+/g, '') })),
            champ: (document.querySelector('[data-texte]') || {}).textContent || '',
            note: (document.querySelector('[data-note]') || {}).textContent || '',
            recopier: !!document.querySelector('[data-recopier]') && !document.querySelector('[data-recopier]').hidden,
            justes: r.session.correctCount, posees: r.session.history.length,
            verrou: !!r.session.locked,
            bas: Math.max(...['[data-tester]', '[data-valider]', '.ls-rangee:last-child'].map(q => (b(document.querySelector(q)) || { bas: 0 }).bas)),
            haut: innerHeight, deborde: document.documentElement.scrollWidth > innerWidth + 1
        };
    });
    const question = () => s.page.evaluate(() => {
        const it = window.__sondeRunner.session.item;
        return { enonce: it.prompt.text.split(': ').slice(1).join(': '), reponse: it.reponsePapier || '' };
    });

    // ── FACTORISER ─────────────────────────────────────────────────────
    let raté = await s.ouvrirExercice('fac-brouillon', { marches: ['5'], etapes: 'libre' }, { questions: 3 });
    if (raté) { dire('fac-brouillon s\'ouvre', false, raté); await s.fermer(); continue; }
    await s.doitExister('[data-tester]', 'le bouton « Tester ma ligne »');
    await s.doitExister('[data-valider]', 'le bouton « C\'est ma réponse »');
    await s.doitExister('[data-brouillon]', 'la chaîne du brouillon');
    let q = await question();
    let e = await etat();
    dire('à l\'ouverture : 6 essais, 2 validations', /6 essais et 2 validations/.test(e.reste), e.reste);
    dire('le pavé et les deux boutons tiennent dans l\'écran', e.bas <= e.haut && !e.deborde, `bas ${Math.round(e.bas)} / ${e.haut}`);
    if (ecran.nom === 'telephone') await s.photo('body', 'tools/tmp/brouillon-telephone-0.png').catch(() => {});

    // UNE LIGNE FAUSSE.
    await ecrire('x+1');
    await s.page.keyboard.press('Enter');
    await s.page.waitForTimeout(200);
    e = await etat();
    dire('une ligne fausse : barrée, un essai de moins', e.lignes.length === 1 && !e.lignes[0].egale && /5 essais/.test(e.reste), e.reste);
    dire('… et rien n\'est soumis à la séance', e.justes === 0 && !e.verrou && e.posees === 1, `posées ${e.posees}, verrou ${e.verrou}`);

    // LA MÊME, RETESTÉE : pas de second essai.
    await s.page.keyboard.press('Enter');
    await s.page.waitForTimeout(150);
    e = await etat();
    dire('la même ligne retestée ne coûte pas deux fois', /5 essais/.test(e.reste) && e.lignes.length === 1, e.reste);

    // UNE LIGNE ILLISIBLE.
    await s.page.evaluate(() => { for (let i = 0; i < 6; i++) document.querySelector('[data-eff]').click(); });
    await ecrire('(x+');
    await s.page.keyboard.press('Enter');
    await s.page.waitForTimeout(150);
    e = await etat();
    dire('une ligne illisible n\'est pas comptée', /5 essais/.test(e.reste) && /lire/.test(e.note), e.note);

    // UNE LIGNE ÉGALE : l'énoncé recopié.
    await s.page.evaluate(() => { for (let i = 0; i < 6; i++) document.querySelector('[data-eff]').click(); });
    const manque = await ecrire(q.enonce);
    dire(`toutes les touches de « ${q.enonce} » sont au pavé`, manque === '', manque);
    await s.page.evaluate(() => document.querySelector('[data-tester]').click());
    await s.page.waitForTimeout(200);
    e = await etat();
    dire('une ligne égale : dans la chaîne, champ vidé, « Recopier » offert',
        e.lignes.length === 2 && e.lignes[1].egale && e.champ === '' && e.recopier && /4 essais/.test(e.reste), `${e.reste} · champ « ${e.champ} »`);

    // VALIDER UNE LIGNE ÉGALE MAIS PAS FINIE (le champ est vide : c'est la dernière ligne égale).
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(300);
    e = await etat();
    dire('valider ce qui n\'est pas fini : une validation de moins, et pas d\'erreur comptée',
        /1 validation\./.test(e.reste) && !e.verrou && e.justes === 0 && /reste une validation/.test(e.note), `${e.reste} — ${e.note.slice(0, 90)}`);
    if (ecran.nom === 'telephone') await s.photo('body', 'tools/tmp/brouillon-telephone-1.png').catch(() => {});
    if (ecran.nom === 'ordinateur') await s.photo('body', 'tools/tmp/brouillon-ordinateur-1.png').catch(() => {});

    // LA BONNE RÉPONSE.
    await s.page.evaluate(() => { for (let i = 0; i < 60; i++) document.querySelector('[data-eff]').click(); });
    await ecrire(q.reponse);
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(2500);
    e = await etat();
    dire(`la bonne réponse ${q.reponse} est comptée, et l'on passe à la suivante`, e.justes === 1 && e.posees === 2 && /6 essais et 2 validations/.test(e.reste), `justes ${e.justes}, posées ${e.posees}, ${e.reste}`);

    // DEUX VALIDATIONS FAUSSES : la seconde soumet une erreur.
    await ecrire('x');
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(200);
    e = await etat();
    dire('première validation fausse : rien de soumis', !e.verrou && /1 validation\./.test(e.reste), e.reste);
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(600);
    e = await etat();
    const erreur = await s.page.evaluate(() => document.querySelector('[data-champ]').classList.contains('ls-champ--ko') || !!window.__sondeRunner.session.locked);
    dire('seconde validation fausse : l\'erreur est soumise', erreur && e.justes === 1);

    // ── DÉVELOPPER ─────────────────────────────────────────────────────
    raté = await s.ouvrirExercice('dev-brouillon', { marches: ['6'], etapes: 'libre' }, { questions: 2 });
    if (raté) { dire('dev-brouillon s\'ouvre', false, raté); await s.fermer(); continue; }
    await s.doitExister('[data-tester]', 'le bouton « Tester ma ligne »');
    q = await s.page.evaluate(() => {
        const it = window.__sondeRunner.session.item;
        const juste = it.choices.find(c => c.correct);
        return { enonce: it.prompt.text.split(': ').slice(1).join(': '), reponse: juste.texte || juste.label.replace(/<[^>]+>/g, '') };
    });
    const m2 = await ecrire(q.enonce);
    dire(`développer : « ${q.enonce} » se tape au pavé`, m2 === '', m2);
    await s.page.keyboard.press('Enter');
    await s.page.waitForTimeout(200);
    e = await etat();
    dire('développer : l\'énoncé recopié est une ligne égale', e.lignes.length === 1 && e.lignes[0].egale, e.reste);
    // « x2 » SEULEMENT : le 2 final de « 42 » n'est pas un exposant (la sonde
    // s'y est trompée une fois, et accusait le logiciel).
    await ecrire(q.reponse.replace(/x2/g, 'x²'));
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(2500);
    e = await etat();
    dire(`développer : ${q.reponse} validé est compté`, e.justes === 1, `justes ${e.justes}`);

    // ── LE CARRÉ REMARQUABLE, AU BROUILLON ─────────────────────────────
    raté = await s.ouvrirExercice('fac-carre', { marches: ['9'], etapes: 'libre' }, { questions: 2 });
    if (raté) { dire('fac-carre s\'ouvre', false, raté); await s.fermer(); continue; }
    await s.doitExister('[data-tester]', 'le bouton « Tester ma ligne »');
    q = await question();
    await ecrire(q.enonce);
    await s.page.keyboard.press('Enter');
    await s.page.waitForTimeout(200);
    e = await etat();
    dire(`carré remarquable : « ${q.enonce} » recopié est une ligne égale`, e.lignes.length === 1 && e.lignes[0].egale, e.reste);
    await ecrire(q.reponse);
    await s.page.evaluate(() => document.querySelector('[data-valider]').click());
    await s.page.waitForTimeout(2500);
    e = await etat();
    dire(`carré remarquable : ${q.reponse} validé est compté`, e.justes === 1, `justes ${e.justes}`);

    dire('aucune fenêtre native ni erreur de page', s.erreurs.length === 0 && s.fenetresNatives.length === 0,
        [...s.erreurs, ...s.fenetresNatives].join(' | ').slice(0, 300));
    await s.fermer();
}

console.log(ratés ? `\n${ratés} exigence(s) non tenue(s).` : '\nTout tient.');
process.exit(ratés ? 1 : 0);
