// UNE PLANCHE PAR DIAPORAMA — toutes ses vues côte à côte, image FINIE.
//
//   node tools/planchesDiaporamas.mjs [id …]     → tools/tmp/planche-<id>.png
//
// Le « joli » d'un diaporama ne se compte pas : il se regarde. Faire défiler
// trente-six vues en attendant cinq secondes chacune prend trois minutes ;
// ici les animations sont coupées (chaque morceau à son état final) et les
// vues d'une notion tiennent sur une image. Les feuilles de style sont celles
// de l'application : c'est ce que l'élève verra, à l'animation près.
//
// IL DIT AUSSI ce qu'une image ne dit pas toujours : un texte qui sort du
// cadre, ou deux textes qui se recouvrent.

import { ouvrirSonde } from './sonde.mjs';

const voulus = process.argv.slice(2);
const s = await ouvrirSonde({ largeur: 1500, hauteur: 1000 });
let soucis = 0;
try {
    await s.identifier();
    const ids = await s.page.evaluate(async () => (await import('./js/core/diaporama.js')).DIAPORAMAS.map(d => d.id));
    for (const id of ids.filter(i => !voulus.length || voulus.includes(i))) {
        const vu = await s.page.evaluate(async (id) => {
            const { diaporamaDe } = await import('./js/core/diaporama.js');
            const { afficherEnColonnes } = await import('./js/core/maths/fractionColonne.js');
            const d = diaporamaDe(id);
            let p = document.getElementById('planche');
            if (p) p.remove();
            p = document.createElement('div');
            p.id = 'planche';
            p.style.cssText = 'position:fixed;inset:0;z-index:2000000;background:var(--bg-panel);padding:14px;display:grid;grid-template-columns:repeat(2,1fr);gap:12px;overflow:auto;align-content:start';
            p.innerHTML = '<style>#planche .dp-app,#planche .dp-legende{animation:none;opacity:1}#planche .dp-trace{animation:none;stroke-dashoffset:0}#planche .dp-part{animation:none;opacity:.14}#planche .dp-sort{animation:none;opacity:0}</style>'
                + d.vues.map((v, i) => `<div class="dp" style="border:1px solid var(--border);border-radius:12px;padding:8px"><div class="dp-titre" style="font-size:1.05rem">${i + 1}. ${v.titre}</div><div class="dp-scene" style="border:0">${v.svg}</div><p class="dp-legende" style="min-height:0;font-size:1rem">${afficherEnColonnes(v.legende)}</p></div>`).join('');
            document.body.appendChild(p);
            const soucis = [];
            p.querySelectorAll('.dp-svg').forEach((svg, i) => {
                const b = svg.getBoundingClientRect();
                const textes = [...svg.querySelectorAll('text')].filter(t => getComputedStyle(t).opacity !== '0' && !t.closest('.dp-sort'));
                const boites = textes.map(t => ({ t: t.textContent, r: t.getBoundingClientRect() }));
                boites.forEach(x => { if (x.r.left < b.left - 1 || x.r.right > b.right + 1 || x.r.top < b.top - 1 || x.r.bottom > b.bottom + 1) soucis.push(`vue ${i + 1} : « ${x.t} » sort du cadre`); });
                for (let a = 0; a < boites.length; a++) for (let c = a + 1; c < boites.length; c++) {
                    const A = boites[a].r, C = boites[c].r;
                    const lx = Math.min(A.right, C.right) - Math.max(A.left, C.left), ly = Math.min(A.bottom, C.bottom) - Math.max(A.top, C.top);
                    if (lx > 3 && ly > 6) soucis.push(`vue ${i + 1} : « ${boites[a].t} » et « ${boites[c].t} » se recouvrent`);
                }
            });
            return { n: d.vues.length, soucis, haut: p.scrollHeight };
        }, id);
        await s.page.setViewportSize({ width: 1500, height: Math.min(2400, Math.max(600, vu.haut + 10)) });
        await s.page.screenshot({ path: `tools/tmp/planche-${id}.png` });
        soucis += vu.soucis.length;
        console.log(`${vu.soucis.length ? '✗' : '✓'} ${id} — ${vu.n} vues${vu.soucis.length ? '\n    ' + vu.soucis.join('\n    ') : ''}`);
    }
    await s.page.evaluate(() => { const p = document.getElementById('planche'); if (p) p.remove(); });
} finally {
    await s.fermer();
}
process.exit(soucis ? 1 : 0);
