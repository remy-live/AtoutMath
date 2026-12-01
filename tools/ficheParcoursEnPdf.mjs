// LE PDF D'UNE « FICHE DU PARCOURS », ET SES PAGES EN IMAGES.
//
//   node tools/ficheParcoursEnPdf.mjs <exercice …> [--items=6] [--tableau=liste|tableau|zebre]
//                                     [--sortie=tools/tmp/parcours] [--pages=1,2]
//                                     [--encre=nb|gris|couleur|intense] [--dessins=non]
//
// `tools/ficheEnPdf.mjs` fabrique la fiche d'UN exercice (`ouvrirFicheModal`).
// Rémy, lui, imprime la fiche d'un PARCOURS — « Fiche du parcours », dans
// « Préparer » —, qui n'est pas le même code : les exercices s'y suivent, les
// numéros courent sur toute la feuille, et la mise en page (en liste, en
// tableau) se règle une fois pour tous.
//
// TROIS REMARQUES DU 1er DÉCEMBRE VENAIENT DE CETTE FEUILLE-LÀ — une question
// coupée, des bornes trop petites, une ligne de réponse en trop — et aucune ne
// se voyait sur la fiche de l'exercice seul. « Une mesure qui n'emprunte pas le
// chemin de l'utilisateur ne mesure pas son problème. »
//
// Il écrit `<sortie>.pdf`, le texte qu'on en extrait (`<sortie>.txt`, quand
// `pdftotext` est là — c'est ce que Rémy copie-colle), et une image par page
// demandée.

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile } from 'node:fs/promises';
import { setTimeout as dormir } from 'node:timers/promises';
import { ouvrirSonde } from './sonde.mjs';

const lancer = promisify(execFile);
const args = process.argv.slice(2);
const option = (nom, defaut) => { const a = args.find(x => x.startsWith(`--${nom}=`)); return a ? a.split('=').slice(1).join('=') : defaut; };
const ids = args.filter(a => !a.startsWith('--'));
if (!ids.length) { console.error('Usage : node tools/ficheParcoursEnPdf.mjs <exercice …> [--items=6] [--tableau=liste] [--sortie=…] [--pages=1,2]'); process.exit(2); }
const items = Number(option('items', 6));
const tableau = option('tableau', 'liste');
const sortie = option('sortie', 'tools/tmp/parcours');
const pages = option('pages', '1').split(',').map(Number);
// L'ENCRE ET LES DESSINS SE RÈGLENT DANS LA FENÊTRE, comme le fait Rémy : « en
// couleur pour le poly, ca ne change pas grand chose » ne se mesure qu'en
// tirant la MÊME feuille deux fois, une en noir et blanc, une en couleur.
const encre = option('encre', '');
const dessins = option('dessins', '');

const s = await ouvrirSonde({ largeur: 1500, hauteur: 1400 });
try {
    await s.identifier();
    const inconnus = await s.page.evaluate(async ({ ids, items }) => {
        const { makeStep, makePath } = await import('./js/core/path.js');
        const { politiquePerso } = await import('./js/core/mesExercices.js');
        const { getExerciseById } = await import('./js/data/catalog.js');
        const pp = await import('./js/ui/printParcours.js');
        const inconnus = ids.filter(id => !getExerciseById(id));
        const pas = ids.filter(id => getExerciseById(id)).map((id, i) => makeStep(id, {}, { stepId: 'e' + i, nbItems: items }));
        pp.ouvrirFicheParcours(makePath('Fiche d\'essai', pas, politiquePerso()));
        return inconnus;
    }, { ids, items });
    if (inconnus.length) console.log('EXERCICES INCONNUS, laissés de côté :', inconnus.join(', '));
    await dormir(3500);
    await s.doitExister('#pp-tableau', 'le menu « Présentation » du parcours');
    await s.deplier('#pp-tableau');
    await s.page.selectOption('#pp-tableau', tableau);
    if (encre) { await s.doitExister('#pp-couleur', 'le menu « Impression »'); await s.page.selectOption('#pp-couleur', encre); }
    if (dessins) {
        await s.doitExister('#pp-dessins', 'la case « Illustrer les énigmes »');
        await s.page.setChecked('#pp-dessins', dessins !== 'non');
    }
    await dormir(2500);
    await s.doitExister('#pp-dl', 'le bouton « Télécharger le PDF »');
    const [telechargement] = await Promise.all([s.page.waitForEvent('download', { timeout: 60000 }), s.page.click('#pp-dl')]);
    await telechargement.saveAs(`${sortie}.pdf`);
    console.log(`${ids.length} exercice(s), ${items} question(s) chacun, présentation « ${tableau} » → ${sortie}.pdf`);
    try {
        const { stdout } = await lancer('pdftotext', ['-layout', `${sortie}.pdf`, '-']);
        await writeFile(`${sortie}.txt`, stdout);
        console.log(`texte extrait → ${sortie}.txt (${stdout.split('\n').length} lignes)`);
    } catch (e) { console.log('(pdftotext absent : pas de texte extrait)'); }
    for (const p of pages) {
        const { stdout } = await lancer('node', ['tools/pdfEnImage.mjs', `${sortie}.pdf`, `${sortie}-p${p}.png`, '2', String(p)]).catch(e => ({ stdout: String(e.message).slice(0, 120) }));
        console.log(stdout.trim());
    }
    if (s.erreurs.length) console.log('ERREURS DE PAGE :', s.erreurs.slice(0, 3).join(' | '));
} finally { await s.fermer(); }
