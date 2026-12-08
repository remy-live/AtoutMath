// JOUER COMME UN ÉLÈVE — la preuve que les gestes de `sonde.mjs` tiennent.
//
//   node tools/jouerCommeUnEleve.mjs          (≈ 1 min 30)
//
// Rémy, 8 décembre, remarque 111 : « oui go » — l'outil 2 du journal des
// frictions. Huit entrées demandaient une pièce de ce qui suit, et chaque sonde
// de classe en recopiait une version (`boutEnBout`, `toutOuvrir`,
// `bilanParSeance`) qui avait payé l'un des pièges : le « Commencer » de la
// carte pris pour celui de l'annonce, le « Jouer » cliqué sous le jeu, la
// touche 7 du pavé prise pour la bulle « 7 », l'entrée de bibliothèque donnée
// à la place du parcours.
//
// CE QU'ELLE EXIGE, et qui a été mesuré faux au moins une fois en l'écrivant :
//   · `repondre` juste ET faux sur les quatre gestes du catalogue — boutons,
//     bulles (deux ou trois seulement à l'écran : la fausse se prend parmi
//     elles), choix du pavé (le libellé n'est pas la valeur), pavé numérique ;
//   · une séance donnée et imposée, traversée jusqu'au bilan par un élève entré
//     par sa porte — sur un poste, puis au téléphone avec une erreur sur deux
//     (la carte de fin de série s'ouvre alors, et il faut la fermer) ;
//   · un billet faux refusé VITE, avec la phrase de la porte ;
//   · « Préparer » qui montre les étapes posées, avec leurs identifiants.

import { ouvrirSonde } from './sonde.mjs';

const t0 = Date.now();
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1300, hauteur: 900 });
const eleves = [];
try {
    await s.identifier();

    console.log('\nRÉPONDRE, JUSTE PUIS FAUX, PAR LE GESTE DE CHAQUE ACTIVITÉ');
    for (const [id, geste] of [['num-rang', 'boutons'], ['calc-add', 'bulles'],
        ['geo-trigo-calcul', 'choix du pavé'], ['geo-cubes-compter', 'pavé numérique']]) {
        const raté = await s.ouvrirExercice(id, {}, { questions: 4 });
        if (raté) { exiger(false, `${id} s'ouvre`, raté); continue; }
        const j = await s.repondre().catch(e => ({ erreur: e.message }));
        const f = await s.repondre({ juste: false }).catch(e => ({ erreur: e.message }));
        exiger(j.juste === true && j.apres === 'question suivante' && f.juste === false && f.apres === 'correction',
            `${geste} (${id})`, j.erreur || f.erreur || `« ${j.donnee} » juste → ${j.apres} ; « ${f.donnee} » faux → ${f.apres}`);
    }

    console.log('\nPRÉPARER');
    await s.fermerExercice();
    await s.cliquer('#top-btn-preparer', 'Préparer');
    await s.poserParcours(['calc-add', ['num-rang', { nbItems: 6, threshold: 4 }]], { nom: 'Deux étapes' });
    const rangees = await s.page.evaluate(() => [...document.querySelectorAll('.path-step')].map(x => x.dataset.stepId));
    exiger(rangees.join(',') === 'e1,e2', 'les étapes posées sont là, avec leur identifiant', rangees.join(', '));

    console.log('\nUNE SÉANCE IMPOSÉE, TRAVERSÉE PAR DEUX ÉLÈVES');
    const d = await s.donnerUneSeance([['calc-add', { nbItems: 3, threshold: 1 }], ['num-rang', { nbItems: 3, threshold: 1 }]],
        { nom: 'Séance de la sonde', imposer: true });
    exiger(d.impose, 'la séance est donnée et mise en cours', d.pathId);

    const tom = await s.entrerCommeEleve();
    eleves.push(tom);
    const rt = await tom.faireLaSeance();
    exiger(rt.fin === 'bilan' && rt.questions === 6 && rt.justes === 6, 'tom.b, sur un poste, va jusqu\'au bilan sans faute',
        `${rt.fin}, ${rt.justes}/${rt.questions} — ${Object.keys(rt.ecrans).join(', ')}`);

    const autre = (await s.billets()).find(b => b.login !== 'tom.b');
    const emma = await s.entrerCommeEleve({ login: autre.login, largeur: 390, hauteur: 844 });
    eleves.push(emma);
    exiger(emma.doigt, `${autre.login} entre au téléphone, au doigt, avec son seul identifiant`);
    const re = await emma.faireLaSeance({ juste: (i) => i % 2 === 0 });
    exiger(re.fin === 'bilan' && re.questions === 6 && re.justes === 3 && (re.ecrans.reprise || 0) === 3,
        'avec une erreur sur deux, elle se reprend et va jusqu\'au bilan',
        `${re.fin}, ${re.justes}/${re.questions}, ${re.ecrans.reprise || 0} reprise(s) — ${re.derniers.slice(-4).join(' → ')}`);

    const t = Date.now();
    const refus = await s.entrerCommeEleve({ login: 'tom.b', code: '0000' }).then(() => null, e => e.message);
    exiger(!!refus && /incorrect/i.test(refus) && Date.now() - t < 10000, 'un billet faux est refusé, vite, avec la phrase de la porte',
        `${refus} (${Date.now() - t} ms)`);

    const erreurs = [s, ...eleves].flatMap(x => x.erreurs);
    const natives = [s, ...eleves].flatMap(x => x.fenetresNatives);
    exiger(!erreurs.length && !natives.length, 'erreurs de page et fenêtres natives : 0', [...erreurs, ...natives].join(' | '));
} finally {
    for (const e of eleves) await e.fermer();
    await s.fermer();
}
console.log(`\n${echecs.length ? `ÉCHEC : ${echecs.length}` : 'UN ÉLÈVE JOUE PAR LA SONDE.'} (${Math.round((Date.now() - t0) / 1000)} s)`);
process.exit(echecs.length ? 1 : 0);
