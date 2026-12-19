// LES TRIANGLES PARTICULIERS, DANS LES DEUX SENS (remarque 238), comme un élève.
// Rémy : « on n'a pas d'exercice de codage de triangle particulier ou
// réciproquement si ? », puis « les 2 ».
//
//   node tools/sondeTriangles.mjs [largeur]      (1440 par défaut, 390 au doigt)
import { ouvrirSonde } from './sonde.mjs';

const LARG = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur: LARG, hauteur: LARG < 768 ? 844 : 900 });
const p = s.page;
const ok = (c, m, d = '') => console.log(`  ${c ? '✓' : '✗'} ${m}${d ? ' — ' + d : ''}`);
const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const item = () => p.evaluate(() => {
    const it = window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item;
    return it ? { meta: it.meta, answer: it.answer, id: it.seed } : null;
});
// UN ITEM NEUF, ET NON UNE DURÉE : la figure suivante arrive après la carte de
// réussite, plus tard que 900 ms. Mesuré : attendue à 900 ms, elle « n'arrivait
// pas » ; à 2,5 s, elle était là.
const itemChange = (seed) => p.waitForFunction((g) => {
    const it = window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item;
    return !!it && it.seed !== g;
}, seed, { timeout: 8000 }).then(() => true, () => false);
// ET LE MÊME GUET APRÈS `ouvrirExercice` : sans lui, la sonde comptait les
// marques de la figure de l'exercice PRÉCÉDENT, encore à l'écran (4 au lieu de 2).
const ouvrir = async (id, params) => {
    const avant = await item();
    await s.ouvrirExercice(id, params);
    await itemChange(avant ? avant.id : null);
    await dormir(400);
};
const statut = () => p.evaluate(() => (document.querySelector('.cg-status') || {}).textContent || '');

try {
    await s.identifier();

    // ─────────────── CODE LE TRIANGLE : un isocèle, toujours tourné ───────────────
    console.log('CODE LE TRIANGLE');
    await ouvrir('geo-coder-triangle', { familles: ['tri-isocele'], penchee: 'toujours' });
    await s.doitExister('.cg-svg');
    const fig = await p.evaluate(() => ({
        sommets: document.querySelectorAll('.cg-svg .cg-sommet').length,
        segs: [...document.querySelectorAll('.cg-cible--seg')].map(e => e.dataset.seg),
        pts: [...document.querySelectorAll('.cg-cible--pt')].map(e => e.dataset.pt),
        enonce: (document.querySelector('.cg-contexte') || {}).textContent.trim()
    }));
    ok(fig.sommets === 3 && fig.segs.join() === 'AB,BC,AC' && fig.pts.join() === 'A,B,C',
        'UN TRIANGLE : trois sommets, trois côtés, trois angles, ni D ni O', JSON.stringify(fig));
    const it1 = await item();
    const sommet = it1.meta.sommet;
    ok(new RegExp(`isocèle en ${sommet}`).test(fig.enonce), 'LA CONSIGNE NOMME LE SOMMET PRINCIPAL', fig.enonce);
    const jambes = fig.segs.filter(id => id.includes(sommet));
    const base = fig.segs.find(id => !id.includes(sommet));

    // Le geste de l'élève : un toucher sur un segment pose un trait.
    const toucher = async (id, fois = 1) => {
        for (let k = 0; k < fois; k++) { await p.click(`.cg-cible--seg[data-seg="${id}"]`); await dormir(120); }
    };
    // L'ERREUR FRÉQUENTE D'ABORD : on code aussi la base, d'une autre marque.
    await toucher(jambes[0]); await toucher(jambes[1]); await toucher(base, 2);
    await p.click('[data-valider]');
    await dormir(500);
    const dit = await statut();
    ok(/n'a la même longueur qu'aucun autre côté : on ne le code pas/.test(dit),
        'LA BASE CODÉE : LA CORRECTION DIT POURQUOI', dit);
    // LA CARTE DE CORRECTION SE FERME PAR SON BOUTON, comme le fait l'élève :
    // son voile recouvre la figure tant qu'elle est là.
    const fermer = p.locator('.fb-card--blocking .fb-close');
    if (await fermer.count()) await fermer.first().click();
    await p.waitForSelector('.fb-veil', { state: 'detached', timeout: 5000 }).catch(() => {});
    await dormir(300);
    // On retire la marque de la base (2 → 3 → 4 → rien) et l'on valide.
    const encore = await item();
    if (encore && encore.answer === it1.answer) {
        await toucher(base, 3);
        await s.photo('.cg-layout', `tools/tmp/triangle-coder-${LARG}.png`);
        await p.click('[data-valider]');
        ok(await itemChange(it1.id), 'LES DEUX CÔTÉS DU SOMMET, LA BASE NUE : JUSTE, LA FIGURE SUIVANTE ARRIVE');
    } else {
        ok(false, 'la figure a changé après une seule erreur', JSON.stringify(encore));
    }

    // Un triangle rectangle : un seul geste, le petit carré, et rien d'autre.
    await ouvrir('geo-coder-triangle', { familles: ['tri-rectangle'], penchee: 'jamais' });
    await s.doitExister('.cg-svg');
    const it2 = await item();
    await p.click(`.cg-cible--pt[data-pt="${it2.meta.sommet}"]`);
    await dormir(150);
    await p.click('[data-valider]');
    ok(await itemChange(it2.id), `RECTANGLE EN ${it2.meta.sommet} : LE PETIT CARRÉ SEUL SUFFIT`);

    // ─────────────── QUEL EST CE TRIANGLE ? ───────────────
    console.log('QUEL EST CE TRIANGLE ?');
    await ouvrir('geo-nature-triangle', { familles: ['tri-quelconque'], penchee: 'jamais' });
    await s.doitExister('[data-idx]');
    const q = await p.evaluate(() => ({
        figure: !!document.querySelector('.cg-svg'),
        marques: document.querySelectorAll('.cg-svg .cg-marque').length,
        angles: document.querySelectorAll('.cg-svg .cg-angle').length,
        choix: [...document.querySelectorAll('[data-idx]')].map(e => e.textContent.trim())
    }));
    ok(q.figure && q.marques === 0 && q.angles === 0, 'LE PIÈGE : UN TRIANGLE SANS RIEN DE CODÉ', JSON.stringify(q));
    // DEUX OU QUATRE : c'est l'escalier de l'aide de l'activité (deux
    // propositions aux premières questions, puis quatre), pas le générateur.
    ok(q.choix.length >= 2 && q.choix.includes('Triangle quelconque'), 'LA BONNE RÉPONSE EST PROPOSÉE (deux ou quatre selon l\'aide)', q.choix.join(' / '));
    await s.photo('#game-layer', `tools/tmp/triangle-nature-${LARG}.png`);
    // L'erreur que le piège attend : « rectangle ».
    const faux = await p.evaluate(() => {
        const b = [...document.querySelectorAll('[data-idx]')].find(e => /rectangle en/.test(e.textContent));
        if (!b) return null; b.click(); return b.textContent.trim();
    });
    await dormir(700);
    const avis = await p.evaluate(() => (document.querySelector('#game-layer') || document.body).textContent);
    ok(!!faux && /on ne lit que le codage/.test(avis), 'CHOISIR « RECTANGLE » : ON LUI DIT QU\'ON LIT LE CODAGE', faux || '(pas de leurre « rectangle »)');
    await s.photo('#game-layer', `tools/tmp/triangle-nature-faux-${LARG}.png`);

    // Un rectangle isocèle, la bonne réponse.
    await ouvrir('geo-nature-triangle', { familles: ['tri-rectangle-isocele'], penchee: 'toujours' });
    await s.doitExister('[data-idx]');
    const it4 = await item();
    const r = await p.evaluate((nature) => {
        // DANS LA FIGURE DE LA QUESTION, la dernière posée. Mesuré : la page en
        // garde une seconde, celle de l'exercice que la sonde avait ouvert
        // avant — ouvrirExercice le cache sans le détruire (voir sonde.mjs).
        // Le compte sur toute la page disait 4 marques au lieu de 2.
        const svgs = [...document.querySelectorAll('.cg-svg')];
        const f = svgs[svgs.length - 1];
        const cg = { figures: svgs.length, marques: f.querySelectorAll('.cg-marque').length, angles: f.querySelectorAll('.cg-angle').length };
        const b = [...document.querySelectorAll('[data-idx]')].find(e => e.dataset.val === nature);
        if (b) b.click();
        return { ...cg, trouve: !!b };
    }, it4.meta.nature);
    const passe = await itemChange(it4.id);
    ok(r.marques === 2 && r.angles === 1 && r.trouve, 'RECTANGLE ISOCÈLE : DEUX MARQUES, UN PETIT CARRÉ, ET LA BONNE RÉPONSE CLIQUÉE', JSON.stringify(r) + ' ' + it4.meta.nature);
    ok(passe, 'LA RÉPONSE JUSTE FAIT PASSER À LA SUIVANTE');

    // L'ÉNONCÉ RESTE SOUS L'EN-TÊTE, quelle que soit la forme du triangle.
    // Mesuré avant la borne : un triangle rectangle haut et étroit montait à
    // 730 px sur un plateau de 830, et la question commençait 33 px AU-DESSUS
    // du plateau, sous l'en-tête.
    const hauteurs = [];
    for (let k = 0; k < 8; k++) {
        await ouvrir('geo-nature-triangle', { familles: ['tri-rectangle', 'tri-isocele'], penchee: 'toujours' });
        hauteurs.push(await p.evaluate(() => {
            const ca = document.querySelector('#game-layer .canvas-area');
            const svgs = [...ca.querySelectorAll('.cg-svg')];
            const f = svgs[svgs.length - 1].getBoundingClientRect();
            const qs = [...ca.querySelectorAll('.game-question')];
            const q = qs[qs.length - 1].getBoundingClientRect();
            return { dessus: Math.round(q.top - ca.getBoundingClientRect().top), figure: Math.round(f.height), plateau: ca.clientHeight };
        }));
    }
    ok(hauteurs.every(h => h.dessus >= 0 && h.figure <= h.plateau * 0.6),
        'HUIT TRIANGLES TOURNÉS : LA QUESTION SOUS L\'EN-TÊTE, LA FIGURE SOUS 60 % DU PLATEAU',
        hauteurs.map(h => `${h.dessus}/${h.figure}`).join(' '));

    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }
