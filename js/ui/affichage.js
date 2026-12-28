// LA ROUE D'AFFICHAGE — le bouton, le panneau, et la pose des réglages.
//
// Les règles (quelles teintes, jusqu'où, quels mots) sont dans
// `core/affichage.js`. Ici, on les applique à la page et on dessine la roue.
//
// RÉMY : « une petite roue d'option qui permette les couleurs et le contraste
// (avec slide) », pour « les élèves et pour moi aussi ». Elle est donc dans la
// barre du haut, à côté du profil, pour TOUT LE MONDE — le professeur qui
// projette au tableau en a besoin autant que l'élève devant un vieil écran.
//
// ELLE REMPLACE DEUX ENTRÉES DU MENU « … », « Changer de thème » et « Texte plus
// aéré ». Les garder à côté aurait fait deux endroits pour la même chose, et le
// bouton de thème qui défile à l'aveugle était justement ce que la roue répare :
// on voit les cinq couleurs, on touche celle qu'on veut.
//
// LE RÉGLAGE VIT DANS LE NAVIGATEUR, comme le texte aéré avant lui : c'est un
// réglage de POSTE. Le vidéoprojecteur de la salle 12 n'a pas le besoin de la
// tablette de la maison.

import {
    THEMES, STYLES, CLES, ORIGINE, TEINTES, lireReglages, teintesRenforcees,
    gammaDesFigures, motDuContraste, bornerContraste, themeConnu, styleConnu
} from '../core/affichage.js';
import { styleDuCompte } from '../core/styleDuCompte.js';

const racine = () => document.documentElement;

function ecrire(cle, valeur) {
    try { window.localStorage.setItem(cle, valeur); } catch (e) { /* navigation privée */ }
}

/** Le filtre des figures : une courbe gamma, voir `gammaDesFigures`. */
function filtreDesFigures(gamma) {
    let svg = document.getElementById('aff-filtres');
    if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.id = 'aff-filtres';
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('width', '0');
        svg.setAttribute('height', '0');
        svg.style.position = 'absolute';
        svg.innerHTML = `<filter id="aff-figures-fortes" color-interpolation-filters="sRGB">
            <feComponentTransfer>
                <feFuncR type="gamma" exponent="1"/><feFuncG type="gamma" exponent="1"/>
                <feFuncB type="gamma" exponent="1"/>
            </feComponentTransfer></filter>`;
        document.body.appendChild(svg);
    }
    svg.querySelectorAll('feFuncR, feFuncG, feFuncB')
        .forEach(f => f.setAttribute('exponent', String(gamma)));
}

/**
 * LES STYLES DU PROFESSEUR (remarque 290) — et la limite qu'ils ne passent pas.
 *
 * Rémy : « il faut que cela ne soit pas imposé […] que ce soit un paramètre mais
 * que du côté prof ». Un style ne vaut donc QU'EN MODE PROFESSEUR. On ne s'en
 * remet pas à `role_change` : la déconnexion, le changement de classe et la
 * visite guidée retirent `teacher-mode` sans l'annoncer. C'est la classe
 * elle-même qu'on regarde — elle seule décide de ce qui s'affiche.
 */
const enModeProf = () => !!document.body && document.body.classList.contains('teacher-mode');
const styleEnVigueur = (r) => (enModeProf() ? styleConnu(r.style) : null);

/**
 * LA FEUILLE NE SE CHARGE QUE SI ON L'A CHOISIE : 0 octet pour les élèves, et
 * pour le professeur qui garde le dessin d'aujourd'hui. Son numéro de version
 * est celui des autres feuilles, LU dans la page : une septième occurrence de
 * `?v=` serait une de plus à tenir à la main (voir `tools/version.mjs`).
 */
function chargerLesStyles() {
    if (document.getElementById('feuille-styles')) return;
    const modele = document.querySelector('link[rel="stylesheet"][href*="css/base.css"]');
    const version = ((modele && modele.getAttribute('href')) || '').split('?v=')[1];
    const l = document.createElement('link');
    l.id = 'feuille-styles';
    l.rel = 'stylesheet';
    l.href = `css/styles/prof.css${version ? `?v=${version}` : ''}`;
    document.head.appendChild(l);
}

/**
 * POSER LES RÉGLAGES SUR LA PAGE.
 *
 * ON RELIT LE THÈME SANS RÉGLAGE AVANT DE LE FONCER. Les teintes de base sont
 * celles que la feuille de style donne au thème choisi ; si l'on partait de
 * celles qu'on a déjà posées, chaque passage foncerait un peu plus, et le
 * curseur ramené à « Normal » ne rendrait pas la page d'avant.
 */
export function appliquerAffichage(r = lireReglages(window.localStorage)) {
    const el = racine();
    // UN STYLE EST UNE COULEUR DE PLUS, PAS UNE COUCHE PAR-DESSUS : posé sur le
    // thème sombre, il aurait des panneaux clairs et des restes de nuit. On
    // revient donc au clair, sans toucher au thème RANGÉ : il se retrouve dès
    // qu'on quitte le style, ou le mode professeur.
    const style = styleEnVigueur(r);
    const theme = themeConnu(style ? 'light' : r.theme);
    el.setAttribute('data-theme', theme.id);
    if (style) { chargerLesStyles(); el.setAttribute('data-style', style.id); } else el.removeAttribute('data-style');
    if (r.aere) el.setAttribute('data-aere', '1'); else el.removeAttribute('data-aere');

    const jetons = Object.keys(TEINTES.clair);
    jetons.forEach(j => el.style.removeProperty(j));
    const calcule = getComputedStyle(el);
    const bases = Object.fromEntries(jetons.map(j => [j, calcule.getPropertyValue(j).trim()]));
    const posees = teintesRenforcees(bases, r.contraste, theme.sombre);
    for (const [j, v] of Object.entries(posees)) el.style.setProperty(j, v);
    // LE CURSEUR AGIT AUSSI SUR UN STYLE. Le style redonne ses teintes sous la
    // racine, où celles qu'on vient de poser n'arrivent plus : on lui passe les
    // siennes, foncées, sous un nom à part (`--fort-border`…) qu'il lit d'abord.
    const fortes = style ? teintesRenforcees(style.teintes, r.contraste) : {};
    jetons.forEach(j => {
        const nom = j.replace('--', '--fort-');
        if (fortes[j]) el.style.setProperty(nom, fortes[j]); else el.style.removeProperty(nom);
    });
    if (r.contraste) el.setAttribute('data-contraste', String(r.contraste));
    else el.removeAttribute('data-contraste');
    // Pour l'amorce de `index.html` : la page suivante naît déjà foncée.
    // Pas depuis un style : ces teintes seraient celles du clair, sous un thème
    // rangé qui ne l'est peut-être pas.
    if (!style) ecrire(CLES.encre, JSON.stringify({ theme: theme.id, vars: posees }));

    // LES FIGURES NE FONCENT PAS EN THÈME SOMBRE. La courbe garde le blanc
    // blanc et fonce le reste : sur un fond sombre, c'est le trait clair
    // qu'elle assombrirait — le contraire de ce qu'on demande.
    const gamma = theme.sombre ? 1 : gammaDesFigures(r.contraste, r.figures);
    filtreDesFigures(gamma);
    if (gamma > 1) el.setAttribute('data-figures-fortes', '1');
    else el.removeAttribute('data-figures-fortes');
}

/** Le panneau, dessiné à neuf à chaque ouverture : il dit l'état du moment. */
function panneauHtml(r) {
    // « AUTRES RÉGLAGES » N'EST OFFERT QUE DEPUIS LA BARRE DU HAUT. Rémy : « il y
    // a deux roues de paramètres en haut » — la seconde ouvrait les notations
    // (marque des points, signe ×) ; elle est partie, et sa fenêtre s'ouvre
    // d'ici. Pendant un exercice, la roue de l'en-tête ne la propose pas : on
    // n'ouvre pas une fenêtre de réglages par-dessus une question posée.
    const avecLesReglages = !!bouton && bouton.id === 'btn-affichage';
    const style = styleEnVigueur(r);
    const theme = themeConnu(style ? 'light' : r.theme);
    const prise = (t) => !style && t.id === theme.id;
    const pastilles = THEMES.map(t => `
        <button type="button" class="aff-pastille${prise(t) ? ' aff-pastille--choisie' : ''}"
                data-aff-theme="${t.id}" aria-pressed="${prise(t)}">
            <span class="aff-pastille-rond aff-pastille-rond--${t.id}" aria-hidden="true"></span>
            <span class="aff-pastille-nom">${t.nom}</span>
        </button>`).join('');
    // LES STYLES, AU PROFESSEUR SEUL, et depuis la barre du haut : pendant un
    // exercice, la roue ne garde que ce qui aide à lire la question.
    const styles = !(enModeProf() && avecLesReglages) ? '' : `
        <div class="aff-bloc">
            <span class="aff-etiquette">Style de tes écrans</span>
            <div class="aff-styles" role="group" aria-label="Style de tes écrans">
                ${[{ id: '', nom: "Aujourd'hui" }, ...STYLES].map(t => { const ici = (style ? style.id : '') === t.id; return `
                <button type="button" class="aff-pastille${ici ? ' aff-pastille--choisie' : ''}" data-aff-style="${t.id}" aria-pressed="${ici}">
                    <span class="aff-style-vue aff-style-vue--${t.id || 'actuel'}" aria-hidden="true"><i></i><i></i></span>
                    <span class="aff-pastille-nom">${t.nom}</span>
                </button>`; }).join('')}
            </div>
            <span class="aff-note" data-aff-compte>${motDuCompte}</span>
        </div>`;
    return `
        <div class="aff-tete">
            <h2 class="aff-titre" id="aff-titre">Affichage</h2>
            <span class="aff-note">sur cet appareil</span>
        </div>
        <div class="aff-bloc">
            <div class="aff-ligne">
                <label class="aff-etiquette" for="aff-contraste">Contraste</label>
                <span class="aff-note" data-aff-mot>${motDuContraste(r.contraste)}</span>
            </div>
            <input type="range" id="aff-contraste" class="aff-curseur" min="0" max="100" step="5"
                   value="${r.contraste}" aria-describedby="aff-bornes">
            <div class="aff-ligne aff-note" id="aff-bornes"><span>Normal</span><span>Fort</span></div>
        </div>
        <div class="aff-bloc">
            <span class="aff-etiquette">Couleurs</span>
            <div class="aff-pastilles" role="group" aria-label="Couleurs">${pastilles}</div>
            ${style ? '<span class="aff-note">Toucher une couleur quitte le style.</span>' : ''}
        </div>${styles}
        <label class="aff-case">
            <input type="checkbox" id="aff-figures" ${r.figures ? 'checked' : ''}>
            <span><span class="aff-etiquette">Foncer aussi les figures</span>
                <span class="aff-note aff-note--bloc">Triangles, quadrillages, axes : ils suivent le
                curseur. Les jeux à couleurs y perdent un peu de nuances.${theme.sombre
                    ? ' Sans effet en thème sombre.' : ''}</span></span>
        </label>
        <label class="aff-case">
            <input type="checkbox" id="aff-aere" ${r.aere ? 'checked' : ''}>
            <span><span class="aff-etiquette">Texte plus aéré</span>
                <span class="aff-note aff-note--bloc">Plus d'espace entre les lettres et les lignes.</span></span>
        </label>
        <div class="aff-pied">
            ${avecLesReglages ? '<button type="button" class="aff-remettre aff-autres" data-aff-reglages>Points, signe × : autres réglages…</button>' : ''}
            <button type="button" class="aff-remettre" data-aff-remettre>Remettre comme avant</button>
        </div>`;
}

/**
 * OÙ LE STYLE EST GARDÉ — dit sous les vignettes, et vrai à chaque instant. Rémy :
 * « il faut que ça se sauvegarde ». L'en-tête du panneau dit « sur cet appareil »,
 * ce qui reste juste pour tout le reste ; le style, lui, suit le compte.
 */
const COMPTE = {
    oui: 'Pour toi seulement, et gardé avec ton compte.',
    attente: 'Pour toi seulement. Le serveur ne répond pas : ton compte le recevra à la prochaine ouverture.',
    sans: 'Pour toi seulement, sur cet appareil.'
};
let motDuCompte = '';
let compte = null;

function direLeCompte(mot) {
    motDuCompte = mot;
    const n = panneau && panneau.querySelector('[data-aff-compte]');
    if (n) n.textContent = mot;
}

/** Le professeur vient de choisir : on l'envoie à son compte, et l'on dit la suite. */
async function garderLeStyle() {
    if (!compte.connecte()) { direLeCompte(COMPTE.sans); return; }
    direLeCompte(await compte.garder() ? COMPTE.oui : COMPTE.attente);
}

/** Un autre style, choisi sur un autre appareil ? On le pose. */
async function relireLeStyle() {
    if (!enModeProf()) return;
    motDuCompte = compte.connecte() ? COMPTE.oui : COMPTE.sans;
    if (await compte.relire() === null) return;
    appliquerAffichage();
    if (panneau && !panneau.hidden) panneau.innerHTML = panneauHtml(lireReglages(window.localStorage));
}

let panneau = null;
// LA ROUE QUI A OUVERT LE PANNEAU. Il y en a deux — la barre du haut, et
// l'en-tête de l'exercice qui la recouvre pendant qu'on joue — et le panneau se
// pose sous celle qu'on a touchée.
let bouton = null;

function placer() {
    if (!panneau || !bouton) return;
    const b = bouton.getBoundingClientRect();
    // Collé sous la roue, bord droit aligné — et jamais hors de l'écran : sur
    // un téléphone de 360 px, le panneau prend la largeur moins les marges.
    const largeur = Math.min(380, window.innerWidth - 16);
    const droite = Math.max(8, window.innerWidth - b.right);
    panneau.style.width = `${largeur}px`;
    panneau.style.top = `${Math.round(b.bottom + 8)}px`;
    panneau.style.right = `${Math.round(Math.min(droite, window.innerWidth - largeur - 8))}px`;
}

function fermer({ rendreLeFocus = false } = {}) {
    if (!panneau) return;
    panneau.hidden = true;
    document.querySelectorAll('[data-affichage]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (rendreLeFocus && bouton) bouton.focus();
}

function ouvrir(depuis) {
    if (!panneau) return;
    bouton = depuis || bouton;
    panneau.innerHTML = panneauHtml(lireReglages(window.localStorage));
    panneau.hidden = false;
    bouton.setAttribute('aria-expanded', 'true');
    placer();
    const c = panneau.querySelector('#aff-contraste');
    if (c) c.focus();
}

/** Un réglage change : on l'écrit, on l'applique, on redit l'état. */
function changer(cle, valeur) {
    ecrire(cle, valeur);
    const r = lireReglages(window.localStorage);
    appliquerAffichage(r);
    const mot = panneau && panneau.querySelector('[data-aff-mot]');
    if (mot) mot.textContent = motDuContraste(r.contraste);
}

export function initAffichage() {
    compte = styleDuCompte({ rangement: window.localStorage });
    appliquerAffichage();
    relireLeStyle();
    // LE MODE CHANGE, LE STYLE SUIT. On ne recalcule qu'au passage d'un mode à
    // l'autre : `body` change de classe à chaque écran ouvert.
    let prof = enModeProf();
    new MutationObserver(() => {
        if (enModeProf() === prof) return;
        prof = !prof;
        appliquerAffichage();
        relireLeStyle();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const roues = [...document.querySelectorAll('[data-affichage]')];
    if (!roues.length) return;
    bouton = roues[0];

    panneau = document.createElement('div');
    panneau.id = 'affichage-panneau';
    panneau.className = 'aff-panneau';
    panneau.setAttribute('role', 'dialog');
    panneau.setAttribute('aria-labelledby', 'aff-titre');
    panneau.hidden = true;
    document.body.appendChild(panneau);

    roues.forEach(r => r.addEventListener('click', (e) => {
        e.stopPropagation();
        if (panneau.hidden || bouton !== r) ouvrir(r); else fermer();
    }));

    // LE CURSEUR AGIT PENDANT QU'ON LE TIRE, pas au lâcher : c'est en voyant
    // les bordures foncer qu'on sait où s'arrêter.
    panneau.addEventListener('input', (e) => {
        if (e.target.id === 'aff-contraste') {
            changer(CLES.contraste, String(bornerContraste(e.target.value)));
        }
    });
    panneau.addEventListener('change', (e) => {
        if (e.target.id === 'aff-figures') changer(CLES.figures, e.target.checked ? '1' : '0');
        if (e.target.id === 'aff-aere') changer(CLES.aere, e.target.checked ? '1' : '0');
    });
    panneau.addEventListener('click', (e) => {
        const p = e.target.closest('[data-aff-theme]');
        const st = e.target.closest('[data-aff-style]');
        if (st) {
            changer(CLES.style, st.dataset.affStyle);
            garderLeStyle();
            panneau.innerHTML = panneauHtml(lireReglages(window.localStorage));
            const la = panneau.querySelector(`[data-aff-style="${st.dataset.affStyle}"]`);
            if (la) la.focus();
            return;
        }
        if (p) {
            // Une couleur, ou un style : jamais les deux. Garder le style aurait
            // fait un bouton « Océan » qui ne change rien.
            if (enModeProf() && styleConnu(lireReglages(window.localStorage).style)) { ecrire(CLES.style, ''); garderLeStyle(); }
            changer(CLES.theme, p.dataset.affTheme);
            // Redessiné pour que la pastille choisie et la note du thème sombre
            // suivent — en gardant le focus sur la pastille touchée.
            panneau.innerHTML = panneauHtml(lireReglages(window.localStorage));
            const ici = panneau.querySelector(`[data-aff-theme="${p.dataset.affTheme}"]`);
            if (ici) ici.focus();
            return;
        }
        if (e.target.closest('[data-aff-reglages]')) {
            fermer();
            document.dispatchEvent(new CustomEvent('atoutmath:ouvrir-les-reglages'));
            return;
        }
        if (e.target.closest('[data-aff-remettre]')) {
            ecrire(CLES.theme, ORIGINE.theme);
            ecrire(CLES.style, ORIGINE.style);
            if (enModeProf()) garderLeStyle();
            ecrire(CLES.aere, '0');
            ecrire(CLES.contraste, '0');
            ecrire(CLES.figures, '0');
            appliquerAffichage();
            panneau.innerHTML = panneauHtml(lireReglages(window.localStorage));
        }
    });

    // On ferme comme partout ailleurs : un clic à côté, ou Échap.
    document.addEventListener('click', (e) => {
        // LE CHEMIN DU CLIC, ET NON SA CIBLE. Toucher une pastille redessine le
        // panneau : la pastille touchée n'est plus dans la page quand ce
        // gestionnaire-ci la reçoit, `panneau.contains` répond non, et la roue
        // se fermait sous le doigt. Mesuré par `tools/sondeAffichage.mjs`. Le
        // chemin, lui, est figé au moment du clic.
        const chemin = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
        if (!panneau.hidden && !chemin.includes(panneau)
            && !roues.some(r => chemin.includes(r))) fermer();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panneau.hidden) fermer({ rendreLeFocus: true });
    });
    window.addEventListener('resize', placer);
}
