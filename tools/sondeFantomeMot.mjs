// LE FANTÔME DU MESSAGE (remarque 236). Rémy : « j'aimerais bien voir le
// fantôme du message ». On glisse « 💬 Un message » au-dessus du parcours,
// on photographie PENDANT le glisser, puis on lâche.
//
// Le glisser natif se rejoue par de vrais DragEvent partageant UN DataTransfer,
// envoyés à l'élément qui se trouve sous le point : c'est ce que fait le
// navigateur, et ce que `page.dragAndDrop` ne laisse pas suspendre au milieu.
//
//   node tools/sondeFantomeMot.mjs [largeur]
import { ouvrirSonde } from './sonde.mjs';
const LARG = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur: LARG, hauteur: 900 });
const p = s.page;
const ok = (c, m, d = '') => console.log(`  ${c ? '✓' : '✗'} ${m}${d ? ' — ' + d : ''}`);
try {
    await s.identifier();
    await p.locator('text=Préparer').first().click();
    await p.waitForTimeout(1500);
    await s.poserParcours(['calc-add', 'num-rang', 'calc-add']);
    await p.waitForTimeout(600);
    await s.doitEtreUnique('#btn-ajouter-mot');
    await s.doitExister('#path-container .path-step');

    // Le point visé : juste sous le haut de la DEUXIÈME ligne → rang 1.
    const r = await p.locator('#path-container .path-step').nth(1).boundingBox();
    const x = r.x + 60, y = r.y + 6;
    const etat = await p.evaluate(({ x, y }) => {
        const dt = new DataTransfer();
        window.__dt = dt;
        const btn = document.getElementById('btn-ajouter-mot');
        btn.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
        const sous = document.elementFromPoint(x, y);
        for (const t of ['dragenter', 'dragover']) sous.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
        const f = document.querySelector('[data-fantome-mot]');
        const rows = [...document.querySelectorAll('#path-container .path-step')];
        return { fantome: !!f, rang: f && f.dataset.rang,
            entre: f ? [f.previousElementSibling && f.previousElementSibling.querySelector('.path-step-name')?.textContent,
                        f.nextElementSibling && f.nextElementSibling.querySelector('.path-step-name')?.textContent] : null,
            lignes: rows.length };
    }, { x, y });
    ok(etat.fantome, 'LE FANTÔME APPARAÎT PENDANT LE GLISSER', `rang ${etat.rang}, entre « ${etat.entre?.[0]} » et « ${etat.entre?.[1]} »`);
    ok(etat.lignes === 3, 'IL NE SE COMPTE PAS COMME UNE ÉTAPE', `${etat.lignes} lignes`);
    await p.waitForTimeout(200);
    await s.photo('#path-container', `tools/tmp/fantome-mot-${LARG}.png`);

    // On le promène vers la fin : il suit.
    const der = await p.locator('#path-container .path-step').nth(2).boundingBox();
    const rang2 = await p.evaluate(({ x, y }) => {
        const sous = document.elementFromPoint(x, y);
        sous.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: window.__dt }));
        return document.querySelectorAll('[data-fantome-mot]').length + ' / rang ' + document.querySelector('[data-fantome-mot]')?.dataset.rang;
    }, { x: der.x + 60, y: der.y + der.height - 4 });
    ok(/^1 \/ rang 3$/.test(rang2), 'IL SUIT LE CURSEUR, SANS SE DÉDOUBLER', rang2);

    // On le ramène au rang 1 et l'on lâche : le mot tombe où était le fantôme.
    const r1 = await p.locator('#path-container .path-step').nth(1).boundingBox();
    const apres = await p.evaluate(async ({ x, y }) => {
        let sous = document.elementFromPoint(x, y);
        sous.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: window.__dt }));
        const rangVu = document.querySelector('[data-fantome-mot]')?.dataset.rang;
        sous = document.elementFromPoint(x, y);
        sous.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: window.__dt }));
        document.getElementById('btn-ajouter-mot').dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: window.__dt }));
        const { state } = await import('./js/core/state.js');
        return { rangVu, ordre: state.currentPath.steps.map(z => z.genre === 'message' || z.message !== undefined ? 'MOT' : z.exerciseId).join(' | '),
            reste: document.querySelectorAll('[data-fantome-mot]').length };
    }, { x: r1.x + 60, y: r1.y + 6 });
    ok(apres.ordre.split(' | ')[Number(apres.rangVu)] === 'MOT', 'LE MOT TOMBE OÙ ÉTAIT LE FANTÔME', `rang ${apres.rangVu} : ${apres.ordre}`);
    ok(apres.reste === 0, 'LE FANTÔME S\'EN VA AU DÉPÔT');

    // Glisser abandonné (lâché ailleurs, ou Échap) : plus de fantôme non plus.
    const abandon = await p.evaluate(({ x, y }) => {
        const dt = new DataTransfer();
        const btn = document.getElementById('btn-ajouter-mot');
        btn.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
        document.elementFromPoint(x, y).dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer: dt }));
        const avant = document.querySelectorAll('[data-fantome-mot]').length;
        btn.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
        return `${avant} → ${document.querySelectorAll('[data-fantome-mot]').length}`;
    }, { x: r1.x + 60, y: r1.y + 6 });
    ok(abandon === '1 → 0', 'GLISSER ABANDONNÉ : LE FANTÔME S\'EN VA', abandon);
    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }
