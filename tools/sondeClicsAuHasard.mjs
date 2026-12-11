// L'ÉLÈVE QUI CLIQUE AU HASARD, MESURÉ PAR SA PORTE — remarque 165.
//
// Rémy : « Pause de lecture et après on remet en normal et on refait si
// besoin », et le professeur prévenu (« Très bien »).
//
// Tom entre dans une séance imposée et répond FAUX, vite, trois fois : la pause
// doit paraître, la question rester lisible, ses réponses être retenues cinq
// secondes, puis tout redevenir normal. Le professeur ouvre ensuite Le direct :
// « clique au hasard » doit être écrit à côté du prénom de Tom.
//
//   node tools/sondeClicsAuHasard.mjs [--photos]
import { ouvrirSonde } from './sonde.mjs';

const photos = process.argv.includes('--photos');
let rates = 0;
const dire = (quoi, bon, detail = '') => {
    if (!bon) rates++;
    console.log(`  ${bon ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${quoi}` + (detail ? ` \x1b[2m— ${detail}\x1b[0m` : ''));
};

const s = await ouvrirSonde({ largeur: 1300, hauteur: 1000 });
await s.identifier();
await s.donnerUneSeance([['calc-add', { nbItems: 12 }]], { imposer: true, nom: 'Séance au hasard' });
const e = await s.entrerCommeEleve({ largeur: 1100, hauteur: 900 });
// Les écrans d'entrée passés, une réponse juste pour arriver sur une question.
await e.faireLaSeance({ questions: 1 });

const voile = () => e.page.evaluate(() => !!document.querySelector('.plct-voile'));
const fautes = [];
// LE GESTE DE CELUI QUI CLIQUE AU HASARD : faux, puis — le QCM ayant retiré
// la proposition fausse — la seule qui reste. Et ainsi de suite.
for (let i = 0; i < 12 && !(await voile()); i++) {
    await e.page.evaluate(() => { const b = document.querySelector('.fb-card--blocking .fb-close'); if (b) b.click(); });
    await e.page.waitForTimeout(120);
    let r = await e.repondre({ juste: false }).catch(err => ({ erreur: err.message }));
    if (r.erreur && /aucune proposition/.test(r.erreur)) {
        r = await e.repondre({ juste: true }).catch(err => ({ erreur: err.message }));
        fautes.push(r.erreur ? `erreur : ${r.erreur.slice(0, 50)}` : `(élimination) ${r.donnee}`);
    } else fautes.push(r.erreur ? `erreur : ${r.erreur.slice(0, 50)}` : `${r.question} → ${r.donnee}`);
}
dire('trois réponses fausses données vite déclenchent la pause', await voile(), fautes.join(' | '));
const lu = await e.page.evaluate(() => {
    const v = document.querySelector('.plct-voile');
    const q = document.querySelector('.game-question');
    const r = q && q.getBoundingClientRect();
    const la = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { texte: v ? v.textContent.replace(/\s+/g, ' ').trim() : '', question: q ? q.textContent.trim() : '',
        visible: !!(r && r.width && r.height), devant: la ? la.className : '' };
});
dire('elle dit pourquoi', /Prends le temps de lire/.test(lu.texte), lu.texte);
dire('la question reste à l\'écran', lu.visible && !!lu.question, lu.question.slice(0, 40));
dire('le voile retient le doigt (il est devant la question)', /plct-voile/.test(String(lu.devant)), String(lu.devant));
const compris = await e.page.evaluate(() => {
    const b = document.querySelector('.fb-card--blocking .fb-close');
    if (!b) return 'pas de correction ouverte';
    const r = b.getBoundingClientRect();
    const la = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return la ? la.className : '';
});
dire('et devant « J\'ai compris » de la correction : il faut la lire', /plct-voile|pas de correction/.test(String(compris)), String(compris));
if (photos) await e.photo('body', 'tools/tmp/pause-lecture.png');
await e.page.waitForTimeout(5600);
dire('cinq secondes après, tout redevient normal', !(await voile()));

console.log('\n\x1b[1mLE PROFESSEUR\x1b[0m');
await s.page.bringToFront();
await s.page.click('#top-btn-classe');
await s.page.waitForTimeout(1200);
await s.page.click(`[data-ouvrir="${s.info.classe}"]`);
await s.page.waitForTimeout(1500);
await s.page.click('[data-onglet="direct"]');
await s.page.waitForSelector('.ec-hasard', { timeout: 25000 }).catch(() => {});
const marque = await s.page.evaluate(() => [...document.querySelectorAll('.ec-hasard')]
    .map(m => (m.closest('.ec-rang, .grd-nom') || {}).textContent || '').map(t => t.replace(/\s+/g, ' ').trim().slice(0, 40)));
dire('« clique au hasard » est écrit à côté de Tom', marque.some(t => /tom/i.test(t)), marque.join(' | '));
const bande = await s.page.evaluate(() => (document.querySelector('.ec-alarme-mot') || {}).textContent || '');
dire('et la bande d\'alertes le dit', /clique au hasard/.test(bande), bande.trim());
if (photos) await s.photo('.ec-direct', 'tools/tmp/direct-hasard.png');

dire('fenêtres natives et erreurs de page : 0', !s.fenetresNatives.length && !s.erreurs.length && !e.erreurs.length,
    [...s.erreurs, ...e.erreurs].join(' ; '));
await e.fermer();
await s.fermer();
console.log(rates ? `\n\x1b[31m${rates} exigence(s) non tenue(s)\x1b[0m` : '\n\x1b[32mTOUT TIENT\x1b[0m');
process.exit(rates ? 1 : 0);
