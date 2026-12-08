// MICRO-DÉFIS DANS LE LOGICIEL — ce qu'on voit, ce qui compte, ce qui s'arrête.
//
//   node tools/sondeMicroDefis.mjs [largeur hauteur] [niveau] [thème]
//
// Rémy, remarques 113 à 115. Elle ouvre l'exercice comme une séance (niveau
// imposé, mode Dojo pour garder la main), regarde le menu, lance une partie et
// JOUE JUSTE sur toute grille à quatre cases (la bonne case lui est donnée par
// le moteur, EN MÉMOIRE — jamais dans la page), puis exige :
//   · que chaque manche gagnée ait compté pour l'étape, et rien au carnet ;
//   · aucune fraction à plat, aucun trait d'union pour un moins, à l'écran ;
//   · rien qui déborde au téléphone ;
//   · le temps majoré : un tiers-temps allonge la mèche de 33 % ;
//   · en quittant, la boucle et le clavier s'arrêtent.
// Photos : tools/tmp/micro-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1300', H = '900', NIVEAU = '4', THEME = 'ALL'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/micro-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    // HUIT MANCHES À L'ÉTAPE, pour que la sonde garde la main jusqu'à six.
    const rate = await s.ouvrirExercice('calc-micro-defis', { niveau: NIVEAU, mode: 'DOJO', theme: THEME }, { questions: 8 });
    exiger(!rate, 'l\'exercice s\'ouvre', rate || '');
    await s.doitExister('#game-layer .md-hote', 'la boîte du jeu');
    const dansLOmbre = (f, arg) => s.page.evaluate(([code, a]) => {
        const hote = document.querySelector('#game-layer .md-hote');
        if (!hote) return { disparu: true };
        // eslint-disable-next-line no-new-func
        return new Function('r', 'pont', 'a', code)(hote.shadowRoot, hote.jeuMicroDefis, a);
    }, [f, arg]);

    const menu = await dansLOmbre(`
        const vu = (sel) => { const el = r.querySelector(sel); return !!el && el.getClientRects().length > 0; };
        return { niveaux: vu('#grade-row'), modes: vu('#mode-row'), themes: vu('#theme-row'), jouer: vu('#btn-start'),
                 grade: pont.jeu.etat().grade, mode: pont.jeu.etat().mode };`);
    exiger(!menu.niveaux && !menu.modes && !menu.themes && menu.jouer && menu.grade === NIVEAU && menu.mode === 'DOJO',
        'le niveau, le mode et le thème imposés quittent le menu ; JOUER reste', JSON.stringify(menu));
    await s.photo('#game-layer .md-hote', nom('menu'));

    await dansLOmbre(`r.getElementById('btn-start').click();`);
    // ── ELLE JOUE ─────────────────────────────────────────────────────────
    const debut = Date.now();
    const vus = [];
    let gagnees = 0, cliquees = 0, plat = [], moins = [], photo = false;
    while (Date.now() - debut < 120000 && gagnees < 6) {
        const d = await dansLOmbre(`
            const st = pont.jeu.etat();
            if (st.phase !== 'PLAYING') return { quoi: 'attente', g: pont.manches };
            const arene = r.getElementById('arena');
            const texte = (r.getElementById('microgame-prompt').textContent || '') + ' ' + (arene.textContent || '');
            const k = pont.jeu.bonneCase();
            const ep = st.currentMicrogame && st.currentMicrogame.id;
            if (k < 0) return { quoi: 'autre', ep, texte, g: pont.manches };
            pont.jeu.cases()[k].click();
            return { quoi: 'clic', ep, texte, g: pont.manches };`);
        if (d.disparu) { console.log('    (la boîte du jeu a disparu)'); break; }
        if (d.texte) {
            if (/\d\s*\/\s*\d/.test(d.texte)) plat.push(d.texte.slice(0, 60));
            if (/(^|[\s(])-\d/.test(d.texte)) moins.push(d.texte.slice(0, 60));
        }
        if (d.quoi === 'clic') { cliquees++; if (!vus.includes(d.ep)) vus.push(d.ep); }
        if (d.quoi === 'clic' && !photo) {
            photo = true;
            // la question d'avant le clic est partie ; la suivante la remplacera
        }
        gagnees = Math.max(gagnees, d.g || 0);
        await dormir(120);
    }
    const fin = await dansLOmbre(`return pont.manches;`);
    gagnees = typeof fin === 'number' ? fin : gagnees;
    exiger(gagnees >= 6, 'six manches gagnées en jouant juste', `${gagnees} gagnée(s), ${cliquees} clic(s), épreuves : ${vus.join(', ')}`);
    exiger(!plat.length, 'aucune fraction à plat à l\'écran', plat.join(' | '));
    exiger(!moins.length, 'pas de trait d\'union pour un moins', moins.join(' | '));
    // UNE QUESTION À L'ÉCRAN, pour la regarder.
    for (let i = 0; i < 40; i++) {
        const ph = await dansLOmbre(`return pont.jeu.etat().phase;`);
        if (ph === 'PLAYING') break;
        await dormir(100);
    }
    await s.photo('#game-layer .md-hote', nom('question'));
    const deborde = await s.page.evaluate(() => {
        const h = document.querySelector('#game-layer .md-hote');
        const r = h.shadowRoot;
        const cab = r.getElementById('arcade-cabinet').getBoundingClientRect();
        const dehors = [...r.querySelectorAll('#arena *, #top-hud *')].filter(el => {
            const b = el.getBoundingClientRect();
            return b.width > 0 && (b.right > cab.right + 1 || b.left < cab.left - 1);
        }).map(el => el.className || el.tagName).slice(0, 5);
        return { page: document.documentElement.scrollWidth - innerWidth, dehors };
    });
    exiger(deborde.page <= 0 && !deborde.dehors.length, 'rien ne déborde de la borne', JSON.stringify(deborde));

    const compte = await s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js');
        const essais = journal.all().filter(e => e.type === 'attempt' && /Micro-défi/.test((e.payload && e.payload.questionText) || e.questionText || ''));
        const { state } = await import('./js/core/state.js');
        const carnet = (state.errors || state.carnet || []);
        return { essais: essais.length, faux: essais.filter(e => !((e.payload || e).correct)).length,
                 carnet: Array.isArray(carnet) ? carnet.filter(x => /Micro|défi/i.test(JSON.stringify(x))).length : 0 };
    });
    exiger(compte.essais >= 6 && compte.faux === 0, 'chaque manche gagnée compte pour l\'étape, comme une réussite', JSON.stringify(compte));
    exiger(compte.carnet === 0, 'rien au carnet d\'erreurs');

    // ── LE TEMPS MAJORÉ ────────────────────────────────────────────────────
    const temps = await s.page.evaluate(async () => {
        const { STYLE_MICRO, GABARIT_MICRO, monterMicroDefis } = await import('./js/games/microDefisMoteur.js');
        const mesurer = (coef) => {
            const h = document.createElement('div');
            h.style.cssText = 'position:fixed;left:-2000px;top:0;width:600px;height:500px;';
            document.body.appendChild(h);
            const r = h.attachShadow({ mode: 'open' });
            r.innerHTML = `<style>${STYLE_MICRO}</style>${GABARIT_MICRO}`;
            const j = monterMicroDefis(r, { niveau: '6', mode: 'DOJO', coefTemps: coef });
            j.jouer();
            const d = j.etat().durationMs;
            j.arreter(); h.remove();
            return d;
        };
        return { normal: mesurer(1), tiers: mesurer(1.33), sans: mesurer(Infinity) };
    });
    exiger(temps.normal === 5500 && Math.round(temps.tiers) === 7315 && temps.sans === Infinity,
        'un tiers-temps allonge la mèche de 33 % ; « sans chrono » l\'éteint', JSON.stringify(temps));

    // ── EN QUITTANT, TOUT S'ARRÊTE ────────────────────────────────────────
    await s.page.evaluate(() => { const h = document.querySelector('#game-layer .md-hote'); window.__mdJeu = h && h.jeuMicroDefis.jeu; });
    await s.fermerExercice();
    await dormir(400);
    const apres = await s.page.evaluate(async () => {
        const j = window.__mdJeu;
        const p0 = j.etat().phaseEndTime, r0 = j.etat().round;
        await new Promise(ok => setTimeout(ok, 7000));
        const e = new KeyboardEvent('keydown', { key: '1', cancelable: true });
        window.dispatchEvent(e);
        const h = document.querySelector('#game-layer .md-hote');
        return { manches: j.etat().round - r0, fin: j.etat().phaseEndTime === p0, pontArrete: !h || !h.jeuMicroDefis.jeu };
    });
    exiger(apres.manches === 0 && apres.pontArrete, 'en quittant : plus aucune manche ne passe, le jeu est arrêté', JSON.stringify(apres));

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nMICRO-DÉFIS TIENT DANS LE LOGICIEL.');
