// L'ARRONDI SUR LA DROITE, sur le chemin de l'élève.
//
//   node tools/sondeArrondiDroite.mjs [largeur]      (390 : au doigt)
//
// Rémy, 29 novembre : « on voit le 2,52 placé entre 2,5 et 2,6 et on clique
// sur 2,5 […] il faut que visuellement l'élève comprenne ».
//
// Ce que la sonde exige, en touchant comme l'élève :
//   · « voir » : deux bornes, le milieu nommé ; la mauvaise borne fait
//     apparaître les deux distances et dit laquelle est la plus proche ;
//   · « encadrer » : un trait faux se corrige sur place sans compter ; les
//     deux bons traits se nomment, puis la loupe s'ouvre avec le rappel du
//     milieu ; la bonne borne passe à la question suivante ;
//   · zéro erreur de page, zéro fenêtre native.
// Les photos vont dans tools/tmp/arrondi-droite-*.png.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const largeur = Number(process.argv[2]) || 1280;
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur, hauteur: largeur < 768 ? 844 : 960 });
const toucher = async (sel) => {
    const b = await s.page.evaluate((q) => {
        const el = document.querySelector(q);
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        // QUI EST LÀ, au centre : une carte posée dessus prendrait le doigt.
        const qui = document.elementFromPoint(x, y);
        return { x, y, ok: !!qui && (qui === el || el.contains(qui)), qui: qui ? qui.className.baseVal ?? qui.className : '' };
    }, sel);
    if (!b) throw new Error(`rien sous ${sel}`);
    if (!b.ok) console.log(`    (au centre de ${sel} : ${b.qui})`);
    if (largeur < 768) await s.page.touchscreen.tap(b.x, b.y); else await s.page.mouse.click(b.x, b.y);
    await dormir(400);
};
const q = () => s.page.evaluate(() => window.__sondeRunner.session.item.meta.arrondiDroite);
const fermerLaCarte = async () => {
    const f = await s.page.$('.fb-close');
    if (f && await f.isVisible()) { await f.click(); await dormir(800); }
};

try {
    await s.identifier();

    console.log('── 1. Je vois');
    let r = await s.ouvrirExercice('num-arrondi-droite', { marches: ['voir'] }, { questions: 3 });
    exiger(!r, 'l\'exercice s\'ouvre', r || '');
    await s.doitExister('#game-layer svg.ad-svg', 'la droite graduée');
    let a = await q();
    const vu = await s.page.evaluate(() => ({
        consigne: document.querySelector('[data-consigne]').textContent.trim(),
        bornes: document.querySelectorAll('[data-borne]').length,
        milieu: (document.querySelector('.ad-milieu-txt') || {}).textContent || ''
    }));
    exiger(vu.bornes === 2 && /^milieu /.test(vu.milieu), 'deux bornes à toucher, et le milieu nommé', `${vu.consigne} | ${vu.milieu}`);
    await s.photo('#game-layer .ad-scene', `tools/tmp/arrondi-droite-voir-${largeur}.png`);
    const fausse = a.reponse === 'haut' ? 'bas' : 'haut';
    await toucher(`[data-borne="${fausse}"]`);
    await dormir(400);
    const apresFaux = await s.page.evaluate(() => ({
        fleches: document.querySelectorAll('.ad-fleche').length,
        proche: (document.querySelector('.ad-fleche--proche text') || {}).textContent || '',
        dit: (document.querySelector('[data-note]') || {}).textContent || ''
    }));
    exiger(apresFaux.fleches === 2 && apresFaux.proche, 'la mauvaise borne montre les deux distances, la courte en couleur', apresFaux.proche);
    exiger(/le plus proche est/.test(apresFaux.dit), 'et dit laquelle est la plus proche', apresFaux.dit);
    await s.photo('#game-layer .ad-scene', `tools/tmp/arrondi-droite-voir-faux-${largeur}.png`);
    await fermerLaCarte();
    await toucher(`[data-borne="${a.reponse}"]`);
    await dormir(2400);
    await fermerLaCarte();

    console.log('── 2. J\'encadre, puis je choisis');
    r = await s.ouvrirExercice('num-arrondi-droite', { marches: ['encadrer'] }, { questions: 3 });
    exiger(!r, 'la marche « encadrer » s\'ouvre', r || '');
    await s.doitExister('#game-layer [data-cran]', 'les traits à toucher');
    a = await q();
    exiger(await s.page.evaluate(() => !document.querySelector('[data-borne]')), 'pas de borne à choisir avant d\'avoir encadré');
    await s.photo('#game-layer .ad-scene', `tools/tmp/arrondi-droite-encadrer-${largeur}.png`);
    const essais = () => s.page.evaluate(() => window.__sondeRunner.session.history.length);
    const avant = await essais();
    await toucher(`[data-cran="${a.cranHaut}"]`);
    const note = await s.page.evaluate(() => document.querySelector('[data-note]').textContent);
    exiger(/APRÈS/.test(note), 'un trait faux se corrige sur place', note);
    exiger(await essais() === avant, 'et ne compte pas comme une erreur', `${avant} → ${await essais()}`);
    await toucher(`[data-cran="${a.cranBas}"]`);
    await toucher(`[data-cran="${a.cranHaut}"]`);
    const ouvert = await s.page.evaluate(() => ({
        noms: [...document.querySelectorAll('.ad-nombre--trouve')].map(t => t.textContent),
        bornes: document.querySelectorAll('[data-borne]').length,
        rappel: (document.querySelector('[data-rappel]') || {}).textContent || '',
        consigne: document.querySelector('[data-consigne]').textContent.trim()
    }));
    exiger(ouvert.noms.join(' ') === `${a.basTxt} ${a.hautTxt}`, 'les deux traits trouvés se nomment', ouvert.noms.join(' '));
    exiger(ouvert.bornes === 2 && /DESSUS/.test(ouvert.rappel), 'la loupe s\'ouvre, avec le rappel du milieu', `${ouvert.consigne} | ${ouvert.rappel}`);
    await s.photo('#game-layer .ad-scene', `tools/tmp/arrondi-droite-encadrer-loupe-${largeur}.png`);
    const seed = await s.page.evaluate(() => window.__sondeRunner.session.item.seed);
    await toucher(`[data-borne="${a.reponse}"]`);
    await s.photo('#game-layer .ad-scene', `tools/tmp/arrondi-droite-encadrer-juste-${largeur}.png`);
    await dormir(2400);
    await fermerLaCarte();
    const seed2 = await s.page.evaluate(() => window.__sondeRunner.session.item && window.__sondeRunner.session.item.seed);
    exiger(seed2 !== seed, 'la bonne borne passe à la question suivante');

    console.log('── 3. Le milieu');
    r = await s.ouvrirExercice('num-arrondi-droite', { marches: ['milieu'] }, { questions: 3 });
    exiger(!r, 'la marche « milieu » s\'ouvre', r || '');
    await s.doitExister('#game-layer [data-rappel]', 'le rappel du milieu');
    await s.photo('#game-layer .ad-scene', `tools/tmp/arrondi-droite-milieu-${largeur}.png`);

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nL\'ARRONDI SE VOIT SUR LA DROITE.');
