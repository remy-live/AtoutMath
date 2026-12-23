// LES DEUX PAPIERS DE « LA SALLE DE SCIENCES ».
//
//     node tools/escapeEnPdf.mjs <dossier> [adresse]
//
//   · feuilles-a-photocopier.pdf : page 1, la feuille d'ÉQUIPE (une pour trois, au
//     milieu de la table : c'est par elle que les élèves se parlent) ; page 2, la
//     feuille de celui qui joue seul ;
//   · pour-le-professeur.pdf : le déroulé, et les codes des douze groupes.
//
// DEUX FICHIERS, PAS UN : les codes ne doivent pas partir à la photocopieuse avec
// la feuille. Et les nombres viennent de `escape/js/enigme.js`, celui du jeu : une
// liste recopiée à la main finirait par mentir au professeur devant sa classe.

import { createRequire } from 'node:module';
import { enigmeDe, ROLES, NOMBRE_DE_GROUPES } from '../escape/js/enigme.js';
import { fr } from '../equipe/js/calcul.js';
import { qrcodeSVG } from '../js/core/qrcode.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const dossier = process.argv[2];
const adresse = process.argv[3] || 'https://atout-math.fr/escape/';
if (!dossier) { console.error('usage : node tools/escapeEnPdf.mjs <dossier> [adresse]'); process.exit(1); }
const POLICE = new URL('../vendor/outfit/outfit.css', import.meta.url).href;
const courte = adresse.replace(/^https?:\/\//, '').replace(/\/$/, '');

const STYLE = `@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:11.5pt/1.4 Outfit,sans-serif;color:#16323a;print-color-adjust:exact}
h1,h2,p,ul{margin:0}.page{width:210mm;height:297mm;padding:11mm 12mm 10mm;display:flex;flex-direction:column;gap:4.5mm;overflow:hidden}
h1{font-size:24pt;font-weight:800;line-height:1.1}h2{font-size:14pt;font-weight:700;margin-bottom:1.5mm}ul{padding-left:5.5mm}li{margin-bottom:1mm}
table{border-collapse:collapse;width:100%}th{text-align:left;padding:1.5mm 2.5mm;background:#e4eeee}td,th{border:.25mm solid #7b8f92}td{padding:1.4mm 2.5mm}
.haut{display:flex;gap:8mm;align-items:center}.haut>div:first-child{flex:1;display:grid;gap:5mm}.qr{width:34mm;text-align:center;font-size:9.5pt;font-weight:600;white-space:nowrap}.qr svg{display:block;width:30mm;height:30mm;margin:0 auto 1mm}
.ident{display:flex;gap:6mm;font-weight:600}.ident span{flex:2;border-bottom:.3mm dotted #16323a;padding-bottom:1mm}.ident span:last-child{flex:1}
.vides td{height:9mm}.grille{flex:1;border:.25mm solid #7b8f92;background-image:linear-gradient(#cfdfe0 .2mm,transparent .2mm),linear-gradient(90deg,#cfdfe0 .2mm,transparent .2mm);background-size:5mm 5mm}
.trois{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.col{border:.4mm solid #16323a;border-radius:3mm;padding:2.5mm 3.5mm 3mm}.col h2{margin:0 0 1mm;font-size:12.5pt}.col .p{border-bottom:.3mm dotted #16323a;font-weight:600;font-size:10pt;padding-bottom:.8mm}.col .lg{border-bottom:.2mm solid #a9babc;height:8.6mm}
.regle{background:#e4eeee;border-radius:3mm;padding:2.5mm 4mm;font-weight:600}.page{break-after:page}.page:last-child{break-after:auto}
.codes{display:flex;gap:14mm;font-weight:700}.code{display:flex;align-items:center;gap:2.5mm}.code i{width:12mm;height:14mm;border:.5mm solid #16323a;border-radius:2mm}
.fin{display:flex;gap:5mm;border:.4mm solid #16323a;border-radius:3mm;padding:3mm 5mm;font-weight:600}.fin span{flex:1;border-bottom:.3mm dotted #16323a}
.prof{font-size:10.5pt;line-height:1.35;gap:3.5mm;padding-block:9mm 7mm}.prof h1{font-size:21pt}.prof h2{font-size:12.5pt;margin-bottom:1mm}.prof li{margin-bottom:.6mm}
.n td,.n th{text-align:center;padding:.8mm 1.2mm}.n td{white-space:nowrap}.n b{font-size:12pt}`;

const cases = (n) => '<i></i>'.repeat(n);
const LIGNES = '<div class="lg"></div>'.repeat(9);
const equipe = `<section class="page"><div class="haut"><div><h1>Notre feuille d'équipe</h1><div class="ident"><span>Groupe n° :</span></div></div><div class="qr">${qrcodeSVG(adresse, { module: 4, marge: 1 })}${courte}</div></div>
<p class="regle">Une seule feuille pour l'équipe, au milieu de la table. Chacun écrit dans sa colonne ce que lui seul peut lire. C'est comme ça que vous vous parlez.</p>
<div class="trois">${[1, 2, 3].map((r) => `<div class="col"><h2>Élève ${r}</h2><div class="p">Prénom :</div>${LIGNES}</div>`).join('')}</div>
<h2 style="margin-bottom:-3mm">Nos calculs</h2><div class="grille"></div>
<div class="codes"><div class="code">Le tiroir ${cases(2)}</div><div class="code">La porte ${cases(3)}</div></div>
<div class="fin">À la fin :<span>Temps</span><span>Indices</span><span>Codes faux</span><span>Pouces</span></div></section>`;
const feuille = `<section class="page"><div class="haut"><div><h1>Ma feuille d'enquête</h1><div class="ident"><span>Prénom :</span><span>Salle n° :</span></div></div><div class="qr">${qrcodeSVG(`${adresse}?seul`, { module: 4, marge: 1 })}${courte}/?seul</div></div>
<div><h2>Mes indices</h2><table class="vides"><tr><th style="width:36mm">Où ?</th><th>Ce que j'ai lu</th><th style="width:24mm">Ça sert ?</th></tr>${'<tr><td></td><td></td><td></td></tr>'.repeat(10)}</table></div>
<h2 style="margin-bottom:-3mm">Mes calculs</h2><div class="grille"></div>
<div class="codes"><div class="code">Le tiroir ${cases(2)}</div><div class="code">La porte ${cases(3)}</div></div>
<div class="fin">À la fin :<span>Temps</span><span>Indices</span><span>Codes faux</span><span>Pouces</span></div></section>`;

const NOMS = { tableau: 'le tableau', aquarium: 'l\'aquarium', horloge: 'l\'horloge', microscope: 'le microscope', affiche: 'l\'affiche', flocons: 'les flocons', porte: 'le mot sur la porte', tiroir: 'la fiche du tiroir', robinet: 'le robinet', squelette: 'le squelette' };
const E = Array.from({ length: NOMBRE_DE_GROUPES }, (_, i) => enigmeDe(i + 1));
const code = (v) => fr(Math.round(v));
const prof = `<section class="page prof"><div><h1>La salle de sciences</h1><p>Feuille du professeur. À ne pas distribuer.</p></div>
<div><h2>Avant et pendant</h2><ul><li>Des groupes de trois, une tablette par élève, <b>une seule feuille d'équipe</b> au milieu de la table (en A3 si possible). Adresse : <b>${courte}</b>, ou le QR code de la feuille.</li><li>Donner un <b>numéro de groupe</b> (1 à ${NOMBRE_DE_GROUPES}). Chacun choisit ensuite <b>élève 1, 2 ou 3</b>. À deux, l'un des deux prend deux numéros.</li><li>La consigne : « Vous ne lisez pas les mêmes choses. Écrivez-les sur la feuille. » Sans parler, ou en chuchotant : à vous de choisir.</li><li>Après quatre minutes sans rien ouvrir, un bouton « Un coup de pouce » apparaît sur leur écran.</li><li>Un élève qui joue seul : <b>${courte}/?seul</b>, avec la feuille de la page 2. Un élève qui a du mal à écrire : <b>${courte}/?carnet</b> garde ses indices à l'écran.</li></ul></div>
<div><h2>Qui lit quoi</h2><table><tr>${[1, 2, 3].map((r) => `<th>Élève ${r}</th>`).join('')}</tr><tr>${[1, 2, 3].map((r) => `<td>${ROLES[r].map((o) => NOMS[o]).join(', ')}</td>`).join('')}</tr></table></div>
<div><h2>Les codes</h2><table class="n"><tr><th>Groupe</th><th>Tiroir</th><th>Eau à ajouter</th><th>Volume</th><th>Robinet</th><th>Porte</th><th>Croit l'aquarium vide</th><th>Remplit jusqu'en haut</th></tr>
${E.map((e) => `<tr><td><b>${e.groupe}</b></td><td><b>${e.tiroir}</b></td><td>${e.trait} − ${e.eau} = ${e.ajout} cm</td><td>${e.volume} L</td><td>${e.litres} L en ${e.minutes} min</td><td><b>${e.porte}</b></td><td>${code(e.pieges.vide)}</td><td>${code(e.pieges.hautDepuisEau)}</td></tr>`).join('')}</table></div>
<div><h2>Le chemin, avec le groupe 1</h2><ul><li><b>Tiroir.</b> Le tableau : un multiple de 9. Le microscope : le chiffre des dizaines est le double de celui des unités. Un seul nombre convient : 63.</li><li><b>Hauteur à ajouter.</b> Elle se lit sur la règle de l'aquarium : 45 − 15 = 30 cm.</li><li><b>Volume.</b> 60 × 40 × 30 = 72 000 cm³. L'affiche dit qu'un cube de 10 cm (1 000 cm³) contient 1 L : 72 L.</li><li><b>Durée.</b> La fiche du tiroir : 3 L en 5 minutes. 72 ÷ 3 × 5 = 120 minutes.</li></ul></div>
<div><h2>À regarder pendant l'essai</h2><ul><li>Écrivent-ils tout sur la feuille, ou seulement ce qu'on leur demande ? Qui relit la colonne des autres ?</li><li>Où s'arrêtent-ils : le tiroir, l'eau déjà là, les litres, ou les minutes ?</li><li>Le squelette, l'horloge et les flocons ne servent à rien : combien les écartent ?</li></ul></div></section>`;

const b = await chromium.launch();
for (const [nom, corps] of [['feuilles-a-photocopier', equipe + feuille], ['pour-le-professeur', prof]]) {
    const p = await b.newPage();
    await p.goto(new URL('../vendor/outfit/outfit.css', import.meta.url).href);   // même origine « file: » que la police
    await p.setContent(`<!doctype html><meta charset="utf-8"><title>${nom}</title><link rel="stylesheet" href="${POLICE}"><style>${STYLE}</style>${corps}`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const deborde = await p.evaluate(() => { return Math.max(...[...document.querySelectorAll('.page')].map((s) => s.scrollHeight - s.clientHeight)); });
    await p.pdf({ path: `${dossier}/${nom}.pdf`, preferCSSPageSize: true, printBackground: true });
    console.log(`${dossier}/${nom}.pdf${deborde > 0 ? ` — DÉBORDE de ${deborde} px` : ''}`);
    await p.close();
}
await b.close();
