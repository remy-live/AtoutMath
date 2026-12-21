// MICRO MATH — LE GARAGE, PAR LES CLICS DE L'ÉLÈVE.
//
//     node tools/sondeMicroMathGarage.mjs [largeur]
//
// LA SEULE CHOSE ÉCRITE À LA MAIN, c'est le passé de l'élève : deux courses
// réussies et 400 étoiles de travail (un événement « bonus »), posés dans son
// journal — sans quoi il faudrait jouer une heure avant d'ouvrir une voiture.
// Tout le reste passe par les boutons : ouvrir le garage, acheter (deux
// clics), peindre, partir, puis rouvrir l'exercice et retrouver sa voiture.
// On vérifie aussi que les étoiles de la barre du haut n'ont PAS baissé.
// Photos : tools/tmp/mcm-garage-<largeur>-*.png.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const hauteur = largeur < 768 ? 844 : 800;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const photo = (s, nom) => s.photo('.mcm-hote', `tools/tmp/mcm-garage-${largeur}-${nom}.png`, 0);
const verdicts = [];
const verifier = (vrai, quoi) => { verdicts.push(`${vrai ? 'ok   ' : 'RATÉ '} ${quoi}`); };

const s = await ouvrirSonde({ largeur, hauteur });
await s.identifier();
const ouvrir = async () => {
    const r = await s.ouvrirExercice('calc-micro-math', { calculs: ['tables'] }, { questions: 1 });
    if (r) { console.log('ouverture ratée :', r); process.exit(1); }
    await s.doitExister('.mcm-hote');
    await dormir(400);
};
const ombre = (sel) => s.page.locator('.mcm-hote >> ' + sel).last();
const etoilesDuHaut = () => s.page.evaluate(async () => (await import('./js/core/state.js')).state.score);

await ouvrir();
await ombre('[data-mcm-bouton="garage"]').click();
await dormir(300);
await photo(s, 'avant');
const soldeAvant = (await ombre('.mcm-solde').innerText()).replace(/\s+/g, ' ');
console.log('solde, avant :', soldeAvant);
verifier(await ombre('[data-mcm-auto="coccinelle"] button').isDisabled(), 'sans course réussie, la Coccinelle est fermée');

// LE PASSÉ DE L'ÉLÈVE : deux courses réussies, 400 étoiles de travail.
await s.page.evaluate(async () => {
    const { journal } = await import('./js/core/journal.js');
    journal.emit('garage', { action: 'course', reussi: true, justesse: 80 });
    journal.emit('garage', { action: 'course', reussi: true, justesse: 90 });
    journal.emit('bonus', { points: 400, raison: 'sonde du garage' });
});
const scoreAvantAchat = await etoilesDuHaut();
await ombre('[data-mcm-bouton="sortir-garage"]').click();
await ombre('[data-mcm-bouton="garage"]').click();
await dormir(300);
const texte = async (id) => (await ombre(`[data-mcm-auto="${id}"] button`).innerText()).trim();
console.log('boutons, une fois le passé posé :');
for (const id of ['coccinelle', 'pickup', 'muscle', 'formule']) console.log(`  ${id} : ${await texte(id)}`);
verifier((await texte('muscle')).includes('Encore 1 course'), 'la Muscle demande une course réussie de plus');

// ACHETER EN DEUX CLICS.
await ombre('[data-mcm-acheter="coccinelle"]').click();
verifier((await texte('coccinelle')).startsWith('Confirmer'), 'le premier clic demande confirmation');
// LE BOUTON « CONFIRMER » SE VOIT, sans défiler (au téléphone, le redessin
// remontait la fenêtre en haut).
const vu = await s.page.locator('.mcm-hote >> [data-mcm-acheter="coccinelle"]').evaluate((b) => {
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const hote = document.querySelector('.mcm-hote');
    const la = hote.shadowRoot.elementFromPoint(x, y);
    return { dedans: y > 0 && y < innerHeight, touche: !!la && b.contains(la) };
});
verifier(vu.dedans && vu.touche, `« Confirmer » est à l'écran et touchable (${JSON.stringify(vu)})`);
await photo(s, 'confirmer');
await ombre('[data-mcm-acheter="coccinelle"]').click();
await dormir(200);
verifier((await texte('coccinelle')).includes('Au volant'), 'après le second clic, la Coccinelle est au volant');
const soldeApres = (await ombre('.mcm-solde').innerText()).replace(/\s+/g, ' ');
console.log('solde, après achat :', soldeApres);
verifier(/100 dépensées/.test(soldeApres), '100 étoiles dépensées au garage');
verifier((await etoilesDuHaut()) === scoreAvantAchat, `les étoiles du haut ne baissent pas (${scoreAvantAchat})`);

// PEINDRE EN VERT, et le voir sur la voiture.
await ombre('[data-mcm-teinte="vert"]').click();
await dormir(200);
await photo(s, 'apres');
await ombre('[data-mcm-bouton="sortir-garage"]').click();
await ombre('[data-mcm-bouton="partir"]').click();
await dormir(800);
const auto = await s.page.evaluate(() => { const c = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur.cars[0]; return { v: c.vehicleId, c: c.color }; });
console.log('au départ :', JSON.stringify(auto));
verifier(auto.v === 'coccinelle' && auto.c === '#16a34a', 'la course part en Coccinelle verte');
await dormir(2600);
await photo(s, 'course');

// ROUVRIR : la voiture est toujours là (le journal, pas la mémoire du jeu).
await ouvrir();
const apres = await s.page.evaluate(() => { const c = document.querySelector('.mcm-hote').jeuMicroMath.jeu.moteur.cars[0]; return { v: c.vehicleId, c: c.color }; });
verifier(apres.v === 'coccinelle' && apres.c === '#16a34a', `rouvert, la voiture est retrouvée (${JSON.stringify(apres)})`);
const evenements = await s.page.evaluate(async () => (await import('./js/core/journal.js')).journal.byType('garage').map((e) => e.payload.action).join(','));
console.log('registre du garage :', evenements);

console.log(verdicts.join('\n'));
console.log(`erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ' — ' + s.erreurs.join(' / ') : ''} ; fenêtres natives : ${s.fenetresNatives.length}`);
await s.fermer();
process.exit(s.erreurs.length || verdicts.some((v) => v.startsWith('RATÉ')) ? 1 : 0);
