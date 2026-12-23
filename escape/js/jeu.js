// LA SALLE DE SCIENCES, JOUÉE : on choisit son groupe, on fouille, on note, on ouvre.
//
// RIEN NE PART AU SERVEUR, et rien ne se garde à l'écran. Rémy : « les élèves
// notent les indices au fur et à mesure » — sur une FEUILLE. Un indice refermé a
// disparu ; s'il n'est pas noté, il faut y retourner. C'est toute la mécanique :
// un bouton « garder » à portée de doigt la supprimerait.
//
// LE CARNET À L'ÉCRAN EXISTE POUR L'ÉLÈVE QUI NE PEUT PAS ÉCRIRE, et il ne se
// montre pas à la classe : il s'ouvre par l'adresse (`?carnet`), que le professeur
// donne à cet élève-là.

import { enigmeDe, messageDuCode, coupsDePouce, lecteurDe, ROLES, NOMBRE_DE_GROUPES } from './enigme.js?e=2';
import { scene, indices } from './salle.js?e=2';

const CLE = 'escape-sciences';
const ATTENTE_DU_POUCE = 4 * 60 * 1000;   // quatre minutes sans rien ouvrir
const BLOCAGE = 20 * 1000;                // après trois codes faux de suite
const demande = (mot) => new URLSearchParams(location.search).has(mot);
const CARNET = demande('carnet');
// JOUER SEUL S'OUVRE PAR L'ADRESSE, comme le carnet : proposé à l'écran, ce serait
// la façon la plus rapide de se passer de son équipe.
const SEUL = demande('seul') || !!globalThis.ESCAPE_ESSAI;

const app = document.getElementById('app');
const lire = () => { try { return JSON.parse(sessionStorage.getItem(CLE)); } catch { return null; } };
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(P)); } catch { /* navigation privée : on joue sans filet */ } };

let P = null;            // la partie : ce qui survit à un rechargement
let e = null;            // l'énigme du groupe
let I = null;            // ses dix indices
let ouvert = null;       // ce qu'on regarde de près
let saisie = '';
let dit = '';
let veille = 0;
let choix = { groupe: 0, roles: [] };   // l'entrée, en deux temps

const neuve = (groupe, roles) => ({ groupe, roles, debut: Date.now(), fin: 0, vus: [], lus: 0, tiroir: false, porte: false, faux: 0, suite: { tiroir: 0, porte: 0 }, bloque: { tiroir: 0, porte: 0 }, avance: Date.now(), pouces: { ferme: 0, ouvert: 0 }, notes: [] });
const charger = (partie) => { P = partie; e = enigmeDe(P.groupe); I = indices(e); };

const seul = () => P.roles.length === 3;
const peutLire = (objet) => P.roles.includes(lecteurDe(objet));
const nomDuLecteur = (objet) => `l'élève ${lecteurDe(objet)}`;
const quiJeSuis = () => (seul() ? `Salle ${P.groupe}.` : `Groupe ${P.groupe}, élève ${P.roles.join(' et ')}.`);

// ─── Les écrans ──────────────────────────────────────────────────────────────
function roles(message = '') {
    app.innerHTML = `<main class="cote porte-entree"><h1>Groupe ${choix.groupe}</h1>
        <p><b>Quel élève es-tu ?</b> Chacun prend un numéro différent. Chacun de vous verra des choses que les autres ne peuvent pas lire.</p>
        <div class="groupes trois">${[1, 2, 3].map((r) => `<button id="r-${r}" type="button" class="b" data-role="${r}" aria-pressed="${choix.roles.includes(r)}">${r}</button>`).join('')}</div>
        <p>Vous n'êtes que deux ? L'un de vous touche deux numéros.</p><p class="dit" role="status">${message}</p>
        <div class="outils"><button id="retour" type="button" class="b" data-retour>Retour</button><button id="entrer" type="button" class="b p" data-entrer ${choix.roles.length ? '' : 'disabled'}>Entrer dans la salle</button></div>
        ${SEUL ? '<button id="seul" type="button" class="b" data-seul>Jouer seul, tout voir</button>' : ''}</main>`;
}

function entree() {
    app.innerHTML = `<main class="cote porte-entree"><h1>La salle de sciences</h1>
        <p>Vendredi soir, le collège est fermé, et la porte demande un code. Tout ce qu'il faut pour le trouver est dans la salle.</p>
        <p><b>Prenez ${SEUL && !globalThis.ESCAPE_ESSAI ? 'votre feuille d\'enquête' : 'votre feuille d\'équipe'} et un crayon.</b> Quel est votre numéro${SEUL && !globalThis.ESCAPE_ESSAI ? ' de salle' : ' de groupe'} ?</p>
        <div class="groupes">${Array.from({ length: NOMBRE_DE_GROUPES }, (_, i) => `<button id="g-${i + 1}" type="button" class="b" data-groupe="${i + 1}">${i + 1}</button>`).join('')}</div></main>`;
}

const poucesDonnes = () => coupsDePouce(e, P.tiroir).slice(0, P.tiroir ? P.pouces.ouvert : P.pouces.ferme);
const pouceEnReste = () => poucesDonnes().length < coupsDePouce(e, P.tiroir).length;
const pouceDispo = () => !P.porte && pouceEnReste() && Date.now() - P.avance >= ATTENTE_DU_POUCE;

function salle() {
    const n = Object.keys(I).filter(peutLire).length;
    const v = P.notes.length;              // LU, et non touché : un tiroir fermé n'apprend rien
    const total = Object.keys(I).length;
    const donnes = poucesDonnes();
    app.innerHTML = `<header class="cote"><div class="haut"><h1>La salle de sciences</h1><p><span class="grp">${quiJeSuis()}</span> ${seul() ? 'Touche les objets pour les regarder de près, et note ce que tu lis : un indice refermé ne reste nulle part.' : 'Touche les objets. Ce que tu peux lire, écris-le sur la feuille d\'équipe : les autres en ont besoin.'}</p></div></header>
        <main class="cote"><div class="salle" id="salle">${scene(e, P)}</div>
        <div class="barre"><p><span aria-live="polite">${v ? `${v} objet${v > 1 ? 's' : ''} lu${v > 1 ? 's' : ''} sur ${n}.` : seul() ? `${n} objets à lire.` : `Sur les ${total} objets, tu peux en lire ${n}.`} Tout ne sert pas.</span> <span class="glisse">Fais glisser la salle pour tout voir.</span></p>
        <div class="outils"><button id="pouce" type="button" class="b p" data-pouce ${pouceDispo() ? '' : 'hidden'}>Un coup de pouce</button><button id="sortir" type="button" class="b" data-voir="quitter">Changer</button></div></div>
        ${donnes.length && !P.porte ? `<div class="pouces"><h2>Coup${donnes.length > 1 ? 's' : ''} de pouce</h2><ol>${donnes.map((x) => `<li>${x}</li>`).join('')}</ol></div>` : ''}
        ${CARNET ? `<div class="carnet"><h2>Mon carnet</h2>${P.notes.length ? `<ul>${P.notes.map((x) => `<li>${I[x].note}</li>`).join('')}</ul>` : '<p>Les indices que tu regardes se rangent ici.</p>'}</div>` : ''}</main><div id="voile"></div>`;
}

const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Effacer', '0', 'Ouvrir'];
function serrure(id) {
    const nb = e[id].length;
    const reste = Math.ceil((P.bloque[id] - Date.now()) / 1000);
    return `<div class="serrure"><div class="chiffres">${Array.from({ length: nb }, (_, i) => `<span>${saisie[i] || ''}</span>`).join('')}</div>
        <p class="dit" role="status">${reste > 0 ? `Le cadenas se bloque encore ${reste} s. Relis tes notes.` : dit}</p>
        <div class="touches">${TOUCHES.map((t) => `<button id="t-${t}" type="button" class="b ${t === 'Ouvrir' ? 'p' : ''}" data-t="${t}" ${reste > 0 || (t === 'Ouvrir' && saisie.length < nb) ? 'disabled' : ''}${t.length > 1 ? ' style="font-size:16px"' : ''}>${t}</button>`).join('')}</div></div>`;
}

const FERMER = (mot) => `<button id="fermer" type="button" class="b" data-fermer>${mot}</button>`;
function contenu() {
    if (ouvert === 'fini') {
        const s = Math.round((P.fin - P.debut) / 1000);
        return `<div class="fin"><h2>La porte s'ouvre !</h2><p>Il fallait bien ${e.porte} minutes.</p>
            <dl><dt>Temps</dt><dd>${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s</dd><dt>Indices ouverts</dt><dd>${P.lus}</dd><dt>Codes faux</dt><dd>${P.faux}</dd><dt>Coups de pouce</dt><dd>${P.pouces.ferme + P.pouces.ouvert}</dd></dl>
            <p><b>${seul() ? 'Recopie ces quatre nombres en bas de ta feuille, puis montre-la à ton professeur.' : 'Ouvrez aussi la porte des autres tablettes, puis recopiez ces nombres en bas de la feuille d\'équipe.'}</b></p><button id="fermer" type="button" class="b p" data-fermer>Fermer</button></div>`;
    }
    if (ouvert === 'quitter') return `<div class="fin"><h2>Changer de groupe ou d'élève ?</h2><p>Le tiroir et la porte se referment, et le jeu recommence avec d'autres nombres.</p><button type="button" class="b p" data-quitter>Changer</button>${FERMER('Rester ici')}</div>`;
    if (ouvert === 'tiroir' && !P.tiroir) return `<h2>Le tiroir du bureau</h2>${serrure('tiroir')}${FERMER('Reculer')}`;
    if (!peutLire(ouvert)) {
        const quoi = ouvert === 'porte' ? 'Le mot du gardien est écrit trop petit pour toi.' : ouvert === 'tiroir' ? 'Il y a une fiche, écrite trop petit pour toi.' : 'D\'où tu es, tu ne peux rien lire.';
        return `<h2>${I[ouvert].nom}</h2><div class="papier"><p class="grand">${quoi}<br><b>Seul ${nomDuLecteur(ouvert)} peut lire ça.</b></p></div>${ouvert === 'porte' && !P.porte ? serrure('porte') : ''}${FERMER('Reculer')}`;
    }
    return `<h2>${I[ouvert].nom}</h2>${I[ouvert].h}${ouvert === 'porte' && !P.porte ? serrure('porte') : ''}${FERMER(ouvert === 'porte' ? 'Reculer' : 'Refermer')}`;
}

function dePres() {
    clearTimeout(veille);
    const voile = document.getElementById('voile');
    if (!ouvert) { voile.innerHTML = ''; return; }
    const avant = document.activeElement ? document.activeElement.id : '';
    voile.innerHTML = `<div class="voile"><div class="vue" role="dialog" aria-modal="true" aria-label="${I[ouvert] ? I[ouvert].nom : 'La salle de sciences'}">${contenu()}</div></div>`;
    const cible = avant.startsWith('t-') && document.getElementById(avant);
    (cible && !cible.disabled ? cible : document.getElementById('fermer')).focus({ preventScroll: true });
    // Le compte à rebours d'un cadenas bloqué : la seule chose qui bouge toute seule.
    if ((P.bloque[ouvert] || 0) > Date.now()) veille = setTimeout(dePres, 500);
}

// ─── Les gestes ──────────────────────────────────────────────────────────────
function noter(id) { if (!P.notes.includes(id)) P.notes.push(id); }

function regarder(id) {
    // LA PORTE OUVERTE REDONNE LE BILAN : l'élève qui l'a fermé trop vite n'a pas
    // encore recopié ses quatre nombres.
    if (id === 'porte' && P.porte) { ouvert = 'fini'; dePres(); return; }
    ouvert = id; saisie = ''; dit = '';
    if (I[id]) {
        if (!P.vus.includes(id)) P.vus.push(id);
        // Un objet qu'on ne peut pas lire ne compte pas comme un indice ouvert.
        if (peutLire(id) && (id !== 'tiroir' || P.tiroir)) { P.lus++; noter(id); }
        garder();
        // LA SALLE GLISSE AU TÉLÉPHONE : la redessiner la ramènerait au début.
        const x = document.getElementById('salle').scrollLeft;
        salle();
        document.getElementById('salle').scrollLeft = x;
    }
    dePres();
}

function fermer() {
    const id = ouvert === 'fini' ? 'porte' : ouvert;
    ouvert = null;
    dePres();
    const objet = document.querySelector(`[data-o="${id}"]`);
    if (objet) objet.focus({ preventScroll: true });
}

function essayer() {
    const id = ouvert;
    if (saisie === e[id]) {
        P[id] = true;
        P.avance = Date.now();
        if (id === 'porte') { P.fin = Date.now(); ouvert = 'fini'; } else if (peutLire('tiroir')) { P.lus++; noter('tiroir'); }
        const x = document.getElementById('salle').scrollLeft;
        salle();
        document.getElementById('salle').scrollLeft = x;
    } else {
        P.faux++;
        dit = messageDuCode(e, id, saisie);
        // TROIS CODES FAUX ET LE CADENAS SE REPOSE : sans ça, quatre-vingt-dix
        // essais ouvrent le tiroir plus vite que les deux indices.
        if (++P.suite[id] % 3 === 0) P.bloque[id] = Date.now() + BLOCAGE;
    }
    saisie = '';
    garder();
}

function touche(t) {
    if (!['tiroir', 'porte'].includes(ouvert) || P[ouvert] || P.bloque[ouvert] > Date.now()) return;
    if (t === 'Effacer') saisie = saisie.slice(0, -1);
    else if (t === 'Ouvrir') { if (saisie.length === e[ouvert].length) essayer(); } else if (saisie.length < e[ouvert].length) { saisie += t; dit = ''; }
    dePres();
}

function commencer(r) { charger(neuve(choix.groupe, r)); garder(); salle(); window.scrollTo(0, 0); }

app.addEventListener('click', (ev) => {
    const b = ev.target.closest('button,[data-o]');
    if (!b) { if (ev.target.classList.contains('voile') && ouvert !== 'fini') fermer(); return; }
    const d = b.dataset;
    if (d.groupe) {
        choix = { groupe: Number(d.groupe), roles: [] };
        if (SEUL && !globalThis.ESCAPE_ESSAI) commencer([1, 2, 3]); else roles();
    } else if (d.role) {
        const r = Number(d.role);
        const deja = choix.roles.includes(r);
        const trois = !deja && choix.roles.length === 2;
        if (!trois) choix.roles = deja ? choix.roles.filter((x) => x !== r) : [...choix.roles, r].sort();
        roles(trois ? 'Deux numéros au plus. Pour jouer seul, demande à ton professeur.' : '');
        document.getElementById(`r-${r}`).focus({ preventScroll: true });
    } else if (d.entrer !== undefined) commencer(choix.roles);
    else if (d.seul !== undefined) commencer([1, 2, 3]);
    else if (d.retour !== undefined) entree();
    else if (d.t) touche(d.t);
    else if (d.fermer !== undefined) fermer();
    else if (d.o) regarder(d.o);
    else if (d.voir) { ouvert = d.voir; dePres(); }
    else if (d.quitter !== undefined) { ouvert = null; P = null; try { sessionStorage.removeItem(CLE); } catch { /* rien à effacer */ } entree(); }
    else if (d.pouce !== undefined) { P.pouces[P.tiroir ? 'ouvert' : 'ferme']++; P.avance = Date.now(); garder(); salle(); }
});
document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && ouvert) { fermer(); return; }
    const a = document.activeElement;
    if ((ev.key === 'Enter' || ev.key === ' ') && a && a.dataset && a.dataset.o && !ouvert) { ev.preventDefault(); regarder(a.dataset.o); return; }
    if (!ouvert || !P) return;
    if (/^\d$/.test(ev.key)) touche(ev.key);
    else if (ev.key === 'Backspace') touche('Effacer');
    else if (ev.key === 'Enter' && a && a.id !== 'fermer' && a.id.startsWith('t-') === false) touche('Ouvrir');
});
// Le coup de pouce apparaît tout seul après quatre minutes sans rien ouvrir. On ne
// redessine pas la salle pour autant : on montre le bouton.
setInterval(() => { const b = document.getElementById('pouce'); if (b && P && b.hidden && pouceDispo()) b.hidden = false; }, 5000);

const reprise = lire();
if (reprise && Array.isArray(reprise.roles) && reprise.roles.every((r) => ROLES[r]) && reprise.groupe >= 1 && reprise.groupe <= NOMBRE_DE_GROUPES) { charger(reprise); salle(); } else entree();
