// LE VERROU DU PROFIL, LE ROBOT ET LES CALCULATRICES — par le chemin de
// l'élève et du professeur.
//
//   node tools/verrouEtRobot.mjs
//
// Remarque 116, réponse de Rémy : « Quand une séance est lancée et que l'élève
// la commence, on peut se dire que ça va durer une heure et du coup après, on
// fait le 1 ». Remarque 121 : « permets ou non d'activer le robot ». Remarques
// 117 à 119 : la calculatrice ouverte sur trois exercices de troisième.
//
// Ce qu'elle dit, ligne par ligne : le menu du professeur ; le profil fermé à
// l'arrivée et APRÈS une étape finie (l'heure court) ; rouvert quand le
// professeur passe à « dès une étape », refermé quand il revient ; rouvert
// quand l'heure est passée (on recule le début d'une heure et une minute, puis
// on recharge — le début survit au rechargement) ; le robot dans l'aide d'un
// jeu, selon la séance ; la calculatrice et la première question.
import { ouvrirSonde } from './sonde.mjs';

const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const s = await ouvrirSonde({ largeur: 1300, hauteur: 900 });
const dire = (...a) => console.log(a.join(' '));
const ferme = (e) => e.page.evaluate(() => document.body.classList.contains('seance-profil-ferme'));
async function attendre(e, voulu, ms = 15000) {
    const fin = Date.now() + ms;
    while (Date.now() < fin) { if (await ferme(e) === voulu) return true; await dormir(250); }
    return false;
}

try {
    await s.identifier();
    // ── 1. LE MENU CHEZ LE PROFESSEUR ──────────────────────────────────────
    const seance = await s.donnerUneSeance([['calc-add', { nbItems: 2, threshold: 1 }], ['calc-add', { nbItems: 2, threshold: 1 }]],
        { nom: 'Séance de l\'heure', imposer: true, ecran: true });
    await s.cliquer('#top-btn-classe');
    await s.doitExister('.ec-carte[data-ouvrir]', 'la carte de la classe');
    await s.page.click('.ec-carte[data-ouvrir]');
    await dormir(800);
    await s.doitExister('[data-onglet="seances"]', 'l\'onglet des séances');
    await s.page.click('[data-onglet="seances"]');
    await dormir(1200);
    await s.doitSeVoir('[data-profil-heure]');
    dire('1. menu du professeur :', await s.page.$eval('[data-profil-heure]', el => el.options[el.selectedIndex].textContent));
    await s.photo('.ec-encours', 'tools/tmp/121-menu.png');

    // ── 2. L'ÉLÈVE FINIT UNE ÉTAPE : LE PROFIL RESTE FERMÉ (UNE HEURE) ─────
    const tom = await s.entrerCommeEleve();
    dire('2. fermé à l\'arrivée :', await attendre(tom, true));
    const note = await tom.page.$eval('.es-note', el => el.textContent.trim()).catch(() => '(pas de phrase)');
    dire('   écran de départ dit :', note);
    if (await tom.page.$('#es-go')) await tom.page.click('#es-go');
    const r = await tom.faireLaSeance({ questions: 2, plafondMs: 60000 });
    dire('   étape jouée :', r.fin, r.questions, 'questions,', r.justes, 'justes');
    await dormir(2000);
    const faites = await tom.page.evaluate(async () => (await import('./js/core/state.js')).state.studentPath.completed.length);
    dire('   étapes faites :', faites, '· profil fermé après l\'étape :', await ferme(tom), '(attendu : true, l\'heure court)');

    // ── 3. LE PROFESSEUR PASSE À « DÈS UNE ÉTAPE » ──────────────────────────
    await s.page.selectOption('[data-profil-heure]', '0');
    await dormir(800);
    dire('3. « dès une étape » : profil rouvert en ≤ 15 s :', await attendre(tom, false));
    await s.page.selectOption('[data-profil-heure]', '1');
    await dormir(800);
    dire('   retour à « une heure » : refermé en ≤ 15 s :', await attendre(tom, true));

    // ── 4. L'HEURE PASSE (on recule le début d'une heure et une minute) ────
    await tom.page.evaluate(() => {
        const k = 'atoutmath-seance-debuts';
        const m = JSON.parse(localStorage.getItem(k) || '{}');
        for (const c of Object.keys(m)) m[c] = Date.now() - 61 * 60 * 1000;
        localStorage.setItem(k, JSON.stringify(m));
    });
    await tom.page.reload();
    await tom.page.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 });
    dire('4. après l\'heure (rechargé) : profil rouvert :', await attendre(tom, false));
    await tom.fermer();

    // ── 5. LE ROBOT, RÉGLÉ PAR « MODE & BARÈME » (remarque 121) ─────────────
    // Un jeu sans exemple : l'aide n'y a qu'un onglet à offrir, « Le robot
    // joue ». Coupé par défaut en entraînement, là en apprentissage.
    const jeu = 'calc-traversee-piegee';
    for (const [nom, politique] of [['entraînement (défaut)', null], ['entraînement, robot coché', { robot: true }], ['apprentissage (défaut)', { mode: 'apprentissage' }]]) {
        await s.donnerUneSeance([[jeu, { nbItems: 3, threshold: 1 }]], { nom: 'Robot ' + nom, imposer: true, ecran: false, politique });
        const e = await s.entrerCommeEleve();
        await dormir(3000);
        const r = await e.faireLaSeance({ questions: 1, plafondMs: 20000, immobileMs: 6000 });
        const avant = await e.page.evaluate(async () => {
            const { state } = await import('./js/core/state.js');
            const m = state.activeSequenceRunner;
            return { seance: !!(m && m.isStudentPath), robot: m && m.policy && m.policy.robot,
                lecon: !!document.getElementById('btn-learn-watch') };
        });
        // L'aide, comme l'élève : le bouton « ? » de l'en-tête.
        let onglets = '(aide introuvable)', boutonRobot = false;
        if (await e.page.$('#btn-show-instruction')) {
            await e.page.evaluate(() => document.getElementById('btn-show-instruction').click());
            await dormir(800);
            onglets = await e.page.$$eval('#aide-onglets [data-onglet]', bs => bs.map(b => b.textContent.trim()).join(' | '));
            const ex = await e.page.$('#aide-onglets [data-onglet="exemple"]');
            if (ex) { await ex.click(); await dormir(500); boutonRobot = !!(await e.page.$('#aide-corps [data-robot]')); }
        }
        dire(`${nom} : fin=${r.fin} · ${JSON.stringify(avant)} · onglets « ${onglets} » · bouton robot=${boutonRobot}`);
        await e.fermer();
    }
    // ── 6. LES CALCULATRICES (exercice ouvert par le professeur) ───────────
    for (const id of ['num-pourcentages-3e', 'mes-agrandissement', 'don-statistiques-3e']) {
        await s.ouvrirExercice(id);
        await dormir(800);
        const v = await s.vu('#btn-game-calc');
        const q = await s.page.evaluate(() => ((document.querySelector('.game-question') || {}).textContent || '').trim().slice(0, 60));
        dire(`6. ${id} : calculatrice ${v.voit ? 'VISIBLE' : 'cachée (' + v.pourquoi + ')'} · « ${q} »`);
        await s.fermerExercice();
    }
    dire('\nerreurs de page :', s.erreurs.length, s.erreurs.slice(0, 3).join(' | '), '· fenêtres natives :', s.fenetresNatives.length);
    void seance;
} catch (e) {
    dire('ÉCHEC DE LA SONDE :', e.stack || e.message);
} finally {
    await s.fermer();
}
