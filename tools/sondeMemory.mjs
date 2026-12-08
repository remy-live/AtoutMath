// LE MEMORY DES TABLES, TEL QU'UN ÉLÈVE LE VOIT — et ce que son dessin cache.
//
//   node tools/sondeMemory.mjs [largeur hauteur]
//
// Rémy l'a choisi en premier des trente jeux à redessiner (remarque 135).
// Elle photographie trois moments — le plateau neuf, une paire trouvée et une
// carte retournée, une paire fausse —, et elle exige :
//   · qu'une carte face cachée ne laisse RIEN lire : au centre de la carte,
//     le navigateur désigne le dos, et le dos ne porte aucun texte ;
//   · qu'une carte retournée montre son calcul, lisible (11 px au moins) ;
//   · une opération marquée « × » dans ses coins, un résultat « = » ;
//   · que la carte tourne vraiment (une rotation, pas un changement de fond) ;
//   · que la paire trouvée laisse sa place, et que le plateau tient dans
//     l'écran ;
//   · les règles d'avant : une paire juste compte, une paire fausse va au
//     journal sans entrer au carnet.
// Elle passe aussi sur l'ancien dessin (tools/avantApres.mjs) : les paires se
// trouvent par le TEXTE des cartes, que les deux dessins gardent.
// Photos : tools/tmp/memory-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/memory-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
const cartes = () => s.page.evaluate(() => [...document.querySelectorAll('#game-layer .memory-card')].map((c, i) => ({
    i, texte: c.textContent.trim(), cachee: c.classList.contains('hidden'), trouvee: c.classList.contains('matched'),
})));
const cliquer = (i) => s.page.locator('#game-layer .memory-card').nth(i).click();
const valeur = (t) => (/×/.test(t) ? t.split('×').map(Number).reduce((a, b) => a * b) : Number(t));
const journal = () => s.page.evaluate(async () => {
    const { journal: j } = await import('./js/core/journal.js');
    const e = j.all().filter((x) => x.type === 'attempt');
    // LE CARNET EST `state.errorHistory` — et l'on JETTE s'il n'est pas un
    // tableau : un nom inventé rendait 0, la même réponse qu'un carnet vide.
    const { state } = await import('./js/core/state.js');
    const carnet = state.errorHistory;
    if (!Array.isArray(carnet)) throw new Error('state.errorHistory n\'est pas un tableau : le carnet a changé de nom');
    return { justes: e.filter((x) => (x.payload || x).correct).length, faux: e.filter((x) => !(x.payload || x).correct).length,
        carnet: carnet.length };
});

try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-math-memory', { pairs: 6 }, { questions: 6 });
    exiger(!rate, 'le Memory s\'ouvre', rate || '');
    await s.doitExister('#game-layer .memory-card', 'une carte');
    await dormir(700);
    await s.photo('#game-layer #memory-arena', nom('debut'));
    const carnet0 = (await journal()).carnet;

    // RIEN NE SE LIT SUR UNE CARTE FACE CACHÉE.
    const dos = await s.page.evaluate(() => {
        const c = document.querySelector('#game-layer .memory-card.hidden');
        const r = c.getBoundingClientRect();
        const qui = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const t = c.querySelector('.memory-tourne');
        return {
            qui: qui ? qui.className : null,
            texteDuDos: qui && qui.classList.contains('memory-dos') ? qui.textContent : null,
            couleurTexte: getComputedStyle(qui || c).color,
            rotation: t ? getComputedStyle(t).transform : 'none',
        };
    });
    exiger(dos.qui === 'memory-dos' && dos.texteDuDos === '', 'au centre d\'une carte cachée : le dos, sans texte', JSON.stringify(dos));
    exiger(dos.rotation !== 'none', 'une carte cachée est une carte TOURNÉE (une rotation, pas un fond)', dos.rotation);

    // UNE PAIRE JUSTE.
    let jeu = await cartes();
    const q = jeu.find((c) => /×/.test(c.texte));
    const r = jeu.find((c) => c !== q && !/×/.test(c.texte) && valeur(c.texte) === valeur(q.texte));
    await cliquer(q.i);
    await dormir(500);
    const face = await s.page.evaluate((i) => {
        const c = document.querySelectorAll('#game-layer .memory-card')[i];
        const b = c.getBoundingClientRect();
        const qui = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        const f = c.querySelector('.memory-face');
        const lu = f || c;
        return {
            qui: qui ? (qui.closest('.memory-face') ? 'memory-face' : qui.className) : null,
            taille: parseFloat(getComputedStyle(lu).fontSize),
            coins: f ? [getComputedStyle(f, '::before').content, getComputedStyle(f, '::after').content] : null,
        };
    }, q.i);
    exiger(face.qui === 'memory-face' && face.taille >= 11, 'une carte retournée montre son calcul, lisible', JSON.stringify(face));
    exiger(face.coins && face.coins.every((x) => x === '"×"'), 'une opération porte « × » dans ses coins', JSON.stringify(face.coins));
    await cliquer(r.i);
    await dormir(1300);
    jeu = await cartes();
    exiger(jeu[q.i].trouvee && jeu[r.i].trouvee, 'la paire juste est trouvée', `${q.texte} et ${r.texte}`);
    const place = await s.page.evaluate((i) => {
        const c = document.querySelectorAll('#game-layer .memory-card')[i];
        const b = c.getBoundingClientRect();
        return { w: Math.round(b.width), avant: getComputedStyle(c, '::before').borderTopStyle };
    }, q.i);
    exiger(place.w > 20 && place.avant === 'dashed', 'la paire trouvée laisse sa place, en pointillés', JSON.stringify(place));

    // UN RÉSULTAT RETOURNÉ, ET UNE PHOTO AU MILIEU DE LA PARTIE.
    const res = jeu.find((c) => c.cachee && !/×/.test(c.texte));
    await cliquer(res.i);
    await dormir(600);
    const coinRes = await s.page.evaluate((i) => {
        const f = document.querySelectorAll('#game-layer .memory-card')[i].querySelector('.memory-face');
        return f ? getComputedStyle(f, '::before').content : null;
    }, res.i);
    exiger(coinRes === '"="', 'un résultat porte « = » dans ses coins', String(coinRes));
    await s.photo('#game-layer #memory-arena', nom('pendant'));

    // UNE PAIRE FAUSSE : rouge, puis retournée.
    const faux = jeu.find((c) => c.cachee && c.i !== res.i && /×/.test(c.texte) && valeur(c.texte) !== valeur(res.texte));
    await cliquer(faux.i);
    await dormir(550);
    await s.photo('#game-layer #memory-arena', nom('erreur'));
    await dormir(1700);
    jeu = await cartes();
    exiger(jeu[res.i].cachee && jeu[faux.i].cachee, 'une paire fausse se retourne face cachée');

    const j = await journal();
    exiger(j.justes === 1 && j.faux === 1 && j.carnet === carnet0, 'une paire juste compte, une paire fausse va au journal mais pas au carnet', JSON.stringify(j));

    // LE PLATEAU TIENT DANS L'ÉCRAN.
    const bord = await s.page.evaluate(() => {
        const a = document.querySelector('#game-layer #memory-arena').getBoundingClientRect();
        const hors = [...document.querySelectorAll('#game-layer .memory-card')].filter((c) => {
            const b = c.getBoundingClientRect();
            return b.bottom > a.bottom + 1 || b.right > a.right + 1 || b.left < a.left - 1 || b.top < a.top - 1;
        }).length;
        return { hors, page: document.documentElement.scrollWidth - innerWidth };
    });
    exiger(!bord.hors && bord.page <= 0, 'toutes les cartes tiennent dans l\'arène', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE MEMORY SE LIT, SE RETOURNE ET SE JOUE COMME AVANT.');
