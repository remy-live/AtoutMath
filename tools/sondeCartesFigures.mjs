// LES CARTES DE FIGURES, PAR LA PORTE DE L'ÉLÈVE — remarque 166.
//
// Rémy : « chaque élève a une collection. Et on peut donner la carte à un ami
// de la classe », « holographique », et pour les gagner : « Finir une séance ».
//
// Tom finit une séance de deux questions : « Nouvelle carte ! » doit s'ouvrir
// en fermant son bilan, et l'album dire « 1 sur 18 ». Puis un doublon (écrit en
// base : le tirage est au hasard, on ne l'attend pas) : Tom le donne à Emma,
// qui le trouve dans son album, « cadeau de Tom ».
//
//   node tools/sondeCartesFigures.mjs [--photos]
import { ouvrirSonde } from './sonde.mjs';
import { execFileSync } from 'node:child_process';

const photos = process.argv.includes('--photos');
let rates = 0;
const dire = (quoi, bon, detail = '') => {
    if (!bon) rates++;
    console.log(`  ${bon ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${quoi}` + (detail ? ` \x1b[2m— ${detail}\x1b[0m` : ''));
};
const sql = (s, requete) => execFileSync('php', ['-r',
    `$p = new PDO('sqlite:' . $argv[1]); $r = $p->query($argv[2]); echo json_encode($r ? $r->fetchAll(PDO::FETCH_ASSOC) : []);`,
    s.info.bac + '/essai.sqlite', requete], { encoding: 'utf8' });

const s = await ouvrirSonde({ largeur: 1300, hauteur: 1000 });
await s.identifier();
await s.donnerUneSeance([['calc-add', { nbItems: 2, threshold: 1 }]], { imposer: true, nom: 'Séance aux cartes' });

console.log('\n\x1b[1mTOM FINIT SA SÉANCE\x1b[0m');
const e = await s.entrerCommeEleve({ largeur: 1100, hauteur: 900 });
const fin = await e.faireLaSeance();
dire('Tom va jusqu\'au bilan', fin.fin === 'bilan' || fin.questions >= 2, `fin : ${fin.fin}, ${fin.questions} questions`);
// Le bilan se ferme : c'est là que la carte s'ouvre.
await e.page.evaluate(() => { const b = document.getElementById('btn-report-close'); if (b) b.click(); });
// Les badges d'abord, s'il y en a : l'élève les referme comme il le ferait.
// La carte des figures ATTEND que l'écran soit libre — on vérifie qu'elle ne
// s'est pas glissée dessous.
let empilees = 0;
for (let i = 0; i < 40; i++) {
    const etat = await e.page.evaluate(() => ({
        badges: !!document.querySelector('[data-fs-sortir]') && document.querySelector('[data-fs-sortir]').offsetParent !== null,
        carte: !!document.querySelector('.cfig-nouvelle')
    }));
    if (etat.badges && etat.carte) empilees++;
    if (etat.carte && !etat.badges) break;
    if (etat.badges) await e.page.click('[data-fs-sortir]');
    await e.page.waitForTimeout(500);
}
dire('la carte n\'est jamais ouverte en même temps que les badges', empilees === 0, `${empilees} relevé(s) empilé(s)`);
const nouvelle = await e.page.waitForSelector('.cfig-nouvelle .cfig-carte', { timeout: 25000 }).then(() => true).catch(() => false);
const laCarte = nouvelle ? await e.page.evaluate(() => document.querySelector('.cfig-nouvelle .cfig-carte').dataset.cfigCarte) : '';
dire('« Nouvelle carte ! » s\'ouvre, avec une carte', nouvelle && !!laCarte, laCarte);
if (photos && nouvelle) { await e.page.waitForTimeout(1500); await e.photo('.cfig-nouvelle', 'tools/tmp/cartes-nouvelle.png'); }
if (nouvelle) await e.page.click('[data-cfig-ranger]');
// Les badges arrivent peut-être APRÈS la carte : l'élève les referme aussi.
for (let i = 0; i < 6; i++) {
    await e.page.waitForTimeout(500);
    const b = await e.page.$('[data-fs-sortir]');
    if (b && await b.isVisible()) await b.click();
}
if (process.argv.includes('--pourquoi')) { await e.page.waitForTimeout(800); console.log('   voiles :', JSON.stringify(await e.page.evaluate(() => [...document.querySelectorAll('.modal-overlay')].map(m => m.textContent.trim().slice(0, 120))))); }

console.log('\n\x1b[1mSON ALBUM\x1b[0m');
const ouvrirAlbum = async (qui) => {
    if (process.argv.includes('--pourquoi')) console.log('   profil :', JSON.stringify(await qui.vu('#top-btn-profile')), '\n   onglet :', JSON.stringify(await qui.vu('[data-onglet="album"]')));
    // La porte que l'élève voit : l'onglet du haut au poste, la barre du bas
    // au téléphone (sous 768 px, le haut est caché).
    const porte = await qui.seVoit('#mob-btn-profile') ? '#mob-btn-profile' : '#top-btn-profile';
    await qui.page.click(porte);
    await qui.page.waitForTimeout(500);
    if (process.argv.includes('--pourquoi')) console.log('   après :', JSON.stringify(await qui.vu('[data-onglet="album"]')));
    await qui.page.click('[data-onglet="album"]');
    await qui.page.waitForSelector('.cfig-album', { timeout: 15000 }).catch(() => {});
    return qui.page.evaluate(() => ({
        compte: (document.querySelector('.cfig-album-tete b') || {}).textContent || '',
        pleines: [...document.querySelectorAll('.cfig-case:not(.cfig-case--vide):not(.cfig-case--doree)')].map(b => b.dataset.cfigVoir),
        cadeaux: (document.querySelector('.cfig-cadeaux') || {}).textContent || ''
    }));
};
let a = await ouvrirAlbum(e);
dire('l\'album dit « 1 sur 18 », et c\'est cette carte-là', a.compte === '1 sur 18' && a.pleines.includes(laCarte), `${a.compte} · ${a.pleines}`);
if (photos) await e.photo('#cfig-album', 'tools/tmp/cartes-album.png');

console.log('\n\x1b[1mUN DOUBLON, DONNÉ À EMMA\x1b[0m');
const tom = JSON.parse(sql(s, "SELECT student_id FROM cartes LIMIT 1"))[0];
sql(s, `INSERT INTO cartes (id, student_id, carte_id, origine) VALUES ('sonde-doublon', '${tom.student_id}', '${laCarte}', 'seance')`);
a = await ouvrirAlbum(e);
await e.page.click(`.cfig-case[data-cfig-voir="${laCarte}"]`);
await e.page.waitForSelector('[data-cfig-donner]', { timeout: 5000 }).catch(() => {});
dire('le doublon brille et propose « Donner un doublon à un ami »', !!(await e.page.$('.cfig-voir .cfig-carte--brillante'))
    && !!(await e.page.$('[data-cfig-donner]')));
if (photos) await e.photo('.cfig-voir', 'tools/tmp/cartes-doublon.png');
await e.page.click('[data-cfig-donner]');
await e.page.waitForSelector('.cfig-ami', { timeout: 10000 }).catch(() => {});
const amis = await e.page.evaluate(() => [...document.querySelectorAll('.cfig-ami')].map(b => `${b.dataset.prenom}:${b.disabled ? 'non' : 'oui'}`));
const emma = await e.page.evaluate(() => { const b = [...document.querySelectorAll('.cfig-ami:not(:disabled)')].find(x => /emma/i.test(x.dataset.prenom)); return b ? b.dataset.prenom : ''; });
dire('la liste de la classe, Emma comprise', !!emma, amis.join(', '));
if (photos) await e.photo('.cfig-don', 'tools/tmp/cartes-don.png');
await e.page.click(`.cfig-ami[data-prenom="${emma}"]`);
await e.page.waitForTimeout(1200);
a = await e.page.evaluate(() => ({ genereux: (document.querySelector('.cfig-genereux') || {}).textContent || '' }));
dire('Tom reçoit le tampon « Généreux »', /Généreux/.test(a.genereux), a.genereux);
await e.fermer();

const em = await s.entrerCommeEleve({ login: 'dupont.emma', largeur: 390, hauteur: 844 }).catch(err => ({ erreur: err.message }));
if (em.erreur) dire('Emma entre', false, em.erreur);
else {
    const b = await ouvrirAlbum(em);
    dire('Emma trouve la carte dans son album, « cadeau de Tom »', b.pleines.includes(laCarte) && /cadeau de/i.test(b.cadeaux), `${b.compte} · ${b.cadeaux}`);
    const large = await em.page.evaluate(() => document.documentElement.scrollWidth);
    dire('l\'album tient à 390 px', large <= 392, `${large} px`);
    if (photos) await em.photo('#cfig-album', 'tools/tmp/cartes-album-390.png');
    dire('fenêtres natives et erreurs de page : 0', !em.erreurs.length, em.erreurs.join(' ; '));
    await em.fermer();
}
dire('fenêtres natives et erreurs de page : 0', !s.fenetresNatives.length && !s.erreurs.length && !e.erreurs.length,
    [...s.erreurs, ...e.erreurs].join(' ; '));
await s.fermer();
console.log(rates ? `\n\x1b[31m${rates} exigence(s) non tenue(s)\x1b[0m` : '\n\x1b[32mTOUT TIENT\x1b[0m');
process.exit(rates ? 1 : 0);
