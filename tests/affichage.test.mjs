// LA ROUE D'AFFICHAGE — les règles, mesurées sur les VRAIES teintes des thèmes.
//
// Rémy, 27 novembre : « une option contraste fort pour les élèves et pour moi
// aussi, sur certains ordis c'est pâle ». Le chemin de l'écran (roue, curseur,
// pastilles, rechargement, figures, téléphone) est gardé par
// `node tools/sondeAffichage.mjs` ; ce fichier garde les nombres.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { regleCss, sansCommentaires, sansCommentairesCss } from './helpers.mjs';
import {
    THEMES, STYLES, TEINTES, CLES, ORIGINE, teintesRenforcees, rapportDeContraste, melanger,
    bornerContraste, motDuContraste, gammaDesFigures, lireReglages, lireCouleur
} from '../js/core/affichage.js';
import { styleDuCompte, CLE_ATTENTE } from '../js/core/styleDuCompte.js';

const lire = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const CSS = lire('css/base.css');

/** Les jetons d'un thème, lus dans `css/base.css` (le clair sert de repli). */
function jetonsDu(theme) {
    const bloc = (debut) => { const i = CSS.indexOf(debut); return CSS.slice(i, CSS.indexOf('\n}', i)); };
    const clair = bloc(':root {');
    const propre = theme === 'light' ? clair : bloc(`:root[data-theme="${theme}"] {`);
    const val = (b, k) => { const m = b.match(new RegExp(`${k}:\\s*(#[0-9a-fA-F]{3,6})`)); return m && m[1]; };
    const tout = {};
    for (const k of [...Object.keys(TEINTES.clair), '--bg-panel', '--bg-hover']) tout[k] = val(propre, k) || val(clair, k);
    return tout;
}

test('À FOND, LES BORDURES SE VOIENT DANS LES CINQ THÈMES', () => {
    for (const t of THEMES) {
        const j = jetonsDu(t.id);
        assert.ok(rapportDeContraste(j['--border'], j['--bg-panel']) < 1.6,
            `${t.nom} : la bordure d'origine n'est plus la pâle — revoir ce que le curseur corrige`);
        const f = teintesRenforcees(j, 100, t.sombre);
        const bord = rapportDeContraste(f['--border'], j['--bg-panel']);
        const gris = rapportDeContraste(f['--text-muted'], j['--bg-hover']);
        assert.ok(bord >= 7, `${t.nom} : bordure à ${bord.toFixed(2)} sur un panneau, à fond`);
        assert.ok(gris >= 7, `${t.nom} : texte gris à ${gris.toFixed(2)} sur le gris de survol, à fond`);
    }
});

test('LE CURSEUR À « NORMAL » NE TOUCHE À RIEN, ET MONTE SANS À-COUP', () => {
    const j = jetonsDu('light');
    assert.deepEqual(teintesRenforcees(j, 0), {}, 'à zéro, la page doit rester celle d\'origine');
    let avant = 0;
    for (let c = 5; c <= 100; c += 5) {
        const r = rapportDeContraste(teintesRenforcees(j, c)['--border'], j['--bg-panel']);
        assert.ok(r > avant, `le contraste recule au cran ${c}`);
        avant = r;
    }
});

test('LE THÈME SOMBRE FONCE VERS LE BLANC', () => {
    const j = jetonsDu('dark');
    const f = teintesRenforcees(j, 100, true);
    const clarte = (c) => lireCouleur(c).reduce((a, b) => a + b, 0);
    assert.ok(clarte(f['--border']) > clarte(j['--border']), 'en sombre, la bordure s\'est assombrie');
});

test('LES PETITES RÈGLES : crans, mots, mélange, lecture', () => {
    assert.equal(bornerContraste(-4), 0);
    assert.equal(bornerContraste(132), 100);
    assert.equal(bornerContraste('47'), 45);
    assert.equal(motDuContraste(0), 'Normal');
    assert.equal(motDuContraste(100), 'Fort');
    assert.equal(melanger('#000000', '#ffffff', 0.5), '#808080');
    assert.equal(melanger('#fff', 'rgb(0, 0, 0)', 1), '#000000');
    assert.equal(gammaDesFigures(100, false), 1, 'les figures ne foncent que si on le demande');
    assert.equal(gammaDesFigures(0, true), 1);
    assert.ok(gammaDesFigures(100, true) > 2);
    // Une courbe gamma garde le blanc et fonce le gris pâle d'un quadrillage.
    const g = gammaDesFigures(100, true);
    assert.equal(Math.round(255 * (1) ** g), 255);
    assert.ok(Math.round(255 * (0xe2 / 255) ** g) <= 180, 'le gris du quadrillage (226) doit descendre vers 177');
});

test('UN STOCKAGE QUI SE REFUSE REND LES RÉGLAGES D\'ORIGINE', () => {
    const refus = { getItem() { throw new Error('privé'); } };
    assert.deepEqual(lireReglages(refus), { theme: 'light', style: '', aere: false, contraste: 0, figures: false });
    const range = { getItem: (k) => ({ [CLES.theme]: 'ocean', [CLES.contraste]: '60', [CLES.figures]: '1' })[k] ?? null };
    assert.deepEqual(lireReglages(range), { theme: 'ocean', style: '', aere: false, contraste: 60, figures: true });
});

test('LA ROUE EST DANS LA BARRE ET DANS L\'EXERCICE, ET LA PAGE NAÎT FONCÉE', () => {
    const HTML = lire('index.html');
    assert.match(HTML, /id="btn-affichage"[^>]*data-affichage/, 'la roue de la barre du haut a disparu');
    assert.match(HTML, /id="btn-game-affichage"[^>]*\n?[^>]*data-affichage/,
        'la roue de l\'en-tête du jeu a disparu : pendant un exercice, plus rien ne l\'ouvre');
    assert.doesNotMatch(HTML, /id="btn-toggle-theme"|id="btn-toggle-aere"/,
        'l\'ancien bouton de thème est revenu : deux endroits pour la même chose');
    assert.ok(HTML.includes(`localStorage.getItem('${CLES.encre}')`),
        'l\'amorce ne pose plus le contraste : la page s\'affiche pâle puis fonce');
    const APP = sansCommentaires(lire('js/app.js'));
    assert.match(APP, /initAffichage\(\)/, 'app.js ne branche plus la roue');
});

// ── LES STYLES DU PROFESSEUR (remarque 290) ─────────────────────────────────
// Rémy : « il faut que cela ne soit pas imposé […] que ce soit un paramètre mais
// que du côté prof ». L'écran lui-même se mesure avec `tools/stylesDuProf.mjs`.
const PROF = lire('css/styles/prof.css');
const PROF_NU = PROF.replace(/\/\*[\s\S]*?\*\//g, '');
/** Les jetons qu'un style pose sur la page, `--fort-…` rendu à sa valeur. */
const jetonsDuStyle = (id) => {
    const i = PROF_NU.indexOf(`:root[data-style="${id}"] body {`);
    assert.ok(i >= 0, `${id} : pas de jetons dans css/styles/prof.css`);
    const bloc = PROF_NU.slice(i, PROF_NU.indexOf('\n}', i));
    return Object.fromEntries([...bloc.matchAll(/(--[\w-]+):\s*(?:var\(--fort-[\w-]+,\s*)?(#[0-9a-f]{6})\)?;/gi)].map(m => [m[1], m[2]]));
};

test('AUCUN STYLE N\'EST IMPOSÉ : rien au départ, et un nom inconnu ne pose rien', () => {
    assert.equal(ORIGINE.style, '');
    assert.equal(lireReglages(null).style, '');
    const range = (v) => ({ getItem: (c) => (c === CLES.style ? v : null) });
    assert.equal(lireReglages(range('cabane')).style, 'cabane');
    assert.equal(lireReglages(range('un-style-retiré')).style, '');
});

test('LA FEUILLE DES STYLES NE TOUCHE QUE LE PROFESSEUR : toute règle attend `data-style`', () => {
    const regles = PROF_NU.replace(/@font-face\s*\{[^}]*\}/g, '').replace(/@media[^{]*\{/g, '').match(/[^{}]+(?=\{)/g).map(s => s.trim()).filter(Boolean);
    assert.ok(regles.length > 150, `${regles.length} règles lues : le découpage ne lit plus la feuille`);
    // Une virgule DANS une parenthèse ne sépare pas deux sélecteurs.
    const separer = (s) => { const R = ['']; let p = 0; for (const c of s) { if (c === '(' || c === '[') p++; if (c === ')' || c === ']') p--; if (c === ',' && !p) R.push(''); else R[R.length - 1] += c; } return R.map(x => x.trim()); };
    const libres = regles.flatMap(separer).filter(s => !/^(:where\()?:root\[data-style/.test(s));
    assert.deepEqual(libres, [], 'ces règles s\'appliqueraient sans style choisi');
});

test('LE CURSEUR ET LA FEUILLE DISENT LES MÊMES TEINTES, style par style', () => {
    for (const s of STYLES) {
        const j = jetonsDuStyle(s.id);
        assert.deepEqual(Object.keys(s.teintes).sort(), Object.keys(TEINTES.clair).sort(), `${s.nom} : une teinte manque au curseur`);
        for (const [k, v] of Object.entries(s.teintes)) {
            assert.equal(j[k], v, `${s.nom} : ${k} vaut ${j[k]} dans la feuille et ${v} dans js/core/affichage.js`);
            assert.ok(PROF_NU.includes(`${k}: var(--fort-${k.slice(2)}, ${v})`), `${s.nom} : ${k} n'écoute pas le curseur de contraste`);
        }
    }
});

test('ON LIT DANS TOUS LES STYLES : encre, gris, boutons pleins', () => {
    for (const s of STYLES) {
        const j = jetonsDuStyle(s.id);
        const exiger = (a, b, quoi) => { const r = rapportDeContraste(a, b); assert.ok(r >= 4.5, `${s.nom} : ${quoi} à ${r.toFixed(2)}`); };
        for (const f of ['--bg-app', '--bg-panel', '--bg-hover', '--bg-sidebar']) {
            exiger(j['--text-main'], j[f], `le texte sur ${f}`);
            exiger(j['--text-muted'], j[f], `le gris sur ${f}`);
            exiger(j['--primary-texte'], j[f], `la couleur du style sur ${f}`);
        }
        // Des centaines de boutons posent du blanc sur `--primary`.
        exiger('#ffffff', j['--primary'], 'le blanc sur un bouton plein');
        for (const t of ['niv', 'dom', 'sous']) exiger(j[`--tag-${t}-txt`], j[`--tag-${t}-bg`], `l'étiquette ${t}`);
    }
});

test('LES POLICES ET LES DESSINS DE LA FEUILLE EXISTENT', () => {
    const cites = [...new Set([...PROF_NU.matchAll(/url\('?([^'")]+)'?\)/g)].map(m => m[1]).filter(u => !u.startsWith('data:')))];
    assert.ok(cites.length >= 12, `${cites.length} fichiers cités seulement`);
    for (const u of cites) assert.ok(fs.existsSync(new URL(`../css/styles/${u}`, import.meta.url)), `${u} manque`);
});

test('LA FEUILLE SE DEMANDE, ELLE NE SE CHARGE PAS POUR TOUT LE MONDE', () => {
    const page = lire('index.html');
    assert.ok(!/<link[^>]+css\/styles/.test(page), 'un <link> dans la page la ferait télécharger à chaque élève');
    assert.ok(!lire('sw.js').includes('css/styles'), 'le noyau hors ligne la téléchargerait à chaque élève');
    const src = sansCommentaires(lire('js/ui/affichage.js'));
    assert.match(src, /styleEnVigueur = \(r\) => \(enModeProf\(\) \? styleConnu\(r\.style\) : null\)/,
        'le style ne dépend plus du mode professeur');
});

// ── LE CHOIX SUIT LE COMPTE (remarque 291) ──────────────────────────────────
// Rémy : « je ne veux pas perdre le style actuel, mais à choisir et l'utilisateur
// décidera (et il faut que ça se sauvegarde) ».
test('LES HUIT QUE RÉMY GARDE, ET LE SERVEUR LES CONNAÎT TOUS', () => {
    assert.deepEqual(STYLES.map(s => s.id), ['papier', 'cabane', 'cahier', 'epure', 'mac', 'mac-uni', 'geometrie'],
        '« je garde le aujourd\'hui, le A, B, C, E, G, J et un autre G mais sans dégradé »');
    const php = lire('api/index.php').match(/function handleTeacherStyle[\s\S]*?\$connus = \[([^\]]*)\]/);
    assert.ok(php, 'le serveur ne garde plus le style');
    assert.deepEqual([...php[1].matchAll(/'([^']+)'/g)].map(m => m[1]), STYLES.map(s => s.id),
        'un style que le serveur ne connaît pas revient au dessin d\'origine sans rien dire');
    const MISE = lire('css/layout.css');
    for (const s of STYLES) assert.ok(MISE.includes(`.aff-style-vue--${s.id} `), `${s.nom} n'a pas de vignette`);
});

test('« MAC UNI » EST LE MÊME, SANS UN SEUL DÉGRADÉ', () => {
    const fond = (id) => PROF_NU.slice(PROF_NU.indexOf(`:root[data-style="${id}"] body {`)).match(/--ecran:\s*([^;]+);/)[1];
    assert.match(fond('mac'), /gradient/);
    assert.match(fond('mac-uni'), /^#[0-9a-f]{6}$/, 'le fond de « Mac uni » doit être une couleur, pas un dégradé');
    const regles = [...PROF_NU.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => /data-style\^="mac"|data-style="mac-uni"/.test(m[1]));
    assert.ok(regles.length > 60, `${regles.length} règles lues`);
    assert.deepEqual(regles.filter(m => /gradient/.test(m[2])).map(m => m[1].trim()), [], 'un dégradé est resté dans les règles communes');
});

/** Un navigateur et un serveur de papier. */
const poste = (depart = {}) => { const m = { ...depart }; return { m, getItem: (c) => m[c] ?? null, setItem: (c, v) => { m[c] = String(v); }, removeItem: (c) => { delete m[c]; } }; };
const serveur = (styles = {}) => { const s = { styles, coupe: false, demandes: 0 }; s.pour = (qui) => async (route, corps) => { s.demandes++; assert.equal(route, '/teacher/style'); if (s.coupe) return { erreur: 'muet' }; if ('style' in corps) s.styles[qui] = corps.style; return { style: s.styles[qui] || '' }; }; return s; };
const branche = (rangement, s, qui) => styleDuCompte({ rangement, appeler: s.pour(qui), jeton: () => (qui ? { token: `${qui}.signature` } : null) });

test('LE STYLE SE RETROUVE SUR UN AUTRE APPAREIL, ET « AUJOURD\'HUI » AUSSI', async () => {
    const s = serveur(), mac = poste({ [CLES.style]: 'cabane' }), pc = poste();
    assert.equal(await branche(mac, s, 'p1').garder(), true);
    assert.equal(mac.m[CLE_ATTENTE], undefined, 'reçu : plus rien à renvoyer');
    assert.equal(await branche(pc, s, 'p1').relire(), 'cabane');
    assert.equal(pc.m[CLES.style], 'cabane');
    assert.equal(await branche(pc, s, 'p1').relire(), null, 'rien n\'a changé : on ne repose rien');
    mac.removeItem(CLES.style); await branche(mac, s, 'p1').garder();
    assert.equal(await branche(pc, s, 'p1').relire(), '', 'le retour au dessin d\'aujourd\'hui se garde aussi');
});

test('SERVEUR MUET : le choix reste ici, puis part à l\'ouverture suivante', async () => {
    const s = serveur({ p1: 'papier' }), ici = poste({ [CLES.style]: 'epure' });
    s.coupe = true;
    assert.equal(await branche(ici, s, 'p1').garder(), false, 'on ne dit pas « gardé » quand le serveur se tait');
    assert.equal(await branche(ici, s, 'p1').relire(), null);
    assert.equal(ici.m[CLES.style], 'epure', 'un serveur muet n\'efface pas le choix');
    s.coupe = false;
    assert.equal(await branche(ici, s, 'p1').relire(), null);
    assert.equal(s.styles.p1, 'epure', 'le choix en attente gagne sur l\'ancien');
});

test('SUR UN POSTE PARTAGÉ, LE CHOIX DE L\'UN NE PART PAS SUR LE COMPTE DE L\'AUTRE', async () => {
    const s = serveur({ p2: 'cahier' }), salle = poste({ [CLES.style]: 'mac' });
    s.coupe = true; await branche(salle, s, 'p1').garder(); s.coupe = false;
    assert.equal(await branche(salle, s, 'p2').relire(), 'cahier');
    assert.equal(s.styles.p2, 'cahier'); assert.equal(s.styles.p1, undefined);
    assert.equal(await branche(salle, s, 'p3').relire(), '', 'un professeur qui n\'a rien choisi garde le dessin d\'aujourd\'hui');
    const n = s.demandes; assert.equal(await branche(salle, s, '').relire(), null); assert.equal(s.demandes, n, 'sans compte, on ne demande rien');
});

test('LE DERNIER CHOIX GAGNE, même quand une réponse arrive en retard', async () => {
    const ici = poste(); let repondre;
    const c = styleDuCompte({ rangement: ici, jeton: () => ({ token: 'p1.s' }), appeler: (r, corps) => ('style' in corps ? Promise.resolve({ style: corps.style }) : new Promise(ok => { repondre = ok; })) });
    const lecture = c.relire(); ici.setItem(CLES.style, 'geometrie'); await c.garder();
    repondre({ style: 'papier' });
    assert.equal(await lecture, null); assert.equal(ici.m[CLES.style], 'geometrie', 'la réponse partie AVANT le clic l\'aurait effacé');
});

test('LE TIROIR DE GAUCHE SORT D\'UN BLOC, SANS RECOUPER SON TEXTE', () => {
    // Rémy : « quand on cache le tiroir de gauche, l'écriture s'écrase va à la ligne ». Un tiroir dont la LARGEUR s'anime recoupe
    // ses titres à chaque image : une ligne du catalogue passait de 50 à 90 px de haut pendant qu'il se fermait.
    const MISE = sansCommentairesCss(lire('css/layout.css'));
    const ouvert = regleCss(MISE, '#sidebar'), ferme = regleCss(MISE, 'body:not(.mobile-view) #sidebar.collapsed');
    assert.ok(ouvert && ferme, 'le tiroir n\'a plus ses deux règles');
    for (const [ou, regle] of [['ouvert', ouvert], ['fermé', ferme]]) for (const t of regle.match(/transition:[^;]*/g) || []) assert.doesNotMatch(t, /(^|[\s,:])width\b/, `${ou}, le tiroir anime encore sa largeur`);
    assert.doesNotMatch(ferme, /(^|[;{\s])width\s*:/, 'fermé, le tiroir ne doit pas changer de largeur');
    assert.match(ferme, /margin-left:\s*calc\(-1 \* var\(--sidebar-width\)\)/, 'il doit sortir de toute sa largeur');
    assert.match(ferme, /visibility:\s*hidden/, 'fermé, la touche Tab ne doit plus passer dans ses boutons');
});
