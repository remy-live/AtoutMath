// LA PORTE D'ENTRÉE : élève, essai seul, professeur, ou classe fictive.
//
// L'adresse dit où l'on est (`#KXRT`, `#solo`, `#prof`, `#demo`) : le QR code du
// professeur ouvre donc directement sa partie, et recharger la page n'éjecte
// personne.

import { appeler } from './reseau.js?e=1';
import { monterSolo, choixDuProbleme } from './solo.js?e=1';
import { monterEleve } from './eleve.js?e=1';
import { monterProf } from './prof.js?e=1';
import { sourceClasse, sourceFictive } from './sources.js?e=1';
import { ech } from './jeu.js?e=1';

const app = document.getElementById('app');
// La page d'essai envoyée à Rémy tient en un seul fichier, sans serveur : elle
// n'offre alors que ce qu'elle sait faire (tools/paquetEquipe.mjs pose ce drapeau).
const SANS_SERVEUR = !!globalThis.EQUIPE_SANS_SERVEUR;
let ecran = null;
let message = '';

const entete = (titre, sous, boutons = '') => `<header class="bandeau cote"><div><h1>${ech(titre)}</h1>${boutons}${sous ? `<p>${ech(sous)}</p>` : ''}</div></header>`;

const CLE = 'equipe-prof';
const partieDuProf = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
const garder = (v) => { try { if (v) localStorage.setItem(CLE, JSON.stringify(v)); else localStorage.removeItem(CLE); } catch { /* navigation privée */ } };

function aller(ou) {
    if (location.hash.slice(1) === ou) router(); else location.hash = ou;
}
function retour(net, texte = '') { message = texte; aller(''); }

function accueil() {
    if (SANS_SERVEUR) {
        app.innerHTML = `${entete('Problèmes en équipe', 'Chacun n\'a qu\'un morceau des informations. À trois, il faut poser les bonnes cartes, proposer un calcul et se mettre d\'accord. Personne n\'écrit de message.')}
            <main class="cote"><div><div class="deux"><div><h2>Jouer, côté élève</h2><p style="margin-bottom:12px">Choisissez un problème. Vos deux équipiers sont joués par l'ordinateur, et se trompent parfois.</p>${choixDuProbleme(undefined, 'data-aller', 'solo-')}</div>
            <div class="pan"><h2 style="margin:0">Côté professeur</h2><p>Une classe fictive joue toute seule. Faites les équipes, lancez la partie, et faites signe à celui qui dort.</p><button type="button" class="b p g2" data-aller="demo">Voir une classe jouer</button></div></div>
            <p class="pied">Page d'essai. Pour jouer avec de vrais élèves, il faut poser le dossier « equipe » sur le site.</p></div></main>`;
        return;
    }
    const mienne = partieDuProf();
    app.innerHTML = `${entete('Problèmes en équipe', 'Chacun n\'a qu\'un morceau des informations. À trois, il faut poser les bonnes cartes, proposer un calcul et se mettre d\'accord. Personne n\'écrit de message.')}
        <main class="cote"><div>${message ? `<p class="stop" role="alert">${ech(message)}</p>` : ''}<div class="deux">
        <form class="pan entree" data-rejoindre style="max-width:none"><h2 style="margin:0">Je suis élève</h2>
            <label>Le code de la partie<input id="a-code" class="lettres" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
            <button class="b p g2">Rejoindre</button></form>
        <div class="reg"><div class="pan"><h2 style="margin:0">Essayer seul</h2><p>Les cinq problèmes, avec deux équipiers joués par l'ordinateur.</p><button type="button" class="b" data-aller="solo">Choisir un problème</button></div>
        <div class="pan"><h2 style="margin:0">Je suis professeur</h2>${mienne ? `<button type="button" class="b p" data-aller="prof">Reprendre la partie ${ech(mienne.code)}</button>` : ''}<button type="button" class="b ${mienne ? '' : 'p'}" data-creer>Faire jouer ma classe</button><button type="button" class="b" data-aller="demo">Voir avec une classe fictive</button><p class="erreur" role="alert" id="a-err"></p></div></div>
        </div></div></main>`;
    message = '';
}

async function creer() {
    const err = document.getElementById('a-err');
    try {
        const r = await appeler('creer');
        garder(r);
        aller('prof');
    } catch (e) { if (err) err.textContent = e.message; }
}

function router() {
    if (ecran) { ecran.detruire(); ecran = null; }
    app.innerHTML = '';
    window.scrollTo(0, 0);
    const ou = decodeURIComponent(location.hash.slice(1));
    const outils = { entete, retour, oublier: () => garder(null) };
    if (/^solo(-|$)/.test(ou)) ecran = monterSolo(app, { ...outils, pb: ou.slice(5) });
    else if (ou === 'demo') ecran = monterProf(app, sourceFictive(15), outils);
    else if (ou === 'prof' && partieDuProf()) ecran = monterProf(app, sourceClasse(partieDuProf()), outils);
    else if (/^[a-z]{4}$/i.test(ou) && ou !== 'prof') ecran = monterEleve(app, { code: ou.toUpperCase(), ...outils });
    else accueil();
}

app.addEventListener('click', (ev) => {
    const e = ev.target.closest('[data-aller],[data-creer]');
    if (!e || ecran) return;
    if (e.dataset.aller) aller(e.dataset.aller); else creer();
});
app.addEventListener('submit', (ev) => {
    if (ecran || !ev.target.closest('[data-rejoindre]')) return;
    ev.preventDefault();
    aller(ev.target.code.value.trim().toUpperCase());
});
window.addEventListener('hashchange', router);
router();
