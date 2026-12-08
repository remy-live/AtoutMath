// LE BILAN D'UN QCM, CE QU'ON EN FAIT — neutraliser, Pronote, la reprise.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 101 : « Bah non il faut faire 2,3,4 ». Le lot 3 du QCM
// (docs/qcm.md) porte les trois gestes qu'un professeur fait APRÈS avoir lu
// la répartition des choix, dans l'onglet « QCM » de Les bilans :
//
//   · NEUTRALISER une question mal posée : elle sort du barème pour tous, les
//     copies déjà rendues comprises — le serveur relit chaque copie à travers
//     la liste (`neutraliserCopie`, api/lib/qcm.php), et l'on peut défaire ;
//   · recopier les NOTES DANS PRONOTE : la colonne dans l'ordre de Pronote,
//     prête à coller, et le même tableau en CSV ;
//   · REFAIRE POUR CEUX QUI ONT RATÉ : un QCM des questions que la classe a
//     ratées, donné aux élèves sous un seuil — et à eux seuls.
//
// Ce fichier ne fait que les fenêtres ; le calcul est dans core/qcm.js.

import { showModal, showToast } from './modal.js';
import { auServeur } from '../core/espaceProf.js';
import { colonnePronote, csvPronote, aReprendre, questionsRatees, noteSur } from '../core/qcm.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fr = (x) => String(x).replace('.', ',');

const STYLE = `<style>
    .qb { display: grid; gap: 12px; color: var(--text-main); }
    .qb-note { margin: 0; font-size: .88rem; color: var(--text-muted); line-height: 1.45; }
    .qb-ligne { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; }
    .qb-ligne label { display: flex; gap: 8px; align-items: center; font-size: .92rem; }
    .qb-champ { font: inherit; padding: 7px 10px; border-radius: 9px; border: 1px solid var(--border);
        background: var(--bg-panel); color: var(--text-main); }
    .qb-table-zone { max-height: 46vh; overflow: auto; border: 1px solid var(--border); border-radius: 10px; }
    .qb-table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
    .qb-table th, .qb-table td { padding: 6px 10px; text-align: left; border-bottom: 1px solid var(--border); }
    .qb-table td.qb-n { text-align: right; font-weight: 700; }
    .qb-table tr:last-child td { border-bottom: 0; }
    .qb-abs { color: var(--text-muted); font-weight: 600; }
    .qb-eleves { display: grid; gap: 4px; max-height: 36vh; overflow: auto; }
    .qb-eleve { display: flex; gap: 10px; align-items: center; padding: 6px 10px; border-radius: 9px;
        border: 1px solid var(--border); background: var(--bg-app); }
    .qb-eleve span:last-child { margin-left: auto; font-weight: 700; font-variant-numeric: tabular-nums; }
    .qb-pied { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
    .qb-alerte { margin: 0; padding: 8px 10px; border-radius: 9px; color: var(--warning-texte);
        background: color-mix(in srgb, var(--warning) 14%, var(--bg-panel)); font-size: .88rem; }
</style>`;

/** NEUTRALISER une question (ou la remettre) : une requête, la phrase du résultat. */
export async function neutraliserQuestion(qcmId, rang, neutre) {
    const r = await auServeur('/teacher/qcm', { action: 'neutraliser', id: qcmId, rang, neutre });
    if (r.erreur) { showToast(r.erreur, 'error'); return false; }
    showToast(neutre
        ? `Question ${rang + 1} neutralisée : elle ne compte plus, pour aucune copie.`
        : `Question ${rang + 1} remise dans la note.`, 'success', 5000);
    return true;
}

/**
 * LES NOTES POUR PRONOTE.
 *
 * Dans Pronote, on clique la première case de la colonne du devoir et l'on
 * colle : les notes descendent dans l'ordre des élèves. On donne donc la
 * colonne SEULE, triée comme Pronote trie (le nom de famille d'abord), avec
 * à l'écran chaque nom à côté de sa note pour vérifier que les deux listes
 * ont les mêmes élèves dans le même ordre.
 */
export async function ouvrirNotesPronote(qcmId, classe) {
    const r = await auServeur('/teacher/qcm', { action: 'notes', id: qcmId, classId: classe.id });
    if (r.erreur) { showToast(r.erreur, 'error'); return; }
    const fenetre = showModal(`Notes pour Pronote — ${esc(r.titre)}`, `${STYLE}<div class="qb" data-qb></div>`, { width: '620px' });
    const racine = fenetre.element.querySelector('[data-qb]');
    let sur = 20;
    const dessiner = () => {
        const lignes = colonnePronote(r.eleves, sur);
        const rendues = lignes.filter(l => l.note !== null).length;
        racine.innerHTML = `
            <p class="qb-note">Dans Pronote, cliquez la <b>première case</b> de la colonne du devoir, puis collez :
                les notes descendent dans l'ordre alphabétique des noms. Vérifiez ci-dessous que les élèves sont
                les mêmes et dans le même ordre. « Abs » : pas de copie rendue.</p>
            <div class="qb-ligne">
                <label>Note sur
                    <select class="qb-champ" data-qb-sur>
                        <option value="20" ${sur === 20 ? 'selected' : ''}>20</option>
                        <option value="10" ${sur === 10 ? 'selected' : ''}>10</option>
                        <option value="0" ${sur === 0 ? 'selected' : ''}>le total du QCM (${fr(r.total)})</option>
                    </select></label>
                <span class="qb-note">${rendues} copie${rendues > 1 ? 's' : ''} sur ${lignes.length} élève${lignes.length > 1 ? 's' : ''}</span>
            </div>
            <div class="qb-table-zone"><table class="qb-table">
                <thead><tr><th>Élève</th><th style="text-align:right">Note${sur ? ` /${sur}` : ''}</th></tr></thead>
                <tbody>${lignes.map(l => `<tr><td>${esc(l.nom)}</td>
                    <td class="qb-n${l.note === null ? ' qb-abs' : ''}">${l.texte}</td></tr>`).join('')}</tbody>
            </table></div>
            <div class="qb-pied">
                <button type="button" class="ec-bouton ec-bouton--doux" data-qb-csv>Tableur (CSV)</button>
                <button type="button" class="ec-bouton" data-qb-copier>Copier la colonne des notes</button>
            </div>`;
    };
    dessiner();
    racine.addEventListener('change', (ev) => {
        if (ev.target.matches('[data-qb-sur]')) { sur = Number(ev.target.value); dessiner(); }
    });
    racine.addEventListener('click', async (ev) => {
        const b = ev.target.closest('button');
        if (!b) return;
        const lignes = colonnePronote(r.eleves, sur);
        if (b.dataset.qbCopier !== undefined) {
            const texte = lignes.map(l => l.texte).join('\n');
            try {
                await navigator.clipboard.writeText(texte);
                showToast(`${lignes.length} notes copiées : collez-les dans Pronote.`, 'success');
            } catch (e) {
                // LE PRESSE-PAPIERS PEUT ÊTRE REFUSÉ (page non sécurisée, réglage
                // du navigateur) : on montre la colonne à sélectionner à la main.
                showModal('La colonne à copier', `<textarea class="qb-champ" rows="12" style="width:100%">${esc(texte)}</textarea>
                    <p class="qb-note">Sélectionnez tout (Ctrl + A), copiez (Ctrl + C), puis collez dans Pronote.</p>`,
                { width: '360px' });
            }
            return;
        }
        if (b.dataset.qbCsv !== undefined) {
            const { telechargerTexte } = await import('./exporter.js');
            const nom = `${r.titre} — ${classe.name || classe.nom || 'classe'}`.replace(/[\\/:*?"<>|]+/g, ' ').trim();
            telechargerTexte(`${nom}.csv`, csvPronote(lignes, r.titre, sur), 'text/csv');
            showToast('Le tableau est dans vos téléchargements.', 'success');
        }
    });
}

/**
 * REFAIRE POUR CEUX QUI ONT RATÉ.
 *
 * Les élèves sont désignés par leur note — sous 10 sur 20 par défaut, réglable
 * —, ceux qui n'ont pas rendu NE sont PAS pris (la règle du rattrapage, voir
 * `aReprendre`). On montre la liste avec ses cases avant d'envoyer : le
 * professeur connaît l'élève malade ce jour-là.
 *
 * La reprise est un QCM NEUF — les questions ratées par la classe, ou tout
 * le QCM —, avec les mêmes réglages : sa copie est une autre copie, sa note
 * une autre note, et le bilan du QCM d'origine ne bouge pas.
 *
 * @param {object} bilan  le bilan du QCM (bilanDUnQcm, au serveur)
 * @param {object} classe { id, name }
 */
export async function ouvrirRepriseQcm(bilan, classe) {
    const [rn, rl] = await Promise.all([
        auServeur('/teacher/qcm', { action: 'notes', id: bilan.id, classId: classe.id }),
        auServeur('/teacher/qcm', { action: 'lire', id: bilan.id })]);
    if (rn.erreur || rl.erreur) { showToast(rn.erreur || rl.erreur, 'error'); return; }
    const qcm = rl.qcm;
    const ratees = questionsRatees(bilan);
    const fenetre = showModal(`Refaire « ${esc(qcm.titre)} »`, `${STYLE}<div class="qb" data-qb></div>`, { width: '560px' });
    const racine = fenetre.element.querySelector('[data-qb]');
    const etat = { seuil: 10, quoi: ratees.length ? 'ratees' : 'tout', decoches: new Set() };
    const dessiner = () => {
        const qui = aReprendre(rn.eleves, etat.seuil);
        const sans = rn.eleves.filter(e => e.points === null || e.points === undefined).length;
        const n = etat.quoi === 'ratees' ? ratees.length : qcm.questions.length;
        racine.innerHTML = `
            <div class="qb-ligne">
                <label>Les élèves dont la note est sous
                    <input class="qb-champ" data-qb-seuil type="number" min="1" max="20" step="0.5" value="${etat.seuil}"
                        style="width: 5.5em"> / 20</label>
            </div>
            <div class="qb-ligne">
                <label><input type="radio" name="qb-quoi" value="ratees" ${etat.quoi === 'ratees' ? 'checked' : ''}
                    ${ratees.length ? '' : 'disabled'}> Les questions que la classe a ratées
                    ${ratees.length ? `(${ratees.map(r => r + 1).join(', ')})` : '(aucune sous 50 %)'}</label>
                <label><input type="radio" name="qb-quoi" value="tout" ${etat.quoi === 'tout' ? 'checked' : ''}>
                    Tout le QCM (${qcm.questions.length} questions)</label>
            </div>
            ${qui.length ? `<div class="qb-eleves">${qui.map(e => `<label class="qb-eleve">
                    <input type="checkbox" data-qb-eleve="${esc(e.id)}" ${etat.decoches.has(e.id) ? '' : 'checked'}>
                    <span>${esc(e.nom)}</span><span>${fr(noteSur(e.points, e.total, 20))} / 20</span></label>`).join('')}</div>`
                : '<p class="qb-alerte">Personne n\'est sous ce seuil.</p>'}
            ${sans ? `<p class="qb-note">${sans > 1 ? `${sans} élèves n'ont pas rendu de copie : ce n'est pas
                la notion qui leur manque, ils ne sont pas pris.` : `1 élève n'a pas rendu de copie : ce n'est pas la
                notion qui lui manque, il n'est pas pris.`}</p>` : ''}
            <p class="qb-note">Ils recevront « ${esc(qcm.titre)} — reprise » (${n} question${n > 1 ? 's' : ''}, mêmes
                réglages) sur leur écran d'accueil. Les autres n'y touchent pas.</p>
            <div class="qb-pied">
                <button type="button" class="ec-bouton" data-qb-donner ${qui.length && n ? '' : 'disabled'}>Donner la reprise</button>
            </div>`;
    };
    dessiner();
    racine.addEventListener('change', (ev) => {
        const t = ev.target;
        if (t.matches('[data-qb-seuil]')) { etat.seuil = Number(t.value) || 10; dessiner(); return; }
        if (t.name === 'qb-quoi') { etat.quoi = t.value; dessiner(); return; }
        if (t.matches('[data-qb-eleve]')) {
            if (t.checked) etat.decoches.delete(t.dataset.qbEleve); else etat.decoches.add(t.dataset.qbEleve);
        }
    });
    racine.addEventListener('click', async (ev) => {
        const b = ev.target.closest('[data-qb-donner]');
        if (!b) return;
        const eleves = aReprendre(rn.eleves, etat.seuil).filter(e => !etat.decoches.has(e.id));
        if (!eleves.length) return;
        b.disabled = true;
        b.textContent = 'On prépare la reprise…';
        // 1. LE QCM NEUF : les questions choisies, clé comprise (c'est le
        //    professeur qui lit), et les mêmes réglages.
        const rangs = etat.quoi === 'ratees' ? ratees : qcm.questions.map((_, i) => i);
        const titre = `${qcm.titre} — reprise`;
        const r = await auServeur('/teacher/qcm', { action: 'enregistrer', qcm: {
            titre,
            questions: rangs.map(i => qcm.questions[i]),
            reglages: { montrer: qcm.reglages.montrer, penalite: qcm.reglages.penalite, melange: qcm.reglages.melange }
        } });
        if (r.erreur) { showToast(r.erreur, 'error'); b.disabled = false; b.textContent = 'Donner la reprise'; return; }
        // 2. LA SÉANCE D'UNE ÉTAPE, donnée à chacun par son nom — le même
        //    chemin que « Donner » dans Préparer (`donnerAuServeur`).
        const [{ makePath, makeStep }, { donnerAuServeur }] = await Promise.all([
            import('../core/path.js'), import('../core/parcoursServeur.js')]);
        const parcours = makePath(titre, [makeStep('qcm-prof', { qcm: r.id, titre, questions: r.questions },
            { nbItems: r.questions, threshold: 0, titre })]);
        let donnes = 0;
        let erreur = '';
        for (const e of eleves) {
            const d = await donnerAuServeur(parcours, null, { studentId: e.id });
            if (d.erreur) erreur = d.erreur; else donnes++;
        }
        fenetre.close();
        if (erreur && !donnes) { showToast(erreur, 'error'); return; }
        showToast(`Reprise donnée à ${donnes} élève${donnes > 1 ? 's' : ''}${erreur ? ` — ${erreur}` : ''}.`,
            erreur ? 'error' : 'success', 6000);
    });
}
