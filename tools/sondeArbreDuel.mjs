// L'ARBRE DE DUELS, PAR LA PORTE DU PROFESSEUR ET CELLE DE QUATRE ÉLÈVES.
//
//   node tools/sondeArbreDuel.mjs [--photos]
//
// RÉMY, 12 décembre : « que tout le monde joue tout le temps », « c'est
// brillant l'arbre et de faire affronter par niveau selon le niveau d'avant »,
// « on peut choisir le mode et chaque mode doit être expliqué par image ».
//
// Ce que la sonde exige, sur les vrais écrans :
//   · dans la barre du défi, choisir « Duels en arbre » change la vignette :
//     son titre et son dessin ;
//   · quatre élèves : au tour 1, les quatre ont un adversaire NOMMÉ (personne
//     n'est exempt dans une classe paire) et lisent « Ton chemin » ;
//   · au tour 2, encore les quatre, et le chemin porte une pastille jouée ;
//   · au mur du professeur, l'arbre remplace les briques, sans un prénom ;
//   · à la fin, quatre places, une par rang ; zéro erreur, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const photos = process.argv.includes('--photos');
let rates = 0;
const dire = (q, ok, d = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1340, hauteur: 1000 });
const erreurs = [];
try {
    await s.identifier();
    const classeId = s.info.classe;
    const URL = `http://127.0.0.1:${s.port}/index.html`;

    console.log('\n\x1b[1mLE PROFESSEUR CHOISIT LE MODE\x1b[0m');
    await s.page.evaluate(async () => { (await import('./js/ui/espaceClasses.js')).ouvrirEspaceClasses(); });
    await dormir(2200);
    await s.cliquer(`[data-ouvrir="${classeId}"]`, 'la carte de la classe');
    await dormir(2400);
    await s.cliquer('[data-onglet="direct"]', 'l\'onglet « Le direct »');
    await dormir(2400);
    await s.page.evaluate(() => {
        const b = [...document.querySelectorAll('.ec-pilote-onglet')].find(x => /Défi/.test(x.textContent || ''));
        if (b) b.click();
    });
    await dormir(1500);
    await s.doitExister('[data-defi-explique]', 'la vignette qui explique le mode');
    const vignette = () => s.page.evaluate(() => {
        const f = document.querySelector('[data-defi-explique]');
        return { titre: ((f && f.querySelector('figcaption b')) || {}).textContent || '', dessin: !!(f && f.querySelector('svg')) };
    });
    const avant = await vignette();
    await s.page.selectOption('[data-defi-ensemble]', 'arbre');
    await dormir(300);
    const apres = await vignette();
    dire('« Duels en arbre » change la vignette : son titre et son dessin',
        avant.titre === 'Classement' && apres.titre === 'Duels en arbre' && apres.dessin, `${avant.titre} → ${apres.titre}`);
    await s.page.selectOption('[data-defi-ensemble]', 'paliers');
    await dormir(300);
    dire('… et chaque mode a la sienne (« Paliers »)', (await vignette()).titre === 'Paliers');
    await s.page.selectOption('[data-defi-ensemble]', 'arbre');
    if (photos) await s.photo('[data-defi-explique]', 'tools/tmp/arbre-vignette.png').catch(() => {});

    console.log('\n\x1b[1mQUATRE ÉLÈVES ENTRENT\x1b[0m');
    const billets = await s.page.evaluate(async (cid) => {
        const { listeDeClasse } = await import('./js/core/espaceProf.js');
        const l = await listeDeClasse(cid);
        return (l.eleves || []).filter(e => e.login && e.code).map(e => ({ login: e.login, code: e.code }));
    }, classeId);
    const ardoises = [];
    for (const b of billets.slice(0, 4)) {
        const ctx = await s.nav.newContext({ viewport: { width: 820, height: 900 } });
        const p = await ctx.newPage();
        p.on('pageerror', e => erreurs.push(`${b.login} : ${String(e).slice(0, 160)}`));
        p.on('dialog', d => { erreurs.push(`${b.login} : FENÊTRE NATIVE`); d.dismiss().catch(() => {}); });
        await p.goto(URL);
        await p.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
        await dormir(400);
        await p.fill('#portail-login', b.login);
        await p.fill('#portail-code-eleve', b.code);
        await p.click('#portail-connecter');
        await dormir(2500);
        ardoises.push({ login: b.login, p });
    }
    dire('quatre élèves sont entrés', ardoises.length === 4, ardoises.map(a => a.login).join(', '));
    const rafraichir = () => Promise.all(ardoises.map(({ p }) => p.evaluate(async () => {
        await (await import('./js/core/sync.js')).rafraichirSeance();
    })));

    const lance = await s.page.evaluate(async (cid) => {
        const { lancerLeDefi } = await import('./js/core/espaceProf.js');
        return lancerLeDefi(cid, 'calc-add', 10, 'qcm', { manches: 2, duel: true, forme: 'arbre', malus: 0 });
    }, classeId);
    dire('le professeur lance un arbre de deux tours', !!(lance && lance.duel && lance.duel.tours === 2), lance && lance.dit);
    await rafraichir();
    await dormir(1200);

    const annonces = () => Promise.all(ardoises.map(({ p }) => p.evaluate(() => {
        const c = document.querySelector('[data-duel-annonce]');
        return {
            texte: c ? c.innerText.replace(/\s+/g, ' ') : '',
            pas: c ? [...c.querySelectorAll('[data-duel-chemin] .arbt-pas')].map(x => x.className) : []
        };
    })));
    const a1 = await annonces();
    dire('TOUR 1 : les quatre ont un adversaire nommé, personne n\'est exempt',
        a1.every(a => /Tu affrontes/.test(a.texte)) && !a1.some(a => /Pas d'adversaire/.test(a.texte)),
        a1.map(a => (a.texte.match(/Tu affrontes \S+/) || ['?'])[0]).join(' | '));
    dire('… et chacun lit « Ton chemin », deux pastilles, la première « maintenant »',
        a1.every(a => /Ton chemin/.test(a.texte) && a.pas.length === 2 && /maintenant/.test(a.pas[0])),
        JSON.stringify(a1[0].pas));
    if (photos) await ardoises[0].p.screenshot({ path: 'tools/tmp/arbre-annonce.png' });

    console.log('\n\x1b[1mLE MUR DU PROFESSEUR\x1b[0m');
    await s.cliquer('[data-defi-mur]', 'le bouton « Le mur »');
    await dormir(3000);
    // CE QUI SE VOIT, DEMANDÉ AU NAVIGATEUR : lire `.hidden` disait « caché »
    // pendant que le mur vide occupait la moitié de l'écran (sa classe pose
    // `display: flex`). Vu sur la photo, pas dans la mesure.
    const mur = {
        ...(await s.page.evaluate(() => {
            const a = document.querySelector('[data-mdd-arbre]');
            return { cols: a ? a.querySelectorAll('.arbt-col').length : 0, texte: a ? a.innerText : '' };
        })),
        voit: await s.seVoit('[data-mdd-arbre] .arbt'),
        briques: await s.seVoit('[data-mdd-mur]')
    };
    const prenoms = /Tom|Emma|Lucas|Maëlle|Zoé|Bernard|DUPONT|MARTIN|PETIT|NGUY/;
    dire('au mur, l\'arbre remplace les briques : deux colonnes, deux tours',
        mur.voit && !mur.briques && mur.cols === 2, `${mur.cols} colonnes, briques ${mur.briques ? 'VISIBLES' : 'cachées'}`);
    dire('… et aucun prénom sur le mur', !prenoms.test(mur.texte), mur.texte.replace(/\s+/g, ' ').slice(0, 80));
    if (photos) await s.page.screenshot({ path: 'tools/tmp/arbre-mur.png' });

    const jouer = async () => {
        for (let t = 0; t < 30; t++) {
            if (await ardoises[0].p.evaluate(() => !!document.querySelector('.defi-voile--jeu'))) break;
            await dormir(700);
        }
        for (let k = 0; k < 14; k++) {
            for (const [i, { p }] of ardoises.entries()) {
                await p.evaluate((juste) => {
                    const choix = [...document.querySelectorAll('.defi-voile--jeu .defi-choix')];
                    const b = juste ? (choix.find(c => c.dataset.juste === '1') || choix[0]) : choix[Math.floor(Math.random() * choix.length)];
                    if (b) b.click();
                }, i % 2 === 0);
            }
            await dormir(500);
        }
    };
    await jouer();

    let a2 = [];
    for (let t = 0; t < 45; t++) {
        a2 = await annonces();
        if (a2.every(a => /TOUR 2 SUR 2/.test(a.texte))) break;
        await dormir(1000);
    }
    dire('TOUR 2 : encore les quatre, chacun avec un adversaire nommé',
        a2.every(a => /TOUR 2 SUR 2/.test(a.texte) && /Tu affrontes/.test(a.texte)),
        a2.map(a => (a.texte.match(/Tu affrontes \S+/) || ['?'])[0]).join(' | '));
    dire('… et le chemin porte le tour 1 joué (vert s\'il est gagné, neutre sinon)',
        a2.every(a => /arbt-pas--(gagne|joue)/.test(a.pas[0] || '') && /maintenant/.test(a.pas[1] || '')),
        a2.map(a => a.pas[0]).join(' | '));
    const verts = a2.filter(a => /gagne/.test(a.pas[0] || '')).length;
    dire('… deux gagnants, deux perdants au tour 1 (aucun nul dans l\'arbre)', verts === 2, `${verts} verts`);
    if (photos) await ardoises[0].p.screenshot({ path: 'tools/tmp/arbre-annonce2.png' });
    await dormir(3200);  // le mur relit le serveur toutes les 2,5 s
    const mur2 = await s.page.evaluate(() => [...document.querySelectorAll('[data-mdd-arbre] .arbt-col')]
        .map(c => c.querySelectorAll('.arbt-noeud').length));
    dire('au mur, le tour 2 a deux branches', mur2[1] === 2, JSON.stringify(mur2));
    if (photos) await s.page.screenshot({ path: 'tools/tmp/arbre-mur2.png' });

    await jouer();
    let fins = [];
    for (let t = 0; t < 45; t++) {
        fins = await Promise.all(ardoises.map(({ p }) => p.evaluate(() =>
            ((document.querySelector('[data-duel-rang]') || {}).textContent || '').trim())));
        if (fins.every(Boolean)) break;
        await dormir(1000);
    }
    const rangs = fins.map(f => Number((f.match(/Toi : (\d+)/) || [])[1])).sort();
    dire('À LA FIN, QUATRE PLACES, UNE PAR RANG', rangs.join(',') === '1,2,3,4', fins.join(' | '));
    if (photos) await ardoises[0].p.screenshot({ path: 'tools/tmp/arbre-fin.png' });

    dire('erreurs de page et fenêtres natives : 0',
        !erreurs.length && !s.erreurs.length && !s.fenetresNatives.length, [...erreurs, ...s.erreurs].join(' | '));
} finally {
    await s.fermer();
}
console.log(rates ? `\n\x1b[31m${rates} exigence(s) non tenue(s)\x1b[0m` : '\n\x1b[32mTOUT TIENT\x1b[0m');
process.exit(rates ? 1 : 0);
