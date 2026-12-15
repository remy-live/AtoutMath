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
// TOUT LE RESTE SE JOUE ENTRE ÉLÈVES : il n'y a rien à lancer, rien à arrêter.
// C'est la différence avec le défi et les jeux de classe, et c'est pourquoi la
// ligue a son propre onglet plutôt qu'une carte dans la galerie des jeux.
//
// CE MODULE MONTE SON PANNEAU LUI-MÊME dans la case que `espaceClasses.js` lui
// réserve (`[data-ligue-prof]`), et écoute ses propres boutons : le grand
// répartiteur du direct n'a pas à connaître des crochets qu'il ne sert pas.

import { reglerLaLigue, murDeLaLigue } from '../core/espaceProf.js';
import { exercices as catalogue } from '../data/catalog.js';
import { rangerLesExercicesDuDefi } from '../core/defiListe.js';
import { chercher } from '../core/recherche.js';
import { ficheDe } from './rechercheUI.js';
import { showToast } from './modal.js';
import { DIVISIONS, ecrireCote, ecrireEcart } from '../core/ligue.js';
import { notionConvient, titreDeLaNotion } from './ligueQuestions.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ce qu'on sait de la ligue de chaque classe — pour l'onglet, sans attendre. */
const connu = new Map();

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
            <button type="button" class="ec-pilote-btn ec-pilote-btn--actif" data-ligue-mur
                title="Le mur de la ligue en plein écran, pour le tableau : une colonne par division, et les duels du jour">📺 Projeter le mur</button>
        </div>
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
            return;
        }
        if (t.matches('[data-ligue-notion]')) {
            if (t.checked) choisies.add(t.value); else choisies.delete(t.value);
            el.querySelector('[data-ligue-choisies]').innerHTML = choisiesHtml(choisies);
            await enregistrer({ notions: [...choisies] });
        }
    };
    el.onclick = async (ev) => {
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

function murHtml(r) {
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
        const quoi = f.nul ? `${esc(f.gagnant)} et ${esc(f.perdant)} : nul ${f.bonnesG}–${f.bonnesP}`
            : f.revanche ? `${esc(f.gagnant)} a gagné sa revanche ${f.bonnesG}–${f.bonnesP}`
                : `${esc(f.gagnant)} bat ${esc(f.perdant)} ${f.bonnesG}–${f.bonnesP}`;
        return `<div class="ligue-mur-l"><span>${quoi}</span><span>${f.revanche ? '🔁' : esc(titreDeLaNotion(f.notion))}</span></div>`;
    }).join('');
    return `${col('or')}${col('argent')}${col('bronze')}
        <section class="ligue-mur-col ligue-mur-fil">
            <h3>⚡ Aujourd'hui</h3>
            ${fil || '<p class="ligue-mur-vide">Pas encore de duel aujourd\'hui</p>'}
            ${(r.revues || 0) > 0 ? `<div class="ligue-mur-l ligue-mur-revues"><span>${r.revues} question${r.revues > 1 ? 's' : ''} ratée${r.revues > 1 ? 's' : ''} → revue${r.revues > 1 ? 's' : ''} ✓</span><span></span></div>` : ''}
            ${r.entrainements ? `<div class="ligue-mur-l"><span>${r.entrainements} revanche${r.entrainements > 1 ? 's' : ''} méritée${r.entrainements > 1 ? 's' : ''} à l'entraînement</span><span>💪</span></div>` : ''}
            ${r.pasEncore ? `<p class="ligue-mur-vide">${r.pasEncore} élève${r.pasEncore > 1 ? 's n\'ont' : ' n\'a'} pas encore joué</p>` : ''}
        </section>`;
}
