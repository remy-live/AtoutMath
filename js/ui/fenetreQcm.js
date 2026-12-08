// LA FENÊTRE DU QCM DU PROFESSEUR — ses QCM, et l'atelier où on les compose.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 95 : « générer FACILEMENT un qcm ». Le lot 1 l'avait pris au
// pied de la lettre : une zone de texte où l'on colle un document. Remarque
// 102, devant la capture : « parce que là c'est léger quand même... ». Elle
// avait raison sur trois points mesurés — écrire y demandait d'apprendre une
// syntaxe ; la consigne finissait pile où le titre commence (0 px d'écart),
// si bien que l'anneau du champ, posé dessus à l'ouverture, en masquait la
// dernière ligne ; et au téléphone le bouton d'enregistrement était à 986 px
// dans un écran de 844.
//
// LA FENÊTRE A DEUX VUES :
//   · « Mes QCM » — l'accueil quand on en a déjà : chaque QCM avec ce qu'on
//     peut en faire (l'ajouter à la séance, le modifier, le dupliquer, le
//     retirer) et ce qu'il porte (questions, copies rendues, date) ;
//   · « Composer » — une CARTE PAR QUESTION, une case « bonne réponse » par
//     proposition, le « pourquoi » d'un leurre juste à côté de lui. À droite,
//     trois façons d'ajouter des questions sans les taper : coller une liste
//     (l'ancien geste, gardé), reprendre une de « Mes questions », en tirer du
//     catalogue — figées. Le pied reste visible : réglages, état, enregistrer.
//
// Le modèle est dans core/qcm.js (sans DOM, éprouvé sous Node) ; ce fichier
// ne fait que le dessiner et le brancher.

import { showModal, showToast, showConfirm } from './modal.js';
import { auServeur } from '../core/espaceProf.js';
import {
    lireUneListe, plusieursBonnes, lettreDe, questionVide, problemesDeLaQuestion, etatDuQcm,
    questionsAEnregistrer, deplacer, dupliquerQuestion, signatureDe,
    questionVierge, MAX_PROPOSITIONS, MAX_QUESTIONS, reglagesNeufs, reglagesDuQcm, avertissementDeLaQuestion,
    CHRONO_MAX, chronoValide
} from '../core/qcm.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import { TAGS } from '../data/tags.js';
import { lireLeCalcul, remplirAvecLeCalcul } from '../core/qcmLeurres.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const montre = (s) => afficherEnColonnes(String(s ?? ''));
/** « sans chrono », « 30 s », « 1 min 30 ». */
// ESPACES INSÉCABLES : « 1 min 30 » se coupait en bout de ligne du résumé,
// « 1 min » d'un côté et « 30 par question » de l'autre (vu au téléphone).
const dureeDe = (s) => (!s ? 'sans chrono' : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}` : ''}`);

const EXEMPLE = `1. Combien font 3/4 + 1/4 ?
A. 1 *
B. 4/8 // tu as additionné les dénominateurs
C. 3/16
Explication : le dénominateur reste 4.

2. Quels nombres sont pairs ?
A. 12
B. 7
C. 30
Réponses : A, C`;

const MONTRER = {
    pourquoi: 'la bonne réponse et le pourquoi',
    bonne: 'la bonne réponse',
    rien: 'seulement juste ou faux'
};
const PENALITE = { 0: 'une faute ne coûte rien', 0.5: 'une faute coûte la moitié de la question',
    1: 'une faute coûte toute la question' };

const STYLE = `<style>
    /* UNE SEULE COLONNE, BORNÉE À LA PLACE QU'ON A : sans minmax(0, 1fr), la
       base de 220 px du titre élargissait toute la grille au téléphone
       (332 px de contenu dans 300, mesuré à 360 px) et rognait la droite. */
    .qf { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; color: var(--text-main); }
    .qf-note { font-size: .86rem; color: var(--text-muted); margin: 0; line-height: 1.45; }
    .qf-note--chrono { flex: 1 1 100%; }
    .qf-chrono-champ { display: inline-flex; align-items: center; gap: 4px; }
    .qf-champ.qf-secondes { width: 6.5em; }
    .qf-chrono-dit { font-size: .85rem; color: var(--text-muted); }

    /* ── LA VUE « MES QCM » ── */
    .qf-accueil { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; justify-content: space-between; }
    .qf-accueil .qf-note { flex: 1 1 320px; }
    .qf-mes { display: grid; gap: 10px; }
    .qf-ligne { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 8px 16px;
        padding: 12px 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--bg-app); }
    .qf-ligne-titre { font-weight: 750; overflow-wrap: anywhere; }
    .qf-ligne-dit { display: block; font-size: .84rem; color: var(--text-muted); margin-top: 2px; }
    .qf-ligne-actions { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
    .qf-ligne-actions .ec-bouton { padding: 7px 12px; }
    @media (max-width: 640px) {
        .qf-ligne { grid-template-columns: 1fr; }
        .qf-ligne-actions { justify-content: flex-start; }
    }

    /* ── LA VUE « COMPOSER » ── */
    .qf-barre { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .qf-titre { flex: 1 1 220px; min-width: 0; font: inherit; font-size: 1.08rem; font-weight: 700;
        padding: 10px 14px; border-radius: 10px; border: 1.5px solid var(--border);
        background: var(--bg-panel); color: var(--text-main); }
    .qf-titre:focus { border-color: var(--primary); outline: none; }
    .qf-bascule { display: inline-flex; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .qf-bascule button { font: inherit; font-size: .86rem; font-weight: 700; padding: 8px 12px; border: 0;
        background: var(--bg-panel); color: var(--text-muted); cursor: pointer; }
    .qf-bascule button[aria-pressed="true"] { background: var(--primary); color: #fff; }
    .qf-corps { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 340px); gap: 18px; align-items: start; }
    @media (max-width: 900px) { .qf-corps { grid-template-columns: minmax(0, 1fr); } }
    .qf-questions { display: grid; gap: 12px; }

    .qf-carte { border: 1px solid var(--border); border-radius: 14px; background: var(--bg-panel); padding: 12px 14px;
        display: grid; gap: 8px; }
    .qf-carte--a-reprendre { border-color: var(--warning); }
    .qf-carte-tete { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
    .qf-num { font-weight: 800; }
    .qf-genre { font-size: .8rem; color: var(--text-muted); }
    .qf-outils { margin-left: auto; display: flex; gap: 4px; }
    .qf-outil { font: inherit; font-size: .82rem; font-weight: 700; min-width: 34px; min-height: 34px; padding: 4px 9px;
        border-radius: 8px; border: 1px solid var(--border); background: var(--bg-app); color: var(--text-main); cursor: pointer; }
    .qf-outil:disabled { opacity: .35; cursor: default; }
    .qf-outil--rouge { color: var(--danger-texte); }
    .qf-enonce, .qf-expl-texte { width: 100%; box-sizing: border-box; font: inherit; padding: 9px 12px; border-radius: 10px;
        border: 1px solid var(--border); background: var(--bg-app); color: var(--text-main); resize: vertical; min-height: 44px; }
    .qf-enonce { font-weight: 600; }
    .qf-rendu { font-size: .9rem; color: var(--text-muted); }
    .qf-props { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    .qf-prop { display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr) auto; gap: 6px; align-items: center; }
    .qf-prop--bonne .qf-prop-texte { border-color: var(--success); background: color-mix(in srgb, var(--success) 8%, var(--bg-panel)); }
    @media (max-width: 640px) {
        .qf-prop { grid-template-columns: auto minmax(0, 1fr) auto; }
        .qf-prop-pourquoi { grid-column: 2 / 3; }
    }
    .qf-bonne { position: relative; display: inline-grid; place-items: center; width: 38px; height: 38px; cursor: pointer; }
    .qf-bonne input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
    .qf-bonne span { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%;
        border: 2px solid var(--border); font-weight: 800; color: var(--text-muted); background: var(--bg-app); }
    .qf-carte--plusieurs .qf-bonne span { border-radius: 8px; }
    .qf-bonne input:checked + span { border-color: var(--success); background: var(--success); color: #fff; }
    .qf-bonne input:focus-visible + span { outline: 3px solid var(--primary); outline-offset: 2px; }
    .qf-prop-texte, .qf-prop-pourquoi { width: 100%; box-sizing: border-box; font: inherit; padding: 8px 10px; border-radius: 9px;
        border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main); min-height: 40px; }
    .qf-prop-pourquoi { font-size: .86rem; color: var(--text-muted); }
    .qf-prop-pourquoi:disabled { visibility: hidden; }
    .qf-sous { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; }
    .qf-lien { font: inherit; font-size: .86rem; font-weight: 700; background: none; border: 0; padding: 6px 0;
        color: var(--primary-texte); cursor: pointer; }
    /* OUVERTE, L'EXPLICATION PREND TOUTE LA LARGEUR : à côté de « + Une
       proposition », sa zone tombait à 300 px et coupait la phrase (vu sur la
       capture d'une question générée, qui arrive avec son explication). */
    .qf-expl[open] { flex: 1 1 100%; }
    .qf-expl-texte { margin-top: 4px; }
    .qf-expl summary { cursor: pointer; font-size: .86rem; font-weight: 700; color: var(--primary-texte); padding: 4px 0; }
    .qf-calcul:empty { display: none; }
    .qf-calcul { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 7px 10px; border-radius: 10px;
        background: color-mix(in srgb, var(--primary) 7%, var(--bg-panel)); font-size: .88rem; }
    .qf-calcul .ec-bouton { padding: 5px 10px; font-size: .82rem; }
    .qf-probleme { margin: 0; font-size: .86rem; font-weight: 600; color: var(--warning-texte); }
    .qf-ecart { margin: 0; font-size: .84rem; color: var(--text-muted); font-style: italic; }
    .qf-ajouter-q { justify-self: start; }

    .qf-eleve { border: 1px solid var(--border); border-radius: 14px; padding: 14px; background: var(--bg-app); display: grid; gap: 6px; }
    .qf-eleve-num { font-weight: 800; }
    .qf-eleve-tag { font-size: .78rem; font-weight: 700; color: var(--primary-texte); margin-left: 6px; }
    .qf-eleve-prop { display: flex; gap: 10px; align-items: center; padding: 8px 12px; border: 1.5px solid var(--border);
        border-radius: 10px; background: var(--bg-panel); }
    .qf-eleve-case { width: 18px; height: 18px; border: 2px solid var(--text-muted); border-radius: 50%; flex: 0 0 auto; }
    .qf-eleve--plusieurs .qf-eleve-case { border-radius: 4px; }

    /* ── LES SOURCES ── */
    .qf-sources { border: 1px solid var(--border); border-radius: 14px; background: var(--bg-app); padding: 12px;
        display: grid; gap: 10px; align-content: start; position: sticky; top: 0;
        max-height: calc(90vh - 250px); overflow: auto; }
    @media (max-width: 900px) { .qf-sources { position: static; max-height: none; overflow: visible; } }
    .qf-sources h3 { margin: 0; font-size: .95rem; }
    .qf-onglets { display: flex; flex-wrap: wrap; gap: 4px; }
    .qf-onglet { font: inherit; font-size: .84rem; font-weight: 700; padding: 7px 10px; border-radius: 999px;
        border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main); cursor: pointer; }
    .qf-onglet[aria-selected="true"] { background: var(--primary); border-color: var(--primary); color: #fff; }
    .qf-champ { width: 100%; box-sizing: border-box; font: inherit; padding: 8px 11px; border-radius: 9px;
        border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main); }
    .qf-coller { min-height: 200px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .82rem; line-height: 1.5; resize: vertical; }
    .qf-alerte { margin: 0; padding: 7px 10px; border-radius: 9px; font-size: .84rem; color: var(--warning-texte);
        background: color-mix(in srgb, var(--warning) 14%, var(--bg-panel)); }
    .qf-banque { display: grid; gap: 6px; max-height: 380px; overflow: auto; }
    .qf-pioche { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; padding: 8px 10px;
        border-radius: 10px; border: 1px solid var(--border); background: var(--bg-panel); }
    .qf-pioche-texte { font-size: .88rem; overflow-wrap: anywhere; }
    .qf-pioche-dit { display: block; font-size: .76rem; color: var(--text-muted); margin-top: 2px; }
    .qf-pioche .ec-bouton { padding: 6px 10px; font-size: .82rem; }
    .qf-exo { display: block; width: 100%; text-align: left; font: inherit; font-size: .88rem; padding: 7px 10px; border-radius: 9px;
        border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main); cursor: pointer; }
    .qf-exo small { color: var(--text-muted); }

    /* ── LE PIED, TOUJOURS VISIBLE ── */
    .qf-pied { position: sticky; bottom: calc(-1 * var(--qf-pad-b, 20px));
        margin: 0 calc(-1 * var(--qf-pad-x, 20px)) calc(-1 * var(--qf-pad-b, 20px));
        padding: 12px var(--qf-pad-x, 20px);
        background: var(--bg-panel); border-top: 1px solid var(--border); display: grid; gap: 8px; z-index: 1; }
    .qf-reglages summary { cursor: pointer; font-size: .86rem; color: var(--text-muted); }
    .qf-reglages summary b { color: var(--text-main); }
    .qf-reglages-corps { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; padding: 8px 0 2px; }
    .qf-reglages-corps label { display: flex; align-items: center; gap: 4px 8px; font-size: .9rem; }
    /* AU TÉLÉPHONE, LE TEXTE D'UN RÉGLAGE NE SE TASSE PLUS en colonne d'un mot
       à gauche de sa liste (« Après / le / rendu, ») : il passe au-dessus. Les
       cases à cocher, elles, gardent leur texte à côté. */
    .qf-reglages-corps label:has(> select), .qf-reglages-corps label.qf-chrono { flex-wrap: wrap; }
    .qf-reglages-corps label > select { flex: 0 1 auto; max-width: 100%; }
    .qf-reglages-corps select { width: auto; }
    .qf-pied-ligne { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: flex-end; }
    .qf-dit { margin: 0 auto 0 0; font-size: .9rem; font-weight: 650; }
    .qf-dit--pret { color: var(--success-texte); }
    .qf-dit--reprendre { color: var(--warning-texte); }
    .qf .ec-bouton:disabled { opacity: .45; cursor: not-allowed; }
    .qf-gen-ligne { display: flex; align-items: center; gap: 8px; font-size: .9rem; flex-wrap: wrap; }
    .qf-gen-themes { display: grid; gap: 4px; max-height: 300px; overflow: auto; }
    .qf-gen-theme { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; align-items: center;
        padding: 6px 10px; border-radius: 9px; border: 1px solid var(--border); background: var(--bg-panel); font-size: .9rem; cursor: pointer; }
    .qf-gen-theme small { color: var(--text-muted); }
    .qf-gen-theme:has(input:checked) { border-color: var(--primary); }
    .qf-legende { margin: 0; font-size: .82rem; color: var(--text-muted); }
    .qf-exemple { margin: 6px 0 0; padding: 8px 10px; border-radius: 9px; background: var(--bg-panel);
        border: 1px dashed var(--border); font-size: .8rem; line-height: 1.45; white-space: pre-wrap;
        font-family: ui-monospace, Menlo, Consolas, monospace; color: var(--text-main); }
</style>`;

// ── LES MORCEAUX DE L'ÉCRAN ──────────────────────────────────────────────

/** Le genre de la question, dit comme l'élève le verra : case ronde ou carrée. */
function genreDe(q) {
    const n = (q.propositions || []).filter(p => p.juste && String(p.texte).trim()).length;
    if (!n) return '';
    return n > 1 ? 'Plusieurs bonnes réponses — l\'élève a des cases carrées'
        : 'Une seule bonne réponse — l\'élève a des cases rondes';
}

function carteHtml(q, i, total, reglages) {
    const plusieurs = (q.propositions || []).filter(p => p.juste).length > 1;
    const dits = problemesDeLaQuestion(q, reglages);
    const ecart = avertissementDeLaQuestion(q, reglages);
    return `<article class="qf-carte${plusieurs ? ' qf-carte--plusieurs' : ''}${dits.length ? ' qf-carte--a-reprendre' : ''}"
            data-q="${i}" aria-label="Question ${i + 1}">
        <header class="qf-carte-tete">
            <span class="qf-num">Question ${i + 1}</span>
            <span class="qf-genre" data-genre>${esc(genreDe(q))}</span>
            <span class="qf-outils">
                <button type="button" class="qf-outil" data-qf-monter="${i}" ${i === 0 ? 'disabled' : ''}
                    aria-label="Monter la question ${i + 1}" title="Monter">↑</button>
                <button type="button" class="qf-outil" data-qf-descendre="${i}" ${i === total - 1 ? 'disabled' : ''}
                    aria-label="Descendre la question ${i + 1}" title="Descendre">↓</button>
                <button type="button" class="qf-outil" data-qf-dupliquer="${i}" ${total >= MAX_QUESTIONS ? 'disabled' : ''}
                    aria-label="Dupliquer la question ${i + 1}" title="Dupliquer">Dupliquer</button>
                <button type="button" class="qf-outil qf-outil--rouge" data-qf-retirer="${i}"
                    aria-label="Retirer la question ${i + 1}" title="Retirer">Retirer</button>
            </span>
        </header>
        <textarea class="qf-enonce" data-champ="texte" rows="2" spellcheck="true"
            aria-label="Énoncé de la question ${i + 1}"
            placeholder="L'énoncé — par exemple : Combien font 3/4 + 1/4 ?">${esc(q.texte)}</textarea>
        <div class="qf-rendu" data-rendu ${/[/^]/.test(q.texte) ? '' : 'hidden'}>L'élève lit : ${montre(q.texte)}</div>
        <div class="qf-calcul" data-calcul>${calculHtml(q)}</div>
        ${(q.propositions || []).some(p => p.juste) ? ''
            : `<p class="qf-legende">${reglages && !reglages.plusieurs
                ? 'Touchez la lettre de la bonne réponse : elle passe au vert.'
                : 'Touchez la lettre de la bonne réponse — ou des bonnes : elle passe au vert.'}</p>`}
        <ol class="qf-props">${(q.propositions || []).map((p, k) => `
            <li class="qf-prop${p.juste ? ' qf-prop--bonne' : ''}" data-p="${k}">
                <label class="qf-bonne" title="Cocher si c'est une bonne réponse">
                    <input type="checkbox" data-champ="juste" ${p.juste ? 'checked' : ''}
                        aria-label="${lettreDe(k)} est une bonne réponse"><span>${lettreDe(k)}</span></label>
                <input class="qf-prop-texte" data-champ="prop" value="${esc(p.texte)}"
                    aria-label="Proposition ${lettreDe(k)} de la question ${i + 1}" placeholder="Proposition ${lettreDe(k)}">
                <input class="qf-prop-pourquoi" data-champ="pourquoi" value="${esc(p.pourquoi)}" ${p.juste ? 'disabled' : ''}
                    aria-label="Pourquoi ${lettreDe(k)} est faux" placeholder="Pourquoi c'est faux (facultatif)">
                <button type="button" class="qf-outil" data-qf-retirer-p="${k}"
                    ${(q.propositions || []).length <= 2 ? 'disabled' : ''}
                    aria-label="Retirer la proposition ${lettreDe(k)}" title="Retirer cette proposition">×</button>
            </li>`).join('')}
        </ol>
        <div class="qf-sous">
            ${(q.propositions || []).length < MAX_PROPOSITIONS
                ? '<button type="button" class="qf-lien" data-qf-ajouter-p>＋ Une proposition</button>' : ''}
            <details class="qf-expl" ${q.explication ? 'open' : ''}>
                <summary>Explication montrée après le rendu</summary>
                <textarea class="qf-expl-texte" data-champ="explication" rows="2"
                    aria-label="Explication de la question ${i + 1}"
                    placeholder="Par exemple : le dénominateur reste 4.">${esc(q.explication)}</textarea>
            </details>
        </div>
        <p class="qf-ecart" data-ecart ${ecart ? '' : 'hidden'}>${esc(ecart)}</p>
        <p class="qf-probleme" data-probleme ${dits.length ? '' : 'hidden'}>${esc(dits.join(' '))}</p>
    </article>`;
}

/**
 * « JE SAIS CALCULER 3/4 + 1/4 : 1 » — et le bouton qui remplit les
 * propositions. Rien quand le calcul ne se lit pas : on ne propose pas de
 * leurre qu'on ne sait pas justifier (core/qcmLeurres.js).
 */
function calculHtml(q) {
    const lu = lireLeCalcul(q.texte);
    if (!lu) return '';
    const vides = (q.propositions || []).filter(p => !String(p.texte).trim()).length;
    const cle = (t) => String(t).replace(/\s+/g, '').replace(/[\u2212-]/g, '-');
    const ecrites = new Set((q.propositions || []).map(p => cle(p.texte)));
    // TOUT EST DÉJÀ LÀ : le bouton n'ajouterait rien, on ne le montre plus.
    const complet = [lu.juste, ...lu.leurres.map(l => l.texte)].every(t => ecrites.has(cle(t)));
    return `<span>Je sais calculer <b>${montre(lu.calcul)}</b> : ${montre(lu.juste)}.</span>
        ${complet ? '' : `<button type="button" class="ec-bouton ec-bouton--doux" data-qf-calcul>${
            vides === (q.propositions || []).length ? 'Proposer les réponses' : 'Compléter les propositions'}</button>`}`;
}

/** La même question, comme l'élève la voit : sans la clé. */
function vueEleveHtml(q, i) {
    const props = (q.propositions || []).filter(p => String(p.texte).trim());
    const plusieurs = plusieursBonnes({ propositions: props });
    return `<div class="qf-eleve${plusieurs ? ' qf-eleve--plusieurs' : ''}">
        <div><span class="qf-eleve-num">${i + 1}.</span>${plusieurs ? '<span class="qf-eleve-tag">Plusieurs réponses possibles</span>' : ''}</div>
        <div>${montre(q.texte) || '<i>(énoncé vide)</i>'}</div>
        ${props.map((p, k) => `<div class="qf-eleve-prop"><span class="qf-eleve-case"></span><b>${lettreDe(k)}</b><span>${montre(p.texte)}</span></div>`).join('')}
    </div>`;
}

/** Une ligne de « Mes QCM ». */
function ligneMesQcm(q) {
    // LE SERVEUR DIT DES SECONDES (`instantDe`), Date veut des millisecondes :
    // lu tel quel, « modifié le 21 janvier » — de 1970. Vu sur la capture.
    const date = q.modifieLe ? new Date(Number(q.modifieLe) * 1000)
        .toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';
    const dit = [`${q.questions} question${q.questions > 1 ? 's' : ''}`,
        q.copies ? `${q.copies} copie${q.copies > 1 ? 's' : ''} rendue${q.copies > 1 ? 's' : ''}` : 'aucune copie rendue',
        date ? `modifié le ${date}` : ''].filter(Boolean).join(' · ');
    return `<article class="qf-ligne" data-qf-ligne="${esc(q.id)}">
        <div><span class="qf-ligne-titre">${esc(q.titre)}</span><span class="qf-ligne-dit">${esc(dit)}</span></div>
        <div class="qf-ligne-actions">
            <button type="button" class="ec-bouton" data-qf-choisir="${esc(q.id)}">Ajouter à la séance</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-qf-modifier="${esc(q.id)}">Modifier</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-qf-copier="${esc(q.id)}">Dupliquer</button>
            <button type="button" class="ec-bouton ec-bouton--doux" data-qf-imprimer="${esc(q.id)}">Imprimer</button>
            <button type="button" class="ec-bouton ec-bouton--rouge" data-qf-supprimer="${esc(q.id)}">Retirer</button>
        </div>
    </article>`;
}

// ── LE CATALOGUE ─────────────────────────────────────────────────────────

/**
 * TIRER DES QUESTIONS D'UN EXERCICE, À CHOIX ET SANS DESSIN.
 *
 * On demande les propositions quand l'exercice sait les offrir (`reponse:
 * 'choix'`, le réglage commun des générateurs), on écarte ce qui ne passe pas
 * (voir `questionDepuisItem`), et l'on s'arrête à `n` questions DIFFÉRENTES
 * ou après quarante tirages — un exercice qui ne donne rien le dit au lieu de
 * tourner.
 */
async function tirerDuCatalogue(exo, n, graine, deja, reglages) {
    // LE MÊME TIRAGE QUE « GÉNÉRER » (core/qcmGenere.js) : la question garde
    // son ORIGINE — l'exercice et le rang —, et le sujet B imprimé pourra la
    // reprendre avec d'autres nombres.
    const { tirerUneQuestion, RANGS } = await import('../core/qcmGenere.js');
    const vues = new Set(deja);
    const questions = [];
    let dessins = 0, saisies = 0, horsReglages = 0;
    for (let k = 0; k < RANGS && questions.length < n; k++) {
        const r = tirerUneQuestion(exo, k, `${graine}-${k}`, reglages);
        if (!r.question) {
            if (r.raison === 'dessin') dessins++;
            else if (r.raison === 'propositions' || r.raison === 'plusieurs') horsReglages++;
            else saisies++;
            continue;
        }
        const sig = signatureDe(r.question);
        if (vues.has(sig)) continue;
        vues.add(sig);
        questions.push(r.question);
    }
    return { questions, dessins, saisies, horsReglages };
}

// ── LA FENÊTRE ───────────────────────────────────────────────────────────

/**
 * @param {{quandChoisi: function({id:string, titre:string, questions:number})}} opts
 */
export async function ouvrirLaFenetreDuQcm({ quandChoisi }) {
    const fenetre = showModal('QCM du professeur', `${STYLE}<div class="qf" data-qf></div>`, { width: '1180px' });
    const racine = fenetre.element.querySelector('[data-qf]');
    // LE PIED VA D'UN BORD À L'AUTRE DE LA FENÊTRE, et pour cela il doit
    // connaître la marge du corps qui le contient. Elle vaut 20 px sur un
    // ordinateur et moins au téléphone : supposée, elle rognait « Enregistrer »
    // sur la droite à 360 px (vu sur la capture). On la LIT.
    const corps = racine.parentElement;
    if (corps) {
        const st = getComputedStyle(corps);
        racine.style.setProperty('--qf-pad-x', st.paddingRight);
        racine.style.setProperty('--qf-pad-b', st.paddingBottom);
    }

    const etat = {
        vue: 'liste',
        mesQcm: null,
        // LE QCM EN COURS DE COMPOSITION.
        id: null, titre: '', questions: [questionVide()],
        reglages: reglagesNeufs(),
        copiesDuQcm: 0,
        modifie: false,
        apercuEleve: false,
        // LES SOURCES.
        source: 'generer', coller: '', banque: null, filtreBanque: '',
        // GÉNÉRER (remarque 103) : le niveau, les thèmes cochés, le nombre.
        gen: { niveau: '', themes: new Set(), n: 10, liste: null, dit: '' },
        exo: null, rechercheExo: '', tirees: null, tirage: 0
    };

    // ── « MES QCM » ──────────────────────────────────────────────────────
    async function chargerMesQcm() {
        const r = await auServeur('/teacher/qcm', { action: 'lister' });
        etat.mesQcm = r.erreur ? { erreur: r.erreur } : (r.qcms || []);
    }

    function dessinerListe() {
        const l = etat.mesQcm;
        racine.innerHTML = `
            <div class="qf-accueil">
                <p class="qf-note">Vos QCM sont corrigés par le serveur : les bonnes réponses ne partent jamais
                    chez l'élève. Note partielle quand il y a plusieurs bonnes réponses ; les réglages sont dans
                    chaque QCM.</p>
                <span style="display:flex; gap:8px; flex-wrap:wrap">
                    <button type="button" class="ec-bouton ec-bouton--doux" data-qf-nouveau>＋ Nouveau QCM</button>
                    <button type="button" class="ec-bouton" data-qf-nouveau="generer">Générer un QCM</button>
                </span>
            </div>
            <div class="qf-mes">${!l ? '<p class="qf-note">On cherche vos QCM…</p>'
                : l.erreur ? `<p class="qf-alerte">${esc(l.erreur)}</p>`
                    : l.length ? l.map(ligneMesQcm).join('')
                        : '<p class="qf-note">Aucun QCM pour l\'instant.</p>'}</div>`;
    }

    // ── COMPOSER ─────────────────────────────────────────────────────────
    function dessinerComposer() {
        const mot = etat.id ? 'Enregistrer les changements' : 'Enregistrer';
        racine.innerHTML = `
            <div class="qf-barre">
                <button type="button" class="ec-bouton ec-bouton--doux" data-qf-retour>← Mes QCM</button>
                <input class="qf-titre" data-qf-titre type="text" maxlength="120" value="${esc(etat.titre)}"
                    aria-label="Titre du QCM" placeholder="Titre du QCM — par exemple : Fractions, rappels">
                <div class="qf-bascule" role="group" aria-label="Ce qu'on regarde">
                    <button type="button" data-qf-eleve="0" aria-pressed="${!etat.apercuEleve}">Composer</button>
                    <button type="button" data-qf-eleve="1" aria-pressed="${etat.apercuEleve}">Voir comme l'élève</button>
                </div>
            </div>
            ${etat.id && etat.copiesDuQcm ? `<p class="qf-alerte">${etat.copiesDuQcm} copie${etat.copiesDuQcm > 1 ? 's' : ''}
                déjà rendue${etat.copiesDuQcm > 1 ? 's' : ''} : elle${etat.copiesDuQcm > 1 ? 's' : ''} garde${etat.copiesDuQcm > 1 ? 'nt' : ''}
                la correction reçue. Pour une question mal posée, préférez « Neutraliser » dans Les bilans.</p>` : ''}
            <div class="qf-corps">
                <div class="qf-questions" data-qf-questions></div>
                <aside class="qf-sources" aria-label="Ajouter des questions">
                    <h3>Ajouter des questions</h3>
                    <div class="qf-onglets" role="tablist">
                        ${[['generer', 'Générer'], ['coller', 'Coller une liste'], ['mes', 'Mes questions'], ['catalogue', 'Du catalogue']]
                            .map(([cle, mot2]) => `<button type="button" role="tab" class="qf-onglet" data-qf-source="${cle}"
                                aria-selected="${etat.source === cle}">${mot2}</button>`).join('')}
                    </div>
                    <div data-qf-source-corps></div>
                </aside>
            </div>
            <footer class="qf-pied">
                <details class="qf-reglages">
                    <summary data-qf-resume-reglages></summary>
                    <div class="qf-reglages-corps">
                        <label>Après le rendu, l'élève voit
                            <select class="qf-champ" data-qf-montrer>
                                ${Object.entries(MONTRER).map(([v, m]) => `<option value="${v}" ${etat.reglages.montrer === v ? 'selected' : ''}>${m}</option>`).join('')}
                            </select></label>
                        <label>Une faute coûte
                            <select class="qf-champ" data-qf-penalite>
                                <option value="0" ${etat.reglages.penalite === 0 ? 'selected' : ''}>rien</option>
                                <option value="0.5" ${etat.reglages.penalite === 0.5 ? 'selected' : ''}>la moitié de la question</option>
                                <option value="1" ${etat.reglages.penalite === 1 ? 'selected' : ''}>toute la question</option>
                            </select></label>
                        <label><input type="checkbox" data-qf-melange ${etat.reglages.melange ? 'checked' : ''}>
                            Mélanger questions et propositions pour chaque élève</label>
                        <label>Propositions par question
                            <select class="qf-champ" data-qf-nprops>
                                <option value="4" ${etat.reglages.propositions === 4 ? 'selected' : ''}>4</option>
                                <option value="3" ${etat.reglages.propositions === 3 ? 'selected' : ''}>3</option>
                            </select></label>
                        <label><input type="checkbox" data-qf-plusieurs ${etat.reglages.plusieurs ? 'checked' : ''}>
                            Permettre plusieurs bonnes réponses (case carrée, note partielle)</label>
                        <label class="qf-chrono">Temps par question
                            <span class="qf-chrono-champ"><input type="number" class="qf-champ qf-secondes" data-qf-chrono
                                inputmode="numeric" min="0" max="${CHRONO_MAX}" step="5" value="${etat.reglages.chrono}"
                                aria-describedby="qf-chrono-dit"> s</span>
                            <span class="qf-chrono-dit" id="qf-chrono-dit" data-qf-chrono-dit>${
                                etat.reglages.chrono ? `soit ${dureeDe(etat.reglages.chrono)}` : '0 : sans chrono'}</span></label>
                        <p class="qf-note qf-note--chrono">À la seconde près, de 5 s à 10 min ; les flèches avancent de
                            5 s. En ligne seulement : une question à la fois, une barre qui se vide, et pas de retour en
                            arrière. Le temps majoré d'un élève se règle dans sa classe (« ⋯ gérer »).</p>
                    </div>
                </details>
                <div class="qf-pied-ligne">
                    <p class="qf-dit" data-qf-dit aria-live="polite"></p>
                    <button type="button" class="ec-bouton ec-bouton--doux" data-qf-enregistrer="seul">${mot}</button>
                    <button type="button" class="ec-bouton" data-qf-enregistrer="seance">${mot} et ajouter à la séance</button>
                </div>
            </footer>`;
        dessinerQuestions();
        dessinerSource();
        majPied();
    }

    function dessinerQuestions(focus) {
        const zone = racine.querySelector('[data-qf-questions]');
        if (!zone) return;
        if (etat.apercuEleve) {
            const a = questionsAEnregistrer(etat.questions);
            zone.innerHTML = `<p class="qf-note">C'est ce que l'élève voit : la bonne réponse n'y est pas marquée,
                et une question à plusieurs bonnes réponses le dit.</p>
                ${a.length ? a.map(vueEleveHtml).join('') : '<p class="qf-note">Aucune question écrite.</p>'}`;
            return;
        }
        zone.innerHTML = etat.questions.map((q, i) => carteHtml(q, i, etat.questions.length, etat.reglages)).join('')
            + (etat.questions.length < MAX_QUESTIONS
                ? '<button type="button" class="ec-bouton ec-bouton--doux qf-ajouter-q" data-qf-ajouter-q>＋ Ajouter une question</button>'
                : `<p class="qf-note">${MAX_QUESTIONS} questions : c'est le plus qu'un QCM peut porter.</p>`);
        if (focus) {
            const el = zone.querySelector(focus);
            if (el) { el.focus(); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
        }
    }

    /** Ce qui change sans redessiner une carte : son genre, son problème, son rendu. */
    function majCarte(i) {
        const carte = racine.querySelector(`.qf-carte[data-q="${i}"]`);
        const q = etat.questions[i];
        if (!carte || !q) return;
        const dits = problemesDeLaQuestion(q, etat.reglages);
        const p = carte.querySelector('[data-probleme]');
        p.hidden = !dits.length;
        p.textContent = dits.join(' ');
        const ecart = avertissementDeLaQuestion(q, etat.reglages);
        const e = carte.querySelector('[data-ecart]');
        e.hidden = !ecart;
        e.textContent = ecart;
        carte.classList.toggle('qf-carte--a-reprendre', !!dits.length);
        carte.querySelector('[data-genre]').textContent = genreDe(q);
        const r = carte.querySelector('[data-rendu]');
        r.hidden = !/[/^]/.test(q.texte);
        if (!r.hidden) r.innerHTML = `L'élève lit : ${montre(q.texte)}`;
        carte.querySelector('[data-calcul]').innerHTML = calculHtml(q);
    }

    function majPied() {
        const e = etatDuQcm(etat.titre, etat.questions, etat.reglages);
        const dit = racine.querySelector('[data-qf-dit]');
        if (!dit) return;
        dit.textContent = e.dit;
        dit.className = `qf-dit ${e.pret ? 'qf-dit--pret' : e.n ? 'qf-dit--reprendre' : ''}`;
        racine.querySelectorAll('[data-qf-enregistrer]').forEach(b => { b.disabled = !e.pret; });
        const r = racine.querySelector('[data-qf-resume-reglages]');
        if (r) {
            // DANS UN SEUL <span> : le <summary> est une boîte souple, et les
            // espaces entre ses enfants tombaient — « voitla bonne réponse ».
            r.innerHTML = `<span>Réglages : <b>${etat.reglages.propositions} propositions</b> · <b>${
                etat.reglages.plusieurs ? 'plusieurs bonnes réponses permises' : 'une seule bonne réponse'}</b> · l'élève voit <b>${
                MONTRER[etat.reglages.montrer]}</b> · <b>${PENALITE[etat.reglages.penalite]}</b> · <b>${
                etat.reglages.melange ? 'ordre mélangé' : 'même ordre pour tous'}</b>${
                etat.reglages.chrono ? ` · <b>${dureeDe(etat.reglages.chrono)} par question</b>` : ''} — modifier</span>`;
        }
    }

    /** Ajouter des questions à la fin — en remplaçant la carte vierge du départ. */
    function ajouterQuestions(nouvelles) {
        const garde = etat.questions.filter(q => !questionVierge(q));
        const place = MAX_QUESTIONS - garde.length;
        const prises = nouvelles.slice(0, Math.max(0, place)).map(dupliquerQuestion);
        prises.forEach(q => {
            // DEUX CASES AU MOINS : une question collée avec une seule
            // proposition arrive quand même, et sa carte dit ce qui manque.
            while (q.propositions.length < 2) q.propositions.push({ texte: '', juste: false, pourquoi: '' });
            q.propositions.forEach(p => { p.pourquoi = p.pourquoi || ''; });
        });
        etat.questions = [...garde, ...prises];
        if (!etat.questions.length) etat.questions = [questionVide(etat.reglages.propositions)];
        // UNE LISTE COLLÉE QUI PORTE DES QUESTIONS À PLUSIEURS BONNES RÉPONSES
        // dit ce que le professeur veut : on ouvre l'option plutôt que de
        // marquer ces questions « à reprendre » une à une.
        const ouvre = !etat.reglages.plusieurs && prises.some(plusieursBonnes);
        if (ouvre) etat.reglages.plusieurs = true;
        etat.modifie = true;
        dessinerQuestions();
        dessinerSource();
        majPied();
        if (prises.length < nouvelles.length) {
            showToast(`${MAX_QUESTIONS} questions au plus : ${nouvelles.length - prises.length} n'ont pas été ajoutées.`, 'error');
        } else {
            showToast(`${prises.length} question${prises.length > 1 ? 's' : ''} ajoutée${prises.length > 1 ? 's' : ''}.${ouvre
                ? ' Certaines ont plusieurs bonnes réponses : l\'option est ouverte dans les réglages.' : ''}`, 'success', ouvre ? 6000 : undefined);
        }
        // LE PANNEAU DES RÉGLAGES MONTRE L'OPTION OUVERTE.
        if (ouvre) dessinerComposer();
    }

    // ── LES SOURCES ──────────────────────────────────────────────────────
    const signaturesPresentes = () => new Set(etat.questions.filter(q => !questionVierge(q)).map(signatureDe));

    function dessinerSource() {
        const corps = racine.querySelector('[data-qf-source-corps]');
        if (!corps) return;
        racine.querySelectorAll('[data-qf-source]').forEach(b =>
            b.setAttribute('aria-selected', String(b.dataset.qfSource === etat.source)));
        if (etat.source === 'generer') {
            const g = etat.gen;
            const niveaux = Object.values(TAGS.NIVEAU);
            const tete = `<label class="qf-gen-ligne">Niveau
                    <select class="qf-champ" data-qf-gen-niveau style="width:auto">
                        <option value="">— choisir —</option>
                        ${niveaux.map(n => `<option value="${esc(n)}" ${g.niveau === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}
                    </select></label>`;
            if (!g.niveau) {
                corps.innerHTML = `${tete}<p class="qf-note">Le logiciel compose le QCM avec les questions des exercices du
                    catalogue — leurs fausses réponses sont les erreurs que vos élèves font vraiment, avec leur pourquoi.
                    Vous relisez et retouchez ensuite chaque question, à gauche.</p>`;
                return;
            }
            if (!g.liste) {
                corps.innerHTML = `${tete}<p class="qf-note">On regarde ce que chaque thème peut donner…</p>`;
                Promise.all([import('../core/qcmGenere.js'), import('../data/catalog.js')]).then(([m, c]) => {
                    g.liste = m.themesDuNiveau(g.niveau, c.filterByStatus(c.exercices, { teacher: true }), etat.reglages);
                    if (etat.source === 'generer') dessinerSource();
                });
                return;
            }
            const coches = g.liste.filter(t => g.themes.has(t.id));
            const exos = new Set(coches.flatMap(t => t.exercices.map(e => e.id)));
            corps.innerHTML = `${tete}
                ${g.liste.length ? `<div class="qf-gen-themes" role="group" aria-label="Thèmes">${g.liste.map(t => `
                    <label class="qf-gen-theme"><input type="checkbox" data-qf-gen-theme="${esc(t.id)}" ${g.themes.has(t.id) ? 'checked' : ''}>
                        <span>${esc(t.nom)}</span><small>${t.exercices.length} exercice${t.exercices.length > 1 ? 's' : ''}</small></label>`).join('')}
                    </div>` : '<p class="qf-alerte">Aucun exercice de ce niveau ne donne de questions à choix.</p>'}
                <label class="qf-gen-ligne">Nombre de questions
                    <select class="qf-champ" data-qf-gen-n style="width:auto">
                        ${[5, 10, 15, 20].map(n => `<option value="${n}" ${g.n === n ? 'selected' : ''}>${n}</option>`).join('')}
                    </select></label>
                <button type="button" class="ec-bouton" data-qf-generer ${exos.size ? '' : 'disabled'}>${exos.size
                    ? `Générer ${g.n} questions` : 'Cochez un thème'}</button>
                ${g.dit ? `<p class="qf-note">${esc(g.dit)}</p>` : `<p class="qf-note">${exos.size
                    ? `On alterne les ${exos.size} exercice${exos.size > 1 ? 's' : ''} de ${coches.length > 1 ? 'ces thèmes' : 'ce thème'} : chacun donne une question, puis un autre tour.`
                    : 'Une question par exercice, tour à tour : le QCM couvre le thème au lieu de répéter un exercice.'}</p>`}`;
            return;
        }
        if (etat.source === 'coller') {
            const lu = lireUneListe(etat.coller);
            corps.innerHTML = `
                <textarea class="qf-champ qf-coller" data-qf-coller spellcheck="false"
                    aria-label="Coller une liste de questions"
                    placeholder="Collez ici les questions d'un document : 1. … A. … B. …">${esc(etat.coller)}</textarea>
                <details ${etat.coller ? '' : 'open'}><summary class="qf-note">Comment l'écrire</summary>
                    <p class="qf-note">Une question par numéro (« 1. »), une proposition par lettre (« A. »).
                        Une étoile après la bonne réponse, ou « Réponses : A, C ». Après <b>//</b>, pourquoi la
                        proposition est fausse. « Explication : » à la fin.</p>
                    <pre class="qf-exemple">${esc(EXEMPLE)}</pre></details>
                ${lu.avertissements.map(a => `<p class="qf-alerte">${esc(a)}</p>`).join('')}
                <button type="button" class="ec-bouton" data-qf-coller-ok ${lu.questions.length ? '' : 'disabled'}>
                    ${lu.questions.length ? `Ajouter ${lu.questions.length === 1 ? 'cette question' : `ces ${lu.questions.length} questions`}` : 'Collez une liste'}</button>
                <p class="qf-note">Elles arrivent en cartes, à gauche : on les retouche ensuite une par une.</p>`;
            return;
        }
        if (etat.source === 'mes') {
            if (!etat.banque) {
                corps.innerHTML = '<p class="qf-note">On rassemble vos questions…</p>';
                auServeur('/teacher/qcm', { action: 'banque' }).then(r => {
                    etat.banque = r.erreur ? { erreur: r.erreur } : (r.questions || []);
                    if (etat.source === 'mes') dessinerSource();
                });
                return;
            }
            if (etat.banque.erreur) { corps.innerHTML = `<p class="qf-alerte">${esc(etat.banque.erreur)}</p>`; return; }
            const f = etat.filtreBanque.trim().toLowerCase();
            const deja = signaturesPresentes();
            const liste = etat.banque.filter(q => !f || `${q.texte} ${(q.depuis || []).join(' ')}`.toLowerCase().includes(f));
            corps.innerHTML = `
                <input class="qf-champ" data-qf-filtre type="search" value="${esc(etat.filtreBanque)}"
                    aria-label="Chercher dans mes questions" placeholder="Chercher (fraction, Pythagore, titre d'un QCM…)">
                <p class="qf-note">${etat.banque.length
                    ? `Les questions de tous vos QCM, une fois chacune (${etat.banque.length}).`
                    : 'Vos questions apparaîtront ici dès votre premier QCM enregistré.'}</p>
                <div class="qf-banque">${liste.slice(0, 80).map(q => {
                    const i = etat.banque.indexOf(q);
                    const present = deja.has(signatureDe(q));
                    return `<div class="qf-pioche">
                        <span class="qf-pioche-texte">${montre(q.texte)}<span class="qf-pioche-dit">${
                            q.propositions.length} propositions · ${esc((q.depuis || []).map(t => `« ${t} »`).join(', '))}</span></span>
                        <button type="button" class="ec-bouton ${present ? 'ec-bouton--doux' : ''}" data-qf-pioche="${i}"
                            ${present ? 'disabled' : ''}>${present ? 'Déjà là' : 'Ajouter'}</button></div>`;
                }).join('')}${liste.length > 80 ? `<p class="qf-note">Et ${liste.length - 80} autres : précisez la recherche.</p>` : ''}</div>`;
            return;
        }
        // 'catalogue'
        if (!etat.exo) {
            corps.innerHTML = `
                <input class="qf-champ" data-qf-recherche-exo type="search" value="${esc(etat.rechercheExo)}"
                    aria-label="Chercher un exercice du catalogue" placeholder="Chercher un exercice (fractions, Thalès…)">
                <p class="qf-note">On tire des questions d'un exercice et on les FIGE dans votre QCM : toute la classe
                    aura les mêmes. Seules passent les questions à choix et sans dessin.</p>
                <div class="qf-banque" data-qf-exos></div>`;
            listerExos();
            return;
        }
        const t = etat.tirees;
        const deja = signaturesPresentes();
        corps.innerHTML = `
            <p><b>${esc(etat.exo.title)}</b> <button type="button" class="qf-lien" data-qf-autre-exo>changer d'exercice</button></p>
            ${!t ? '<p class="qf-note">On tire des questions…</p>' : !t.questions.length
                ? `<p class="qf-alerte">${t.horsReglages && !t.dessins
                    ? `Cet exercice ne donne pas de question à ${etat.reglages.propositions} propositions${
                        etat.reglages.plusieurs ? '' : ' et une seule bonne réponse'} — les réglages de ce QCM.`
                    : `Cet exercice ne donne pas de question à choix sans dessin${
                        t.dessins ? ' : ses questions s\'appuient sur une figure' : ' : il se répond au clavier'}.`}</p>`
                : `<div class="qf-banque">${t.questions.map((q, i) => {
                    const present = deja.has(signatureDe(q));
                    return `<div class="qf-pioche">
                        <span class="qf-pioche-texte">${montre(q.texte)}<span class="qf-pioche-dit">${
                            q.propositions.map((p, k) => `${lettreDe(k)}. ${montre(p.texte)}${p.juste ? ' ✓' : ''}`).join(' · ')}</span></span>
                        <button type="button" class="ec-bouton ${present ? 'ec-bouton--doux' : ''}" data-qf-tiree="${i}"
                            ${present ? 'disabled' : ''}>${present ? 'Déjà là' : 'Ajouter'}</button></div>`;
                }).join('')}</div>
                <div class="qf-sous">
                    <button type="button" class="ec-bouton" data-qf-tout-ajouter>Tout ajouter</button>
                    <button type="button" class="qf-lien" data-qf-retirer-tirage>Tirer d'autres questions</button>
                </div>`}`;
    }

    /**
     * LES EXERCICES QUI DONNENT DES QUESTIONS À CHOIX — et ceux-là seulement.
     *
     * Mesuré au premier essai : « fraction » proposait d'abord « Virgule ou
     * Fraction ? », qui se répond au clavier, et le professeur cliquait pour
     * lire « cet exercice ne donne rien ». On ESSAIE donc chaque candidat
     * avant de le montrer (`donneDesQuestions`, qui mémorise sa réponse), aux
     * réglages du QCM.
     */
    async function listerExos() {
        const zone = racine.querySelector('[data-qf-exos]');
        if (!zone) return;
        const f = etat.rechercheExo.trim().toLowerCase();
        if (!f) { zone.innerHTML = '<p class="qf-note">Tapez un mot pour trouver l\'exercice.</p>'; return; }
        const [{ exercices, filterByStatus }, { donneDesQuestions }] = await Promise.all([
            import('../data/catalog.js'), import('../core/qcmGenere.js')]);
        const candidats = filterByStatus(exercices, { teacher: true })
            .filter(e => e.generatorId && e.id !== 'qcm-prof' && e.jeu !== true)
            .filter(e => `${e.title} ${(e.motsClefs || []).join(' ')}`.toLowerCase().includes(f));
        const bons = [];
        for (const e of candidats) {
            if (bons.length >= 12) break;
            // LA MÊME ÉPREUVE QUE « GÉNÉRER », AUX RÉGLAGES DU QCM : un
            // exercice qui ne donne que des Oui / Non n'est pas proposé à un
            // QCM de quatre propositions (remarque 106).
            if (donneDesQuestions(e, etat.reglages)) bons.push(e);
        }
        if (etat.rechercheExo.trim().toLowerCase() !== f) return;
        zone.innerHTML = bons.length ? bons.map(e => `<button type="button" class="qf-exo" data-qf-exo="${esc(e.id)}">
                ${esc(e.title)} <small>${esc(((e.tags || {}).niveaux || []).join(', '))}</small></button>`).join('')
            : candidats.length
                ? `<p class="qf-note">${candidats.length} exercice${candidats.length > 1 ? 's portent' : ' porte'} ce mot, mais
                    aucun ne donne de question à choix sans dessin.</p>`
                : '<p class="qf-note">Aucun exercice ne porte ce mot.</p>';
    }

    async function tirer() {
        etat.tirees = null;
        dessinerSource();
        etat.tirage++;
        etat.tirees = await tirerDuCatalogue(etat.exo, 5, `qcm-${etat.exo.id}-${Date.now()}-${etat.tirage}`,
            signaturesPresentes(), etat.reglages);
        if (etat.source === 'catalogue') dessinerSource();
    }

    // ── OUVRIR UN QCM RANGÉ DANS LE COMPOSITEUR ──────────────────────────
    async function ouvrirDansComposer(id, { copie = false } = {}) {
        const r = await auServeur('/teacher/qcm', { action: 'lire', id });
        if (r.erreur || !r.qcm) { showToast(r.erreur || 'Ce QCM ne se relit pas.', 'error'); return; }
        const ligne = (Array.isArray(etat.mesQcm) ? etat.mesQcm : []).find(x => x.id === id) || {};
        etat.id = copie ? null : r.qcm.id;
        etat.titre = copie ? `${r.qcm.titre} (copie)` : r.qcm.titre;
        etat.copiesDuQcm = copie ? 0 : (ligne.copies || 0);
        etat.questions = (r.qcm.questions || []).map(q => ({
            texte: q.texte, explication: q.explication || '',
            propositions: (q.propositions || []).map(p => ({ texte: p.texte, juste: !!p.juste, pourquoi: p.pourquoi || '' })),
            ...(q.origine ? { origine: q.origine } : {})
        }));
        etat.reglages = reglagesDuQcm(r.qcm.reglages, etat.questions);
        etat.modifie = copie;
        etat.apercuEleve = false;
        etat.vue = 'composer';
        dessinerComposer();
    }

    function nouveau(source) {
        if (source) etat.source = source;
        etat.reglages = reglagesNeufs();
        etat.id = null; etat.titre = ''; etat.questions = [questionVide(etat.reglages.propositions)];
        etat.copiesDuQcm = 0; etat.modifie = false; etat.apercuEleve = false;
        etat.vue = 'composer';
        dessinerComposer();
        const t = racine.querySelector('[data-qf-titre]');
        if (t) t.focus();
    }

    async function enregistrer(etAjouter) {
        const e = etatDuQcm(etat.titre, etat.questions, etat.reglages);
        if (!e.pret) { showToast(e.dit, 'error'); return; }
        racine.querySelectorAll('[data-qf-enregistrer]').forEach(b => { b.disabled = true; });
        const r = await auServeur('/teacher/qcm', { action: 'enregistrer', qcm: {
            ...(etat.id ? { id: etat.id } : {}),
            titre: etat.titre.trim(),
            questions: questionsAEnregistrer(etat.questions),
            reglages: etat.reglages
        } });
        if (r.erreur) { showToast(r.erreur, 'error'); majPied(); return; }
        etat.modifie = false;
        etat.banque = null;
        if (etAjouter) {
            fenetre.close();
            quandChoisi({ id: r.id, titre: r.titre, questions: r.questions });
            return;
        }
        showToast(`« ${r.titre} » est enregistré.`, 'success');
        await chargerMesQcm();
        etat.vue = 'liste';
        dessinerListe();
    }

    // ── LES GESTES ───────────────────────────────────────────────────────
    racine.addEventListener('input', (ev) => {
        const t = ev.target;
        if (t.matches('[data-qf-titre]')) { etat.titre = t.value; etat.modifie = true; majPied(); return; }
        // PENDANT QU'ON TAPE, LA DURÉE SE DIT EN CLAIR — « 75 », soit 1 min 15.
        if (t.matches('[data-qf-chrono]')) {
            const v = chronoValide(t.value);
            const dit = racine.querySelector('[data-qf-chrono-dit]');
            if (dit) dit.textContent = v ? `soit ${dureeDe(v)}` : '0 : sans chrono';
            return;
        }
        if (t.matches('[data-qf-coller]')) {
            etat.coller = t.value;
            // On ne redessine que ce qui est sous la zone, pour garder le curseur.
            const lu = lireUneListe(etat.coller);
            const corps = t.closest('[data-qf-source-corps]');
            corps.querySelectorAll('.qf-alerte').forEach(x => x.remove());
            const ok = corps.querySelector('[data-qf-coller-ok]');
            ok.insertAdjacentHTML('beforebegin', lu.avertissements.map(a => `<p class="qf-alerte">${esc(a)}</p>`).join(''));
            ok.disabled = !lu.questions.length;
            ok.textContent = lu.questions.length
                ? `Ajouter ${lu.questions.length === 1 ? 'cette question' : `ces ${lu.questions.length} questions`}`
                : 'Collez une liste';
            return;
        }
        if (t.matches('[data-qf-filtre]')) {
            etat.filtreBanque = t.value;
            const pos = t.selectionStart;
            dessinerSource();
            const n = racine.querySelector('[data-qf-filtre]');
            n.focus(); n.setSelectionRange(pos, pos);
            return;
        }
        if (t.matches('[data-qf-recherche-exo]')) { etat.rechercheExo = t.value; listerExos(); return; }
        const carte = t.closest('.qf-carte');
        if (!carte) return;
        const i = Number(carte.dataset.q);
        const q = etat.questions[i];
        const champ = t.dataset.champ;
        const li = t.closest('[data-p]');
        const k = li ? Number(li.dataset.p) : -1;
        // UNE QUESTION RETOUCHÉE N'EST PLUS CELLE DE L'EXERCICE : son origine
        // tombe, et le sujet B la mélangera au lieu d'en tirer une autre —
        // une version B « avec d'autres nombres » de la question d'origine
        // ignorerait ce que le professeur vient d'écrire.
        if (champ === 'texte' || champ === 'prop') delete q.origine;
        if (champ === 'texte') q.texte = t.value;
        else if (champ === 'explication') q.explication = t.value;
        else if (champ === 'prop') q.propositions[k].texte = t.value;
        else if (champ === 'pourquoi') q.propositions[k].pourquoi = t.value;
        else return;
        etat.modifie = true;
        majCarte(i);
        majPied();
    });

    racine.addEventListener('change', (ev) => {
        const t = ev.target;
        if (t.matches('[data-qf-montrer]')) { etat.reglages.montrer = t.value; etat.modifie = true; majPied(); return; }
        if (t.matches('[data-qf-penalite]')) { etat.reglages.penalite = Number(t.value); etat.modifie = true; majPied(); return; }
        if (t.matches('[data-qf-melange]')) { etat.reglages.melange = t.checked; etat.modifie = true; majPied(); return; }
        // LE TEMPS PAR QUESTION, À LA SECONDE (remarque 108) : ce qui est tapé
        // est ramené dans les bornes, et le champ montre ce qui est retenu.
        if (t.matches('[data-qf-chrono]')) {
            etat.reglages.chrono = chronoValide(t.value);
            t.value = String(etat.reglages.chrono);
            const dit = racine.querySelector('[data-qf-chrono-dit]');
            if (dit) dit.textContent = etat.reglages.chrono ? `soit ${dureeDe(etat.reglages.chrono)}` : '0 : sans chrono';
            etat.modifie = true;
            majPied();
            return;
        }
        // LES DEUX RÉGLAGES QUI CHANGENT CE QU'ON TIRE ET CE QUE LES CARTES
        // DISENT (remarque 106) : on redessine les cartes, et la liste des
        // thèmes de « Générer » se refait à ces réglages.
        if (t.matches('[data-qf-nprops]') || t.matches('[data-qf-plusieurs]')) {
            if (t.matches('[data-qf-nprops]')) etat.reglages.propositions = Number(t.value);
            else etat.reglages.plusieurs = t.checked;
            etat.modifie = true;
            etat.gen = { ...etat.gen, liste: null, themes: new Set(), dit: '' };
            etat.tirees = null;
            dessinerQuestions();
            dessinerSource();
            majPied();
            return;
        }
        if (t.matches('[data-qf-gen-niveau]')) {
            etat.gen = { ...etat.gen, niveau: t.value, themes: new Set(), liste: null, dit: '' };
            dessinerSource();
            return;
        }
        if (t.matches('[data-qf-gen-theme]')) {
            if (t.checked) etat.gen.themes.add(t.dataset.qfGenTheme); else etat.gen.themes.delete(t.dataset.qfGenTheme);
            etat.gen.dit = '';
            dessinerSource();
            return;
        }
        if (t.matches('[data-qf-gen-n]')) { etat.gen.n = Number(t.value); etat.gen.dit = ''; dessinerSource(); return; }
        if (t.dataset.champ === 'juste') {
            const i = Number(t.closest('.qf-carte').dataset.q);
            const k = Number(t.closest('[data-p]').dataset.p);
            delete etat.questions[i].origine;
            // UNE SEULE BONNE RÉPONSE : cocher une lettre décoche l'autre,
            // comme un bouton radio — on change d'avis d'un seul geste.
            if (t.checked && !etat.reglages.plusieurs) etat.questions[i].propositions.forEach(p => { p.juste = false; });
            etat.questions[i].propositions[k].juste = t.checked;
            etat.modifie = true;
            dessinerQuestions(`.qf-carte[data-q="${i}"] [data-p="${k}"] [data-champ="juste"]`);
            majPied();
        }
    });

    // ENTRÉE DANS UNE PROPOSITION : on passe à la suivante, et à la dernière
    // on en ouvre une — on écrit un QCM d'une traite, sans la souris.
    racine.addEventListener('keydown', (ev) => {
        const t = ev.target;
        if (ev.key !== 'Enter' || !t.matches('.qf-prop-texte')) return;
        ev.preventDefault();
        const i = Number(t.closest('.qf-carte').dataset.q);
        const k = Number(t.closest('[data-p]').dataset.p);
        const q = etat.questions[i];
        if (k + 1 < q.propositions.length) {
            racine.querySelector(`.qf-carte[data-q="${i}"] [data-p="${k + 1}"] .qf-prop-texte`).focus();
        } else if (q.propositions.length < MAX_PROPOSITIONS) {
            q.propositions.push({ texte: '', juste: false, pourquoi: '' });
            dessinerQuestions(`.qf-carte[data-q="${i}"] [data-p="${k + 1}"] .qf-prop-texte`);
            majPied();
        }
    });

    racine.addEventListener('click', async (ev) => {
        const b = ev.target.closest('button');
        if (!b) return;
        const d = b.dataset;

        // « Mes QCM »
        if (d.qfNouveau !== undefined) { nouveau(d.qfNouveau || 'coller'); return; }
        if (d.qfChoisir) {
            const q = etat.mesQcm.find(x => x.id === d.qfChoisir);
            fenetre.close();
            quandChoisi({ id: q.id, titre: q.titre, questions: q.questions });
            return;
        }
        if (d.qfModifier) { await ouvrirDansComposer(d.qfModifier); return; }
        if (d.qfCopier) { await ouvrirDansComposer(d.qfCopier, { copie: true }); return; }
        if (d.qfImprimer) {
            const { ouvrirLImpressionDuQcm } = await import('./impressionQcm.js');
            ouvrirLImpressionDuQcm(d.qfImprimer);
            return;
        }
        if (d.qfSupprimer) {
            const q = etat.mesQcm.find(x => x.id === d.qfSupprimer);
            showConfirm(`Retirer « ${esc(q.titre)} » ?${q.copies ? `<br><br>Ses ${q.copies} copie${q.copies > 1 ? 's' : ''} rendue${
                q.copies > 1 ? 's' : ''} seront effacées avec lui, et les séances qui le portent ne pourront plus l'ouvrir.` : ''}`,
            async () => {
                const r = await auServeur('/teacher/qcm', { action: 'supprimer', id: q.id });
                if (r.erreur) { showToast(r.erreur, 'error'); return; }
                showToast(`« ${q.titre} » est retiré.`, 'success');
                etat.banque = null;
                await chargerMesQcm();
                dessinerListe();
            }, { bouton: 'Retirer', titre: 'Retirer ce QCM' });
            return;
        }

        // Composer : la barre
        if (d.qfRetour !== undefined) {
            const revenir = async () => {
                etat.modifie = false;
                etat.vue = 'liste';
                if (!etat.mesQcm) await chargerMesQcm();
                dessinerListe();
            };
            if (etat.modifie && etatDuQcm(etat.titre, etat.questions).n) {
                showConfirm('Revenir à « Mes QCM » sans enregistrer ? Ce que vous avez écrit ici sera perdu.',
                    revenir, { bouton: 'Revenir sans enregistrer', titre: 'Changements non enregistrés' });
            } else revenir();
            return;
        }
        if (d.qfEleve !== undefined) {
            etat.apercuEleve = d.qfEleve === '1';
            racine.querySelectorAll('[data-qf-eleve]').forEach(x =>
                x.setAttribute('aria-pressed', String(x.dataset.qfEleve === d.qfEleve)));
            dessinerQuestions();
            return;
        }
        if (d.qfEnregistrer) { await enregistrer(d.qfEnregistrer === 'seance'); return; }

        // Composer : les cartes
        if (d.qfAjouterQ !== undefined) {
            etat.questions.push(questionVide(etat.reglages.propositions));
            etat.modifie = true;
            dessinerQuestions(`.qf-carte[data-q="${etat.questions.length - 1}"] .qf-enonce`);
            majPied();
            return;
        }
        const carte = b.closest('.qf-carte');
        if (carte) {
            const i = Number(carte.dataset.q);
            const q = etat.questions[i];
            if (d.qfMonter !== undefined || d.qfDescendre !== undefined) {
                const sens = d.qfMonter !== undefined ? -1 : 1;
                etat.questions = deplacer(etat.questions, i, sens);
                etat.modifie = true;
                dessinerQuestions(`.qf-carte[data-q="${i + sens}"] [data-qf-${sens < 0 ? 'monter' : 'descendre'}]`);
                majPied();
                return;
            }
            if (d.qfDupliquer !== undefined) {
                etat.questions.splice(i + 1, 0, dupliquerQuestion(q));
                etat.modifie = true;
                dessinerQuestions(`.qf-carte[data-q="${i + 1}"] .qf-enonce`);
                majPied();
                return;
            }
            if (d.qfRetirer !== undefined) {
                const ote = () => {
                    etat.questions.splice(i, 1);
                    if (!etat.questions.length) etat.questions = [questionVide(etat.reglages.propositions)];
                    etat.modifie = true;
                    dessinerQuestions();
                    dessinerSource();
                    majPied();
                };
                if (questionVierge(q)) ote();
                else showConfirm(`Retirer la question ${i + 1} ?`, ote, { bouton: 'Retirer', titre: 'Retirer une question' });
                return;
            }
            // LES RÉPONSES PROPOSÉES PAR LE CALCUL (remarque 103, piste 2) :
            // ce qui est écrit reste, les cases vides se remplissent.
            if (d.qfCalcul !== undefined) {
                const lu = lireLeCalcul(q.texte);
                if (!lu) return;
                etat.questions[i] = remplirAvecLeCalcul(q, lu, etat.reglages.propositions);
                delete etat.questions[i].origine;
                etat.modifie = true;
                dessinerQuestions(`.qf-carte[data-q="${i}"] .qf-enonce`);
                majPied();
                showToast(`Propositions remplies : ${lu.juste} et ${lu.leurres.length} erreur${lu.leurres.length > 1 ? 's' : ''} classique${
                    lu.leurres.length > 1 ? 's' : ''}, avec leur pourquoi. Relisez-les.`, 'success', 5000);
                return;
            }
            if (d.qfAjouterP !== undefined) {
                q.propositions.push({ texte: '', juste: false, pourquoi: '' });
                etat.modifie = true;
                dessinerQuestions(`.qf-carte[data-q="${i}"] [data-p="${q.propositions.length - 1}"] .qf-prop-texte`);
                majPied();
                return;
            }
            if (d.qfRetirerP !== undefined) {
                q.propositions.splice(Number(d.qfRetirerP), 1);
                etat.modifie = true;
                dessinerQuestions();
                majPied();
                return;
            }
        }

        // Les sources
        if (d.qfSource) { etat.source = d.qfSource; dessinerSource(); return; }
        if (d.qfGenerer !== undefined) {
            const g = etat.gen;
            const coches = (g.liste || []).filter(t => g.themes.has(t.id));
            const parId = new Map();
            coches.forEach(t => t.exercices.forEach(e => parId.set(e.id, e)));
            b.disabled = true;
            b.textContent = 'Le logiciel compose…';
            const { composerUnQcm } = await import('../core/qcmGenere.js');
            const r = composerUnQcm([...parId.values()], g.n, `gen-${Date.now()}`, signaturesPresentes(), etat.reglages);
            // UN TITRE PROPOSÉ, s'il n'y en a pas : les thèmes et le niveau.
            if (!etat.titre.trim()) {
                etat.titre = `${coches.map(t => t.nom).join(', ')} — ${g.niveau}`.slice(0, 120);
                const champ = racine.querySelector('[data-qf-titre]');
                if (champ) champ.value = etat.titre;
            }
            g.dit = r.questions.length < g.n
                ? `${r.questions.length} questions seulement : ces thèmes n'en ont pas donné davantage de différentes.`
                : `${r.questions.length} questions, tirées de ${r.parExercice.size} exercice${r.parExercice.size > 1 ? 's' : ''} : `
                    + `${[...r.parExercice].map(([t, n]) => `${t}${n > 1 ? ` (${n})` : ''}`).join(', ')}. Relisez-les à gauche.`;
            if (r.questions.length) ajouterQuestions(r.questions);
            else dessinerSource();
            return;
        }
        if (d.qfCollerOk !== undefined) {
            const lu = lireUneListe(etat.coller);
            if (!lu.questions.length) return;
            // UNE QUESTION SIGNALÉE PASSE QUAND MÊME : elle arrive en carte, et
            // la carte dit ce qui lui manque. Refuser toute la liste pour une
            // étoile oubliée ferait recoller vingt questions.
            ajouterQuestions(lu.questions.map(q => ({
                texte: q.texte, explication: q.explication,
                propositions: q.propositions.map(p => ({ texte: p.texte, juste: p.juste, pourquoi: p.pourquoi }))
            })));
            etat.coller = '';
            dessinerSource();
            return;
        }
        if (d.qfPioche !== undefined) { ajouterQuestions([etat.banque[Number(d.qfPioche)]]); return; }
        if (d.qfExo) {
            const { getExerciseById } = await import('../data/catalog.js');
            etat.exo = getExerciseById(d.qfExo);
            await tirer();
            return;
        }
        if (d.qfAutreExo !== undefined) { etat.exo = null; etat.tirees = null; dessinerSource(); return; }
        if (d.qfRetirerTirage !== undefined) { await tirer(); return; }
        if (d.qfTiree !== undefined) { ajouterQuestions([etat.tirees.questions[Number(d.qfTiree)]]); return; }
        if (d.qfToutAjouter !== undefined) {
            const deja = signaturesPresentes();
            ajouterQuestions(etat.tirees.questions.filter(q => !deja.has(signatureDe(q))));
        }
    });

    // L'OUVERTURE : « Mes QCM » s'il y en a, le compositeur sinon — un
    // professeur qui n'en a aucun ne vient pas lire une liste vide.
    dessinerListe();
    await chargerMesQcm();
    if (Array.isArray(etat.mesQcm) && !etat.mesQcm.length) nouveau();
    else dessinerListe();
}
