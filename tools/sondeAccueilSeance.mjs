// LA FENÊTRE D'ACCUEIL D'UNE SÉANCE, CHEZ L'ÉLÈVE (remarque 235).
// Le professeur donne une séance avec un message pour toute la séance ; l'élève
// entre : la fenêtre se pose par-dessus son parcours, « C'est parti » compte,
// puis s'allume ; une fois fermée, elle ne revient pas au rechargement.
//   node tools/sondeAccueilSeance.mjs [tel] [eteint]
import { ouvrirSonde } from './sonde.mjs';
const TEL = process.argv.includes('tel');
const ETEINT = process.argv.includes('eteint');
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
let rates = 0;
const dire = (q, ok, d = '') => { if (!ok) rates++; console.log(`  ${ok ? '✓' : '✗'} ${q}${d ? ' — ' + d : ''}`); };
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add', 'num-rang'], {
    imposer: true,
    accueil: { actif: !ETEINT, message: 'Prends ton temps sur l\'exercice 2 : il compte pour *3/4* de la séance.' }
  });
  const e = await s.entrerCommeEleve(TEL ? { largeur: 390, hauteur: 844 } : {});
  const p = e.page;
  const vu = await p.waitForSelector('[data-accueil-seance]', { timeout: 20000 }).then(() => true, () => false);
  if (ETEINT) {
    dire('RÉGLAGE ÉTEINT : AUCUNE FENÊTRE', !vu);
  } else {
    dire('LA FENÊTRE SE POSE PAR-DESSUS LA SÉANCE', vu);
    const c = await p.evaluate(() => {
      const v = document.querySelector('[data-accueil-seance]');
      const go = v && v.querySelector('[data-accueil-go]');
      const b = go && go.getBoundingClientRect();
      const la = b && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return {
        titre: (v.querySelector('.acs-titre') || {}).textContent,
        phrase: (v.querySelector('.acs-phrase') || {}).textContent,
        cases: [...v.querySelectorAll('.acs-case')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
        prof: (v.querySelector('.acs-prof') || {}).innerHTML || '',
        gris: !!(go && go.disabled), dit: go ? go.textContent.replace(/\s+/g, ' ').trim() : '',
        devant: !!(la && go.contains(la)),
        seanceDessous: !!document.querySelector('.path-ouvrir-seance, .world-map-play, #student-path-container .path-section-title'),
        // L'INFOBULLE NE SE VOIT PAS À `elementFromPoint` (pointer-events: none) :
        // on demande donc si une bulle est visible et croise la fenêtre.
        surLeTitre: (() => {
            const carte = v.querySelector('.acs-carte').getBoundingClientRect();
            const b = [...document.querySelectorAll('.infobulle')].find(x => {
                const r = x.getBoundingClientRect();
                return r.width > 0 && getComputedStyle(x).opacity !== '0' && getComputedStyle(x.closest('#infobulle-couche') || x).display !== 'none'
                    && r.left < carte.right && r.right > carte.left && r.top < carte.bottom && r.bottom > carte.top;
            });
            return b ? `infobulle « ${b.textContent.trim()} »` : 'la fenêtre';
        })()
      };
    });
    console.log('   ', JSON.stringify(c).slice(0, 420));
    dire('« Bonjour » ET LE PRÉNOM', /^Bonjour \S/.test(c.titre || ''), c.titre);
    dire('UNE PHRASE', (c.phrase || '').length > 10);
    dire('LE MESSAGE DU PROFESSEUR, FRACTION EN COLONNES', /fraction-num/.test(c.prof) && !/3\/4/.test(c.prof));
    dire('« C\'EST PARTI » EST GRIS ET COMPTE', c.gris && /Lis bien/.test(c.dit), c.dit);
    dire('LA SÉANCE EST BIEN DESSOUS', c.seanceDessous);
    dire('RIEN NE PASSE PAR-DESSUS LE BONJOUR', c.surLeTitre === 'la fenêtre', c.surLeTitre);
    await p.screenshot({ path: `tools/tmp/accueil-seance${TEL ? '-tel' : ''}.png` });
    const t0 = Date.now();
    await p.waitForFunction(() => { const g = document.querySelector('[data-accueil-go]'); return g && !g.disabled; }, null, { timeout: 20000 });
    console.log(`    s'allume ${((Date.now() - t0) / 1000).toFixed(1)} s plus tard`);
    await p.click('[data-accueil-go]');
    await p.waitForTimeout(500);
    dire('FERMÉE D\'UN CLIC', !(await p.locator('[data-accueil-seance]').count()));
    await p.reload();
    await p.waitForTimeout(6000);
    dire('ELLE NE REVIENT PAS AU RECHARGEMENT', !(await p.locator('[data-accueil-seance]').count()));
  }
  console.log('erreurs prof', s.erreurs.length, '| élève', (e.erreurs || []).length, (e.erreurs || []).slice(0, 2), '| fenêtres', s.fenetresNatives.length);
  console.log(rates ? `✗ ${rates} raté(s)` : '✓ tout est vu');
  await e.fermer();
} finally { await s.fermer(); }
