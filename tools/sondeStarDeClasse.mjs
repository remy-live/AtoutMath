// STAR MULTI, LA MISSION DE LA CLASSE — le professeur lance, trois élèves volent.
//
//   node tools/sondeStarDeClasse.mjs
//
// Rémy, 4 décembre : « intègre moi cela et permet le multi joueur, toujours
// sur du calcul ». Et deux jours plus tôt : « Les jeux vifs dépendent trop du
// serveur et ca ne fonctionne pas ». Le chemin de chacun :
//
//   · le PROFESSEUR ouvre la 6e B, « Le direct », l'outil « Star Multi », règle
//     les petites tables et deux minutes, et lance ;
//   · TROIS ÉLÈVES, connectés à des instants décalés, voient le compte à
//     rebours, puis décollent ENSEMBLE ; deux confient leur chasseur au pilote
//     automatique (de vrais calculs justes partent), le troisième ne touche à
//     rien (zéro point) ;
//   · pendant la mission, chaque cockpit montre le score des DEUX escadrons, et
//     le pupitre du professeur aussi ;
//   · ce que ça coûte au serveur : les appels de la route du jeu, par minute ;
//   · à la fin, les trois bilans disent LE MÊME vainqueur, et le score de chaque
//     escadron est la somme des calculs justes de ses pilotes.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1280, hauteur: 1000 });
const contextes = [];
const erreursEleves = [];
const appels = {};
try {
    await s.identifier();
    await dormir(1000);
    await s.page.evaluate(async () => {
        const { mesClasses, importerListe } = await import('./js/core/espaceProf.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        await importerListe(c.id, 'Durand Léa;lea.d;7778\nMoreau Sam;sam.m;7779');
    });

    const arriver = async (login, code, ecran) => {
        const ctx = await s.nav.newContext({ viewport: ecran, hasTouch: true });
        contextes.push(ctx);
        const page = await ctx.newPage();
        appels[login] = [];
        page.on('request', (r) => { if (/\/jeu$/.test(r.url())) appels[login].push(Date.now()); });
        page.on('pageerror', (e) => erreursEleves.push(`${login} : ${String(e).slice(0, 140)}`));
        page.on('dialog', async (d) => { erreursEleves.push(`${login} : FENÊTRE NATIVE`); await d.dismiss(); });
        await page.goto(`http://127.0.0.1:${s.port}/index.html`);
        await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
        await page.fill('#portail-login', login);
        await page.fill('#portail-code-eleve', code);
        await page.click('#portail-connecter');
        return page;
    };
    // DÉCALÉS, COMME EN CLASSE : trois connexions d'un seul geste battraient à
    // l'unisson et partiraient ensemble par accident.
    const eleves = { tom: await arriver('tom.b', '7777', { width: 1024, height: 700 }) };
    await dormir(3370);
    eleves.lea = await arriver('lea.d', '7778', { width: 820, height: 620 });
    await dormir(2710);
    eleves.sam = await arriver('sam.m', '7779', { width: 390, height: 844 });
    await dormir(4000);

    // ── LE PROFESSEUR LANCE LA MISSION DEPUIS « LE DIRECT » ────────────────
    console.log('\n1. Le professeur lance la mission');
    await s.doitExister('#top-btn-classe', 'la porte « Mes classes »');
    await s.page.click('#top-btn-classe');
    await dormir(2500);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')].find((x) => /6e B/.test(x.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1800);
    await s.doitExister('#ec-racine [data-onglet="direct"]', 'l\'onglet « Le direct »');
    await s.page.click('#ec-racine [data-onglet="direct"]');
    await dormir(1800);
    await s.cliquer('[data-outil="jeux"]', 'l\'onglet « Jeux de classe »');
    await s.cliquer('[data-outil="star"]', 'l\'outil « Star Multi »');
    await dormir(600);
    await s.doitExister('[data-star-go]', 'le bouton « Lancer la mission »');
    await s.page.selectOption('[data-star-tables]', 'petites');
    await s.page.selectOption('[data-star-duree]', '120');
    await s.photo('.ec-pilote', 'tools/tmp/star-classe-outil.png');
    await s.page.click('[data-star-go]');
    const lance = Date.now();
    await dormir(1500);

    // ── CHEZ LES ÉLÈVES : le compte à rebours, puis le décollage ─────────────
    console.log('\n2. Les élèves : le compte à rebours, puis le décollage');
    const lire = (page) => page.evaluate(() => {
        const hote = document.querySelector('.kdc-voile .sm-hote');
        if (!hote) return null;
        const r = hote.shadowRoot;
        const vu = (id) => { const e = r.getElementById(id); return !!e && !e.classList.contains('hidden') && e.getBoundingClientRect().height > 0; };
        const j = hote.jeuStar;
        return { accueil: vu('startModal'), bilan: vu('reportModal'), etat: j.app.state,
            bandeau: (r.getElementById('pedagogicalBanner') || {}).textContent || '',
            equipes: (r.getElementById('hudEquipes') || {}).textContent || '',
            cible: (r.getElementById('objectiveMainText') || {}).textContent || '',
            justes: j.justes, tables: j.app.selectedTables.join(','), escadron: j.monEscadron,
            resultat: (r.getElementById('smResultat') || {}).textContent || '',
            titre: (r.getElementById('repTitle') || {}).textContent || '' };
    });
    let avant = {};
    for (let i = 0; i < 30; i++) {
        await dormir(500);
        avant = Object.fromEntries(await Promise.all(Object.entries(eleves).map(async ([n, p]) => [n, await lire(p)])));
        if (Object.values(avant).every((e) => e && /Décollage dans/.test(e.bandeau))) break;
    }
    exiger(Object.values(avant).every((e) => e && !e.accueil && /Décollage dans \d/.test(e.bandeau)),
        'les trois cockpits s\'ouvrent seuls, sur le compte à rebours — sans la page d\'accueil du jeu',
        Object.entries(avant).map(([n, e]) => `${n} : ${e ? e.bandeau.slice(0, 26) : 'rien'}`).join(' | '));
    exiger(Object.values(avant).every((e) => e && e.tables === '2,3,4,5'), 'les tables du professeur arrivent sur chaque tablette',
        Object.values(avant).map((e) => e && e.tables).join(' / '));
    await eleves.sam.screenshot({ path: 'tools/tmp/star-classe-attente-sam.png' });

    // L'HEURE DU DÉPART : on la lit sur chaque tablette, à la milliseconde.
    let parties = [];
    for (let i = 0; i < 60; i++) {
        await dormir(250);
        parties = await Promise.all(Object.values(eleves).map((p) => p.evaluate(() => {
            const j = document.querySelector('.kdc-voile .sm-hote').jeuStar;
            return j.parti ? j.heureDuDepart : 0;
        })));
        if (parties.every(Boolean)) break;
    }
    const ecart = Math.max(...parties) - Math.min(...parties);
    exiger(parties.every(Boolean) && ecart < 600, 'les trois décollent ensemble', `écart ${ecart} ms`);
    // DEUX PILOTES AUTOMATIQUES : de vrais calculs justes, sur de vraies tablettes.
    for (const n of ['tom', 'lea']) {
        await eleves[n].evaluate(() => { document.querySelector('.kdc-voile .sm-hote').jeuStar.app.options.autopilote = true; });
    }

    // ── PENDANT LA MISSION ───────────────────────────────────────────────────
    console.log('\n3. Pendant la mission');
    await dormir(40000);
    const pendant = Object.fromEntries(await Promise.all(Object.entries(eleves).map(async ([n, p]) => [n, await lire(p)])));
    // SAM NE TOUCHE À RIEN, ET MARQUE QUAND MÊME PARFOIS : un chasseur immobile
    // traverse la porte du milieu, et une fois sur trois c'est la bonne. MESURÉ
    // (1 point en 40 s). On exige donc « bien moins », pas « zéro ».
    exiger(pendant.tom.justes >= 5 && pendant.lea.justes >= 5 && pendant.sam.justes * 4 < Math.min(pendant.tom.justes, pendant.lea.justes),
        'les pilotes trouvent des calculs justes, Sam bien moins',
        `Tom ${pendant.tom.justes}, Léa ${pendant.lea.justes}, Sam ${pendant.sam.justes}`);
    exiger(Object.values(pendant).every((e) => /🔵 \d+ · 🟠 \d+/.test(e.equipes)), 'chaque cockpit montre le score des deux escadrons',
        Object.values(pendant).map((e) => e.equipes).join(' | '));
    exiger(Object.values(pendant).every((e) => e.escadron === 0 || e.escadron === 1), 'chacun sait dans quel escadron il vole',
        Object.entries(pendant).map(([n, e]) => `${n} ${e.escadron}`).join(', '));
    await eleves.tom.screenshot({ path: 'tools/tmp/star-classe-tom.png' });
    await eleves.sam.screenshot({ path: 'tools/tmp/star-classe-sam.png' });
    const pupitre = await s.page.evaluate(() => ((document.querySelector('.ec-pilote .ec-jeu-vivant') || {}).textContent || '').replace(/\s+/g, ' ').trim());
    exiger(/En mission — Bleus \d+, Orange \d+ calculs justes, 3 pilote\(s\)/.test(pupitre), 'le pupitre du professeur lit les deux escadrons et les trois pilotes', pupitre);
    // CE QUE ÇA COÛTE AU SERVEUR, sur une minute de mission.
    const depuis = Date.now() - 30000;
    const parMinute = Object.fromEntries(Object.entries(appels).map(([n, t]) => [n, Math.round(t.filter((x) => x > depuis).length * 2)]));
    exiger(Object.values(parMinute).every((n) => n >= 10 && n <= 20), 'en mission, une tablette appelle le serveur toutes les quatre secondes (15 par minute)',
        JSON.stringify(parMinute));

    // ── LA FIN ───────────────────────────────────────────────────────────────
    console.log('\n4. La fin de la mission');
    const reste = 12000 + 120000 - (Date.now() - lance) + 9000;
    await dormir(Math.max(0, reste));
    const fin = Object.fromEntries(await Promise.all(Object.entries(eleves).map(async ([n, p]) => [n, await lire(p)])));
    exiger(Object.values(fin).every((e) => e.bilan && e.titre === 'Fin de la mission'), 'les trois bilans s\'ouvrent à l\'heure',
        Object.entries(fin).map(([n, e]) => `${n} : ${e.titre}`).join(' | '));
    // LE MÊME SCORE ET LE MÊME VAINQUEUR : seuls ceux de l'escadron gagnant
    // lisent en plus « bravo à ton escadron », et c'est voulu.
    const phrases = Object.values(fin).map((e) => e.resultat.split('Tu as')[0]
        .replace(/ — bravo à ton escadron !$/, '').replace(/\.$/, '').trim());
    exiger(new Set(phrases).size === 1 && phrases[0], 'les trois lisent le même résultat', phrases.join(' | '));
    const attendu = [0, 0];
    for (const e of Object.values(fin)) attendu[e.escadron] += e.justes;
    const lu = (phrases[0].match(/\d+/g) || []).map(Number).sort((a, b) => b - a).join('-');
    exiger(lu === [...attendu].sort((a, b) => b - a).join('-'), 'le score de chaque escadron est la somme des calculs justes de ses pilotes',
        `lu ${lu}, attendu ${attendu.join(' et ')} (Tom ${fin.tom.justes}, Léa ${fin.lea.justes}, Sam ${fin.sam.justes})`);
    exiger(Object.values(fin).every((e, i) => new RegExp(`Tu as trouvé ${e.justes} calcul`).test(e.resultat)), 'chacun lit ses propres calculs justes');
    await eleves.lea.screenshot({ path: 'tools/tmp/star-classe-bilan-lea.png' });
    await eleves.sam.screenshot({ path: 'tools/tmp/star-classe-bilan-sam.png' });
    // RIEN AU CARNET : c'est un jeu de classe.
    const carnet = await eleves.tom.evaluate(async () => {
        const { state } = await import('/js/core/state.js');
        return (state.attemptHistory || []).filter((a) => /Quel calcul vaut|= \?/.test(a.questionText || '')).length;
    });
    exiger(carnet === 0, 'rien ne s\'écrit au carnet de l\'élève', `${carnet} ligne(s)`);
    // FERMER.
    await eleves.tom.evaluate(() => document.querySelector('.kdc-voile .sm-hote').shadowRoot.querySelector('.sm-fermer').click());
    await dormir(600);
    const ferme = await eleves.tom.evaluate(() => !document.querySelector('.kdc-voile'));
    exiger(ferme, '« Fermer » rend la tablette');
    // ET LA TABLETTE SE TAIT : plus d'appels au jeu après la fermeture.
    const n0 = appels['tom.b'].length;
    await dormir(9000);
    exiger(appels['tom.b'].length - n0 <= 1, 'la tablette fermée n\'appelle plus le serveur', `${appels['tom.b'].length - n0} appel(s) en 9 s`);
} finally {
    for (const c of contextes) await c.close().catch(() => {});
    exiger(!s.erreurs.length && !erreursEleves.length && !s.fenetresNatives.length, 'aucune erreur de page, aucune fenêtre native',
        [...s.erreurs, ...erreursEleves].slice(0, 3).join(' | '));
    await s.fermer();
}
console.log(echecs.length ? `\n${echecs.length} EXIGENCE(S) NON TENUE(S) :\n  - ${echecs.join('\n  - ')}` : '\nLA CLASSE VOLE ENSEMBLE, ET CHAQUE CALCUL COMPTE POUR SON ESCADRON.');
process.exit(echecs.length ? 1 : 0);
