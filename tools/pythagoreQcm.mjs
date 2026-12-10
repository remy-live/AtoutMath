// PYTHAGORE, MARCHES 3 À 5 : DEUX PROPOSITIONS, PUIS QUATRE, PUIS LE PAVÉ.
//
// Rémy, remarque 148 : « comment mettre sur le début du qcm puis clavier ? »
// On le mesure comme il le verra, au téléphone (390 px, au doigt) :
//
//   1. le PROFESSEUR ouvre les réglages de l'étape Pythagore : le réglage
//      « L'aide (marches 3, 4 et 5) » est là ;
//   2. l'ÉLÈVE entre par sa porte et fait la séance — marches 3, 4 et 5,
//      douze questions. Il répond par le geste de l'écran : il TOUCHE la bonne
//      proposition, ou il TAPE la ligne au pavé. Pour chaque question, on note
//      ce qu'il avait sous les yeux : « 2 », « 4 » ou « ⌨ ».
//   3. une fois, au début de la marche 5, il se trompe d'abord : la mauvaise
//      proposition s'éteint, la phrase dit son erreur, et l'escalier ne monte
//      pas sur cette question.
//
// La bonne réponse est lue dans le jeu (`handle.jeu`) ; le geste, lui, est
// celui de l'élève — un toucher, une touche du pavé.
//
// Usage :  node tools/pythagoreQcm.mjs      (photos dans tools/tmp/r148-*.png)

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

/** Ce que la question montre, et ce qu'il faut y répondre. */
const lireLeJeu = (page) => page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const py = await import('./js/core/pythagore.js');
    const h = state.activeSequenceRunner && state.activeSequenceRunner.handle;
    const jeu = h && h.jeu;
    if (!jeu || !jeu.t || !document.querySelector('[data-consigne]')) return null;
    const vu = (el) => { const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
    const boutons = [...document.querySelectorAll('.py-choix-btn')].filter(vu);
    let attendu = null;
    if (jeu.niveau.id === 3) attendu = py.egaliteDe(jeu.t).texte;
    else if (jeu.calc) {
        const l = jeu.calc.lignes[jeu.ligneCourante];
        const m = l && l.morceaux.find(x => x.champ !== undefined);
        attendu = m ? (m.expression ? m.attendus[0] : String(m.champ)) : null;
    }
    return {
        rang: jeu.rang, total: jeu.total, marche: jeu.niveau.id, ligne: jeu.ligneCourante,
        propositions: boutons.length,
        ouvertes: boutons.filter(b => !b.disabled).map(b => b.textContent.trim()),
        pave: [...document.querySelectorAll('.pav-tactile')].some(vu),
        touches: [...document.querySelectorAll('.pav-tactile button')].map(b => b.getAttribute('aria-label')),
        attendu
    };
});

/** Ce que l'élève a vu : « 2 », « 4 » ou « ⌨ ». */
const forme = (q) => (q.pave ? '⌨' : String(q.propositions));

const ARIA = { '²': 'au carré', '−': 'moins' };

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();

    // `PARTIE=4` ou `PARTIE=5` ne joue que cette mesure-là : ce sont celles que
    // le code d'avant sait passer (`node tools/avantApres.mjs`).
    if (!process.env.PARTIE) {
    // LE MÊME BLOC QU'AILLEURS — remarque 149. Rémy, devant le menu déroulant
    // de la v1381 : « on n'avait pas fait quelque chose où […] on pouvait avec
    // la barre choisir dans l'étape (on définit), le QCM 2/4 et clavier ? »
    console.log('\n── 1 · LE PROFESSEUR : « COMMENT L\'ÉLÈVE RÉPOND », DANS UNE MARCHE ──');
    await s.poserParcours(['geo-pythagore']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape Pythagore');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.doitExister('[data-apercu]', 'l\'aperçu du bloc « Comment l\'élève répond »');
    await s.doitExister('.cfg-prog[data-prog="defini"]', 'le bouton « Je définis »');
    dire(!(await s.page.$('[data-param="qcm"]')), 'plus de menu déroulant à part');
    // DANS LE BLOC DE L'AIDE SEULEMENT : la barre des marches, juste au-dessus,
    // porte les MÊMES classes (titre, légende, bulle). Lues sur la page
    // entière, elles répondaient pour elle — quatre points rouges qui
    // n'étaient pas des défauts.
    const lireBloc = () => s.page.evaluate(() => {
        const bloc = document.querySelector('[data-apercu]');
        const txt = (sel) => ((bloc.querySelector(sel) || {}).textContent || '').replace(/\s+/g, ' ').trim();
        return {
            adapte: !!bloc.querySelector('.cfg-prog[data-prog="auto"][aria-pressed="true"]'),
            titre: txt('.cfg-apercu-titre span'),
            frise: (document.querySelector('[data-param="repartition"]') || {}).value,
            // LES ZONES DE LA FRISE, lues aux colonnes de la grille (remarque
            // 150) : celles de la marche qu'on règle, une fois chacune, avec
            // leur façon de répondre.
            legende: [...new Map([...bloc.querySelectorAll('.cfg-g-col[data-zone]:not(.cfg-g-col--echo)')]
                .map(c => [c.dataset.zone, `zone ${c.dataset.zone} : ${c.dataset.cle}`])).values()],
            bulle: txt('.cfg-bulle-q'), rang: txt('.cfg-bulle-rang'),
            choix: [...bloc.querySelectorAll('.cfg-bulle-choix b')].map(b => b.textContent.trim()),
            pave: !!bloc.querySelector('.cfg-bulle .cfg-bulle-pave'),
            // CE QUE CHAQUE MARCHE MONTRE, colonne par colonne — remarque 157 :
            // « 3:2444 » se lit « la marche 3, ses quatre colonnes ».
            parMarche: Object.fromEntries([...bloc.querySelectorAll('.cfg-g-marche')].map(b => {
                const [de, n] = (/(\d+)\s*\/\s*span\s*(\d+)/.exec(b.getAttribute('style')) || []).slice(1).map(Number);
                const cols = [...bloc.querySelectorAll('.cfg-g-col')].slice(de - 1, de - 1 + n);
                return [b.textContent.trim().split('.')[0], cols.map(c => c.dataset.cle || '-').join('')];
            })),
            frises: (document.querySelector('[data-param="frisesMarches"]') || {}).value
        };
    });
    const a0 = await lireBloc();
    dire(a0.adapte, '« L\'exercice s\'adapte » est le choix de départ');
    // LES MARCHES D'ABORD, comme un professeur : on garde 3, 4 et 5.
    const CASE = 'input[type="checkbox"][data-param="marches"]';
    const basculer = async (v) => {
        await s.page.locator(`label:has(${CASE}[value="${v}"])`).first().click();
        await dormir(150);
    };
    for (const v of ['1', '2', '6']) await basculer(v);
    // DOUZE QUESTIONS, À LA MAIN : depuis la remarque 160, six marches en
    // ouvrent 24, et le nombre ne redescend pas tout seul.
    await s.page.fill('#cfg-nbitems', '12');
    await s.page.locator('#cfg-nbitems').dispatchEvent('change');
    await dormir(300);
    await dormir(300);
    await s.page.locator('[data-apercu] .cfg-prog[data-prog="defini"]').first().click();
    await dormir(400);
    const a1 = await lireBloc();
    const nb = await s.page.$eval('#cfg-nbitems', el => Number(el.value)).catch(() => null);
    console.log(`   « ${a1.titre} » · frise ${a1.frise} · ${a1.legende.join(' | ')}`);
    console.log(`   bulle : ${a1.rang} — « ${a1.bulle} » — ${a1.choix.join(' / ')}`);
    // REMARQUE 157 : chaque marche a maintenant SA frise, et le titre nomme
    // celle qu'on règle — la plus longue, la première à longueur égale.
    dire(/dans la marche « 3\./.test(a1.titre), 'le titre nomme la marche qu\'on règle', a1.titre);
    const longueur = Number((/\((\d+) question/.exec(a1.titre) || [])[1]);
    dire(nb && longueur === Math.ceil(nb / 3), 'la frise couvre UNE marche', `${longueur} questions sur ${nb}`);
    // LE FILET (remarque 152) voyage avec ses zones, après la barre oblique :
    // « 2:4/2 », c'est « QCM 4, et il peut redescendre à 2 ».
    dire(a1.frise.replace(/\/\w+/g, '') === '1:2,2:4,1:k',
        'elle part de « QCM 2, 4, puis clavier », l\'escalier de la marche', a1.frise);
    dire(/égalité/i.test(a1.bulle) && a1.choix.length === 2 && a1.choix.every(c => /²/.test(c)),
        'la bulle montre l\'égalité de Pythagore à choisir parmi deux', a1.choix.join(' / '));
    // La zone du pavé : la bulle montre le pavé.
    await s.page.locator('[data-apercu] .cfg-g-col[data-zone]:not(.cfg-g-col--echo)').last().click();
    await dormir(300);
    const a2 = await lireBloc();
    dire(a2.pave && /de cette marche/.test(a2.rang), 'la dernière zone montre le pavé, « de cette marche »', a2.rang);
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r149-frise.png', 8)
        .catch(er => console.log('   (photo :', er.message, ')'));
    // ON RECOCHE LA 6 : quatre marches, trois questions chacune — la frise
    // suit, à ses proportions, et garde son pavé au bout.
    await basculer('6');
    await dormir(400);
    const a3 = await lireBloc();
    console.log(`   avec la 6 : « ${a3.titre} » · ${a3.legende.join(' | ')}`);
    // QUATRE MARCHES, 16 QUESTIONS : en recochant la 6, le nombre monte de 12 à
    // 16 — au moins quatre par marche (remarque 160).
    dire(/\(4 questions\)/.test(a3.titre) && a3.legende.length === 3,
        'la frise suit la longueur des marches, ses trois paliers gardés', `${a3.titre} · ${a3.legende.join(' | ')}`);

    // ── 1 bis · UNE FRISE PAR MARCHE — remarque 157 ──────────────────────
    // Rémy : « Quand je clique sur appliquer un modèle (au clavier), il met
    // TOUTES les étapes au clavier et après je ne peux plus cliquer sur les
    // autres marches ». Le geste, tel quel : le modèle « Clavier » dans la
    // marche qu'on règle, puis toucher une autre marche, puis « QCM 4 » sur
    // elle. Chacune doit garder ce qu'on lui a donné.
    console.log('\n── 1 bis · LE MODÈLE NE RÈGLE QUE SA MARCHE ; LES AUTRES SE TOUCHENT ──');
    const modele = async (cle) => {
        await s.page.locator('[data-apercu] summary.cfg-modeles-btn').click();
        await dormir(150);
        await s.doitEtreUnique(`[data-apercu] [data-modele="${cle}"]`);
        await s.page.locator(`[data-apercu] [data-modele="${cle}"]`).click();
        await dormir(400);
    };
    const b0 = await lireBloc();
    await modele('k');
    const b1 = await lireBloc();
    console.log(`   « Clavier » : ${JSON.stringify(b1.parMarche)} · ${b1.frises}`);
    dire(b1.parMarche['3'] === 'kkkk', 'la marche réglée passe au pavé', b1.parMarche['3']);
    dire(['4', '5', '6'].every(m => b1.parMarche[m] === b0.parMarche[m]),
        'les autres marches gardent leur frise', ['4', '5', '6'].map(m => `${m} : ${b0.parMarche[m]} → ${b1.parMarche[m]}`).join(' ; '));
    await s.doitEtreUnique('[data-apercu] [data-choisir-marche="5"]');
    await s.page.locator('[data-apercu] [data-choisir-marche="5"]').click();
    await dormir(400);
    const b2 = await lireBloc();
    dire(/dans la marche « 5\./.test(b2.titre), 'toucher la marche 5 la choisit', b2.titre);
    await modele('q4');
    const b3 = await lireBloc();
    console.log(`   « QCM 4 » sur la 5 : ${JSON.stringify(b3.parMarche)} · ${b3.frises}`);
    dire(b3.parMarche['5'] === '4444' && b3.parMarche['3'] === 'kkkk' && b3.parMarche['4'] === b0.parMarche['4'],
        'la 5 en QCM 4, la 3 toujours au pavé, la 4 inchangée', JSON.stringify(b3.parMarche));
    await s.page.locator('[data-apercu] .cfg-g-col[data-marche="3"]').first().click();
    await dormir(400);
    const b4 = await lireBloc();
    dire(/dans la marche « 3\./.test(b4.titre) && b4.parMarche['5'] === '4444',
        'toucher une colonne de la 3 la reprend, sans rien changer', b4.titre);
    await s.photo('.cfg-sous-groupe:has([data-apercu])', 'tools/tmp/r157-frises.png', 8)
        .catch(er => console.log('   (photo :', er.message, ')'));

    // ── 1 ter · L'ONGLET « APERÇU » ENTRE DANS LA MARCHE QU'IL ANNONCE ────
    // Rémy, remarque 157 : « l'aperçu ne correspond pas aux marches ni aux
    // étapes ». Mesuré avant : le pied disait « 3. Écrire l'égalité », le jeu
    // posait « Clique le côté qui est l'hypoténuse ».
    console.log('\n── 1 ter · L\'ONGLET « APERÇU » : LA MARCHE ANNONCÉE EST CELLE QU\'ON VOIT ──');
    await s.doitEtreUnique('.re-onglet[data-vue="apercu"]');
    await s.page.locator('.re-onglet[data-vue="apercu"]').click();
    const vusApercu = [];
    for (let k = 0; k < 4; k++) {
        await dormir(1500);
        vusApercu.push(await s.page.evaluate(async () => {
            const { NIVEAUX } = await import('./js/core/pythagore.js');
            const pied = (document.querySelector('[data-rang-apercu]') || {}).textContent || '';
            const id = Number((/· (\d+)\./.exec(pied) || [])[1]);
            const n = NIVEAUX.find(x => x.id === id);
            const consigne = ((document.querySelector('.re-apercu-toile [data-consigne]') || {}).textContent || '').trim();
            return { pied, id, attendue: n ? n.consigne : '?', consigne };
        }));
        await s.page.locator('[data-rejouer]').click();
    }
    vusApercu.forEach(v => console.log(`   ${v.pied} → « ${v.consigne.slice(0, 60)} »`));
    dire(vusApercu.length === 4 && vusApercu.every(v => v.consigne && v.consigne === v.attendue),
        'chaque marche annoncée pose SA consigne', vusApercu.map(v => v.id).join(', '));
    await s.page.locator('.re-onglet[data-vue="reglages"]').click();
    await dormir(300);

    console.log('\n── 2 · L\'ÉLÈVE : MARCHES 3, 4 ET 5, DOUZE QUESTIONS ──');
    /** Une séance de Pythagore, jouée comme un élève, au téléphone. */
    async function jouerUneSeance(reglages, o = {}) {
        await s.donnerUneSeance([['geo-pythagore', reglages]],
            { imposer: true, politique: { mode: 'apprentissage' } });
        // AU TÉLÉPHONE, comme Rémy : `entrerCommeEleve` ouvre sinon un poste de 1100 px.
        const e = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
        const p = e.page;
        // Jusqu'au jeu : les écrans du meneur, que `faireLaSeance` sait traverser.
        // Devant Pythagore, il ne trouve plus rien à toucher et s'arrête.
        // AU TÉLÉPHONE, L'EXEMPLE ARRIVE PLUS TARD que trois secondes : on
        // retraverse, jusqu'à quatre fois, plutôt que d'allonger l'attente de
        // chaque écran.
        let q = null, entree = null;
        for (let k = 0; k < 4 && !q; k++) {
            entree = await e.faireLaSeance({ immobileMs: 3000, plafondMs: 90000 });
            for (const fin = Date.now() + 4000; !q && Date.now() < fin; await dormir(300)) q = await lireLeJeu(p);
        }
        dire(!!q, 'l\'élève est dans l\'exercice', q ? `question ${q.rang} sur ${q.total}` : JSON.stringify(entree).slice(0, 200));

        const vus = [];               // une entrée par question : « 3:2 »
        const photos = new Set();
        let erreurDite = null;
        let touchesEgalite = null;
        for (let garde = 0; q && garde < 200 && vus.length < 12; garde++) {
            const rang = q.rang;
            vus.push({ marche: q.marche, dit: forme(q) });
            if (q.marche === 3 && q.pave && !touchesEgalite) touchesEgalite = q.touches;
            const cle = `${q.marche}:${forme(q)}`;
            if (o.photos && !photos.has(cle) && ['3:2', '4:4', '3:⌨', '5:2'].includes(cle)) {
                photos.add(cle);
                // LA PHOTO DE L'ÉLÈVE, sur SA page : `s.photo` photographiait celle
                // du professeur, et se taisait — aucune image, aucun mot.
                await e.photo('#game-layer', `tools/tmp/r148-${cle.replace(':', '-').replace('⌨', 'pave')}.png`, 0)
                    .catch((er) => console.log('   (photo :', er.message.slice(0, 80), ')'));
            }
            // LA QUESTION SE RÉPOND JUSQU'AU BOUT : plusieurs lignes au calcul.
            for (let pas = 0; pas < 12; pas++) {
                q = await lireLeJeu(p);
                if (!q || q.rang !== rang) break;
                if (process.env.SONDE_DIRE) {
                    console.log('     ', JSON.stringify({ r: q.rang, m: q.marche, l: q.ligne, f: forme(q), a: q.attendu,
                        note: await p.evaluate(() => (document.querySelector('.py-note') || {}).textContent || ''),
                        voile: await p.evaluate(() => !!document.querySelector('.fb-veil')) }));
                }
                if (q.pave) {
                    const champs = await p.$$(`[data-l="${q.ligne}"] .py-saisie:not([disabled]), [data-egalite]:not([disabled])`);
                    if (!champs.length) break;
                    for (const c of q.attendu.replace(/\s+/g, '')) {
                        await p.locator(`.pav-tactile button[aria-label="${ARIA[c] || c}"]`).first().click();
                    }
                    await p.locator('.pav-tactile button[aria-label="Valider"]').first().click();
                } else if (q.propositions) {
                    // TOUTES ÉTEINTES : la question est faite, la suivante arrive.
                    if (!q.ouvertes.length) break;
                    // UNE FOIS, au début de la marche 5 : d'abord la mauvaise.
                    if (o.fauteEn5 && q.marche === 5 && !erreurDite && q.ouvertes.length > 1) {
                        const faux = q.ouvertes.find(t => t.replace(/\s/g, '') !== q.attendu.replace(/\s/g, ''));
                        await p.locator('.py-choix-btn', { hasText: faux }).first().click();
                        await dormir(200);
                        erreurDite = await p.evaluate((t) => ({
                            eteinte: [...document.querySelectorAll('.py-choix-btn')]
                                .some(b => b.textContent.trim() === t && b.disabled),
                            note: (document.querySelector('.py-note') || {}).textContent || ''
                        }), faux);
                        erreurDite.faux = faux;
                        // LA CORRECTION DE LA SÉANCE, par-dessus : l'élève la lit et
                        // la ferme, comme après toute réponse fausse.
                        const fermer = p.locator('.fb-card--blocking .fb-close').first();
                        await fermer.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
                        erreurDite.carte = await fermer.isVisible().catch(() => false);
                        if (erreurDite.carte) { await fermer.click(); await dormir(400); }
                        continue;
                    }
                    const bon = await p.$$('.py-choix-btn:not([disabled])');
                    let clique = false;
                    for (const b of bon) {
                        if ((await b.textContent()).replace(/\s/g, '') === q.attendu.replace(/\s/g, '')) {
                            await b.click(); clique = true; break;
                        }
                    }
                    if (!clique) { console.log('   ! la bonne proposition manque :', q.attendu, q.ouvertes); break; }
                }
                await dormir(250);
            }
            // La question suivante arrive après la félicitation (1,7 s).
            const depart = Date.now();
            while (Date.now() - depart < 6000) {
                q = await lireLeJeu(p);
                if (!q || q.rang !== rang) break;
                await dormir(200);
            }
            if (vus.length < 12 && (!q || q.rang === rang)) { console.log('   ! la question suivante n\'arrive pas'); break; }
        }
        return { e, vus, erreurDite, touchesEgalite };
    }

    const { e, vus, erreurDite, touchesEgalite } = await jouerUneSeance(
        { nbItems: 12, marches: ['3', '4', '5'] }, { fauteEn5: true, photos: true });

    const de = (m) => vus.filter(v => v.marche === m).map(v => v.dit);
    console.log('   ' + vus.map(v => `${v.marche}:${v.dit}`).join(' · '));
    dire(vus.length === 12, 'douze questions jouées', String(vus.length));
    dire(de(3).join(' ') === '2 4 4 ⌨', 'la marche 3 : 2, puis 4, puis le pavé', de(3).join(' '));
    dire(de(4)[0] === '2' && de(4).at(-1) === '⌨', 'la marche 4 REPART de deux propositions', de(4).join(' '));
    dire(de(5)[0] === '2', 'la marche 5 aussi', de(5).join(' '));
    dire(de(5)[1] === '2', 'une erreur à la première question de la 5 : la deuxième reste à 2', de(5).join(' '));
    dire(!!erreurDite && erreurDite.eteinte, 'la mauvaise proposition s\'éteint',
        erreurDite ? `« ${erreurDite.faux} »` : 'pas d\'erreur jouée');
    dire(!!erreurDite && /❌/.test(erreurDite.note) && erreurDite.note.length > 20,
        'et la phrase dit l\'erreur', erreurDite ? `« ${erreurDite.note.slice(0, 110)} »` : '');

    // LE PAVÉ DE L'ÉGALITÉ : les lettres du triangle, pas de chiffres.
    console.log('   pavé de l\'égalité :', (touchesEgalite || []).join(' '));
    dire(!!touchesEgalite && !touchesEgalite.some(k => /^[0-9]$/.test(k))
        && touchesEgalite.filter(k => /^[A-Z]$/.test(k)).length === 3
        && touchesEgalite.includes('au carré') && touchesEgalite.includes('='),
        'le pavé de l\'égalité porte les trois lettres, « ² » et « = », sans chiffres');
    console.log('\n── 3 · ET LA SÉANCE VA AU BILAN ──');
    const fin = await e.faireLaSeance({ plafondMs: 60000, immobileMs: 8000 });
    dire(fin.fin === 'bilan', 'l\'élève arrive au bilan', `${fin.fin} ${JSON.stringify(fin.derniers || []).slice(0, 160)}`);
    await e.fermer();

    // « JE DÉFINIS » — remarque 149. La frise dessinée sur UNE marche de
    // quatre questions : une à deux propositions, puis trois au pavé. Elle
    // doit se retrouver dans CHAQUE marche, et ne pas bouger avec les erreurs.
    console.log('\n── 3 bis · « JE DÉFINIS » : LA FRISE D\'UNE MARCHE, DANS CHACUNE ──');
    const defini = await jouerUneSeance({ nbItems: 12, marches: ['3', '4', '5'], repartition: '1:2,3:k' },
        { fauteEn5: false, photos: false });
    const deD = (m) => defini.vus.filter(v => v.marche === m).map(v => v.dit).join(' ');
    console.log('   ' + defini.vus.map(v => `${v.marche}:${v.dit}`).join(' · '));
    dire(defini.vus.length === 12, 'douze questions jouées', String(defini.vus.length));
    dire([3, 4, 5].every(m => deD(m) === '2 ⌨ ⌨ ⌨'), 'chaque marche suit la frise : 2, puis le pavé',
        [3, 4, 5].map(m => `${m} → ${deD(m)}`).join(' ; '));
    await defini.e.fermer();

    // ── 3 ter · DEUX MARCHES, DEUX FRISES — remarque 157 ──────────────────
    // La 4 retouchée en QCM 4 ; la 3 et la 5 gardent la frise commune.
    console.log('\n── 3 ter · UNE FRISE PAR MARCHE, CHEZ L\'ÉLÈVE ──');
    const deux = await jouerUneSeance({ nbItems: 12, marches: ['3', '4', '5'], repartition: '1:2,3:k',
        frisesMarches: '4=4:4' }, { fauteEn5: false, photos: false });
    const deT = (m) => deux.vus.filter(v => v.marche === m).map(v => v.dit).join(' ');
    console.log('   ' + deux.vus.map(v => `${v.marche}:${v.dit}`).join(' · '));
    dire(deux.vus.length === 12, 'douze questions jouées', String(deux.vus.length));
    dire(deT(3) === '2 ⌨ ⌨ ⌨' && deT(5) === '2 ⌨ ⌨ ⌨' && deT(4) === '4 4 4 4',
        'la 4 suit SA frise, la 3 et la 5 la frise commune', [3, 4, 5].map(m => `${m} → ${deT(m)}`).join(' ; '));
    await deux.e.fermer();

    }

    // ── 4 · DEUX FOIS « OK » SUR LA DERNIÈRE LIGNE ────────────────────────
    // Un doigt qui insiste, pendant les félicitations. Mesurable avec le code
    // d'avant le QCM aussi : la marche 4 au pavé y était la seule forme.
    if (!process.env.PARTIE || process.env.PARTIE === '4') {
    console.log('\n── 4 · DEUX FOIS « OK » SUR LA DERNIÈRE LIGNE ──');
    const rate = await s.ouvrirExercice('geo-pythagore', { marches: ['4'], qcm: 'clavier' }, { questions: 3 });
    if (rate) throw new Error('ouverture : ' + rate);
    await s.page.waitForSelector('[data-consigne]', { timeout: 20000 });
    await dormir(500);
    for (let pas = 0; pas < 8; pas++) {
        const r = await lireLeJeu(s.page);
        if (!r || r.rang !== 1 || !r.attendu) break;
        for (const c of r.attendu.replace(/\s+/g, '')) {
            await s.page.locator(`.pav-tactile button[aria-label="${ARIA[c] || c}"]`).first().click();
        }
        const derniere = await s.page.evaluate(async () => {
            const { state } = await import('./js/core/state.js');
            const j = state.activeSequenceRunner.handle.jeu;
            return j.ligneCourante === j.calc.lignes.length - 1;
        });
        const ok = s.page.locator('.pav-tactile button[aria-label="Valider"]').first();
        await ok.click();
        if (derniere) { await ok.click().catch(() => {}); break; }
        await dormir(200);
    }
    await dormir(400);
    const compte = await s.page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        const j = state.activeSequenceRunner.handle.jeu;
        return { reussis: j.reussis, rang: j.rang, note: (document.querySelector('.py-note') || {}).textContent || '' };
    });
    console.log(`   réussites comptées : ${compte.reussis} · « ${compte.note.slice(0, 70)} »`);
    dire(compte.reussis === 1 && /✅/.test(compte.note), 'un second « OK » ne compte rien de plus',
        `${compte.reussis} réussite(s)`);
    }

    // ── 5 · MARCHE 5 AU PAVÉ : LA LIGNE DONNÉE NE DEMANDE RIEN ───────────────
    // « AB² = BC² − AC² » n'a pas de champ. Le pavé doit écrire dans la ligne
    // d'après, pas nulle part.
    if (!process.env.PARTIE || process.env.PARTIE === '5') {
        console.log('\n── 5 · MARCHE 5 AU PAVÉ : LA LIGNE DONNÉE NE DEMANDE RIEN ──');
        const rate5 = await s.ouvrirExercice('geo-pythagore', { marches: ['5'], aide: 'clavier', qcm: 'clavier' }, { questions: 3 });
        if (rate5) throw new Error('ouverture : ' + rate5);
        await s.page.waitForSelector('[data-consigne]', { timeout: 20000 });
        await dormir(500);
        const ouverte = await s.page.evaluate(async () => {
            const { state } = await import('./js/core/state.js');
            const j = state.activeSequenceRunner.handle.jeu;
            const champs = document.querySelectorAll(`[data-l="${j.ligneCourante}"] .py-saisie`).length;
            return { ligne: j.ligneCourante, champs, texte: (document.querySelector(`[data-l="${j.ligneCourante}"]`) || {}).textContent };
        });
        console.log(`   ligne ouverte : ${ouverte.ligne} — « ${(ouverte.texte || '').replace(/\s+/g, ' ').trim()} » — ${ouverte.champs} champ(s)`);
        dire(ouverte.champs > 0, 'la première ligne ouverte a un champ où le pavé écrit', `${ouverte.champs} champ(s)`);
    }

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const er of s.erreurs.slice(0, 3)) console.log('  !', er);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nPYTHAGORE : 2, PUIS 4, PUIS LE PAVÉ, À CHAQUE MARCHE.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);
