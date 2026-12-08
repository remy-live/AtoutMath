// LE QCM SUR PAPIER — le sujet, la grille-réponse, les sujets A et B, le corrigé.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 101 : « Bah non il faut faire 2,3,4 ». Le lot 4 du QCM
// (docs/qcm.md) : tout ne se passe pas sur une tablette. On imprime :
//
//   · LE SUJET — les questions et leurs propositions, A, B, C… en trois
//     présentations au choix (remarque 104) : une proposition par ligne, les
//     propositions à la suite, ou un tableau. Par défaut il ne porte aucune
//     case : on coche sur la grille, et le sujet resservira — mais on peut
//     faire cocher sur le sujet lui-même ;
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

// ── LE DERNIER CHOIX DE PRÉSENTATION, RETENU ─────────────────────────────
// Un professeur qui a choisi « en tableau, cases sur le sujet » une fois le
// rechoisira : on le lui rend coché. Dans ce navigateur seulement — c'est
// une commodité, pas une donnée.
const CLE_PRESENTATION = 'atoutmath-qcm-impression';
const PRESENTATIONS = ['liste', 'ligne', 'tableau'];
const lirePresentation = () => {
    try {
        const v = JSON.parse(localStorage.getItem(CLE_PRESENTATION) || '{}');
        return { presentation: PRESENTATIONS.includes(v.presentation) ? v.presentation : 'ligne', grille: v.grille !== false };
    } catch (e) { return { presentation: 'ligne', grille: true }; }
};
const garderPresentation = (v) => {
    try { localStorage.setItem(CLE_PRESENTATION, JSON.stringify(v)); } catch (e) { /* navigation privée */ }
};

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
 * @param {{deux:boolean, corrige:boolean, presentation?:'liste'|'ligne'|'tableau', grille?:boolean,
 *          autre?:Function}} o  `grille: false` : les cases sur le sujet, pas de grille à part
 */
export function fabriquerLePdf(JsPDF, outils, qcm, o) {
    const { dessinerLigne, morceauxLigne, pourPdf, teindreDoc } = outils;
    const doc = teindreDoc(new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }));
    const sujets = sujetsPapier(qcm, { deux: o.deux, autre: o.deux && o.autre ? o.autre : null });
    const largeur = PAGE.w - 2 * PAGE.marge;
    let premiere = true;
    const nouvellePage = () => { if (!premiere) doc.addPage(); premiere = false; };

    const aUneFraction = (ligne) => morceauxLigne(ligne, true).some(m => m.num !== undefined);
    const police = ({ gras = false, italique = false } = {}) => {
        doc.setFont('helvetica', gras ? 'bold' : italique ? 'italic' : 'normal');
        doc.setFontSize(PT(TAILLE));
    };
    // UNE LIGNE QUI PORTE UNE FRACTION A SA LIGNE D'ÉCRITURE PLUS BAS
    // (TAILLE × 1,25 au lieu de TAILLE) : le numéro « 4. » d'une question,
    // la lettre « A. » d'une proposition, ou le « 1 » posé à côté de « 4/8 »
    // dans la même rangée doivent descendre d'autant, sinon ils flottent à la
    // hauteur du numérateur — vu sur la maquette de la remarque 104.
    const ABAISSE = TAILLE * 0.25;
    /** La première ligne du texte, coupée comme `ecrire` la couperait, porte-t-elle une fraction ? */
    const commenceParUneFraction = (texte, w, opts) => {
        police(opts);
        return aUneFraction(doc.splitTextToSize(String(texte), w)[0] || '');
    };
    /** Écrire un texte sur `largeur`, fractions comprises ; rend l'ordonnée d'après. */
    const ecrire = (texte, x, y, w, { gras = false, italique = false, abaisser = false } = {}) => {
        police({ gras, italique });
        // « abaisser » : le texte est SANS fraction mais voisin d'une fraction
        // sur la même rangée — on le pose sur la même ligne d'écriture.
        if (abaisser) y += ABAISSE;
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
    /**
     * La hauteur que prendrait ce texte, sans l'écrire — pour ne pas couper une
     * question. DANS LA MÊME POLICE que `ecrire` : mesurée en gras (la police
     * laissée par l'en-tête du tableau), « Combien font 3/4 + 1/4 ? » se
     * coupait ailleurs qu'à l'écriture, et la ligne du tableau, trop basse,
     * laissait « Plusieurs réponses possibles » déborder sur la suivante.
     */
    const hauteur = (texte, w, opts) => {
        police(opts);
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

    // ── LE SUJET, EN TROIS PRÉSENTATIONS ─────────────────────────────────
    //
    // Rémy, remarque 104 : « on peut faire plusieurs présentations soit celle
    // que tu as fait soit les réponses en lignes soit dans un tableau ».
    //
    //   · « liste »   — une proposition par ligne sous la question (la première) ;
    //   · « ligne »   — les propositions côte à côte, en colonnes alignées :
    //                    deux fois plus de questions par page. LA PRÉSENTATION
    //                    PAR DÉFAUT (remarque 105 : « J'aime bien la 2 ») ;
    //   · « tableau » — une ligne par question, une colonne par lettre.
    //
    // ET UN SECOND CHOIX, QUI LES TRAVERSE TOUTES : où l'élève coche. Sur une
    // GRILLE-RÉPONSE à part (le sujet resservira, on ramasse la grille), ou
    // DIRECTEMENT SUR LE SUJET — une case devant chaque proposition, et la
    // feuille ramassée est le sujet lui-même.
    // « À LA SUITE » PAR DÉFAUT — Rémy, remarque 105 : « J'aime bien la 2 ».
    const presentation = o.presentation || 'ligne';
    const surLeSujet = o.grille === false;
    const RC = 1.9;   // le rayon d'une case à cocher, en millimètres

    /** Une case à cocher : ronde pour une seule bonne réponse, carrée pour plusieurs. */
    const caseACocher = (cx, cy, plusieurs, pleine = false) => {
        doc.setDrawColor(40, 40, 40);
        doc.setLineWidth(0.35);
        doc.setFillColor(20, 20, 20);
        if (plusieurs) doc.rect(cx - RC, cy - RC, 2 * RC, 2 * RC, pleine ? 'FD' : 'S');
        else doc.circle(cx, cy, RC, pleine ? 'FD' : 'S');
    };

    /** La largeur d'un texte, fractions empilées comprises — pour ranger côte à côte. */
    const largeurDe = (texte) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(PT(TAILLE));
        return morceauxLigne(String(texte), true).reduce((w, m) => w + (m.num !== undefined
            ? Math.max(doc.getTextWidth(String(m.num)), doc.getTextWidth(String(m.den))) + 1.6
            : m.texte !== undefined ? doc.getTextWidth(pourPdf(m.texte)) : TAILLE * 1.2), 0);
    };

    // LA CONSIGNE NE PARLE DE CASES CARRÉES QUE S'IL Y EN A. Un QCM à une
    // seule bonne réponse par question — le réglage par défaut depuis la
    // remarque 106 — lisait « une case carrée, il peut y en avoir plusieurs »
    // au-dessus d'une feuille qui n'en portait aucune (vu sur la première
    // feuille imprimée).
    const avecCarrees = sujets.some(su => su.questions.some(q => q.plusieurs));
    const cases = avecCarrees
        ? 'une case ronde, une seule bonne réponse ; une case carrée, il peut y en avoir plusieurs.'
        : 'une seule bonne réponse par question.';
    const consigne = surLeSujet
        ? `Lis toutes les propositions et coche ta réponse sur cette feuille : ${cases}`
        : `Lis toutes les propositions. Réponds sur la GRILLE-RÉPONSE : ${cases}`;

    /** L'énoncé numéroté, et « plusieurs réponses » dessous ; rend l'ordonnée d'après. */
    const enonce = (q, i, y, retrait, w) => {
        const bas = commenceParUneFraction(q.texte, w, { gras: true }) ? ABAISSE : 0;
        police({ gras: true });
        doc.text(`${i + 1}.`, PAGE.marge, y + TAILLE + bas);
        y = ecrire(q.texte, PAGE.marge + retrait, y, w, { gras: true });
        if (q.plusieurs) {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(9);
            doc.setTextColor(70, 70, 70);
            doc.text(pourPdf('Plusieurs réponses possibles'), PAGE.marge + retrait, y + 2.6);
            doc.setTextColor(20, 20, 20);
            y += 4.6;
        }
        return y;
    };

    /**
     * Une proposition « A. texte », sa case devant si l'on coche sur le sujet ;
     * rend l'ordonnée d'après. `voisine` : une autre proposition de la même
     * rangée porte une fraction — on se pose sur sa ligne d'écriture.
     */
    const proposition = (q, p, k, x, y, w, voisine = false) => {
        const deCase = surLeSujet ? 2 * RC + 2.5 : 0;
        const fraction = commenceParUneFraction(p.texte, w - deCase - 7);
        const abaisser = !fraction && voisine;
        const yLigne = y + TAILLE + (fraction || abaisser ? ABAISSE : 0);
        if (surLeSujet) { caseACocher(x + RC, yLigne - TAILLE * 0.33, q.plusieurs); x += deCase; w -= deCase; }
        police({ gras: true });
        doc.text(`${lettreDe(k)}.`, x, yLigne);
        return ecrire(p.texte, x + 7, y, w - 7, { abaisser });
    };

    /** La largeur du texte À PLAT, telle que la coupure des lignes la mesure (voir le tableau). */
    const aPlat = (t) => { police(); return doc.getTextWidth(pourPdf(String(t))); };

    /**
     * LES PROPOSITIONS CÔTE À CÔTE, EN COLONNES ALIGNÉES d'une question à
     * l'autre (remarque 106). Les rangées se remplissaient selon la longueur
     * des propositions : le B de la question 5 ne tombait pas sous le B de la
     * question 6, et la page se lisait mal (vu sur la planche des
     * propositions). On pose donc `colonnes` colonnes fixes — autant que le
     * QCM a de propositions —, et toutes les A sont l'une sous l'autre.
     * Quand une proposition n'y tient pas, la question passe en DEUX colonnes
     * (A B / C D), puis en liste.
     */
    const rangees = (q, w, colonnes) => {
        const deCase = surLeSujet ? 2 * RC + 2.5 : 0;
        const besoin = q.propositions.map(p => deCase + 7 + Math.max(largeurDe(p.texte), aPlat(p.texte)) + 3);
        for (const parRangee of [...new Set([colonnes, Math.min(2, colonnes)])]) {
            const cw = w / parRangee;
            if (!besoin.every(b => b <= cw)) continue;
            const lignes = [];
            for (let i = 0; i < q.propositions.length; i += parRangee) {
                lignes.push(q.propositions.slice(i, i + parRangee).map((p, j) => ({ p, k: i + j, w: cw })));
            }
            return lignes;
        }
        return null;
    };

    const sujetEnListeOuEnLigne = (s) => {
        nouvellePage();
        let y = entete(qcm.titre, s.nom, consigne);
        const retrait = 8;
        const w = largeur - retrait;
        const colonnes = Math.max(2, ...s.questions.map(q => q.propositions.length));
        s.questions.forEach((q, i) => {
            const enRangees = presentation === 'ligne' ? rangees(q, w, colonnes) : null;
            const hProps = enRangees
                ? enRangees.reduce((h, l) => h + (l.some(it => aUneFraction(it.p.texte)) ? TAILLE * 2.65 : TAILLE * 1.6), 0)
                : q.propositions.reduce((h, p) => h + hauteur(p.texte, w - 8), 0);
            const besoin = hauteur(q.texte, w, { gras: true }) + hProps + (q.plusieurs ? 4.6 : 0) + 4;
            if (y + Math.min(besoin, 120) > PAGE.h - PAGE.marge) { nouvellePage(); y = entete(qcm.titre, s.nom, ''); }
            y = enonce(q, i, y, retrait, w);
            if (enRangees) {
                for (const l of enRangees) {
                    let x = PAGE.marge + retrait;
                    let bas = y;
                    const voisine = l.some(it => aUneFraction(it.p.texte));
                    for (const it of l) { bas = Math.max(bas, proposition(q, it.p, it.k, x, y, it.w, voisine)); x += it.w; }
                    y = Math.max(bas, y + TAILLE * 1.6);
                }
            } else {
                q.propositions.forEach((p, k) => {
                    // LE MÊME SEUIL QUE POUR LA QUESTION ENTIÈRE : avec « 10 mm
                    // avant le bas » ici et « le bas » là-haut, une question qui
                    // tenait juste passait la page, et sa dernière proposition
                    // partait seule sur la suivante (vu, question 6 de la maquette).
                    if (y + hauteur(p.texte, w - 8) > PAGE.h - PAGE.marge) { nouvellePage(); y = entete(qcm.titre, s.nom, ''); }
                    y = proposition(q, p, k, PAGE.marge + retrait, y, w);
                });
            }
            y += presentation === 'ligne' ? 3 : 4;
        });
    };

    /**
     * LE TABLEAU : une ligne par question, une colonne par lettre. L'en-tête se
     * répète à chaque page.
     *
     * LA QUESTION GARDE AU MOINS 64 MM. Sur la première maquette, les colonnes
     * des propositions se réglaient sur la PLUS LONGUE (« BC² = AB² + AC² »,
     * 34 mm chacune) : la question n'avait plus que 38 mm, « Combien font
     * 2 × 3 ? » tenait sur deux lignes et la fraction de « 3/4 + 1/4 » se
     * retrouvait à la ligne. On règle toujours les colonnes sur la plus
     * longue, mais on les borne par ce qui laisse 64 mm à la question : la
     * plus longue passe alors à la ligne dans sa case, ce qui se lit bien.
     * (Régler sur les trois quarts des propositions, essayé ensuite, donnait
     * 16 mm à des colonnes où « BC² = AB² + AC² » se cassait lettre à lettre
     * et « 3/16 » perdait son 6 à la ligne.)
     */
    const sujetEnTableau = (s) => {
        nouvellePage();
        let y = entete(qcm.titre, s.nom, consigne);
        const nP = Math.max(...s.questions.map(q => q.propositions.length));
        const colNum = 9;
        const pad = 1.8;
        const deCase = surLeSujet ? 2 * RC + 2.5 : 0;
        // LA COUPURE DES LIGNES MESURE LE TEXTE À PLAT (« 3/16 », quatre
        // signes), pas la fraction empilée (deux chiffres de large) : réglée sur
        // la seule fraction empilée, la colonne coupait « 3/16 » en « 3/1 » et
        // « 6 » (vu, un QCM dont toutes les propositions étaient courtes). On
        // prend donc la plus large des deux mesures (`aPlat`, plus haut).
        const plusLongue = Math.max(...s.questions.flatMap(q => q.propositions.map(p => Math.max(largeurDe(p.texte), aPlat(p.texte)))));
        const auPlus = Math.min(34, (largeur - colNum - 64) / nP);
        const colP = Math.max(Math.min(16, auPlus), Math.min(auPlus, plusLongue + 2 * pad + deCase + 1));
        const colQ = largeur - colNum - nP * colP;
        const xP = (k) => PAGE.marge + colNum + colQ + k * colP;
        const tete = () => {
            doc.setFillColor(232, 232, 232);
            doc.rect(PAGE.marge, y, largeur, 7, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(20, 20, 20);
            doc.text('N°', PAGE.marge + colNum / 2, y + 4.8, { align: 'center' });
            doc.text('Question', PAGE.marge + colNum + pad, y + 4.8);
            for (let k = 0; k < nP; k++) doc.text(lettreDe(k), xP(k) + colP / 2, y + 4.8, { align: 'center' });
            doc.setDrawColor(120, 120, 120);
            doc.setLineWidth(0.3);
            doc.rect(PAGE.marge, y, largeur, 7, 'S');
            y += 7;
        };
        tete();
        s.questions.forEach((q, i) => {
            const wTexteP = colP - 2 * pad - deCase;
            const hQ = hauteur(q.texte, colQ - 2 * pad) + (q.plusieurs ? 4.4 : 0);
            const voisine = q.propositions.some(p => commenceParUneFraction(p.texte, wTexteP));
            const hP = Math.max(...q.propositions.map(p => hauteur(p.texte, wTexteP)
                + (voisine && !commenceParUneFraction(p.texte, wTexteP) ? ABAISSE : 0)));
            const h = Math.max(hQ, hP) + 2 * pad;
            if (y + h > PAGE.h - PAGE.marge) { nouvellePage(); y = entete(qcm.titre, s.nom, ''); tete(); }
            if (i % 2 === 1) { doc.setFillColor(246, 246, 246); doc.rect(PAGE.marge, y, largeur, h, 'F'); }
            const basQ = commenceParUneFraction(q.texte, colQ - 2 * pad) ? ABAISSE : 0;
            police({ gras: true });
            doc.text(String(i + 1), PAGE.marge + colNum / 2, y + pad + TAILLE + basQ, { align: 'center' });
            const yq = ecrire(q.texte, PAGE.marge + colNum + pad, y + pad, colQ - 2 * pad);
            if (q.plusieurs) {
                doc.setFont('helvetica', 'italic');
                doc.setFontSize(8.5);
                doc.setTextColor(70, 70, 70);
                doc.text(pourPdf('Plusieurs réponses possibles'), PAGE.marge + colNum + pad, yq + 2.4);
                doc.setTextColor(20, 20, 20);
            }
            q.propositions.forEach((p, k) => {
                let x = xP(k) + pad;
                const fraction = commenceParUneFraction(p.texte, wTexteP);
                const abaisser = !fraction && voisine;
                if (surLeSujet) {
                    caseACocher(x + RC, y + pad + TAILLE * 0.67 + (fraction || abaisser ? ABAISSE : 0), q.plusieurs);
                    x += deCase;
                }
                ecrire(p.texte, x, y + pad, wTexteP, { abaisser });
            });
            // LE QUADRILLAGE, après le texte : les traits passent par-dessus le fond.
            doc.setDrawColor(120, 120, 120);
            doc.setLineWidth(0.3);
            doc.rect(PAGE.marge, y, largeur, h, 'S');
            doc.line(PAGE.marge + colNum, y, PAGE.marge + colNum, y + h);
            for (let k = 0; k < nP; k++) doc.line(xP(k), y, xP(k), y + h);
            y += h;
        });
    };

    const sujet = (s) => (presentation === 'tableau' ? sujetEnTableau(s) : sujetEnListeOuEnLigne(s));

    // ── LA GRILLE ────────────────────────────────────────────────────────
    /**
     * Une ligne par question, une case par proposition ; en deux blocs côte à
     * côte au-delà de trente questions. `corrige` noircit les bonnes cases.
     */
    const grille = (s, corrige) => {
        nouvellePage();
        let y = entete(corrige ? `${qcm.titre} — corrigé` : qcm.titre, s.nom, corrige
            ? `Corrigé${s.nom ? ` du sujet ${s.nom}` : ''} : ${corrigeEnLettres(s).join(' · ')}`
            : `Grille-réponse. Coche la case de la bonne réponse${avecCarrees ? ' — ou des bonnes, quand la case est carrée' : ''}. `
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

    for (const s of sujets) { sujet(s); if (!surLeSujet) grille(s, false); }
    if (o.corrige) for (const s of sujets) grille(s, true);
    return { doc, pages: doc.getNumberOfPages(), sujets: sujets.length,
        variees: sujets[1] ? sujets[1].questions.filter(q => q.variee).length : 0 };
}

// ── LES MINIATURES DE LA FENÊTRE ─────────────────────────────────────────
// « Tu me fais des propositions » : on les MONTRE. Chaque présentation a sa
// page en miniature — un trait épais pour la question, des ronds et des
// traits fins pour les propositions —, dessinée à la main en SVG, aux
// couleurs du thème (currentColor), sans rien charger.
const trait = (x, y, w, epais = false) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${epais ? 2.4 : 1.6}" rx="0.8" fill="currentColor" opacity="${epais ? 0.85 : 0.45}"/>`;
const rond = (x, y) => `<circle cx="${x}" cy="${y + 0.8}" r="1.5" fill="none" stroke="currentColor" stroke-width="0.7" opacity="0.7"/>`;
const MINIATURES = {
    liste: () => [0, 1].map(b => {
        const y0 = 8 + b * 32;
        return trait(6, y0, 38, true) + [0, 1, 2].map(k => rond(10, y0 + 7 + k * 6) + trait(14, y0 + 7 + k * 6, 14 + (k * 7) % 12)).join('');
    }).join(''),
    ligne: () => [0, 1, 2, 3, 4].map(b => {
        const y0 = 8 + b * 13.5;
        return trait(6, y0, 30 + (b * 9) % 14, true) + [0, 1, 2].map(k => rond(10 + k * 14, y0 + 6) + trait(14 + k * 14, y0 + 6, 7)).join('');
    }).join(''),
    tableau: () => {
        let t = '<rect x="5" y="7" width="50" height="62" fill="none" stroke="currentColor" stroke-width="0.6" opacity="0.6"/>';
        t += '<rect x="5" y="7" width="50" height="5" fill="currentColor" opacity="0.18"/>';
        for (const x of [10, 29, 37.7, 46.3]) t += `<line x1="${x}" y1="7" x2="${x}" y2="69" stroke="currentColor" stroke-width="0.5" opacity="0.6"/>`;
        for (let r = 0; r < 6; r++) {
            const y = 12 + r * 9.5;
            if (r) t += `<line x1="5" y1="${y}" x2="55" y2="${y}" stroke="currentColor" stroke-width="0.5" opacity="0.6"/>`;
            t += trait(12, y + 3, 12 + (r * 5) % 6) + [29, 37.7, 46.3].map(x => rond(x + 2.6, y + 3) + trait(x + 5, y + 3, 2.6)).join('');
        }
        return t;
    }
};
const miniature = (cle) => `<svg viewBox="0 0 60 78" width="60" height="78" aria-hidden="true" focusable="false">
    <rect x="0.5" y="0.5" width="59" height="77" rx="2" fill="var(--bg-panel, #fff)" stroke="currentColor" stroke-width="0.6" opacity="0.9"/>
    ${MINIATURES[cle]()}</svg>`;

const STYLE = `<style>
    .qr-pres { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .qr-pres label { display: grid; justify-items: center; gap: 6px; text-align: center; padding: 10px 6px;
        border: 1.5px solid var(--border); border-radius: 12px; cursor: pointer; color: var(--text-muted); }
    .qr-pres label:has(input:checked) { border-color: var(--primary); color: var(--text-main);
        background: color-mix(in srgb, var(--primary) 9%, transparent); }
    .qr-pres label:has(input:focus-visible) { outline: 2px solid var(--primary); outline-offset: 2px; }
    .qr-pres input { position: absolute; opacity: 0; pointer-events: none; }
    .qr-pres b { font-size: .92rem; color: var(--text-main); }
    .qr-pres small { font-size: .78rem; line-height: 1.25; }
    @media (hover: hover) { .qr-pres label:hover { border-color: var(--primary); } }
    .qr-legende { font-weight: 750; margin-bottom: 6px; }
    .qr-choix { display: flex; gap: 8px; align-items: flex-start; }
</style>`;

/**
 * LA FENÊTRE : la présentation (trois miniatures), où l'élève coche, les
 * sujets, le corrigé — et ce qu'on va recevoir dit en clair avant de
 * fabriquer : « le sujet A, sa grille-réponse… ».
 */
export async function ouvrirLImpressionDuQcm(id) {
    const r = await auServeur('/teacher/qcm', { action: 'lire', id });
    if (r.erreur || !r.qcm) { showToast(r.erreur || 'Ce QCM ne se relit pas.', 'error'); return; }
    const qcm = r.qcm;
    // LES QUESTIONS QUI SAVENT D'OÙ ELLES VIENNENT (remarque 103, piste 3) :
    // tirées d'un exercice, et pas retouchées depuis.
    const tirees = (qcm.questions || []).filter(q => q.origine).length;
    const avant = lirePresentation();
    const carte = (cle, titre, dit) => `<label><input type="radio" name="qr-presentation" value="${cle}"${
        avant.presentation === cle ? ' checked' : ''}>${miniature(cle)}<b>${titre}</b><small>${dit}</small></label>`;
    const fenetre = showModal(`Imprimer « ${esc(qcm.titre)} »`, `${STYLE}<div style="display:grid; gap:14px" data-qr>
        <fieldset style="border:0; padding:0; margin:0">
            <legend class="qr-legende">La présentation du sujet</legend>
            <div class="qr-pres">
                ${carte('liste', 'Une par ligne', 'la plus aérée')}
                ${carte('ligne', 'À la suite', 'moitié moins de papier')}
                ${carte('tableau', 'En tableau', 'une ligne par question')}
            </div>
        </fieldset>
        <fieldset style="border:0; padding:0; margin:0; display:grid; gap:8px">
            <legend class="qr-legende">Où l'élève coche</legend>
            <label class="qr-choix"><input type="radio" name="qr-grille" value="a-part"${avant.grille ? ' checked' : ''}>
                <span>Sur une grille-réponse à part — on ramasse la grille, le sujet resservira</span></label>
            <label class="qr-choix"><input type="radio" name="qr-grille" value="sujet"${avant.grille ? '' : ' checked'}>
                <span>Sur le sujet — une case devant chaque proposition, on ramasse le sujet</span></label>
        </fieldset>
        <fieldset style="border:0; padding:0; margin:0; display:grid; gap:8px">
            <legend class="qr-legende">Les sujets</legend>
            <label style="display:flex; gap:8px; align-items:center"><input type="radio" name="qr-sujets" value="1" checked>
                Un seul sujet</label>
            <label style="display:flex; gap:8px; align-items:flex-start"><input type="radio" name="qr-sujets" value="2">
                <span>Deux sujets, A et B — questions et propositions dans un autre ordre</span></label>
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
        presentation: racine.querySelector('[name="qr-presentation"]:checked').value,
        grille: racine.querySelector('[name="qr-grille"]:checked').value === 'a-part',
        deux: racine.querySelector('[name="qr-sujets"]:checked').value === '2',
        corrige: racine.querySelector('[data-qr-corrige]').checked,
        varier: !!(racine.querySelector('[data-qr-varier]') || {}).checked
    });
    const dire = () => {
        const o = choix();
        const ligne = racine.querySelector('[data-qr-varier-ligne]');
        if (ligne) ligne.hidden = !o.deux;
        const parts = (o.deux ? ['A', 'B'] : ['']).flatMap(n => o.grille
            ? [`le sujet${n ? ` ${n}` : ''}`, 'sa grille-réponse']
            : [`le sujet${n ? ` ${n}` : ''} à cocher`]);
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
            garderPresentation({ presentation: o.presentation, grille: o.grille });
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
