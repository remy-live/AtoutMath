// L'ÉLÈVE SANS COMPTE, À LA FIN DE SON PARCOURS — remarque 253.
//
// RÉMY : « Est-ce qu'à la fin d'un parcours dont on donne le code, et même si
// du coup rien n'est enregistré, l'élève peut quand même avoir un bilan, ses
// points forts, faibles et même un poly pour travailler, ou à nouveau des
// exercices pour qu'il puisse s'améliorer ? »
//
// La sonde n'identifie PERSONNE. Elle ouvre le lien, rate une notion sur deux,
// et demande ce que l'élève a sous les doigts : ses deux listes, le cours, la
// feuille (téléchargée pour de vrai), les exercices — et que ceux-ci reposent
// SA question, avec les réglages du professeur.
//
//   node tools/sondeFinSansCompte.mjs [largeur] [hors-ligne]   # 1000 par défaut
//   (« hors-ligne » : une tablette préparée, puis le réseau COUPÉ pour de bon)
//   node tools/pdfEnImage.mjs tools/tmp/ma-feuille.pdf tools/tmp/ma-feuille.png 2 1
import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1000;
const horsLigne = process.argv[3] === 'hors-ligne';
const s = await ouvrirSonde({ largeur, hauteur: largeur < 768 ? 844 : 1000 });
let rates = 0;
const dire = (q, ok, d = '') => { if (!ok) rates++; console.log(`  ${ok ? '✓' : '✗'} ${q}${d ? ' — ' + d : ''}`); };

const { lien, code } = await s.page.evaluate(async () => {
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const { makePath, makeStep } = await import('./js/core/path.js');
    const { defaultPolicy } = await import('./js/core/policy.js');
    const path = makePath('Révisions', [
        makeStep('calc-add', { max: 100, retenue: 'avec' }, { nbItems: 5 }),
        makeStep('num-rang', {}, { nbItems: 5 })
    ], defaultPolicy());
    return { lien: Shortcodes.shareUrl(path), code: Shortcodes.codeComplet(path) };
});
if (horsLigne) {
    await s.page.goto(`http://127.0.0.1:${s.port}/?preparer`);
    await s.page.waitForFunction(() => /est prête à travailler sans internet/.test(document.body.innerText), null, { timeout: 60000 });
    await s.ctx.setOffline(true);
    await s.page.goto(`http://127.0.0.1:${s.port}/`);
    await s.page.waitForTimeout(1200);
    await s.page.evaluate(async (c) => { (await import('./js/ui/studentCodeUI.js')).ouvrirUnCode(c); }, code);
} else await s.page.goto(lien);
await s.page.waitForTimeout(1500);

// 1 · L'ÉTAPE RATÉE : la première série à 2 sur 5, puis ce que l'écran propose.
await s.faireLaSeance({ juste: (i) => i >= 3, questions: 5, plafondMs: 30000 });
await s.page.waitForSelector('#btn-run-next', { timeout: 8000 });
const ferme = async () => s.page.evaluate(() => {
    for (const f of document.querySelectorAll('.modal-overlay')) {
        if (f.id === 'run-report-modal') continue;
        const b = [...f.querySelectorAll('button')].find(x => x.checkVisibility() && /^(fermer|ok|super)/i.test(x.textContent.trim()));
        if (b) b.click();
    }
});
await s.page.waitForTimeout(900); await ferme();
await s.page.waitForTimeout(400);
dire('étape ratée : une porte vers le bilan', await s.page.evaluate(() => !!document.querySelector('#btn-run-bilan')?.checkVisibility()));
await s.page.screenshot({ path: `tools/tmp/fin-etape-ratee-${largeur}.png` });
await s.page.click('#btn-run-bilan');
await s.page.waitForSelector('#run-report-modal', { timeout: 8000 });
await s.page.waitForTimeout(900);

// 2 · LE BILAN.
const texte = await s.page.evaluate(() => document.querySelector('#run-report-modal').innerText);
dire('« À travailler » nomme la notion ratée', /À TRAVAILLER[\s\S]*Additionner des entiers/i.test(texte));
dire('le compte dit le premier coup', /2 sur 5 questions du premier coup, 3 après une erreur/.test(texte), (texte.match(/.*premier coup.*/g) || []).join(' | '));
dire('le cours est proposé', await s.page.evaluate(() => !!document.querySelector('[data-cours]')), await s.page.evaluate(() => String([...document.querySelectorAll('[data-cours]')].map(b => `${b.dataset.cours} ${b.hidden ? 'caché (pas de diaporama)' : 'visible'}`))));
await s.page.screenshot({ path: `tools/tmp/fin-bilan-${largeur}.png` });
dire('les boutons tiennent dans l’écran', await s.page.evaluate(() => [...document.querySelectorAll('.report-actions > button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.height >= 36; })),
    await s.page.evaluate(() => [...document.querySelectorAll('.report-actions > button')].map(b => b.innerText.replace(/\s+/g, ' ')).join(' / ')));

// 3 · LE COURS, PUIS LA FEUILLE — faite sur l'appareil, réseau ou pas.
await s.page.evaluate(() => document.querySelector('[data-cours]').scrollIntoView({ block: 'center' }));
await s.page.waitForTimeout(300);
await s.page.screenshot({ path: `tools/tmp/fin-listes-${largeur}.png` });
await s.page.click('[data-cours]:not([hidden])');
await s.page.waitForTimeout(800);
await s.page.screenshot({ path: `tools/tmp/fin-cours-${largeur}.png` });
const devant = await s.page.evaluate(() => { const v = document.querySelector('.dp-svg'); if (!v) return 'aucun dessin'; const b = v.getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return v.contains(e) || (e && e.contains(v)) ? '' : `recouvert par ${e && e.className}`; });
dire('« Voir le cours » s’ouvre DEVANT le bilan', !devant, devant);
await s.page.keyboard.press('Escape');
await s.page.waitForTimeout(400);
const [dl] = await Promise.all([s.page.waitForEvent('download', { timeout: 15000 }), s.page.click('[data-feuille]')]);
await dl.saveAs('tools/tmp/ma-feuille.pdf');
dire('la feuille se télécharge', true, dl.suggestedFilename());
await s.page.waitForTimeout(600);
dire('et le bilan reste ouvert', await s.page.evaluate(() => !!document.querySelector('#run-report-modal')));

// 4 · DE NOUVEAUX EXERCICES : sa question ratée ou sa notion, avec les réglages.
await s.page.click('[data-ameliorer]');
await s.page.waitForTimeout(2200);
const pas = await s.page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const r = state.activeSequenceRunner;
    return r ? { nom: r.path.name, steps: r.steps.map(x => ({ exo: x.exerciseId, o: x.overrides, n: x.nbItems })) } : null;
});
dire('« M’améliorer » garde les réglages du professeur', !!pas && pas.steps.some(x => x.exo === 'calc-add' && x.o.max === 100 && x.o.retenue === 'avec'), JSON.stringify(pas));

dire('aucune erreur de page', !s.erreurs.length && !s.fenetresNatives.length, [...s.erreurs, ...s.fenetresNatives].join(' | '));
await s.fermer();
console.log(rates ? `✗ ${rates} défaut(s)` : '✓ TOUT Y EST');
process.exit(rates ? 1 : 0);
