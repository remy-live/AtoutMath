// L'ÉPREUVE D'AUTOMATISMES, sur le chemin de l'élève.
//
//   node tools/sondeAutomatismes.mjs [largeur] [niveau]
//
// Rémy, 28 novembre : « 10 questions de 10 thèmes différents », réponses
// « tapé », note « sur 10 ». La sonde ouvre l'épreuve, remplit la copie —
// sept réponses justes, deux fausses, une laissée vide —, la rend en deux
// touchers, et exige :
//   · dix questions sur UNE feuille, et un chrono ;
//   · aucune correction avant de rendre ;
//   · après : 7 / 10 sur la copie, chaque question marquée, la bonne réponse
//     écrite sous chaque fausse ;
//   · « Voir mon bilan » conclut l'étape ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const largeur = Number(process.argv[2]) || 1280;
const niveau = process.argv[3] || '4ème';
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur, hauteur: largeur < 768 ? 844 : 1500 });
try {
    await s.identifier();
    const r = await s.ouvrirExercice('auto-epreuve', { niveau }, { questions: 10 });
    exiger(!r, `l'épreuve s'ouvre en ${niveau}`, r || '');
    await s.doitExister('#game-layer .au-feuille', 'la feuille');
    await s.doitExister('#game-layer [data-chrono]', 'le chrono');
    const vu = await s.page.evaluate(() => ({
        q: document.querySelectorAll('#game-layer .au-q').length,
        themes: [...document.querySelectorAll('#game-layer .au-num')].map(e => e.textContent.replace(/\s+/g, ' ').trim()),
        corrige: [...document.querySelectorAll('#game-layer [data-corrige]')].some(e => !e.hidden)
    }));
    exiger(vu.q === 10, 'dix questions sur une seule feuille', `${vu.q}`);
    exiger(new Set(vu.themes.map(t => t.replace(/^\d+\.\s*/, ''))).size === 10, 'dix thèmes différents', vu.themes.join(' | '));
    exiger(!vu.corrige, 'aucune correction avant de rendre');

    // LES BONNES RÉPONSES, lues dans le sujet que la session rejouera.
    const reponses = await s.page.evaluate(async () => {
        const { automatismesGenerator } = await import('./js/core/automatismes.js');
        const ses = window.__sondeRunner.session;
        return Array.from({ length: 10 }, (_, i) => String(automatismesGenerator.generate(ses.params, { index: i }).answer));
    });
    const ecrire = async (i, valeur) => {
        const champs = await s.page.$$(`#game-layer [data-champ="${i}"]`);
        const morceaux = valeur.split('|');
        for (let k = 0; k < champs.length; k++) {
            await champs[k].fill((morceaux[k] || '').replace('.', ','));
        }
    };
    for (let i = 0; i < 10; i++) {
        if (i === 8) continue;                              // laissée vide
        // FAUSSES — dans TOUTES les cases : une fraction en a deux, et une case
        // laissée vide fait une question sans réponse, pas une réponse fausse.
        if (i === 2 || i === 5) await ecrire(i, reponses[i].split('|').map(() => '9999').join('|'));
        else await ecrire(i, reponses[i]);
    }
    await s.doitExister('#game-layer [data-compte]', 'le compte des réponses');
    const compte = await s.page.evaluate(() => document.querySelector('#game-layer [data-compte]').textContent);
    exiger(/9 \/ 10/.test(compte), 'le compte des réponses suit la saisie', compte);
    await s.photo('#game-layer .au-copie', `tools/tmp/auto-copie-${largeur}.png`);

    await s.page.click('#game-layer [data-rendre]');
    const avertit = await s.page.evaluate(() => document.querySelector('[data-rendre]').textContent);
    exiger(/1 sans réponse/.test(avertit), 'le premier toucher dit ce qui manque, sans fenêtre', avertit);
    await s.page.click('#game-layer [data-rendre]');
    await dormir(800);
    const apres = await s.page.evaluate(() => ({
        note: (document.querySelector('#game-layer .au-note') || {}).textContent || '',
        justes: document.querySelectorAll('.au-q--juste').length,
        faux: document.querySelectorAll('.au-q--faux').length,
        corriges: [...document.querySelectorAll('.au-corrige--faux')].map(e => e.textContent)
    }));
    exiger(/7 \/ 10/.test(apres.note), 'la copie dit 7 / 10', apres.note);
    exiger(apres.justes === 7 && apres.faux === 3, 'chaque question est marquée', `${apres.justes} justes, ${apres.faux} fausses`);
    exiger(apres.corriges.every(t => /La réponse était : \S/.test(t)), 'la bonne réponse est écrite sous chaque fausse', apres.corriges.join(' | '));
    await s.photo('#game-layer .au-copie', `tools/tmp/auto-corrigee-${largeur}.png`);

    // « VOIR COMMENT FAIRE » sous une réponse fausse, replié, et qui s'ouvre.
    const methode = await s.page.evaluate(() => {
        const d = document.querySelector('#game-layer .au-q--faux details.au-methode');
        if (!d) return null;
        d.open = true;
        return d.innerText.replace(/\s+/g, ' ').trim();
    });
    exiger(!!methode && methode.length > 30, 'sous une réponse fausse, « Voir comment faire » donne la méthode', (methode || '').slice(0, 100));
    const ratee = await s.page.evaluate(async () => {
        const { automatismesGenerator } = await import('./js/core/automatismes.js');
        const it = automatismesGenerator.generate(window.__sondeRunner.session.params, { index: 2 });
        return { texte: it.prompt.text, exercice: it.meta.automatisme.exercice };
    });
    await s.page.click('#game-layer [data-terminer]');
    await dormir(2500);
    await s.page.screenshot({ path: `tools/tmp/auto-bilan-${largeur}.png` });
    const bilan = await s.page.evaluate(() => {
        const vis = (e) => e && e.getBoundingClientRect().width > 0;
        const zone = [...document.querySelectorAll('#game-layer, .modal, [role="dialog"]')].filter(vis);
        return zone.map(z => z.innerText).join(' ').replace(/\s+/g, ' ').slice(0, 300);
    });
    exiger(/7\s*\/\s*10|7 bonnes|7 sur 10/.test(bilan), 'le bilan dit 7 sur 10', bilan.slice(0, 200));

    // ── « M'AMÉLIORER » ROUVRE LA QUESTION RATÉE, DANS SON EXERCICE ─────────
    // L'ENCOURAGEMENT D'ABORD (« C'est en train de rentrer »), qui recouvre
    // l'écran de fin : vu sur la photo, le clic sur « Voir mon bilan » tombait
    // dessus. On le ferme, comme l'élève.
    const fermer = await s.page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Fermer' && x.getBoundingClientRect().width > 0);
        if (!b) return null;
        const r = b.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: b.className };
    });
    if (fermer) await s.page.mouse.click(fermer.x, fermer.y);
    await dormir(500);
    const voir = s.page.getByText('Voir mon bilan', { exact: true });
    if (await voir.count()) await voir.first().click({ timeout: 3000 }).catch(() => {});
    await dormir(1200);
    await s.page.screenshot({ path: `tools/tmp/auto-apres-bilan-${largeur}.png` });
    await s.doitExister('[data-ameliorer]', 'le bouton « M\'améliorer » du bilan');
    await s.page.click('[data-ameliorer]');
    let premiere = '';
    for (let i = 0; i < 20 && !premiere; i++) {
        await dormir(700);
        // LES CARTES QUI SE POSENT EN ROUTE — « Badge débloqué ! » (« Super ! »),
        // un encouragement (« Fermer ») — puis « C'est parti ! » sur la carte
        // du parcours de révision : vus sur les photos, touchés par leur texte
        // visible.
        const bouton = await s.page.evaluate(() => {
            const vis = [...document.querySelectorAll('button')].filter(x => x.getBoundingClientRect().width > 0);
            const b = vis.find(x => /^(Super !|Fermer)$/.test(x.textContent.trim()))
                || document.querySelector('#btn-run-begin')
                || vis.find(x => /^C.est parti/.test(x.textContent.trim()) || x.classList.contains('world-map-play'));
            if (!b || !b.getBoundingClientRect().width) return null;
            const r = b.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        const dejaEnJeu = await s.page.evaluate(() => !!document.querySelector('#game-layer .game-question')
            && !document.querySelector('#game-layer .au-feuille'));
        if (bouton && !dejaEnJeu) { await s.page.mouse.click(bouton.x, bouton.y); continue; }
        premiere = await s.page.evaluate(() => {
            const q = document.querySelector('#game-layer .game-question');
            return q && !document.querySelector('#game-layer .au-feuille') ? q.innerText.replace(/\s+/g, ' ').trim() : '';
        });
    }
    const norme = (t) => String(t).replace(/\s+/g, '').replace(/[?…]/g, '');
    exiger(!!premiere && norme(premiere).includes(norme(ratee.texte).slice(0, 14)),
        `« M'améliorer » rouvre la question ratée, dans « ${ratee.exercice} »`, `${premiere.slice(0, 60)} ← ${ratee.texte.slice(0, 60)}`);
    await s.photo('#game-layer .canvas-area', `tools/tmp/auto-ameliorer-${largeur}.png`).catch(() => {});
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA COPIE SE REMPLIT, SE REND ET SE CORRIGE D\'UN COUP.');
