// LA PAGE EST NEUVE, LES MODULES SONT D'AVANT — ET LE BADGE DIT « NEUF ».
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, capture à l'appui, le 9 décembre : le badge dit « v1380 », et les
// réglages de l'étape Pythagore montrent encore le menu « Niveau » —
// « Progressif — les 6 marches à la suite », « 1 — Montrer l'hypoténuse »… —
// que la v1376 a remplacé par des cases. « Je ne vois pas les marches à
// sélectionner. » Ces libellés n'existent plus nulle part dans le code.
//
// LA PISTE, à vérifier et pas à croire : la PAGE est demandée au réseau
// d'abord (c'est ainsi qu'une version neuve s'annonce), donc elle est neuve,
// et le badge lit son numéro dans la page. Les MODULES, eux, n'ont pas de
// `?v=` : l'ancien service worker les sert depuis SON cache, celui de
// l'ancienne version. Le nouveau worker s'installe pendant ce temps-là et
// prend la main — mais la page tourne déjà sur l'ancien code, et elle y reste
// jusqu'au rechargement suivant.
//
// LE CHEMIN DE RÉMY, en entier :
//
//   1. il a ouvert AtoutMath avant la mise à jour (deux fois : la seconde est
//      servie par le cache, c'est l'usage ordinaire) ;
//   2. ON DÉPLOIE : un module change (ici, le titre de l'exercice Pythagore
//      dans le catalogue) et le rituel `tools/version.mjs` monte le numéro ;
//   3. il rouvre la page UNE fois — on lit le badge, et le titre que le
//      catalogue CHARGÉ par la page contient ;
//   4. il la rouvre encore, quelques secondes plus tard.
//
// Elle modifie `js/data/geometrie.js`, `index.html`, `sw.js`, `.htaccess` et
// les pages à part ; elle les relit avant, et les récrit à la fin quoi qu'il
// arrive.
//
// Usage :  node tools/sondeVersionMelee.mjs

import { ouvrirSonde } from './sonde.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const RACINE = new URL('..', import.meta.url).pathname;
const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const dire = (...a) => console.log(...a);

const CATALOGUE = 'js/data/geometrie.js';
const TITRE = "title: 'Le Théorème de Pythagore'";
const TITRE_NEUF = "title: 'Le Théorème de Pythagore (déployé)'";

const SOUS_LA_MAIN = ['index.html', 'sw.js', '.htaccess', CATALOGUE,
    ...readdirSync(RACINE).filter(f => /^atelier-.*\.html$/.test(f))];
const avant = new Map(SOUS_LA_MAIN.map(f => [f, readFileSync(RACINE + f, 'utf8')]));
const remettre = () => {
    for (const [f, t] of avant) {
        if (readFileSync(RACINE + f, 'utf8') !== t) writeFileSync(RACINE + f, t);
    }
    for (const [f, t] of avant) {
        if (readFileSync(RACINE + f, 'utf8') !== t) throw new Error(`${f} n'a pas été remis`);
    }
};

/**
 * Ce que la page a RÉELLEMENT chargé. Le catalogue est importé au démarrage :
 * `import()` du même chemin rend l'instance déjà en mémoire, sans rien
 * redemander — on le vérifie quand même, sans quoi la mesure lirait ce que
 * le worker sert À L'INSTANT de la mesure, et non au démarrage.
 *
 * LA PREUVE VIENT DU NAVIGATEUR, PAS DE `performance`. Son tampon s'arrête à
 * 250 ressources, et l'application en charge davantage : la première version
 * de cette sonde disait « catalogue pas chargé au démarrage » alors qu'il
 * l'était. Les requêtes vues par Playwright, elles, sont toutes là.
 */
let demandes = [];
const ceQueLaPageTient = async (page) => ({
    catalogueChargeAuDemarrage: demandes.some(u => /\/js\/data\/geometrie\.js$/.test(u)),
    ...await lireLaPage(page)
});
const lireLaPage = (page) => page.evaluate(async () => {
    const m = await import('/js/data/geometrie.js');
    const ex = m.geometrieExercises.find(e => e.id === 'geo-pythagore');
    const v = [...document.querySelectorAll('link[rel="stylesheet"]')]
        .map(l => /[?&]v=(\d+)/.exec(l.getAttribute('href') || ''))
        .find(Boolean);
    const reg = await navigator.serviceWorker.getRegistration();
    return {
        badge: v ? 'v' + v[1] : '',
        titre: ex && ex.title,
        reglage: ex && (ex.paramSchema || []).map(p => p.type + ':' + p.id).join(','),
        caches: await caches.keys(),
        worker: reg && reg.active ? reg.active.state : null
    };
});

const attendreLaMain = async (page) => {
    await page.waitForFunction(
        () => window.__atoutmathPret === true, null, { timeout: 30000 });
};

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
const url = `http://127.0.0.1:${s.port}/index.html`;
s.page.on('request', r => demandes.push(r.url()));
const ouvrir = async () => {
    demandes = [];
    await s.page.goto(url);
    await attendreLaMain(s.page);
};
let verdict = '';

try {
    // ── 1. AVANT LA MISE À JOUR : deux ouvertures, comme tous les jours ────
    await ouvrir();
    await s.page.waitForFunction(async () => {
        if (!navigator.serviceWorker.controller) return false;
        for (const n of await caches.keys()) {
            const c = await caches.open(n);
            if (await c.match(location.origin + '/js/data/geometrie.js')) return true;
        }
        return false;
    }, null, { timeout: 30000, polling: 500 });
    await ouvrir();
    const jour0 = await ceQueLaPageTient(s.page);
    dire('AVANT LA MISE À JOUR      :', JSON.stringify(jour0));

    // ── 2. ON DÉPLOIE : un module change, le rituel monte le numéro ────────
    const src = readFileSync(RACINE + CATALOGUE, 'utf8');
    if (src.split(TITRE).length !== 2) throw new Error('titre introuvable ou en double');
    writeFileSync(RACINE + CATALOGUE, src.replace(TITRE, TITRE_NEUF));
    dire(execFileSync('node', ['tools/version.mjs'], { cwd: RACINE, encoding: 'utf8' })
        .split('\n').filter(l => /→|monte|v\d/.test(l)).slice(0, 2).join('\n'));

    // ── 3. IL ROUVRE LA PAGE, UNE FOIS ─────────────────────────────────────
    await ouvrir();
    const premier = await ceQueLaPageTient(s.page);
    dire('1re OUVERTURE APRÈS       :', JSON.stringify(premier));

    // ── 4. ET ENCORE, DIX SECONDES PLUS TARD ───────────────────────────────
    await dormir(10000);
    await ouvrir();
    const second = await ceQueLaPageTient(s.page);
    dire('2e OUVERTURE APRÈS        :', JSON.stringify(second));

    const neuf = (r) => r.titre === 'Le Théorème de Pythagore (déployé)';
    const ligne = (nom, r) => `${neuf(r) ? '✓' : '✗'} ${nom} : badge ${r.badge}, `
        + `catalogue ${neuf(r) ? 'NEUF' : "D'AVANT"}`;
    verdict = [
        ligne('1re ouverture après la mise à jour', premier),
        ligne('2e ouverture après la mise à jour', second)
    ].join('\n');
    if (premier.badge === jour0.badge) verdict += '\n  (le badge n\'a pas bougé : le rituel n\'a rien monté ?)';
    if (!premier.catalogueChargeAuDemarrage) verdict += '\n  (catalogue PAS chargé au démarrage : la lecture ne mesure pas le démarrage)';
} finally {
    remettre();
    await s.fermer();
}
dire('\n' + verdict);
dire('fenêtres natives :', s.fenetresNatives.length, '| erreurs :', s.erreurs.length);
if (s.erreurs.length) dire(s.erreurs.slice(0, 5));
