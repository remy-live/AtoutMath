// LA LIGNE SIMPLE DU MOT ET SA FENÊTRE « METTRE EN FORME » (remarque 237,
// maquette 2B). Rémy : « je pense que pour tout ce qui est mise en forme il
// faut ouvrir qqch non ? là une simple ligne c'est bien » — puis « 2B ».
//
//   node tools/sondeMiseEnForme.mjs [largeur]
import { ouvrirSonde } from './sonde.mjs';
const LARG = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur: LARG, hauteur: 900 });
const p = s.page;
const ok = (c, m, d = '') => console.log(`  ${c ? '✓' : '✗'} ${m}${d ? ' — ' + d : ''}`);
const etape = () => p.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const m = state.currentPath.steps.find(z => z.message !== undefined || z.genre === 'message');
    return m ? m.message : null;
});
try {
    await s.identifier();
    await p.locator('text=Préparer').first().click();
    await p.waitForTimeout(1500);
    await s.poserParcours(['calc-add', 'num-rang']);
    await p.click('#btn-ajouter-mot');
    await p.waitForTimeout(500);
    await s.doitEtreUnique('.path-step--mot');
    const ligne = '.path-step--mot';

    // 1. Une ligne : pas de titre, pas de barre, pas d'aperçu.
    const dedans = await p.evaluate((sel) => {
        const r = document.querySelector(sel);
        return { titre: !!r.querySelector('.path-mot-titre'), barre: !!r.querySelector('.bec-barre'),
            apercu: !!r.querySelector('.bec-apercu'), focus: document.activeElement?.className || '',
            haut: Math.round(r.getBoundingClientRect().height) };
    }, ligne);
    ok(!dedans.titre && !dedans.barre && !dedans.apercu, 'UNE SIMPLE LIGNE : ni titre, ni barre, ni aperçu', JSON.stringify(dedans));
    ok(/path-mot-texte/.test(dedans.focus), 'LE CURSEUR EST DÉJÀ DANS LA LIGNE', dedans.focus);

    // 2. On tape, on sort : la ligne montre le rendu (fraction en colonnes).
    await p.keyboard.type('Aujourd\'hui on revoit 3/4 : prenez votre cahier.');
    await p.keyboard.press('Enter');
    await p.waitForTimeout(300);
    const rendu = await p.evaluate((sel) => {
        const r = document.querySelector(sel);
        const z = r.querySelector('.path-mot-rendu');
        return { vu: !z.hidden, fraction: !!z.querySelector('.fraction'), plat: /3\/4/.test(z.textContent),
            champCache: r.querySelector('.path-mot-texte').hidden, haut: Math.round(r.getBoundingClientRect().height) };
    }, ligne);
    ok(rendu.vu && rendu.fraction && !rendu.plat && rendu.champCache, 'HORS DU CHAMP, LA LIGNE MONTRE LE RENDU, FRACTION EN COLONNES', JSON.stringify(rendu));
    ok((await etape())?.texte?.includes('3/4'), 'CE QU\'ON A TAPÉ EST ENREGISTRÉ SANS BOUTON');
    await s.photo('#path-container', `tools/tmp/ligne-mot-simple-${LARG}.png`);

    // 3. Un clic sur le rendu rend le champ, texte brut.
    await p.click(`${ligne} .path-mot-rendu`);
    await p.waitForTimeout(200);
    const brut = await p.evaluate(() => ({ f: document.activeElement?.className, v: document.activeElement?.value }));
    ok(/path-mot-texte/.test(brut.f) && /3\/4/.test(brut.v), 'UN CLIC SUR LE RENDU REND LE TEXTE BRUT À ÉCRIRE', brut.v);
    await p.keyboard.press('Enter');

    // 4. « ✎ Mise en forme » ouvre la fenêtre.
    await s.doitEtreUnique(`${ligne} [data-mot-forme]`);
    await p.click(`${ligne} [data-mot-forme]`);
    await p.waitForSelector('[data-mise-en-forme]');
    await s.doitEtreUnique('[data-mise-en-forme]');
    const fen = await p.evaluate(() => {
        const f = document.querySelector('[data-mise-en-forme]');
        return { zone: f.querySelector('.pmf-zone').value, barre: !!f.querySelector('.bec-barre'),
            focus: document.activeElement?.className, rendu: !!f.querySelector('.pmf-rendu .fraction'),
            decompte: f.querySelector('.pmf-decompte').textContent };
    });
    ok(fen.barre && /3\/4/.test(fen.zone) && /pmf-(titre|zone)/.test(fen.focus), 'LA FENÊTRE S\'OUVRE AVEC LE TEXTE, LA BARRE, LE CURSEUR DEDANS', JSON.stringify(fen));
    ok(fen.rendu && /Lis bien… encore \d+ s/.test(fen.decompte), 'À DROITE, CE QUE L\'ÉLÈVE VERRA ET SON DÉCOMPTE', fen.decompte);

    // 5. Titre + une seconde ligne en gras par la barre ; rien n'est écrit avant « Enregistrer ».
    await p.fill('.pmf-titre', 'Avant de commencer');
    await p.click('.pmf-zone');
    await p.keyboard.press('End');
    await p.keyboard.press('Control+End');
    await p.keyboard.press('Enter');
    await p.keyboard.type('Attention : la consigne change.');
    // sélectionner « Attention » puis G
    await p.evaluate(() => { const z = document.querySelector('.pmf-zone'); const i = z.value.indexOf('Attention'); z.setSelectionRange(i, i + 9); });
    await p.click('[data-mise-en-forme] [data-ecrire="gras"]');
    await p.waitForTimeout(200);
    const avantOk = await etape();
    ok(!avantOk.titre && !/Attention/.test(avantOk.texte), 'RIEN N\'EST ENREGISTRÉ AVANT « ENREGISTRER »');
    const droite = await p.evaluate(() => {
        const f = document.querySelector('[data-mise-en-forme]');
        return { titre: f.querySelector('.pmf-rendu-titre')?.textContent, gras: [...f.querySelectorAll('.pmf-rendu b')].map(b => b.textContent), d: f.querySelector('.pmf-decompte').textContent };
    });
    ok(droite.titre === 'Avant de commencer' && droite.gras.includes('Attention'), 'LE RENDU SUIT : TITRE ET GRAS', JSON.stringify(droite));
    await s.photo('[data-mise-en-forme]', `tools/tmp/fenetre-mise-en-forme-${LARG}.png`);
    await p.click('[data-pmf-ok]');
    await p.waitForTimeout(500);
    const apres = await etape();
    ok(apres.titre === 'Avant de commencer' && /\*Attention\*/.test(apres.texte) && /\n/.test(apres.texte), 'ENREGISTRER POSE LE TITRE ET LE TEXTE SUR DEUX LIGNES', JSON.stringify(apres));

    // 6. Sur plusieurs lignes : la ligne montre le rendu, et le clic ROUVRE la fenêtre
    // (un champ d'une ligne effacerait le retour à la ligne).
    const l2 = await p.evaluate((sel) => {
        const r = document.querySelector(sel);
        return { rendu: !r.querySelector('.path-mot-rendu').hidden, titre: r.querySelector('.path-mot-rendu-titre')?.textContent,
            haut: Math.round(r.getBoundingClientRect().height), fen: document.querySelectorAll('[data-mise-en-forme]').length };
    }, ligne);
    ok(l2.rendu && l2.titre === 'Avant de commencer' && l2.fen === 0, 'LA FENÊTRE FERMÉE, LA LIGNE MONTRE TITRE ET RENDU', JSON.stringify(l2));
    await s.photo('#path-container', `tools/tmp/ligne-mot-titre-${LARG}.png`);
    await p.click(`${ligne} .path-mot-rendu`);
    await p.waitForTimeout(400);
    ok(await p.locator('[data-mise-en-forme]').count() === 1, 'PLUSIEURS LIGNES : LE CLIC ROUVRE LA FENÊTRE, PAS LE CHAMP');
    // Annuler ne change rien.
    await p.fill('.pmf-zone', 'effacé');
    await p.click('[data-pmf-annuler]');
    await p.waitForTimeout(400);
    ok(/\n/.test((await etape()).texte), 'ANNULER NE CHANGE RIEN');
    // Le texte n'a pas été aplati par un passage dans le champ.
    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }
