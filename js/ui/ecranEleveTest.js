// L'ÉCRAN DE L'ÉLÈVE TEST — flottant, plein écran ou fenêtre (remarque 227).
//
// Rémy : « ça peut s'ouvrir en popup ou en plein écran », puis « les deux et en
// plus une sorte d'écran virtuel qui se met au-dessus et qu'on peut
// redimensionner et qui peut rester sur l'écran ».
//
// UN SEUL CŒUR POUR LES TROIS : l'adresse de l'application avec `?eleveTest=`,
// qui range à part (voir core/espaceEleveTest.js) et se connecte comme l'élève
// test de la classe. Le flottant et le plein écran la posent dans un cadre ; la
// fenêtre l'ouvre à côté.
//
// LE FLOTTANT RESTE : il est accroché au corps de la page, hors de l'écran de
// la classe, et survit donc quand on passe au direct, à Préparer ou ailleurs.
// Il se déplace par son bandeau, se redimensionne par son coin, et retient sa
// place et sa taille (`rendreDeplacable`, ui/flottant.js).

import { billetDeLEleveTest } from '../core/espaceProf.js';
import { restaurer, placer, rendreDeplacable, memoriser } from './flottant.js';
import { showToast } from './modal.js';

const CLE = 'atoutmath.ecranEleveTest';
let debrancher = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** L'adresse de l'espace de l'élève test, billet compris (il en sera retiré). */
export function adresseDeLEleveTest(base, b) {
    const u = new URL(base);
    u.search = '';
    u.hash = '';
    u.searchParams.set('eleveTest', b.classId);
    u.searchParams.set('login', b.login);
    u.searchParams.set('code', b.code);
    return u.toString();
}

/** Ferme l'écran flottant ou plein écran, s'il est là. */
export function fermerLEcranDeTest() {
    if (debrancher) { debrancher(); debrancher = null; }
    const el = document.getElementById('evt');
    if (el) el.remove();
}

/**
 * VOIR COMME UN ÉLÈVE DE LA CLASSE.
 *
 * @param {{id:string, name:string}} classe
 * @param {'flottant'|'plein'|'fenetre'} mode
 */
export async function ouvrirLEleveTest(classe, mode = 'flottant') {
    // LA FENÊTRE S'OUVRE TOUT DE SUITE, DANS LE CLIC : ouverte après l'attente
    // du serveur, le navigateur la prendrait pour une fenêtre publicitaire et
    // la bloquerait. On la remplit quand le billet arrive.
    const fen = mode === 'fenetre'
        ? window.open('about:blank', `eleveTest-${classe.id}`, 'width=430,height=860') : null;
    const b = await billetDeLEleveTest(classe.id);
    if (!b || b.erreur || !b.code) {
        if (fen) fen.close();
        showToast(`L'élève test n'a pas pu être préparé : ${(b && b.erreur) || 'le serveur ne répond pas'}`, 'error');
        return null;
    }
    const url = adresseDeLEleveTest(location.href, { classId: classe.id, login: b.login, code: b.code });
    if (mode === 'fenetre') {
        if (fen) fen.location = url;
        else showToast('Le navigateur a bloqué la fenêtre : autorisez-la, ou choisissez « Écran flottant ».', 'error');
        return fen;
    }
    return poserLEcran(classe, url, mode === 'plein');
}

function poserLEcran(classe, url, plein) {
    fermerLEcranDeTest();
    const el = document.createElement('section');
    el.id = 'evt';
    el.className = `evt${plein ? ' evt--plein' : ''}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', `Ce que voit un élève de ${classe.name}`);
    el.innerHTML = `
        <header class="evt-tete">
            <span class="evt-titre">👁 Élève test · ${esc(classe.name)}</span>
            <span class="evt-gestes">
                <button type="button" class="evt-btn" data-evt="recharger" title="Recharger son écran">⟳</button>
                <button type="button" class="evt-btn" data-evt="plein" title="${plein ? 'Revenir à l\'écran flottant' : 'Plein écran'}">${plein ? '⤡' : '⤢'}</button>
                <button type="button" class="evt-btn" data-evt="fenetre" title="Ouvrir dans une fenêtre à part">↗</button>
                <button type="button" class="evt-btn" data-evt="fermer" title="Fermer" aria-label="Fermer">✕</button>
            </span>
        </header>
        <iframe class="evt-cadre" title="L'espace de l'élève test" src="${esc(url)}"></iframe>`;
    document.body.appendChild(el);

    if (!plein) {
        // Un téléphone debout, à droite, par défaut : la place de l'élève.
        restaurer(el, CLE, (x) => placer(x, window.innerWidth - x.offsetWidth - 24, 80));
        const tete = el.querySelector('.evt-tete');
        const sansGlisse = rendreDeplacable(el, tete, CLE);
        // LA TAILLE SE RETIENT AUSSI : `resize: both` change la taille sans
        // événement à soi ; on l'observe.
        const obs = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(() => memoriser(el, CLE)) : null;
        if (obs) obs.observe(el);
        debrancher = () => { sansGlisse(); if (obs) obs.disconnect(); };
    }

    el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-evt]');
        if (!b) return;
        const quoi = b.dataset.evt;
        const cadre = el.querySelector('.evt-cadre');
        if (quoi === 'fermer') fermerLEcranDeTest();
        else if (quoi === 'recharger' && cadre) cadre.contentWindow.location.reload();
        else if (quoi === 'plein') ouvrirLEleveTest(classe, plein ? 'flottant' : 'plein');
        else if (quoi === 'fenetre') { fermerLEcranDeTest(); ouvrirLEleveTest(classe, 'fenetre'); }
    });
    return el;
}
