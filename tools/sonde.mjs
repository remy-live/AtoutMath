// LA SONDE PARTAGÉE : tout ce qu'on réécrivait à chaque fois.
//
// LA FRICTION LA PLUS MARQUÉE DU JOURNAL — onze traits sur l'entrée « chaque
// sonde de navigateur repart de zéro », et sept autres entrées qui demandent
// toutes une pièce du même module :
//
//   · « `fullPage: true` ment partout où le défilement n'est pas sur le
//     document » — la capture passe donc par une DÉCOUPE DE LA PAGE ;
//   · « une cible tactile ne se mesure pas avec une souris » — sous 768 px,
//     `hasTouch` et `isMobile` ne sont pas une option, ils sont le DÉFAUT ;
//   · « un `pkill` par motif tue aussi ce qu'on vient de lancer » — on ne tue
//     que le processus qu'on a soi-même lancé, par son identifiant ;
//   · « deux sondes sur le même site d'essai se marchent dessus » — chaque
//     sonde monte SON site, sur un port qu'elle ne choisit pas au hasard mais
//     qu'elle demande au système ;
//   · « une capture d'élément perd un texte peint par son fond » — et surtout,
//     « une image de la bonne taille peut être vide » : on COMPTE LES TEINTES ;
//   · « `getComputedStyle().backgroundColor` ne rend pas du `rgb()` pour un
//     `color-mix` » — le contraste se mesure sur les PIXELS RENDUS ;
//   · « un site d'essai neuf n'a pas les états qu'on veut mesurer » — d'où
//     `identifier()`, qui s'identifie PUIS RECHARGE, parce que sans cela la
//     page reste le portail et tout ce qu'on mesure est caché derrière le voile.
//
// CE QU'ELLE NE FAIT PAS : deviner. Elle ne décide pas ce qui est un défaut ;
// elle rend une page prête et des mesures honnêtes. Le jugement reste dans la
// sonde qui l'emploie.
//
// EMPLOI :
//
//     import { ouvrirSonde } from './sonde.mjs';
//     const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
//     await s.identifier();                       // prof, puis rechargement
//     await s.photo('.title', 'tools/tmp/titre.png');
//     console.log(await s.contrasteRendu('.title'));
//     console.log(await s.encre('.po-virgule'));   // la MATIÈRE du signe, en pixels
//     console.log(await s.vu('#pp-champs'));        // se voit-il, et sinon POURQUOI
//     await s.fermer();
//
// ET COMME UN ÉLÈVE :
//
//     await s.donnerUneSeance(['calc-add', ['num-rang', { nbItems: 3 }]], { imposer: true });
//     const e = await s.entrerCommeEleve();          // tom.b, par la porte, autre contexte
//     const r = await e.faireLaSeance();              // jusqu'au bilan ; { fin, questions, … }
//     await e.repondre({ juste: false });             // une question, d'un seul geste
//     await e.fermer();                               // son contexte seulement
//
// `s.page` est la page Playwright : tout ce que cette sonde ne prévoit pas
// reste faisable directement.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { setTimeout as dormir } from 'node:timers/promises';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import zlib from 'node:zlib';

/** Sous cette largeur, un écran est un téléphone, et il se mesure au doigt. */
export const LARGEUR_DOIGT = 768;

/**
 * ATTENDRE QU'UNE QUESTION RÉPONDE VRAI, quand la question est ASYNCHRONE.
 *
 * `page.waitForFunction(async () => …)` NE MARCHE PAS : Playwright reçoit une
 * promesse, la trouve « vraie », et rend la main au premier tour. Mesuré le
 * 22 décembre : trois vérifications au vert d'une sonde neuve ne mesuraient
 * rien, et une quatrième disait « rien n'est arrivé » devant une tablette qui
 * avait tout reçu. Or lire `state` demande un `import()`, donc une promesse.
 *
 * @returns la première réponse vraie, ou `null` au bout du délai
 */
export async function attendreVrai(page, question, arg, delai = 8000) {
    const fin = Date.now() + delai;
    for (;;) {
        const r = await page.evaluate(question, arg).catch(() => null);
        if (r) return r;
        if (Date.now() > fin) return null;
        await new Promise(ok => setTimeout(ok, 120));
    }
}

/**
 * Monte un site d'essai, ouvre un navigateur, rend une sonde prête.
 *
 * @param {object} o
 * @param {number} [o.largeur=1280]
 * @param {number} [o.hauteur=900]
 * @param {boolean} [o.doigt]  - forcé ; par défaut, vrai sous 768 px
 * @param {string}  [o.theme]  - 'dark' | 'ocean' | 'forest' | 'sunset'
 */
export async function ouvrirSonde(o = {}) {
    const largeur = o.largeur || 1280;
    const hauteur = o.hauteur || 900;
    // LE DÉFAUT EST LE PIÈGE RÉSOLU, PAS LE CONFORT DU MOMENT. Deux heures de
    // faux signalements ont été payées parce qu'une fenêtre étroite annonce un
    // pointeur FIN : le plancher de 44 px du dépôt vit sous
    // `@media (pointer: coarse)` et ne s'appliquait pas.
    const doigt = o.doigt === undefined ? largeur < LARGEUR_DOIGT : !!o.doigt;

    const { port, info, serveur } = await monterLeSite();

    // DES DRAPEAUX DE NAVIGATEUR, QUAND LA MESURE EN DEMANDE.
    //
    // Le scanner de QR code ne se mesure pas sans `--use-file-for-fake-video-
    // capture` : il faut une CAMÉRA, et la seule caméra d'un serveur est un
    // fichier qu'on lui donne. Sans cette ligne, une telle sonde devait
    // réécrire `monterLeSite`, le contexte, les écouteurs d'erreur et de
    // fenêtres natives — c'est-à-dire tout ce que ce fichier existe pour ne
    // plus réécrire.
    const nav = await chromium.launch({
        executablePath: '/opt/pw-browsers/chromium',
        args: o.args || []
    });
    const ctx = await nav.newContext({
        viewport: { width: largeur, height: hauteur },
        deviceScaleFactor: 2, hasTouch: doigt, isMobile: doigt,
        // LES TÉLÉCHARGEMENTS SONT ACCEPTÉS, ET ÉCRIT NOIR SUR BLANC. Playwright
        // les accepte par défaut aujourd'hui — mais une sonde qui mesure un
        // export (voir `gestionParcours.mjs`) dépend de ce défaut, et un défaut
        // dont on dépend sans le dire se retourne un jour contre nous, sous la
        // forme d'un `waitForEvent('download')` qui expire sans raison visible.
        acceptDownloads: true
    });

    // HORS LIGNE, SANS COUPER LE SERVEUR.
    //
    // Les tablettes de la sœur de Rémy travaillent sans réseau, et le logiciel
    // s'y comporte autrement : la porte d'entrée ouvre le scanner d'elle-même,
    // les deux portes qui passent par le serveur ne peuvent pas servir, le
    // paquet hors ligne ne se redemande pas. Tout cela se décide sur
    // `navigator.onLine`, et rien de tout cela ne se mesurait sans réécrire la
    // même ligne dans chaque sonde.
    //
    // ON NE COUPE PAS VRAIMENT LE RÉSEAU, et c'est délibéré : `ctx.setOffline`
    // empêcherait la page de se charger, donc d'exister — ce n'est pas ce
    // qu'on mesure. On fait dire au navigateur ce qu'il dirait sans réseau, et
    // l'on regarde ce que le logiciel en fait. Pour couper vraiment, après le
    // chargement, `s.ctx.setOffline(true)` reste là.
    if (o.horsLigne) {
        await ctx.addInitScript(() => {
            Object.defineProperty(Navigator.prototype, 'onLine',
                { get: () => false, configurable: true });
        });
    }

    return habiller(await ctx.newPage(),
        { ctx, nav, port, info, doigt, serveur, eleve: null, theme: o.theme || null });
}

/**
 * HABILLE UNE PAGE EN SONDE : écouteurs, thème, et tous les outils qui suivent.
 *
 * SÉPARÉ D'`ouvrirSonde` POUR QU'UN ÉLÈVE AIT LA MÊME SONDE QUE LE PROFESSEUR.
 * Les sondes de classe ouvraient la page de l'élève à la main, et elle n'avait
 * alors ni `doitExister`, ni `photo`, ni l'écoute des fenêtres natives : la
 * moitié de ce que ce fichier existe pour ne plus réécrire. Voir
 * `entrerCommeEleve`.
 *
 * @param {object} c
 * @param {string|null} c.eleve   l'identifiant de l'élève ; nul pour le professeur
 * @param {object|null} c.serveur le site d'essai — seule la sonde qui l'a monté le tue
 */
async function habiller(page, { ctx, nav, port, info, doigt, serveur, eleve, theme }) {
    const erreurs = [];
    const fenetresNatives = [];
    page.on('pageerror', e => erreurs.push(String(e).slice(0, 160)));
    // UNE VIOLATION DE CSP N'EST PAS UNE ERREUR DE PAGE, et c'est précisément
    // ce qui la rend chère : le navigateur refuse le script, l'écrit dans la
    // console, et `pageerror` ne dit rien. Mesuré ce jour-là : un script écrit
    // dans la page, ajouté après le dernier `csp.mjs --ecrire`, ne s'exécutait
    // pas — et la sonde annonçait « erreurs : 0 » devant un bouton absent.
    //
    // On les range AVEC les erreurs : toutes les sondes impriment déjà
    // `s.erreurs`, et le verdict de `boutEnBout` les compte. Une liste de plus
    // serait une liste que personne ne regarde.
    page.on('console', m => {
        const t = m.text();
        if (/Content Security Policy/i.test(t)) erreurs.push('CSP : ' + t.slice(0, 150));
    });
    // « tu utilises des alert et prompt, on évite ! » — une sonde qui n'écoute
    // pas les fenêtres natives ne verra jamais celle qui reviendra.
    page.on('dialog', async d => { fenetresNatives.push(d.message()); await d.dismiss(); });

    await page.goto(`http://127.0.0.1:${port}/index.html`);
    await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });

    // LE THÈME EST UN ATTRIBUT DE LA PAGE, ET UN RECHARGEMENT L'EMPORTE.
    //
    // La sonde posait `data-theme` une fois, après le premier chargement. Or
    // `identifier()` recharge — c'est la moitié du geste, voir plus bas —, et
    // beaucoup de sondes rechargent encore ensuite. Le thème disparaissait à
    // chaque fois, SANS UN MOT, et les chiffres qui suivaient étaient ceux du
    // thème clair sous le nom d'un autre.
    //
    // MESURÉ, ET C'EST AINSI QU'ON L'A VU : l'écran des signalements annonçait
    // 17,85 · 5,74 · 4,88 · 17,06 dans les CINQ thèmes, à la deuxième décimale.
    // Cinq thèmes qui s'accordent à ce point ne s'accordent pas : ils sont le
    // même. C'est le seul indice qu'on ait eu, et il tenait à ce qu'on ait
    // lancé les cinq d'affilée.
    //
    // ON PREND DONC LE CHEMIN DE L'ÉLÈVE. Un élève ne pose pas un attribut : il
    // appuie sur le bouton des thèmes, et son choix se range dans
    // `localStorage` sous `mathbox-theme` (voir `js/app.js`). On écrit là, et
    // l'application repose le thème toute seule à chaque chargement — comme
    // chez lui. L'attribut est posé en plus, pour que la mesure qui suit
    // immédiatement n'ait pas à attendre le rechargement.
    const CLE_THEME = 'mathbox-theme';
    let themeVoulu = theme;
    const reposerLeTheme = async () => {
        await page.evaluate(([t, cle]) => {
            try {
                if (t) window.localStorage.setItem(cle, t);
                else window.localStorage.removeItem(cle);
            } catch (e) { /* navigation privée : l'attribut suffira */ }
            if (t) document.documentElement.setAttribute('data-theme', t);
            else document.documentElement.removeAttribute('data-theme');
        }, [themeVoulu, CLE_THEME]);
    };
    if (themeVoulu) await reposerLeTheme();
    // ET L'ON REPOSE APRÈS CHAQUE CHARGEMENT, y compris ceux que la sonde
    // appelante déclenche elle-même : c'est la seule façon qu'elle n'ait rien à
    // savoir de ce piège.
    page.on('load', () => { reposerLeTheme().catch(() => { /* page partie */ }); });

    const sonde = {
        page, ctx, nav, port, info, doigt, erreurs, fenetresNatives, eleve,

        /**
         * L'ÉTAT DU JEU EN COURS — ce qui ne se lit pas dans le DOM.
         *
         * FRICTION PAYÉE LE 12 NOVEMBRE : le geste à deux touches du jeu de
         * reliage ne marchait plus après un trait lâché dans le vide, et tout
         * se jouait sur UN CHAMP de l'instance — un verrou resté armé. Rien
         * dans le DOM ne le montrait : les cartes avaient l'air normales,
         * aucune erreur de page, le clic ne faisait simplement rien. Il a
         * fallu quatre sondes pour isoler le scénario, puis ajouter
         * `window.__dbg = …` à la main dans le source, mesurer, et retirer la
         * ligne.
         *
         * LE RUNNER GARDE DÉJÀ L'INSTANCE (`handle.jeu`) : il ne manquait
         * qu'un chemin pour y aller.
         *
         * ON NE REND QUE DU SIMPLE — nombres, chaînes, booléens, et la TAILLE
         * des Set, Map et tableaux. Rendre l'objet entier le ferait traverser
         * la frontière du navigateur, où il perdrait ses méthodes et gagnerait
         * des cycles : une sonde qui plante en lisant l'état ne mesure plus
         * rien.
         *
         * Les chemins pointés marchent : `etatDuJeu(['etat.c', 'etat.r'])`.
         *
         * @param {string[]} [champs] ceux qu'on veut ; sinon tous les simples.
         */
        async etatDuJeu(champs) {
            return page.evaluate((cles) => {
                const r = window.__sondeRunner;
                const j = r && r.handle && r.handle.jeu;
                if (!j) return null;
                const aller = (o, chemin) => chemin.split('.')
                    .reduce((x, c) => (x === null || x === undefined ? x : x[c]), o);
                const simple = (v) => (
                    v === null || ['number', 'string', 'boolean'].includes(typeof v) ? v
                        : (v instanceof Set || v instanceof Map) ? v.size
                            : Array.isArray(v) ? v.length : undefined);
                const out = {};
                for (const c of (cles && cles.length ? cles : Object.keys(j))) {
                    const v = simple(aller(j, c));
                    if (v !== undefined) out[c] = v;
                }
                return out;
            }, champs || null);
        },

        /**
         * LA QUESTION POSÉE EN CE MOMENT : son énoncé et sa réponse attendue.
         *
         * FRICTION PAYÉE LE 12 NOVEMBRE, AU LENDEMAIN DE `etatDuJeu`. Celui-ci
         * lit `handle.jeu`, l'instance d'un jeu bâti sur `BaseGame` — le
         * Pousseur, Boulder Dash, la frise. Mais les activités à ITEMS — les
         * bulles, les taupes, le pavé, les cartes — n'ont pas d'instance de ce
         * genre : leur `handle` ne porte que `showNext`, `showPrevious` et
         * `destroy`. `etatDuJeu` rendait donc `null`, et une sonde qui voulait
         * cliquer la BONNE bulle n'avait plus que deux solutions : refaire le
         * calcul dans la sonde — donc mesurer la sonde —, ou lire une classe
         * CSS que le logiciel ne pose qu'APRÈS le clic.
         *
         * LE MENEUR LE SAIT DÉJÀ : `runner.session.item` est l'item courant,
         * avec son `answer` et son `prompt`. Il ne manquait qu'un chemin.
         *
         * Et c'est la famille la plus nombreuse du catalogue : tout exercice
         * qui pose des questions passe par là.
         */
        async questionCourante() {
            return page.evaluate(async () => {
                // DEUX MENEURS POSSIBLES, ET C'EST UNE FRICTION PAYÉE DEUX FOIS.
                // `__sondeRunner` n'existe que lorsque la sonde a ouvert
                // l'exercice elle-même. Quand c'est l'ÉLÈVE qui clique une
                // pastille de son parcours, le meneur est celui de
                // l'application — `state.activeSequenceRunner` — et la fonction
                // rendait `null` : une sonde qui joue une séance pour de vrai
                // n'avait plus accès à la question.
                let r = window.__sondeRunner;
                if (!r || !r.session) {
                    try {
                        const { state } = await import('/js/core/state.js');
                        r = state.activeSequenceRunner || r;
                    } catch (e) { /* page sans module : on garde ce qu'on a */ }
                }
                const it = r && r.session && r.session.item;
                if (!it) return null;
                return {
                    texte: (it.prompt && it.prompt.text) || '',
                    reponse: it.answer === null || it.answer === undefined ? null : String(it.answer),
                    // Les valeurs des propositions, dans l'ordre où le
                    // générateur les a rendues : de quoi cliquer la bonne ET une
                    // mauvaise choisie exprès.
                    propositions: (it.choices || []).map(c => String(c.value)),
                    competence: it.skillId || ''
                };
            });
        },

        /** S'identifie comme le professeur, PUIS RECHARGE. */
        async identifier(email, mdp) {
            const dit = await page.evaluate(async ([e, m]) => {
                const { identifierProf } = await import('./js/core/verrouProf.js');
                try { return await identifierProf(e, m); }
                catch (err) { return 'ERREUR: ' + err.message; }
            }, [email || info.email || 'remy@essai.test', mdp || info.mdp || 'motdepassetreslong']);
            if (String(dit).startsWith('ERREUR')) throw new Error('identification : ' + dit);
            // LE RECHARGEMENT N'EST PAS UNE PRÉCAUTION, C'EST LA MOITIÉ DU
            // GESTE. Sans lui, la page reste le PORTAIL : l'entête du logiciel
            // existe dans le document, mais derrière le voile. Les styles
            // calculés restent justes — ce qui rend l'oubli indétectable — et
            // toutes les photos sortent vides.
            await page.reload();
            await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
            // ET LE THÈME REVIENT AVEC. Sans cette ligne, une sonde ouverte en
            // thème sombre mesure le thème clair à partir d'ici, et ses chiffres
            // n'en ont pas l'air.
            await reposerLeTheme();
            await dormir(500);
            return dit;
        },

        /**
         * CE SÉLECTEUR DÉSIGNE-T-IL QUELQUE CHOSE ? Et si non, on le dit FORT.
         *
         * ── LA FRICTION QUE CET OUTIL FERME, ET QU'ON A PAYÉE QUINZE FOIS ──
         *
         * Une sonde qui interroge un crochet inventé ne reçoit pas d'erreur :
         * elle reçoit `false`, `0`, `''` — c'est-à-dire la MÊME réponse qu'un
         * logiciel cassé. On cherche alors le défaut dans le code pendant
         * vingt minutes, et il était dans la question. Relevé dans ce dépôt
         * sur `.modal-title` (qui existe mais vide), `.icon-btn` (c'est
         * `.btn-icon`), `:nth-of-type(2)` (compte les frères, pas les
         * classes), `#game-board .question-text` (c'est `.game-question`)…
         *
         * ON NE DEVINE PLUS ET ON NE SE TAIT PLUS : cette fonction rend le
         * nombre d'éléments trouvés, et JETTE quand c'est zéro. Une sonde qui
         * s'arrête sur « ce crochet ne désigne rien » coûte dix secondes ; une
         * sonde qui répond `false` en coûte vingt minutes.
         *
         * @param {string} selecteur
         * @param {string} [pourquoi] ce qu'on croyait mesurer, pour le message
         * @returns {Promise<number>} combien d'éléments, au moins 1
         */
        async doitExister(selecteur, pourquoi = '', { unique = false } = {}) {
            if (unique) return this.doitEtreUnique(selecteur, pourquoi);
            const n = await page.evaluate((s) => document.querySelectorAll(s).length, selecteur);
            if (!n) {
                throw new Error(`le crochet « ${selecteur} » ne désigne RIEN dans la page`
                    + `${pourquoi ? ' (' + pourquoi + ')' : ''}.`
                    + ' Lire la source plutôt que deviner : un crochet inventé rend la'
                    + ' même réponse qu\'un logiciel cassé.');
            }
            return n;
        },

        /**
         * CE SÉLECTEUR DÉSIGNE-T-IL UN SEUL ÉLÉMENT ? Sinon, on dit LESQUELS.
         *
         * ── LA FRICTION QUE CETTE FONCTION FERME (remarque 111) ──
         *
         * L'autre moitié de `doitExister`. Un crochet qui désigne PLUSIEURS
         * éléments ne jette rien : `page.click`, `$eval`, `fill` prennent le
         * PREMIER, et la sonde mesure un autre bouton que celui qu'on croit —
         * la même réponse crédible qu'un logiciel cassé. Neuf entrées du
         * journal des frictions, dont « une heure, et quatre sondes complètes »
         * pour un identifiant en double (23 octobre).
         *
         * On jette au-delà d'un, en décrivant chacun (balise, identifiant,
         * classes, début du texte, « invisible » s'il n'a pas de boîte) : le
         * message dit quoi préciser.
         *
         * @returns {Promise<number>} 1
         */
        async doitEtreUnique(selecteur, pourquoi = '') {
            const qui = await page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => {
                const r = e.getBoundingClientRect();
                const texte = (e.textContent || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
                // SES CROCHETS AUSSI : deux boutons au même texte et aux mêmes
                // classes ne se distinguent souvent QUE par eux (vu sur les deux
                // « Saisir des grilles papier », `data-qcm-papier=""` et `="id"`).
                const crochets = [...e.attributes].filter(a => a.name.startsWith('data-')).slice(0, 3)
                    .map(a => `[${a.name}="${a.value.slice(0, 24)}"]`).join('');
                return `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList.length ? '.' + [...e.classList].join('.') : ''}${crochets}>`
                    + `${texte ? ` « ${texte} »` : ''}${r.width && r.height ? '' : ' (invisible)'}`;
            }), selecteur);
            if (!qui.length) return this.doitExister(selecteur, pourquoi);
            if (qui.length > 1) {
                throw new Error(`le crochet « ${selecteur} » désigne ${qui.length} éléments`
                    + `${pourquoi ? ' (' + pourquoi + ')' : ''}, et un clic prendrait le PREMIER :\n    `
                    + qui.slice(0, 8).join('\n    ') + (qui.length > 8 ? `\n    … et ${qui.length - 8} de plus` : '')
                    + '\n  Préciser le crochet : une racine, un attribut, une valeur.');
            }
            return 1;
        },

        /**
         * DÉPLIE LE REPLI QUI CONTIENT CE RÉGLAGE, et rend la main quand il
         * est ouvert.
         *
         * ─────────────────────────────────────────────────────────────────
         *
         * LA FRICTION QUE CETTE FONCTION FERME A COÛTÉ DEUX FOIS LE MÊME
         * APRÈS-MIDI. Les panneaux d'impression rangent leurs réglages rares
         * dans un `<details>` replié — « Papier, numéros et corrigé »,
         * « Sur quel papier ». Playwright refuse alors de cliquer et répète
         * « element is not visible » pendant trente secondes, ce qui est
         * vrai mais ne dit pas pourquoi.
         *
         * ET NOTRE PROPRE MESURE DIT LE CONTRAIRE, c'est là le piège :
         * mesurée à la main dans un repli FERMÉ, la case rend
         * `display: block`, `visibility: visible`, `opacity: 1` et un
         * rectangle de 13 × 13 à une position plausible. Le rectangle non
         * vide plus le style calculé — notre façon de répondre à « est-ce
         * visible ? » depuis le début du dépôt — donne donc un FAUX POSITIF
         * sous un repli fermé. Ce qui tranche en une ligne :
         * `document.elementFromPoint` au centre, qui désigne ce qu'il y a
         * vraiment là — l'aperçu, derrière le panneau.
         *
         * Le professeur, lui, déplie puis règle. On fait pareil : on clique
         * le `<summary>`, parce qu'un `open = true` posé à la main sauterait
         * le code qui retient l'état du repli.
         *
         * @param {string} selecteur le réglage qu'on veut atteindre
         * @returns {Promise<boolean>} vrai si un repli a dû être ouvert
         */
        async deplier(selecteur) {
            await this.doitExister(selecteur, 'le réglage à déplier');
            const ferme = () => page.evaluate((s) => {
                const el = document.querySelector(s);
                const d = el && el.closest('details:not([open])');
                return d ? (d.id || d.className || 'details') : null;
            }, selecteur);
            const quel = await ferme();
            if (!quel) return false;
            // UN REPLI PEUT EN CONTENIR UN AUTRE — les « réglages rares » de la
            // fiche du parcours, dans « Papier, numéros et corrigé ». On ouvre
            // donc du plus proche au plus lointain, tant qu'il en reste un de
            // fermé (quatre niveaux au plus : au-delà, c'est qu'il ne s'ouvre pas).
            for (let n = 0; n < 4 && await ferme(); n++) {
                await page.evaluate((s) => {
                    document.querySelector(s).closest('details:not([open])')
                        .querySelector(':scope > summary').click();
                }, selecteur);
                await dormir(250);
            }
            await dormir(700);
            const encore = await ferme();
            if (encore) {
                throw new Error(`le repli « ${encore} » qui contient « ${selecteur} »`
                    + ' ne s\'ouvre pas : le réglage restera hors d\'atteinte, et'
                    + ' Playwright dira seulement « element is not visible ».');
            }
            return true;
        },

        /**
         * OUVRE LA BIBLIOTHÈQUE SUR UN MOT, ET REND LES CARTES VISIBLES.
         *
         * LA TROISIÈME COUSINE DE `doitExister` ET DE `deplier`, et elle coûte
         * aussi cher : les 252 cartes `.exo-list-item` SONT dans la page au
         * chargement, mais leur accordéon `#view-accordion` est en
         * `display: none`. `doitExister('.exo-list-item')` passe donc au vert,
         * et Playwright répète ensuite « element is not visible » — mesuré :
         * cinquante-huit fois en trente secondes — sur une carte parfaitement
         * présente. On cherche alors le défaut dans le logiciel.
         *
         * LE PROFESSEUR, LUI, TAPE DANS LE CHAMP. C'est son geste le plus
         * fréquent (voir `tools/leTrajetDuProf.mjs`), et c'est lui qui montre
         * les cartes. La sonde fait pareil, et rend les titres trouvés.
         *
         * @param {string} mot ce qu'on tape, comme un professeur pressé
         * @returns {Promise<string[]>} les titres affichés, dans l'ordre
         */
        async chercherDansLeCatalogue(mot) {
            await this.doitExister('#sidebar-search-input', 'le champ de recherche du catalogue');
            await page.fill('#sidebar-search-input', mot);
            await dormir(900);
            const titres = await page.evaluate(() =>
                [...document.querySelectorAll('#drill-content .exo-list-item')]
                    .filter(e => e.offsetParent)
                    .map(e => ((e.querySelector('.exo-item-titre') || {}).textContent || '').trim()));
            if (!titres.length) {
                throw new Error(`« ${mot} » ne montre aucune carte dans la bibliothèque :`
                    + ' la suite mesurerait un catalogue fermé.');
            }
            return titres;
        },

        /**
         * CLIQUE, ET JETTE SI LE CROCHET NE DÉSIGNE RIEN.
         *
         * `doitExister` ferme le piège du crochet inventé pour ce qu'on
         * INTERROGE. Un clic, lui, s'écrit `const b = document.getElementById(…);
         * if (b) b.click();` — et ce `if` est exactement le trou : un
         * identifiant deviné ne jette pas, il ne fait rien, et la sonde
         * continue de mesurer l'écran d'AVANT le clic en annonçant des
         * chiffres parfaitement crédibles. Vu sur le tiroir du catalogue, où
         * trois crochets devinés mesuraient un panneau resté fermé.
         *
         * ET IL JETTE AUSSI QUAND LE BOUTON EST RECOUVERT, ce qui est l'autre
         * moitié du même piège. `element.click()` est un clic du DOM : il part
         * même quand une couche est peinte par-dessus, et il réussit. La sonde
         * voit donc une fenêtre s'ouvrir, des cases se cocher, un compte rendu
         * s'effacer — pendant que personne, à l'écran, ne peut obtenir cela.
         *
         * MESURÉ, et c'est ce qui a payé cette ligne : « le tout effacer de
         * l'atelier ne fonctionne pas » (Rémy, 26 octobre). La sonde dédiée
         * était VERTE depuis des semaines. La fenêtre de confirmation existait,
         * bien formée, et `document.elementFromPoint` au centre de son bouton
         * répondait `div.atl-gauche` : le panneau de l'Atelier, à l'étage
         * 100001, par-dessus une fenêtre restée à 9999.
         *
         * C'est la même question que `deplier` pose aux replis fermés, posée
         * cette fois à TOUS les clics : avant de douter de l'outil, on demande
         * à `elementFromPoint` QUI est là.
         *
         * ON NE JETTE PAS SI LE CENTRE EST HORS DE L'ÉCRAN : `elementFromPoint`
         * ne rend alors rien, et « hors cadre » n'est pas « recouvert ». Une
         * sonde qui clique un bouton plus bas que le pli reste légitime.
         *
         * @param {string} selecteur
         * @param {string} [pourquoi] ce qu'on croyait ouvrir, pour le message
         */
        async cliquer(selecteur, pourquoi = '') {
            await this.doitExister(selecteur, pourquoi);
            const devant = await page.evaluate((s) => {
                const el = document.querySelector(s);
                const r = el.getBoundingClientRect();
                if (!r.width || !r.height) return null;
                const x = r.left + r.width / 2, y = r.top + r.height / 2;
                if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null;
                const la = document.elementFromPoint(x, y);
                if (!la || la === el || el.contains(la) || la.contains(el)) return null;
                const nommer = (n) => n.tagName.toLowerCase()
                    + (n.id ? '#' + n.id : '')
                    + (n.className && typeof n.className === 'string'
                        ? '.' + n.className.trim().split(/\s+/)[0] : '');
                const etage = (n) => {
                    for (let p = n; p && p !== document.documentElement; p = p.parentElement) {
                        const z = getComputedStyle(p).zIndex;
                        if (z && z !== 'auto') return `${nommer(p)} à l'étage ${z}`;
                    }
                    return 'sans étage déclaré';
                };
                return { la: nommer(la), sonEtage: etage(la), cible: etage(el) };
            }, selecteur);
            if (devant) {
                throw new Error(`« ${selecteur} »${pourquoi ? ` (${pourquoi})` : ''} est RECOUVERT :`
                    + ` au centre de son rectangle, c'est « ${devant.la} » qui répond.`
                    + `\n  devant : ${devant.sonEtage}\n  dessous : ${devant.cible}`
                    + '\n  Un clic du DOM passerait quand même ; le doigt de Rémy, non.');
            }
            await page.evaluate((s) => document.querySelector(s).click(), selecteur);
            await dormir(400);
        },

        /**
         * TAPE DANS UN CHAMP COMME UN ÉLÈVE — par le clavier, pas par le DOM.
         *
         * ── UNE HEURE PAYÉE POUR CELLE-CI, ET ELLE SE REPAIERA ────────────
         *
         * `page.evaluate` emprunte le protocole de débogage, qui AUTORISE
         * `eval` MÊME SOUS UNE POLITIQUE DE SÉCURITÉ QUI L'INTERDIT. Une sonde
         * qui pose une valeur et lance ses événements par là ne mesure donc pas
         * le navigateur de l'élève : elle mesure un navigateur qui n'existe
         * nulle part.
         *
         * RÉMY, 13 novembre : « on me dit que c'est faux » — le Tableur
         * refusait `=A1+B1` parce que `new Function` y était interdit, et
         * soixante mesures écrites par `page.evaluate` avaient conclu, par
         * écrit, « je n'ai pas su reproduire son cas ». Avec une vraie frappe,
         * le refus tombe à la première formule.
         *
         *     Pour mesurer ce qu'une politique de sécurité fait, il faut
         *     frapper par la porte de l'élève — `page.evaluate` a la clef du
         *     garage.
         *
         * VIDE LE CHAMP D'ABORD : sans cela la frappe s'AJOUTE à ce qui
         * restait, et « SOMME(C1:C4)SOMME(C1:C4) » vaut 3535. Le logiciel a
         * alors raison de refuser, et l'on cherche le défaut dans le code.
         *
         * @param {string} selecteur le champ
         * @param {string} texte ce qu'on tape
         * @param {{entree?:boolean, garder?:boolean}} [o] `entree` appuie sur
         *   Entrée après ; `garder` n'efface pas ce qui est déjà là.
         */
        async taper(selecteur, texte, o = {}) {
            await this.doitExister(selecteur, 'le champ où taper');
            await page.click(selecteur);
            if (!o.garder) {
                await page.keyboard.press('Control+a');
                await page.keyboard.press('Delete');
            }
            await page.keyboard.type(String(texte), { delay: 18 });
            if (o.entree) await page.keyboard.press('Enter');
            await dormir(400);
        },

        /** Bascule un thème (ou revient au thème clair avec `null`). */
        async theme(nom) {
            themeVoulu = nom || null;
            await reposerLeTheme();
            await dormir(220);
        },

        /** Ouvre un exercice comme le meneur le ferait, et clique « JOUER ». */
        /**
         * MONTE LE MENEUR SUR UN EXERCICE ET CLIQUE « JOUER ».
         *
         * `options.questions` DIT COMBIEN DE QUESTIONS DURE L'ESSAI, et ce
         * n'était pas réglable : huit, en dur. Un exercice à progression en
         * compte dix-sept (« Décomposer, PGCD et PPCM ») : la sonde ne pouvait
         * donc voir que ses huit premières marches, et les neuf suivantes
         * rendaient un écran vide que rien ne distinguait d'un exercice cassé.
         * Mesuré en cherchant pourquoi dix questions sur dix-huit étaient
         * nulles.
         */
        async ouvrirExercice(id, params = {}, options = {}) {
            const combien = Math.max(1, Math.round(Number(options.questions)) || 8);
            const raté = await page.evaluate(async ([exoId, p, n]) => {
                if (window.__sondeRunner) { try { window.__sondeRunner.exit(); } catch (e) {} }
                await new Promise(ok => setTimeout(ok, 260));
                const { getExerciseById } = await import('./js/data/catalog.js');
                const exo = getExerciseById(exoId);
                if (!exo) return 'inconnu au catalogue';
                const { makeStep, makePath } = await import('./js/core/path.js');
                const { politiquePerso } = await import('./js/core/mesExercices.js');
                const { Runner } = await import('./js/core/runner.js');
                const pas = makeStep(exo.id, p, { stepId: 's1', nbItems: n, threshold: 0 });
                window.__sondeRunner = new Runner({
                    path: makePath('Sonde', [pas], politiquePerso()), deviceMode: 'none' });
                window.__sondeRunner.start();
                return null;
            }, [id, params, combien]);
            if (raté) return raté;
            await dormir(1600);
            // Les jeux à canevas s'ouvrent sur un écran « JOUER » : sans ce
            // clic, on mesure une page d'accueil en croyant mesurer un jeu.
            await page.evaluate(() => {
                const b = [...document.querySelectorAll('#game-layer button')]
                    .filter(x => x.getBoundingClientRect().width > 0)
                    .find(x => /^(jouer|commencer|c'est parti|démarrer|go)/i
                        .test((x.textContent || '').trim()));
                if (b) b.click();
            });
            await dormir(1100);
            return null;
        },

        /**
         * REFERME L'EXERCICE QU'`ouvrirExercice` A OUVERT — PAR LA CROIX ROUGE.
         *
         * La couche de jeu est à l'étage 10000 : tant qu'elle est là, elle
         * recouvre toute l'application, et le clic suivant sur un onglet est
         * refusé par `cliquer` — à juste titre, mesuré en écrivant
         * `jouerCommeUnEleve.mjs` (« #top-btn-preparer est RECOUVERT »).
         *
         * PAR LE GESTE DE L'ÉLÈVE, ET NON PAR `exit()`. La première version
         * appelait `exit()`, qui CACHE la couche sans détruire le jeu : mesuré
         * sur la Traversée Piégée, son horloge avançait encore de 0,6 s en
         * 0,6 s après la sortie, et la sonde accusait le jeu. La croix rouge
         * (`#btn-close-game`, js/app.js) appelle `abort()`, qui détruit le jeu
         * — c'est ce chemin que l'élève prend, c'est donc celui qu'on mesure.
         */
        async fermerExercice() {
            await page.evaluate(() => {
                const croix = document.getElementById('btn-close-game');
                if (croix && croix.getClientRects().length) croix.click();
                else if (window.__sondeRunner) { try { window.__sondeRunner.exit(); } catch (e) { /* déjà sorti */ } }
                window.__sondeRunner = null;
            });
            await dormir(500);
        },

        // ═══════════════ « ÇA EXISTE, MAIS ÇA NE SE VOIT PAS » ═══════════════
        //
        // LA FAMILLE LA PLUS SOURNOISE DU JOURNAL, parce que chaque mesure y
        // répond juste en parlant d'autre chose : un réglage dans un
        // `<details>` fermé se mesure 13 × 13, `display: block` ; un bouton
        // `hidden` dont la classe pose `display: flex` reste à l'écran pendant
        // que la sonde lit `el.hidden === true` (journal, 21 octobre et 1er
        // décembre) ; un bouton parfaitement formé est sous une couche à
        // l'étage 100001 ; une boîte se mesure à zéro parce qu'on l'a mesurée
        // cachée. Qu'on n'écrive plus `.hidden` ni `getComputedStyle` à la
        // main dans une sonde : on demande au navigateur ce qui SE VOIT.

        /**
         * CE QUI EMPÊCHE DE VOIR CET ÉLÉMENT, ou rien.
         *
         * L'ordre est celui des causes, de la plus radicale à la plus fine :
         * un `<details>` fermé, un `display: none` (le sien ou celui d'un
         * ancêtre, en disant si c'est l'attribut `hidden`), une `visibility`,
         * une opacité nulle, une boîte vide, un ancêtre qui rogne, la fenêtre,
         * et enfin `elementFromPoint` au centre de la partie visible — qui
         * NOMME celui qui est devant.
         *
         * « IL FAUT DÉFILER » N'EST PAS « CACHÉ » (journal, 13 octobre) : le
         * premier est souvent une décision, le second un défaut. `atteignable`
         * le distingue ; `{ defiler: true }` fait d'abord le geste de l'élève.
         *
         * @returns {Promise<{voit:boolean, pourquoi:string, atteignable:boolean, devant?:string, boite:{l:number,h:number}}>}
         */
        async vu(selecteur, o = {}) {
            await this.doitExister(selecteur, o.pourquoi || '');
            if (o.defiler) {
                await page.evaluate((x) => document.querySelector(x).scrollIntoView({ block: 'center', inline: 'center' }), selecteur);
                await dormir(250);
            }
            return page.evaluate((x) => {
                const el = document.querySelector(x);
                const nommer = (n) => n.tagName.toLowerCase() + (n.id ? '#' + n.id : '')
                    + (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
                const qui = (n) => (n === el ? 'lui-même' : nommer(n));
                const b0 = el.getBoundingClientRect();
                const boite = { l: Math.round(b0.width), h: Math.round(b0.height) };
                const non = (pourquoi, plus = {}) => ({ voit: false, pourquoi, atteignable: false, boite, ...plus });
                for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
                    if (p.tagName === 'DETAILS' && !p.open && p !== el) {
                        const sommaire = p.querySelector(':scope > summary');
                        if (!sommaire || !sommaire.contains(el)) return non(`dans un <details> fermé (${nommer(p)}) — s.deplier() l'ouvre`);
                    }
                    const cs = getComputedStyle(p);
                    if (cs.display === 'none') return non(`${qui(p)} : display none${p.hidden ? ' (attribut hidden)' : ''}`);
                    if (Number(cs.opacity) === 0) return non(`${qui(p)} : opacity 0`);
                }
                const vis = getComputedStyle(el).visibility;
                if (vis === 'hidden' || vis === 'collapse') {
                    let haut = el;
                    while (haut.parentElement && getComputedStyle(haut.parentElement).visibility === vis) haut = haut.parentElement;
                    return non(`visibility ${vis}, posée par ${qui(haut)}`);
                }
                if (b0.width < 1 || b0.height < 1) return non(`boîte de ${boite.l} × ${boite.h} px`);
                // LES ANCÊTRES QUI ROGNENT, et ceux qui DÉFILENT : la partie
                // visible est l'intersection de la boîte avec chacun d'eux.
                let r = { g: b0.left, d: b0.right, h: b0.top, b: b0.bottom };
                for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
                    const cs = getComputedStyle(p);
                    if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
                    const c = p.getBoundingClientRect();
                    const i = { g: Math.max(r.g, c.left), d: Math.min(r.d, c.right), h: Math.max(r.h, c.top), b: Math.min(r.b, c.bottom) };
                    if (i.d - i.g < 1 || i.b - i.h < 1) {
                        const defile = /auto|scroll/.test(cs.overflowX + cs.overflowY);
                        return non(defile ? `hors du cadre de ${nommer(p)}, qui défile : il faut y défiler` : `rogné par ${nommer(p)} (overflow ${cs.overflowX}/${cs.overflowY})`,
                            { atteignable: defile });
                    }
                    r = i;
                }
                const v = { g: Math.max(r.g, 0), d: Math.min(r.d, innerWidth), h: Math.max(r.h, 0), b: Math.min(r.b, innerHeight) };
                if (v.d - v.g < 1 || v.b - v.h < 1) {
                    return non(`hors de l'écran (${Math.round(b0.top)} px du haut, fenêtre de ${innerHeight}) : il faut défiler`, { atteignable: true });
                }
                const la = document.elementFromPoint((v.g + v.d) / 2, (v.h + v.b) / 2);
                if (la && la !== el && !el.contains(la) && !la.contains(el)) {
                    let etage = 'sans étage déclaré';
                    for (let p = la; p && p !== document.documentElement; p = p.parentElement) {
                        const z = getComputedStyle(p).zIndex;
                        if (z && z !== 'auto') { etage = `${nommer(p)} à l'étage ${z}`; break; }
                    }
                    return non(`recouvert : au centre, c'est ${nommer(la)} qui répond (${etage})`, { devant: nommer(la) });
                }
                return { voit: true, pourquoi: '', atteignable: true, boite };
            }, selecteur);
        },

        /** Se voit-il, là, maintenant ? Un booléen, pour `exiger`. Jette si le crochet ne désigne rien. */
        async seVoit(selecteur, o = {}) { return (await this.vu(selecteur, o)).voit; },

        /** L'inverse — et il JETTE AUSSI sur un crochet inventé : « invisible » ne doit pas vouloir dire « inexistant ». */
        async neSeVoitPas(selecteur, o = {}) { return !(await this.vu(selecteur, o)).voit; },

        /** JETTE, en disant pourquoi, si l'élément existe mais ne se voit pas. */
        async doitSeVoir(selecteur, pourquoi = '', o = {}) {
            const v = await this.vu(selecteur, { ...o, pourquoi });
            if (!v.voit) {
                throw new Error(`« ${selecteur} »${pourquoi ? ` (${pourquoi})` : ''} existe mais NE SE VOIT PAS : ${v.pourquoi}.`
                    + (v.atteignable ? '\n  Il est atteignable : { defiler: true } fait le geste de l\'élève.' : ''));
            }
            return v;
        },

        /** QUI EST DEVANT le centre de cet élément ? Son nom, ou nul s'il est lui-même devant. */
        async quiEstDevant(selecteur) {
            const v = await this.vu(selecteur);
            return v.devant || null;
        },

        /**
         * LES ÉLÉMENTS MARQUÉS `hidden` QUI S'AFFICHENT QUAND MÊME.
         *
         * `[hidden]` n'est qu'une règle du navigateur, de spécificité nulle :
         * la moindre classe qui pose `display` l'emporte (journal, 21 octobre).
         * Le dépôt l'a payé une quinzaine de fois, une règle `.x[hidden]` à la
         * fois — et Rémy l'a vu : « l'icône play et lien n'apparaissent que
         * lorsque l'on charge un parcours ».
         */
        async cachesQuiSeVoient() { return cachesQuiSeVoient(page); },

        /**
         * Photographie un élément PAR DÉCOUPE DE LA PAGE, et refuse une image unie.
         *
         * `locator.screenshot()` recompose l'élément seul : un dégradé découpé
         * dans le texte (`background-clip: text`) n'y survit pas, et l'on
         * obtient un rectangle de la bonne taille, de la bonne couleur, sans
         * une lettre. Quinze images comme celles-là sont parties dans une
         * planche avant que quelqu'un ne les regarde.
         *
         * @returns {Promise<{teintes:number, unie:boolean}|null>}
         */
        async photo(selecteur, chemin, marge = 8) {
            const el = page.locator(selecteur).first();
            if (!await el.count()) return null;
            // ON LE RAMÈNE DANS L'ÉCRAN D'ABORD. La découpe se fait sur ce que
            // la FENÊTRE montre : un élément entièrement sous le bord rend un
            // rectangle vide, et Playwright répond « Expected options.clip
            // .height to be greater than 0 » — ce qui ressemble à un élément
            // effondré, pas à un élément hors champ. MESURÉ : une barre posée
            // à 958 px dans une fenêtre haute de 844 a coûté deux essais et
            // une fausse piste de mise en page.
            try { await el.scrollIntoViewIfNeeded({ timeout: 2000 }); } catch (e) { /* fixe */ }
            let r = await el.boundingBox();
            // UNE PHOTO QUI NE SE PREND PAS DIT POURQUOI : `null` tout court se
            // lisait « pas d'élément », alors que l'élément était là, replié.
            const raison = async () => { const v = await this.vu(selecteur).catch(() => null); return v && !v.voit ? v.pourquoi : ''; };
            if (!r || r.width < 2 || r.height < 2) {
                const pq = await raison();
                if (pq) console.warn(`  \x1b[33mphoto IMPOSSIBLE\x1b[0m ${chemin} : « ${selecteur} » ne se voit pas — ${pq}`);
                return null;
            }
            const t = page.viewportSize();
            const x = Math.max(0, r.x - marge), y = Math.max(0, r.y - marge);
            const dossier = dirname(chemin);
            if (dossier && !existsSync(dossier)) mkdirSync(dossier, { recursive: true });
            const largeur = Math.min(t.width - x, r.width + marge * 2);
            const hauteur = Math.min(t.height - y, r.height + marge * 2);
            await page.screenshot({ path: chemin, clip: { x, y, width: largeur, height: hauteur } });
            const teintes = compterLesTeintes(chemin);
            // ON DIT QUAND ON A COUPÉ, et c'est la moitié de l'intérêt.
            //
            // Une photo tronquée revient comme une photo réussie : le fichier
            // existe, il s'ouvre, il montre quelque chose. On regarde le haut
            // d'une fiche, on dit « c'est bon », et le défaut qu'on cherchait
            // était trois lignes plus bas. MESURÉ : une fiche de sept lignes
            // photographiée dans une fenêtre de 1100 px rendait la première
            // ligne et un bout de la deuxième — et j'ai cru une passe entière
            // que l'aperçu s'était replié.
            //
            // Playwright découpe sur la FENÊTRE, pas sur l'élément : un élément
            // plus haut qu'elle est coupé sans erreur. Le remède est d'ouvrir
            // la sonde plus haute ; encore faut-il savoir qu'il le faut.
            const coupe = {
                enBas: r.height + marge * 2 - hauteur,
                aDroite: r.width + marge * 2 - largeur
            };
            if (coupe.enBas > 1 || coupe.aDroite > 1) {
                console.warn(`  \x1b[33mphoto COUPÉE\x1b[0m ${chemin} : `
                    + `${Math.round(coupe.enBas)} px manquent en bas, `
                    + `${Math.round(coupe.aDroite)} px à droite — l'élément fait `
                    + `${Math.round(r.width)}×${Math.round(r.height)} dans une fenêtre de `
                    + `${t.width}×${t.height}. Ouvrir la sonde plus grande.`);
            }
            // ET L'ON DIT QUAND ON A PHOTOGRAPHIÉ CE QUE PERSONNE NE VOIT : une
            // image prise sous une couche montre la couche, et l'on croit
            // regarder le bouton.
            const pq = await raison();
            if (pq) console.warn(`  \x1b[33mphoto de ce qui NE SE VOIT PAS\x1b[0m ${chemin} : ${pq}`);
            return { teintes, unie: teintes < 3, coupe, seVoit: !pq,
                entiere: coupe.enBas <= 1 && coupe.aDroite <= 1 };
        },

        /**
         * Le contraste RÉELLEMENT RENDU entre l'encre et le fond d'un élément.
         *
         * ON NE LIT PAS `getComputedStyle().backgroundColor`, et c'est tout
         * l'intérêt de cette fonction. Ce dépôt porte plus de cent fonds en
         * `color-mix`, que Chromium rend `color(srgb 0.897 0.927 0.993)` : une
         * sonde qui n'accepte que `rgb()` ne reconnaît pas ce fond, remonte
         * silencieusement jusqu'au fond de l'application et mesure le mauvais
         * couple. Une passe entière a été refaite pour cette raison.
         *
         * ON PHOTOGRAPHIE DONC, ET L'ON COMPTE LES PIXELS. La couleur la plus
         * fréquente est le fond — un texte couvre toujours moins de place que
         * ce sur quoi il est posé. L'encre est celle qui s'en éloigne le plus
         * en luminance, parmi les couleurs assez présentes pour ne pas être du
         * lissage de bord.
         *
         * @returns {Promise<{encre:number[], fond:number[], contraste:number,
         *                    pixels:number}|null>}
         */
        async contrasteRendu(selecteur, marge = 0) {
            const chemin = join(tmpdir(), `sonde-${Date.now()}-${Math.random().toString(36).slice(2)}.png`);
            const pris = await sonde.photo(selecteur, chemin, marge);
            if (!pris) return null;
            const hist = couleursDe(chemin);
            if (!hist || hist.length < 2) return null;
            const total = hist.reduce((s, h) => s + h.n, 0);
            const fond = hist[0].c;
            const lum = ([r, g, b]) => { const v = [r, g, b].map(c => c / 255)
                .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
                return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
            const lf = lum(fond);

            // TROUVER L'ENCRE SANS TOMBER DANS LE LISSAGE DE BORD.
            //
            // PREMIÈRE VERSION, FAUSSE, ET LE CHIFFRE LE DISAIT : « ne garder
            // que ce qui occupe un pixel sur deux cents » rendait 1,00 sur le
            // titre du logiciel. Un mot en gras de 1,5 rem, lissé, étale ses
            // lettres sur CINQ CENTS teintes dont aucune n'atteint ce seuil :
            // le filtre jetait le texte et gardait le fond, puis comparait le
            // fond à lui-même. Un contraste de 1,00 sur un titre parfaitement
            // lisible est un résultat absurde, et c'est ce qui a permis de le
            // voir — une mesure qui se trompe discrètement est bien pire.
            //
            // CE QUI MARCHE : trier les pixels par éloignement du fond, puis
            // prendre celui qui laisse DIX POUR CENT des pixels non-fond
            // derrière lui. Une poussière isolée ne pèse pas assez pour
            // atteindre ce rang ; le coeur des lettres, oui, quelle que soit
            // leur finesse. Et l'on ne suppose rien sur l'épaisseur du trait.
            const loin = hist
                .map(h => ({ ...h, d: Math.abs(lum(h.c) - lf) }))
                .filter(h => h.d > 0.02)          // le fond et ses nuances immédiates
                .sort((a, b) => b.d - a.d);
            const masse = loin.reduce((s, h) => s + h.n, 0);
            let vu = 0, encre = fond;
            for (const h of loin) {
                vu += h.n;
                encre = h.c;
                if (vu >= masse * 0.10) break;
            }
            const [x, y] = [lum(encre), lf].sort((a, b) => b - a);
            return { encre, fond, pixels: total, pixelsEncre: masse,
                contraste: (x + 0.05) / (y + 0.05) };
        },

        /**
         * LA SURFACE D'ENCRE d'un élément, en pixels : ce qui n'est pas le fond.
         *
         * `contrasteRendu` dit si un signe se LIT ; il ne dit pas s'il se VOIT.
         * Rémy : « les virgules ne sont pas très visibles » — et elles étaient
         * du même rouge franc qu'aujourd'hui. Ce qui manquait n'était pas du
         * contraste, c'était de la matière : 136 pixels d'encre contre 866 pour
         * le chiffre d'à côté. Une taille de police n'aurait rien dit non plus,
         * les deux étaient à 26 px — une virgule n'occupe qu'un fond de glyphe.
         *
         * D'OÙ CE CHIFFRE-LÀ, qui se compare : la surface d'un signe rapportée
         * à celle de ses voisins, c'est le rapport que l'œil fait.
         *
         * Le seuil à 40 sur 255 laisse tomber le lissage de bord. Sans lui,
         * toutes les surfaces gonflent du même facteur et la comparaison, qui
         * est tout l'intérêt, ne veut plus rien dire.
         *
         * @returns {Promise<{pixels:number, part:number}|null>} `part` est la
         *   fraction du rectangle couverte d'encre.
         */
        async encre(selecteur, marge = 0) {
            const chemin = join(tmpdir(), `encre-${Date.now()}-${Math.random().toString(36).slice(2)}.png`);
            const pris = await sonde.photo(selecteur, chemin, marge);
            if (!pris) return null;
            const hist = couleursDe(chemin);
            if (!hist || !hist.length) return null;
            const total = hist.reduce((s, h) => s + h.n, 0);
            const clarte = ([r, v, b]) => 0.2126 * r + 0.7152 * v + 0.0722 * b;
            const fond = clarte(hist[0].c);
            let n = 0;
            for (const h of hist) if (Math.abs(clarte(h.c) - fond) > 40) n += h.n;
            return { pixels: n, part: n / total };
        },

        /**
         * COMBIEN DE REQUÊTES LE SERVEUR A-T-IL VRAIMENT SERVIES ?
         *
         * ── LA FRICTION QUE CES DEUX LIGNES FERMENT, PAYÉE QUATRE FOIS ────
         *
         * Mesurer ce qui traverse le réseau est un piège à trois étages, et
         * les trois réponses fausses ont l'air justes :
         *
         *   `page.on('request')`     compte ce que la page DEMANDE, y compris
         *                            ce que le service worker sert depuis son
         *                            cache sans toucher au réseau. 578 là où
         *                            le serveur en a vu 38.
         *   `performance` +          une réponse rendue PAR un service worker
         *   `transferSize`           porte TOUJOURS `transferSize: 0`, qu'il
         *                            soit allé au réseau ou non ; et ses
         *                            propres requêtes ne sont pas dans le
         *                            `performance` de la page. Annonçait 1.
         *   le tampon de             250 entrées par défaut. Plein, il cesse
         *   `performance`            d'enregistrer sans rien dire, et l'on
         *                            prend son silence pour un zéro.
         *
         * Le seul qui sache est celui qui répond : `siteEssai.php` journalise
         * chaque requête servie, et l'on compte ses lignes.
         */
        requetesServies() {
            if (!info || !info.bac) return 0;
            try {
                return (readFileSync(info.bac + '/log', 'utf8')
                    .match(/\]: (GET|POST) /g) || []).length;
            } catch (e) { return 0; }
        },

        /**
         * ATTEND QUE LE SERVEUR SE TAISE, avant de prendre un repère.
         *
         * QUATRIÈME COMPTAGE FAUX, ET C'EST LE MÊME COUPABLE QUE PARTOUT
         * AILLEURS DANS CE FICHIER : la page déjà chargée garde son service
         * worker, qui RANGE en arrière-plan pendant une dizaine de secondes
         * (`index.html` lui envoie la liste à huit secondes). Un repère pris
         * aussitôt compte ce rangement-là dans la mesure suivante : 271
         * requêtes annoncées pour une préparation qui en fait 38.
         *
         * @returns {Promise<number>} le compte, une fois qu'il ne bouge plus
         */
        async attendreLeCalme(plafondMs = 60000) {
            let n = this.requetesServies();
            const fin = Date.now() + plafondMs;
            while (Date.now() < fin) {
                await dormir(1500);
                const m = this.requetesServies();
                if (m === n) return n;
                n = m;
            }
            return n;
        },

        // ═══════════════════════ JOUER COMME UN ÉLÈVE ═══════════════════════
        //
        // HUIT ENTRÉES DU JOURNAL DEMANDAIENT UNE PIÈCE DE CE QUI SUIT (28
        // septembre, 16 octobre deux fois, 29 novembre, 1er décembre, 7
        // décembre…) : faire entrer un élève par sa porte, lui donner une
        // séance comme l'écran la donne, répondre à une question, traverser
        // la séance jusqu'au bilan. Chaque sonde de classe les réécrivait —
        // `boutEnBout`, `toutOuvrir`, `bilanParSeance` en portent chacune une
        // version — et chaque réécriture a payé l'un des pièges : le bouton
        // « Commencer » de la carte pris pour celui de l'annonce, le clic
        // « Jouer » sur la carte restée SOUS le jeu, la touche 7 du pavé prise
        // pour la bulle « 7 », l'entrée de bibliothèque passée à la place du
        // parcours, le `stepId` oublié.

        /**
         * LES BILLETS D'UNE CLASSE — de quoi faire entrer qui l'on veut.
         *
         * @param {string} [classe] l'identifiant serveur ; la 6e B d'essai par défaut
         * @returns {Promise<{prenom:string, login:string, code:string}[]>}
         */
        async billets(classe) {
            if (eleve) throw new Error('billets() se demande à la sonde du PROFESSEUR : un élève ne voit pas la liste.');
            return page.evaluate(async (cid) => {
                const { listeDeClasse } = await import('./js/core/espaceProf.js');
                const r = await listeDeClasse(cid);
                return (r.eleves || []).filter(e => e.login && e.code)
                    .map(e => ({ prenom: e.prenom || '', login: e.login, code: e.code }));
            }, classe || info.classe);
        },

        /**
         * FAIT ENTRER UN ÉLÈVE PAR SA PORTE, dans un AUTRE contexte.
         *
         * UN AUTRE CONTEXTE, PAS UN AUTRE ONGLET : `loginEleve` change le
         * profil local, et un onglet du même contexte cesserait d'être celui
         * du professeur (journal, 28 septembre). Le navigateur et le site sont
         * partagés ; les cookies, le stockage et le profil ne le sont pas.
         *
         * RENDU : une sonde entière, avec tous les outils de celle-ci, sur la
         * page de l'élève. Son `fermer()` ne ferme que SON contexte.
         *
         * PAR LA PORTE, AU CLAVIER : on tape le billet là où l'élève le tape.
         * Sans `code`, on le demande à la liste de la classe — `tom.b` / 7777
         * est le seul billet fixe du site d'essai, les autres sont tirés.
         *
         * @param {object} [o]
         * @param {string} [o.login='tom.b']
         * @param {string} [o.code]     lu dans la liste si absent
         * @param {number} [o.largeur=1100]
         * @param {number} [o.hauteur=800]
         * @param {boolean} [o.doigt]   par défaut, vrai sous 768 px
         */
        async entrerCommeEleve(o = {}) {
            if (eleve) throw new Error('entrerCommeEleve() se demande à la sonde du PROFESSEUR.');
            const login = o.login || 'tom.b';
            let code = o.code || (login === 'tom.b' ? '7777' : '');
            if (!code) {
                const b = (await this.billets()).find(x => x.login === login);
                if (!b) throw new Error(`entrerCommeEleve : « ${login} » n'est pas dans la liste de la classe d'essai — `
                    + `billets : ${(await this.billets()).map(x => x.login).join(', ')}`);
                code = b.code;
            }
            const larg = o.largeur || 1100;
            const haut = o.hauteur || 800;
            const auDoigt = o.doigt === undefined ? larg < LARGEUR_DOIGT : !!o.doigt;
            const ctxE = await nav.newContext({
                viewport: { width: larg, height: haut },
                deviceScaleFactor: 2, hasTouch: auDoigt, isMobile: auDoigt, acceptDownloads: true
            });
            const e = await habiller(await ctxE.newPage(),
                { ctx: ctxE, nav, port, info, doigt: auDoigt, serveur: null, eleve: login, theme: o.theme || null });
            await e.doitExister('#portail-login', 'la porte de l\'élève');
            await e.page.fill('#portail-login', login);
            await e.page.fill('#portail-code-eleve', code);
            await e.page.click('#portail-connecter');
            // ON GUETTE LA PORTE QUI S'EFFACE — et si elle reste, on dit ce
            // qu'elle répond : un billet refusé ne doit pas se lire comme un
            // écran d'élève vide. ET L'ON N'ATTEND PAS VINGT-CINQ SECONDES UN
            // REFUS DÉJÀ ÉCRIT : mesuré, « Identifiant ou code incorrect » est
            // affiché bien avant ; une réponse autre que « Connexion… » qui tient
            // une seconde et demie est la réponse.
            const fin = Date.now() + 25000;
            let dit = '', depuis = 0, passe = false;
            while (Date.now() < fin) {
                const vu = await e.page.evaluate(() => ({
                    porte: !!document.getElementById('portail'),
                    dit: ((document.getElementById('portail-etat-login') || {}).textContent || '').trim()
                })).catch(() => ({ porte: true, dit: '' }));
                if (!vu.porte) { passe = true; break; }
                if (vu.dit && !/^Connexion/.test(vu.dit)) {
                    if (vu.dit !== dit) { dit = vu.dit; depuis = Date.now(); }
                    else if (Date.now() - depuis > 1500) break;
                } else { dit = vu.dit; depuis = 0; }
                await dormir(300);
            }
            if (!passe) {
                await ctxE.close().catch(() => {});
                throw new Error(`entrerCommeEleve : le billet ${login}/${code} n'ouvre pas la porte`
                    + (dit ? ` — elle répond « ${dit} »` : ' en 25 s, et elle ne dit rien'));
            }
            await e.page.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 });
            await dormir(600);
            return e;
        },

        /**
         * POSE UN PARCOURS DANS « PRÉPARER », comme si on l'y avait composé.
         *
         * Journal, 1er décembre : `state.currentPath = { steps: [{ exerciseId }] }`
         * donne des lignes à `data-step-id="undefined"`, et la sonde conclut
         * que le clic n'ouvre pas l'étape sur un logiciel sain. Ici, les
         * étapes passent par `makeStep` et le parcours par `makePath`.
         *
         * @param {Array<string|[string, object]>} etapes
         *   'calc-add', ou ['calc-add', { nbItems: 6, threshold: 4, …réglages }]
         * @param {object} [o] { nom }
         */
        async poserParcours(etapes, o = {}) {
            return page.evaluate(async ([liste, nom]) => {
                const { state } = await import('./js/core/state.js');
                const { makeStep, makePath } = await import('./js/core/path.js');
                const p = makePath(nom, liste.map(([id, r], i) => {
                    const { nbItems, threshold, ...reglages } = r;
                    return makeStep(id, reglages, { stepId: 'e' + (i + 1), nbItems, threshold });
                }));
                state.currentPathId = null;
                state.currentPath = p;
                // LE NOM AUSSI, comme le fait l'ouverture depuis la bibliothèque
                // (builder.js) : `renderTeacherPath` ne réécrit pas le champ, et
                // mesuré, il affichait encore « Nouveau parcours ».
                const champ = document.getElementById('path-name-input');
                if (champ) champ.value = nom;
                try {
                    const { renderTeacherPath } = await import('./js/ui/builder.js');
                    renderTeacherPath();
                } catch (e) { /* Préparer n'est pas ouvert : le parcours l'attend */ }
                return { id: p.id, etapes: p.steps.map(x => x.stepId + ':' + x.exerciseId) };
            }, [etapesNettes(etapes), o.nom || 'Parcours de la sonde']);
        },

        /**
         * DONNE UNE SÉANCE À UNE CLASSE, PAR LE MÊME OBJET QUE L'ÉCRAN.
         *
         * Journal, 7 décembre : les sondes passaient l'ENTRÉE de bibliothèque
         * (`{ id, name, data }`) à `donnerAuServeur` ; l'écran passe le
         * PARCOURS. L'identité calculée sur l'enveloppe était la même pour
         * toutes les séances, et le travail de l'élève arrivait sous l'autre.
         * On range le parcours dans la bibliothèque (comme l'enregistrement
         * automatique de « Préparer »), puis l'on donne le parcours lui-même,
         * sous l'identifiant de son entrée — ce que fait `visiteUI.js`.
         *
         * @param {Array<string|[string, object]>} etapes  comme `poserParcours`
         * @param {object} [o]
         * @param {string} [o.nom]
         * @param {string} [o.classe]   la 6e B d'essai par défaut
         * @param {boolean} [o.imposer] « mettre en cours » : elle s'ouvre seule chez l'élève
         * @param {boolean} [o.ecran]   avec l'écran de séance (plein écran, profil fermé)
         * @param {object}  [o.politique] ce qu'on change dans « Mode & barème » —
         *   `{ mode: 'apprentissage' }`, `{ robot: true }`… — posé sur la
         *   politique DU MODE, comme le fait la fenêtre
         * @returns {Promise<{pathId:string, nom:string, impose:boolean, erreur:string}>}
         */
        async donnerUneSeance(etapes, o = {}) {
            if (eleve) throw new Error('donnerUneSeance() se demande à la sonde du PROFESSEUR.');
            const r = await page.evaluate(async ([liste, nom, cid, imposer, ecran, politique, accueil]) => {
                const { state } = await import('./js/core/state.js');
                const { makeStep, makePath } = await import('./js/core/path.js');
                const P = await import('./js/core/policy.js');
                // LA POLITIQUE DU MODE D'ABORD, puis ce qu'on change : c'est ce
                // que fait la fenêtre « Mode & barème » (`baseFor`, configUI.js).
                const base = !politique ? null
                    : politique.mode === 'apprentissage' ? P.apprentissagePolicy()
                        : politique.mode === 'evaluation' ? P.evaluationPolicy() : P.defaultPolicy();
                const { donnerAuServeur } = await import('./js/core/parcoursServeur.js');
                const { imposerLaSeance } = await import('./js/core/espaceProf.js');
                const brut = makePath(nom, liste.map(([id, reg], i) => {
                    const { nbItems, threshold, ...reglages } = reg;
                    return makeStep(id, reglages, { stepId: 'e' + (i + 1), nbItems, threshold });
                }), base ? { ...base, ...politique } : null);
                // LA FENÊTRE D'ACCUEIL (remarque 235) : `{ actif, message }`,
                // comme le volet « Le parcours » la range sur le parcours.
                if (accueil) brut.accueil = accueil;
                const entree = state.saveTeacherPath(nom, brut);
                const p = { ...brut, id: entree.id };
                const d = await donnerAuServeur(p, cid);
                if (d.erreur) return { pathId: '', nom, impose: false, erreur: d.erreur };
                if (!imposer) return { pathId: p.id, nom, impose: false, erreur: '' };
                const m = await imposerLaSeance(cid, p.id, !!ecran);
                return { pathId: p.id, nom, impose: !(m && m.erreur), erreur: (m && m.erreur) || '' };
            }, [etapesNettes(etapes), o.nom || 'Séance de la sonde', o.classe || info.classe, !!o.imposer, !!o.ecran,
                o.politique || null, o.accueil || null]);
            if (r.erreur) throw new Error(`donnerUneSeance : ${r.erreur}`);
            return r;
        },

        /**
         * RÉPOND À LA QUESTION POSÉE, D'UN SEUL GESTE, ET GUETTE CE QUI SUIT.
         *
         * LES TROIS GESTES QU'ON RÉÉCRIVAIT (journal, 16 octobre) :
         *   · `el.click()` dans la page — il vaut pour `onclick` (les
         *     propositions de `choice.js`) ET pour `surAppui` (les bulles qui
         *     montent), qui écoute aussi le clic au clavier ; un `pointerdown`
         *     ne vaut que pour le second, et vingt-huit tours ont tourné sur
         *     « 0 / 2 » sans rien signaler ;
         *   · la bulle AVANT le bouton, et jamais une touche du pavé tactile :
         *     la touche « 7 » écrit sans valider (`boutEnBout`, un passage sur
         *     quatre) ;
         *   · on GUETTE le changement au lieu d'attendre une durée : une sonde
         *     qui lit l'écran 1,7 s après mesure la question SUIVANTE (journal,
         *     19 novembre).
         *
         * @param {object} [o]
         * @param {boolean} [o.juste=true]  false : une proposition fausse, choisie exprès
         * @param {string}  [o.valeur]      ce qu'on donne, à la place
         * @returns {Promise<{question:string, attendue:string|null, donnee:string, juste:boolean, geste:string, apres:string}>}
         */
        async repondre(o = {}) {
            const q = await this.questionCourante();
            if (!q) throw new Error('repondre : aucune question posée — ni le meneur de la sonde, ni celui de la séance n\'ont d\'item. '
                + 'Un jeu à canevas ne pose pas ses questions par ce chemin.');
            const veut = o.valeur !== undefined ? String(o.valeur) : null;
            const r = await page.evaluate(async ([veutJuste, impose]) => {
                const nettoyer = (t) => String(t === null || t === undefined ? '' : t).replace(/\s+/g, ' ').trim();
                const devant = (el) => {
                    const b = el.getBoundingClientRect();
                    if (b.width < 1 || b.height < 1) return false;
                    const la = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                    return !!la && (la === el || el.contains(la) || la.contains(el));
                };
                // LE MENEUR, OÙ QU'IL SOIT : celui de la sonde, ou celui de la
                // séance que l'élève a lancée lui-même (voir `questionCourante`).
                const { state } = await import('./js/core/state.js');
                const meneur = (window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item)
                    ? window.__sondeRunner : state.activeSequenceRunner;
                const it = meneur && meneur.session && meneur.session.item;
                if (!it) return { geste: 'aucun', raison: 'pas d\'item' };
                const attendue = it.answer === null || it.answer === undefined ? null : String(it.answer);
                const choix = it.choices || [];
                const bon = choix.find(c => c.correct) || choix.find(c => String(c.value) === attendue);
                const etiquette = (c) => nettoyer(c.label !== undefined ? c.label : c.value);
                const hors = (el) => !el.closest('.pav-tactile');
                const cibles = [...document.querySelectorAll('#game-layer [data-idx], #game-layer .bubble, #game-layer .choice, #game-layer [data-value]')]
                    .filter(hors).filter(el => el.dataset.eliminated !== '1');
                const bonne = bon ? etiquette(bon) : attendue;
                let donnee = impose;
                if (donnee === null) {
                    if (veutJuste) donnee = bonne;
                    else {
                        // LA FAUSSE SE CHOISIT PARMI CE QUI EST DESSINÉ. Les
                        // bulles n'en montrent que deux ou trois à la fois :
                        // prise dans les données, « 8 » n'était sur aucune
                        // bulle, et l'élève de la sonde restait bras ballants.
                        const vue = cibles.filter(devant).map(c => nettoyer(c.textContent)).find(t => t && t !== bonne);
                        const faux = choix.find(c => c !== bon);
                        donnee = vue || (faux ? etiquette(faux)
                            : (/^-?\d+([.,]\d+)?$/.test(attendue || '') ? String(Number(String(attendue).replace(',', '.')) + 1) : 'zzz'));
                    }
                }
                // PAR CE QUE LE LOGICIEL ÉCRIT SUR LA PROPOSITION, AVANT LE TEXTE.
                // Le libellé passe par `afficherEnColonnes` : « sin(Q̂) = PR/QR »
                // se lit « sin(Q̂) = PRQR » et ne vaut pas « sin ». Les choix du
                // pavé portent leur indice dans `item.choices` (`data-choix-i`,
                // numeric.js) ; ceux de `choice.js` portent leur VALEUR
                // (`data-val`) — leur `data-idx` compte dans une liste RÉDUITE
                // (`reduireChoix`) et ne désigne donc pas `item.choices`.
                const choixDe = (el) => (el.dataset.choixI !== undefined ? choix[Number(el.dataset.choixI)] || null
                    : el.dataset.val !== undefined ? choix.find(c => String(c.value) === el.dataset.val) || null : null);
                const marquees = [...document.querySelectorAll('#game-layer [data-choix-i], #game-layer [data-val]')]
                    .filter(hors).filter(el => el.dataset.eliminated !== '1' && choixDe(el));
                if (marquees.length) {
                    const voulu = impose !== null ? (c) => String(c.value) === impose || etiquette(c) === impose
                        : veutJuste ? (c) => c === bon : (c) => c !== bon;
                    const el = marquees.filter(x => voulu(choixDe(x))).find(devant) || marquees.find(x => voulu(choixDe(x)));
                    if (!el) return { geste: 'aucun', raison: `aucune proposition marquée ne convient — vues : ${marquees.map(x => etiquette(choixDe(x))).join(' | ')}`, donnee, attendue };
                    const c = choixDe(el);
                    el.click();
                    return { geste: 'clic', donnee: etiquette(c), attendue, juge: c === bon };
                }
                const porte = (el) => nettoyer(el.textContent) === donnee || el.getAttribute('data-value') === donnee;
                const cible = cibles.filter(porte).find(devant) || cibles.filter(porte)[0];
                const juge = donnee === bonne;
                if (cible) { cible.click(); return { geste: 'clic', donnee, attendue, juge }; }
                if (cibles.length) return { geste: 'aucun', raison: `aucune proposition ne porte « ${donnee} » — vues : ${cibles.slice(0, 8).map(c => nettoyer(c.textContent)).join(' | ')}`, donnee, attendue };
                // LE PAVÉ NUMÉRIQUE N'A PAS DE CHAMP (`numeric.js`, 44 exercices) :
                // l'élève tape touche par touche, puis appuie sur « Valider ».
                // Le signe se bascule APRÈS les chiffres, comme la touche ±.
                const touches = document.querySelectorAll('#game-layer [data-key]');
                const valider = document.querySelector('#game-layer [data-validate]');
                if (touches.length && valider) {
                    if (donnee.includes('|')) return { geste: 'aucun', raison: 'réponse à trous (« | ») : le pavé à plusieurs cases n\'est pas pris en charge', donnee, attendue };
                    const touche = (k) => document.querySelector(`#game-layer [data-key="${k}"]`);
                    const negatif = donnee.startsWith('-');
                    for (const ch of donnee.replace(/^-/, '').replace('.', ',')) {
                        const t = touche(ch);
                        if (!t) return { geste: 'aucun', raison: `le pavé n'a pas de touche « ${ch} » pour écrire « ${donnee} »`, donnee, attendue };
                        t.click();
                    }
                    if (negatif) {
                        const t = touche('\u00b1');
                        if (!t) return { geste: 'aucun', raison: `le pavé n'a pas de touche ± pour écrire « ${donnee} »`, donnee, attendue };
                        t.click();
                    }
                    valider.click();
                    return { geste: 'pavé', donnee, attendue, juge };
                }
                const champ = [...document.querySelectorAll('#game-layer input:not([type]), #game-layer input[type="text"], #game-layer input[type="number"], #game-layer textarea')]
                    .find(el => el.getBoundingClientRect().width > 0 && !el.disabled);
                if (champ) {
                    document.querySelectorAll('[data-sonde-champ]').forEach(x => x.removeAttribute('data-sonde-champ'));
                    champ.setAttribute('data-sonde-champ', '1');
                    return { geste: 'saisie', donnee, attendue, juge };
                }
                return { geste: 'aucun', raison: 'ni proposition, ni champ de saisie visible dans #game-layer', donnee, attendue };
            }, [o.juste !== false, veut]);
            if (r.geste === 'aucun') throw new Error(`repondre : ${r.raison} (question : « ${q.texte.slice(0, 80)} »)`);
            const avant = q.texte + '|' + (q.reponse || '');
            if (r.geste === 'saisie') {
                // AU CLAVIER, comme l'élève : `fill` émet les vrais événements
                // de saisie, et Entrée valide là où l'activité l'écoute.
                await page.fill('[data-sonde-champ]', r.donnee);
                await page.press('[data-sonde-champ]', 'Enter');
            }
            const apres = await this.guetter(avant, 8000);
            return { question: q.texte, attendue: r.attendue, donnee: r.donnee, juste: r.juge, geste: r.geste, apres };
        },

        /**
         * GUETTE LE PREMIER CHANGEMENT après une réponse, toutes les 120 ms.
         *
         * Journal, 19 novembre : « quand on ne peut pas empêcher l'écran de
         * changer, il faut GUETTER, pas attendre ». Trois sondes avaient leur
         * `attendreVerdict` écrit à la main.
         *
         * @returns {Promise<'correction'|'question suivante'|'fin d\'étape'|'inchangé'>}
         */
        async guetter(avant, plafondMs = 8000) {
            const fin = Date.now() + plafondMs;
            while (Date.now() < fin) {
                const vu = await page.evaluate(async (a) => {
                    const vis = (s) => [...document.querySelectorAll(s)].some(el => el.getBoundingClientRect().width > 0);
                    if (vis('.fb-card')) return 'correction';
                    if (vis('#btn-run-next') || vis('#btn-report-close')) return 'fin d\'étape';
                    const { state } = await import('./js/core/state.js');
                    const r = (window.__sondeRunner && window.__sondeRunner.session) ? window.__sondeRunner : state.activeSequenceRunner;
                    const it = r && r.session && r.session.item;
                    const ici = it ? ((it.prompt && it.prompt.text) || '') + '|' + (it.answer === undefined || it.answer === null ? '' : String(it.answer)) : '';
                    return ici && ici !== a ? 'question suivante' : null;
                }, avant).catch(() => null);
                if (vu) return vu;
                await dormir(120);
            }
            return 'inchangé';
        },

        /**
         * TRAVERSE LA SÉANCE OUVERTE JUSQU'AU BILAN, comme un élève.
         *
         * Chaque tour regarde l'écran et fait LE geste qu'il appelle — dans
         * cet ordre, parce que les écrans s'empilent :
         *   la correction qui tient les clics → la fenêtre de début de séance
         *   (`#es-go`) → la question (`repondre`) → les écrans du meneur
         *   (`.run-screen-btn` : fin d'étape, annonce, carte, mot du
         *   professeur) → « Jouer » sur la carte (`.world-map-play`) → les
         *   boutons de départ des jeux.
         *
         * IL S'ARRÊTE ET DIT POURQUOI : `fin` vaut « bilan » (le compte rendu
         * est là, `#btn-report-close`, et on ne le ferme pas : il se
         * photographie), « questions » (le compte demandé est atteint),
         * « bloquée » (douze questions de suite sans geste possible),
         * « immobile » (trente secondes sans rien à toucher — `ecran` dit
         * alors les boutons visibles et le texte), ou « plafond ».
         *
         * ON NE RELANCE RIEN TANT QU'UN TRAVAIL TOURNE (journal, 7 décembre) :
         * la carte reste SOUS le jeu, et cliquer son « Jouer » à chaque tour
         * faisait vingt débuts pour vingt réponses. Un bouton n'est cliqué que
         * s'il est DEVANT : `elementFromPoint` à son centre le désigne.
         *
         * @param {object} [o]
         * @param {boolean|function(number):boolean} [o.juste=true]  le PREMIER essai de
         *   chaque question (rang à partir de 0) ; une question reprise après
         *   sa correction se répond juste
         * @param {number} [o.questions]     s'arrêter après tant de réponses
         * @param {number} [o.plafondMs=240000]
         * @param {number} [o.immobileMs=30000]
         * @returns {Promise<{fin:string, questions:number, justes:number, ecrans:object, derniers:string[], ecran?:object}>}
         */
        async faireLaSeance(o = {}) {
            const fin = Date.now() + (o.plafondMs || 240000);
            const ecrans = {};
            const derniers = [];
            let questions = 0, justes = 0, ratees = 0;
            // LE RANG EST CELUI DE LA QUESTION, PAS DE L'ESSAI. Mesuré avec
            // « une sur deux fausse » compté à l'essai : une question ratée puis
            // reprise consommait deux rangs, la deuxième étape échouait donc
            // TOUJOURS au premier essai et se recommençait sans fin — cinquante
            // réponses en une minute, et « plafond ». `juste` décide le PREMIER
            // essai ; une question reprise après sa correction se répond juste,
            // comme le fait l'élève qui vient de lire pourquoi.
            let rang = -1, precedente = null, precedenteFausse = false;
            let immobileDepuis = null;
            const immobileMs = o.immobileMs || 30000;
            const noter = (quoi) => { ecrans[quoi] = (ecrans[quoi] || 0) + 1; derniers.push(quoi); if (derniers.length > 14) derniers.shift(); };
            while (Date.now() < fin) {
                if (o.questions && questions >= o.questions) return { fin: 'questions', questions, justes, ecrans, derniers };
                const quoi = await page.evaluate(async () => {
                    const { state } = await import('./js/core/state.js');
                    const devant = (el) => {
                        if (!el) return false;
                        const b = el.getBoundingClientRect();
                        if (b.width < 1 || b.height < 1) return false;
                        const la = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                        return !!la && (la === el || el.contains(la));
                    };
                    const cliquer = (sel, nom) => { const el = [...document.querySelectorAll(sel)].find(devant); if (el) { el.click(); return nom; } return null; };
                    if (devant(document.getElementById('btn-report-close'))) return 'bilan';
                    const fait = cliquer('.fb-card--blocking .fb-close', 'correction') || cliquer('#es-go', 'début de séance');
                    if (fait) return fait;
                    // LA FENÊTRE D'ACCUEIL DE LA SÉANCE (remarque 235) : « C'est
                    // parti » reste gris le temps de lire. On attend comme un
                    // élève, sans compter ce temps pour « immobile » : il se
                    // passe quelque chose, un décompte.
                    const accueil = document.querySelector('[data-accueil-go]');
                    if (accueil) {
                        if (accueil.disabled) return 'accueil (décompte)';
                        accueil.click();
                        return 'accueil « C\'est parti »';
                    }
                    // UNE FENÊTRE DE L'APPLICATION PAR-DESSUS : la carte de fin
                    // de série (`finDeSerie.js`) s'ouvre sur la carte quand une
                    // étape passe AVEC des erreurs — « C'est en train de
                    // rentrer… [Fermer] ». Mesuré à 390 px, une réponse sur deux
                    // fausse : trente secondes immobile devant elle. L'élève la
                    // ferme ; la sonde aussi, mais SEULEMENT quand la sortie est
                    // évidente (un bouton, ou un « Fermer / OK / Super »). Une
                    // fenêtre qui demande un choix n'est pas à elle de trancher :
                    // elle reste, et l'arrêt « immobile » la décrira.
                    const fenetre = [...document.querySelectorAll('.modal-overlay')].find(m => m.getBoundingClientRect().height > 0);
                    if (fenetre) {
                        const boutons = [...fenetre.querySelectorAll('button')].filter(devant);
                        const sortie = boutons.length === 1 ? boutons[0]
                            : boutons.find(b => /^(fermer|ok|d'accord|super|compris|j'ai compris)\b/i.test((b.textContent || '').trim()));
                        if (sortie) {
                            const titre = ((fenetre.querySelector('h1, h2, h3, .modal-title') || fenetre).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
                            sortie.click();
                            return `fenêtre « ${titre} »`;
                        }
                        return 'rien';
                    }
                    const r = (window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item)
                        ? window.__sondeRunner : state.activeSequenceRunner;
                    if (r && r.session && r.session.item && !(r.session.locked)) return 'question';
                    // LES ÉCRANS DU MENEUR PARTAGENT UNE CLASSE, `.run-screen-btn`
                    // (runner.js) : « Voir ma carte » (#btn-run-next), l'annonce
                    // (#btn-run-begin), la carte DANS le jeu (#btn-run-carte), le
                    // mot du professeur (#btn-run-mot). Les viser un par un en
                    // oubliait un — mesuré : #btn-run-carte, et quatre minutes
                    // devant « C'est parti ! ». « Refaire pour m'améliorer »
                    // (--doux) n'est pas le chemin d'un élève qui avance.
                    const NOMS = { 'btn-run-next': 'fin d\'étape', 'btn-run-begin': 'annonce',
                        'btn-run-carte': 'carte du meneur', 'btn-run-mot': 'mot du professeur' };
                    const ecran = [...document.querySelectorAll('.run-screen-btn:not(.run-screen-btn--doux):not([data-vider-cache])')].find(devant);
                    if (ecran) {
                        const dit = (ecran.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
                        ecran.click();
                        return `${NOMS[ecran.id] || 'écran du meneur'} « ${dit} »`;
                    }
                    return cliquer('.world-map-play', 'carte')
                        || (() => {
                            // LE MOT, PAS L'ÉMOJI QUI LE PRÉCÈDE. « 🚀 C'est parti ! »
                            // (l'écran « Un exemple » des exercices à robot) ne
                            // commençait pas par « c'est parti » : l'élève de la
                            // sonde restait planté devant, `fin: 'immobile'`
                            // (remarque 146, 9 décembre). On retire d'abord tout
                            // ce qui n'est pas une lettre.
                            // ET LE BOUTON SOUS LE PLI, L'ÉLÈVE DÉFILE JUSQU'À LUI. Au
                            // téléphone, l'écran « Un exemple » de Pythagore pousse
                            // « C'est parti » sous le bas de l'écran : `devant` le
                            // refusait, et la sonde restait immobile devant un
                            // exemple (remarque 148, à 390 px). On l'amène au centre,
                            // puis on redemande qui est devant — un bouton COUVERT
                            // reste refusé.
                            const depart = (x) => /^(jouer|commencer|c'est parti|démarrer|à moi)/i
                                .test((x.textContent || '').trim().replace(/^[^\p{L}]+/u, ''));
                            let b = [...document.querySelectorAll('#game-layer button')].filter(devant).find(depart);
                            if (!b) {
                                // PARMI CEUX QUI ONT UNE TAILLE : « À moi de jouer ! »
                                // (#btn-start-real-game, la fin de la démonstration)
                                // attend caché, zéro sur zéro, et passait devant.
                                const loin = [...document.querySelectorAll('#game-layer button')]
                                    .filter(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
                                    .find(depart);
                                if (loin) { loin.scrollIntoView({ block: 'center' }); if (devant(loin)) b = loin; }
                            }
                            if (b) { b.click(); return 'départ du jeu'; }
                            return 'rien';
                        })();
                }).catch(e => 'page occupée : ' + String(e.message).slice(0, 60));
                if (quoi === 'bilan') { noter('bilan'); return { fin: 'bilan', questions, justes, ecrans, derniers }; }
                if (quoi === 'question') {
                    const q = await this.questionCourante();
                    const cle = q ? q.texte + '|' + q.reponse : '';
                    const reprise = cle === precedente && precedenteFausse;
                    if (cle !== precedente) rang++;
                    const veut = reprise ? true
                        : (typeof o.juste === 'function' ? !!o.juste(rang) : o.juste !== false);
                    const r = await this.repondre({ juste: veut }).catch(e => ({ erreur: e.message }));
                    if (r.erreur) {
                        noter('question sans réponse : ' + r.erreur.slice(0, 120));
                        // DOUZE FOIS DE SUITE, CE N'EST PLUS UN DESSIN EN RETARD :
                        // c'est une activité que `repondre` ne sait pas jouer (un
                        // canevas), et tourner jusqu'au plafond ne dirait rien
                        // de plus que la raison qu'on a déjà.
                        if (++ratees >= 12) return { fin: 'bloquée', questions, justes, ecrans, derniers };
                        await dormir(500); continue;
                    }
                    ratees = 0;
                    precedente = cle; precedenteFausse = !r.juste;
                    if (reprise) { noter('reprise'); continue; }
                    questions++; if (r.juste) justes++;
                    noter(r.juste ? 'juste' : 'fausse');
                    continue;
                }
                noter(quoi);
                // RIEN À TOUCHER PENDANT TRENTE SECONDES : on s'arrête et l'on
                // DIT ce que l'écran montre. La première version a tourné
                // quatre minutes devant un bouton qu'elle ne connaissait pas,
                // puis a rendu « plafond » — c'est-à-dire rien d'utile.
                // Trente secondes, parce qu'une séance imposée arrive au
                // battement suivant (dix secondes) et qu'il faut l'attendre.
                if (quoi !== 'rien') immobileDepuis = null;
                else if (immobileDepuis === null) immobileDepuis = Date.now();
                else if (Date.now() - immobileDepuis > immobileMs) {
                    const ecran = await page.evaluate(() => {
                        const devant = (el) => {
                            const b = el.getBoundingClientRect();
                            if (b.width < 1 || b.height < 1) return false;
                            const la = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
                            return !!la && (la === el || el.contains(la));
                        };
                        const nommer = (n) => n.tagName.toLowerCase() + (n.id ? '#' + n.id : '')
                            + (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/)[0] : '');
                        return {
                            boutons: [...document.querySelectorAll('button')].filter(devant)
                                .map(b => `${nommer(b)} « ${(b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)} »`).slice(0, 12),
                            texte: ((document.querySelector('#game-layer') || document.body).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160)
                        };
                    }).catch(() => null);
                    return { fin: 'immobile', questions, justes, ecrans, derniers, ecran };
                }
                await dormir(quoi === 'rien' ? 400 : 700);
            }
            return { fin: 'plafond', questions, justes, ecrans, derniers };
        },

        async fermer() {
            // UNE SONDE D'ÉLÈVE NE FERME QUE SON CONTEXTE : le navigateur et le
            // site appartiennent à la sonde du professeur, qui le fera.
            if (!serveur) { await ctx.close().catch(() => { /* déjà fermé */ }); return; }
            await nav.close();
            // ON NE TUE QUE CE QU'ON A LANCÉ — ET TOUT CE QU'ON A LANCÉ.
            //
            // Un `pkill -f siteEssai` emporte le site d'une autre sonde qui
            // tourne en même temps, et l'on passe vingt minutes à croire que le
            // serveur est cassé. Mais tuer le seul processus qu'on a lancé n'y
            // suffit pas non plus : `siteEssai.php` démarre un `php -S` qui a
            // ses propres ouvriers, et ceux-là survivent à leur père. MESURÉ
            // après trois sondes dans la même séance : 60 `routeurEssai.php`
            // encore vivants, et deux `siteEssai.php` dont le plus vieux avait
            // trente-neuf minutes.
            //
            // LE GROUPE DE PROCESSUS EST LA RÉPONSE, et il est exact là où un
            // motif est approximatif : `detached` fait du site le chef de son
            // propre groupe, et `kill(-pid)` emporte le groupe entier — le
            // sien, jamais celui d'une autre sonde.
            try { process.kill(-serveur.pid, 'SIGTERM'); }
            catch (e) {
                try { serveur.kill(); } catch (e2) { /* déjà parti */ }
            }
        }
    };
    return sonde;
}

/**
 * LES ÉLÉMENTS MARQUÉS `hidden` QUI S'AFFICHENT QUAND MÊME, sur n'importe quelle
 * page Playwright — `boutEnBout.mjs` l'emploie sur la page du professeur et sur
 * celle de l'élève, à chaque harnais. Voir `s.cachesQuiSeVoient()`.
 *
 * @returns {Promise<string[]>} « balise#id.classe (display: flex, 24 × 24) »
 */
export function cachesQuiSeVoient(page) {
    return page.evaluate(() => [...document.querySelectorAll('[hidden]')]
        .filter(el => getComputedStyle(el).display !== 'none')
        .map(el => {
            const b = el.getBoundingClientRect();
            return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')
                + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '')
                + ` (display: ${getComputedStyle(el).display}, ${Math.round(b.width)} × ${Math.round(b.height)})`;
        }));
}

/**
 * LES ÉTAPES D'UNE SÉANCE, ÉCRITES COURT : 'calc-add', ou
 * ['calc-add', { nbItems: 6, threshold: 4, …réglages de l'exercice }].
 * `nbItems` et `threshold` vont aux options de `makeStep` ; le reste aux réglages.
 */
function etapesNettes(etapes) {
    if (!Array.isArray(etapes) || !etapes.length) throw new Error('une séance demande au moins une étape');
    return etapes.map((e) => (Array.isArray(e) ? [String(e[0]), { ...(e[1] || {}) }] : [String(e), {}]));
}

/** Monte `tools/siteEssai.php` et attend sa ligne JSON. */
async function monterLeSite() {
    // LE PORT N'EST PAS TIRÉ AU HASARD À L'AVEUGLE : on le demande à
    // `siteEssai.php`, qui l'imprime. Deux sondes lancées à la même seconde
    // tiraient le même numéro une fois sur cent, et la seconde mesurait le site
    // de la première.
    const port = String(9000 + Math.floor(Math.random() * 900));
    // `detached` : voir `fermer()`. Le site devient chef de son propre groupe de
    // processus, et c'est la seule façon d'emporter ses ouvriers `php -S` sans
    // tuer au motif ce qui ne nous appartient pas.
    const serveur = spawn('php', ['tools/siteEssai.php', port],
        { stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    const info = await new Promise((ok, ko) => {
        const minuteur = setTimeout(() => ko(new Error('le site d\'essai n\'a rien dit en 30 s')), 30000);
        let tampon = '';
        serveur.stdout.on('data', d => {
            tampon += d;
            const m = /\{[^\n]*"port"[^\n]*\}/.exec(tampon);
            if (m) { clearTimeout(minuteur); try { ok(JSON.parse(m[0])); } catch (e) { ok({}); } }
        });
        serveur.on('error', ko);
    });
    await dormir(400);
    return { port: info.port || port, info, serveur };
}

/**
 * Combien de teintes distinctes dans un PNG ? Une seule, c'est une image vide.
 *
 * On décode le PNG à la main plutôt que d'ajouter une dépendance : « on
 * n'ajoute pas de dépendance sans une raison qu'on peut écrire », et compter
 * des couleurs n'en est pas une. Seuls les PNG que Playwright écrit nous
 * intéressent : 8 bits, RVBA, non entrelacés.
 */
export function compterLesTeintes(chemin) {
    const h = couleursDe(chemin);
    return h ? h.length : -1;
}

/**
 * L'histogramme des couleurs d'un PNG, de la plus fréquente à la plus rare.
 *
 * On décode le PNG à la main plutôt que d'ajouter une dépendance : « on
 * n'ajoute pas de dépendance sans une raison qu'on peut écrire », et compter
 * des couleurs n'en est pas une. Seuls les PNG que Playwright écrit nous
 * intéressent : 8 bits par voie, RVB ou RVBA, non entrelacés — tout le reste
 * rend `null`, et l'appelant le voit plutôt que de recevoir du bruit.
 *
 * @returns {{c:number[], n:number}[]|null}
 */
/**
 * LE PNG DÉCODÉ, PIXEL PAR PIXEL.
 *
 * `couleursDe` rend un HISTOGRAMME : il dit quelles couleurs sont là, jamais
 * OÙ elles sont. Pour « la barre et le crochet se rejoignent-ils ? », il faut
 * la géométrie de l'encre — le haut du noir, colonne par colonne —, et la
 * réponse ne peut pas venir de `getBoundingClientRect` : la BOÎTE d'un SVG
 * n'est pas son TRAIT, et c'est précisément l'écart qu'on cherche.
 *
 * Le décodage était déjà écrit, enfermé dans `couleursDe`. Il en sort pour que
 * la prochaine mesure de forme ne le réécrive pas : c'est la troisième fois
 * qu'une question de Rémy porte sur un alignement de deux traits.
 *
 * @returns {{largeur:number, hauteur:number, voies:number, data:Buffer,
 *            px:(x:number,y:number)=>number[],
 *            sombre:(x:number,y:number,seuil?:number)=>boolean,
 *            hautDeLEncre:(x:number,seuil?:number)=>?number}|null}
 */
export function decoderPng(chemin) {
    const d = readFileSync(chemin);
    let i = 8, largeur = 0, hauteur = 0, couleur = 6, profondeur = 8;
    const morceaux = [];
    while (i < d.length) {
        const taille = d.readUInt32BE(i);
        const type = d.toString('ascii', i + 4, i + 8);
        if (type === 'IHDR') {
            largeur = d.readUInt32BE(i + 8); hauteur = d.readUInt32BE(i + 12);
            profondeur = d[i + 16]; couleur = d[i + 17];
        } else if (type === 'IDAT') morceaux.push(d.subarray(i + 8, i + 8 + taille));
        else if (type === 'IEND') break;
        i += taille + 12;
    }
    if (profondeur !== 8 || (couleur !== 6 && couleur !== 2)) return null;
    const voies = couleur === 6 ? 4 : 3;
    const brut = zlib.inflateSync(Buffer.concat(morceaux));
    const ligne = largeur * voies;
    const data = Buffer.alloc(hauteur * ligne);
    const precedent = Buffer.alloc(ligne);
    let p = 0;
    for (let y = 0; y < hauteur; y++) {
        const filtre = brut[p++];
        const courant = Buffer.from(brut.subarray(p, p + ligne));
        p += ligne;
        // LES CINQ FILTRES DU FORMAT PNG, et l'on ne peut en sauter aucun :
        // chaque ligne est encodée comme une différence avec ses voisines.
        for (let x = 0; x < ligne; x++) {
            const a = x >= voies ? courant[x - voies] : 0;
            const b = precedent[x];
            const c = x >= voies ? precedent[x - voies] : 0;
            if (filtre === 1) courant[x] = (courant[x] + a) & 255;
            else if (filtre === 2) courant[x] = (courant[x] + b) & 255;
            else if (filtre === 3) courant[x] = (courant[x] + ((a + b) >> 1)) & 255;
            else if (filtre === 4) {
                const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b),
                    pc = Math.abs(pp - c);
                courant[x] = (courant[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
            }
        }
        courant.copy(data, y * ligne);
        courant.copy(precedent);
    }
    const px = (x, y) => {
        const o = y * ligne + x * voies;
        return voies === 4
            ? [data[o], data[o + 1], data[o + 2], data[o + 3]]
            : [data[o], data[o + 1], data[o + 2], 255];
    };
    const sombre = (x, y, seuil = 150) => {
        const c = px(x, y);
        // Un pixel transparent n'a pas de couleur à l'écran : le compter, c'est
        // inventer un fond noir qui n'existe pas.
        return c[3] >= 40 && (c[0] + c[1] + c[2]) / 3 < seuil;
    };
    return {
        largeur, hauteur, voies, data, px, sombre,
        /** La première ligne où cette colonne est encrée, ou `null`. */
        hautDeLEncre(x, seuil = 150) {
            for (let y = 0; y < hauteur; y++) if (sombre(x, y, seuil)) return y;
            return null;
        },
        /** La dernière ligne où cette colonne est encrée, ou `null`. */
        basDeLEncre(x, seuil = 150) {
            for (let y = hauteur - 1; y >= 0; y--) if (sombre(x, y, seuil)) return y;
            return null;
        }
    };
}

export function couleursDe(chemin) {
    const d = readFileSync(chemin);
    let i = 8, largeur = 0, hauteur = 0, couleur = 6, profondeur = 8;
    const morceaux = [];
    while (i < d.length) {
        const taille = d.readUInt32BE(i);
        const type = d.toString('ascii', i + 4, i + 8);
        if (type === 'IHDR') {
            largeur = d.readUInt32BE(i + 8); hauteur = d.readUInt32BE(i + 12);
            profondeur = d[i + 16]; couleur = d[i + 17];
        } else if (type === 'IDAT') morceaux.push(d.subarray(i + 8, i + 8 + taille));
        else if (type === 'IEND') break;
        i += taille + 12;
    }
    // ON REND `null` PLUTÔT QU'UNE APPROXIMATION. Un PNG 16 bits ou entrelacé
    // se lit autrement ; prétendre le compter rendrait des chiffres faux, et
    // des chiffres faux sont pires que pas de chiffre.
    if (profondeur !== 8 || (couleur !== 6 && couleur !== 2)) return null;
    const voies = couleur === 6 ? 4 : 3;
    const brut = zlib.inflateSync(Buffer.concat(morceaux));
    const ligne = largeur * voies;
    const compte = new Map();
    const precedent = Buffer.alloc(ligne);
    let p = 0;
    for (let y = 0; y < hauteur; y++) {
        const filtre = brut[p++];
        const courant = Buffer.from(brut.subarray(p, p + ligne));
        p += ligne;
        // LES CINQ FILTRES DU FORMAT PNG, et l'on ne peut en sauter aucun :
        // chaque ligne est encodée comme une différence avec ses voisines.
        // Lire les octets sans défiltrer, c'est lire du bruit — et conclure
        // qu'une image unie ne l'est pas, ce qui est exactement l'erreur que
        // cette fonction existe pour empêcher.
        for (let x = 0; x < ligne; x++) {
            const a = x >= voies ? courant[x - voies] : 0;
            const b = precedent[x];
            const c = x >= voies ? precedent[x - voies] : 0;
            if (filtre === 1) courant[x] = (courant[x] + a) & 255;
            else if (filtre === 2) courant[x] = (courant[x] + b) & 255;
            else if (filtre === 3) courant[x] = (courant[x] + ((a + b) >> 1)) & 255;
            else if (filtre === 4) {
                const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
                courant[x] = (courant[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
            }
        }
        for (let x = 0; x < ligne; x += voies) {
            // Un pixel transparent n'a pas de couleur à l'écran : le compter,
            // c'est inventer un fond noir qui n'existe pas.
            if (voies === 4 && courant[x + 3] < 8) continue;
            const clef = (courant[x] << 16) | (courant[x + 1] << 8) | courant[x + 2];
            compte.set(clef, (compte.get(clef) || 0) + 1);
        }
        courant.copy(precedent);
    }
    return [...compte.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([k, n]) => ({ c: [(k >> 16) & 255, (k >> 8) & 255, k & 255], n }));
}
