// LA MANCHE ARRIVE CHEZ L'ÉLÈVE — où qu'il soit dans l'application.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
// lancer une ligue avec tout le monde ? ». Quand il lance une manche, chaque
// élève en ligne reçoit SON duel. Il ne doit pas avoir à le chercher : il est
// peut-être dans un exercice, sur l'accueil, ou dans son profil.
//
// LE MÊME CHEMIN QUE LE DÉFI (ui/defiUI.js) : le battement de la séance (dix
// secondes, onglet devant l'élève) porte `ligue.manche` — voir
// `ligueMancheDeLEleve` au serveur —, et ce module écoute `seance_distante`.
//
// UN BANDEAU, ET NON UN DUEL QUI S'OUVRE DE LUI-MÊME. Le défi s'impose parce
// qu'il est chronométré pour toute la classe ensemble ; un duel de manche se
// joue quand on est prêt — un élève au milieu d'une question ne doit pas la
// perdre parce que son duel est arrivé. Le bandeau est donc très visible, en
// haut de l'écran, avec « Jouer » ; « Plus tard » le replie jusqu'au duel
// suivant, et « Ma ligue » le garde en tête de page.
//
// LE MODULE DE LA LIGUE (ligueUI.js, qui tire tout le catalogue pour fabriquer
// les questions) n'est chargé qu'au clic : un battement ne doit pas le payer.

import { etatSeance } from '../core/seanceDistante.js';
import { fantomeDe } from '../core/ligue.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ce que l'élève a replié (« Plus tard ») : la clé du duel, jusqu'au suivant. */
let replie = '';
/** La dernière manche vue, pour rafraîchir « Ma ligue » quand elle change. */
let vue = '';
/** Les duels déjà ouverts d'office : on n'en rouvre pas un que l'élève a quitté. */
const ouvertsDOffice = new Set();

export function initLigueMancheUI() {
    document.addEventListener('seance_distante', regarder);
    document.addEventListener('role_change', regarder);
    regarder();
}

/** La phrase du bandeau — la même que la carte en tête de « Ma ligue ». */
export function phraseDeManche(m) {
    if (!m) return '';
    if (m.attente) return `⚔ Manche ${m.numero} : ton adversaire sera le fantôme d'un camarade : il arrive dès qu'un duel est fini`;
    const qui = m.fantome ? fantomeDe(m.adversaire) : m.adversaire;
    return `⚔ Manche ${m.numero} : ton duel contre ${qui} est prêt`;
}

function regarder() {
    const l = etatSeance().ligue;
    const m = l && l.active ? l.manche : null;
    const cle = m ? `${m.id}:${m.duelId || 'attente'}:${m.joue ? 'joue' : ''}` : '';
    // « MA LIGUE » OUVERTE : on la relit, pour que la carte de la manche y
    // paraisse (ou s'efface) sans que l'élève recharge.
    if (cle !== vue) {
        vue = cle;
        const panneau = document.getElementById('ligue-panneau');
        if (panneau && panneau.offsetParent !== null) {
            import('./ligueUI.js').then(x => x.ouvrirMaLigue(panneau)).catch(() => { /* le panneau le dira */ });
        }
    }
    // LE PROFESSEUR A CHOISI QUE LE DUEL S'IMPOSE (« au choix ») : il s'ouvre de
    // lui-même, une fois. L'élève qui le quitte retrouve le bandeau, et le
    // duel n'est pas rouvert à chaque battement.
    if (m && m.imposer && m.duelId && !m.joue && !ouvertsDOffice.has(m.duelId)
        && !document.querySelector('.ligue-voile')) {
        ouvertsDOffice.add(m.duelId);
        const d = document.querySelector('.ligue-banniere');
        if (d) d.remove();
        import('./ligueUI.js').then(x => x.jouerLeDuelDeManche(m.duelId)).catch(() => { /* le bandeau reste */ });
        return;
    }
    const aMontrer = m && !m.joue && (m.attente || m.duelId) && replie !== cle;
    const deja = document.querySelector('.ligue-banniere');
    if (!aMontrer) { if (deja) deja.remove(); return; }
    if (deja && deja.dataset.cle === cle) return;
    if (deja) deja.remove();
    const b = document.createElement('div');
    b.className = `ligue-banniere${m.attente ? ' ligue-banniere--attente' : ''}`;
    b.setAttribute('role', 'status');
    b.dataset.cle = cle;
    b.innerHTML = `<span class="ligue-banniere-dit" data-ligue-banniere-dit>${esc(phraseDeManche(m))}</span>
        ${m.duelId ? `<button type="button" class="ligue-btn ligue-btn--prim" data-ligue-banniere-jouer>Jouer</button>` : ''}
        <button type="button" class="ligue-banniere-plus-tard" data-ligue-banniere-plus-tard aria-label="Plus tard">Plus tard</button>`;
    document.body.appendChild(b);
    b.querySelector('[data-ligue-banniere-plus-tard]').onclick = () => { replie = cle; b.remove(); };
    const jouer = b.querySelector('[data-ligue-banniere-jouer]');
    if (jouer) {
        jouer.onclick = async () => {
            jouer.disabled = true;
            b.remove();
            replie = cle;
            try {
                const x = await import('./ligueUI.js');
                await x.jouerLeDuelDeManche(m.duelId);
            } catch (e) { /* jouerLeDuelDeManche dit déjà ce qui n'a pas marché */ }
        };
    }
}
