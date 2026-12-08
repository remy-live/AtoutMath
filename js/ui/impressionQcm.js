// LE QCM SUR PAPIER — le sujet, la grille-réponse, les sujets A et B, le corrigé.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 101 : « Bah non il faut faire 2,3,4 ». Le lot 4 du QCM
// (docs/qcm.md) : tout ne se passe pas sur une tablette. On imprime :
//
//   · LE SUJET — les questions et leurs propositions, A, B, C… Il ne porte
//     aucune case : on coche sur la grille, et le sujet resservira ;
//   · LA GRILLE-RÉPONSE, sur une page à part — une ligne par question, une
//     case par proposition, ronde quand il n'y a qu'une bonne réponse,
//     carrée quand il peut y en avoir plusieurs (la même convention qu'à
//     l'écran). On ramasse la grille, et l'on corrige d'un coup d'œil ;
//   · SUJETS A ET B — le même QCM, questions et propositions dans un autre
//     ordre, chacun avec SA grille ;
//   · LE CORRIGÉ DU PROFESSEUR — la grille de chaque sujet, bonnes cases
//     noircies, à poser sur les copies.
//
// LES FRACTIONS S'EMPILENT SUR LE PAPIER AUSSI (Rémy : « je ne veux que des
// fractions en colonnes ») : on écrit chaque ligne avec `dessinerLigne`, le
// tracé des fiches, et une ligne qui porte une fraction prend la hauteur
// qu'il lui faut.

import { showModal, showToast } from './modal.js';
import { auServeur } from '../core/espaceProf.js';
import { sujetsPapier, corrigeEnLettres, lettreDe } from '../core/qcm.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ── LA PAGE ──────────────────────────────────────────────────────────────
const PAGE = { w: 210, h: 297, marge: 15 };
const TAILLE = 4.0;              // le corps du texte, en millimètres (≈ 11,3 pt)
const PT = (mm) => mm / 0.3528;  // jsPDF compte les tailles de police en points

/**
 * FABRIQUER LE PDF. Rend le document jsPDF ; l'appelant l'enregistre.
 *
 * @param {Function} JsPDF       le constructeur (voir `chargerJsPDF`)
 * @param {object} outils        { dessinerLigne, morceauxLigne, pourPdf, teindreDoc }
 * @param {object} qcm           le QCM, clé comprise
 * @param {{deux:boolean, corrige:boolean}} o
 */
export function fabriquerLePdf(JsPDF, outils, qcm, o) {
    const { dessinerLigne, morceauxLigne, pourPdf, teindreDoc } = outils;
    const doc = teindreDoc(new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }));
    const sujets = sujetsPapier(qcm, { deux: o.deux, autre: o.deux && o.autre ? o.autre : null });
    const largeur = PAGE.w - 2 * PAGE.marge;
    let premiere = true;
    const nouvellePage = () => { if (!premiere) doc.addPage(); premiere = false; };

    const aUneFraction = (ligne) => morceauxLigne(ligne, true).some(m => m.num !== undefined);
    /** Écrire un texte sur `largeur`, fractions comprises ; rend l'ordonnée d'après. */
    const ecrire = (texte, x, y, w, { gras = false, italique = false } = {}) => {
        doc.setFont('helvetica', gras ? 'bold' : italique ? 'italic' : 'normal');
        doc.setFontSize(PT(TAILLE));
        for (const ligne of doc.splitTextToSize(String(texte), w)) {
            if (aUneFraction(ligne)) {
                dessinerLigne(doc, ligne, x, y + TAILLE * 1.25, { taille: TAILLE }, true);
                y += TAILLE * 2.65;
            } else {
                doc.text(pourPdf(ligne), x, y + TAILLE);
                y += TAILLE * 1.45;
            }
        }
        return y;
    };
    /** La hauteur que prendrait ce texte, sans l'écrire — pour ne pas couper une question. */
    const hauteur = (texte, w) => {
        doc.setFontSize(PT(TAILLE));
        return doc.splitTextToSize(String(texte), w)
            .reduce((h, l) => h + (aUneFraction(l) ? TAILLE * 2.65 : TAILLE * 1.45), 0);
    };

    /** L'en-tête d'une page d'élève : les champs à remplir, le titre, le sujet. */
    const entete = (titre, nomSujet, sousTitre, { eleve = true } = {}) => {
        let y = PAGE.marge;
        // LE CORRIGÉ EST AU PROFESSEUR : pas de nom à écrire en tête.
        if (eleve) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            doc.text(pourPdf('Nom : ..................................  Prénom : ..............................  Classe : ..........'),
                PAGE.marge, y + 3);
            y += 10;
        }
        doc.setTextColor(20, 20, 20);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.text(pourPdf(titre), PAGE.marge, y + 4, { maxWidth: largeur - 30 });
        if (nomSujet) {
            doc.setDrawColor(20, 20, 20);
            doc.setLineWidth(0.5);
            doc.roundedRect(PAGE.w - PAGE.marge - 26, y - 2, 26, 9, 2, 2, 'S');
            doc.setFontSize(12);
            doc.text(pourPdf(`Sujet ${nomSujet}`), PAGE.w - PAGE.marge - 13, y + 4.2, { align: 'center' });
        }
        y += 9;
        if (sousTitre) {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(9.5);
            doc.setTextColor(70, 70, 70);
            for (const l of doc.splitTextToSize(pourPdf(sousTitre), largeur)) { doc.text(l, PAGE.marge, y + 3); y += 4.4; }
            doc.setTextColor(20, 20, 20);
        }
        doc.setDrawColor(150, 150, 150);
        doc.setLineWidth(0.3);
        doc.line(PAGE.marge, y + 2, PAGE.w - PAGE.marge, y + 2);
        return y + 6;
    };

    // ── LE SUJET ─────────────────────────────────────────────────────────
    const sujet = (s) => {
        nouvellePage();
        let y = entete(qcm.titre, s.nom, 'Lis toutes les propositions. Réponds sur la GRILLE-RÉPONSE : une case ronde, '
            + 'une seule bonne réponse ; une case carrée, il peut y en avoir plusieurs.');
        const retrait = 8;
        s.questions.forEach((q, i) => {
            const besoin = hauteur(q.texte, largeur - retrait)
                + q.propositions.reduce((h, p) => h + hauteur(p.texte, largeur - retrait - 8), 0) + 6;
            if (y + Math.min(besoin, 120) > PAGE.h - PAGE.marge) {
                nouvellePage();
                y = entete(qcm.titre, s.nom, '');
            }
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(PT(TAILLE));
            doc.text(`${i + 1}.`, PAGE.marge, y + TAILLE);
            y = ecrire(q.texte, PAGE.marge + retrait, y, largeur - retrait, { gras: true });
            if (q.plusieurs) {
                doc.setFont('helvetica', 'italic');
                doc.setFontSize(9);
                doc.setTextColor(70, 70, 70);
                doc.text(pourPdf('Plusieurs réponses possibles'), PAGE.marge + retrait, y + 2.6);
                doc.setTextColor(20, 20, 20);
                y += 4.6;
            }
            q.propositions.forEach((p, k) => {
                if (y > PAGE.h - PAGE.marge - 10) { nouvellePage(); y = entete(qcm.titre, s.nom, ''); }
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(PT(TAILLE));
                doc.text(`${lettreDe(k)}.`, PAGE.marge + retrait, y + TAILLE + (/\d\/\d/.test(p.texte) ? TAILLE * 0.25 : 0));
                y = ecrire(p.texte, PAGE.marge + retrait + 8, y, largeur - retrait - 8);
            });
            y += 4;
        });
    };

    // ── LA GRILLE ────────────────────────────────────────────────────────
    /**
     * Une ligne par question, une case par proposition ; en deux blocs côte à
     * côte au-delà de trente questions. `corrige` noircit les bonnes cases.
     */
    const grille = (s, corrige) => {
        nouvellePage();
        let y = entete(corrige ? `${qcm.titre} — corrigé` : qcm.titre, s.nom, corrige
            ? `Corrigé${s.nom ? ` du sujet ${s.nom}` : ''} : ${corrigeEnLettres(s).join(' · ')}`
            : 'Grille-réponse. Coche la case de la bonne réponse — ou des bonnes, quand la case est carrée. '
                + 'Pour changer d\'avis, noircis la case entièrement et entoure la bonne.', { eleve: !corrige });
        if (!corrige) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text(pourPdf('GRILLE-RÉPONSE'), PAGE.marge, y + 3);
            y += 8;
        }
        const n = s.questions.length;
        const blocs = n > 30 ? 2 : 1;
        const parBloc = Math.ceil(n / blocs);
        const maxProps = Math.max(...s.questions.map(q => q.propositions.length));
        const largeurBloc = (largeur - (blocs - 1) * 8) / blocs;
        const colNum = 14;
        const col = Math.min(13, (largeurBloc - colNum) / maxProps);
        const ligneH = Math.min(8, (PAGE.h - PAGE.marge - y - 8) / (parBloc + 1));
        const r = Math.min(2.4, col * 0.28, ligneH * 0.33);
        for (let b = 0; b < blocs; b++) {
            const x0 = PAGE.marge + b * (largeurBloc + 8);
            let yy = y;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            for (let k = 0; k < maxProps; k++) {
                doc.text(lettreDe(k), x0 + colNum + col * k + col / 2, yy + ligneH * 0.65, { align: 'center' });
            }
            yy += ligneH;
            s.questions.slice(b * parBloc, (b + 1) * parBloc).forEach((q, j) => {
                const i = b * parBloc + j;
                if (i % 2 === 0) {
                    doc.setFillColor(242, 242, 242);
                    doc.rect(x0, yy, colNum + col * maxProps, ligneH, 'F');
                }
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(10);
                doc.setTextColor(20, 20, 20);
                doc.text(String(i + 1), x0 + colNum - 4, yy + ligneH * 0.66, { align: 'right' });
                q.propositions.forEach((p, k) => {
                    const cx = x0 + colNum + col * k + col / 2;
                    const cy = yy + ligneH / 2;
                    doc.setDrawColor(40, 40, 40);
                    doc.setLineWidth(0.35);
                    doc.setFillColor(20, 20, 20);
                    const plein = corrige && p.juste ? 'FD' : 'S';
                    if (q.plusieurs) doc.rect(cx - r, cy - r, 2 * r, 2 * r, plein);
                    else doc.circle(cx, cy, r, plein);
                });
                yy += ligneH;
            });
        }
        if (corrige) {
            const reg = qcm.reglages || {};
            const pen = Number(reg.penalite) || 0;
            const yb = y + (parBloc + 1) * ligneH + 6;
            ecrire(`Barème : une bonne réponse vaut 1 point. Plusieurs bonnes réponses : (cases justes cochées − cases fausses `
                + `cochées) ÷ nombre de bonnes réponses. Une faute ${pen === 1 ? 'coûte toute la question' : pen === 0.5
                    ? 'coûte la moitié de la question' : 'ne coûte rien'} ; la note ne descend pas sous zéro.`,
            PAGE.marge, Math.min(yb, PAGE.h - PAGE.marge - 14), largeur, { italique: true });
        }
    };

    for (const s of sujets) { sujet(s); grille(s, false); }
    if (o.corrige) for (const s of sujets) grille(s, true);
    return { doc, pages: doc.getNumberOfPages(), sujets: sujets.length,
        variees: sujets[1] ? sujets[1].questions.filter(q => q.variee).length : 0 };
}

/**
 * LA FENÊTRE : deux choix, et ce qu'on va recevoir dit en clair avant de
 * fabriquer — « 5 pages : sujet A, sa grille… ».
 */
export async function ouvrirLImpressionDuQcm(id) {
    const r = await auServeur('/teacher/qcm', { action: 'lire', id });
    if (r.erreur || !r.qcm) { showToast(r.erreur || 'Ce QCM ne se relit pas.', 'error'); return; }
    const qcm = r.qcm;
    // LES QUESTIONS QUI SAVENT D'OÙ ELLES VIENNENT (remarque 103, piste 3) :
    // tirées d'un exercice, et pas retouchées depuis.
    const tirees = (qcm.questions || []).filter(q => q.origine).length;
    const fenetre = showModal(`Imprimer « ${esc(qcm.titre)} »`, `<div style="display:grid; gap:12px" data-qr>
        <fieldset style="border:0; padding:0; margin:0; display:grid; gap:8px">
            <legend style="font-weight:750; margin-bottom:6px">Les sujets</legend>
            <label style="display:flex; gap:8px; align-items:center"><input type="radio" name="qr-sujets" value="1" checked>
                Un seul sujet</label>
            <label style="display:flex; gap:8px; align-items:flex-start"><input type="radio" name="qr-sujets" value="2">
                <span>Deux sujets, A et B — questions et propositions dans un autre ordre, chacun avec sa grille</span></label>
        </fieldset>
        ${tirees ? `<label style="display:flex; gap:8px; align-items:flex-start" data-qr-varier-ligne hidden>
            <input type="checkbox" data-qr-varier checked>
            <span>Dans le sujet B, d'autres nombres pour ${tirees === 1 ? 'la question tirée' : `les ${tirees} questions tirées`}
                d'un exercice — la même question, pas les mêmes réponses</span></label>` : ''}
        <label style="display:flex; gap:8px; align-items:center"><input type="checkbox" data-qr-corrige checked>
            Ajouter le corrigé du professeur (les grilles, bonnes cases noircies)</label>
        <p class="qr-dit" data-qr-dit style="margin:0; color:var(--text-muted); font-size:.9rem"></p>
        <div style="display:flex; justify-content:flex-end">
            <button type="button" class="ec-bouton" data-qr-pdf>Fabriquer le PDF</button>
        </div>
    </div>`, { width: '520px' });
    const racine = fenetre.element.querySelector('[data-qr]');
    const choix = () => ({
        deux: racine.querySelector('[name="qr-sujets"]:checked').value === '2',
        corrige: racine.querySelector('[data-qr-corrige]').checked,
        varier: !!(racine.querySelector('[data-qr-varier]') || {}).checked
    });
    const dire = () => {
        const o = choix();
        const ligne = racine.querySelector('[data-qr-varier-ligne]');
        if (ligne) ligne.hidden = !o.deux;
        const parts = (o.deux ? ['A', 'B'] : ['']).flatMap(n => [`le sujet${n ? ` ${n}` : ''}`, `sa grille-réponse`]);
        if (o.corrige) parts.push(o.deux ? 'les deux corrigés' : 'le corrigé');
        racine.querySelector('[data-qr-dit]').textContent = `Vous recevrez, dans l'ordre : ${parts.join(', ')}. `
            + `${qcm.questions.length} question${qcm.questions.length > 1 ? 's' : ''}.`;
    };
    racine.addEventListener('change', dire);
    dire();
    racine.querySelector('[data-qr-pdf]').addEventListener('click', async (ev) => {
        const b = ev.currentTarget;
        b.disabled = true;
        b.textContent = 'Fabrication…';
        try {
            const [{ chargerJsPDF }, rendu] = await Promise.all([import('./printSheet.js'), import('./ficheRendu.js')]);
            const JsPDF = await chargerJsPDF();
            const o = choix();
            if (o.deux && o.varier && tirees) {
                const [{ autreVersion }, { getExerciseById }] = await Promise.all([
                    import('../core/qcmGenere.js'), import('../data/catalog.js')]);
                o.autre = (q, rang) => (q && q.origine ? autreVersion(q, getExerciseById, `${qcm.id}|B|${rang}`) : null);
            }
            const { doc, pages, variees } = fabriquerLePdf(JsPDF, rendu, qcm, o);
            const nom = qcm.titre.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'qcm';
            doc.save(`${nom}${o.deux ? ' — sujets A et B' : ''}.pdf`);
            fenetre.close();
            showToast(`Le PDF est dans vos téléchargements — ${pages} page${pages > 1 ? 's' : ''}${variees
                ? `, dont ${variees} question${variees > 1 ? 's' : ''} du sujet B avec d'autres nombres` : ''}.`, 'success', 6000);
        } catch (e) {
            console.error('[qcm] PDF', e);
            showToast(`Le PDF n'a pas pu être fabriqué : ${e.message || e}`, 'error');
            b.disabled = false;
            b.textContent = 'Fabriquer le PDF';
        }
    });
}
