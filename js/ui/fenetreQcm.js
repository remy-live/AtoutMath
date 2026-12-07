// LA FENÊTRE DU QCM DU PROFESSEUR — en choisir un, ou en coller un nouveau.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 95 : « générer FACILEMENT un qcm ». Le premier geste est donc
// celui qu'on fait déjà : écrire ses questions dans un document, puis les
// COLLER — sur le modèle de la liste Pronote (docs/qcm.md). On devine, on
// montre ce qu'on a compris à côté, on dit ce qui ne va pas avant
// d'enregistrer, et rien n'est jeté en silence.
//
// Elle s'ouvre quand on ajoute « QCM du Professeur » à une séance : on y
// choisit le QCM, et c'est elle qui pose l'étape, réglée (son identifiant,
// son titre, son nombre de questions). L'éditeur question par question vient
// au lot suivant.

import { showModal, showToast } from './modal.js';
import { auServeur } from '../core/espaceProf.js';
import { lireUneListe, plusieursBonnes, lettreDe, enTexte } from '../core/qcm.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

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

const STYLE = `<style>
    .qf { display: grid; gap: 16px; }
    .qf-mes { display: flex; flex-direction: column; gap: 6px; max-height: 190px; overflow: auto; }
    .qf-ligne { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 10px;
        border: 1px solid var(--border); background: var(--bg-app); }
    .qf-ligne b { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; color: var(--text-main); }
    .qf-ligne span { font-size: .84rem; color: var(--text-muted); white-space: nowrap; }
    .qf-deux { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 16px; }
    .qf-champ { width: 100%; box-sizing: border-box; font: inherit; padding: 9px 12px; border-radius: 10px;
        border: 1px solid var(--border); background: var(--bg-panel); color: var(--text-main); }
    .qf-texte { min-height: 280px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .88rem;
        line-height: 1.5; resize: vertical; }
    .qf-apercu { border: 1px dashed var(--border); border-radius: 12px; padding: 10px 14px; max-height: 360px;
        overflow: auto; background: var(--bg-app); }
    .qf-q { margin: 0 0 12px; }
    .qf-q p { margin: 0 0 4px; font-weight: 700; white-space: pre-line; color: var(--text-main); }
    .qf-q ol { margin: 0; padding-left: 0; list-style: none; display: grid; gap: 2px; }
    .qf-q li { color: var(--text-main); }
    .qf-q li.qf-bonne { color: var(--success-texte); font-weight: 700; }
    .qf-q small { color: var(--text-muted); }
    .qf-alerte { margin: 0; padding: 8px 12px; border-radius: 10px; color: var(--warning-texte);
        background: color-mix(in srgb, var(--warning) 14%, var(--bg-panel)); }
    .qf-reglages { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
    .qf-reglages label { display: flex; align-items: center; gap: 8px; font-size: .92rem; color: var(--text-main); }
    .qf-pied { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; align-items: center; }
    .qf-note { font-size: .84rem; color: var(--text-muted); margin: 0; }
</style>`;

/** L'aperçu de ce que le logiciel a compris, et ce qui empêche d'enregistrer. */
function apercuHtml(lu) {
    if (!lu.questions.length) return '<p class="qf-note">Collez vos questions à gauche : elles s\'affichent ici comme l\'élève les verra.</p>';
    return lu.questions.map((q, i) => `<div class="qf-q">
        <p>${i + 1}. ${afficherEnColonnes(q.texte)}${plusieursBonnes(q) ? ' <small>— plusieurs réponses</small>' : ''}</p>
        <ol>${q.propositions.map((p, k) => `<li class="${p.juste ? 'qf-bonne' : ''}">${lettreDe(k)}. ${afficherEnColonnes(p.texte)}${
            p.juste ? ' ✓' : ''}${p.pourquoi ? ` <small>— ${afficherEnColonnes(p.pourquoi)}</small>` : ''}</li>`).join('')}</ol>
        ${q.explication ? `<small>Explication : ${afficherEnColonnes(q.explication)}</small>` : ''}
    </div>`).join('');
}

/**
 * @param {{quandChoisi: function({id:string, titre:string, questions:number})}} opts
 */
export async function ouvrirLaFenetreDuQcm({ quandChoisi }) {
    const fenetre = showModal('QCM du professeur', `${STYLE}
        <div class="qf">
            <section>
                <h3 class="ec-h3">Mes QCM</h3>
                <div class="qf-mes" data-qf-mes><p class="qf-note">On cherche vos QCM…</p></div>
            </section>
            <section>
                <h3 class="ec-h3">En écrire un nouveau</h3>
                <p class="qf-note">Écrivez ou collez vos questions comme dans un document : une étoile
                    après la bonne réponse, <b>//</b> pour dire pourquoi une proposition est fausse,
                    « Réponses : A, C » quand il y en a plusieurs. Les bonnes réponses restent sur le
                    serveur : la page de l'élève ne les reçoit jamais.</p>
                <input class="qf-champ" data-qf-titre type="text" maxlength="120" placeholder="Titre — par exemple : Fractions, rappels">
                <div class="qf-deux" style="margin-top: 10px">
                    <textarea class="qf-champ qf-texte" data-qf-texte spellcheck="false"
                        aria-label="Les questions du QCM" placeholder="${esc(EXEMPLE)}"></textarea>
                    <div class="qf-apercu" data-qf-apercu aria-live="polite"></div>
                </div>
                <div class="qf-reglages" style="margin-top: 10px">
                    <label>Après le rendu, l'élève voit
                        <select class="qf-champ" data-qf-montrer style="width: auto">
                            <option value="pourquoi">la bonne réponse et le pourquoi</option>
                            <option value="bonne">la bonne réponse</option>
                            <option value="rien">seulement juste ou faux</option>
                        </select></label>
                    <label>Une faute coûte
                        <select class="qf-champ" data-qf-penalite style="width: auto">
                            <option value="0">rien</option>
                            <option value="0.5">la moitié de la question</option>
                            <option value="1">toute la question</option>
                        </select></label>
                    <label><input type="checkbox" data-qf-melange> Mélanger pour chaque élève</label>
                </div>
            </section>
            <div data-qf-alertes></div>
            <div class="qf-pied">
                <p class="qf-note" data-qf-dit></p>
                <button type="button" class="ec-bouton" data-qf-enregistrer disabled>Enregistrer et l'ajouter à la séance</button>
            </div>
        </div>`, { width: '920px' });
    const el = fenetre.element;
    const $ = (s) => el.querySelector(s);

    // MES QCM, du plus récent au plus ancien.
    auServeur('/teacher/qcm', { action: 'lister' }).then((r) => {
        const zone = $('[data-qf-mes]');
        if (!zone) return;
        if (r.erreur) { zone.innerHTML = `<p class="qf-note">${esc(r.erreur)}</p>`; return; }
        const liste = r.qcms || [];
        zone.innerHTML = liste.length ? liste.map(q => `<div class="qf-ligne">
                <b>${esc(q.titre)}</b><span>${q.questions} question${q.questions > 1 ? 's' : ''}</span>
                <button type="button" class="ec-bouton ec-bouton--doux" data-qf-modifier="${esc(q.id)}">Modifier</button>
                <button type="button" class="ec-bouton ec-bouton--doux" data-qf-choisir="${esc(q.id)}">Choisir</button>
            </div>`).join('')
            : '<p class="qf-note">Aucun pour l\'instant : écrivez le premier ci-dessous.</p>';
        // MODIFIER, C'EST RECOLLER : le QCM revient dans la zone, sous la forme
        // où on l'avait écrit, et s'enregistre sous le même identifiant — les
        // séances qui le portent suivent. Les copies déjà rendues gardent la
        // correction qu'elles ont reçue : on le dit avant qu'on enregistre.
        zone.querySelectorAll('[data-qf-modifier]').forEach(b => b.addEventListener('click', async () => {
            const r = await auServeur('/teacher/qcm', { action: 'lire', id: b.dataset.qfModifier });
            if (r.erreur || !r.qcm) { showToast(r.erreur || 'Ce QCM ne se relit pas.', 'error'); return; }
            enModification = r.qcm.id;
            $('[data-qf-titre]').value = r.qcm.titre || '';
            $('[data-qf-texte]').value = enTexte(r.qcm);
            const reg = r.qcm.reglages || {};
            $('[data-qf-montrer]').value = reg.montrer || 'pourquoi';
            $('[data-qf-penalite]').value = String(reg.penalite || 0);
            $('[data-qf-melange]').checked = !!reg.melange;
            $('[data-qf-enregistrer]').textContent = 'Enregistrer les changements et l\'ajouter à la séance';
            relire();
            $('[data-qf-dit]').textContent += ' Les copies déjà rendues gardent leur correction.';
            $('[data-qf-texte]').focus();
        }));
        zone.querySelectorAll('[data-qf-choisir]').forEach(b => b.addEventListener('click', () => {
            const q = liste.find(x => x.id === b.dataset.qfChoisir);
            fenetre.close();
            quandChoisi({ id: q.id, titre: q.titre, questions: q.questions });
        }));
    });

    let lu = { questions: [], avertissements: [] };
    /** L'identifiant du QCM qu'on modifie, ou null pour un nouveau. */
    let enModification = null;
    const relire = () => {
        lu = lireUneListe($('[data-qf-texte]').value);
        $('[data-qf-apercu]').innerHTML = apercuHtml(lu);
        $('[data-qf-alertes]').innerHTML = lu.avertissements.map(a => `<p class="qf-alerte">${esc(a)}</p>`).join('');
        const titre = $('[data-qf-titre]').value.trim();
        const pret = !!titre && lu.questions.length > 0 && !lu.avertissements.length;
        $('[data-qf-enregistrer]').disabled = !pret;
        $('[data-qf-dit]').textContent = !lu.questions.length ? ''
            : !titre ? 'Il manque un titre.'
                : lu.avertissements.length ? 'Corrigez ce qui est signalé pour enregistrer.'
                    : `${lu.questions.length} question${lu.questions.length > 1 ? 's' : ''} prête${lu.questions.length > 1 ? 's' : ''}.`;
    };
    $('[data-qf-texte]').addEventListener('input', relire);
    $('[data-qf-titre]').addEventListener('input', relire);
    relire();

    $('[data-qf-enregistrer]').addEventListener('click', async () => {
        const b = $('[data-qf-enregistrer]');
        b.disabled = true;
        const titre = $('[data-qf-titre]').value.trim();
        const r = await auServeur('/teacher/qcm', { action: 'enregistrer', qcm: {
            ...(enModification ? { id: enModification } : {}),
            titre,
            questions: lu.questions,
            reglages: {
                montrer: $('[data-qf-montrer]').value,
                penalite: Number($('[data-qf-penalite]').value),
                melange: $('[data-qf-melange]').checked
            }
        } });
        if (r.erreur) { showToast(r.erreur, 'error'); b.disabled = false; return; }
        fenetre.close();
        quandChoisi({ id: r.id, titre: r.titre, questions: r.questions });
    });
}
