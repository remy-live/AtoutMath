// LE MUR DE LA CLASSE, REGARDÉ — le professeur l'ouvre, le lance d'ici, deux
// élèves répondent, et l'on compte les briques.
//
// ─────────────────────────────────────────────────────────────────────────────
//
//   node tools/murDuDefi.mjs          (≈ 2 minutes : deux défis de suite)
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// […] ou penser encore à un autres système. » Puis « ok pour 5 » : le défi
// coopératif qu'on voit au tableau. Et, le même jour : « Les jeux vifs
// dépendent trop du serveur et ca ne fonctionne pas ».
//
// ── CE QUE LES AUTRES HARNAIS NE PEUVENT PAS DIRE ──────────────────────────
//
// `tests/murDuDefi.test.mjs` garde le plan du mur ; `tools/testApi.php` garde
// la lecture du serveur, et qu'elle ne porte aucun prénom. NI L'UN NI L'AUTRE
// NE VOIT :
//
//   · QUE LE MUR TIENT DANS L'ÉCRAN PROJETÉ, que ses rangées sont décalées
//     d'une demi-brique, et qu'une brique est plus large que haute ;
//   · QUE SON BOUTON « LANCER » LANCE VRAIMENT, par le bouton du professeur,
//     et qu'il DISPARAÎT pendant le défi — mesuré sur sa boîte, pas sur
//     l'attribut `hidden` (deux fois ce mois-ci, une règle `display` l'a
//     emporté sur lui) ;
//   · QUE LE MUR NE DEMANDE RIEN DE PLUS AUX ARDOISES — on compte leurs
//     requêtes pendant le défi ;
//   · QU'IL GARDE SES BRIQUES QUAND LE SERVEUR SE TAIT.

import { setTimeout as dormir } from 'node:timers/promises';
import { ouvrirSonde } from './sonde.mjs';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${
        d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};
const titre = (t) => { console.log(`\n${t}`); console.log('─'.repeat(64)); };

// UN ÉCRAN DE VIDÉOPROJECTEUR : 1366 × 768, le plus petit qu'on rencontre.
const s = await ouvrirSonde({ largeur: 1366, hauteur: 768 });
await s.identifier();
const classeId = s.info.classe;
const URL = `http://127.0.0.1:${s.port}/index.html`;

titre('LE PROFESSEUR OUVRE LE MUR');
await s.page.evaluate(async () => {
    const m = await import('./js/ui/espaceClasses.js');
    await m.ouvrirEspaceClasses();
});
await dormir(2200);
await s.cliquer(`[data-ouvrir="${classeId}"]`, 'la carte de la classe');
await dormir(2400);
await s.cliquer('[data-onglet="direct"]', 'l\'onglet « Le direct »');
await dormir(2400);
await s.page.evaluate(() => {
    const b = [...document.querySelectorAll('.ec-pilote-onglet')]
        .find(x => /Défi/.test(x.textContent || ''));
    if (b) b.click();
});
await dormir(1600);
await s.doitExister('[data-defi-mur]', 'le bouton « 🧱 Le mur »');
await s.page.selectOption('[data-defi-exo]', 'calc-add');
await s.page.selectOption('[data-defi-duree]', '30');
await s.page.selectOption('[data-defi-ensemble]', '100');
await s.cliquer('[data-defi-mur]', 'le bouton « 🧱 Le mur »');
await dormir(1500);
await s.doitExister('#mdd-voile', 'le mur');

const mur = () => s.page.evaluate(() => {
    const v = document.getElementById('mdd-voile');
    if (!v) return null;
    const boite = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, l: r.width, h: r.height, bas: r.bottom }; };
    const lancer = v.querySelector('[data-mdd-lancer]');
    const rangs = [...v.querySelectorAll('.mdd-rang')];
    const briques = [...v.querySelectorAll('.mdd-brique')];
    const premiereDe = (rang) => rang ? boite(rang.querySelector('.mdd-brique')) : null;
    const m = v.querySelector('[data-mdd-mur]');
    return {
        phase: v.dataset.phase || '',
        texte: v.textContent.replace(/\s+/g, ' ').trim(),
        total: v.querySelector('[data-mdd-total]').textContent.trim(),
        cible: v.querySelector('[data-mdd-cible]').textContent.trim(),
        temps: v.querySelector('[data-mdd-temps]').textContent.replace(/\s+/g, ' ').trim(),
        phrase: v.querySelector('[data-mdd-phrase]').textContent.trim(),
        legende: v.querySelector('[data-mdd-legende]').textContent.replace(/\s+/g, ' ').trim(),
        lancerVu: boite(lancer).l > 0 && boite(lancer).h > 0,
        lancerDit: lancer.textContent.trim(),
        rangs: rangs.length,
        creux: briques.filter(b => b.classList.contains('mdd-brique--creux')).length,
        posees: briques.filter(b => b.classList.contains('mdd-brique--posee')).length,
        bonus: briques.filter(b => b.classList.contains('mdd-brique--bonus')).length,
        // LA RANGÉE DU BAS est la dernière à l'écran ; celle d'au-dessus doit
        // être décalée d'une demi-brique.
        bas: premiereDe(rangs[rangs.length - 1]),
        dessus: premiereDe(rangs[rangs.length - 2]),
        boiteMur: boite(m),
        phraseY: boite(v.querySelector('[data-mdd-phrase]')).y,
        legendeBas: boite(v.querySelector('[data-mdd-legende]')).bas,
        defile: v.scrollHeight > v.clientHeight + 1,
        atteint: v.classList.contains('mdd-voile--atteint')
    };
});

let m = await mur();
dire('LE MUR S\'OUVRE SUR UNE ATTENTE, et propose de lancer d\'ici',
    !!m && (m.phase === 'attente' || m.phase === 'fini') && m.lancerVu,
    m ? `phase « ${m.phase} », bouton « ${m.lancerDit} »` : 'pas de mur');
await s.page.screenshot({ path: 'tools/tmp/mur-attente.png' }).catch(() => {});

titre('DEUX ÉLÈVES, ET LE DÉFI LANCÉ DEPUIS LE MUR');
const requetes = { tom: [], autre: [] };
const billets = await s.page.evaluate(async (cid) => {
    const { listeDeClasse } = await import('./js/core/espaceProf.js');
    const l = await listeDeClasse(cid);
    return (l.eleves || []).map(e => ({ login: e.login, code: e.code, prenom: e.firstName || e.first_name || e.prenom || '' }));
}, classeId);
const autreBillet = billets.find(b => b.login !== 'tom.b' && b.code);
const erreursEleves = [];
const entrer = async (billet, qui) => {
    const ctx = await s.nav.newContext({ viewport: { width: 900, height: 900 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erreursEleves.push(`${qui} : ${String(e).slice(0, 160)}`));
    p.on('dialog', async (d) => { erreursEleves.push(`${qui} : FENÊTRE NATIVE ${d.message()}`); await d.dismiss(); });
    p.on('request', (r) => { if (/\/api\//.test(r.url())) requetes[qui].push({ quand: Date.now(), url: r.url().replace(/^.*\/api/, '') }); });
    await p.goto(URL);
    await p.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
    await dormir(500);
    await p.fill('#portail-login', billet.login);
    await p.fill('#portail-code-eleve', billet.code);
    await p.click('#portail-connecter');
    await dormir(2800);
    return p;
};
const tom = await entrer({ login: 'tom.b', code: '7777' }, 'tom');
const autre = await entrer(autreBillet, 'autre');
const relire = (p) => p.evaluate(async () => {
    const { rafraichirSeance } = await import('./js/core/sync.js');
    await rafraichirSeance();
});
const jouer = async (p, combien) => {
    let faites = 0;
    for (let i = 0; i < combien; i++) {
        const bonne = await p.evaluate(() => {
            const q = (document.querySelector('[data-question]')?.textContent || '').replace(/\s+/g, '');
            const mm = q.match(/(\d+)\+(\d+)/);
            if (!mm) return null;
            const somme = String(Number(mm[1]) + Number(mm[2]));
            const k = [...document.querySelectorAll('.defi-reponses .defi-choix')]
                .findIndex(b => b.textContent.replace(/\s+/g, '') === somme);
            return k < 0 ? null : k;
        });
        if (bonne === null) break;
        await p.locator('.defi-reponses .defi-choix').nth(bonne).click();
        faites++;
        await dormir(480);
    }
    return faites;
};

const murDemandes = [];
s.page.on('request', (r) => {
    if (!/\/api\/teacher\/class/.test(r.url())) return;
    let corps = {};
    try { corps = JSON.parse(r.postData() || '{}'); } catch (e) { /* pas du JSON */ }
    if (corps.action === 'mur') murDemandes.push(Date.now());
});

await s.cliquer('[data-mdd-lancer]', 'le bouton « Lancer » du mur');
await dormir(2200);
m = await mur();
dire('SON BOUTON LANCE VRAIMENT : le mur passe à l\'annonce, avec le compte à rebours',
    m.phase === 'annonce' && /^\d+ ?départ/.test(m.temps), `phase « ${m.phase} », temps « ${m.temps} »`);
dire('ET IL DISPARAÎT PENDANT LE DÉFI — mesuré sur sa boîte, pas sur l\'attribut', !m.lancerVu);
dire('LE MUR À CONSTRUIRE EST DESSINÉ EN CREUX : cent briques pour cent points',
    m.creux === 100 && m.posees === 0 && m.cible === '/ 100' && /1 brique = 1 point/.test(m.legende),
    `${m.creux} creux, cible « ${m.cible} », « ${m.legende} »`);
dire('UNE BRIQUE EST PLUS LARGE QUE HAUTE, et assez grande pour se compter du fond de la salle',
    m.bas.l > m.bas.h * 1.3 && m.bas.h >= 20, `${Math.round(m.bas.l)} × ${Math.round(m.bas.h)} px`);
const decalage = Math.abs(m.bas.x - m.dessus.x);
dire('LES RANGÉES SONT DÉCALÉES D\'UNE DEMI-BRIQUE : c\'est un mur, pas un tableau',
    Math.abs(decalage - (m.bas.l + 4) / 2) < m.bas.l * 0.2, `décalage ${decalage.toFixed(1)} px pour une brique de ${m.bas.l.toFixed(1)} px`);
dire('TOUT TIENT DANS L\'ÉCRAN PROJETÉ (1366 × 768) : ni défilement, ni légende coupée',
    !m.defile && m.legendeBas <= 768 && m.boiteMur.bas <= m.phraseY + 1,
    `mur jusqu'à ${Math.round(m.boiteMur.bas)}, phrase à ${Math.round(m.phraseY)}, légende jusqu'à ${Math.round(m.legendeBas)}`);

await Promise.all([relire(tom), relire(autre)]);
await Promise.all([tom, autre].map(p => p.waitForSelector('.defi-reponses .defi-choix', { timeout: 30000 })));
const debutDuJeu = Date.now();
const [nT, nA] = await Promise.all([jouer(tom, 6), jouer(autre, 4)]);
// LES SCORES PARTENT PAR LE BATTEMENT DE CHAQUE ARDOISE, toutes les dix
// secondes ; on le force plutôt que de l'attendre — c'est la même route.
await Promise.all([relire(tom), relire(autre)]);
await dormir(3200);
m = await mur();
dire(`LE MUR COMPTE CE QUE LA CLASSE A FAIT ENSEMBLE : ${nT} + ${nA} = ${nT + nA} briques posées`,
    m.total === String(nT + nA) && m.posees === nT + nA && m.creux === 100 - nT - nA && m.bonus === 0,
    `total « ${m.total} », ${m.posees} posées, ${m.creux} creux`);
dire('IL DIT CE QUI MANQUE, et le temps qui reste',
    new RegExp(`Encore ${100 - nT - nA} points pour finir le mur`).test(m.phrase) && m.phase === 'jeu' && /^\d+ ?secondes/.test(m.temps),
    `« ${m.phrase} », « ${m.temps} »`);
dire('AUCUN PRÉNOM SUR LE MUR : ni Tom, ni l\'autre',
    !/Tom|Bernard/i.test(m.texte) && (!autreBillet.prenom || !m.texte.includes(autreBillet.prenom))
    && /2 élèves jouent/.test(m.legende), `« ${m.legende} »`);
await s.page.screenshot({ path: 'tools/tmp/mur-pendant.png' }).catch(() => {});

// ── LE SERVEUR SE TAIT : LE MUR GARDE SES BRIQUES ──────────────────────────
titre('LE SERVEUR SE TAIT, PUIS REVIENT');
let coupees = 0;
const couper = (route) => {
    let corps = {};
    try { corps = JSON.parse(route.request().postData() || '{}'); } catch (e) { /* pas du JSON */ }
    if (corps.action === 'mur') { coupees++; return route.abort(); }
    return route.continue();
};
await s.page.route('**/api/teacher/class', couper);
await dormir(5600);
const tu = await mur();
dire('SES BRIQUES RESTENT, et il le dit en bout de légende — le temps, lui, continue de tomber',
    coupees >= 1 && tu.posees === nT + nA && /le serveur ne répond pas/.test(tu.legende) && tu.temps !== m.temps,
    `${coupees} lecture(s) coupée(s), ${tu.posees} posées, temps « ${m.temps} » → « ${tu.temps} »`);
await s.page.unroute('**/api/teacher/class', couper);
await dormir(3200);
const revenu = await mur();
dire('ET LA PHRASE S\'EFFACE DÈS QU\'IL RÉPOND', !/ne répond pas/.test(revenu.legende), `« ${revenu.legende} »`);

// ── CE QUE LE MUR COÛTE ────────────────────────────────────────────────────
await Promise.all([tom, autre].map(p => p.waitForSelector('.defi-carte--fin', { timeout: 60000 })));
const finDuJeu = Date.now();
const pendant = (liste) => liste.filter(r => r.quand >= debutDuJeu && r.quand <= finDuJeu);
const routes = [...new Set([...pendant(requetes.tom), ...pendant(requetes.autre)].map(r => r.url.split('?')[0]))];
dire('LE MUR NE DEMANDE RIEN DE PLUS AUX ARDOISES : elles n\'appellent que leur battement et leur score',
    routes.every(u => u === '/session' || u === '/defi/score'), `routes des élèves pendant le défi : ${routes.join(', ')}`);
const fenetre = murDemandes.filter(t => t >= debutDuJeu && t <= finDuJeu);
const cadence = fenetre.length > 1 ? (fenetre[fenetre.length - 1] - fenetre[0]) / (fenetre.length - 1) : 0;
dire('ET UN SEUL POSTE LIT LE TOTAL, toutes les deux secondes et demie — pas à la seconde',
    cadence > 2000 && cadence < 3200, `${fenetre.length} lectures, une toutes les ${(cadence / 1000).toFixed(2)} s`);

await dormir(1500);
m = await mur();
dire('À LA FIN : ce qu\'on a fait et ce qui manquait — jamais « perdu » — et l\'on peut relancer d\'ici',
    m.phase === 'fini' && new RegExp(`${nT + nA} sur 100 : il manquait ${100 - nT - nA} points`).test(m.phrase)
    && !/perdu/i.test(m.texte) && m.lancerVu && /Relancer/.test(m.lancerDit), `« ${m.phrase} », bouton « ${m.lancerDit} »`);
await Promise.all([tom, autre].map(p => p.click('.defi-carte--fin [data-fermer]').catch(() => {})));

// ── UN OBJECTIF ATTEINT, ET DÉPASSÉ ────────────────────────────────────────
titre('UN OBJECTIF À HUIT POINTS : ATTEINT, PUIS DÉPASSÉ');
await s.page.evaluate(async (cid) => {
    const { lancerLeDefi } = await import('./js/core/espaceProf.js');
    return lancerLeDefi(cid, 'calc-add', 12, 'qcm', { but: 8 });
}, classeId);
await Promise.all([relire(tom), relire(autre)]);
await Promise.all([tom, autre].map(p => p.waitForSelector('.defi-reponses .defi-choix', { timeout: 30000 })));
const [oT, oA] = await Promise.all([jouer(tom, 6), jouer(autre, 5)]);
await Promise.all([relire(tom), relire(autre)]);
await dormir(4600);
m = await mur();
dire(`${oT} + ${oA} = ${oT + oA} POUR UN OBJECTIF DE 8 : le mur est fini, et ${oT + oA - 8} briques d'or sont posées au-dessus`,
    m.atteint && m.total === String(oT + oA) && m.posees === 8 && m.bonus === oT + oA - 8 && m.creux === 0,
    `${m.posees} posées, ${m.bonus} en or, ${m.creux} creux`);
dire('ET IL LE DIT', /Objectif atteint/.test(m.phrase), `« ${m.phrase} »`);
await s.page.screenshot({ path: 'tools/tmp/mur-atteint.png' }).catch(() => {});

titre('ON LE FERME');
await s.page.keyboard.press('Escape');
await dormir(400);
dire('ÉCHAP FERME LE MUR, et la console du professeur est toujours là',
    await s.page.evaluate(() => !document.getElementById('mdd-voile') && !!document.querySelector('[data-defi-go]')));
const apres = murDemandes.length;
await dormir(3200);
dire('ET IL CESSE DE LIRE LE SERVEUR', murDemandes.length === apres, `${murDemandes.length - apres} lecture(s) après la fermeture`);

titre('LE VERDICT');
dire('aucune erreur de page ni fenêtre native, chez le professeur comme chez les élèves',
    s.erreurs.length === 0 && s.fenetresNatives.length === 0 && erreursEleves.length === 0,
    [...s.erreurs, ...s.fenetresNatives, ...erreursEleves].join(' | '));
await s.fermer();
console.log(ratés ? `\n\x1b[31m${ratés} exigence(s) manquée(s).\x1b[0m` : '\n\x1b[32mLE MUR MONTE, SANS RIEN DEMANDER DE PLUS AUX ARDOISES.\x1b[0m');
process.exit(ratés ? 1 : 0);
