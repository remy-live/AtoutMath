// LA GRILLE DU DIRECT, MESURÉE PAR LE CHEMIN DU PROFESSEUR ET DE L'ÉLÈVE —
// remarque 162.
//
// Rémy : « un tableau où je vois tous les élèves les uns en dessous des autres
// et leurs progressions d'exercices et je débloque facilement ou j'envoie à un
// exercice », « l'élève qui clignote si ça fait trop longtemps qu'il est sur
// l'exercice ».
//
// CE QU'ELLE FAIT : le professeur impose une séance de trois étapes ; Tom entre
// par sa porte et répond ; le professeur ouvre Le direct, passe en grille, lit
// la ligne de Tom, l'envoie à l'étape 3 ; on regarde l'écran de Tom.
//
// LE CLIGNOTEMENT DEMANDE HUIT MINUTES D'HORLOGE : on ne les attend pas. La
// réponse du serveur au direct est retouchée en passant (`page.route`) — Tom y
// est « depuis 2 000 s » —, ce qui ne change rien à l'écran sauf le temps lu.
// Pour mesurer un écran, une entrée qui ne le fait pas changer.
//
//   node tools/sondeGrilleDuDirect.mjs [--photos]

import { ouvrirSonde } from './sonde.mjs';

const photos = process.argv.includes('--photos');
let rates = 0;
const dire = (quoi, bon, detail = '') => {
    if (!bon) rates++;
    console.log(`  ${bon ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${quoi}`
        + (detail ? ` \x1b[2m— ${detail}\x1b[0m` : ''));
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 1200 });
await s.identifier();
const seance = await s.donnerUneSeance([
    ['calc-add', { nbItems: 3 }], ['calc-add', { nbItems: 3 }], ['calc-sub', { nbItems: 3 }]
], { imposer: true, nom: 'Séance de la grille' });
dire('la séance de trois étapes est imposée', seance.impose, seance.nom);

console.log('\n\x1b[1mTOM ENTRE ET RÉPOND\x1b[0m');
const e = await s.entrerCommeEleve();
// `faireLaSeance` passe les écrans d'entrée (début de séance, carte, annonce)
// et s'arrête après deux réponses : il reste sur la première étape.
const debut = await e.faireLaSeance({ questions: 2 });
dire('Tom répond à deux questions de l\'étape 1', debut.questions === 2, `fin : ${debut.fin}`);

// LE TEMPS, RETOUCHÉ EN PASSANT : voir l'en-tête.
let vieillir = false;
await s.page.route('**/teacher/live', async (route) => {
    const resp = await route.fetch();
    let json = null;
    try { json = await resp.json(); } catch (err) { return route.fulfill({ response: resp }); }
    if (vieillir) {
        for (const el of (json.eleves || [])) {
            for (const c of ((el.avancement && el.avancement.cases) || [])) {
                if (c.etat === 'en-cours') c.secondes = 2000;
            }
        }
    }
    return route.fulfill({ response: resp, json });
});

console.log('\n\x1b[1mLE PROFESSEUR OUVRE LA GRILLE\x1b[0m');
await s.page.bringToFront();
await s.page.click('#top-btn-classe');
await s.page.waitForTimeout(1200);
await s.doitExister(`[data-ouvrir="${s.info.classe}"]`);
await s.page.click(`[data-ouvrir="${s.info.classe}"]`);
await s.page.waitForTimeout(1500);
await s.doitExister('[data-onglet="direct"]');
await s.page.click('[data-onglet="direct"]');
await s.page.waitForTimeout(1500);
await s.doitExister('[data-forme-direct="grille"]', 'le bouton « en grille »');
await s.page.click('[data-forme-direct="grille"]');
await s.page.waitForTimeout(800);
await s.doitExister('.grd-table', 'la grille');

const lire = () => s.page.evaluate(() => {
    const t = document.querySelector('.grd-table');
    const colonnes = [...t.querySelectorAll('thead [data-grd-col]')].map(b => b.textContent.trim());
    const lignes = [...t.querySelectorAll('tbody tr.grd-ligne')].map(tr => ({
        nom: (tr.querySelector('.grd-prenom') || {}).textContent,
        cases: [...tr.querySelectorAll('.grd-case')].map(b => ({
            classe: b.className, texte: b.textContent.trim().replace(/\s+/g, ' ') }))
    }));
    const pied = [...t.querySelectorAll('tfoot td')].map(td => td.textContent.trim());
    return { colonnes, lignes, pied };
});
let g = await lire();
dire('trois colonnes, une par étape', g.colonnes.length === 3, g.colonnes.join(' | '));
const tom = g.lignes.find(l => /tom/i.test(l.nom || ''));
dire('Tom a sa ligne', !!tom, g.lignes.map(l => l.nom).join(', '));
dire('sa première étape est en cours, avec ses justes', !!tom && /en-cours/.test(tom.cases[0].classe)
    && /^2\/2/.test(tom.cases[0].texte), tom && tom.cases[0].texte);
dire('les deux suivantes ne sont pas commencées', !!tom
    && tom.cases.slice(1).every(c => /a-venir/.test(c.classe)));
dire('personne ne clignote encore', !(await s.page.$('tbody .grd-case--clignote')));
if (photos) await s.photo('.grd-cadre', 'tools/tmp/grille-1.png');

console.log('\n\x1b[1mTOM Y EST DEPUIS LONGTEMPS\x1b[0m');
vieillir = true;
await s.page.click('[data-forme-direct="lignes"]');
await s.page.click('[data-forme-direct="grille"]');
// Le battement redessine la grille avec la réponse retouchée.
await s.page.waitForSelector('tbody .grd-case--clignote', { timeout: 15000 }).catch(() => {});
dire('sa case clignote', !!(await s.page.$('tbody .grd-case--clignote')));
dire('son prénom aussi', !!(await s.page.$('.grd-nom--clignote')));
if (photos) await s.photo('.grd-cadre', 'tools/tmp/grille-clignote.png');
await s.cliquer('tbody .grd-case--clignote', 'la case qui clignote');
await s.page.waitForTimeout(400);
dire('un clic l\'arrête (« je l\'ai vu »)', !(await s.page.$('tbody .grd-case--clignote')));
dire('et déplie ce qu\'on peut faire, sous sa ligne', !!(await s.page.$('.grd-depli .grd-bulle')));
await s.doitExister('[data-grd-fermer]');
await s.page.click('[data-grd-fermer]');
vieillir = false;

console.log('\n\x1b[1mLE PROFESSEUR L\'ENVOIE À L\'ÉTAPE 3\x1b[0m');
const avant = await e.page.evaluate(() => (document.querySelector('.game-question') || {}).textContent || '');
await s.doitExister('[data-grd-cle="e3"]', 'la case de l\'étape 3');
await s.page.click('tr.grd-ligne [data-grd-cle="e3"]');
await s.page.waitForTimeout(300);
await s.doitExister('[data-grd-envoyer][data-etape="e3"]', 'le bouton « L\'envoyer ici »');
if (photos) await s.photo('.grd-cadre', 'tools/tmp/grille-bulle.png');
await s.page.click('[data-grd-envoyer][data-etape="e3"]');
// L'élève reçoit l'état au battement suivant : on guette son écran.
const arrive = await e.page.waitForFunction(() => /étape 3/.test(document.body.innerText)
    && /professeur/.test(document.body.innerText), { timeout: 45000 }).then(() => true).catch(() => false);
dire('Tom lit « Ton professeur t\'envoie à l\'étape 3 »', arrive);
const apres = await e.page.evaluate(() => (document.querySelector('.game-question') || {}).textContent || '');
dire('et sa question a changé', arrive && apres !== avant, `${avant.trim().slice(0, 30)} → ${apres.trim().slice(0, 30)}`);
const r3 = await e.repondre({ juste: true }).catch(err => ({ erreur: err.message }));
dire('il répond sur l\'étape 3', !r3.erreur, r3.erreur || r3.question);
await s.page.waitForFunction(() => {
    const b = document.querySelector('tr.grd-ligne [data-grd-cle="e3"]');
    return b && /en-cours/.test(b.className);
}, { timeout: 25000 }).catch(() => {});
g = await lire();
const tom2 = g.lignes.find(l => /tom/i.test(l.nom || ''));
dire('la grille le montre sur l\'étape 3', !!tom2 && /en-cours/.test(tom2.cases[2].classe), tom2 && tom2.cases.map(c => c.texte).join(' | '));
dire('l\'étape 1 qu\'il a quittée reste à faire, sans clôture', !!tom2 && !/reussie|ratee/.test(tom2.cases[0].classe));
if (photos) await s.photo('.grd-cadre', 'tools/tmp/grille-2.png');

console.log('\n\x1b[1mAU TÉLÉPHONE DU PROFESSEUR (390 px)\x1b[0m');
await s.page.setViewportSize({ width: 390, height: 844 });
await s.page.waitForTimeout(600);
const large = await s.page.evaluate(() => document.documentElement.scrollWidth);
dire('la page ne défile pas de côté, la grille défile dans son cadre', large <= 392, `${large} px`);
if (photos) await s.photo('.grd-cadre', 'tools/tmp/grille-390.png');

dire('fenêtres natives et erreurs de page : 0', !s.fenetresNatives.length && !s.erreurs.length
    && !e.erreurs.length, [...s.erreurs, ...e.erreurs, ...s.fenetresNatives].join(' ; '));
await e.fermer();
await s.fermer();
console.log(rates ? `\n\x1b[31m${rates} exigence(s) non tenue(s)\x1b[0m` : '\n\x1b[32mTOUT TIENT\x1b[0m');
process.exit(rates ? 1 : 0);
