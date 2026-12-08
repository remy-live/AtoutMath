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
//     ratées, donné aux élèves sous un seuil — et à eux seuls ;
//   · SAISIR DES GRILLES PAPIER (remarques 109 et 110) : un QCM fait sur
//     feuille entre au bilan et dans Pronote — l'élève choisi, ses lettres
//     tapées, et le serveur corrige comme une copie en ligne.
//
// Ce fichier ne fait que les fenêtres ; le calcul est dans core/qcm.js.

import { showModal, showToast } from './modal.js';
import { auServeur } from '../core/espaceProf.js';
import { colonnePronote, csvPronote, aReprendre, questionsRatees, noteSur, sujetsPapier, lireUneGrille } from '../core/qcm.js';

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
    .qb-saisie-lettres { font: inherit; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 1.15rem;
        letter-spacing: .08em; text-transform: uppercase; padding: 10px 12px; border-radius: 10px;
        border: 2px solid var(--border); background: var(--bg-panel); color: var(--text-main); width: 100%; box-sizing: border-box; }
    .qb-saisie-lettres:focus-visible { outline: 3px solid var(--primary); outline-offset: 1px; }
    .qb-cases { display: grid; grid-template-columns: repeat(auto-fill, minmax(52px, 1fr)); gap: 4px; }
    .qb-case { display: flex; flex-direction: column; align-items: center; padding: 3px 2px; border-radius: 8px;
        border: 1px solid var(--border); background: var(--bg-app); font-variant-numeric: tabular-nums; }
    .qb-case small { font-size: .7rem; color: var(--text-muted); }
    .qb-case b { font-size: .95rem; min-height: 1.2em; }
    .qb-case--juste { border-color: var(--success); color: var(--success-texte); }
    .qb-case--partiel { border-color: var(--warning); color: var(--warning-texte); }
    .qb-case--faux { border-color: var(--danger); color: var(--danger-texte); }
    .qb-case--faute { border-color: var(--danger); border-width: 2px; }
    .qb-case--neutre { border-style: dashed; opacity: .7; }
    .qb-saisie-note { font-size: 1.05rem; font-weight: 800; }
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

/**
 * SAISIR DES GRILLES PAPIER (remarques 109 et 110).
 *
 * Trente copies d'affilée : l'élève suivant sans copie est choisi tout seul
 * après chaque enregistrement, le champ se vide et garde le curseur — on ne
 * touche plus la souris. Avant d'enregistrer, chaque question se montre lue
 * (✓, ½, ✗) et la note est dite : une faute de frappe se voit sur l'écran,
 * pas sur le bulletin. Une copie que l'élève a rendue en ligne compte, et ne
 * se remplace pas ; une grille déjà saisie se remplace (faute de frappe).
 *
 * @param {string|null} qcmId  le QCM ; null : on le choisit dans la fenêtre
 * @param {{id: string}} classe
 * @param {Function} quandFini  appelée à la fermeture (le bilan se refait)
 */
export async function ouvrirSaisiePapier(qcmId, classe, quandFini = () => {}) {
    const liste = await auServeur('/teacher/qcm', { action: 'lister' });
    if (liste.erreur) { showToast(liste.erreur, 'error'); return; }
    const qcms = liste.qcms || [];
    if (!qcms.length) { showToast('Aucun QCM rangé : écrivez-en un dans Préparer, « QCM du Professeur ».', 'error'); return; }
    let saisies = 0;
    const fenetre = showModal('Saisir des grilles papier', `${STYLE}<div class="qb" data-qb></div>`,
        { width: '640px', onClose: () => { if (saisies) quandFini(); } });
    const racine = fenetre.element.querySelector('[data-qb]');
    const etat = { id: qcmId || qcms[0].id, qcm: null, eleves: [], eleve: '', sujet: 'A', variee: true, lettres: '', sujets: null };

    async function charger() {
        racine.innerHTML = '<p class="qb-note">On ouvre le QCM…</p>';
        const [rl, rc] = await Promise.all([
            auServeur('/teacher/qcm', { action: 'lire', id: etat.id }),
            auServeur('/teacher/qcm', { action: 'copies', id: etat.id, classId: classe.id })]);
        if (rl.erreur || rc.erreur) { racine.innerHTML = `<p class="qb-alerte">${esc(rl.erreur || rc.erreur)}</p>`; return; }
        etat.qcm = rl.qcm;
        etat.eleves = rc.eleves || [];
        etat.sujets = null;
        etat.eleve = (etat.eleves.find(e => !e.copie) || etat.eleves[0] || {}).id || '';
        etat.lettres = '';
        dessiner();
    }

    // LES DEUX SUJETS, tels qu'on les a imprimés — B « avec d'autres nombres »
    // compris, recalculé avec la même graine que l'impression.
    async function sujets() {
        if (etat.sujets && etat.sujets.variee === etat.variee) return etat.sujets;
        const tirees = (etat.qcm.questions || []).some(q => q.origine);
        let autre = null;
        if (etat.variee && tirees) {
            const [{ autreVersion }, { getExerciseById }] = await Promise.all([
                import('../core/qcmGenere.js'), import('../data/catalog.js')]);
            autre = (q, rang) => (q && q.origine ? autreVersion(q, getExerciseById, `${etat.qcm.id}|B|${rang}`) : null);
        }
        const [a, b] = sujetsPapier(etat.qcm, { deux: true, autre });
        etat.sujets = { A: a, B: b, variee: etat.variee, tirees };
        return etat.sujets;
    }

    async function dessiner() {
        const su = await sujets();
        const choisi = etat.eleves.find(e => e.id === etat.eleve);
        const enLigne = choisi && choisi.copie === 'en ligne';
        const restent = etat.eleves.filter(e => !e.copie).length;
        racine.innerHTML = `
            ${qcmId ? '' : `<label class="qb-ligne">QCM
                <select class="qb-champ" data-qb-qcm>${qcms.map(q => `<option value="${esc(q.id)}" ${q.id === etat.id ? 'selected' : ''}>${esc(q.titre)}</option>`).join('')}</select></label>`}
            <div class="qb-ligne">
                <label>Élève
                    <select class="qb-champ" data-qb-eleve>${etat.eleves.map(e => `<option value="${esc(e.id)}" ${e.id === etat.eleve ? 'selected' : ''}>${esc(e.prenom)}${
                        e.copie === 'en ligne' ? ` — rendue en ligne (${fr(e.points)})` : e.copie === 'papier' ? ` — saisie (${fr(e.points)})` : ''}</option>`).join('')}</select></label>
                <span class="qb-note">${restent} sans copie</span>
            </div>
            <div class="qb-ligne" role="radiogroup" aria-label="Le sujet de sa feuille">
                <label><input type="radio" name="qb-sujet" value="A" ${etat.sujet === 'A' ? 'checked' : ''}> Sujet A (ou sujet unique)</label>
                <label><input type="radio" name="qb-sujet" value="B" ${etat.sujet === 'B' ? 'checked' : ''}> Sujet B</label>
                ${su.tirees && etat.sujet === 'B' ? `<label><input type="checkbox" data-qb-variee ${etat.variee ? 'checked' : ''}>
                    le B avait d'autres nombres</label>` : ''}
            </div>
            ${enLigne ? '<p class="qb-alerte">Cet élève a rendu sa copie en ligne : c\'est elle qui compte.</p>' : `
            <label class="qb-note" for="qb-lettres">Ses réponses, dans l'ordre de la feuille : une lettre par question,
                deux collées pour plusieurs réponses (AC), un tiret pour une question vide.</label>
            <input id="qb-lettres" class="qb-saisie-lettres" data-qb-lettres autocomplete="off" spellcheck="false"
                inputmode="text" value="${esc(etat.lettres)}" placeholder="par exemple : A C BD - B">
            <div class="qb-cases" data-qb-cases></div>
            <p class="qb-note" data-qb-dit aria-live="polite"></p>
            <div class="qb-pied">
                <button type="button" class="ec-bouton" data-qb-enregistrer disabled>${choisi && choisi.copie === 'papier'
                    ? 'Remplacer sa grille' : 'Enregistrer et passer au suivant'}</button>
            </div>`}`;
        lire();
        const champ = racine.querySelector('[data-qb-lettres]');
        if (champ) { champ.focus(); champ.setSelectionRange(champ.value.length, champ.value.length); }
    }

    /** Relire ce qui est tapé : les cases, les fautes, la note. */
    function lire() {
        const zone = racine.querySelector('[data-qb-cases]');
        if (!zone || !etat.sujets) return null;
        const sujet = etat.sujets[etat.sujet];
        const g = lireUneGrille(etat.lettres, sujet, etat.qcm);
        zone.innerHTML = g.lues.map(l => {
            const cl = l.neutralisee ? 'neutre' : l.faute ? 'faute' : l.vide ? '' : l.credit >= 1 ? 'juste' : l.credit > 0 ? 'partiel' : 'faux';
            return `<span class="qb-case${cl ? ` qb-case--${cl}` : ''}"><small>${l.num}</small><b>${esc(l.lettres || (l.vide ? '–' : ''))}</b></span>`;
        }).join('');
        const dit = racine.querySelector('[data-qb-dit]');
        dit.innerHTML = g.ok
            ? `<span class="qb-saisie-note">${fr(g.points)} / ${fr(g.total)}</span> si l'on enregistre.`
            : esc(g.dits[0]) + (g.dits.length > 1 ? ` (et ${g.dits.length - 1} autre${g.dits.length > 2 ? 's' : ''})` : '');
        const b = racine.querySelector('[data-qb-enregistrer]');
        if (b) b.disabled = !g.ok;
        return g;
    }

    async function enregistrer() {
        const g = lire();
        if (!g || !g.ok) return;
        const choisi = etat.eleves.find(e => e.id === etat.eleve);
        const b = racine.querySelector('[data-qb-enregistrer]');
        b.disabled = true;
        const r = await auServeur('/teacher/qcm', { action: 'saisir', id: etat.id, classId: classe.id,
            studentId: etat.eleve, reponses: g.reponses, remplacer: !!(choisi && choisi.copie === 'papier') });
        if (r.erreur) { showToast(r.erreur, 'error'); b.disabled = false; return; }
        saisies++;
        showToast(`${choisi ? choisi.prenom : 'Copie'} : ${fr(r.corrige.points)} / ${fr(r.corrige.total)}${r.remplacee ? ' — grille remplacée' : ''}.`, 'success');
        const rc = await auServeur('/teacher/qcm', { action: 'copies', id: etat.id, classId: classe.id });
        if (!rc.erreur) etat.eleves = rc.eleves || etat.eleves;
        // L'ÉLÈVE SUIVANT SANS COPIE, dans l'ordre de la liste — celui qui vient
        // après, sinon le premier qui reste.
        const i = etat.eleves.findIndex(e => e.id === etat.eleve);
        const suivant = etat.eleves.slice(i + 1).find(e => !e.copie) || etat.eleves.find(e => !e.copie);
        if (suivant) etat.eleve = suivant.id;
        etat.lettres = '';
        dessiner();
        if (!suivant) showToast('Toutes les copies de la classe sont là.', 'success');
    }

    racine.addEventListener('input', (ev) => {
        if (ev.target.matches('[data-qb-lettres]')) { etat.lettres = ev.target.value; lire(); }
    });
    racine.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' && ev.target.matches('[data-qb-lettres]')) { ev.preventDefault(); enregistrer(); }
    });
    racine.addEventListener('change', (ev) => {
        const t = ev.target;
        if (t.matches('[data-qb-qcm]')) { etat.id = t.value; charger(); return; }
        if (t.matches('[data-qb-eleve]')) { etat.eleve = t.value; etat.lettres = ''; dessiner(); return; }
        if (t.name === 'qb-sujet') { etat.sujet = t.value; dessiner(); return; }
        if (t.matches('[data-qb-variee]')) { etat.variee = t.checked; dessiner(); }
    });
    racine.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-qb-enregistrer]')) enregistrer();
    });
    charger();
}
