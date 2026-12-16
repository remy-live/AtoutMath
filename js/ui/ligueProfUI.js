// LA LIGUE DE LA CLASSE, CÔTÉ PROFESSEUR — l'onglet du direct et le mur.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « je sens que les élèves adorent s'affronter, je pense qu'il faut
// creuser là bas ». DEUX GESTES pour lui, et deux seulement :
//
//   · OUVRIR la ligue d'une classe et CHOISIR SES NOTIONS — parmi les exercices
//     que le défi accepte, et qui posent un QCM à quatre propositions (voir
//     `notionConvient`). Une case cochée est gardée tout de suite ;
//   · PROJETER LE MUR — une colonne par division, et ce qui s'est passé
//     aujourd'hui. Rafraîchi toutes les cinq secondes : c'est un écran qu'on
//     laisse au tableau pendant que la classe joue.
//
// AU PREMIER LOT, TOUT LE RESTE SE JOUAIT ENTRE ÉLÈVES : il n'y avait rien à
// lancer, rien à arrêter. LE LOT 2 AJOUTE UN TROISIÈME GESTE, à la demande de
// Rémy — « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
// lancer une ligue avec tout le monde ? » :
//
//   · LANCER UNE MANCHE — le serveur apparie d'un coup les élèves EN LIGNE, et
//     chacun reçoit son duel par son battement (voir ui/ligueMancheUI.js). Le
//     professeur suit « Manche 2 · 9 duels sur 12 joués », et qui n'a pas
//     fini ; il la termine, ou elle se termine seule.
//
// La ligue reste OUVERTE pour des semaines — les défis libres continuent hors
// manche —, et c'est pourquoi elle garde son propre onglet plutôt qu'une carte
// dans la galerie des jeux, qui se lancent et s'arrêtent.
//
// ET UN BOUTON « ▶ Voir en démo » (Rémy : « il y a un mode démo pour
// comprendre ? ») : une classe fictive, qui ne touche ni au serveur ni aux
// vraies classes — voir ui/ligueDemoUI.js.
//
// CE MODULE MONTE SON PANNEAU LUI-MÊME dans la case que `espaceClasses.js` lui
// réserve (`[data-ligue-prof]`), et écoute ses propres boutons : le grand
// répartiteur du direct n'a pas à connaître des crochets qu'il ne sert pas.

import { reglerLaLigue, murDeLaLigue, mancheDeLaLigue } from '../core/espaceProf.js';
import { exercices as catalogue } from '../data/catalog.js';
import { rangerLesExercicesDuDefi } from '../core/defiListe.js';
import { chercher } from '../core/recherche.js';
import { ficheDe } from './rechercheUI.js';
import { showToast } from './modal.js';
import { DIVISIONS, ecrireCote, ecrireEcart, fantomeDe } from '../core/ligue.js';
import { notionConvient, titreDeLaNotion } from './ligueQuestions.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ce qu'on sait de la ligue de chaque classe — pour l'onglet, sans attendre. */
const connu = new Map();
/**
 * LE DUEL S'OUVRE-T-IL DE LUI-MÊME CHEZ LES ÉLÈVES ? Rémy, à « un bandeau, ou
 * le duel qui s'impose comme le défi ? » : « au choix ». Le choix se fait au
 * lancement de chaque manche, et l'on garde le dernier sur ce poste.
 */
let imposerLaManche = (() => { try { return localStorage.getItem('atoutmath.ligue.imposer') === '1'; } catch (e) { return false; } })();

/** « La Ligue · ouverte » — le titre de l'onglet, avec son état. */
export function titreDeLOnglet(classId) {
    const l = connu.get(classId);
    return `La Ligue${l && l.active ? ' <b class="ec-pilote-outil-vif">· ouverte</b>' : ''}`;
}

/** Les exercices proposables, rangés comme ceux du défi : par thème, au niveau de la classe. */
function groupesProposables(niveau) {
    const possibles = catalogue.filter(notionConvient);
    return rangerLesExercicesDuDefi(possibles, { niveau });
}

/**
 * MONTE LE PANNEAU dans `el`. Appelé à chaque dessin de la barre du direct :
 * il redemande les réglages au serveur une fois, puis dessine de mémoire.
 */
export async function monterLaLigueProf(el, { classId, niveau = '' } = {}) {
    if (!el || !classId) return;
    const deja = connu.get(classId);
    if (deja) dessiner(el, classId, niveau, deja);
    else el.innerHTML = '<p class="ec-note">On lit la ligue de cette classe…</p>';
    if (el.dataset.ligueLu === classId) return;
    el.dataset.ligueLu = classId;
    const r = await reglerLaLigue(classId);
    if (!r || r.erreur) {
        el.innerHTML = `<p class="ec-note">${esc((r && r.erreur) || 'La ligue n\'a pas pu se lire.')}</p>`;
        return;
    }
    connu.set(classId, r.ligue);
    if (el.isConnected) dessiner(el, classId, niveau, r.ligue);
    majOnglet(classId);
}

function majOnglet(classId) {
    const o = document.querySelector('.ec-pilote-onglet[data-outil="ligue"]');
    if (o) o.innerHTML = titreDeLOnglet(classId);
}

function dessiner(el, classId, niveau, ligue) {
    const choisies = new Set(ligue.notions || []);
    let recherche = el.querySelector('[data-ligue-cherche]') ? el.querySelector('[data-ligue-cherche]').value : '';
    el.innerHTML = `<div class="ligue-prof">
        <div class="ligue-prof-haut">
            <label class="ec-pilote-case">
                <input type="checkbox" data-ligue-active${ligue.active ? ' checked' : ''}>
                <span>La ligue est ouverte : chaque élève défie des camarades de son niveau</span>
            </label>
            <span class="ligue-prof-boutons">
                <button type="button" class="ec-pilote-btn" data-ligue-demo
                    title="Une classe fictive joue devant vous : Ma ligue, un duel, la correction, une manche. Rien n'est écrit, aucune vraie classe n'est touchée">▶ Voir en démo</button>
                <button type="button" class="ec-pilote-btn ec-pilote-btn--actif" data-ligue-mur
                    title="Le mur de la ligue en plein écran, pour le tableau : une colonne par division, et les duels du jour">📺 Projeter le mur</button>
            </span>
        </div>
        ${ligue.active ? `<div class="ligue-prof-manche" data-ligue-manche="${esc(classId)}">${mancheHtml(manches.get(classId))}</div>` : ''}
        <p class="ec-pilote-dit">Un duel = 5 questions en QCM, les mêmes pour les deux élèves, tirées dans
            les notions cochées. Celui qui perd mérite sa revanche en réussissant 3 questions de suite ;
            chaque erreur revient deux jours plus tard.</p>
        <div class="ligue-prof-choisies" data-ligue-choisies>${choisiesHtml(choisies)}</div>
        <input type="search" class="ec-champ ligue-prof-cherche" data-ligue-cherche
            placeholder="Chercher une notion (relatifs, tables, fractions…)" aria-label="Chercher une notion"
            value="${esc(recherche)}">
        <div class="ligue-prof-liste" data-ligue-liste></div>
    </div>`;
    const liste = el.querySelector('[data-ligue-liste]');
    const peindre = () => {
        const q = (el.querySelector('[data-ligue-cherche]').value || '').trim();
        if (q) {
            const possibles = catalogue.filter(notionConvient);
            const trouves = chercher(possibles.map(ficheDe), q, { max: 14 })
                .map(r => possibles.find(e => e.id === r.fiche.id)).filter(Boolean);
            liste.innerHTML = trouves.length
                ? trouves.map(e => caseHtml(e.id, e.title, choisies)).join('')
                : '<p class="ec-note">Aucune notion en QCM pour ces mots.</p>';
            return;
        }
        liste.innerHTML = groupesProposables(niveau).map(g => `<fieldset class="ligue-prof-groupe">
            <legend>${esc(g.titre)}</legend>
            ${g.exercices.map(e => caseHtml(e.id, e.titre, choisies, e.niveaux)).join('')}
        </fieldset>`).join('');
    };
    peindre();

    const enregistrer = async (changement) => {
        const r = await reglerLaLigue(classId, changement);
        if (!r || r.erreur) {
            showToast((r && r.erreur) || 'La ligue n\'a pas été enregistrée.', 'error', 4000);
            return null;
        }
        connu.set(classId, r.ligue);
        majOnglet(classId);
        return r.ligue;
    };

    el.querySelector('[data-ligue-cherche]').oninput = peindre;
    el.onchange = async (ev) => {
        const t = ev.target;
        if (t.matches('[data-ligue-active]')) {
            // OUVRIR SANS NOTION, C'EST OUVRIR UNE LIGUE OÙ L'ON NE PEUT RIEN
            // JOUER : le premier « Défier » rendrait une erreur à l'élève. On le
            // dit au professeur au lieu de le laisser découvrir en classe.
            if (t.checked && !choisies.size) {
                showToast('Cochez d\'abord au moins une notion : les duels y piochent leurs questions.', 'info', 4500);
                t.checked = false;
                return;
            }
            const l = await enregistrer({ active: t.checked });
            if (l) showToast(l.active ? 'Ligue ouverte : l\'onglet « ⚔ La Ligue » paraît chez les élèves.'
                : 'Ligue fermée.', 'success', 3000);
            // LE BLOC DE LA MANCHE PARAÎT OU DISPARAÎT avec la ligue.
            if (l && el.isConnected) dessiner(el, classId, niveau, l);
            return;
        }
        if (t.matches('[data-ligue-notion]')) {
            if (t.checked) choisies.add(t.value); else choisies.delete(t.value);
            el.querySelector('[data-ligue-choisies]').innerHTML = choisiesHtml(choisies);
            await enregistrer({ notions: [...choisies] });
        }
    };
    if (ligue.active) suivreLaManche(classId);
    el.onclick = async (ev) => {
        if (ev.target.closest('[data-ligue-demo]')) {
            import('./ligueDemoUI.js').then(m => m.ouvrirLaDemoDeLaLigue())
                .catch(() => showToast('La démo n\'a pas pu s\'ouvrir.', 'error', 4000));
            return;
        }
        const geste = ev.target.closest('[data-ligue-lancer], [data-ligue-terminer]');
        if (geste) {
            geste.disabled = true;
            await agirSurLaManche(classId, geste.matches('[data-ligue-lancer]') ? 'lancer' : 'terminer');
            return;
        }
        const caseImposer = ev.target.closest('[data-ligue-imposer]');
        if (caseImposer) {
            imposerLaManche = caseImposer.checked;
            try { localStorage.setItem('atoutmath.ligue.imposer', imposerLaManche ? '1' : '0'); } catch (e) { /* tant pis */ }
            return;
        }
        const ote = ev.target.closest('[data-ligue-ote]');
        if (ote) {
            choisies.delete(ote.dataset.ligueOte);
            el.querySelector('[data-ligue-choisies]').innerHTML = choisiesHtml(choisies);
            const c = liste.querySelector(`[data-ligue-notion][value="${CSS.escape(ote.dataset.ligueOte)}"]`);
            if (c) c.checked = false;
            await enregistrer({ notions: [...choisies] });
            return;
        }
        if (ev.target.closest('[data-ligue-mur]')) ouvrirLeMur(classId);
    };
}

function choisiesHtml(choisies) {
    if (!choisies.size) return '<span class="ec-note">Aucune notion cochée pour l\'instant.</span>';
    return `<span class="ec-note">${choisies.size} notion${choisies.size > 1 ? 's' : ''} :</span> ${[...choisies].map(id =>
        `<button type="button" class="ligue-puce" data-ligue-ote="${esc(id)}" title="Retirer cette notion">${esc(titreDeLaNotion(id))} ✕</button>`).join('')}`;
}

function caseHtml(id, titre, choisies, niveaux = '') {
    return `<label class="ligue-prof-case"><input type="checkbox" data-ligue-notion value="${esc(id)}"${choisies.has(id) ? ' checked' : ''}>
        <span>${esc(titre)}${niveaux ? ` <small>· ${esc(niveaux)}</small>` : ''}</span></label>`;
}

/* ────────────────────────────────────────────────────────── La manche ─── */

/** Ce qu'on sait de la manche de chaque classe : `{ manche, enLigne }`, du serveur. */
const manches = new Map();
let minuteurManche = null;

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const majuscule = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);

/**
 * L'AVANCEMENT SE RELIT TOUTES LES QUATRE SECONDES, tant que le bloc est à
 * l'écran — c'est ce que Rémy regarde pendant que la salle joue. Un seul
 * minuteur, qui s'éteint de lui-même quand le bloc disparaît (autre onglet du
 * direct, autre classe) : le panneau est redessiné souvent, et un minuteur
 * par dessin se serait multiplié.
 */
function suivreLaManche(classId) {
    if (!manches.has(classId)) lireLaManche(classId);
    if (minuteurManche) return;
    minuteurManche = setInterval(() => {
        const bloc = document.querySelector('[data-ligue-manche]');
        if (!bloc || !bloc.isConnected) { clearInterval(minuteurManche); minuteurManche = null; return; }
        if (document.visibilityState !== 'visible') return;
        lireLaManche(bloc.dataset.ligueManche);
    }, 4000);
}

async function lireLaManche(classId, quoi = '') {
    const r = await mancheDeLaLigue(classId, quoi, quoi === 'lancer' && imposerLaManche);
    if (!r || r.erreur) return r;
    manches.set(classId, { manche: r.manche || null, enLigne: Number(r.enLigne) || 0 });
    peindreLaManche(classId);
    return r;
}

function peindreLaManche(classId) {
    const bloc = document.querySelector(`[data-ligue-manche="${CSS.escape(classId)}"]`);
    if (bloc) bloc.innerHTML = mancheHtml(manches.get(classId));
}

async function agirSurLaManche(classId, quoi) {
    const r = await lireLaManche(classId, quoi);
    if (!r || r.erreur) {
        showToast((r && r.erreur) || 'Le serveur n\'a pas répondu.', 'error', 4500);
        peindreLaManche(classId);
        return;
    }
    // UN REFUS N'EST PAS UNE PANNE : « Il faut au moins deux élèves en ligne »
    // se dit tel que le serveur l'a écrit.
    if (r.dit) { showToast(r.dit, 'info', 5000); return; }
    if (quoi === 'lancer' && r.manche) {
        showToast(`Manche ${r.manche.numero} lancée : chaque élève en ligne ${imposerLaManche
            ? 'voit son duel s\'ouvrir' : 'reçoit son duel dans un bandeau'}.`, 'success', 3500);
    } else if (quoi === 'terminer') {
        showToast('Manche terminée : les duels non joués n\'ont rien changé aux cotes.', 'success', 3500);
    }
}

/**
 * LE BLOC DE LA MANCHE — partagé avec la démo, qui le dessine sur sa classe
 * fictive (`o.sansBoutons` : rien n'y part au serveur).
 *
 * @param {{manche:object|null, enLigne:number}|undefined} etat
 */
export function mancheHtml(etat, o = {}) {
    if (!etat) return '<p class="ec-note">On lit la manche…</p>';
    const m = etat.manche;
    const n = etat.enLigne || 0;
    if (!m || !m.enCours) {
        const lancer = o.sansBoutons ? '' : `<button type="button" class="ec-pilote-btn ec-pilote-btn--actif" data-ligue-lancer
            title="Apparie les élèves en ligne par cote proche : chacun reçoit son duel tout de suite">⚔ Lancer ${m ? `la manche ${m.numero + 1}` : 'une manche'}</button>`;
        const choix = o.sansBoutons ? '' : `<label class="ligue-imposer">
                <input type="checkbox" data-ligue-imposer${imposerLaManche ? ' checked' : ''}>
                Ouvrir le duel tout de suite chez les élèves <span class="ec-note">(sinon : un bandeau « Jouer »)</span></label>`;
        return `<div class="ligue-manche-tete">${lancer}${choix}
                <span class="ec-note" data-ligue-en-ligne>${pluriel(n, 'élève')} en ligne : chacun reçoit tout de suite un duel
                contre un camarade de cote proche${n % 2 ? ' ; le nombre est impair, le dernier jouera contre le fantôme d\'un camarade' : ''}.</span>
            </div>
            ${m ? `<p class="ec-note" data-ligue-avancement><b>Manche ${m.numero} terminée</b> · ${pluriel(m.joues, 'duel')} sur ${m.total} joué${m.joues > 1 ? 's' : ''}</p>
                ${duelsDeMancheHtml(m)}` : ''}`;
    }
    const part = m.total ? Math.round((m.joues / m.total) * 100) : 0;
    return `<div class="ligue-manche-tete">
            <b class="ligue-manche-titre" data-ligue-avancement>Manche ${m.numero} · ${pluriel(m.joues, 'duel')} sur ${m.total} joué${m.joues > 1 ? 's' : ''}</b>
            ${o.sansBoutons ? '' : '<button type="button" class="ec-pilote-btn" data-ligue-terminer title="Les duels non joués expirent, sans toucher aux cotes">Terminer la manche</button>'}
        </div>
        <div class="ligue-jauge" role="img" aria-label="${m.joues} duels joués sur ${m.total}"><i style="width:${part}%"></i></div>
        ${(m.pasFini || []).length ? `<p class="ec-note" data-ligue-pas-fini>Pas encore fini : ${m.pasFini.map(esc).join(', ')}</p>` : ''}
        ${m.attente ? `<p class="ec-note" data-ligue-attente>👻 ${esc(m.attente)} attend le fantôme d'un camarade : il arrive dès qu'un duel est fini.</p>` : ''}
        ${duelsDeMancheHtml(m)}`;
}

function duelsDeMancheHtml(m) {
    const l = (m.duels || []).map(d => {
        const qui = d.fantome ? `${esc(d.a)} contre 👻 ${esc(fantomeDe(d.b))}` : `${esc(d.a)} contre ${esc(d.b)}`;
        let ou;
        if (d.statut === 'fini') {
            // LE FANTÔME QUI GAGNE S'ÉCRIT « 👻 » : son nom est déjà sur la ligne,
            // le répéter en entier faisait déborder le cadre.
            ou = d.gagnant ? `<b>${d.gagnant === d.b && d.fantome ? '👻' : esc(d.gagnant)}</b> gagne ${d.bonnesA}–${d.bonnesB}` : `nul ${d.bonnesA}–${d.bonnesB}`;
        } else if (d.statut === 'expire') {
            ou = 'pas joué';
        } else {
            ou = `en cours ${d.aJoue ? '✓' : '…'}${d.fantome ? '' : ` ${d.bJoue ? '✓' : '…'}`}`;
        }
        return `<li class="ligue-manche-duel ligue-manche-duel--${esc(d.statut)}"><span>${qui}</span><span>${ou}</span></li>`;
    }).join('');
    return l ? `<ul class="ligue-manche-duels">${l}</ul>` : '';
}

/* ───────────────────────────────────────────────────────────── Le mur ─── */

/**
 * LE MUR, EN PLEIN ÉCRAN. Une colonne par division — chacune ne montre que les
 * siens : « personne n'est le dernier de la classe, au plus le dernier de son
 * groupe de niveau » (la note des maquettes validées) —, puis « Aujourd'hui ».
 * Prénoms seuls. Rafraîchi toutes les cinq secondes.
 */
export function ouvrirLeMur(classId) {
    document.querySelector('.ligue-mur-voile')?.remove();
    const v = document.createElement('div');
    v.className = 'ligue-mur-voile';
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.setAttribute('aria-label', 'Le mur de la ligue');
    v.innerHTML = `<div class="ligue-mur">
        <div class="ligue-mur-tete"><h2 data-mur-titre>⚔ Ligue de la classe</h2>
            <button type="button" class="ligue-mur-fermer" data-mur-fermer aria-label="Fermer le mur">✕</button></div>
        <div class="ligue-mur-colonnes" data-mur-colonnes><p>On lit la ligue…</p></div>
    </div>`;
    document.body.appendChild(v);
    let vivant = true;
    const clavier = (e) => { if (e.key === 'Escape') fermer(); };
    const fermer = () => {
        vivant = false;
        clearInterval(minuteur);
        document.removeEventListener('keydown', clavier);
        v.remove();
    };
    v.querySelector('[data-mur-fermer]').onclick = fermer;
    document.addEventListener('keydown', clavier);
    const lire = async () => {
        const r = await murDeLaLigue(classId);
        if (!vivant) return;
        if (!r || r.erreur) {
            v.querySelector('[data-mur-colonnes]').innerHTML = `<p>${esc((r && r.erreur) || 'Le mur n\'a pas pu se lire.')}</p>`;
            return;
        }
        v.querySelector('[data-mur-titre]').textContent = `⚔ Au mur de la classe — Ligue de la ${r.classe || ''}`;
        v.querySelector('[data-mur-colonnes]').innerHTML = murHtml(r);
    };
    lire();
    const minuteur = setInterval(lire, 5000);
    return { fermer };
}

/** Le mur entier, en HTML — partagé avec la démo, qui le remplit de sa classe fictive. */
export function murHtml(r) {
    const col = (div) => {
        const l = (r.divisions && r.divisions[div]) || [];
        return `<section class="ligue-mur-col ligue-mur-col--${div}" data-mur-division="${div}">
            <h3>${DIVISIONS[div].blason} ${DIVISIONS[div].nom}</h3>
            ${l.length ? l.map(j => `<div class="ligue-mur-l"><span>${esc(j.prenom)}${j.promu
                ? ' <b class="ligue-mur-monte">▲ promu</b>'
                : (j.ecart > 0 ? ` <b class="ligue-mur-monte">${ecrireEcart(j.ecart)}</b>` : '')}</span>
                <span>${ecrireCote(j.cote)}</span></div>`).join('')
                : '<p class="ligue-mur-vide">Personne pour l\'instant</p>'}
        </section>`;
    };
    const fil = (r.fil || []).map(f => {
        // CONTRE UN FANTÔME : « Emma bat le fantôme de Léo » — Léo n'a rien
        // joué de plus, le mur ne doit pas dire qu'il a perdu.
        const quoi = f.nul ? `${esc(f.gagnant)} et ${f.fantome ? esc(fantomeDe(f.fantome)) : esc(f.perdant)} : nul ${f.bonnesG}–${f.bonnesP}`
            : f.fantome && f.gagneFantome ? `${esc(majuscule(fantomeDe(f.gagnant)))} bat ${esc(f.perdant)} ${f.bonnesG}–${f.bonnesP}`
                : f.fantome ? `${esc(f.gagnant)} bat ${esc(fantomeDe(f.perdant))} ${f.bonnesG}–${f.bonnesP}`
                    : f.revanche ? `${esc(f.gagnant)} a gagné sa revanche ${f.bonnesG}–${f.bonnesP}`
                        : `${esc(f.gagnant)} bat ${esc(f.perdant)} ${f.bonnesG}–${f.bonnesP}`;
        return `<div class="ligue-mur-l"><span>${quoi}</span><span>${f.revanche ? '🔁' : esc(titreDeLaNotion(f.notion))}</span></div>`;
    }).join('');
    return `${mancheAuMurHtml(r.manche)}${col('or')}${col('argent')}${col('bronze')}
        <section class="ligue-mur-col ligue-mur-fil">
            <h3>⚡ Aujourd'hui</h3>
            ${fil || '<p class="ligue-mur-vide">Pas encore de duel aujourd\'hui</p>'}
            ${(r.revues || 0) > 0 ? `<div class="ligue-mur-l ligue-mur-revues"><span>${r.revues} question${r.revues > 1 ? 's' : ''} ratée${r.revues > 1 ? 's' : ''} → revue${r.revues > 1 ? 's' : ''} ✓</span><span></span></div>` : ''}
            ${r.entrainements ? `<div class="ligue-mur-l"><span>${r.entrainements} revanche${r.entrainements > 1 ? 's' : ''} méritée${r.entrainements > 1 ? 's' : ''} à l'entraînement</span><span>💪</span></div>` : ''}
            ${r.pasEncore ? `<p class="ligue-mur-vide">${r.pasEncore} élève${r.pasEncore > 1 ? 's n\'ont' : ' n\'a'} pas encore joué</p>` : ''}
        </section>`;
}

/**
 * LA MANCHE, AU MUR : une bande en tête, sur toute la largeur — « ⚔ Manche 2
 * en cours · 3 duels sur 5 joués », puis chaque résultat à mesure qu'il tombe.
 * C'est ce que la salle regarde pendant qu'elle joue.
 */
function mancheAuMurHtml(m) {
    if (!m) return '';
    const finis = (m.duels || []).filter(d => d.statut === 'fini');
    const enCours = (m.duels || []).filter(d => d.statut === 'ouvert');
    const nom = (d, cote) => (cote === 'b' && d.fantome ? esc(fantomeDe(d.b)) : esc(d[cote]));
    return `<section class="ligue-mur-col ligue-mur-manche" data-mur-manche>
        <h3>⚔ Manche ${m.numero} ${m.enCours ? 'en cours' : 'terminée'} · ${pluriel(m.joues, 'duel')} sur ${m.total} joué${m.joues > 1 ? 's' : ''}</h3>
        <div class="ligue-mur-manche-l">
            ${finis.map(d => {
                const g = d.gagnant === null ? null : (d.gagnant === d.a ? 'a' : 'b');
                const txt = g === null ? `${majuscule(nom(d, 'a'))} et ${nom(d, 'b')} : nul ${d.bonnesA}–${d.bonnesB}`
                    : `${majuscule(g === 'a' ? nom(d, 'a') : nom(d, 'b'))} bat ${g === 'a' ? nom(d, 'b') : nom(d, 'a')} ${Math.max(d.bonnesA, d.bonnesB)}–${Math.min(d.bonnesA, d.bonnesB)}`;
                return `<span class="ligue-mur-resultat">✓ ${txt}</span>`;
            }).join('')}
            ${enCours.map(d => `<span class="ligue-mur-resultat ligue-mur-resultat--attend">⏳ ${nom(d, 'a')} – ${nom(d, 'b')}</span>`).join('')}
            ${m.attente ? `<span class="ligue-mur-resultat ligue-mur-resultat--attend">👻 ${esc(m.attente)} attend un fantôme</span>` : ''}
        </div>
    </section>`;
}
