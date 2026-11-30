// LE DUEL, SUR TROIS ARDOISES ET UN PROFESSEUR.
//
//   node tools/sondeDuel.mjs
//
// RÉMY : « on oppose les élèves deux par deux, et ceux qui gagnent on les
// oppose aux gagnants et les perdants contre les perdants, et on fait un
// classement […] On peut donner le nom de l'adversaire. »
//
// TROIS ÉLÈVES, pour qu'il y ait un exempt ; DEUX TOURS de dix secondes. Ce que
// la sonde exige, sur les vrais écrans :
//   · l'annonce dit « TOUR 1 SUR 2 » et le PRÉNOM de l'adversaire (ou
//     l'exemption) ; pendant le tour, le titre dit « TOI CONTRE … » ;
//   · entre deux tours, la carte du match — et jamais le podium du défi ;
//   · le tour 2 arrive tout seul, et son annonce rappelle le match d'avant ;
//   · à la fin, chaque ardoise a SA place, et une seule par rang ;
//   · le professeur voit les matchs et le classement entier ;
//   · zéro erreur de page, zéro fenêtre native.
// Les photos vont dans tools/tmp/duel-*.png.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1340, hauteur: 980 });
const erreurs = [];
const natives = [];
try {
    await s.identifier();
    const URL = `http://127.0.0.1:${s.port}/index.html`;
    const classe = await s.page.evaluate(async () => {
        const { creerClasse, apercuDeListe, importerListe } = await import('./js/core/espaceProf.js');
        const c = await creerClasse('6e Duel', '6e');
        if (c.erreur) return { erreur: c.erreur };
        const ap = await apercuDeListe(c.id, 'Léa Durand;lea.d;1111\nSami Benali;sami.b;2222\nInès Martin;ines.m;3333\n', '');
        if (ap.erreur) return { erreur: ap.erreur };
        await importerListe(c.id, ap.apercu.texte);
        return { id: c.id };
    });
    if (classe.erreur) throw new Error(classe.erreur);

    const ardoises = [];
    for (const [login, code] of [['lea.d', '1111'], ['sami.b', '2222'], ['ines.m', '3333']]) {
        const ctx = await s.nav.newContext({ viewport: { width: 820, height: 900 } });
        const p = await ctx.newPage();
        p.on('pageerror', e => erreurs.push(`${login} : ${String(e).slice(0, 160)}`));
        p.on('dialog', d => { natives.push(`${login} : ${d.type()}`); d.dismiss().catch(() => {}); });
        await p.goto(URL);
        await p.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
        await dormir(400);
        await p.fill('#portail-login', login);
        await p.fill('#portail-code-eleve', code);
        await p.click('#portail-connecter');
        await dormir(2500);
        ardoises.push({ login, p });
    }
    const rafraichir = () => Promise.all(ardoises.map(({ p }) => p.evaluate(async () => {
        const { rafraichirSeance } = await import('./js/core/sync.js');
        await rafraichirSeance();
    })));

    const lance = await s.page.evaluate(async (cid) => {
        const { lancerLeDefi } = await import('./js/core/espaceProf.js');
        return lancerLeDefi(cid, 'calc-add', 10, 'qcm', { manches: 2, duel: true, malus: 0 });
    }, classe.id);
    dire('LE PROFESSEUR LANCE UN DUEL DE DEUX TOURS', !!(lance && lance.duel && lance.duel.tours === 2), JSON.stringify(lance && lance.dit));
    await rafraichir();
    await dormir(1200);

    // ── L'ANNONCE DU TOUR 1 ──────────────────────────────────────────────
    const annonce = await Promise.all(ardoises.map(({ p }) => p.evaluate(() => {
        const c = document.querySelector('[data-duel-annonce]');
        return c ? c.innerText.replace(/\s+/g, ' ').trim() : '';
    })));
    dire('CHAQUE ARDOISE ANNONCE « TOUR 1 SUR 2 »', annonce.every(t => /TOUR 1 SUR 2/.test(t)), annonce.map(t => t.slice(0, 40)).join(' | '));
    const nommes = annonce.filter(t => /Tu affrontes (Léa|Sami|Inès)/.test(t)).length;
    const exempts = annonce.filter(t => /Pas d'adversaire/.test(t)).length;
    dire('DEUX ARDOISES LISENT LE PRÉNOM DE LEUR ADVERSAIRE, LA TROISIÈME EST EXEMPTE', nommes === 2 && exempts === 1, `${nommes} nommés, ${exempts} exempt`);
    await ardoises[0].p.screenshot({ path: 'tools/tmp/duel-annonce.png' });

    // ── LE TOUR ──────────────────────────────────────────────────────────
    const jouerUnTour = async () => {
        for (let t = 0; t < 30; t++) {
            const enJeu = await ardoises[0].p.evaluate(() => !!document.querySelector('.defi-voile--jeu'));
            if (enJeu) break;
            await dormir(700);
        }
        const titres = await Promise.all(ardoises.map(({ p }) => p.evaluate(() =>
            ((document.querySelector('.defi-voile--jeu .defi-titre') || {}).textContent || '').trim())));
        // On répond : Léa vite et juste, les autres au hasard.
        for (let k = 0; k < 14; k++) {
            for (const [i, { p }] of ardoises.entries()) {
                await p.evaluate((juste) => {
                    const choix = [...document.querySelectorAll('.defi-voile--jeu .defi-choix')];
                    const b = juste ? (choix.find(c => c.dataset.juste === '1') || choix[0]) : choix[Math.floor(Math.random() * choix.length)];
                    if (b) b.click();
                }, i === 0);
            }
            await dormir(500);
        }
        return titres;
    };
    const titres1 = await jouerUnTour();
    dire('PENDANT LE TOUR, LE TITRE DIT « TOI CONTRE … »', titres1.filter(t => /TOI CONTRE/.test(t)).length === 2, titres1.join(' | '));
    await ardoises[0].p.screenshot({ path: 'tools/tmp/duel-jeu.png' });

    // ── ENTRE DEUX TOURS : LA CARTE DU MATCH, PAS LE PODIUM ─────────────
    let vuMatch = false, vuPodiumDuDefi = false, vuTour2 = false, dernierDuTour2 = '';
    for (let t = 0; t < 40 && !vuTour2; t++) {
        const e = await ardoises[0].p.evaluate(() => ({
            match: ((document.querySelector('[data-duel-attente] [data-duel-dernier]') || {}).textContent || '').trim(),
            podium: [...document.querySelectorAll('.defi-titre')].some(x => /LE DÉFI EST FINI/.test(x.textContent) && x.closest('.defi-carte--fin')),
            annonce2: ((document.querySelector('[data-duel-annonce]') || {}).innerText || '').replace(/\s+/g, ' ')
        }));
        // LE JUGEMENT ET LE TOUR SUIVANT ARRIVENT ENSEMBLE (lib/duel.php) : la
        // carte d'entre deux tours dit « On compare vos scores… », et le
        // résultat se lit dans l'annonce du tour 2, quinze secondes durant.
        if (e.match) {
            if (!vuMatch) await ardoises[0].p.screenshot({ path: 'tools/tmp/duel-match.png' });
            vuMatch = true;
        }
        if (e.podium) vuPodiumDuDefi = true;
        if (/TOUR 2 SUR 2/.test(e.annonce2)) { vuTour2 = true; dernierDuTour2 = e.annonce2; }
        await dormir(1000);
    }
    dire('ENTRE DEUX TOURS, UNE CARTE DE DUEL', vuMatch);
    dire('ET JAMAIS LE PODIUM DU DÉFI', !vuPodiumDuDefi);
    dire('LE TOUR 2 ARRIVE TOUT SEUL, ET SON ANNONCE RAPPELLE LE MATCH D\'AVANT',
        vuTour2 && /Tour 1 : /.test(dernierDuTour2), dernierDuTour2.slice(0, 120));
    await ardoises[0].p.screenshot({ path: 'tools/tmp/duel-annonce2.png' });

    await jouerUnTour();

    // ── LA FIN ───────────────────────────────────────────────────────────
    let fins = [];
    for (let t = 0; t < 40; t++) {
        fins = await Promise.all(ardoises.map(({ p }) => p.evaluate(() =>
            ((document.querySelector('[data-duel-rang]') || {}).textContent || '').trim())));
        if (fins.every(Boolean)) break;
        await dormir(1000);
    }
    const rangs = fins.map(f => Number((f.match(/Toi : (\d+)/) || [])[1])).sort();
    dire('À LA FIN, CHAQUE ARDOISE A SA PLACE, ET UNE SEULE PAR RANG', rangs.join(',') === '1,2,3', fins.join(' | '));
    await ardoises[0].p.screenshot({ path: 'tools/tmp/duel-fin.png' });

    // ── LE PROFESSEUR ────────────────────────────────────────────────────
    const prof = await s.page.evaluate(async (cid) => {
        const { duelHtml } = await import('./js/ui/espaceClasses.js');
        const { auServeur } = await import('./js/core/espaceProf.js');
        const live = await auServeur('/teacher/live', { classId: cid });
        const div = document.createElement('div');
        div.innerHTML = duelHtml(live && live.duel);
        return { lignes: div.querySelectorAll('.ec-duel-classement li').length, tete: (div.querySelector('.ec-duel-tete') || {}).textContent };
    }, classe.id).catch(e => ({ erreur: String(e) }));
    dire('LE PROFESSEUR VOIT LE CLASSEMENT ENTIER', prof.lignes === 3, JSON.stringify(prof));

    dire('ERREURS DE PAGE : 0', !erreurs.length && !s.erreurs.length, [...erreurs, ...s.erreurs].join(' | '));
    dire('FENÊTRES NATIVES : 0', !natives.length && !s.fenetresNatives.length, natives.join(' | '));
} finally {
    await s.fermer();
}
if (ratés) { console.log(`\nÉCHEC : ${ratés}`); process.exit(1); }
console.log('\nLE DUEL SE JOUE, TOUR APRÈS TOUR, ET CHACUN A SA PLACE.');
