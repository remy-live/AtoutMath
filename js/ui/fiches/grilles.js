// LES GRILLES À REMPLIR — logique pure, un crayon suffit.
//
// Une tranche de `printSheet.js`, découpée par `tools/decouperPrintSheet.mjs`.
// Tout ce qui est ici n'est utilisé QUE par les exercices de cette famille ;
// ce qui sert à plusieurs vit dans `socle.js`.

import {
    ENCRE, boiteDe, echapperSheet, enPoints, largeurTexte, rvbCss
} from './socle.js';
import { ajusterAuCarre, boiteDe as boiteCaseDomino, cellulesDe, cheminSerpentin, insecable } from '../../core/dominos.js';
// AUCUN DÉCOR DE PENDU N'EST IMPORTÉ ICI, ET C'EST LE SUJET : la fiche laisse
// un cadre VIDE, c'est l'élève qui dessine. L'import existait, inutilisé, et
// c'est lui qui faisait croire que les décors s'imprimaient — d'où la
// consigne « lisibles en noir » qui les a tenus au trait gris pendant un mois.
import { COLONNES, nombreFr } from '../../core/dessinsGradues.js';
// LES FORMES DES PENTAMINOS VIENNENT DU NOYAU : la feuille et l'écran dessinent
// les mêmes douze pièces, et rien ne peut diverger.
import { FORMES as PENTA_FORMES, TEINTES as PENTA_TEINTES } from '../../core/pentaminos.js';
// LA SOLUTION IMPRIMÉE EST CELLE DU NOYAU : la feuille de correction et l'écran
// comptent les mêmes gestes, et rien ne peut diverger.
import { resoudre as resoudreTransvasement } from '../../core/transvasements.js';
// LA GÉOMÉTRIE DES ALLUMETTES VIENT DU NOYAU, en bloc : l'écran et la
// feuille lisent les mêmes rectangles, et rien ne peut diverger.
import * as ALLU from '../../core/allumettesDessin.js';
// `nombreArbre` ÉCRIT LE MOINS TYPOGRAPHIQUE, celui du manuel ; `nombreFr`
// des droites graduées garde le trait d'union. Deux fonctions du même nom
// dans deux noyaux, et c'est voulu — on les distingue ici, à l'import.
import { nombreFr as nombreArbre } from '../../core/arbresDeCalculs.js';
import { encre, polycopieEnVraieCouleur, polycopieIllustre, pourPdf } from '../ficheRendu.js';

// --- Dessin d'une grille Mathdoku -------------------------------------------

function cageMap(item) {
    const { n, cages } = item.meta;
    const m = Array.from({ length: n }, () => Array(n).fill(-1));
    cages.forEach((cage, i) => cage.cells.forEach(p => { m[p.r][p.c] = i; }));
    return m;
}

/**
 * Dessine une grille dans le PDF à (x, y), côté `taille` mm.
 * Ordre des couches : fonds, quadrillage fin, bordures de cages, textes —
 * le même que le jeu, pour le même dessin.
 */
function dessinerGrillePdf(doc, item, slot, solution, champ) {
    const { x, y, taille } = slot;
    const { n, cages, solution: sol } = item.meta;
    const s = taille / n;
    const de = cageMap(item);

    doc.setFillColor(...ENCRE.donnee);
    for (const cage of cages) {
        if (cage.op !== null) continue;
        const { r, c } = cage.cells[0];
        doc.rect(x + c * s, y + r * s, s, s, 'F');
    }

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.12);
    for (let i = 1; i < n; i++) {
        doc.line(x + i * s, y, x + i * s, y + taille);
        doc.line(x, y + i * s, x + taille, y + i * s);
    }

    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.55);
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const ci = de[r][c];
            if (r === 0 || de[r - 1][c] !== ci) doc.line(x + c * s, y + r * s, x + (c + 1) * s, y + r * s);
            if (c === 0 || de[r][c - 1] !== ci) doc.line(x + c * s, y + r * s, x + c * s, y + (r + 1) * s);
        }
    }
    doc.rect(x, y, taille, taille, 'S');

    const policeEtiquette = Math.min(8, Math.max(4.6, s * 0.62));
    const policeValeur = Math.min(20, s * 1.55);
    for (const cage of cages) {
        const { r, c } = cage.cells[0];
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(policeEtiquette);
        doc.setTextColor(90, 98, 112);
        // Le signe moins typographique (U+2212) n'existe pas dans les polices
        // standard du PDF : il sortait en guillemet. Le tiret ASCII s'imprime
        // pareil à cette taille. La baseline colle l'étiquette au coin —
        // 0,72 em d'ascendante au-dessus, un pt ≈ 0,353 mm.
        doc.text(pourPdf(cage.label),
            x + c * s + 0.5, y + r * s + 0.35 + policeEtiquette * 0.72 * 0.353);
    }
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(policeValeur);
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const donnee = cages[de[r][c]].op === null;
            if (!solution && !donnee) {
                // Case à remplir : un champ si la fiche est remplissable.
                if (champ) champ(x + c * s + s * 0.12, y + r * s + s * 0.12, s * 0.76, s * 0.76);
                continue;
            }
            doc.text(String(sol[r][c]), x + c * s + s / 2, y + r * s + s / 2,
                { align: 'center', baseline: 'middle' });
        }
    }
}

/** La même grille en HTML pour l'aperçu, aux mêmes proportions (k px/mm). */
function grillePreviewHtml(item, slot, k, solution, champs) {
    const { n, cages, solution: sol } = item.meta;
    const s = (slot.taille / n) * k;
    const de = cageMap(item);

    let html = `<table class="fp-grille" style="left:${slot.x * k}px; top:${slot.y * k}px;">`;
    for (let r = 0; r < n; r++) {
        html += '<tr>';
        for (let c = 0; c < n; c++) {
            const ci = de[r][c];
            const cage = cages[ci];
            const bords = [
                r === 0 || de[r - 1][c] !== ci ? 'border-top:1.6px solid #1a202c;' : '',
                c === n - 1 || de[r][c + 1] !== ci ? 'border-right:1.6px solid #1a202c;' : '',
                r === n - 1 || de[r + 1][c] !== ci ? 'border-bottom:1.6px solid #1a202c;' : '',
                c === 0 || de[r][c - 1] !== ci ? 'border-left:1.6px solid #1a202c;' : ''
            ].join('');
            const donnee = cage.op === null;
            const premiere = cage.cells[0].r === r && cage.cells[0].c === c;
            const vide = champs && !donnee && !solution;
            html += `<td class="${vide ? 'fp-case--champ' : ''}" style="width:${s}px; height:${s}px; font-size:${s * 0.5}px; ${bords}${donnee ? 'background:#eef0fa;' : ''}">
                ${premiere ? `<span class="fp-etiquette" style="font-size:${Math.max(6, s * 0.26)}px">${cage.label}</span>` : ''}
                ${solution || donnee ? sol[r][c] : ''}</td>`;
        }
        html += '</tr>';
    }
    return html + '</table>';
}

// --- Binairo ------------------------------------------------------------------

function dessinerBinairoPdf(doc, item, slot, solution, champ) {
    const { x, y, taille } = slot;
    const { n, givens, solution: sol } = item.meta;
    const s = taille / n;

    doc.setFillColor(...ENCRE.donnee);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (givens[r][c] !== null) doc.rect(x + c * s, y + r * s, s, s, 'F');
    }

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.12);
    for (let i = 1; i < n; i++) {
        doc.line(x + i * s, y, x + i * s, y + taille);
        doc.line(x, y + i * s, x + taille, y + i * s);
    }
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.55);
    doc.rect(x, y, taille, taille, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(Math.min(16, s * 1.5));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (!solution && givens[r][c] === null) {
            if (champ) champ(x + c * s + s * 0.12, y + r * s + s * 0.12, s * 0.76, s * 0.76);
            continue;
        }
        doc.text(String(sol[r][c]), x + c * s + s / 2, y + r * s + s / 2,
            { align: 'center', baseline: 'middle' });
    }
}

function binairoPreviewHtml(item, slot, k, solution, champs) {
    const { n, givens, solution: sol } = item.meta;
    const s = (slot.taille / n) * k;
    let html = `<table class="fp-grille" style="left:${slot.x * k}px; top:${slot.y * k}px; border: 1.6px solid #1a202c;">`;
    for (let r = 0; r < n; r++) {
        html += '<tr>';
        for (let c = 0; c < n; c++) {
            const donnee = givens[r][c] !== null;
            html += `<td class="${champs && !donnee && !solution ? 'fp-case--champ' : ''}" style="width:${s}px; height:${s}px; font-size:${s * 0.55}px; ${donnee ? 'background:#eef0fa;' : ''}">
                ${solution || donnee ? sol[r][c] : ''}</td>`;
        }
        html += '</tr>';
    }
    return html + '</table>';
}

// --- Sudoku -------------------------------------------------------------------
//
// La seule chose qui distingue un sudoku d'un binairo à l'impression, ce sont
// ses BLOCS : sans les traits épais qui les délimitent, la grille est illisible
// et le raisonnement impossible. `br` × `bc` donnent la forme du bloc — 2×2
// pour un 4×4, 2×3 pour un 6×6, 3×3 pour un 9×9.
//
// ATTENTION : le sudoku range ses cases À PLAT (un seul tableau de n × n
// nombres), là où le binairo garde un tableau de lignes. On passe donc par
// `case(r, c)` plutôt que par `givens[r][c]`, qui ne veut rien dire ici.

function sudokuPreviewHtml(item, slot, k, solution, champs) {
    const { n, br, bc, givens, solution: sol } = item.meta;
    const s = (slot.taille / n) * k;
    let html = `<table class="fp-grille" style="left:${slot.x * k}px; top:${slot.y * k}px; border: 2.4px solid #1a202c;">`;
    for (let r = 0; r < n; r++) {
        html += '<tr>';
        for (let c = 0; c < n; c++) {
            const i = r * n + c;
            const donnee = givens[i] !== null && givens[i] !== undefined;
            // Les traits de bloc sont volontairement bien plus épais que le
            // quadrillage : c'est le seul repère qui dit où s'arrête un bloc,
            // et une photocopie mange toujours un peu de l'encre la plus fine.
            const bords = [
                r % br === 0 ? 'border-top:2.4px solid #1a202c;' : '',
                c % bc === 0 ? 'border-left:2.4px solid #1a202c;' : ''
            ].join('');
            html += `<td class="${champs && !donnee && !solution ? 'fp-case--champ' : ''}"
                style="width:${s}px; height:${s}px; font-size:${s * 0.55}px;
                ${donnee ? 'background:#eef0fa;' : ''}${bords}">
                ${solution || donnee ? sol[i] : ''}</td>`;
        }
        html += '</tr>';
    }
    return html + '</table>';
}

function dessinerSudokuPdf(doc, item, slot, solution, champ) {
    const { x, y, taille } = slot;
    const { n, br, bc, givens, solution: sol } = item.meta;
    const s = taille / n;

    doc.setFillColor(...ENCRE.donnee);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const g = givens[r * n + c];
        if (g !== null && g !== undefined) doc.rect(x + c * s, y + r * s, s, s, 'F');
    }

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.12);
    for (let i = 1; i < n; i++) {
        doc.line(x + i * s, y, x + i * s, y + taille);
        doc.line(x, y + i * s, x + taille, y + i * s);
    }

    // Les séparations de blocs, par-dessus le quadrillage fin.
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.55);
    for (let i = bc; i < n; i += bc) doc.line(x + i * s, y, x + i * s, y + taille);
    for (let i = br; i < n; i += br) doc.line(x, y + i * s, x + taille, y + i * s);
    doc.rect(x, y, taille, taille, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(Math.min(16, s * 1.5));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const i = r * n + c;
        if (!solution && (givens[i] === null || givens[i] === undefined)) {
            if (champ) champ(x + c * s + s * 0.12, y + r * s + s * 0.12, s * 0.76, s * 0.76);
            continue;
        }
        doc.text(String(sol[i]), x + c * s + s / 2, y + r * s + s / 2,
            { align: 'center', baseline: 'middle' });
    }
}

// --- Garam --------------------------------------------------------------------
// Le treillis n'est pas carré : on le dessine à sa proportion (11 colonnes ×
// 5 ou 9 lignes), centré verticalement dans l'emplacement carré du gabarit.

function geometrieGaram(item, boite) {
    const { rows, cols } = item.meta.structure;
    const u = Math.min(boite.w / cols, boite.h / rows);
    return {
        u,
        x0: boite.x + (boite.w - u * cols) / 2,
        y0: boite.y + (boite.h - u * rows) / 2
    };
}

function dessinerGaramPdf(doc, item, slot, solution, champ) {
    const { structure, givens, solution: sol } = item.meta;
    const { u, x0, y0 } = geometrieGaram(item, slot.boite);
    const cote = u * 0.92;                       // la case, un peu plus petite que sa maille
    const px = (c) => x0 + c * u + (u - cote) / 2;
    const py = (r) => y0 + r * u + (u - cote) / 2;

    const { dizaines, unites } = accolagesGaram(structure);
    const rond = Math.min(1.6, cote * 0.17);

    structure.cells.forEach((pos, i) => {
        const x = px(pos.c), y = py(pos.r);
        const diz = dizaines.has(i), uni = unites.has(i);
        // Une case accolée à sa voisine s'étend jusqu'à elle : le cadre des
        // deux ne fait qu'un, comme sur une fiche de garam.
        const h = diz ? cote + (u - cote) : cote;
        if (givens[i] !== null) {
            doc.setFillColor(...ENCRE.donnee);
            doc.roundedRect(x, y, cote, h, diz || uni ? 0.2 : rond, diz || uni ? 0.2 : rond, 'F');
        }
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.55);
        if (!diz && !uni) {
            doc.roundedRect(x, y, cote, cote, rond, rond, 'S');
        } else if (diz) {
            // Le haut du cadre commun : trois côtés, sans le bas.
            doc.line(x, y + rond, x, y + h);
            doc.line(x + cote, y + rond, x + cote, y + h);
            doc.roundedRect(x, y, cote, cote, rond, rond, 'S');
            // On efface le trait du bas en le repassant en blanc, puis on
            // reposera le pointillé avec la case des unités.
            doc.setDrawColor(255, 255, 255);
            doc.setLineWidth(0.8);
            doc.line(x + rond, y + cote, x + cote - rond, y + cote);
            doc.setDrawColor(...ENCRE.trait);
            doc.setLineWidth(0.55);
        } else {
            doc.line(x, y, x, y + cote - rond);
            doc.line(x + cote, y, x + cote, y + cote - rond);
            doc.roundedRect(x, y, cote, cote, rond, rond, 'S');
            doc.setDrawColor(255, 255, 255);
            doc.setLineWidth(0.8);
            doc.line(x + rond, y, x + cote - rond, y);
            // LE POINTILLÉ qui sépare les dizaines des unités.
            doc.setDrawColor(148, 163, 184);
            doc.setLineWidth(0.35);
            doc.setLineDashPattern([0.7, 0.7], 0);
            doc.line(x + 0.3, y, x + cote - 0.3, y);
            doc.setLineDashPattern([], 0);
            doc.setDrawColor(...ENCRE.trait);
            doc.setLineWidth(0.55);
        }
    });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(Math.min(13, cote * 1.6));
    structure.cells.forEach((pos, i) => {
        if (!solution && givens[i] === null) {
            if (champ) champ(px(pos.c) + cote * 0.1, py(pos.r) + cote * 0.1, cote * 0.8, cote * 0.8);
            return;
        }
        doc.text(String(sol[i]), px(pos.c) + cote / 2, py(pos.r) + cote / 2,
            { align: 'center', baseline: 'middle' });
    });

    doc.setFontSize(Math.min(11, cote * 1.15));
    doc.setTextColor(90, 98, 112);
    structure.signes.forEach(sg => {
        doc.text(pourPdf(sg.glyphe),
            x0 + sg.c * u + u / 2, y0 + sg.r * u + u / 2, { align: 'center', baseline: 'middle' });
    });
}

/**
 * LES CASES ACCOLÉES. Le résultat d'une verticale s'écrit sur DEUX cases, de
 * haut en bas — dizaines puis unités — et elles se touchent, séparées d'un
 * simple pointillé : on lit UN nombre à deux chiffres, pas deux cases. C'est
 * la convention des fiches de garam, et l'exercice à l'écran la respecte ; le
 * papier l'ignorait et rendait la grille fausse à lire.
 */
function accolagesGaram(structure) {
    const dizaines = new Set(), unites = new Set();
    (structure.equations || []).forEach(eq => {
        if (eq.z2 !== undefined) { dizaines.add(eq.z); unites.add(eq.z2); }
    });
    return { dizaines, unites };
}

function garamPreviewHtml(item, slot, k, solution, champs) {
    const { structure, givens, solution: sol } = item.meta;
    const { u, x0, y0 } = geometrieGaram(item, slot.boite);
    const { dizaines, unites } = accolagesGaram(structure);
    const uk = u * k, cote = uk * 0.92;
    const trait = Math.max(1, cote * 0.075);
    const rond = Math.max(1.5, cote * 0.17);
    let html = '';
    structure.cells.forEach((pos, i) => {
        const donnee = givens[i] !== null;
        // La case du haut perd son bord bas et ses arrondis bas, celle du bas
        // reçoit le pointillé : les deux ne font plus qu'un cadre.
        const diz = dizaines.has(i), uni = unites.has(i);
        const bords = diz
            ? `border-bottom:0; border-bottom-left-radius:0; border-bottom-right-radius:0;`
            : uni
                ? `border-top:${Math.max(1, trait * 0.8)}px dashed #94a3b8;
                   border-top-left-radius:0; border-top-right-radius:0;`
                : '';
        const vide = champs && !donnee && !solution;
        html += `<div class="fx-ga-case${donnee ? ' fx-ga-case--donnee' : ''}${vide ? ' fp-case--champ' : ''}"
            style="left:${x0 * k + pos.c * uk}px; top:${y0 * k + pos.r * uk}px;
            width:${cote}px; height:${cote + (diz ? trait : 0)}px;
            border-width:${trait}px; border-radius:${rond}px;
            font-size:${cote * 0.6}px; ${bords}">${solution || donnee ? sol[i] : ''}</div>`;
    });
    structure.signes.forEach(sg => {
        html += `<div class="fx-ga-signe" style="left:${x0 * k + sg.c * uk}px;
            top:${y0 * k + sg.r * uk}px; width:${uk}px; height:${uk}px;
            font-size:${uk * 0.55}px;">${sg.glyphe}</div>`;
    });
    return html;
}

// --- Le logigramme -------------------------------------------------------------
//
// Sur le papier, un logigramme tient en deux morceaux : l'histoire et ses
// indices d'un côté, la grille de l'autre. La grille est celle du commerce —
// bandeaux de couleur en tête de chaque liste, blocs cernés, et l'angle mort
// laissé VIDE plutôt que grisé : un damier où il n'y a rien à croiser occupe
// l'œil pour rien.

const LOGI_TEINTES = [[125, 211, 252], [134, 239, 172], [252, 211, 77], [249, 168, 212]];

const pastel = (k, force) => LOGI_TEINTES[k % LOGI_TEINTES.length].map(v => Math.round(255 - (255 - v) * force));

// Le bandeau coloré de la liste, en millimètres. La hauteur des libellés
// verticaux, elle, se mesure : voir `hauteurLibelles`.
const LOGI_BANDEAU = 4.6;

/**
 * La hauteur des libellés écrits à la verticale au-dessus de la grille.
 * Elle suit le PLUS LONG d'entre eux : à hauteur fixe, « poules · lapins ·
 * chèvres » laissait une bande blanche aussi haute que la grille.
 */
function hauteurLibelles(p, colonnes) {
    const plusLong = Math.max(...colonnes.map(c => {
        const cat = p.categories[c];
        return Math.max(...(cat.valeurs || cat.nombres).map((_, j) => etiquetteLogi(cat, j).length));
    }));
    // 7,5 pt est la plus grande taille que le rendu s'autorise : la mesure
    // faite à cette taille couvre tous les cas, quelle que soit celle retenue.
    return Math.max(6, Math.min(17, largeurTexte('x'.repeat(plusLong), 7.5) + 2));
}

/** La hauteur qu'occupe l'énigme (titre, décor, indices numérotés) à cette largeur. */
/**
 * Le corps du texte de l'énigme, en points, pour un bloc de cette largeur.
 *
 * Fixé à 8 pt, il convenait à un bloc de parcours large de six centimètres ;
 * sur une fiche autonome, où le bloc fait une demi-page paysage, l'histoire
 * s'écrivait en pattes de mouche sous une grille de deux centimètres de case.
 */
const policeTexteLogi = (largeur) => Math.min(Math.max(8, largeur * 0.075), 11.5);

function hauteurTexteLogi(p, largeur, corps) {
    const pt = corps || policeTexteLogi(largeur);
    const lignes = (s, taille, l) => Math.max(1, Math.ceil(largeurTexte(s, taille) / Math.max(10, l)));
    let h = pt * 0.5 + lignes(p.decor, pt * 0.95, largeur) * pt * 0.45 + 1.5;
    p.indices.forEach((ind, k) => {
        h += lignes(`${k + 1}. ${ind.texte}`, pt, largeur - 2) * pt * 0.49;
    });
    return h;
}

/**
 * La géométrie commune à l'aperçu et au PDF.
 *
 * Deux dispositions, et on garde celle qui donne les plus GROSSES cases : côte
 * à côte quand le bloc est large et bas (la fiche de parcours), empilée quand
 * il est haut (la fiche autonome, deux logigrammes par page). Toujours côte à
 * côte, la grille finissait minuscule au bord droit avec une clairière blanche
 * au milieu ; toujours empilée, elle ne tenait pas dans un bloc de parcours.
 */
function geometrieLogi(item, boite) {
    const p = item.meta;
    const n = p.categories[0].valeurs.length;
    const nc = p.categories.length;
    const colonnes = []; for (let c = 1; c < nc; c++) colonnes.push(c);
    const lignes = [0]; for (let r = nc - 1; r >= 2; r--) lignes.push(r);

    const bandeau = LOGI_BANDEAU;
    const nx = colonnes.length * n, ny = lignes.length * n;
    // LE PLAFOND EST CELUI DU CRAYON, PAS CELUI DE LA PAGE. À 14 mm, la grille
    // d'une fiche autonome — une demi-page paysage par énigme — flottait au
    // coin d'un bloc aux trois quarts vide : Rémy, « le rendu sur le PDF n'est
    // pas joli par rapport au rendu sur l'écran de jeu ». Vingt-deux
    // millimètres restent une case où l'on coche et où l'on barre, et le
    // dessin occupe enfin la place qu'on lui a donnée.
    const PLAFOND_CASE = 22;

    // LES BANDES D'ÉTIQUETTES GRANDISSENT AVEC LES CASES. Leur largeur (à
    // gauche) et leur hauteur (en haut) étaient bornées à 17 mm : à côté d'une
    // case de deux centimètres, « madeleines » écrit dans 13 mm faisait une
    // note de bas de page. Elles sont donc calculées DEUX FOIS — une première
    // pour connaître la taille des cases, une seconde pour s'y accorder.
    const libellesMin = hauteurLibelles(p, colonnes);
    const bandeDe = (cote) => Math.max(libellesMin, Math.min(cote * 1.5, 34));
    const etiqDe = (cote) => Math.max(11, Math.min(boite.w * 0.13, Math.max(17, cote * 1.1), 34));

    // LA COLONNE DE TEXTE NE PREND JAMAIS PLUS DE LA MOITIÉ DU BLOC.
    //
    // Son plancher valait 58 mm quelle que soit la largeur du bloc. Sur une
    // planche de trois colonnes — celle que Rémy demande —, le bloc en fait 89
    // : il en restait 25 pour la grille, soit des cases de quatre millimètres
    // où l'on doit cocher et barrer. Rémy : « les logigrammes vont sur les
    // textes, tu pourrais les faire un peu plus grands ». Le plancher est donc
    // relatif : la moitié du bloc, jamais plus, et la grille prend le reste.
    const texteW = Math.max(Math.min(58, boite.w * 0.5), Math.min(boite.w * 0.44, 118));
    const texteH = hauteurTexteLogi(p, boite.w);
    /** La plus grande case qui tienne, pour une bande d'étiquettes donnée. */
    const cases = (largeur, hautDispo, etiqL, bandeL) => Math.min(
        (largeur - bandeau - etiqL) / nx,
        (hautDispo - bandeau - bandeL - 2) / ny, PLAFOND_CASE);
    /** Deux passes : la seconde tient compte des bandes que la première permet. */
    const ajuster = (largeur, hautDispo) => {
        let c = cases(largeur, hautDispo, etiqDe(0), bandeDe(0));
        for (let i = 0; i < 2; i++) c = cases(largeur, hautDispo, etiqDe(c), bandeDe(c));
        return c;
    };

    // À côté : le texte tient dans une colonne, la grille occupe le reste.
    const coteA = ajuster(boite.w - texteW - 6, boite.h);
    // Empilée : le texte prend toute la largeur, la grille toute la hauteur qui reste.
    const coteB = ajuster(boite.w, boite.h - texteH - 3);

    // ON PRÉFÈRE L'EMPILÉ, et il faut qu'il coûte plus de 15 % de la taille des
    // cases pour qu'on y renonce. C'est la disposition de l'écran — l'histoire
    // et ses indices en haut, la grille en dessous — et celle des logigrammes
    // de magazine ; les mettre côte à côte pour gagner un millimètre de case
    // change la feuille sans que personne l'ait demandé.
    const empile = coteB >= coteA * 0.85;
    // ET LA GRILLE NE DÉPASSE PAS NON PLUS. `ajuster` converge en deux passes,
    // ce qui suffit presque toujours : la bande d'étiquettes grandit avec les
    // cases, et si la dernière passe la fait grandir encore, la somme
    // « bandeau + bande + cases » repasse au-dessus de la place. Douze pixels
    // de trop, et le bandeau des lignes s'imprimait sur la rangée suivante.
    // On finit donc par une vérification, qui ne peut que réduire.
    const placeH = boite.h - (empile ? texteH + 3 : 0);
    let cote = Math.max(3, empile ? coteB : coteA);
    for (let i = 0; i < 4 && bandeau + bandeDe(cote) + ny * cote > placeH; i++) {
        cote = Math.max(3, (placeH - bandeau - bandeDe(cote)) / ny);
    }
    const etiq = etiqDe(cote);
    const entete = bandeau + bandeDe(cote);
    const largeurTotale = bandeau + etiq + cote * nx;
    const zoneX = empile ? boite.x : boite.x + texteW + 6;
    const zoneW = empile ? boite.w : boite.w - texteW - 6;
    const xCat = zoneX + Math.max(0, (zoneW - largeurTotale) / 2);
    // ET LA GRILLE EST CENTRÉE DANS CE QUI RESTE. Collée en haut du bloc, elle
    // laissait sous elle une clairière blanche aussi haute qu'elle.
    const hautGrille = entete + ny * cote;
    const hautLibre = boite.h - (empile ? texteH + 3 : 0);
    const yZone = (empile ? boite.y + texteH + 3 : boite.y)
        + Math.max(0, (hautLibre - hautGrille) / 2);
    const indicesW = empile ? boite.w : texteW;
    return {
        p, n, nc, colonnes, lignes, cote, bandeau, etiq, entete, xCat,
        x0: xCat + bandeau + etiq,
        y0: yZone + entete + 1,
        empile, indicesW,
        // Le corps du texte suit la largeur qui lui est vraiment donnée.
        // ET IL NE DÉPASSE PAS DU BLOC. La hauteur du texte se mesurait sur la
        // largeur du BLOC, alors qu'en côte à côte il s'écrit dans une colonne
        // deux fois plus étroite : deux fois plus de lignes, et l'histoire du
        // premier logigramme descendait par-dessus le titre du quatrième. On
        // rétrécit donc le corps jusqu'à ce que le texte tienne dans la place
        // qu'il a — la même règle que partout ailleurs sur cette feuille, et
        // celle qui manquait ici.
        pt: corpsTexteLogi(p, indicesW, empile ? texteH : boite.h)
    };
}

/**
 * LE CORPS QUI FAIT TENIR L'HISTOIRE ET SES INDICES DANS LA PLACE DONNÉE.
 *
 * On part de ce que la largeur permet, et l'on descend tant que ça déborde —
 * jamais sous sept points, en dessous desquels un indice ne se lit plus.
 */
function corpsTexteLogi(p, largeur, hauteur) {
    let pt = policeTexteLogi(largeur);
    for (let i = 0; i < 8 && pt > 7 && hauteurTexteLogi(p, largeur, pt) > hauteur; i++) {
        pt *= 0.92;
    }
    return Math.max(7, pt);
}

const logiVisible = (r, c) => r === 0 || c < r;

/**
 * LA PLUS GRANDE POLICE QUI TIENT, en millimètres.
 *
 * Les libellés d'un logigramme sont écrits dans des bandeaux étroits, souvent
 * de biais : « Chorale » posé verticalement le long de trois cases de trois
 * millimètres a besoin de neuf millimètres et en réclame douze. Il débordait
 * alors des deux côtés de son bandeau, par-dessus l'en-tête et par-dessus la
 * première ligne — et « Observateur » sortait carrément du bloc.
 *
 * 0,58 est la largeur moyenne d'un caractère d'Helvetica gras, en cadratins.
 */
/**
 * Le plafond de police SUIT la taille des cases.
 *
 * Il était fixe — 2,6 mm pour un bandeau, 2,5 mm pour une étiquette — parce
 * que les cases n'avaient jamais plus de 14 mm. Sur une fiche autonome, où
 * elles en font maintenant 22, la même étiquette de 2,5 mm à côté d'une case
 * de deux centimètres se lisait comme une note de bas de page : c'est une
 * bonne part du « pas joli » vu par Rémy.
 */
const PLAFOND_LOGI = {
    bandeau: (cote) => Math.min(Math.max(2.6, cote * 0.22), 4.6),
    etiquette: (cote) => Math.min(Math.max(2.5, cote * 0.2), 4)
};

function policeLogi(texte, place, plafond) {
    const n = Math.max(1, String(texte ?? '').length);
    return Math.max(1.3, Math.min(plafond, (place * 0.92) / (n * 0.58)));
}

/** La même, en points — l'unité de jsPDF. 1 pt ≈ 0,3528 mm. */
const policeLogiPt = (texte, place, plafond) => policeLogi(texte, place, plafond) / 0.3528;

/**
 * La solution en toutes lettres, une ligne par personnage.
 *
 * Le générateur la compose déjà pour l'explication de l'écran (« Malo · le roi ;
 * Zoé · la fée ») : on la redécoupe plutôt que de la recalculer, pour que le
 * papier et l'écran ne puissent pas diverger.
 */
function phrasesSolutionLogi(item) {
    return String(item.explanation || '').split(' ; ').filter(Boolean);
}

function logigrammePreviewHtml(item, slot, k, solution) {
    const b = slot.boite;
    const g = geometrieLogi(item, b);
    const { p, n, colonnes, lignes, cote, x0, y0 } = g;
    const rgb = (c, f) => `rgb(${pastel(c, f).join(',')})`;
    let html = '';

    // L'histoire et les indices — ou, sur la page des solutions, la réponse
    // en toutes lettres. Réimprimer les indices à côté d'une grille de ronds et
    // de croix n'aide personne : celui qui corrige trente copies veut lire
    // « Malo · le roi », pas déchiffrer un tableau une deuxième fois.
    html += `<div class="fx-logi-texte" style="left:${b.x * k}px; top:${b.y * k}px;
        width:${g.indicesW * k}px; font-size:${g.pt * 0.3528 * k}px">
        <b>${echapperSheet(p.titre)}</b> — <i>${echapperSheet(solution ? 'Solution' : p.decor)}</i>
        <ol>${(solution ? phrasesSolutionLogi(item) : p.indices.map(i => i.texte))
        .map(t => `<li>${echapperSheet(t)}</li>`).join('')}</ol></div>`;

    // Les bandeaux et les étiquettes de colonne.
    const libH = g.entete - g.bandeau;
    colonnes.forEach((c, ci) => {
        const x = x0 + ci * n * cote;
        html += `<div class="fx-logi-cat" style="left:${x * k}px; top:${(y0 - g.entete) * k}px;
            width:${(n * cote) * k}px; height:${g.bandeau * k}px; background:${rgb(c, .55)};
            font-size:${policeLogi(p.categories[c].label, n * cote, PLAFOND_LOGI.bandeau(cote)) * k}px"
            >${echapperSheet(p.categories[c].label)}</div>`;
        for (let j = 0; j < n; j++) {
            html += `<div class="fx-logi-vert" style="left:${(x + j * cote) * k}px;
                top:${(y0 - libH) * k}px; width:${cote * k}px;
                height:${libH * k}px; background:${rgb(c, .18)};
                font-size:${policeLogi(etiquetteLogi(p.categories[c], j), libH, PLAFOND_LOGI.etiquette(cote)) * k}px"
                >${echapperSheet(etiquetteLogi(p.categories[c], j))}</div>`;
        }
    });

    lignes.forEach((r, ri) => {
        const y = y0 + ri * n * cote;
        html += `<div class="fx-logi-catlig" style="left:${g.xCat * k}px; top:${y * k}px;
            width:${g.bandeau * k}px; height:${(n * cote) * k}px; background:${rgb(r, .55)};
            font-size:${policeLogi(p.categories[r].label, n * cote, PLAFOND_LOGI.bandeau(cote)) * k}px"
            >${echapperSheet(p.categories[r].label)}</div>`;
        for (let i = 0; i < n; i++) {
            html += `<div class="fx-logi-lig" style="left:${(g.xCat + g.bandeau) * k}px;
                top:${(y + i * cote) * k}px; width:${g.etiq * k}px; height:${cote * k}px;
                background:${rgb(r, .18)};
                font-size:${policeLogi(etiquetteLogi(p.categories[r], i), g.etiq, PLAFOND_LOGI.etiquette(cote)) * k}px"
                >${echapperSheet(etiquetteLogi(p.categories[r], i))}</div>`;
        }
        colonnes.forEach((c, ci) => {
            if (!logiVisible(r, c)) return;
            const x = x0 + ci * n * cote;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                const rempli = solution
                    ? (p.solution.findIndex(e => e[r] === i) === p.solution.findIndex(e => e[c] === j) ? '●' : '×')
                    : '';
                html += `<div class="fx-logi-case" style="left:${(x + j * cote) * k}px; top:${(y + i * cote) * k}px;
                    width:${cote * k}px; height:${cote * k}px; font-size:${cote * 0.6 * k}px">${rempli}</div>`;
            }
            // Le cadre du bloc est NOIR : en pastel il se confondait avec le
            // quadrillage, alors que c'est lui qui dit où s'arrête une liste.
            html += `<div class="fx-logi-bloc" style="left:${x * k}px; top:${y * k}px;
                width:${(n * cote) * k}px; height:${(n * cote) * k}px"></div>`;
        });
    });
    return html;
}

function dessinerLogigrammePdf(doc, item, slot, solution, champ) {
    const b = slot.boite;
    const g = geometrieLogi(item, b);
    const { p, n, colonnes, lignes, cote, x0, y0 } = g;

    // L'histoire, puis les indices numérotés — ou la réponse en toutes lettres
    // sur la page des solutions (voir `phrasesSolutionLogi`).
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(g.pt * 1.15);
    doc.setTextColor(...ENCRE.texte);
    let y = b.y + g.pt * 0.5;
    doc.text(pourPdf(p.titre), b.x, y);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(g.pt * 0.95);
    doc.setTextColor(...ENCRE.gris);
    doc.splitTextToSize(pourPdf(solution ? 'Solution' : p.decor), g.indicesW)
        .forEach(l => { y += g.pt * 0.45; doc.text(l, b.x, y); });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(g.pt);
    doc.setTextColor(...ENCRE.texte);
    y += 1.5;
    const textes = solution
        ? phrasesSolutionLogi(item)
        : p.indices.map(ind => ind.texte);
    textes.forEach((t, k) => {
        const lignesTexte = doc.splitTextToSize(pourPdf(`${k + 1}. ${t}`), g.indicesW - 2);
        lignesTexte.forEach((l, li) => { y += g.pt * 0.49; doc.text(l, b.x + (li ? 3 : 0), y); });
    });

    // Les bandeaux de colonne. Cernés eux aussi : le trait noir court sur
    // toute la grille, en-têtes compris.
    const libH = g.entete - g.bandeau;
    doc.setDrawColor(...ENCRE.trait);
    colonnes.forEach((c, ci) => {
        const x = x0 + ci * n * cote;
        doc.setLineWidth(0.15);
        doc.setFillColor(...pastel(c, 0.55));
        doc.rect(x, y0 - g.entete, n * cote, g.bandeau, 'FD');
        doc.setFontSize(policeLogiPt(p.categories[c].label, n * cote, PLAFOND_LOGI.bandeau(cote)));
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...ENCRE.texte);
        doc.text(pourPdf(p.categories[c].label), x + n * cote / 2, y0 - g.entete + g.bandeau * 0.72,
            { align: 'center' });
        doc.setFillColor(...pastel(c, 0.18));
        for (let j = 0; j < n; j++) doc.rect(x + j * cote, y0 - libH, cote, libH, 'FD');
        doc.setFont('helvetica', 'normal');
        // Ces libellés-ci sont COUCHÉS : c'est la hauteur de l'en-tête qui les
        // borne, pas la largeur d'une case.
        const plusLong = Math.max(...Array.from({ length: n },
            (_, j) => String(etiquetteLogi(p.categories[c], j)).length));
        doc.setFontSize(policeLogiPt('x'.repeat(plusLong), libH, PLAFOND_LOGI.etiquette(cote)));
        for (let j = 0; j < n; j++) {
            doc.text(pourPdf(etiquetteLogi(p.categories[c], j)),
                x + j * cote + cote * 0.68, y0 - 1.2, { angle: 90 });
        }
    });

    lignes.forEach((r, ri) => {
        const y0r = y0 + ri * n * cote;
        const xCat = g.xCat;
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.15);
        doc.setFillColor(...pastel(r, 0.55));
        doc.rect(xCat, y0r, g.bandeau, n * cote, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(policeLogiPt(p.categories[r].label, n * cote, PLAFOND_LOGI.bandeau(cote)));
        doc.setTextColor(...ENCRE.texte);
        doc.text(pourPdf(p.categories[r].label), xCat + g.bandeau * 0.72, y0r + n * cote / 2,
            { align: 'center', angle: 90 });
        doc.setFillColor(...pastel(r, 0.18));
        for (let i = 0; i < n; i++) doc.rect(xCat + g.bandeau, y0r + i * cote, g.etiq, cote, 'FD');
        doc.setFont('helvetica', 'normal');
        const plusLongR = Math.max(...Array.from({ length: n },
            (_, i) => String(etiquetteLogi(p.categories[r], i)).length));
        doc.setFontSize(policeLogiPt('x'.repeat(plusLongR), g.etiq, PLAFOND_LOGI.etiquette(cote)));
        for (let i = 0; i < n; i++) {
            doc.text(pourPdf(etiquetteLogi(p.categories[r], i)),
                x0 - 1.5, y0r + i * cote + cote * 0.62, { align: 'right' });
        }

        colonnes.forEach((c, ci) => {
            if (!logiVisible(r, c)) return;
            const x = x0 + ci * n * cote;
            // Tout est noir : le quadrillage fin à l'intérieur, le cadre plus
            // épais autour. C'est le trait d'un logigramme de magazine, et
            // c'est lui qui dit d'un coup d'œil où s'arrête un bloc.
            doc.setDrawColor(...ENCRE.trait);
            doc.setLineWidth(0.15);
            for (let i = 1; i < n; i++) {
                doc.line(x, y0r + i * cote, x + n * cote, y0r + i * cote);
                doc.line(x + i * cote, y0r, x + i * cote, y0r + n * cote);
            }
            doc.setLineWidth(0.6);
            doc.rect(x, y0r, n * cote, n * cote, 'S');
            if (solution) {
                // Le rond et la croix sont DESSINÉS : écrits, ils sortaient en
                // « O » et « x » de machine à écrire, là où la grille de
                // l'élève porte un vrai rond et une vraie croix.
                doc.setFillColor(...ENCRE.trait);
                doc.setDrawColor(...ENCRE.trait);
                const r0 = cote * 0.2, br = cote * 0.24;
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                    const cx = x + j * cote + cote / 2, cy = y0r + i * cote + cote / 2;
                    if (p.solution.findIndex(e => e[r] === i) === p.solution.findIndex(e => e[c] === j)) {
                        doc.setLineWidth(Math.max(0.35, cote * 0.06));
                        doc.circle(cx, cy, r0, 'FD');
                    } else {
                        doc.setLineWidth(Math.max(0.28, cote * 0.045));
                        doc.line(cx - br, cy - br, cx + br, cy + br);
                        doc.line(cx - br, cy + br, cx + br, cy - br);
                    }
                }
            } else if (champ) {
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                    champ(x + j * cote + cote * 0.12, y0r + i * cote + cote * 0.12, cote * 0.76, cote * 0.76);
                }
            }
        });
    });
}

// LES PIÈCES SE TOUCHENT, ET C'EST POUR LE CISEAU. Rémy : « ce serait bien que
// les dominos à découper soient collés car sinon c'est long à découper ». Avec
// un blanc de 2,4 mm autour de chaque pièce, il fallait faire le tour des
// vingt-quatre — quatre-vingt-seize coups de ciseau. Collées, elles partagent
// leurs traits : cinq coups droits dans un sens, sept dans l'autre, et la
// planche est débitée. C'est la raison pour laquelle les coins sont carrés
// (deux angles arrondis mis bord à bord laissent une encoche) et pour laquelle
// le pli reste plus fin que le contour — sinon on ne sait plus où couper.
const DOM_ECART = 0;

/**
 * La géométrie d'une planche — EN DEUX ZONES.
 *
 * On imprimait les pièces, et rien d'autre : l'élève découpait, puis cherchait
 * où les poser. Sur une table de classe, la chaîne se défait au premier coup
 * de coude. Il lui faut un PLATEAU : autant d'emplacements vides que de
 * pièces, dans l'ordre de lecture, sur lesquels on colle.
 *
 *   · en haut  — le plateau, des emplacements en pointillés ;
 *   · en bas   — les pièces à découper, mélangées.
 *
 * Les deux zones partagent la MÊME taille de pièce : un emplacement où la
 * pièce ne rentre pas ne sert à rien.
 *
 * ET LE PLATEAU EST UN PARCOURS, PAS UN TABLEAU. On imprimait neuf cases en
 * 3 × 3, numérotées de 1 à 9 : c'est une grille de rangement, ce n'est pas un
 * jeu de dominos. Un domino ne se range pas, il se RACCORDE — la question
 * touche sa réponse, et de proche en proche le trait forme un serpent. Sur la
 * grille, deux pièces voisines ne se touchaient par rien du tout, et l'élève
 * n'avait aucun moyen de voir que sa chaîne se tenait.
 *
 * Le serpentin vient donc du noyau — `cheminSerpentin`, celui-là même que
 * dessine l'écran. Les emplacements se touchent bord à bord, les virages sont
 * des dominos DEBOUT, et la jointure se lit à l'endroit exact où deux cases
 * se rencontrent.
 */
const DOM_TITRE = 4.2;          // la hauteur d'un intertitre de zone

function geometrieDominos(item, boite) {
    const pieces = item.meta.pieces || [];
    const n = Math.max(1, pieces.length);
    const plusLongue = Math.max(4, ...pieces.map(p =>
        Math.max(String(p.droite).length, String(p.gauche).length)));
    // Chaque zone reçoit la moitié de la hauteur, son intertitre déduit.
    const zoneH = Math.max(12, (boite.h - 2 * DOM_TITRE - 3) / 2);

    // LE PLATEAU : on essaie chaque repliement du serpentin et l'on garde
    // celui qui donne les plus grandes cases — un serpent large et plat sur
    // une feuille à l'italienne, plus replié sur une demi-page.
    let plateau = null;
    for (let k = 2; k <= 7; k++) {
        const chemin = cheminSerpentin(n, k);
        // Les cases se touchent : il n'y a pas d'écart à retrancher.
        const cote = Math.min(boite.w / chemin.colonnes, zoneH / chemin.lignes, 24);
        if (!plateau || cote >= plateau.cote) plateau = { cote, chemin };
    }

    // LA RÉSERVE : un domino est fait de deux carrés, comme le vrai. On choisit
    // le nombre de colonnes qui donne les plus grandes pièces au format 2:1 —
    // trois colonnes pour des tables, deux pour des périmètres.
    const rangs = (c) => Math.ceil(n / c);
    const coteDe = (c) => {
        const w = ((boite.w - DOM_ECART * (c - 1)) / c) / 2;   // le carré, par la largeur
        const h = (zoneH - DOM_ECART * (rangs(c) - 1)) / rangs(c);
        return Math.min(w, h, 24);
    };
    let cols = 2;
    for (const c of [3, 4]) if (coteDe(c) >= coteDe(cols) - 0.01 && plusLongue <= (c === 3 ? 26 : 12)) cols = c;

    // UNE SEULE TAILLE POUR LES DEUX ZONES : c'est la plus petite des deux qui
    // commande. Une pièce plus large que son emplacement ne se colle pas, et
    // une pièce plus petite laisse la chaîne se disloquer.
    const cote = Math.max(6, Math.min(plateau.cote, coteDe(cols)));
    const chemin = plateau.chemin;
    return {
        pieces, cols, cote, pieceW: cote * 2, pieceH: cote, gaucheW: cote, droiteW: cote,
        zoneH, chemin,
        // Le serpentin, centré dans sa zone : il ne remplit pas toujours le
        // rectangle, et un serpent collé au bord gauche se lit mal.
        plateauX: boite.x + Math.max(0, (boite.w - chemin.colonnes * cote) / 2),
        plateauY: boite.y + DOM_TITRE + Math.max(0, (zoneH - chemin.lignes * cote) / 2),
        piecesY: boite.y + DOM_TITRE + zoneH + 3 + DOM_TITRE
    };
}

/**
 * L'emplacement, en millimètres, de la case numéro `rang` du serpentin.
 *
 * `inverse` dit que le chemin traverse la case à rebours : c'est alors sa
 * SECONDE moitié qui se dessine en premier, pour que la chaîne se lise le long
 * du serpent et non contre lui.
 */
function caseDomino(g, rang) {
    const c = g.chemin.cases[rang];
    const b = boiteCaseDomino(c);
    const [tete] = cellulesDe(c);
    return {
        x: g.plateauX + b.x * g.cote, y: g.plateauY + b.y * g.cote,
        w: b.l * g.cote, h: b.h * g.cote,
        vertical: b.h === 2, inverse: b.inverse,
        // Le coin de la moitié par laquelle on ENTRE dans la case : c'est là
        // que se pose le numéro, pour qu'il suive le sens de lecture.
        teteX: g.plateauX + tete[0] * g.cote, teteY: g.plateauY + tete[1] * g.cote
    };
}

/** Le coin haut-gauche de la pièce `rang` de la réserve, à découper. */
function placeDomino(g, boite, ordreLong, rang, yZone) {
    const rangs = Math.ceil(ordreLong / g.cols);
    const x0 = boite.x + Math.max(0, (boite.w - (g.cols * g.pieceW + (g.cols - 1) * DOM_ECART)) / 2);
    const y0 = yZone + Math.max(0, (g.zoneH - (rangs * g.pieceH + (rangs - 1) * DOM_ECART)) / 2);
    return {
        x: x0 + (rang % g.cols) * (g.pieceW + DOM_ECART),
        y: y0 + Math.floor(rang / g.cols) * (g.pieceH + DOM_ECART)
    };
}

/** L'ordre d'affichage : mélangé sur la planche, dans l'ordre sur la correction. */
// Mélangées sur la planche (la réserve porte TOUTES les pièces), dans l'ordre
// de la chaîne sur la correction.
const ordreDominos = (item, solution) => solution
    ? (item.meta.pieces || []).map(p => p.id)
    : (item.meta.reserve && item.meta.reserve.length
        ? item.meta.reserve : (item.meta.pieces || []).map(p => p.id));

/** La taille du texte dans un carré de `cote` mm : la même règle qu'à l'écran. */
const policeDomino = (texte, cote) => Math.max(1.7, cote * ajusterAuCarre(insecable(texte)));

/**
 * L'ENCRE D'UNE MOITIÉ : question, réponse, ou bout de chaîne.
 *
 * RÉMY : « Vérifie aussi les autres pour les couleurs. » Mesuré : la planche
 * sortait en trente moitiés blanches identiques, alors que l'écran distingue
 * depuis toujours la moitié QUESTION de la moitié RÉPONSE, et marque les deux
 * BOUTS — qui ne se marient à rien et donnent donc le départ et l'arrivée.
 *
 * C'est une information sur le jeu, pas une décoration : « le pli entre deux
 * pièces dit toujours la même chose, voici une question, voici sa réponse »
 * (`core/dominos.js`). Sur la planche à découper, l'élève cherche quelle
 * moitié présenter à quelle autre, et la couleur lui dit laquelle est laquelle
 * du premier coup d'œil.
 *
 * LES TROIS TEINTES SONT CELLES DE L'ÉCRAN, à pleine valeur. L'écran les dilue
 * à vingt-six pour cent parce qu'il les pose sur le fond de son panneau, qui
 * participe ; le papier est blanc, et c'est la teinte pleine qui y retombe sur
 * la même nuance. Le texte reste sombre — les trois sont des teintes claires.
 *
 * ET RIEN NE SE PERD SANS ELLES : la planche se lit exactement comme avant en
 * noir et blanc, puisque chaque moitié porte son texte. D'où
 * `polycopieEnVraieCouleur` : trois pastels passés en niveaux de gris tombent
 * à trois blancs cassés qu'on ne distingue pas, et l'on aurait dépensé de
 * l'encre pour rien.
 */
const ENCRES_DEMI = { question: '#fcd34d', reponse: '#7dd3fc', bout: '#c4b5fd' };
const encreDemi = (type) => (polycopieEnVraieCouleur()
    ? (ENCRES_DEMI[type] || '#ffffff') : '#ffffff');

/**
 * LES DEUX MOITIÉS DANS LE SENS OÙ ON LES DESSINE, texte et genre ensemble.
 *
 * Le chemin peut traverser une case À L'ENVERS, et les deux rendus échangeaient
 * alors les textes sans rien savoir des genres : la moitié repeinte « question »
 * aurait porté la réponse. Les deux listes se retournent donc du même geste, ici.
 */
const demisDuDomino = (p, inverse) => {
    const d = p.demis || [];
    const ordre = inverse ? [1, 0] : [0, 1];
    return ordre.map(i => ({ texte: i ? p.droite : p.gauche, type: (d[i] || {}).type }));
};

function dominosPreviewHtml(item, slot, k, solution) {
    const b = slot.boite;
    const g = geometrieDominos(item, b);
    const ordre = ordreDominos(item, solution);
    const chaine = (item.meta.pieces || []).map(p => p.id);
    let html = '';

    const intertitre = (texte, y) => `<div class="fx-dom-zone" style="left:${b.x * k}px;
        top:${y * k}px; width:${b.w * k}px; font-size:${2.9 * k}px">${echapperSheet(texte)}</div>`;

    /** Une pièce dessinée, couchée ou debout, ses moitiés dans l'ordre voulu. */
    const poser = (p, x, y, opts = {}) => {
        const vertical = !!opts.vertical;
        const moities = demisDuDomino(p, opts.inverse);
        const demi = (m, cls) => `<div class="fx-dom-demi ${cls}"
            style="font-size:${policeDomino(m.texte, g.cote) * k}px;
            background:${encreDemi(m.type)}">${echapperSheet(insecable(m.texte))}</div>`;
        return `<div class="fx-dom-piece ${vertical ? 'fx-dom-piece--v' : ''}"
            style="left:${x * k}px; top:${y * k}px;
            width:${(vertical ? g.cote : g.pieceW) * k}px;
            height:${(vertical ? g.pieceW : g.cote) * k}px">
            ${demi(moities[0], 'fx-dom-demi--g')}
            ${demi(moities[1], 'fx-dom-demi--d')}</div>`;
    };

    // --- LE PLATEAU, c'est-à-dire le PARCOURS. Vide sur la fiche, rempli sur
    // la correction — mais dans les deux cas les cases se touchent, et c'est
    // cette continuité qui fait le jeu.
    html += intertitre(solution ? 'Le parcours, dans l\'ordre' : 'Le parcours — colle les pièces bout à bout',
        b.y);
    chaine.forEach((id, rang) => {
        const c = caseDomino(g, rang);
        if (solution) {
            const p = g.pieces[id];
            if (p) html += poser(p, c.x, c.y, { vertical: c.vertical, inverse: c.inverse });
            return;
        }
        html += `<div class="fx-dom-vide" style="left:${c.x * k}px; top:${c.y * k}px;
            width:${c.w * k}px; height:${c.h * k}px">
            <i class="fx-dom-pli fx-dom-pli--${c.vertical ? 'v' : 'h'}"></i></div>`;
        html += `<div class="fx-dom-num" style="left:${c.teteX * k}px; top:${c.teteY * k}px;
            width:${g.cote * k}px; height:${g.cote * k}px;
            font-size:${Math.min(g.cote * 0.34, 3.4) * k}px">${rang + 1}</div>`;
    });
    if (solution) return html;

    // --- LES PIÈCES À DÉCOUPER, mélangées.
    html += intertitre('À découper', g.piecesY - DOM_TITRE);
    ordre.forEach((id, rang) => {
        const p = g.pieces[id];
        if (!p) return;
        const { x, y } = placeDomino(g, b, ordre.length, rang, g.piecesY);
        html += poser(p, x, y);
    });
    return html;
}

function dessinerDominosPdf(doc, item, slot, solution, champ) {
    const b = slot.boite;
    const g = geometrieDominos(item, b);
    const ordre = ordreDominos(item, solution);
    const chaine = (item.meta.pieces || []).map(p => p.id);

    const intertitre = (texte, y) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...ENCRE.gris);
        doc.text(pourPdf(texte), b.x, y + 3);
    };

    /**
     * Une pièce, couchée ou debout, ses deux moitiés dans le sens du parcours.
     * `decoupe` trace le contour franc du ciseau ; sur le parcours rempli de la
     * correction, c'est le même trait — la pièce est la même.
     */
    const poser = (p, x, y, opts = {}) => {
        const vertical = !!opts.vertical;
        const w = vertical ? g.cote : g.pieceW;
        const h = vertical ? g.pieceW : g.cote;
        const moities = demisDuDomino(p, opts.inverse);
        const textes = moities.map(m => m.texte);

        // LES DEUX MOITIÉS D'ABORD, chacune de son encre — et sans trait : le
        // contour du ciseau passe par-dessus, d'un seul tenant. Deux carrés
        // tracés séparément laisseraient leur frontière DEUX FOIS sur le
        // papier, et c'est le pli qu'on verrait en gras.
        moities.forEach((m, i) => {
            doc.setFillColor(encreDemi(m.type));
            if (vertical) doc.rect(x, y + i * g.cote, g.cote, g.cote, 'F');
            else doc.rect(x + i * g.cote, y, g.cote, g.cote, 'F');
        });
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.5);
        // Coins CARRÉS : deux pièces mises bord à bord ne doivent pas laisser
        // d'encoche entre leurs angles, sans quoi le trait à suivre au ciseau
        // se casse quatre fois par pièce.
        doc.rect(x, y, w, h, 'S');
        // Le pli du domino : vertical sur une pièce couchée, horizontal sur
        // une pièce debout. PLUS FIN QUE LE CONTOUR — sur le parcours rempli
        // les pièces se touchent, et si le pli avait le même trait que la
        // découpe on ne verrait plus où finit une pièce et où commence la
        // suivante, c'est-à-dire où se lit la jointure.
        doc.setLineWidth(0.25);
        if (vertical) doc.line(x, y + g.cote, x + g.cote, y + g.cote);
        else doc.line(x + g.cote, y, x + g.cote, y + g.cote);
        doc.setLineWidth(0.5);

        doc.setTextColor(...ENCRE.texte);
        doc.setFont('helvetica', 'bold');
        // La police vient de la taille du carré : 1 pt ≈ 0,3528 mm.
        const ecrire = (texte, cx, cy) => {
            const pt = policeDomino(texte, g.cote) / 0.3528;
            doc.setFontSize(pt);
            const interligne = pt * 0.42;
            // Un calcul court reste sur UNE ligne, comme à l'écran. On ne
            // met pas d'insécable dans le PDF : la police embarquée n'a pas
            // forcément ce caractère, et un glyphe manquant s'imprime.
            const court = insecable(texte) !== String(texte ?? '');
            const lignes = court ? [pourPdf(texte)]
                : doc.splitTextToSize(pourPdf(String(texte)), g.cote - 2);
            const h0 = cy - (lignes.length - 1) * (interligne / 2) + pt * 0.12;
            lignes.forEach((l, i) => doc.text(l, cx, h0 + i * interligne, { align: 'center' }));
        };
        if (vertical) {
            ecrire(textes[0], x + g.cote / 2, y + g.cote / 2);
            ecrire(textes[1], x + g.cote / 2, y + g.cote * 1.5);
        } else {
            ecrire(textes[0], x + g.cote / 2, y + g.cote / 2);
            ecrire(textes[1], x + g.cote * 1.5, y + g.cote / 2);
        }
    };

    // --- LE PARCOURS. Vide sur la fiche, rempli sur la correction ; dans les
    // deux cas les cases se TOUCHENT, et c'est ce raccord qui fait le jeu.
    intertitre(solution ? 'Le parcours, dans l\'ordre' : 'Le parcours — colle les pièces bout à bout', b.y);
    chaine.forEach((id, rang) => {
        const c = caseDomino(g, rang);
        if (solution) {
            const p = g.pieces[id];
            if (p) poser(p, c.x, c.y, { vertical: c.vertical, inverse: c.inverse });
            return;
        }
        doc.setDrawColor(...ENCRE.grille);
        doc.setLineWidth(0.35);
        if (doc.setLineDashPattern) doc.setLineDashPattern([1.4, 1.1], 0);
        doc.roundedRect(c.x, c.y, c.w, c.h, 1.2, 1.2, 'S');
        // Le pli, plus discret que le contour : il montre où tombe la coupure
        // entre les deux moitiés, donc où se lira la jointure.
        doc.setLineWidth(0.25);
        if (c.vertical) doc.line(c.x, c.y + g.cote, c.x + g.cote, c.y + g.cote);
        else doc.line(c.x + g.cote, c.y, c.x + g.cote, c.y + g.cote);
        if (doc.setLineDashPattern) doc.setLineDashPattern([], 0);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.max(5, Math.min(g.cote * 0.8, 9)));
        doc.setTextColor(...ENCRE.grille);
        doc.text(String(rang + 1), c.teteX + g.cote / 2, c.teteY + g.cote / 2 + 1.2, { align: 'center' });
    });
    if (solution) return;

    // --- LES PIÈCES À DÉCOUPER, mélangées.
    intertitre('À découper', g.piecesY - DOM_TITRE);
    ordre.forEach((id, rang) => {
        const p = g.pieces[id];
        if (!p) return;
        const { x, y } = placeDomino(g, b, ordre.length, rang, g.piecesY);
        poser(p, x, y);
    });
}

// --- Le futoshiki ------------------------------------------------------------

/** La géométrie : n cases et n−1 gouttières de signes, dans le carré du slot. */
function geoFutoshiki(item, slot) {
    const { n } = item.meta;
    const gout = slot.taille / (n * 3.4);      // la gouttière vaut ~30 % d'une case
    const cote = (slot.taille - gout * (n - 1)) / n;
    const pos = (k) => slot.x + k * (cote + gout);
    const posY = (k) => slot.y + k * (cote + gout);
    return { n, gout, cote, pos, posY };
}

const signeFuto = (meta, a, b) => {
    for (const ing of meta.inegalites) {
        if (ing.petit === a && ing.grand === b) return '<';
        if (ing.petit === b && ing.grand === a) return '>';
    }
    return '';
};

function futoshikiPreviewHtml(item, slot, k, solution, champs) {
    const m = item.meta;
    const { n, cote, gout, pos, posY } = geoFutoshiki(item, slot);
    let html = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const i = r * n + c;
        const donnee = m.donnees[i];
        html += `<div class="fx-fu-case${donnee ? ' fx-fu-case--donnee' : ''}${!donnee && champs ? ' fp-case--champ' : ''}"
            style="left:${pos(c) * k}px; top:${posY(r) * k}px; width:${cote * k}px; height:${cote * k}px;
            font-size:${cote * 0.5 * k}px">${donnee || (solution ? m.solution[i] : '')}</div>`;
        if (c + 1 < n) {
            const s = signeFuto(m, i, i + 1);
            if (s) html += `<div class="fx-fu-signe" style="left:${(pos(c) + cote) * k}px; top:${posY(r) * k}px;
                width:${gout * k}px; height:${cote * k}px; font-size:${gout * 0.9 * k}px">${s}</div>`;
        }
        if (r + 1 < n) {
            const s = signeFuto(m, i, i + n);
            if (s) html += `<div class="fx-fu-signe" style="left:${pos(c) * k}px; top:${(posY(r) + cote) * k}px;
                width:${cote * k}px; height:${gout * k}px; font-size:${gout * 0.9 * k}px">${s === '<' ? '∧' : '∨'}</div>`;
        }
    }
    return html;
}

function dessinerFutoshikiPdf(doc, item, slot, solution, champ) {
    const m = item.meta;
    const { n, cote, gout, pos, posY } = geoFutoshiki(item, slot);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const i = r * n + c;
        const donnee = m.donnees[i];
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.4);
        if (donnee) { doc.setFillColor(...ENCRE.donnee); doc.rect(pos(c), posY(r), cote, cote, 'FD'); }
        else doc.rect(pos(c), posY(r), cote, cote, 'S');
        if (donnee || solution) {
            doc.setFont('helvetica', donnee ? 'bold' : 'normal');
            doc.setFontSize(Math.min(13, cote * 1.6));
            doc.setTextColor(...ENCRE.texte);
            doc.text(String(donnee || m.solution[i]), pos(c) + cote / 2, posY(r) + cote / 2 + cote * 0.15,
                { align: 'center' });
        } else if (champ) {
            champ(pos(c) + cote * 0.12, posY(r) + cote * 0.12, cote * 0.76, cote * 0.76);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.min(10, gout * 2.6));
        if (c + 1 < n) {
            const s = signeFuto(m, i, i + 1);
            if (s) doc.text(s, pos(c) + cote + gout / 2, posY(r) + cote / 2 + 1.1, { align: 'center' });
        }
        if (r + 1 < n) {
            const s = signeFuto(m, i, i + n);
            // ∧ et ∨ n'existent pas en Windows-1252 : on dessine le chevron.
            if (s) {
                const cx = pos(c) + cote / 2, cy = posY(r) + cote + gout / 2;
                const w = gout * 0.42, h = gout * 0.34;
                doc.setLineWidth(0.5);
                if (s === '<') doc.lines([[w, -h], [w, h]], cx - w, cy + h / 2);
                else doc.lines([[w, h], [w, -h]], cx - w, cy - h / 2);
            }
        }
    }
}

// --- Le slitherlink ------------------------------------------------------------

/** La grille n'est pas carrée : on la centre dans le carré du slot. */
function geoSlither(item, slot) {
    const { cols, lignes } = item.meta;
    // DE L'AIR AU-DESSUS ET AU-DESSOUS. Les points de la grille touchaient le
    // bord du bloc : sur une fiche composée, la première rangée se retrouvait
    // à la hauteur du numéro de l'exercice et la dernière contre le numéro du
    // suivant. On ne savait plus quel « 0 » appartenait à quel énoncé.
    const air = Math.max(2, slot.taille * 0.05);
    const haut = slot.taille - 2 * air;
    const pas = Math.min(slot.taille / cols, haut / lignes);
    const x0 = slot.x + (slot.taille - cols * pas) / 2;
    const y0 = slot.y + air + (haut - lignes * pas) / 2;
    return { cols, lignes, pas, px: (x) => x0 + x * pas, py: (y) => y0 + y * pas };
}

function slitherlinkPreviewHtml(item, slot, k, solution) {
    const m = item.meta;
    const { cols, lignes, pas, px, py } = geoSlither(item, slot);
    const ep = Math.max(0.5, pas * 0.09);        // l'épaisseur du tracé
    let html = '';
    if (solution) {
        for (let y = 0; y <= lignes; y++) for (let x = 0; x < cols; x++) {
            if (!m.solution.h[y * cols + x]) continue;
            html += `<div class="fx-sl-trait" style="left:${px(x) * k}px; top:${(py(y) - ep / 2) * k}px;
                width:${pas * k}px; height:${ep * k}px"></div>`;
        }
        for (let y = 0; y < lignes; y++) for (let x = 0; x <= cols; x++) {
            if (!m.solution.v[y * (cols + 1) + x]) continue;
            html += `<div class="fx-sl-trait" style="left:${(px(x) - ep / 2) * k}px; top:${py(y) * k}px;
                width:${ep * k}px; height:${pas * k}px"></div>`;
        }
    }
    for (let y = 0; y < lignes; y++) for (let x = 0; x < cols; x++) {
        const n = m.indices[y * cols + x];
        if (n < 0) continue;
        html += `<div class="fx-sl-chiffre" style="left:${px(x) * k}px; top:${py(y) * k}px;
            width:${pas * k}px; height:${pas * k}px; font-size:${pas * 0.52 * k}px">${n}</div>`;
    }
    // Les points par-dessus : c'est le quadrillage sur lequel on trace.
    const r = Math.max(0.32, pas * 0.06);
    for (let y = 0; y <= lignes; y++) for (let x = 0; x <= cols; x++) {
        html += `<div class="fx-sl-point" style="left:${(px(x) - r) * k}px; top:${(py(y) - r) * k}px;
            width:${2 * r * k}px; height:${2 * r * k}px"></div>`;
    }
    return html;
}

function dessinerSlitherlinkPdf(doc, item, slot, solution) {
    const m = item.meta;
    const { cols, lignes, pas, px, py } = geoSlither(item, slot);
    if (solution) {
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(Math.max(0.5, pas * 0.09));
        for (let y = 0; y <= lignes; y++) for (let x = 0; x < cols; x++) {
            if (m.solution.h[y * cols + x]) doc.line(px(x), py(y), px(x + 1), py(y));
        }
        for (let y = 0; y < lignes; y++) for (let x = 0; x <= cols; x++) {
            if (m.solution.v[y * (cols + 1) + x]) doc.line(px(x), py(y), px(x), py(y + 1));
        }
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(Math.min(11, pas * 1.5));
    doc.setTextColor(...ENCRE.texte);
    for (let y = 0; y < lignes; y++) for (let x = 0; x < cols; x++) {
        const n = m.indices[y * cols + x];
        if (n < 0) continue;
        doc.text(String(n), px(x) + pas / 2, py(y) + pas / 2 + pas * 0.18, { align: 'center' });
    }
    doc.setFillColor(...ENCRE.trait);
    const r = Math.max(0.3, pas * 0.06);
    for (let y = 0; y <= lignes; y++) for (let x = 0; x <= cols; x++) {
        doc.circle(px(x), py(y), r, 'F');
    }
}

// --- LE HASHI SUR PAPIER --------------------------------------------------------
//
// Rémy : « je voulais le hashi ». C'est un puzzle de journal : des îles, des
// chiffres, et de la place pour tirer des traits à la règle.
//
// LES ÎLES SONT DES CERCLES ÉPAIS, les ponts des traits fins. C'est ce qui
// permet de tracer par-dessus au crayon sans que la figure imprimée et celle de
// l'élève se confondent — et c'est aussi ce qui survit à la photocopie. Deux
// ponts se dessinent comme deux traits parallèles, écartés d'un tiers de case :
// serrés, ils font une barre épaisse qu'on ne sait plus compter.

function geoHashi(item, slot) {
    const m = item.meta;
    const b = boiteDe(slot);
    // ON CADRE SUR LES ÎLES, PAS SUR LA GRILLE. Le tirage laisse presque
    // toujours une bande vide en haut, en bas ou sur un côté : dessiner les
    // douze colonnes nominales, c'est payer ce vide en taille de cercle. On
    // mesure la boîte réellement occupée et l'on ajuste dessus — même leçon
    // que pour les figures d'angles.
    const xs = m.iles.map(i => i.x), ys = m.iles.map(i => i.y);
    const x1 = Math.min(...xs), y1 = Math.min(...ys);
    const cols = Math.max(...xs) - x1 + 1, lignes = Math.max(...ys) - y1 + 1;
    const pas = Math.min((b.w - 2) / cols, (b.h - 2) / lignes);
    const w = pas * cols, h = pas * lignes;
    const x0 = b.x + (b.w - w) / 2, y0 = b.y + (b.h - h) / 2;
    return {
        b, m, pas,
        // Le centre de la case (x, y) : c'est là que se pose une île.
        cx: (x) => x0 + (x - x1 + 0.5) * pas,
        cy: (y) => y0 + (y - y1 + 0.5) * pas,
        rayon: Math.max(1.6, pas * 0.34),
        ecart: pas * 0.16
    };
}

/** Les deux traits d'un pont, ou le seul : décalés de part et d'autre de l'axe. */
function traitsPont(g, e, n) {
    const A = g.m.iles[e.a], B = g.m.iles[e.b];
    const ax = g.cx(A.x), ay = g.cy(A.y), bx = g.cx(B.x), by = g.cy(B.y);
    const d = g.ecart;
    if (n === 2) {
        return e.dir === 'h'
            ? [[ax, ay - d, bx, by - d], [ax, ay + d, bx, by + d]]
            : [[ax - d, ay, bx - d, by], [ax + d, ay, bx + d, by]];
    }
    return [[ax, ay, bx, by]];
}

function hashiPreviewHtml(item, slot, k, solution) {
    const g = geoHashi(item, slot);
    const T = (v) => (v * k).toFixed(2);
    let d = '';
    if (solution) {
        g.m.aretes.forEach((e, i) => {
            const n = g.m.solution[i];
            if (!n) return;
            traitsPont(g, e, n).forEach(([x1, y1, x2, y2]) => {
                d += `<line x1="${T(x1)}" y1="${T(y1)}" x2="${T(x2)}" y2="${T(y2)}"
                    stroke="#2f855a" stroke-width="${T(0.45)}" stroke-linecap="round"/>`;
            });
        });
    }
    let html = `<svg class="fx-hs-svg" style="left:0; top:0; width:100%; height:100%">${d}</svg>`;
    g.m.iles.forEach(il => {
        const r = g.rayon;
        html += `<div class="fx-hs-ile" style="left:${T(g.cx(il.x) - r)}px; top:${T(g.cy(il.y) - r)}px;
            width:${T(2 * r)}px; height:${T(2 * r)}px; font-size:${T(r * 1.15)}px">${il.n}</div>`;
    });
    return html;
}

function dessinerHashiPdf(doc, item, slot, solution) {
    const g = geoHashi(item, slot);
    if (solution) {
        doc.setDrawColor(47, 133, 90);
        doc.setLineWidth(0.45);
        doc.setLineCap('round');
        g.m.aretes.forEach((e, i) => {
            const n = g.m.solution[i];
            if (!n) return;
            traitsPont(g, e, n).forEach(([x1, y1, x2, y2]) => doc.line(x1, y1, x2, y2));
        });
        doc.setLineCap('butt');
    }
    // LES ÎLES PAR-DESSUS, ET PLEINES DE BLANC : un pont qui s'arrête au bord
    // du cercle demanderait de connaître le rayon en chaque point ; un disque
    // blanc posé après coup fait le même travail et ne se trompe jamais.
    doc.setLineWidth(0.5);
    g.m.iles.forEach(il => {
        const x = g.cx(il.x), y = g.cy(il.y);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...ENCRE.trait);
        doc.circle(x, y, g.rayon, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.max(5, g.rayon * 2.6));
        doc.setTextColor(...ENCRE.trait);
        doc.text(String(il.n), x, y + g.rayon * 0.42, { align: 'center' });
    });
}

// --- Le carré magique ------------------------------------------------------------

/**
 * Le carré et sa somme, DANS l'emplacement — pas un millimètre dessous.
 *
 * La somme s'écrivait sous le carré, au-delà du bloc : sur une fiche composée,
 * elle tombait sur le numéro de l'exercice suivant et les deux devenaient
 * illisibles. Le carré cède la hauteur de la ligne, et tout tient.
 */
function geoCarreMagique(item, slot) {
    const { n } = item.meta;
    const sommeH = Math.max(4, Math.min(slot.taille * 0.1, 6));
    const cote = (slot.taille - sommeH) / n;
    return { n, cote, sommeH, sommeY: slot.y + cote * n };
}

function carreMagiquePreviewHtml(item, slot, k, solution, champs) {
    const { cases, trous, somme } = item.meta;
    const { n, cote, sommeH, sommeY } = geoCarreMagique(item, slot);
    let html = `<div class="fx-cm-somme" style="left:${slot.x * k}px; top:${(sommeY + sommeH * 0.15) * k}px;
        width:${slot.taille * k}px; font-size:${3 * k}px">Somme magique : <b>${somme}</b></div>`;
    for (let i = 0; i < cases.length; i++) {
        const x = slot.x + (i % n) * cote, y = slot.y + Math.floor(i / n) * cote;
        const trou = trous.includes(i);
        html += `<div class="fx-cm-case${trou ? ' fx-cm-case--trou' : ''}${trou && champs ? ' fp-case--champ' : ''}"
            style="left:${x * k}px; top:${y * k}px; width:${cote * k}px; height:${cote * k}px;
            font-size:${cote * 0.42 * k}px">${trou && !solution ? '' : cases[i]}</div>`;
    }
    return html;
}

function dessinerCarreMagiquePdf(doc, item, slot, solution, champ) {
    const { cases, trous, somme } = item.meta;
    const { n, cote, sommeH, sommeY } = geoCarreMagique(item, slot);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(Math.max(6, Math.min(sommeH * 1.5, 9)));
    doc.setTextColor(...ENCRE.texte);
    doc.text(pourPdf(`Somme magique : ${somme}`), slot.x + (cote * n) / 2, sommeY + sommeH * 0.78,
        { align: 'center' });
    // LES FONDS D'ABORD, LES TRAITS ENSUITE — et les fonds DÉBORDENT d'un
    // quart de millimètre.
    //
    // Rémy : « parfois en pdf, les carrés d'un carré ne sont pas collés, il y a
    // un petit vide ». Chaque case était peinte puis bordée dans la foulée
    // (`FD`) : deux cases données côte à côte laissaient voir, entre leurs deux
    // fonds, la bande blanche que le trait ne recouvre pas tout à fait — le
    // rendu d'un PDF arrondit chaque contour à sa façon, et un fond qui
    // s'arrête pile sur le contour laisse passer le papier.
    // En peignant tous les fonds d'abord, avec un léger recouvrement, puis tous
    // les traits par-dessus, il n'y a plus d'interstice possible.
    const debord = 0.25;
    doc.setFillColor(...ENCRE.donnee);
    for (let i = 0; i < cases.length; i++) {
        if (trous.includes(i)) continue;
        const x = slot.x + (i % n) * cote, y = slot.y + Math.floor(i / n) * cote;
        doc.rect(x - debord, y - debord, cote + debord * 2, cote + debord * 2, 'F');
    }
    for (let i = 0; i < cases.length; i++) {
        const x = slot.x + (i % n) * cote, y = slot.y + Math.floor(i / n) * cote;
        const trou = trous.includes(i);
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.35);
        doc.rect(x, y, cote, cote, 'S');
        if (!trou || solution) {
            doc.setFont('helvetica', trou ? 'normal' : 'bold');
            doc.setFontSize(Math.min(14, cote * 1.7));
            doc.text(String(cases[i]), x + cote / 2, y + cote / 2 + cote * 0.14, { align: 'center' });
        } else if (champ) {
            champ(x + cote * 0.12, y + cote * 0.12, cote * 0.76, cote * 0.76);
        }
    }
    doc.setLineWidth(0.7);
    doc.rect(slot.x, slot.y, cote * n, cote * n, 'S');
}

const etiquetteLogi = (cat, i) => cat.nombres ? String(cat.nombres[i]) : ((cat.courts && cat.courts[i]) || cat.valeurs[i]);

// --- LE TASUKO SUR PAPIER ------------------------------------------------------
//
// Rémy : « Fais un tasuko. » Une grille de chiffres, un crayon pour relier les
// paires de voisines, et la bande des sommes à barrer au fur et à mesure.
// C'est la forme d'origine du jeu : l'écran n'y ajoute que la vérification.
//
// LA BANDE DES SOMMES N'EST PAS UNE DÉCORATION. À l'écran, la liste s'éteint
// toute seule ; sur le papier, c'est l'élève qui barre, et il lui faut donc de
// quoi barrer. Sans elle, il perd le fil au bout de six paires.
//
// LE CORRIGÉ DESSINE LES CAPSULES, il ne liste pas les additions : ce qu'on
// veut voir en corrigeant, c'est OÙ elles étaient — une liste ne se compare à
// rien. La capsule se calcule en unités de case, exactement comme à l'écran
// (voir games/tasuko.js), donc les deux dessins ne peuvent pas diverger.

function geoTasuko(item, slot) {
    const m = item.meta;
    const b = boiteDe(slot);
    // La bande des sommes mange le bas du bloc : on la réserve d'abord, et la
    // grille se dimensionne dans ce qui reste.
    const hBande = Math.min(b.h * 0.16, 9);
    const hGrille = b.h - hBande;
    // LA CASE SE DIMENSIONNE POUR UN CRAYON QUI ENTOURE, et c'est ce qui la
    // distingue d'une case où l'on écrit : le trait fait le tour de deux cases,
    // il lui faut de la place au bord.
    const cote = Math.min(b.w / m.l, hGrille / m.h, 12);
    const w = cote * m.l, h = cote * m.h;
    const n = m.n || Math.round((m.l * m.h) / 2);
    // Les pastilles de la bande : assez larges pour un nombre à deux chiffres,
    // et jamais plus hautes que la bande qui les porte.
    const pas = Math.min((b.w - 2) / n, hBande * 0.9, 7);
    return {
        m, b, cote, n, hBande, pas,
        x0: b.x + (b.w - w) / 2,
        y0: b.y + (hGrille - h) / 2,
        xBande: b.x + (b.w - pas * n) / 2,
        yBande: b.y + hGrille + (hBande - pas * 0.8) / 2,
        taille: Math.max(2, cote * 0.5),
        tailleBande: Math.max(1.7, pas * 0.5)
    };
}

/** Le rectangle arrondi qui entoure une addition, en millimètres. */
function capsuleTasuko(g, cases) {
    const xs = cases.map(([x]) => x), ys = cases.map(([, y]) => y);
    const marge = g.cote * 0.11;
    const x = g.x0 + Math.min(...xs) * g.cote + marge;
    const y = g.y0 + Math.min(...ys) * g.cote + marge;
    return {
        x, y,
        w: (Math.max(...xs) - Math.min(...xs) + 1) * g.cote - marge * 2,
        h: (Math.max(...ys) - Math.min(...ys) + 1) * g.cote - marge * 2,
        r: g.cote * 0.39
    };
}

function tasukoPreviewHtml(item, slot, k, solution) {
    const g = geoTasuko(item, slot);
    const T = (v) => (v * k).toFixed(2);
    let html = g.m.grille.map((ligne, y) => ligne.map((v, x) =>
        `<div class="fx-tk-case" style="left:${T(g.x0 + x * g.cote)}px;
            top:${T(g.y0 + y * g.cote)}px; width:${T(g.cote)}px; height:${T(g.cote)}px;
            font-size:${T(g.taille)}px">${v}</div>`).join('')).join('');
    // La bande des sommes à barrer.
    html += Array.from({ length: g.n }, (_, i) => i + 1).map(nb =>
        `<div class="fx-tk-somme" style="left:${T(g.xBande + (nb - 1) * g.pas)}px;
            top:${T(g.yBande)}px; width:${T(g.pas * 0.86)}px; height:${T(g.pas * 0.8)}px;
            font-size:${T(g.tailleBande)}px">${nb}</div>`).join('');
    if (solution) {
        html += g.m.solution.map(a => {
            const c = capsuleTasuko(g, a.cases);
            return `<div class="fx-tk-capsule" style="left:${T(c.x)}px; top:${T(c.y)}px;
                width:${T(c.w)}px; height:${T(c.h)}px; border-radius:${T(c.r)}px"></div>`;
        }).join('');
    }
    return html;
}

function dessinerTasukoPdf(doc, item, slot, solution) {
    const g = geoTasuko(item, slot);
    doc.setLineWidth(0.25);
    doc.setDrawColor(...ENCRE.grille);
    g.m.grille.forEach((ligne, y) => ligne.forEach((v, x) => {
        doc.rect(g.x0 + x * g.cote, g.y0 + y * g.cote, g.cote, g.cote);
    }));
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(Math.max(6, g.cote * 1.45));
    doc.setTextColor(...ENCRE.trait);
    g.m.grille.forEach((ligne, y) => ligne.forEach((v, x) => {
        doc.text(String(v), g.x0 + (x + 0.5) * g.cote, g.y0 + (y + 0.7) * g.cote,
            { align: 'center' });
    }));
    // LA BANDE DES SOMMES : les cases à barrer au fur et à mesure.
    doc.setLineWidth(0.2);
    doc.setDrawColor(...ENCRE.grille);
    doc.setFontSize(Math.max(5, g.pas * 1.35));
    for (let nb = 1; nb <= g.n; nb++) {
        const x = g.xBande + (nb - 1) * g.pas;
        doc.setFillColor(...ENCRE.donnee);
        doc.roundedRect(x, g.yBande, g.pas * 0.86, g.pas * 0.8, g.pas * 0.2, g.pas * 0.2, 'FD');
        doc.setTextColor(...ENCRE.texte);
        doc.text(String(nb), x + g.pas * 0.43, g.yBande + g.pas * 0.58, { align: 'center' });
    }

    if (!solution) return;
    doc.setDrawColor(47, 133, 90);
    doc.setLineWidth(0.5);
    g.m.solution.forEach(a => {
        const c = capsuleTasuko(g, a.cases);
        doc.roundedRect(c.x, c.y, c.w, c.h, c.r, c.r);
    });
    // Sur le corrigé, les sommes sont toutes faites : on les barre.
    doc.setDrawColor(47, 133, 90);
    doc.setLineWidth(0.4);
    for (let nb = 1; nb <= g.n; nb++) {
        const x = g.xBande + (nb - 1) * g.pas;
        doc.line(x + g.pas * 0.08, g.yBande + g.pas * 0.72,
            x + g.pas * 0.78, g.yBande + g.pas * 0.08);
    }
}

export const RENDUS_GRILLES = {
    tasuko: {
        titre: 'Tasuko — les sommes cachées',
        // COURTE, PARCE QU'ELLE EST COUPÉE. Le bandeau tient deux lignes : la
        // version longue s'arrêtait sur « commence par un chiffre qu'une », en
        // plein milieu du seul conseil qui serve.
        consigne: (items) => {
            const m = items && items[0] && items[0].meta;
            const n = (m && m.n) || 8;
            return `RELIE LES CASES VOISINES DEUX PAR DEUX, en ligne ou en colonne. Les sommes `
                + `obtenues doivent faire 1, 2, 3… jusqu'à ${n} — chacune une seule fois — et `
                + 'TOUS les chiffres doivent servir. Barre les sommes au fur et à mesure.';
        },
        previewGrille: tasukoPreviewHtml,
        pdfGrille: dessinerTasukoPdf,
        nomBloc: 'Grille', nomBlocs: 'grilles',
        proportions: { w: 1, h: 0.72 },
        disposition: { cols: 2, rows: 3, maxCols: 3, maxRows: 4 },
        parLigneDefaut: 2
    },
    hashi: {
        titre: 'Hashi — construis les ponts',
        consigne: () => 'RELIE LES ÎLES PAR DES PONTS. Un pont est un trait droit, horizontal '
            + 'ou vertical ; deux ponts au plus entre deux îles ; un pont n\'en croise jamais '
            + 'un autre et ne traverse jamais une île. Le chiffre d\'une île dit COMBIEN de '
            + 'ponts y arrivent. Et pour finir, tout doit tenir d\'un seul tenant : on doit '
            + 'pouvoir aller de n\'importe quelle île à n\'importe quelle autre.',
        previewGrille: hashiPreviewHtml,
        pdfGrille: dessinerHashiPdf,
        nomBloc: 'Grille', nomBlocs: 'grilles',
        // Une grille de hashi est carrée et se trace à la règle : deux par page
        // laissent encore la place du poignet, quatre ne l'ont plus.
        proportions: { w: 1, h: 1 },
        disposition: { cols: 2, rows: 1, maxCols: 3, maxRows: 2 },
        parLigneDefaut: 2
    },
    sudoku: {
        titre: 'Sudoku',
        consigne: (items) => {
            const { n, br, bc } = items[0].meta;
            return `Complète la grille : chaque chiffre de 1 à ${n} une seule fois par ligne, `
                + `par colonne et par bloc de ${br} × ${bc}.`;
        },
        previewGrille: sudokuPreviewHtml,
        pdfGrille: dessinerSudokuPdf
    },
    mathdoku: {
        titre: 'Mathdoku',
        consigne: (items) => {
            const { lo, hi } = items[0].meta;
            return `Chaque chiffre de ${lo} à ${hi} apparaît une seule fois par ligne et par colonne. `
                + `Chaque zone doit donner le résultat écrit dans son coin, avec l'opération indiquée.`;
        },
        previewGrille: grillePreviewHtml,
        pdfGrille: dessinerGrillePdf
    },
    garam: {
        titre: 'Garam',
        consigne: () => 'Complète les cases avec des chiffres de 0 à 9 pour que toutes les égalités, '
            + 'horizontales et verticales, soient vraies.',
        previewGrille: garamPreviewHtml,
        pdfGrille: dessinerGaramPdf,
        // DEUX PAR LIGNE. Un garam n'est pas une grille de cases vides : c'est
        // un treillis d'égalités où l'on écrit un chiffre dans des cases de
        // trois millimètres. À trois par ligne elles deviennent illisibles —
        // et la première chose qu'on fait sur un garam, c'est écrire dedans.
        parLigneDefaut: 2
    },
    logigramme: {
        titre: 'Logigramme',
        consigne: () => 'Chaque personne a UNE valeur dans chaque liste, et chaque valeur ne sert qu\'une fois. '
            + 'Barre les cases impossibles, coche les certaines : dès qu\'une case est cochée, sa ligne et sa '
            + 'colonne se barrent, et s\'il ne reste qu\'une case non barrée dans une ligne, c\'est elle.',
        previewGrille: logigrammePreviewHtml,
        pdfGrille: dessinerLogigrammePdf,
        // Un logigramme n'est pas carré : il lui faut la largeur d'une page
        // pour poser ses indices à côté de sa grille.
        // Assez haut pour la grille et ses indices, assez court pour en poser
        // DEUX sur une page : un logigramme par feuille serait du gâchis.
        proportions: { w: 1, h: 0.47 },
        // ET UN PLANCHER, comme la rédaction de Thalès.
        //
        // Mesuré dans un parcours à trois par ligne : le bloc tombait à 26,9 mm
        // de haut, les cases atteignaient leur plancher de 3 mm — on ne coche
        // ni ne barre dans trois millimètres — et le bandeau des lignes
        // s'imprimait par-dessus la rangée suivante. Une proportion ne parle
        // que de forme et se laisse écraser ; ce qu'il faut ici est une
        // hauteur.
        //
        // Le compte : la bande du haut et ses étiquettes (16 mm), puis neuf
        // rangées de cases — trois catégories de trois valeurs, le format le
        // plus courant — à six millimètres, la plus petite case où un crayon
        // pose une croix sans déborder. Soit soixante-dix.
        hauteurMin: 70,
        parLigneDefaut: 1,
        // SUR LA FICHE AUTONOME : deux colonnes, une seule rangée. La page est
        // en paysage, un logigramme est HAUT (son énigme au-dessus de sa
        // grille) : deux colonnes pleine hauteur donnent des cases de douze
        // millimètres là où trois par quatre les réduisait à deux.
        disposition: { cols: 2, rows: 1, maxCols: 3, maxRows: 2 },
        titreAGauche: true,
        // Et un trait noir entre les énigmes : sans lui on ne sait plus quel
        // indice appartient à quelle grille.
        separateurs: true,
        // Il prend toute la largeur : ses indices se lisent à côté de sa grille.
        grilleMax: 300
    },
    futoshiki: {
        titre: 'Futoshiki',
        consigne: (items) => {
            const { n } = items[0].meta;
            return `Chaque chiffre de 1 à ${n} une seule fois par ligne et par colonne, `
                + 'en respectant les signes < et > entre les cases.';
        },
        previewGrille: futoshikiPreviewHtml,
        pdfGrille: dessinerFutoshikiPdf
    },
    slitherlink: {
        titre: 'Slitherlink',
        consigne: () => 'Relie des points voisins par des segments pour former UNE seule boucle '
            + 'fermée, qui ne se croise ni ne se touche. Un chiffre dit combien des quatre côtés '
            + 'de sa case font partie de la boucle ; une case vide ne dit rien. '
            + 'Barre d\'une croix les côtés dont tu es sûr : un point porte deux segments ou aucun.',
        previewGrille: slitherlinkPreviewHtml,
        pdfGrille: dessinerSlitherlinkPdf,
        // QUATRE grilles par page, pas douze. On trace au crayon entre des
        // points : sous six millimètres de côté, la main ne passe plus et la
        // grille devient un exercice de dessin fin au lieu d'un raisonnement.
        disposition: { cols: 2, rows: 2, maxCols: 3, maxRows: 3 },
        parLigneDefaut: 2
    },
    'carre-magique': {
        titre: 'Carrés magiques',
        consigne: (items) => 'Complète chaque carré : toutes les lignes, colonnes et diagonales doivent '
            + 'faire la somme indiquée. Cherche une ligne où il ne manque qu\'une case, et soustrais.',
        previewGrille: carreMagiquePreviewHtml,
        pdfGrille: dessinerCarreMagiquePdf,
        parLigneDefaut: 3
    },
    dominos: {
        titre: 'Dominos',
        // UN SEUL JEU PAR FEUILLE. Rémy : « pour les dominos ne mets qu'un
        // exercice par défaut ». Une planche, c'est le plateau vide ET les
        // pièces à découper en dessous : deux demi-pages. En mettre deux par
        // défaut remplissait une feuille entière d'un jeu qu'on joue une fois,
        // et dont on découpe les pièces — on ne découpe pas deux jeux.
        unique: true,
        consigne: (items) => `Découpe les ${(items[0] && items[0].meta.pieces.length) || ''} pièces du bas `
            + 'et colle-les le long du parcours, bout à bout : chaque question doit TOUCHER sa '
            + 'réponse. On part de DÉPART, on calcule le bout ouvert, on cherche ce résultat sur une '
            + 'autre pièce. Le parcours serpente : aux virages l\'emplacement est debout, et au retour '
            + 'la pièce se pose à l\'envers — un domino se tourne.',
        previewGrille: dominosPreviewHtml,
        pdfGrille: dessinerDominosPdf,
        // Une planche prend une demi-page : les pièces doivent rester assez
        // grandes pour être découpées et manipulées par des doigts d'élève —
        // et il en faut désormais DEUX fois la place, le plateau vide au-dessus
        // et les pièces à découper en dessous.
        proportions: { w: 1, h: 0.95 },
        parLigneDefaut: 1,
        // Sur la fiche autonome : UNE planche par page. Deux jeux de dominos
        // découpés sur la même feuille finiraient mélangés dans l'enveloppe.
        disposition: { cols: 1, rows: 1, maxCols: 2, maxRows: 2 },
        titreAGauche: true,
        separateurs: true,
        grilleMax: 300,
        // On ne dit pas « grille » à une planche de dominos.
        nomBloc: 'Planche'
    },
    binairo: {
        titre: 'Binairo',
        consigne: (items) => {
            const { n } = items[0].meta;
            return `Complète avec des 0 et des 1 : ${n / 2} de chaque sur chaque ligne et chaque colonne, `
                + `jamais trois chiffres identiques qui se suivent.`;
        },
        previewGrille: binairoPreviewHtml,
        pdfGrille: dessinerBinairoPdf
    }
};

// ── LE SHIKAKU SUR PAPIER ────────────────────────────────────────────────────
//
// RÉMY : « Tu pourrais me créer ce jeu là ». C'est un jeu de papier à
// l'origine, et il s'imprime mieux que la plupart : il n'y a rien à ÉCRIRE,
// seulement des traits à tracer à la main entre les cases. Une grille, des
// nombres, et du blanc.
//
// LA GRILLE N'EST PAS CARRÉE, et l'emplacement qu'on lui donne l'est. On
// garde donc des cases CARRÉES — leur forme est la réponse — et l'on centre
// ce qui en résulte dans l'emplacement, plutôt que d'étirer la grille.

/** La case carrée la plus grande qui tienne dans l'emplacement, et son coin. */
function poseShikaku(item, slot) {
    const { lignes, colonnes } = item.meta;
    const s = Math.min(slot.taille / colonnes, slot.taille / lignes);
    return {
        s,
        x: slot.x + (slot.taille - s * colonnes) / 2,
        y: slot.y + (slot.taille - s * lignes) / 2
    };
}

function shikakuPreviewHtml(item, slot, k, solution) {
    const { lignes, colonnes, indices, solution: rects } = item.meta;
    const { s, x, y } = poseShikaku(item, slot);
    const nb = new Map(indices.map(i => [`${i.r},${i.c}`, i.n]));
    let html = `<div class="fp-grille" style="position:absolute; left:${x * k}px; top:${y * k}px;
        width:${s * colonnes * k}px; height:${s * lignes * k}px;
        display:grid; grid-template-columns:repeat(${colonnes}, 1fr);
        grid-template-rows:repeat(${lignes}, 1fr); border:2.4px solid #1a202c;">`;
    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            const v = nb.get(`${r},${c}`);
            html += `<div style="border-right:0.8px solid #94a3b8; border-bottom:0.8px solid #94a3b8;
                display:flex; align-items:center; justify-content:center;
                font-weight:800; font-size:${s * k * 0.5}px; color:#1a202c;">${v || ''}</div>`;
        }
    }
    html += '</div>';
    // LE CORRIGÉ EST UN TRACÉ, pas des chiffres : on repasse les contours des
    // rectangles, et c'est exactement ce que l'élève aura fait au crayon.
    if (solution) {
        html += rects.map(rec => `<div style="position:absolute;
            left:${(x + rec.c0 * s) * k}px; top:${(y + rec.r0 * s) * k}px;
            width:${(rec.c1 - rec.c0 + 1) * s * k}px; height:${(rec.r1 - rec.r0 + 1) * s * k}px;
            border:2.2px solid #1d4ed8; box-sizing:border-box;"></div>`).join('');
    }
    return html;
}

function dessinerShikakuPdf(doc, item, slot, solution) {
    const { lignes, colonnes, indices, solution: rects } = item.meta;
    const { s, x, y } = poseShikaku(item, slot);

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.12);
    for (let i = 1; i < colonnes; i++) doc.line(x + i * s, y, x + i * s, y + lignes * s);
    for (let i = 1; i < lignes; i++) doc.line(x, y + i * s, x + colonnes * s, y + i * s);
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.55);
    doc.rect(x, y, colonnes * s, lignes * s, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(Math.min(16, s * 1.5));
    indices.forEach(i => {
        doc.text(String(i.n), x + (i.c + 0.5) * s, y + (i.r + 0.5) * s,
            { align: 'center', baseline: 'middle' });
    });

    if (solution) {
        // Le trait du corrigé est plus épais que le quadrillage et plus fin
        // que le cadre : il se lit par-dessus sans écraser les nombres.
        doc.setDrawColor(29, 78, 216);
        doc.setLineWidth(0.5);
        rects.forEach(rec => doc.rect(x + rec.c0 * s, y + rec.r0 * s,
            (rec.c1 - rec.c0 + 1) * s, (rec.r1 - rec.r0 + 1) * s, 'S'));
    }
}

RENDUS_GRILLES.shikaku = {
    titre: 'Shikaku',
    // DEUX PAR LIGNE. Douze grilles sur une page donnaient des cases de trois
    // millimètres : on n'y trace pas un trait au crayon entre deux cases, et
    // c'est tout ce qu'on fait sur un Shikaku. Même raison que le Garam.
    parLigneDefaut: 2,
    consigne: () => 'Découpe toute la grille en rectangles : un seul nombre dans chacun, '
        + 'et ce nombre est son nombre de cases. Aucun trou, aucun chevauchement.',
    previewGrille: shikakuPreviewHtml,
    pdfGrille: dessinerShikakuPdf
};

// ── LES CINQ GRILLES DE NOMBRES SUR PAPIER ───────────────────────────────────
//
// RÉMY, 26 octobre : « tu me les fais tous ». Le Kakuro, le Yohaku, le Suguru,
// les Gratte-ciel et le Chemin des Nombres s'impriment de la même façon : un
// damier, des cases écrites d'avance, parfois des marges, parfois des bords de
// zone, parfois des cases noires à deux sommes. Un seul rendu, donc, paramétré
// par ce que le générateur a décrit — exactement comme leur activité à l'écran.

/** La case carrée la plus grande qui tienne dans l'emplacement, et son coin. */
function poseGrilleNombres(item, slot) {
    const m = item.meta.marges || {};
    const mg = m.gauche ? 1 : 0, md = m.droite ? 1 : 0;
    const mh = m.haut ? 1 : 0, mb = m.bas ? 1 : 0;
    const cols = item.meta.colonnes + mg + md;
    const rows = item.meta.lignes + mh + mb;
    const s = Math.min(slot.taille / cols, slot.taille / rows);
    return {
        s, mg, md, mh, mb, cols, rows,
        x: slot.x + (slot.taille - s * cols) / 2,
        y: slot.y + (slot.taille - s * rows) / 2
    };
}

const caseDeLaGrille = (item) => {
    const par = new Map();
    item.meta.cases.forEach(c => par.set(`${c.r},${c.c}`, c));
    return par;
};

function grilleNombresPreviewHtml(item, slot, k, solution) {
    const { lignes, colonnes, marges = {}, zones } = item.meta;
    const { s, mg, mh, x, y } = poseGrilleNombres(item, slot);
    const par = caseDeLaGrille(item);
    const px = (v) => `${v * k}px`;
    const boite = (cx, cy, dedans, style) => `<div style="position:absolute;
        left:${px(x + cx * s)}; top:${px(y + cy * s)}; width:${px(s)}; height:${px(s)};
        box-sizing:border-box; display:flex; align-items:center; justify-content:center;
        font-size:${px(s * 0.44)}; font-weight:700; ${style}">${dedans}</div>`;

    let html = '';
    const etiq = (v) => (v === null || v === undefined ? '' : String(v));
    (marges.haut || []).forEach((v, c) => { html += boite(c + mg, 0, etiq(v), 'color:#1d4ed8;'); });
    (marges.bas || []).forEach((v, c) => {
        html += boite(c + mg, lignes + mh, etiq(v), 'color:#1d4ed8;');
    });
    (marges.gauche || []).forEach((v, r) => { html += boite(0, r + mh, etiq(v), 'color:#1d4ed8;'); });
    (marges.droite || []).forEach((v, r) => {
        html += boite(colonnes + mg, r + mh, etiq(v), 'color:#1d4ed8;');
    });

    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            const t = par.get(`${r},${c}`) || {};
            // LE TRAIT ÉPAIS SÉPARE DEUX ZONES, le fin deux cases d'une même
            // zone : c'est tout le dessin du Suguru, et il porte sa règle.
            const bord = (dr, dc) => {
                if (!zones) return '1px solid #475569';
                const a = par.get(`${r + dr},${c + dc}`);
                return (!a || a.zone !== t.zone) ? '2.4px solid #0f172a' : '0.7px solid #94a3b8';
            };
            if (t.type === 'mur' || t.type === 'indice') {
                // LES SOMMES PLUS PETITES ET PLUS SERRÉES DANS LEUR COIN : à
                // 0,30 elles occupaient presque la moitié de la case, ce qui
                // se voit tout de suite à côté d'une grille publiée.
                const sommes = t.type === 'indice'
                    ? `<span style="position:absolute; top:3%; right:6%; font-size:${px(s * 0.24)};
                         font-weight:700; color:#fff;">${t.droite || ''}</span>
                       <span style="position:absolute; bottom:3%; left:6%; font-size:${px(s * 0.24)};
                         font-weight:700; color:#fff;">${t.bas || ''}</span>
                       <!-- « TO TOP RIGHT », comme à l'écran et comme le PDF : un dégradé
                            pose ses bandes PERPENDICULAIREMENT à son axe, donc
                            « to bottom right » traçait le trait qui passe exactement par
                            les deux coins où sont écrites les sommes, et les barrait.
                            L'aperçu et le PDF se contredisaient — le PDF, lui, trace
                            (X,Y) vers (X+s,Y+s), qui est la bonne diagonale. -->
                       `
                    : '';
                // LA DIAGONALE EST SUR TOUTE CASE NOIRE, somme ou pas : sans
                // elle, les cases noires voisines se collent et la grille se
                // lit comme une tache. C'est ce que Rémy a vu.
                const diag = `<span style="position:absolute; inset:0; background:linear-gradient(
                         to top right, transparent calc(50% - .5px), #94a3b8 calc(50% - .5px),
                         #94a3b8 calc(50% + .5px), transparent calc(50% + .5px));"></span>`;
                // LE BORD DE CHAQUE CASE NOIRE SE VOIT, EN GRIS. Rémy, sa fiche et
                // un Kakuro du commerce côte à côte : « il faudrait mettre les
                // lignes verticales et horizontales en gris (comme l'image 2) ».
                // Bordées de leur propre noir, les cases voisines ne faisaient
                // qu'un aplat, et leurs diagonales se rejoignaient en de longs
                // traits qui traversaient toute la grille.
                html += boite(c + mg, r + mh, sommes + diag,
                    `background:${rvbCss(noirDeLaGrille())}; border:1px solid #94a3b8; position:absolute;`);
                continue;
            }
            const donnee = t.type === 'donnee';
            html += boite(c + mg, r + mh, (donnee || solution)
                ? String(donnee ? t.valeur : item.meta.solution[r][c]) : '',
            `border-top:${bord(-1, 0)}; border-bottom:${bord(1, 0)};`
                + `border-left:${bord(0, -1)}; border-right:${bord(0, 1)};`
                + (donnee ? 'background:#eef0fa;' : '')
                + (!donnee && solution ? 'color:#1d4ed8;' : ''));
        }
    }
    return html;
}

function dessinerGrilleNombresPdf(doc, item, slot, solution) {
    const { lignes, colonnes, marges = {}, zones } = item.meta;
    const { s, mg, mh, x, y } = poseGrilleNombres(item, slot);
    const par = caseDeLaGrille(item);
    const centre = (cx, cy, texte, taille) => {
        doc.setFontSize(taille);
        doc.text(String(texte), x + (cx + 0.5) * s, y + (cy + 0.5) * s,
            { align: 'center', baseline: 'middle' });
    };

    // Les cases noires d'abord : tout le reste se dessine par-dessus.
    doc.setFillColor(...noirDeLaGrille());
    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            const t = par.get(`${r},${c}`) || {};
            if (t.type === 'mur' || t.type === 'indice') {
                doc.rect(x + (c + mg) * s, y + (r + mh) * s, s, s, 'F');
            }
        }
    }

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.12);
    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            doc.rect(x + (c + mg) * s, y + (r + mh) * s, s, s, 'S');
        }
    }
    // LES BORDS DE ZONE, par-dessus le quadrillage fin.
    if (zones) {
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.55);
        for (let r = 0; r < lignes; r++) {
            for (let c = 0; c < colonnes; c++) {
                const z = (par.get(`${r},${c}`) || {}).zone;
                const X = x + (c + mg) * s, Y = y + (r + mh) * s;
                const autre = (dr, dc) => {
                    const a = par.get(`${r + dr},${c + dc}`);
                    return !a || a.zone !== z;
                };
                if (autre(-1, 0)) doc.line(X, Y, X + s, Y);
                if (autre(1, 0)) doc.line(X, Y + s, X + s, Y + s);
                if (autre(0, -1)) doc.line(X, Y, X, Y + s);
                if (autre(0, 1)) doc.line(X + s, Y, X + s, Y + s);
            }
        }
    }
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.55);
    doc.rect(x + mg * s, y + mh * s, colonnes * s, lignes * s, 'S');

    doc.setFont('helvetica', 'bold');
    // Les totaux de marge, en bleu : ils ne se confondent pas avec ce qu'on
    // écrit dans la grille.
    doc.setTextColor(29, 78, 216);
    const etiq = (v, cx, cy) => {
        if (v === null || v === undefined || v === '') return;
        centre(cx, cy, v, Math.min(12, s * 1.1));
    };
    (marges.haut || []).forEach((v, c) => etiq(v, c + mg, 0));
    (marges.bas || []).forEach((v, c) => etiq(v, c + mg, lignes + mh));
    (marges.gauche || []).forEach((v, r) => etiq(v, 0, r + mh));
    (marges.droite || []).forEach((v, r) => etiq(v, colonnes + mg, r + mh));

    // LE BORD GRIS DE CHAQUE CASE NOIRE, et sa diagonale du même gris. Rémy :
    // « il faudrait mettre les lignes verticales et horizontales en gris (comme
    // l'image 2) ». Le quadrillage tracé plus haut est sombre et fin (0,12 mm) :
    // sur du noir il ne se voit pas, et les cases noires ne faisaient qu'un
    // aplat que de longues diagonales blanches traversaient. On repasse donc
    // sur les cases noires, APRÈS l'aplat, d'un gris qui se lit sur le noir.
    doc.setLineWidth(0.2);
    doc.setDrawColor(148, 163, 184);
    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            const t = par.get(`${r},${c}`) || {};
            if (t.type !== 'indice' && t.type !== 'mur') continue;
            doc.rect(x + (c + mg) * s, y + (r + mh) * s, s, s, 'S');
        }
    }
    // Les deux sommes d'une case noire, en blanc sur le noir.
    doc.setTextColor(255, 255, 255);
    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            const t = par.get(`${r},${c}`) || {};
            // TOUTE CASE NOIRE PORTE SA DIAGONALE, somme ou pas. Voir l'écran
            // et l'aperçu : sans elle, les cases noires voisines se collent et
            // la grille se lit comme une tache.
            if (t.type !== 'indice' && t.type !== 'mur') continue;
            const X = x + (c + mg) * s, Y = y + (r + mh) * s;
            doc.line(X, Y, X + s, Y + s);
            if (t.type !== 'indice') continue;
            doc.setFontSize(Math.min(7.5, s * 0.5));
            if (t.droite) doc.text(String(t.droite), X + s * 0.74, Y + s * 0.26, { align: 'center', baseline: 'middle' });
            if (t.bas) doc.text(String(t.bas), X + s * 0.26, Y + s * 0.76, { align: 'center', baseline: 'middle' });
        }
    }

    doc.setTextColor(...ENCRE.texte);
    for (let r = 0; r < lignes; r++) {
        for (let c = 0; c < colonnes; c++) {
            const t = par.get(`${r},${c}`) || {};
            if (t.type === 'donnee') { centre(c + mg, r + mh, t.valeur, Math.min(13, s * 1.2)); continue; }
            if (t.type === 'vide' && solution) {
                doc.setTextColor(29, 78, 216);
                centre(c + mg, r + mh, item.meta.solution[r][c], Math.min(13, s * 1.2));
                doc.setTextColor(...ENCRE.texte);
            }
        }
    }
}

['kakuro', 'yohaku', 'suguru', 'gratteCiel', 'cheminNombres'].forEach(nom => {
    RENDUS_GRILLES[nom] = {
        titre: { kakuro: 'Kakuro', yohaku: 'Yohaku', suguru: 'Suguru',
            gratteCiel: 'Les Gratte-ciel', cheminNombres: 'Le Chemin des Nombres' }[nom],
        consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
        previewGrille: grilleNombresPreviewHtml,
        pdfGrille: dessinerGrilleNombresPdf,
        // DEUX PAR LIGNE : on ÉCRIT dans ces grilles, et à six par page les
        // cases tombent sous les quatre millimètres. Même raison que le Garam.
        parLigneDefaut: 2
    };
});

// ─────────────────────────────────────────────────────────────────────────────
// LES ALLUMETTES À DÉPLACER, SUR LE PAPIER.
//
// C'EST LÀ QUE CE JEU EST NÉ : on le pose sur la table avec de vraies
// allumettes, et la feuille n'est que le dessin de ce qu'on a posé. On
// n'imprime donc PAS les emplacements vides — sur l'écran ils disent où l'on
// peut poser, sur le papier ils transformeraient chaque chiffre en 8 et il n'y
// aurait plus d'énigme. Mesuré sur une image : à 0,22 d'opacité, un 0 se
// lisait 8.
//
// L'ÉLÈVE ENTOURE L'ALLUMETTE QU'IL ENLÈVE et dessine celle qu'il pose. C'est
// le geste qu'il ferait avec son crayon de toute façon.

/** Les sept segments d'un chiffre, en fractions de la case, pour le papier. */
const SEPT_SEGMENTS = [
    { h: true, x: 0.16, y: 0.03 },   // 0 — haut
    { h: false, x: 0.84, y: 0.09 },  // 1 — haut-droite
    { h: false, x: 0.84, y: 0.55 },  // 2 — bas-droite
    { h: true, x: 0.16, y: 0.95 },   // 3 — bas
    { h: false, x: 0.16, y: 0.55 },  // 4 — bas-gauche
    { h: false, x: 0.16, y: 0.09 },  // 5 — haut-gauche
    { h: true, x: 0.16, y: 0.49 }    // 6 — milieu
];

/** La place de l'égalité sur la feuille : une rangée de cases deux fois hautes. */
function poseAllumettes(item, slot) {
    const n = item.meta.cellules.length;
    // TOUTES LES CASES ONT LA MÊME LARGEUR, y compris le signe et le « = ».
    //
    // Elles étaient plus étroites pour les signes, ce qui raccourcissait leurs
    // allumettes — et une allumette plus courte que les autres se voit du
    // premier coup d'œil sur une feuille. C'est la même correction qu'à
    // l'écran : les sept bâtons d'un chiffre, les deux d'un signe et les deux
    // du « = » ont désormais rigoureusement la même longueur.
    const ecart = 0.18;
    const total = n + ecart * (n - 1);
    // La vue d'une case fait 115 de large pour 215 de haut : la boîte des
    // centres, plus la demi-épaisseur dont les bâtons dépassent.
    const l = Math.min(slot.taille / total, slot.taille * ALLU.VUE.w / ALLU.VUE.h);
    const h = l * ALLU.VUE.h / ALLU.VUE.w;
    return { l, h, total, ecart, x: slot.x + (slot.taille - l * total) / 2,
        y: slot.y + (slot.taille - h) / 2 };
}

/**
 * LES RECTANGLES D'UNE CASE, en unités du noyau.
 *
 * Une seule source pour l'écran et pour le papier : `allumettesDessin.js`.
 * Deux géométries écrites séparément finissent toujours par diverger — c'est
 * exactement ce qui a produit le « un peu décalés » de Rémy.
 */
function rectsDeLaCase(cel) {
    const dessine = (e) => {
        const b = ALLU.baton(e);
        return [{ ...b.corps, quoi: 'bois' }, { ...b.tete, quoi: 'tete' }];
    };
    if (cel.t === '=') return ALLU.batonsDuSigne('=').flatMap(dessine);
    if (cel.t === 'o') {
        return ALLU.batonsDuSigne('+')
            .filter(e => (cel.m & (1 << e.i))).flatMap(dessine);
    }
    // SEULES LES ALLUMETTES POSÉES SE DESSINENT : un emplacement vide montré
    // en pâle ferait lire « 8 » là où il n'y a pas de 8.
    return ALLU.EMPLACEMENTS.filter(e => (cel.m & (1 << e.i))).flatMap(dessine);
}

function allumettesPreviewHtml(item, slot, k, solution) {
    const { l, ecart, x, y } = poseAllumettes(item, slot);
    const cellules = solution ? item.meta.solution : item.meta.cellules;
    const px = (v) => `${v * k}px`;
    const u = l / ALLU.VUE.w;                       // une unité du noyau, en mm
    let html = '';
    cellules.forEach((cel, i) => {
        const cx = x + i * (l + l * ecart);
        for (const r of rectsDeLaCase(cel)) {
            const couleur = r.quoi === 'tete'
                ? (solution ? '#1d4ed8' : '#d81b4a')
                : (solution ? '#93b4f5' : '#e3c296');
            html += `<div style="position:absolute;
                left:${px(cx + (r.x - ALLU.VUE.x) * u)};
                top:${px(y + (r.y - ALLU.VUE.y) * u)};
                width:${px(r.w * u)}; height:${px(r.h * u)};
                background:${couleur};
                border-radius:${px(ALLU.T * u * 0.5)};"></div>`;
        }
    });
    return html;
}

function dessinerAllumettesPdf(doc, item, slot, solution) {
    const { l, ecart, x, y } = poseAllumettes(item, slot);
    const cellules = solution ? item.meta.solution : item.meta.cellules;
    const u = l / ALLU.VUE.w;
    const BOIS = solution ? [147, 180, 245] : [227, 194, 150];
    const TETE = solution ? [29, 78, 216] : [216, 27, 74];
    cellules.forEach((cel, i) => {
        const cx = x + i * (l + l * ecart);
        for (const r of rectsDeLaCase(cel)) {
            doc.setFillColor(...encre(r.quoi === 'tete' ? TETE : BOIS));
            doc.roundedRect(cx + (r.x - ALLU.VUE.x) * u, y + (r.y - ALLU.VUE.y) * u,
                r.w * u, r.h * u, ALLU.T * u * 0.5, ALLU.T * u * 0.5, 'F');
        }
    });
    doc.setFillColor(...ENCRE.trait);
}

RENDUS_GRILLES.allumettesEgalite = {
    titre: 'Les Allumettes à Déplacer',
    // « ÉGALITÉ 1 », PAS « GRILLE 1 » : ce n'en est pas une, et le mot se lit
    // six fois sur la feuille. Vu en regardant la fiche imprimée.
    nomBloc: 'Égalité',
    consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
    previewGrille: allumettesPreviewHtml,
    pdfGrille: dessinerAllumettesPdf,
    // TROIS PAR LIGNE : une égalité est LARGE et basse, pas carrée comme une
    // grille. À deux par ligne elle flotte au milieu d'un vide.
    parLigneDefaut: 3
};

// ─────────────────────────────────────────────────────────────────────────────
// LES DEUX ÉNIGMES DE TRAVERSÉE, SUR LE PAPIER — refaites le 1er décembre.
//
// RÉMY, capture de la fiche du Pont : « on ne comprends rien sur le poly et une
// illustration (optionnelle) serait bien ». Puis : « idem pour le loup le chou
// et la chèvre ».
//
// MESURÉ SUR SA FEUILLE (tools/ficheParcoursEnPdf.mjs logi-pont-lampe) : la
// case disait « Léa 1 · Tom 2 · Zoé 5 · Noé 10 », « Deux au plus, et la lampe
// revient. Objectif : 17 min. », puis sept lignes « 1. → ». Rien ne disait que
// les nombres sont des MINUTES, qu'il fait NUIT, ni ce qu'on écrit sur une
// ligne. À l'écran, le décor raconte tout cela ; la feuille l'avait retiré —
// « un ciel étoilé photocopié est un aplat gris » — sans rien mettre à la
// place. La Traversée ne nommait ni la barque, ni celui qui rame.
//
// CE QUE LA CASE PORTE MAINTENANT :
//   · un DESSIN (qu'on peut retirer : « Illustrer les énigmes », dans les
//     réglages de la feuille) — la rive de départ, ceux qui attendent avec
//     leur temps écrit sous eux, le pont ou la barque, l'autre rive ;
//   · la règle de CETTE énigme-là, en une ou deux phrases entières ;
//   · un tableau dont la première colonne dit « aller → » et « retour ← », et
//     dont l'entête dit ce qu'on écrit.
//
// ── UNE LISTE DE FORMES, DEUX INTERPRÈTES ──────────────────────────────────
//
// Chaque rendu de ce fichier est écrit DEUX fois : une fois en HTML pour
// l'aperçu, une fois en jsPDF pour la feuille, et les deux finissent par
// différer d'un demi-millimètre ici ou là. Un dessin de vingt formes écrit
// deux fois différerait partout. La case est donc décrite UNE fois, en
// millimètres — rectangles, ronds, traits, polygones, mots —, et deux petites
// fonctions la traduisent : `formesEnSvg` pour l'aperçu, `formesEnPdf` pour la
// feuille. Ce qu'on voit est ce qui s'imprime, par construction.

const F = {
    rect: (x, y, w, h, o = {}) => ({ t: 'rect', x, y, w, h, ...o }),
    rond: (x, y, r, o = {}) => ({ t: 'rond', x, y, r, ...o }),
    trait: (x1, y1, x2, y2, o = {}) => ({ t: 'trait', x1, y1, x2, y2, ...o }),
    poly: (pts, o = {}) => ({ t: 'poly', pts, ...o }),
    mot: (texte, x, y, taille, o = {}) => ({ t: 'mot', texte, x, y, taille, ...o })
};

const BLANC = [255, 255, 255];
const BLEU_CORRIGE = [29, 78, 216];
/** Une teinte par personnage — elles ne servent qu'en VRAIE couleur. */
const TEINTES_ENIGME = [[37, 99, 235], [234, 88, 12], [22, 163, 74], [147, 51, 234],
    [219, 39, 119], [202, 138, 4]];
const pastelEnigme = (c) => c.map(v => Math.round(v + (255 - v) * 0.74));
/** Le noir des cases d'un Kakuro : un indigo profond quand la feuille sort en vraie couleur. */
const noirDeLaGrille = () => (polycopieEnVraieCouleur() ? [49, 46, 129] : [15, 23, 42]);
const echapperMot = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * La taille d'un mot qui doit tenir dans une largeur. Helvetica avance d'un
 * demi-cadratin par lettre en moyenne (un peu plus en gras) : c'est une
 * estimation, prise large — un mot trop petit se lit, un mot coupé non.
 */
const tailleQuiTient = (texte, large, voulue, gras = false) =>
    Math.min(voulue, large / (String(texte).length * (gras ? 0.56 : 0.5)));

/** Les formes, pour l'aperçu : un seul dessin posé aux coordonnées de la page. */
function formesEnSvg(formes, k) {
    const P = (v) => (v * k).toFixed(2);
    const peint = (f) => `fill="${f.fond ? rvbCss(f.fond) : 'none'}" stroke="${f.bord ? rvbCss(f.bord) : 'none'}"`
        + ` stroke-width="${Math.max(0.6, (f.ep || 0.25) * k).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"`;
    let s = '';
    for (const f of formes) {
        if (f.t === 'rect') {
            s += `<rect x="${P(f.x)}" y="${P(f.y)}" width="${P(f.w)}" height="${P(f.h)}" rx="${P(f.r || 0)}" ${peint(f)}/>`;
        } else if (f.t === 'rond') {
            s += `<circle cx="${P(f.x)}" cy="${P(f.y)}" r="${P(f.r)}" ${peint(f)}/>`;
        } else if (f.t === 'trait') {
            s += `<line x1="${P(f.x1)}" y1="${P(f.y1)}" x2="${P(f.x2)}" y2="${P(f.y2)}" ${peint(f)}/>`;
        } else if (f.t === 'poly') {
            s += `<${f.ouvert ? 'polyline' : 'polygon'} points="${f.pts.map(([a, b]) => `${P(a)},${P(b)}`).join(' ')}" ${peint(f)}/>`;
        } else if (f.t === 'mot') {
            s += `<text x="${P(f.x)}" y="${P(f.y)}" font-size="${P(f.taille)}" font-weight="${f.gras ? 800 : 500}"
                text-anchor="${f.ancre || 'start'}" fill="${rvbCss(f.encre || ENCRE.texte)}"
                font-family="Helvetica, Arial, sans-serif">${echapperMot(f.texte)}</text>`;
        }
    }
    return `<svg width="1" height="1" data-dessin-enigme
        style="position:absolute; left:0; top:0; overflow:visible; pointer-events:none;">${s}</svg>`;
}

/** Les mêmes formes, sur la feuille. */
function formesEnPdf(doc, formes) {
    const ANCRE = { start: 'left', middle: 'center', end: 'right' };
    for (const f of formes) {
        if (f.t === 'mot') {
            doc.setFont('helvetica', f.gras ? 'bold' : 'normal');
            // Un millimètre de corps vaut 1 / 0,3528 point.
            doc.setFontSize(f.taille / 0.3528);
            doc.setTextColor(...(f.encre || ENCRE.texte));
            doc.text(pourPdf(f.texte), f.x, f.y, { align: ANCRE[f.ancre || 'start'] });
            continue;
        }
        const style = f.fond && f.bord ? 'FD' : (f.fond ? 'F' : 'S');
        if (f.fond) doc.setFillColor(...f.fond);
        if (f.bord) doc.setDrawColor(...f.bord);
        doc.setLineWidth(f.ep || 0.25);
        if (f.t === 'rect') {
            if (f.r) doc.roundedRect(f.x, f.y, f.w, f.h, f.r, f.r, style);
            else doc.rect(f.x, f.y, f.w, f.h, style);
        } else if (f.t === 'rond') {
            doc.circle(f.x, f.y, f.r, style);
        } else if (f.t === 'trait') {
            doc.line(f.x1, f.y1, f.x2, f.y2);
        } else if (f.t === 'poly') {
            const pas = f.pts.slice(1).map(([a, b], i) => [a - f.pts[i][0], b - f.pts[i][1]]);
            doc.lines(pas, f.pts[0][0], f.pts[0][1], [1, 1], f.ouvert ? 'S' : style, !f.ouvert);
        }
    }
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...ENCRE.texte);
    doc.setLineWidth(0.2);
}

/**
 * UNE CASE ILLUSTRÉE EST UN PEU PLUS HAUTE QUE LARGE. Le dessin prend un gros
 * quart de la largeur ; pris sur un carré, il aurait ramené les lignes
 * d'écriture à cinq millimètres.
 *
 * ET PAS DAVANTAGE QUE 1,12 — MESURÉ : à 1,2, deux rangées ne tenaient plus
 * sous la consigne, et quatre énigmes prenaient quatre pages au lieu de deux,
 * chacune à moitié blanche.
 */
const HAUT_ILLUSTRE = 1.12;
const PART_DU_DESSIN = 0.27;
const proportionsEnigme = () => ({ w: 1, h: polycopieIllustre() ? HAUT_ILLUSTRE : 1 });

/** Une silhouette debout : une tête, un corps en trapèze. `pied` est au sol. */
function silhouette(f, cx, pied, r, style) {
    const epaule = pied - r * 3.6;
    f.push(F.poly([[cx - r * 0.9, epaule], [cx + r * 0.9, epaule], [cx + r * 1.35, pied], [cx - r * 1.35, pied]], style));
    f.push(F.rond(cx, epaule - r * 1.05, r, style));
}

/** Deux ou trois vaguelettes entre deux abscisses. */
function vagues(f, x1, x2, ys, amplitude, encreVague) {
    for (const y of ys) {
        const n = 10, pts = [];
        for (let i = 0; i <= n; i++) pts.push([x1 + (x2 - x1) * i / n, y + (i % 2 ? -amplitude : amplitude)]);
        f.push(F.poly(pts, { ouvert: true, bord: encreVague, ep: 0.22 }));
    }
}

/**
 * LE TABLEAU DES TRAVERSÉES, commun aux deux énigmes.
 *
 * « ALLER → » ET « RETOUR ← », EN TOUTES LETTRES. La flèche seule était juste
 * et muette : il fallait avoir vu l'écran pour savoir qu'une flèche vers la
 * gauche est un retour. Et l'entête dit ce qu'on écrit sur la ligne.
 *
 * @param {Array<{qui:string, minutes?:(number|string)}>|null} ecrit - le corrigé
 */
function tableauDesTraversees(f, o) {
    const { x, yTab, haut, large, lignes, entete, avecMinutes, ecrit } = o;
    const tNum = Math.min(haut * 0.42, 3.0);
    const tSens = Math.min(haut * 0.40, 2.8);
    const xNum = x + tNum * 1.7;
    const xSens = xNum + tNum * 0.6;
    const xQui = xSens + tSens * 4.9;
    const wMin = avecMinutes ? tSens * 6.2 : 0;
    const filet = { bord: ENCRE.grille, ep: 0.18 };
    f.push(F.mot(entete, xQui, yTab - haut * 0.22, tSens * 0.9, { encre: ENCRE.gris }));
    if (avecMinutes) f.push(F.mot('Temps', x + large, yTab - haut * 0.22, tSens * 0.9, { encre: ENCRE.gris, ancre: 'end' }));
    f.push(F.trait(x, yTab, x + large, yTab, filet));
    for (let i = 0; i < lignes; i++) {
        const bas = yTab + (i + 1) * haut, ligne = bas - haut * 0.3;
        f.push(F.trait(x, bas, x + large, bas, filet));
        f.push(F.mot(`${i + 1}.`, xNum, ligne, tNum, { encre: ENCRE.gris, ancre: 'end' }));
        // UN ÉLÈVE QUI ÉCRIT DEUX ALLERS DE SUITE voit que quelque chose
        // cloche : c'est le retour — de la lampe, de la barque — qu'il a oublié.
        f.push(F.mot(i % 2 === 0 ? 'aller →' : 'retour ←', xSens, ligne, tSens, { encre: ENCRE.texte, gras: i % 2 === 0 }));
        if (avecMinutes) f.push(F.mot('min', x + large - 0.4, ligne, tSens * 0.9, { encre: ENCRE.gris, ancre: 'end' }));
        const dit = ecrit && ecrit[i];
        if (dit) {
            f.push(F.mot(dit.qui, xQui, ligne, tailleQuiTient(dit.qui, x + large - wMin - xQui - 1, tSens), { encre: BLEU_CORRIGE }));
            if (avecMinutes && dit.minutes != null) {
                f.push(F.mot(String(dit.minutes), x + large - tSens * 2.4, ligne, tSens, { encre: BLEU_CORRIGE, ancre: 'end', gras: true }));
            }
        }
    }
    if (avecMinutes) f.push(F.trait(x + large - wMin, yTab, x + large - wMin, yTab + lignes * haut, filet));
}

// ── LA TRAVERSÉE ───────────────────────────────────────────────────────────

function poseTraversee(item, slot) {
    const T = slot.taille;
    const dessin = polycopieIllustre();
    const hDessin = dessin ? T * PART_DU_DESSIN : 0;
    // Une ligne par traversée minimale, plus deux de marge pour les élèves
    // qui s'y reprennent — et au moins huit, pour que le tableau ne soit pas
    // ridicule quand le minimum est petit.
    const lignes = Math.max(8, (item.meta.minimum || 7) + 2);
    const haut = Math.min((T * (dessin ? HAUT_ILLUSTRE : 1) - hDessin) / (lignes + 3.3), T * 0.11);
    const y0 = slot.y + hDessin;
    return { T, dessin, hDessin, lignes, haut, x: slot.x, large: T,
        yTitre: y0 + haut * 0.7, yRegle1: y0 + haut * 1.4, yRegle2: y0 + haut * 2.0,
        yTab: y0 + haut * 3.0 };
}

/**
 * LES DEUX PHRASES DE LA RÈGLE. La consigne du haut de feuille est commune à
 * quatre histoires qui ne racontent pas la même chose : ce qui est propre à
 * celle-ci s'écrit dans sa case — QUI rame, combien la barque emporte, et ce
 * qu'il ne faut pas laisser seul.
 */
function reglesDeLaTraversee(meta) {
    const pass = meta.passagers || [];
    const pourquoi = String(meta.pourquoi || '');
    if (meta.passeur >= 0 && pass[meta.passeur]) {
        const combien = Math.max(1, (meta.places || 2) - 1);
        return [
            `${pass[meta.passeur].nom} rame, et n'emmène que ${combien === 1 ? 'UN passager' : `${combien} passagers`} à la fois.`,
            `Laissés seuls : ${pourquoi.charAt(0).toLowerCase()}${pourquoi.slice(1)}`
        ];
    }
    return ['Tout le monde sait ramer, et la barque ne revient pas toute seule.', pourquoi];
}

function sceneTraversee(f, item, X, Y, W, H) {
    const vrai = polycopieEnVraieCouleur();
    const N = ENCRE.trait, G = ENCRE.gris;
    const meta = item.meta;
    const pass = meta.passagers || [];
    // LES RIVES SONT DES DALLES, PAS DES BOÎTES. Vu sur la première épreuve :
    // deux grands rectangles vides sous les étiquettes, qu'on prenait pour des
    // cases à remplir.
    const sol = Y + H * 0.62, bas = Y + H * 0.96, eb = H * 0.08;
    const xg = X + W * 0.36, xd = X + W * 0.74;
    const rive = vrai ? { fond: [167, 211, 150], bord: [74, 124, 62], ep: 0.25 } : { fond: BLANC, bord: N, ep: 0.3 };
    if (vrai) f.push(F.rect(xg, sol + H * 0.07, xd - xg, bas - sol - H * 0.07, { fond: [191, 219, 254] }));
    f.push(F.rect(X, sol, xg - X, eb, rive), F.rect(xd, sol, X + W - xd, eb, rive));
    vagues(f, xg + W * 0.02, xd - W * 0.02, [sol + H * 0.21, sol + H * 0.29], H * 0.012, vrai ? [59, 130, 246] : G);

    // LA BARQUE, amarrée à la rive de départ — et celui qui rame dedans.
    const bx = xg + W * 0.015, bw = W * 0.17, by = sol + H * 0.03, bh = H * 0.12;
    const r = H * 0.045;
    if (meta.passeur >= 0 && pass[meta.passeur]) {
        silhouette(f, bx + bw * 0.4, by + bh * 0.3, r, vrai ? { fond: [71, 85, 105], bord: N, ep: 0.2 } : { fond: BLANC, bord: N, ep: 0.3 });
        f.push(F.trait(bx + bw * 0.55, by - r * 2.4, bx + bw * 1.08, by + bh * 1.25, { bord: N, ep: 0.3 }));
        f.push(F.mot(pass[meta.passeur].nom, bx + bw * 0.5, by - r * 6.6, H * 0.1, { ancre: 'middle', gras: true, encre: N }));
    } else {
        f.push(F.mot('la barque', bx + bw * 0.5, by - H * 0.05, H * 0.1, { ancre: 'middle', gras: true, encre: N }));
    }
    f.push(F.poly([[bx, by], [bx + bw, by], [bx + bw * 0.84, by + bh], [bx + bw * 0.16, by + bh]],
        vrai ? { fond: [180, 124, 76], bord: N, ep: 0.25 } : { fond: BLANC, bord: N, ep: 0.35 }));
    // La flèche de l'aller, au ras de l'eau.
    const fy = sol - H * 0.06, fx1 = bx + bw + W * 0.03, fx2 = xd - W * 0.02;
    f.push(F.trait(fx1, fy, fx2, fy, { bord: G, ep: 0.3 }));
    f.push(F.poly([[fx2, fy], [fx2 - H * 0.05, fy - H * 0.03], [fx2 - H * 0.05, fy + H * 0.03]], { fond: G }));

    // CEUX QUI ATTENDENT, sur la rive de départ : une étiquette chacun.
    const autres = pass.filter((p, i) => i !== meta.passeur);
    const marge = H * 0.015;
    const hp = Math.min(H * 0.15, (sol - Y - H * 0.03) / Math.max(1, autres.length) - marge);
    const lp = xg - X - W * 0.03;
    autres.forEach((p, i) => {
        const py = sol - H * 0.02 - (autres.length - i) * (hp + marge) + marge;
        const teinte = TEINTES_ENIGME[i % TEINTES_ENIGME.length];
        f.push(F.rect(X + W * 0.01, py, lp, hp, { r: hp * 0.3,
            ...(vrai ? { fond: pastelEnigme(teinte), bord: teinte, ep: 0.3 } : { fond: BLANC, bord: N, ep: 0.3 }) }));
        f.push(F.mot(p.nom, X + W * 0.01 + lp / 2, py + hp * 0.72, tailleQuiTient(p.nom, lp - 1.5, hp * 0.62, true),
            { ancre: 'middle', gras: true, encre: N }));
    });
    f.push(F.mot('l\'autre rive', (xd + X + W) / 2, sol - H * 0.07, H * 0.1, { ancre: 'middle', gras: true, encre: G }));
}

function formesDeLaTraversee(item, slot, solution) {
    const p = poseTraversee(item, slot);
    const f = [];
    if (p.dessin) sceneTraversee(f, item, p.x, slot.y, p.large, p.hDessin * 0.94);
    f.push(F.mot(item.meta.titre, p.x, p.yTitre, tailleQuiTient(item.meta.titre, p.large, Math.min(p.haut * 0.5, 3.4), true),
        { gras: true, encre: ENCRE.texte }));
    const [r1, r2] = reglesDeLaTraversee(item.meta);
    const tRegle = Math.min(p.haut * 0.4, 2.8);
    f.push(F.mot(r1, p.x, p.yRegle1, tailleQuiTient(r1, p.large, tRegle), { encre: ENCRE.texte }));
    f.push(F.mot(r2, p.x, p.yRegle2, tailleQuiTient(r2, p.large, tRegle), { encre: ENCRE.texte }));
    tableauDesTraversees(f, { x: p.x, yTab: p.yTab, haut: p.haut, large: p.large, lignes: p.lignes,
        entete: 'Qui est dans la barque ?', avecMinutes: false,
        ecrit: solution ? (item.meta.solution || []).map(s => ({ qui: String(s).replace(/^\d+\.\s*/, '') })) : null });
    return f;
}

function traverseePreviewHtml(item, slot, k, solution) {
    return formesEnSvg(formesDeLaTraversee(item, slot, solution), k);
}

function dessinerTraverseePdf(doc, item, slot, solution) {
    formesEnPdf(doc, formesDeLaTraversee(item, slot, solution));
}

RENDUS_GRILLES.traversee = {
    titre: 'La Traversée',
    nomBloc: 'Énigme',
    consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
    previewGrille: traverseePreviewHtml,
    pdfGrille: dessinerTraverseePdf,
    // `illustre` : la feuille offre alors la case « Illustrer les énigmes ».
    illustre: true,
    proportions: proportionsEnigme,
    // DEUX PAR LIGNE : le tableau est HAUT, et il faut de la place pour écrire
    // des noms à la main sur chaque ligne.
    parLigneDefaut: 2
};

// ─────────────────────────────────────────────────────────────────────────────
// LE PENDU, SUR LE PAPIER — et c'est sa forme d'origine.
//
// Ce jeu s'est toujours joué sur un coin de cahier : des tirets, une
// définition, l'alphabet qu'on raye au fur et à mesure, et de la place pour
// dessiner. On imprime exactement cela.
//
// L'ALPHABET IMPRIMÉ N'EST PAS UN ORNEMENT : sans lui, l'élève redemande trois
// fois la même lettre et ne sait plus où il en est. C'est la seule chose que
// l'écran fait gratuitement et que le papier doit payer en encre.
//
// LA PLACE DU DESSIN EST VIDE, avec juste le décor amorcé : c'est l'ÉLÈVE qui
// dessine, pas la feuille. Rémy : « Rien ne remplace le geste » — la phrase
// visait la règle et le compas, mais elle vaut aussi ici.

const ALPHABET_FICHE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * LA PLACE DE CHAQUE CHOSE DANS LE CARRÉ DE LA FICHE.
 *
 * Premier jet : tout en haut, et les deux tiers du carré vides. REGARDÉ SUR LA
 * FICHE IMPRIMÉE — la définition, une rangée de tirets, un petit cadre, et
 * ensuite plus rien jusqu'au bloc suivant. Or la place vide n'est pas neutre
 * sur une feuille : c'est là que l'élève DESSINE. Le cadre prend donc la
 * moitié de la hauteur, et l'alphabet descend tout en bas.
 */
function posePendu(item, slot) {
    const n = item.meta.mot.length;
    const T = slot.taille;
    // Les tirets tiennent sur une ligne tant que le mot n'est pas trop long ;
    // au-delà on passe à deux lignes plutôt que de réduire les lettres à rien.
    const parLigne = n <= 9 ? n : Math.ceil(n / 2);
    const lignes = Math.ceil(n / parLigne);
    return {
        n, parLigne, lignes, x: slot.x, y: slot.y, large: T, T,
        yDef: slot.y + T * 0.04,
        yMot: slot.y + T * 0.20,
        pasMot: Math.min(T / (parLigne + 0.6), T * 0.1),
        cadre: { x: slot.x + T * 0.16, y: slot.y + T * 0.33, cote: T * 0.46 },
        yAlpha: slot.y + T * 0.87
    };
}

function penduPreviewHtml(item, slot, k, solution) {
    const { mot, definition } = item.meta;
    const g = posePendu(item, slot);
    const px = (v) => `${v * k}px`;
    let html = '';

    // La définition, en tête : c'est elle qu'on lit vraiment.
    html += `<div style="position:absolute; left:${px(g.x)}; top:${px(g.yDef)};
        width:${px(g.large)}; font-size:${px(g.T * 0.042)}; font-style:italic;
        color:#2d3748; line-height:1.3;">${definition}</div>`;

    // Les tirets du mot.
    [...mot].forEach((c, i) => {
        const li = Math.floor(i / g.parLigne), co = i % g.parLigne;
        html += `<div style="position:absolute;
            left:${px(g.x + co * g.pasMot)}; top:${px(g.yMot + li * g.pasMot * 1.1)};
            width:${px(g.pasMot * 0.8)}; height:${px(g.pasMot * 0.9)};
            border-bottom:2px solid #1a202c; text-align:center;
            font-size:${px(g.pasMot * 0.6)}; font-weight:800;
            color:#1d4ed8;">${solution ? c : ''}</div>`;
    });

    // LA PLACE DU DESSIN, vide : c'est l'élève qui dessine, pas la feuille.
    html += `<div style="position:absolute; left:${px(g.cadre.x)}; top:${px(g.cadre.y)};
        width:${px(g.cadre.cote)}; height:${px(g.cadre.cote)};
        border:1px solid #b0b6c5; border-radius:${px(g.T * 0.012)};"></div>`;

    // L'alphabet à rayer, tout en bas.
    ALPHABET_FICHE.forEach((c, i) => {
        html += `<div style="position:absolute;
            left:${px(g.x + (i % 13) * (g.large / 13))};
            top:${px(g.yAlpha + Math.floor(i / 13) * g.T * 0.058)};
            width:${px(g.large / 13)}; text-align:center;
            font-size:${px(g.T * 0.042)}; font-weight:600;
            color:#2d3748;">${c}</div>`;
    });
    return html;
}

function dessinerPenduPdf(doc, item, slot, solution) {
    const { mot, definition } = item.meta;
    const g = posePendu(item, slot);

    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(Math.min(9, g.T * 0.09));
    doc.splitTextToSize(pourPdf(definition), g.large).slice(0, 2)
        .forEach((t, i) => doc.text(t, g.x, g.yDef + g.T * 0.05 + i * g.T * 0.05));

    // Les tirets du mot.
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.45);
    [...mot].forEach((c, i) => {
        const li = Math.floor(i / g.parLigne), co = i % g.parLigne;
        const lx = g.x + co * g.pasMot, ly = g.yMot + g.pasMot * 0.9 + li * g.pasMot * 1.1;
        doc.line(lx, ly, lx + g.pasMot * 0.8, ly);
        if (solution) {
            doc.setTextColor(29, 78, 216);
            doc.setFontSize(Math.min(12, g.pasMot * 2.4));
            doc.text(pourPdf(c), lx + g.pasMot * 0.4, ly - g.pasMot * 0.2, { align: 'center' });
            doc.setTextColor(...ENCRE.texte);
        }
    });

    // LA PLACE DU DESSIN : un rectangle, et rien dedans. Sur une photocopie, un
    // décor amorcé au trait fin disparaît ; et c'est de la PLACE que l'élève a
    // besoin, pas d'un modèle. Elle prend la moitié du carré — la première
    // version lui donnait un timbre-poste et laissait les deux tiers de la
    // case vides, ce qui se voit sur la fiche imprimée et nulle part ailleurs.
    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.18);
    doc.rect(g.cadre.x, g.cadre.y, g.cadre.cote, g.cadre.cote, 'S');

    // L'ALPHABET À RAYER : treize par ligne, deux lignes, à l'encre du TEXTE.
    // En gris, il disparaissait à la photocopie — et c'est le seul endroit où
    // l'élève note ce qu'il a déjà essayé.
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(Math.min(9, g.T * 0.085));
    ALPHABET_FICHE.forEach((c, i) => {
        doc.text(pourPdf(c), g.x + (i % 13 + 0.5) * (g.large / 13),
            g.yAlpha + Math.floor(i / 13) * g.T * 0.06, { align: 'center' });
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// LES TRANSVASEMENTS, SUR LE PAPIER.
//
// L'ÉCRAN VERSE ; LA FEUILLE DEMANDE DE NOTER. Les bidons sont dessinés vides
// en haut, et dessous un tableau où l'élève écrit, ligne après ligne, ce que
// contient chaque bidon après chaque geste. C'est le même raisonnement, et il y
// gagne une trace : à l'écran on verse et l'on oublie, sur la feuille on RELIT
// ses trois derniers états et l'on voit qu'on tourne en rond.
//
// LA PREMIÈRE LIGNE EST DONNÉE — c'est l'état de départ, qui n'est pas une
// question. Sans elle, l'élève hésite sur ce qu'il faut écrire en haut.

function poseTransvasements(item, slot) {
    const { caps } = item.meta;
    const T = slot.taille;
    const n = caps.length;
    // Les bidons occupent le tiers haut, le tableau les deux tiers bas.
    const hBidons = T * 0.30;
    const litre = Math.min(hBidons / Math.max(...caps), T * 0.035);
    const large = Math.min(T * 0.16, T / (n + 1.4));
    const ecart = large * 0.55;
    const totalL = n * large + (n - 1) * ecart;
    const lignes = 8;
    // LA PLACE DE LA CIBLE EST RÉSERVÉE, pas espérée. Calculée « à peu près sous
    // les bidons », la ligne « il faut 2 L » tombait PILE sur la première
    // rangée du tableau et les deux se chevauchaient. Le tableau commence donc
    // après la capacité ET après la cible, comptées en hauteurs de litre.
    const yTable = slot.y + T * 0.03 + hBidons + litre * 3.4;
    const colonne = large + ecart;
    const hLigne = Math.max(T * 0.045, (T * 0.9 - (yTable - slot.y)) / (lignes + 1));
    return {
        T, n, caps, litre, large, ecart, lignes, hLigne, colonne,
        xBidons: slot.x + (T - totalL) / 2,
        yBidons: slot.y + T * 0.03,
        hBidons,
        // LE TABLEAU SE RANGE SOUS LES BIDONS, colonne par colonne. Centré
        // pour lui-même, il ne disait pas quelle colonne allait avec quel
        // bidon, et il aurait fallu une ligne d'en-tête pour le dire.
        xTable: slot.x + (T - totalL) / 2 - ecart / 2,
        yTable
    };
}

function transvasementsPreviewHtml(item, slot, k, solution) {
    const g = poseTransvasements(item, slot);
    const px = (v) => `${v * k}px`;
    let html = '';

    g.caps.forEach((cap, i) => {
        const x = g.xBidons + i * (g.large + g.ecart);
        const h = cap * g.litre;
        const y = g.yBidons + g.hBidons - h;
        html += `<div style="position:absolute; left:${px(x)}; top:${px(y)};
            width:${px(g.large)}; height:${px(h)}; border:2px solid #1a202c;
            border-top:none; box-sizing:border-box;"></div>`;
        for (let t = 1; t < cap; t++) {
            html += `<div style="position:absolute; left:${px(x + g.large * 0.55)};
                top:${px(y + t * g.litre)}; width:${px(g.large * 0.3)};
                border-top:1px solid #9aa3b2;"></div>`;
        }
        html += `<div style="position:absolute; left:${px(x)};
            top:${px(g.yBidons + g.hBidons + g.litre * 0.25)}; width:${px(g.large)};
            text-align:center; font-size:${px(g.litre * 1.1)}; font-weight:800;
            color:#2d3748;">${cap} L</div>`;
    });

    // LA CIBLE DE CETTE ÉNIGME-LÀ, écrite dans le bloc : la consigne du haut est
    // commune à toute la feuille et ne peut pas la porter.
    html += `<div style="position:absolute; left:${px(slot.x)};
        top:${px(g.yBidons + g.hBidons + g.litre * 1.7)}; width:${px(g.T)};
        text-align:center; font-size:${px(g.litre * 1.25)}; font-weight:800;
        color:#c2410c;">il faut ${item.meta.cible} L${
        item.meta.famille === 'partage' ? ' — ni robinet ni évier' : ''}</div>`;

    const etats = solution ? etatsDeLaSolution(item) : null;
    for (let r = 0; r <= g.lignes; r++) {
        for (let c = 0; c < g.n; c++) {
            const donne = r === 0 || (etats && r < etats.length);
            const texte = r === 0 ? String(item.meta.depart[c])
                : (etats && etats[r]) ? String(etats[r][c]) : '';
            html += `<div style="position:absolute;
                left:${px(g.xTable + c * g.colonne)}; top:${px(g.yTable + r * g.hLigne)};
                width:${px(g.colonne)}; height:${px(g.hLigne)};
                border:1px solid #9aa3b2; box-sizing:border-box; display:flex;
                align-items:center; justify-content:center;
                font-size:${px(g.hLigne * 0.5)}; font-weight:800;
                color:${r === 0 ? '#2d3748' : '#1d4ed8'};
                background:${r === 0 ? '#eef2f7' : 'transparent'};
                ">${donne ? texte : ''}</div>`;
        }
    }
    return html;
}

/** Les états successifs de la plus courte solution, départ compris. */
function etatsDeLaSolution(item) {
    const route = resoudreTransvasement(item.meta.caps, item.meta.cible, item.meta.famille);
    if (!route) return null;
    return [item.meta.depart].concat(route.map(g => g.etat));
}

function dessinerTransvasementsPdf(doc, item, slot, solution) {
    const g = poseTransvasements(item, slot);

    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.5);
    g.caps.forEach((cap, i) => {
        const x = g.xBidons + i * (g.large + g.ecart);
        const h = cap * g.litre;
        const y = g.yBidons + g.hBidons - h;
        doc.line(x, y, x, y + h);
        doc.line(x + g.large, y, x + g.large, y + h);
        doc.line(x, y + h, x + g.large, y + h);
        doc.setDrawColor(...ENCRE.grille);
        doc.setLineWidth(0.2);
        for (let t = 1; t < cap; t++) {
            doc.line(x + g.large * 0.55, y + t * g.litre,
                x + g.large * 0.85, y + t * g.litre);
        }
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.5);
        doc.setTextColor(...ENCRE.texte);
        doc.setFontSize(Math.min(9, g.litre * 2.2));
        doc.text(pourPdf(`${cap} L`), x + g.large / 2,
            g.yBidons + g.hBidons + g.litre * 1.1, { align: 'center' });
    });

    doc.setTextColor(194, 65, 12);
    doc.setFontSize(Math.min(10, g.litre * 2.4));
    doc.text(pourPdf(`il faut ${item.meta.cible} L${
        item.meta.famille === 'partage' ? ' — ni robinet ni évier' : ''}`),
    slot.x + g.T / 2, g.yBidons + g.hBidons + g.litre * 2.5, { align: 'center' });
    doc.setTextColor(...ENCRE.texte);

    const etats = solution ? etatsDeLaSolution(item) : null;
    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.2);
    for (let r = 0; r <= g.lignes; r++) {
        for (let c = 0; c < g.n; c++) {
            doc.rect(g.xTable + c * g.colonne, g.yTable + r * g.hLigne,
                g.colonne, g.hLigne, 'S');
        }
    }
    doc.setFontSize(Math.min(10, g.hLigne * 1.5));
    for (let c = 0; c < g.n; c++) {
        doc.setTextColor(...ENCRE.texte);
        doc.text(pourPdf(String(item.meta.depart[c])),
            g.xTable + (c + 0.5) * g.colonne, g.yTable + g.hLigne * 0.68,
            { align: 'center' });
    }
    if (etats) {
        doc.setTextColor(29, 78, 216);
        for (let r = 1; r < Math.min(etats.length, g.lignes + 1); r++) {
            for (let c = 0; c < g.n; c++) {
                doc.text(pourPdf(String(etats[r][c])),
                    g.xTable + (c + 0.5) * g.colonne,
                    g.yTable + (r + 0.68) * g.hLigne, { align: 'center' });
            }
        }
        doc.setTextColor(...ENCRE.texte);
    }
}

RENDUS_GRILLES.transvasements = {
    titre: 'Les Transvasements',
    nomBloc: 'Énigme',
    // LA CONSIGNE EST GÉNÉRALE, et chaque bloc dit SA cible. Reprise du premier
    // énoncé — « avec des bidons de 7 L et 5 L » —, elle contredisait la
    // deuxième énigme de la feuille, qui en a de 7 L et 4 L. Vu sur l'image.
    consigne: () => 'Verse d\'un bidon dans l\'autre pour obtenir la quantité demandée. '
        + 'Un versement s\'arrête tout seul : soit le premier se vide, soit le second '
        + 'déborde. Note ce que contient chaque bidon après chaque geste.',
    previewGrille: transvasementsPreviewHtml,
    pdfGrille: dessinerTransvasementsPdf,
    parLigneDefaut: 2
};

// ─────────────────────────────────────────────────────────────────────────────
// LES PENTAMINOS, SUR LE PAPIER.
//
// L'ÉCRAN DONNE LES PIÈCES, LA FEUILLE DONNE LE RECTANGLE VIDE ET LES PIÈCES À
// CÔTÉ. L'élève dessine le pavage au crayon, en écrivant la lettre de chaque
// pièce dans ses cinq cases — c'est ainsi qu'on vérifie, et c'est ainsi qu'on
// RATURE, ce que l'écran ne permet pas.
//
// ON N'IMPRIME PAS DE PIÈCES À DÉCOUPER. Ce serait plus joli et cela coûterait
// une paire de ciseaux par élève, dix minutes de classe, et des pièces perdues
// sous les tables. La lettre écrite dans la case dit la même chose.

function posePentaminos(item, slot) {
    const { largeur, hauteur, pieces } = item.meta;
    const T = slot.taille;
    const u = Math.min(T * 0.60 / largeur, T * 0.42 / hauteur);
    const l = largeur * u, h = hauteur * u;
    const g = {
        T, u, l, h, largeur, hauteur, pieces,
        x: slot.x + (T - l) / 2,
        y: slot.y + T * 0.05,
        dispo: T * 0.84 - T * 0.05 - h
    };
    g.yPieces = g.y + h + T * 0.05;
    g.rangees = rangerLesPieces(g);
    return g;
}

/**
 * LES PIÈCES SOUS LE RECTANGLE, SUR AUTANT DE RANGÉES QU'IL EN FAUT.
 *
 * LE PREMIER JET LES COUPAIT. Une seule rangée, et `break` dès que la suivante
 * dépassait du cadre : la fiche montrait DEUX pièces sur quatre, et l'élève
 * cherchait un pavage avec la moitié du jeu. C'est exactement ce que
 * `nouvelExercice.mjs` annonce en toutes lettres — « un énoncé juste à l'écran
 * peut être sans réponse possible sur le papier » —, et il a fallu REGARDER
 * l'image pour le voir : aucun compteur ne bouge quand une fiche est sans
 * solution.
 *
 * On couche donc chaque pièce dans le sens le plus large, on les range en
 * rangées, et l'on rétrécit tant que l'ensemble déborde. Le I devient une
 * barre de cinq de long sur une de haut plutôt que l'inverse.
 */
function rangerLesPieces(g) {
    const couchee = (cells) => {
        const w = Math.max(...cells.map(c => c[0])) + 1;
        const h = Math.max(...cells.map(c => c[1])) + 1;
        if (w >= h) return cells;
        const tournee = cells.map(([x, y]) => [-y, x]);
        const mx = Math.min(...tournee.map(c => c[0]));
        const my = Math.min(...tournee.map(c => c[1]));
        return tournee.map(([x, y]) => [x - mx, y - my]);
    };
    const formes = g.pieces.map(id => ({ id, cells: couchee(PENTA_FORMES[id]) }));

    for (let essai = 0; essai < 14; essai++) {
        const up = g.u * 0.46 * Math.pow(0.9, essai);
        const ecart = up * 0.7, sousLeNom = up * 1.5;
        const rangees = [];
        let ligne = [], large = 0, haute = 0, total = 0;
        const fermer = () => {
            if (!ligne.length) return;
            rangees.push({ pieces: ligne, haut: haute });
            total += haute + sousLeNom;
            ligne = []; large = 0; haute = 0;
        };
        for (const f of formes) {
            const w = (Math.max(...f.cells.map(c => c[0])) + 1) * up;
            const h = (Math.max(...f.cells.map(c => c[1])) + 1) * up;
            if (ligne.length && large + ecart + w > g.l) fermer();
            ligne.push({ ...f, w, h, dx: large });
            large += w + ecart;
            haute = Math.max(haute, h);
        }
        fermer();
        if (total <= g.dispo || essai === 13) {
            let y = 0;
            for (const r of rangees) {
                r.y = y;
                r.pieces.forEach(p => { p.y = y; });
                y += r.haut + sousLeNom;
            }
            return { rangees, up, sousLeNom };
        }
    }
    return { rangees: [], up: g.u * 0.2, sousLeNom: 0 };
}

/**
 * LES PENTAMINOS EN COULEUR. Rémy : « en couleur pour le poly, ca ne change pas
 * grand chose, les pentaminos par exemple restent noir et blanc, il faudrait un
 * vrai contraste en noir et blanc et couleur ».
 *
 * MESURÉ (tools/couleurDesFiches.mjs) : le rendu n'écrivait que du noir et du
 * gris, donc les quatre encres donnaient la même feuille au pixel près.
 *
 * En VRAIE couleur, chaque pièce prend la teinte qu'elle a à l'écran — la
 * même partout, « pour qu'on reconnaisse la même » — et le corrigé colorie.
 * En noir et blanc et en niveaux de gris, rien ne change : douze teintes
 * passées au gris tombent sur quatre gris, et le corrigé écrit la lettre.
 */
const hexEnRvb = (h) => [1, 3, 5].map(i => parseInt(String(h).slice(i, i + 2), 16));
const teintePenta = (id, force = 0.45) => {
    if (!polycopieEnVraieCouleur() || !PENTA_TEINTES[id]) return null;
    return hexEnRvb(PENTA_TEINTES[id]).map(v => Math.round(v + (255 - v) * force));
};

function pentaminosPreviewHtml(item, slot, k, solution) {
    const g = posePentaminos(item, slot);
    const px = (v) => `${v * k}px`;
    let html = '';

    // Le rectangle vide, quadrillé.
    for (let y = 0; y < g.hauteur; y++) for (let x = 0; x < g.largeur; x++) {
        html += `<div style="position:absolute; left:${px(g.x + x * g.u)};
            top:${px(g.y + y * g.u)}; width:${px(g.u)}; height:${px(g.u)};
            border:1px solid #9aa3b2; box-sizing:border-box;"></div>`;
    }
    html += `<div style="position:absolute; left:${px(g.x)}; top:${px(g.y)};
        width:${px(g.l)}; height:${px(g.h)}; border:2px solid #1a202c;
        box-sizing:border-box;"></div>`;

    // LA SOLUTION ÉCRIT LA LETTRE DANS CHAQUE CASE, et ne colorie pas : une
    // feuille de correction part au photocopieur, et six aplats de couleur y
    // deviennent six gris qu'on ne distingue plus.
    if (solution && item.meta.solution) {
        for (const s of item.meta.solution) {
            const t = teintePenta(s.id);
            for (const [a, b] of s.cells) {
                html += `<div style="position:absolute;
                    left:${px(g.x + (s.x + a) * g.u)}; top:${px(g.y + (s.y + b) * g.u)};
                    width:${px(g.u)}; height:${px(g.u)}; display:flex;
                    align-items:center; justify-content:center; box-sizing:border-box;
                    ${t ? `background:${rvbCss(t)}; border:1px solid #475569;` : ''}
                    font-size:${px(g.u * 0.5)}; font-weight:800; color:${t ? '#1a202c' : '#1d4ed8'};
                    ">${s.id}</div>`;
            }
        }
    }

    // Les pièces, rangée par rangée sous le rectangle.
    const { rangees, up } = g.rangees;
    for (const r of rangees) {
        for (const p of r.pieces) {
            const t = teintePenta(p.id);
            for (const [a, b] of p.cells) {
                html += `<div style="position:absolute;
                    left:${px(g.x + p.dx + a * up)};
                    top:${px(g.yPieces + p.y + b * up)};
                    width:${px(up)}; height:${px(up)}; ${t ? `background:${rvbCss(t)};` : ''}
                    border:1.5px solid #1a202c; box-sizing:border-box;"></div>`;
            }
            html += `<div style="position:absolute; left:${px(g.x + p.dx)};
                top:${px(g.yPieces + p.y + r.haut + up * 0.1)}; width:${px(p.w)};
                text-align:center; font-size:${px(up * 0.9)}; font-weight:800;
                color:#2d3748;">${p.id}</div>`;
        }
    }
    return html;
}

function dessinerPentaminosPdf(doc, item, slot, solution) {
    const g = posePentaminos(item, slot);

    doc.setDrawColor(...ENCRE.grille);
    doc.setLineWidth(0.2);
    for (let y = 0; y < g.hauteur; y++) for (let x = 0; x < g.largeur; x++) {
        doc.rect(g.x + x * g.u, g.y + y * g.u, g.u, g.u, 'S');
    }
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.6);
    doc.rect(g.x, g.y, g.l, g.h, 'S');

    if (solution && item.meta.solution) {
        doc.setTextColor(29, 78, 216);
        doc.setFontSize(Math.min(11, g.u * 1.6));
        for (const s of item.meta.solution) {
            const t = teintePenta(s.id);
            if (t) {
                doc.setFillColor(...t);
                doc.setDrawColor(71, 85, 105);
                doc.setLineWidth(0.2);
                doc.setTextColor(...ENCRE.trait);
                for (const [a, b] of s.cells) doc.rect(g.x + (s.x + a) * g.u, g.y + (s.y + b) * g.u, g.u, g.u, 'FD');
            }
            for (const [a, b] of s.cells) {
                doc.text(pourPdf(s.id), g.x + (s.x + a + 0.5) * g.u,
                    g.y + (s.y + b + 0.68) * g.u, { align: 'center' });
            }
        }
        doc.setTextColor(...ENCRE.texte);
    }

    const { rangees, up } = g.rangees;
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.35);
    for (const r of rangees) {
        for (const p of r.pieces) {
            const t = teintePenta(p.id);
            if (t) doc.setFillColor(...t);
            for (const [a, b] of p.cells) {
                doc.rect(g.x + p.dx + a * up, g.yPieces + p.y + b * up, up, up, t ? 'FD' : 'S');
            }
            doc.setFontSize(Math.min(9, up * 1.9));
            doc.text(pourPdf(p.id), g.x + p.dx + p.w / 2,
                g.yPieces + p.y + r.haut + up * 1.05, { align: 'center' });
        }
    }
}

RENDUS_GRILLES.pentaminos = {
    titre: 'Les Pentaminos',
    nomBloc: 'Rectangle',
    consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
    previewGrille: pentaminosPreviewHtml,
    pdfGrille: dessinerPentaminosPdf,
    parLigneDefaut: 2
};

RENDUS_GRILLES.pendu = {
    titre: 'Le Pendu Mathématique',
    nomBloc: 'Mot',
    consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
    previewGrille: penduPreviewHtml,
    pdfGrille: dessinerPenduPdf,
    // DEUX PAR LIGNE : il faut de la place pour les tirets d'un mot long ET
    // pour l'alphabet en dessous.
    parLigneDefaut: 2
};

// ─────────────────────────────────────────────────────────────────────────────
// LE DESSIN GRADUÉ, SUR LE PAPIER — et c'est sa forme d'origine.
//
// Rémy l'a demandé d'après quatre captures d'une publication de collègues :
// c'est un exercice de PHOTOCOPIE, qu'on fait au crayon et à la règle. La
// feuille porte donc exactement ce que portent ces modèles, et dans cet
// ordre : le tableau des points, la pile des droites graduées, puis la liste
// des polygones à relier.
//
// LA LISTE DES POLYGONES N'EST PAS UN ORNEMENT. À l'écran, le logiciel trace
// tout seul dès que les sommets sont posés — l'élève ne sait pas, et n'a pas
// besoin de savoir, lesquels vont ensemble. Sur le papier, sans cette liste,
// la feuille demande un dessin sans dire lequel : elle est, mot pour mot,
// impossible à faire. Oubliée au premier jet, vue en REGARDANT la fiche.
//
// ── POURQUOI LA BOÎTE ENTIÈRE, ET NON LE CARRÉ INSCRIT ──────────────────────
//
// La mise en page offre deux emplacements : le CARRÉ inscrit, pour une grille
// carrée, et la BOÎTE complète. Premier jet sur le carré — REGARDÉ sur la
// fiche imprimée : les droites occupaient la moitié de la largeur de la page,
// et un intervalle faisait huit millimètres. Or ici la largeur EST l'exercice :
// c'est elle qui décide si un élève peut viser une graduation au crayon. Avec
// la boîte entière, un intervalle en fait dix-sept.
//
// LES DEUX BORNES S'ÉCRIVENT SOUS LES CRANS DES BOUTS, pas à côté de la
// droite, pour la même raison : écrites à côté, elles mangent la largeur dont
// les dix intervalles ont besoin.

/** La place de chaque chose dans le bloc de la fiche, en millimètres. */
function poseDessinGradue(item, slot) {
    const b = slot.boite || { x: slot.x, y: slot.y, w: slot.taille, h: slot.taille };
    const L = b.w, H = b.h;
    const n = item.meta.droites.length;
    const pts = item.meta.points;
    // LA HAUTEUR DES LETTRES EST BORNÉE DES DEUX CÔTÉS. Elle ne peut pas
    // suivre la largeur sans plafond — sur une page entière, « A (1) : 5 »
    // sortirait en quatre millimètres de haut —, ni descendre sous 2,6 mm,
    // qui est le plus petit corps qui survive à une photocopie.
    const police = Math.max(2.6, Math.min(3.7, L * 0.022));
    // DEUX COLONNES DÈS QUE L'ABSCISSE S'ÉCRIT EN MOTS : « H (4) : neuf
    // dixièmes » fait vingt-cinq caractères, et quatre colonnes de cela
    // débordent du bloc. Le tableau grandit alors en hauteur, pas en largeur.
    const long = Math.max(...pts.map(p => String(p.enonce).length));
    const colTab = long > 9 ? 2 : (pts.length > 8 ? 4 : 3);
    const ligTab = Math.ceil(pts.length / colTab);
    const pasTab = police * 1.55;
    const hTab = ligTab * pasTab + police;
    const hRelie = police * 2.6;
    // x0 garde la place du numéro de droite, écrit à sa gauche.
    const x0 = b.x + police * 2.4;
    const x1 = b.x + L;
    return {
        L, H, n, pts, colTab, ligTab, pasTab, hTab, police,
        x0, x1, x: b.x, large: L,
        colonne: (x1 - x0) / COLONNES,
        yTab: b.y + police,
        largeurTab: L / colTab,
        pas: (H - hTab - hRelie) / n,
        y0: b.y + hTab + (H - hTab - hRelie) / n * 0.45,
        yRelie: b.y + H - hRelie * 0.6
    };
}

/** « A (1) : 5 » — le nom du point, sa droite, son abscisse. */
const ligneTableau = (p) => `${p.nom} (${p.ligne}) : ${p.enonce}`;

/** « B-C-E-D · A-B-C » — ce qu'il faut relier, dans l'ordre. */
const aRelier = (item) => item.meta.formes
    .map(f => [...f.sommets].join('-'))
    .concat((item.meta.traits || []).map(([a, b]) => `${a}-${b}`))
    .join('   ·   ');

/** Les trois hauteurs de cran : les bouts, le milieu, et les autres. */
const hauteurCran = (g, c) => (c === 0 || c === COLONNES) ? Math.min(g.pas * 0.17, 3)
    : (c === COLONNES / 2 ? Math.min(g.pas * 0.13, 2.3) : Math.min(g.pas * 0.08, 1.5));

function dessinGraduePreviewHtml(item, slot, k, solution) {
    const g = poseDessinGradue(item, slot);
    const px = (v) => `${v * k}px`;
    const xDe = (c) => g.x0 + c * g.colonne;
    const yDe = (i) => g.y0 + i * g.pas;
    let html = '';

    // ── LE TABLEAU DES POINTS ───────────────────────────────────────────────
    g.pts.forEach((p, i) => {
        const co = i % g.colTab, li = Math.floor(i / g.colTab);
        html += `<div style="position:absolute;
            left:${px(g.x + co * g.largeurTab)}; top:${px(g.yTab + li * g.pasTab)};
            width:${px(g.largeurTab)}; font-size:${px(g.police)};
            font-weight:600; color:#1a202c;">${echapperSheet(ligneTableau(p))}</div>`;
    });

    // ── LES FORMES, QUAND ON MONTRE LA SOLUTION ─────────────────────────────
    //
    // Elles se peignent AVANT les droites : un aplat posé par-dessus effacerait
    // les graduations, et c'est sur elles que se lit la correction.
    if (solution) {
        const place = {};
        g.pts.forEach(p => { place[p.nom] = { x: xDe(p.colonne), y: yDe(p.ligne - 1) }; });
        const TEINTE = { corps: '#c7d2fe', toit: '#fde68a', detail: '#bae6fd' };
        const calque = (dedans) => `<svg style="position:absolute; left:0; top:0;
            overflow:visible; width:1px; height:1px;">${dedans}</svg>`;
        item.meta.formes.forEach(f => {
            const poly = [...f.sommets].map(s => `${place[s].x * k},${place[s].y * k}`).join(' ');
            html += calque(`<polygon points="${poly}"
                fill="${TEINTE[f.couleur] || TEINTE.corps}" stroke="#1d4ed8"
                stroke-width="${Math.max(1, k * 0.3)}" />`);
        });
        (item.meta.traits || []).forEach(([a, c]) => {
            html += calque(`<line x1="${place[a].x * k}" y1="${place[a].y * k}"
                x2="${place[c].x * k}" y2="${place[c].y * k}" stroke="#1d4ed8"
                stroke-width="${Math.max(1, k * 0.45)}" />`);
        });
    }

    // ── LES DROITES, LEURS CRANS, LEURS BORNES ──────────────────────────────
    item.meta.droites.forEach((d, i) => {
        const y = yDe(i);
        html += `<div style="position:absolute; left:${px(g.x0)}; top:${px(y)};
            width:${px(g.x1 - g.x0)}; height:0;
            border-top:${Math.max(1, k * 0.35)}px solid #1a202c;"></div>`;
        html += `<div style="position:absolute; left:${px(g.x)}; top:${px(y - g.police * 0.7)};
            width:${px(g.police * 1.8)}; text-align:center; font-size:${px(g.police)};
            font-weight:700; color:#1a202c;">${i + 1}</div>`;
        for (let c = 0; c <= COLONNES; c++) {
            const h = hauteurCran(g, c);
            html += `<div style="position:absolute; left:${px(xDe(c))}; top:${px(y - h)};
                width:0; height:${px(h * 2)};
                border-left:${Math.max(1, k * 0.3)}px solid #1a202c;"></div>`;
        }
        [[0, d.min], [COLONNES, d.max]].forEach(([c, v]) => {
            html += `<div style="position:absolute; left:${px(xDe(c) - g.police * 2.5)};
                top:${px(y + g.police * 0.9)}; width:${px(g.police * 5)}; text-align:center;
                font-size:${px(g.police)}; font-weight:700;
                color:#1a202c;">${nombreFr(v)}</div>`;
        });
    });

    // ── LES POINTS, QUAND ON MONTRE LA SOLUTION ─────────────────────────────
    if (solution) {
        g.pts.forEach(p => {
            html += `<div style="position:absolute;
                left:${px(xDe(p.colonne) - g.police * 1.5)};
                top:${px(yDe(p.ligne - 1) - g.police * 2)}; width:${px(g.police * 3)};
                text-align:center; font-size:${px(g.police * 1.1)}; font-weight:800;
                color:#1d4ed8;">${p.nom}</div>`;
        });
    }

    // ── CE QU'IL FAUT RELIER ────────────────────────────────────────────────
    html += `<div style="position:absolute; left:${px(g.x)}; top:${px(g.yRelie)};
        width:${px(g.large)}; font-size:${px(g.police)}; font-weight:600;
        color:#2d3748;">Relie : ${echapperSheet(aRelier(item))}</div>`;
    return html;
}

function dessinerDessinGraduePdf(doc, item, slot, solution) {
    const g = poseDessinGradue(item, slot);
    const xDe = (c) => g.x0 + c * g.colonne;
    const yDe = (i) => g.y0 + i * g.pas;

    // ── LE TABLEAU DES POINTS ───────────────────────────────────────────────
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(enPoints(g.police));
    g.pts.forEach((p, i) => {
        const co = i % g.colTab, li = Math.floor(i / g.colTab);
        doc.text(pourPdf(ligneTableau(p)),
            g.x + co * g.largeurTab, g.yTab + li * g.pasTab + g.police);
    });

    // ── LES FORMES DE LA CORRECTION, SOUS LES DROITES ───────────────────────
    if (solution) {
        const place = {};
        g.pts.forEach(p => { place[p.nom] = { x: xDe(p.colonne), y: yDe(p.ligne - 1) }; });
        const TEINTE = { corps: [199, 210, 254], toit: [253, 230, 138], detail: [186, 230, 253] };
        doc.setDrawColor(...encre([29, 78, 216]));
        doc.setLineWidth(0.35);
        item.meta.formes.forEach(f => {
            const pts = [...f.sommets].map(s => place[s]);
            doc.setFillColor(...encre(TEINTE[f.couleur] || TEINTE.corps));
            // jsPDF ne sait pas tracer un polygone : on lui donne la suite des
            // DÉPLACEMENTS d'un sommet au suivant, et l'on referme à la main.
            const sauts = pts.slice(1).map((q, j) => [q.x - pts[j].x, q.y - pts[j].y]);
            sauts.push([pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y]);
            doc.lines(sauts, pts[0].x, pts[0].y, [1, 1], 'FD', true);
        });
        doc.setLineWidth(0.5);
        (item.meta.traits || []).forEach(([a, c]) => {
            doc.line(place[a].x, place[a].y, place[c].x, place[c].y);
        });
    }

    // ── LES DROITES, LEURS CRANS, LEURS BORNES ──────────────────────────────
    doc.setDrawColor(...ENCRE.trait);
    doc.setTextColor(...ENCRE.texte);
    doc.setFontSize(enPoints(g.police));
    item.meta.droites.forEach((d, i) => {
        const y = yDe(i);
        doc.setLineWidth(0.4);
        doc.line(g.x0, y, g.x1, y);
        doc.text(String(i + 1), g.x + g.police * 0.9, y + g.police * 0.4, { align: 'center' });
        doc.setLineWidth(0.3);
        for (let c = 0; c <= COLONNES; c++) {
            const h = hauteurCran(g, c);
            doc.line(xDe(c), y - h, xDe(c), y + h);
        }
        [[0, d.min], [COLONNES, d.max]].forEach(([c, v]) => {
            doc.text(pourPdf(nombreFr(v)), xDe(c), y + g.police * 1.9, { align: 'center' });
        });
    });

    // ── LES LETTRES DE LA CORRECTION, PAR-DESSUS ────────────────────────────
    if (solution) {
        doc.setTextColor(...encre([29, 78, 216]));
        doc.setFontSize(enPoints(g.police * 1.1));
        g.pts.forEach(p => {
            doc.text(pourPdf(p.nom), xDe(p.colonne), yDe(p.ligne - 1) - g.police * 1.2,
                { align: 'center' });
        });
        doc.setTextColor(...ENCRE.texte);
    }

    // ── CE QU'IL FAUT RELIER ────────────────────────────────────────────────
    doc.setFontSize(enPoints(g.police));
    doc.splitTextToSize(pourPdf(`Relie : ${aRelier(item)}`), g.large).slice(0, 2)
        .forEach((t, i) => doc.text(t, g.x, g.yRelie + g.police + i * g.police * 1.5));
}

RENDUS_GRILLES.dessinGradue = {
    titre: 'Le Dessin Gradué',
    nomBloc: 'Dessin',
    consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
    previewGrille: dessinGraduePreviewHtml,
    pdfGrille: dessinerDessinGraduePdf,
    // UN SEUL PAR LIGNE, et c'est la largeur qui l'impose : dix intervalles
    // qu'on pointe au crayon demandent toute la page. À deux par ligne, un
    // intervalle fait huit millimètres et la graduation ne se vise plus.
    parLigneDefaut: 1
};

// ─────────────────────────────────────────────────────────────────────────────
// L'ARBRE DE CALCULS, SUR LE PAPIER — et c'est de cela qu'il s'agissait.
//
// La collègue du fil que Rémy a envoyé ne cherchait pas un écran : elle
// cherchait un arbre « éditable », c'est-à-dire une FICHE qu'on règle et
// qu'on imprime, et la seule réponse qu'on lui a faite était « écris du
// LaTeX ». « Recopier et compléter » est une consigne de photocopie.
//
// CE QUE LA FEUILLE PORTE, ET DANS CET ORDRE : les cases du haut avec leurs
// nombres, les ronds d'opération reliés par des flèches, les cases vides, la
// case du bas en rouge — et, quand la question est d'écrire en ligne, les
// pointillés pour l'écrire.
//
// LES CASES VIDES SONT VRAIMENT VIDES, et assez grandes pour qu'un nombre à
// virgule et son signe y tiennent au crayon. C'est la seule mesure qui
// compte sur une feuille : si « −10,5 » ne rentre pas dans le rectangle,
// l'élève écrit à côté et la fiche a raté son seul travail.

/** La place de chaque chose dans le bloc de la fiche, en millimètres. */
function poseArbre(item, slot) {
    const b = slot.boite || { x: slot.x, y: slot.y, w: slot.taille, h: slot.taille };
    const { colonnes, lignes, question } = item.meta;
    const police = Math.max(2.4, Math.min(3.4, b.w * 0.035));
    // LES POINTILLÉS DE LA RÉPONSE NE SE PRENNENT QUE QUAND ON LES DEMANDE :
    // sur un arbre à compléter, ils laisseraient croire qu'il y a autre chose
    // à écrire en bas.
    const hLigne = question === 'ligne' ? police * 4.5 : 0;
    // La largeur que prend « En ligne : », mesurée et non devinée.
    const etiquette = hLigne ? largeurTexte('En ligne :', police * 2.835) + 1.5 : 0;
    const large = Math.max(8, Math.min(22, (b.w - 2) / (colonnes + 0.2)));
    const haut = Math.max(5, Math.min(9, large * 0.5));
    const pasX = colonnes > 1 ? (b.w - 2 - large) / (colonnes - 1) : 0;
    const pasY = Math.max(haut + 8, (b.h - haut - hLigne - 2) / Math.max(1, lignes - 1));
    return {
        b, police, large, haut, pasX, pasY, hLigne, etiquette,
        rond: Math.min(3.2, pasY * 0.16),
        x: (colonne) => b.x + 1 + colonne * pasX,
        y: (ligne) => b.y + 1 + (ligne - 1) * pasY,
        yLigne: b.y + b.h - hLigne * 0.5
    };
}

/** Le texte d'une case : le nombre donné, ou rien tant qu'on ne corrige pas. */
const texteCase = (c, item, solution) =>
    (c.genre === 'feuille' || item.meta.question === 'ligne' || solution)
        ? nombreArbre(c.valeur) : '';

function arbrePreviewHtml(item, slot, k, solution) {
    const g = poseArbre(item, slot);
    const px = (v) => `${v * k}px`;
    const { cases, racine } = item.meta;
    const parId = new Map(cases.map(c => [c.id, c]));
    const cx = (c) => g.x(c.colonne) + g.large / 2;
    let html = '';

    // ── LES FLÈCHES ET LES RONDS ────────────────────────────────────────────
    const calque = (dedans) => `<svg style="position:absolute; left:0; top:0;
        overflow:visible; width:1px; height:1px;">${dedans}</svg>`;
    for (const c of cases) {
        if (c.genre !== 'noeud') continue;
        const rx = cx(c), ry = g.y(c.ligne) - g.pasY / 2 + g.haut / 2;
        for (const e of [parId.get(c.g), parId.get(c.d)]) {
            html += calque(`<line x1="${cx(e) * k}" y1="${(g.y(e.ligne) + g.haut) * k}"
                x2="${rx * k}" y2="${(ry - g.rond) * k}" stroke="#2d3748"
                stroke-width="${Math.max(1, k * 0.22)}" />`);
        }
        html += calque(`<line x1="${rx * k}" y1="${(ry + g.rond) * k}"
            x2="${rx * k}" y2="${(g.y(c.ligne) - 0.3) * k}" stroke="#1a202c"
            stroke-width="${Math.max(1, k * 0.28)}" />`);
        html += `<div style="position:absolute; left:${px(rx - g.rond)};
            top:${px(ry - g.rond)}; width:${px(g.rond * 2)}; height:${px(g.rond * 2)};
            border:${Math.max(1, k * 0.3)}px solid #1d4ed8; border-radius:50%;
            background:#ffffff; display:flex; align-items:center; justify-content:center;
            font-size:${px(g.rond * 1.1)}; font-weight:800; color:#1d4ed8;
            box-sizing:border-box;">${c.op}</div>`;
    }

    // ── LES CASES ───────────────────────────────────────────────────────────
    for (const c of cases) {
        const donne = c.genre === 'feuille' || item.meta.question === 'ligne';
        const fond = donne ? '#dbeafe' : '#ffffff';
        const bord = c.id === racine ? '#dc2626' : (donne ? '#60a5fa' : '#94a3b8');
        const encre = (donne || !solution) ? '#1a202c' : '#1d4ed8';
        html += `<div style="position:absolute; left:${px(g.x(c.colonne))};
            top:${px(g.y(c.ligne))}; width:${px(g.large)}; height:${px(g.haut)};
            border:${Math.max(1, k * 0.35)}px solid ${bord}; border-radius:${px(0.8)};
            background:${fond}; display:flex; align-items:center; justify-content:center;
            font-size:${px(g.police)}; font-weight:700; color:${encre};
            box-sizing:border-box;">${echapperSheet(texteCase(c, item, solution))}</div>`;
    }

    // ── LES POINTILLÉS, QUAND C'EST LA LIGNE QU'ON DEMANDE ──────────────────
    //
    // ILS PORTENT LEUR ÉTIQUETTE, et ce n'est pas un ornement. Sur une feuille
    // qui mêle les deux questions, un arbre DÉJÀ REMPLI suivi d'un trait nu ne
    // dit pas ce qu'on attend — la consigne du haut, elle, ne parle que du
    // premier bloc. Vu sur la fiche imprimée : « Recopie et complète l'arbre »
    // au-dessus d'un arbre qui n'avait plus une case vide.
    if (g.hLigne) {
        html += `<div style="position:absolute; left:${px(g.b.x)};
            top:${px(g.yLigne - g.police * 1.4)}; font-size:${px(g.police)};
            font-weight:700; color:#1a202c;">En ligne :</div>`;
        html += `<div style="position:absolute; left:${px(g.b.x + g.etiquette)};
            top:${px(g.yLigne)}; width:${px(g.b.w - g.etiquette)};
            border-bottom:1px dotted #2d3748;
            font-size:${px(g.police)}; color:#1d4ed8; font-weight:700;
            white-space:nowrap; overflow:hidden;">${solution
        ? echapperSheet(item.meta.ligneAttendue) : ''}</div>`;
    }
    return html;
}

function dessinerArbrePdf(doc, item, slot, solution) {
    const g = poseArbre(item, slot);
    const { cases, racine } = item.meta;
    const parId = new Map(cases.map(c => [c.id, c]));
    const cx = (c) => g.x(c.colonne) + g.large / 2;

    // ── LES FLÈCHES, PUIS LES RONDS ─────────────────────────────────────────
    for (const c of cases) {
        if (c.genre !== 'noeud') continue;
        const rx = cx(c), ry = g.y(c.ligne) - g.pasY / 2 + g.haut / 2;
        doc.setDrawColor(...ENCRE.trait);
        doc.setLineWidth(0.25);
        for (const e of [parId.get(c.g), parId.get(c.d)]) {
            doc.line(cx(e), g.y(e.ligne) + g.haut, rx, ry - g.rond);
        }
        doc.setLineWidth(0.35);
        doc.line(rx, ry + g.rond, rx, g.y(c.ligne) - 0.9);
        // LA POINTE DE LA FLÈCHE, à la main : jsPDF n'a pas de marqueur de
        // fin de ligne. Un triangle plein de huit dixièmes de millimètre.
        doc.setFillColor(...ENCRE.trait);
        doc.lines([[-0.7, -1.1], [1.4, 0], [-0.7, 1.1]], rx, g.y(c.ligne) - 0.2,
            [1, 1], 'F', true);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...encre([29, 78, 216]));
        doc.setLineWidth(0.4);
        doc.circle(rx, ry, g.rond, 'FD');
        doc.setTextColor(...encre([29, 78, 216]));
        doc.setFontSize(enPoints(g.rond * 1.1));
        doc.text(pourPdf(c.op), rx, ry + g.rond * 0.42, { align: 'center' });
    }

    // ── LES CASES ───────────────────────────────────────────────────────────
    for (const c of cases) {
        const donne = c.genre === 'feuille' || item.meta.question === 'ligne';
        doc.setFillColor(...(donne ? encre([219, 234, 254]) : [255, 255, 255]));
        doc.setDrawColor(...(c.id === racine ? encre([220, 38, 38])
            : donne ? encre([96, 165, 250]) : ENCRE.grille));
        doc.setLineWidth(c.id === racine ? 0.6 : 0.4);
        doc.roundedRect(g.x(c.colonne), g.y(c.ligne), g.large, g.haut, 0.8, 0.8, 'FD');
        const texte = texteCase(c, item, solution);
        if (!texte) continue;
        doc.setTextColor(...((donne || !solution) ? ENCRE.texte : encre([29, 78, 216])));
        doc.setFontSize(enPoints(g.police));
        doc.text(pourPdf(texte), g.x(c.colonne) + g.large / 2,
            g.y(c.ligne) + g.haut / 2 + g.police * 0.38, { align: 'center' });
    }

    // ── LES POINTILLÉS DE LA RÉPONSE, ET LEUR ÉTIQUETTE ─────────────────────
    if (g.hLigne) {
        doc.setTextColor(...ENCRE.texte);
        doc.setFontSize(enPoints(g.police));
        doc.text(pourPdf('En ligne :'), g.b.x, g.yLigne - 0.8);
        doc.setDrawColor(...ENCRE.grille);
        doc.setLineWidth(0.25);
        if (doc.setLineDashPattern) doc.setLineDashPattern([0.7, 0.7], 0);
        doc.line(g.b.x + g.etiquette, g.yLigne, g.b.x + g.b.w, g.yLigne);
        if (doc.setLineDashPattern) doc.setLineDashPattern([], 0);
        if (solution) {
            doc.setTextColor(...encre([29, 78, 216]));
            doc.text(pourPdf(item.meta.ligneAttendue), g.b.x + g.etiquette + 1, g.yLigne - 0.8);
        }
    }
    doc.setTextColor(...ENCRE.texte);
}

RENDUS_GRILLES.arbreCalcul = {
    titre: 'L\'Arbre de Calculs',
    nomBloc: 'Arbre',
    // LA CONSIGNE DOIT COUVRIR LA FEUILLE ENTIÈRE, pas son premier bloc. Avec
    // le réglage « les deux en alternance », la moitié des arbres demande la
    // ligne — et la fiche affichait « Recopie et complète l'arbre » au-dessus
    // d'arbres déjà remplis. Mesuré en REGARDANT le PDF, pas en le comptant.
    consigne: (items) => {
        const quoi = new Set(items.map(i => i.meta && i.meta.question));
        if (quoi.size > 1) {
            return 'Complète les cases vides. Quand l\'arbre est déjà rempli, '
                + 'écris son expression en ligne sur les pointillés.';
        }
        return (items[0].prompt && items[0].prompt.papier) || '';
    },
    previewGrille: arbrePreviewHtml,
    pdfGrille: dessinerArbrePdf,
    // DEUX PAR LIGNE : un arbre de cinq colonnes a besoin de la moitié d'une
    // page pour que « −10,5 » tienne dans sa case au crayon. À quatre par
    // ligne, la case fait huit millimètres et l'élève écrit à côté.
    parLigneDefaut: 2
};

// ─────────────────────────────────────────────────────────────────────────────
// L'ÉNIGME DES CAVALIERS, SUR LE PAPIER.
//
// RÉMY, 31 octobre : « j'aimeri bien aussi cette enigme ». Sur le papier, on ne
// peut pas déplacer un cavalier — alors on l'ÉCRIT. Le damier porte des
// coordonnées, comme un échiquier, et l'élève note ses coups « A1 → C2 ».
//
// POURQUOI PAS SEIZE PETITS DAMIERS, comme dans le livre dont Rémy a envoyé la
// photo : seize damiers dessinés, c'est seize fois la même figure à redessiner
// à la main, et il n'en resterait plus la place pour chercher. Le livre les
// montre parce qu'il donne la SOLUTION ; une fiche d'élève doit laisser la
// place de se tromper et de raturer.
//
// LES DEUX COULEURS SE LISENT EN NOIR ET BLANC : un cavalier plein et un
// cavalier creux. Deux gris ne se distinguent pas sur une photocopie, et c'est
// une photocopie que les élèves recevront.

// ON DESSINE DES CAVALIERS, PAS DES PIONS. Rémy, sur sa fiche : « pour l'énigme
// des cavaliers sur le poly, dessine des cavaliers ». La feuille posait un
// disque plein et un disque creux — juste pour la photocopie, muet pour
// l'énigme : rien ne disait que ces ronds sautent en L.
//
// C'EST LA SILHOUETTE DE L'ÉCRAN (`CAVALIER`, dans core/activities/cavaliers.js),
// relevée en polygone : l'élève retrouve sur le papier la pièce qu'il a
// déplacée au doigt. La police du PDF n'a pas le signe ♞ ; un tracé, si.
//
// ET LA RÈGLE DE LA PHOTOCOPIE TIENT TOUJOURS : un cavalier PLEIN, un cavalier
// CREUX — jamais deux gris.
const CAVALIER_CORPS = [[8.5, 17], [17, 17], [16.66, 13.13], [15.69, 10.27], [14, 8], [15, 5.5], [13, 4],
    [12.2, 5.6], [10.3, 4.4], [8.2, 4], [6, 7.5], [4.6, 9.3], [4.4, 10.1], [5, 10.7], [7.1, 11.4],
    [8.4, 9.7], [9.3, 10.4], [7.7, 12.6], [7.15, 13.8], [6.9, 15.1], [6.9, 17]];
const CAVALIER_SOCLE = { x: 7, y: 19, w: 11, h: 2 };
const CAVALIER_OEIL = { x: 9.4, y: 7.4, r: 0.9 };
/** L'échelle et le coin de la pièce dans une case de côté `u` : centrée, 85 % de haut. */
const poseDuCavalier = (x, y, u) => {
    const e = u * 0.05;                 // 17 unités de haut → 0,85 u
    return { e, ox: x + u / 2 - 11.2 * e, oy: y + u / 2 - 12.5 * e };
};

/**
 * LES DEUX CAMPS. En noir et blanc : un plein, un creux, jamais deux gris —
 * c'est une photocopie. EN VRAIE COULEUR, le plein devient bleu et le creux
 * garde son blanc, cerné d'orange : la consigne dit toujours « pleins » et
 * « creux », et elle reste vraie dans les deux tirages.
 */
const campDuCavalier = (plein) => {
    if (!polycopieEnVraieCouleur()) {
        return plein ? { fond: ENCRE.trait, bord: ENCRE.trait, oeil: [255, 255, 255] }
            : { fond: [255, 255, 255], bord: ENCRE.trait, oeil: ENCRE.trait };
    }
    return plein ? { fond: [37, 99, 235], bord: [30, 58, 138], oeil: [255, 255, 255] }
        : { fond: [255, 247, 237], bord: [234, 88, 12], oeil: [234, 88, 12] };
};
/** Le damier : gris sur la photocopie, bois clair en vraie couleur. */
const caseDuDamier = (morte, sombre) => {
    const vrai = polycopieEnVraieCouleur();
    if (morte) return vrai ? [148, 121, 96] : [154, 163, 178];
    if (sombre) return vrai ? [232, 211, 178] : [215, 221, 230];
    return [255, 255, 255];
};

/** Un cavalier dans l'aperçu : le même tracé que le PDF, en SVG. */
function cavalierSvg(x, y, u, plein, k) {
    const { e, ox, oy } = poseDuCavalier(x, y, u);
    const P = (v) => (v * k).toFixed(2);
    const pts = CAVALIER_CORPS.map(([a, b]) => `${P(ox + a * e)},${P(oy + b * e)}`).join(' ');
    const trait = Math.max(0.8, u * 0.045 * k).toFixed(2);
    const c = campDuCavalier(plein);
    const fond = rvbCss(c.fond), bord = rvbCss(c.bord);
    return `<polygon points="${pts}" fill="${fond}" stroke="${bord}" stroke-width="${trait}" stroke-linejoin="round"/>`
        + `<rect x="${P(ox + CAVALIER_SOCLE.x * e)}" y="${P(oy + CAVALIER_SOCLE.y * e)}" width="${P(CAVALIER_SOCLE.w * e)}"
            height="${P(CAVALIER_SOCLE.h * e)}" fill="${fond}" stroke="${bord}" stroke-width="${trait}"/>`
        + `<circle cx="${P(ox + CAVALIER_OEIL.x * e)}" cy="${P(oy + CAVALIER_OEIL.y * e)}" r="${P(CAVALIER_OEIL.r * e)}"
            fill="${rvbCss(c.oeil)}"/>`;
}

/** Un cavalier dans le PDF. */
function cavalierPdf(doc, x, y, u, plein) {
    const { e, ox, oy } = poseDuCavalier(x, y, u);
    const pas = CAVALIER_CORPS.slice(1).map(([a, b], i) => [(a - CAVALIER_CORPS[i][0]) * e, (b - CAVALIER_CORPS[i][1]) * e]);
    const c = campDuCavalier(plein);
    doc.setDrawColor(...c.bord);
    doc.setLineWidth(Math.max(0.18, u * 0.045));
    doc.setFillColor(...c.fond);
    doc.lines(pas, ox + CAVALIER_CORPS[0][0] * e, oy + CAVALIER_CORPS[0][1] * e, [1, 1], 'FD', true);
    doc.rect(ox + CAVALIER_SOCLE.x * e, oy + CAVALIER_SOCLE.y * e, CAVALIER_SOCLE.w * e, CAVALIER_SOCLE.h * e, 'FD');
    doc.setFillColor(...c.oeil);
    doc.circle(ox + CAVALIER_OEIL.x * e, oy + CAVALIER_OEIL.y * e, CAVALIER_OEIL.r * e, 'F');
}

function poseCavaliers(item, slot) {
    const T = slot.taille;
    const { colonnes, lignes } = item.meta;
    // Le damier du haut occupe un peu plus du tiers ; la liste des coups prend
    // le reste. La case est bornée par les deux : assez grande pour qu'on
    // puisse dessiner un cavalier dedans, assez petite pour que la liste tienne.
    const u = Math.min(T * 0.34 / lignes, T * 0.40 / colonnes);
    const uBut = u * 0.52;
    const marge = u * 0.52;                       // la place des étiquettes
    const largeJeu = colonnes * u + marge;
    const largeBut = colonnes * uBut;
    const ecart = T * 0.07;
    const total = largeJeu + ecart + largeBut;
    const yHaut = slot.y + T * 0.04;
    const combien = Math.max(8, Math.min(20, (item.meta.minimum || 16) + 4));
    const yListe = yHaut + lignes * u + u * 0.9;
    const hLigne = Math.max(T * 0.038, (slot.y + T * 0.97 - yListe) / Math.ceil(combien / 2));
    return {
        T, u, uBut, marge, colonnes, lignes, combien, hLigne,
        xJeu: slot.x + (T - total) / 2 + marge,
        yJeu: yHaut,
        xBut: slot.x + (T - total) / 2 + largeJeu + ecart,
        yBut: yHaut + (lignes * u - lignes * uBut) / 2,
        xListe: slot.x + T * 0.06,
        largeListe: T * 0.88,
        yListe
    };
}

/** « A1 », « C3 » — la colonne en lettre, la ligne en chiffre, comme aux échecs. */
function nomDeCase(k, colonnes, lignes) {
    const c = k % colonnes, l = Math.floor(k / colonnes);
    return `${String.fromCharCode(65 + c)}${lignes - l}`;
}

function cavaliersPreviewHtml(item, slot, k, solution) {
    const g = poseCavaliers(item, slot);
    const px = (v) => `${v * k}px`;
    const { colonnes, lignes, mortes } = item.meta;
    const morte = new Set(mortes || []);
    let html = '';
    // Les pièces vont dans UN dessin posé par-dessus les cases, aux mêmes
    // coordonnées : il déborde exprès de son cadre d'un pixel.
    let pieces = '';

    const damier = (etat, x0, y0, u, avecNoms) => {
        for (let i = 0; i < colonnes * lignes; i++) {
            const c = i % colonnes, l = Math.floor(i / colonnes);
            const x = x0 + c * u, y = y0 + l * u;
            const sombre = (c + l) % 2;
            const fond = rvbCss(caseDuDamier(morte.has(i), sombre));
            html += `<div style="position:absolute; left:${px(x)}; top:${px(y)};
                width:${px(u)}; height:${px(u)}; box-sizing:border-box;
                border:1px solid #1a202c; background:${fond};"></div>`;
            if (etat[i]) pieces += cavalierSvg(x, y, u, etat[i] === 'A', k);
        }
        if (!avecNoms) return;
        for (let c = 0; c < colonnes; c++) {
            html += `<div style="position:absolute; left:${px(x0 + c * u)};
                top:${px(y0 + lignes * u + u * 0.06)}; width:${px(u)}; text-align:center;
                font-size:${px(u * 0.34)}; font-weight:800; color:#4a5568;"
                >${String.fromCharCode(65 + c)}</div>`;
        }
        for (let l = 0; l < lignes; l++) {
            html += `<div style="position:absolute; left:${px(x0 - u * 0.5)};
                top:${px(y0 + l * u + u * 0.32)}; width:${px(u * 0.42)}; text-align:center;
                font-size:${px(u * 0.34)}; font-weight:800; color:#4a5568;"
                >${lignes - l}</div>`;
        }
    };

    damier(item.meta.depart, g.xJeu, g.yJeu, g.u, true);
    damier(item.meta.arrivee, g.xBut, g.yBut, g.uBut, false);
    html += `<svg width="1" height="1" aria-hidden="true" data-cavaliers
        style="position:absolute; left:0; top:0; overflow:visible; pointer-events:none;">${pieces}</svg>`;
    html += `<div style="position:absolute; left:${px(g.xBut)};
        top:${px(g.yBut + lignes * g.uBut + g.uBut * 0.1)}; width:${px(colonnes * g.uBut)};
        text-align:center; font-size:${px(g.uBut * 0.42)}; font-weight:800;
        color:#4a5568;">à obtenir</div>`;

    // LA LISTE DES COUPS, en deux colonnes : « 1. ___ → ___ ».
    const parColonne = Math.ceil(g.combien / 2);
    const solutions = solution ? (item.meta.solution || []) : null;
    for (let i = 0; i < g.combien; i++) {
        const col = Math.floor(i / parColonne), rang = i % parColonne;
        const x = g.xListe + col * (g.largeListe / 2);
        const y = g.yListe + rang * g.hLigne;
        const dit = solutions && solutions[i]
            ? `${nomDeCase(solutions[i].de, colonnes, lignes)} > `
                + `${nomDeCase(solutions[i].vers, colonnes, lignes)}`
            : '';
        html += `<div style="position:absolute; left:${px(x)}; top:${px(y)};
            width:${px(g.largeListe / 2 - g.T * 0.02)};
            font-size:${px(g.hLigne * 0.52)}; color:#2d3748;">
            <span style="font-weight:800;">${i + 1}.</span>
            <span style="display:inline-block; min-width:${px(g.T * 0.18)};
                border-bottom:1px solid #9aa3b2; text-align:center;
                font-weight:800; color:${dit ? '#c2410c' : 'transparent'};"
                >${dit || '.'}</span></div>`;
    }
    return html;
}

function dessinerCavaliersPdf(doc, item, slot, solution) {
    const g = poseCavaliers(item, slot);
    const { colonnes, lignes, mortes } = item.meta;
    const morte = new Set(mortes || []);

    const damier = (etat, x0, y0, u, avecNoms) => {
        for (let i = 0; i < colonnes * lignes; i++) {
            const c = i % colonnes, l = Math.floor(i / colonnes);
            const x = x0 + c * u, y = y0 + l * u;
            doc.setFillColor(...caseDuDamier(morte.has(i), (c + l) % 2));
            doc.setDrawColor(...ENCRE.trait);
            doc.setLineWidth(0.3);
            doc.rect(x, y, u, u, 'FD');
            if (!etat[i]) continue;
            // PLEIN OU CREUX, jamais deux gris : c'est une photocopie.
            cavalierPdf(doc, x, y, u, etat[i] === 'A');
            doc.setLineWidth(0.3);
        }
        if (!avecNoms) return;
        doc.setTextColor(...ENCRE.texte);
        // LA TAILLE DE POLICE EST EN POINTS, PAS EN MILLIMÈTRES. `u * 1.9` donnait
        // des « A B C » de trente points, plus hauts que les cases qu'ils
        // nomment : vu sur l'image, pas dans un compteur. Le plafond est celui
        // des autres rendus du dépôt.
        doc.setFontSize(Math.min(11, u * 0.95));
        for (let c = 0; c < colonnes; c++) {
            doc.text(String.fromCharCode(65 + c), x0 + c * u + u / 2,
                y0 + lignes * u + u * 0.42, { align: 'center' });
        }
        for (let l = 0; l < lignes; l++) {
            doc.text(String(lignes - l), x0 - u * 0.28, y0 + l * u + u * 0.62,
                { align: 'center' });
        }
    };

    damier(item.meta.depart, g.xJeu, g.yJeu, g.u, true);
    damier(item.meta.arrivee, g.xBut, g.yBut, g.uBut, false);
    doc.setFontSize(Math.min(8, g.uBut * 1.1));
    doc.setTextColor(...ENCRE.texte);
    doc.text(pourPdf('à obtenir'), g.xBut + colonnes * g.uBut / 2,
        g.yBut + lignes * g.uBut + g.uBut * 0.75, { align: 'center' });

    const parColonne = Math.ceil(g.combien / 2);
    const solutions = solution ? (item.meta.solution || []) : null;
    doc.setFontSize(Math.min(10, g.hLigne * 1.5));
    for (let i = 0; i < g.combien; i++) {
        const col = Math.floor(i / parColonne), rang = i % parColonne;
        const x = g.xListe + col * (g.largeListe / 2);
        const y = g.yListe + rang * g.hLigne + g.hLigne * 0.6;
        doc.setTextColor(...ENCRE.texte);
        doc.text(`${i + 1}.`, x, y);
        const xTrait = x + g.T * 0.05;
        const largeur = g.largeListe / 2 - g.T * 0.09;
        doc.setDrawColor(...ENCRE.grille);
        doc.setLineWidth(0.2);
        doc.line(xTrait, y + g.hLigne * 0.12, xTrait + largeur, y + g.hLigne * 0.12);
        if (solutions && solutions[i]) {
            // L'ORANGE DES CORRIGÉS, celui des autres fiches : il n'y a pas de
            // jeton pour lui dans `encre.js`, et l'inventer ici en ferait un
            // sixième ton sur un papier qui en compte cinq.
            doc.setTextColor(194, 65, 12);
            doc.text(pourPdf(`${nomDeCase(solutions[i].de, colonnes, lignes)} > `
                + `${nomDeCase(solutions[i].vers, colonnes, lignes)}`),
            xTrait + largeur / 2, y, { align: 'center' });
        }
    }
}

RENDUS_GRILLES.cavaliers = {
    titre: 'L’énigme des cavaliers',
    nomBloc: 'Énigme',
    // LA CASE GRISE DU MILIEU EST NOMMÉE DANS LA CONSIGNE. Sur l'écran elle
    // est hachurée, et l'on comprend ; sur le papier ce n'est qu'un gris de
    // plus au milieu d'un damier gris et blanc, et rien ne dit qu'elle est
    // morte. Une feuille part en photocopie sans personne pour l'expliquer.
    consigne: () => 'Échange les cavaliers pleins et les cavaliers creux. Un cavalier '
        + 'saute en L : deux cases d\'un côté, une de l\'autre. Note tes coups : « A1 > C2 ». '
        + 'Regarde bien où un cavalier peut aller : tu trouveras toujours DEUX cases. '
        // « FONCÉE », ET PLUS « GRISE FONCÉE » : en vraie couleur le damier est
        // de bois, et la case du milieu est brune. Le mot vaut pour les deux.
        + 'La case foncée du milieu ne sert jamais — aucun saut n\'y mène.',
    previewGrille: cavaliersPreviewHtml,
    pdfGrille: dessinerCavaliersPdf,
    // DEUX PAR LIGNE : il faut le damier, celui d'arrivée à côté, et la liste
    // des coups en dessous.
    parLigneDefaut: 2
};

// ─────────────────────────────────────────────────────────────────────────────
// LE PONT ET LA LAMPE, SUR LE PAPIER.
//
// RÉMY, 4 novembre : « Oui super et il faut que ce soit joli ».
//
// LA FEUILLE NE REFAIT PAS LE DÉCOR DE NUIT, et c'est volontaire : un ciel
// étoilé photocopié est un aplat gris qui mange l'encre et ne dit rien. Ce que
// le papier doit porter, c'est ce que l'élève ne peut pas retenir de tête — QUI
// met COMBIEN — et de la place pour écrire les traversées.
//
// LA COLONNE DES MINUTES EST CE QUI CHANGE TOUT par rapport à La Traversée. Là
// -bas on notait qui passe ; ici on note qui passe ET ce que ça coûte, et l'on
// additionne en bas. C'est en voyant la colonne qu'on comprend qu'un aller-
// retour de trop se paie deux fois.

function posePont(item, slot) {
    const T = slot.taille;
    const dessin = polycopieIllustre();
    const hDessin = dessin ? T * PART_DU_DESSIN : 0;
    // Une ligne par traversée minimale, plus deux pour ceux qui s'y
    // reprennent, et jamais moins de sept : un tableau de trois lignes a l'air
    // d'une erreur d'impression.
    const lignes = Math.max(7, (item.meta.trajets || []).length + 2);
    // SANS DESSIN, LES TEMPS S'ÉCRIVENT EN TOUTES LETTRES au-dessus du
    // tableau : c'est une ligne de plus, que le dessin porte sinon lui-même.
    const tete = dessin ? 0 : 1;
    const haut = Math.min((T * (dessin ? HAUT_ILLUSTRE : 1) - hDessin) / (lignes + tete + 3.2), T * 0.1);
    const y0 = slot.y + hDessin;
    return { T, dessin, hDessin, lignes, haut, x: slot.x, large: T,
        yNoms: y0 + haut * 0.75, yObjectif: y0 + (tete + 0.8) * haut,
        yTab: y0 + (tete + 1.9) * haut };
}

function scenePont(f, item, X, Y, W, H) {
    const vrai = polycopieEnVraieCouleur();
    const N = ENCRE.trait, G = ENCRE.gris;
    const m = item.meta.marcheurs || [];
    const sol = Y + H * 0.56, eb = H * 0.07;
    const xg = X + W * 0.52, xd = X + W * 0.82;

    // LA NUIT. Un aplat bleu sombre en vraie couleur seulement : photocopié,
    // c'est un pavé gris qui mange l'encre et ne dit rien. En noir et blanc,
    // la lune et les étoiles suffisent à dire l'heure qu'il est.
    if (vrai) f.push(F.rect(X, Y, W, H * 0.22, { fond: [30, 41, 99], r: 1.2 }));
    f.push(F.rond(X + W * 0.91, Y + H * 0.11, H * 0.062, vrai ? { fond: [253, 224, 71] } : { fond: BLANC, bord: G, ep: 0.3 }));
    for (const [a, b] of [[0.07, 0.08], [0.2, 0.15], [0.33, 0.06], [0.46, 0.14], [0.6, 0.07], [0.75, 0.15]]) {
        const sx = X + W * a, sy = Y + H * b, e = H * 0.02;
        const o = { bord: vrai ? [253, 224, 71] : G, ep: 0.22 };
        f.push(F.trait(sx - e, sy, sx + e, sy, o), F.trait(sx, sy - e, sx, sy + e, o));
    }

    // LES DEUX RIVES, ET L'EAU ENTRE ELLES.
    const rive = vrai ? { fond: [167, 211, 150], bord: [74, 124, 62], ep: 0.25 } : { fond: BLANC, bord: N, ep: 0.3 };
    if (vrai) f.push(F.rect(xg, sol + eb * 0.5, xd - xg, H * 0.32, { fond: [191, 219, 254] }));
    f.push(F.rect(X, sol, xg - X, eb, rive), F.rect(xd, sol, X + W - xd, eb, rive));
    vagues(f, xg + W * 0.02, xd - W * 0.02, [sol + H * 0.17, sol + H * 0.27], H * 0.012, vrai ? [59, 130, 246] : G);

    // LE PONT : un tablier, deux poteaux, une corde qui pend, ses suspentes.
    const bois = vrai ? [146, 98, 58] : N;
    const hp = H * 0.2;
    const corde = [];
    for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        corde.push([xg + (xd - xg) * t, sol - hp + hp * 0.7 * (1 - (2 * t - 1) ** 2)]);
    }
    f.push(F.poly(corde, { ouvert: true, bord: bois, ep: 0.3 }));
    for (const i of [2, 4, 6, 8]) f.push(F.trait(corde[i][0], corde[i][1], corde[i][0], sol, { bord: bois, ep: 0.22 }));
    f.push(F.trait(xg, sol, xg, sol - hp, { bord: bois, ep: 0.5 }), F.trait(xd, sol, xd, sol - hp, { bord: bois, ep: 0.5 }));
    f.push(F.trait(xg, sol, xd, sol, { bord: bois, ep: 0.8 }));

    // CEUX QUI ATTENDENT — et sous chacun, SON TEMPS, avec l'unité. C'est le
    // mot « min » qui manquait : « Léa 1 » ne disait pas un temps.
    const debut = X + W * 0.01, zone = (xg - W * 0.1) - debut;
    const pas = zone / Math.max(1, m.length);
    const r = Math.min(H * 0.052, pas * 0.2);
    m.forEach((p, i) => {
        const cx = debut + pas * (i + 0.5);
        const teinte = TEINTES_ENIGME[i % TEINTES_ENIGME.length];
        silhouette(f, cx, sol, r, vrai ? { fond: teinte, bord: N, ep: 0.2 } : { fond: BLANC, bord: N, ep: 0.3 });
        f.push(F.mot(p.nom, cx, sol + eb + H * 0.115, Math.min(H * 0.105, pas / 2.1), { gras: true, ancre: 'middle', encre: N }));
        f.push(F.mot(`${p.minutes} min`, cx, sol + eb + H * 0.225, Math.min(H * 0.095, pas / 3.4),
            { ancre: 'middle', gras: true, encre: vrai ? teinte : ENCRE.texte }));
    });

    // LA LAMPE, à l'entrée du pont : il n'y en a qu'une, et c'est toute l'énigme.
    const lx = xg - W * 0.05, lr = H * 0.038, ly = sol - lr * 1.6;
    for (let a = 0; a < 6; a++) {
        const c = Math.cos(a * Math.PI / 3 + Math.PI / 6), s = Math.sin(a * Math.PI / 3 + Math.PI / 6);
        f.push(F.trait(lx + c * lr * 1.45, ly + s * lr * 1.45, lx + c * lr * 2.1, ly + s * lr * 2.1,
            { bord: vrai ? [217, 119, 6] : N, ep: 0.22 }));
    }
    f.push(F.rond(lx, ly, lr, vrai ? { fond: [250, 204, 21], bord: N, ep: 0.2 } : { fond: BLANC, bord: N, ep: 0.3 }));
    f.push(F.mot('lampe', lx, sol + eb + H * 0.115, H * 0.085, { ancre: 'middle', encre: G }));
    f.push(F.mot('arrivée', (xd + X + W) / 2, sol + eb + H * 0.115, H * 0.095, { ancre: 'middle', gras: true, encre: G }));
}

function formesDuPont(item, slot, solution) {
    const p = posePont(item, slot);
    const m = item.meta.marcheurs || [];
    const f = [];
    if (p.dessin) {
        scenePont(f, item, p.x, slot.y, p.large, p.hDessin * 0.96);
    } else {
        const noms = m.map(q => `${q.nom} : ${q.minutes} min`).join('   ·   ');
        f.push(F.mot(noms, p.x, p.yNoms, tailleQuiTient(noms, p.large, Math.min(p.haut * 0.46, 3.3), true),
            { gras: true, encre: ENCRE.texte }));
    }
    const objectif = `Objectif : tout le monde est passé en ${item.meta.minutes} min, pas une de plus.`;
    f.push(F.mot(objectif, p.x, p.yObjectif, tailleQuiTient(objectif, p.large, Math.min(p.haut * 0.42, 3.0), true),
        { gras: true, encre: ENCRE.texte }));
    const trajets = item.meta.trajets || [];
    tableauDesTraversees(f, { x: p.x, yTab: p.yTab, haut: p.haut, large: p.large, lignes: p.lignes,
        entete: 'Qui traverse ?', avecMinutes: true,
        ecrit: solution ? trajets.map(t => ({ qui: t.qui.map(i => m[i].nom).join(' et '), minutes: t.minutes })) : null });
    // LE TOTAL EST LA RÉPONSE : c'est lui qu'on vient chercher, pas la liste.
    const yTotal = p.yTab + (p.lignes + 0.95) * p.haut;
    const tTotal = Math.min(p.haut * 0.5, 3.5);
    f.push(F.mot(`Total : ${solution ? item.meta.minutes : '..........'} min`, p.x + p.large, yTotal, tTotal,
        { gras: true, ancre: 'end', encre: solution ? BLEU_CORRIGE : ENCRE.texte }));
    return f;
}

function pontPreviewHtml(item, slot, k, solution) {
    return formesEnSvg(formesDuPont(item, slot, solution), k);
}

function dessinerPontPdf(doc, item, slot, solution) {
    formesEnPdf(doc, formesDuPont(item, slot, solution));
}

// ── « À VUE D'ŒIL » SUR LE PAPIER ─────────────────────────────────────────
//
// SUR LA FEUILLE, L'EXERCICE SE DOUBLE, et c'est là qu'il prend tout son sens.
// L'élève écrit d'abord SON ESTIMATION, puis il mesure au rapporteur et note
// la mesure ; la troisième colonne est l'écart. Les trois sont côte à côte, et
// c'est exactement ce que l'estimation sert à faire : CONTRÔLER la mesure.
//
// À l'écran, l'ordinateur donne la bonne réponse ; sur le papier, c'est le
// rapporteur qui la donne — donc l'élève fait lui-même les deux gestes, dans
// l'ordre où ils comptent.

/**
 * La place de l'angle et des trois lignes, dans une case de la grille.
 *
 * UNE CASE DE FICHE A UN `taille`, PAS DE `w` NI DE `h`. La première version
 * lisait `slot.w` et `slot.h` : tout devenait `NaN`, jsPDF jetait au fond du
 * gestionnaire de téléchargement, et l'outil n'avait rien d'autre à dire que
 * « Timeout en attendant l'événement download ». Une erreur avalée ne dit même
 * pas son nom.
 */
function poseEstimation(slot) {
    const t = slot.taille;
    return {
        cx: slot.x + t / 2, cy: slot.y + t * 0.34,
        r: t * 0.25,
        x: slot.x, y: slot.y, taille: t,
        // LES TROIS LIGNES OCCUPENT LE TIERS BAS, et le dessin le reste : un
        // angle qu'on estime doit rester grand, sinon on ne l'estime plus, on
        // le devine.
        base: slot.y + t * 0.68, haut: t * 0.1
    };
}

/** Un point du cercle, en degrés trigonométriques (l'axe y descend). */
const pointDuCercle = (cx, cy, deg, r) => ({
    x: cx + Math.cos(deg * Math.PI / 180) * r,
    y: cy - Math.sin(deg * Math.PI / 180) * r
});

/** Les trois lignes de la fiche, dans l'ordre où l'élève les remplit. */
const LIGNES_ESTIMATION = ['Mon estimation', 'Au rapporteur', 'Écart'];

function estimationPreviewHtml(item, slot, k, solution) {
    // `k` EST L'ÉCHELLE DE L'APERÇU, et `px` la convertit.
    const px = (v) => `${v * k}px`;
    const p = poseEstimation(slot);
    const m = item.meta;
    const a = pointDuCercle(p.cx, p.cy, m.depart, p.r);
    const b = pointDuCercle(p.cx, p.cy, m.depart + m.angle, p.r);
    const grand = m.angle > 180 ? 1 : 0;
    const rs = p.r * 0.42;
    const as = pointDuCercle(p.cx, p.cy, m.depart, rs);
    const bs = pointDuCercle(p.cx, p.cy, m.depart + m.angle, rs);
    const rel = (q) => ({ x: q.x - p.x, y: q.y - p.y });
    const A = rel(a), B = rel(b), As = rel(as), Bs = rel(bs), C = rel({ x: p.cx, y: p.cy });
    const valeurs = solution ? [`${m.angle}°`, `${m.angle}°`, '0°'] : ['', '', ''];
    const lignes = LIGNES_ESTIMATION.map((titre, i) => `<div style="position:absolute;
        left:${px(p.taille * 0.06)}; top:${px(p.base - p.y + i * p.haut)};
        width:${px(p.taille * 0.88)}; display:flex; align-items:flex-end;
        gap:${px(p.haut * 0.2)}; font-size:${px(p.haut * 0.5)}; color:#6e7684;
        border-bottom:1px solid #b0b6c5; height:${px(p.haut * 0.9)};">
        <span style="flex:1;">${titre}</span>
        <b style="color:#1d4ed8;">${valeurs[i]}</b></div>`).join('');
    return `<div style="position:absolute; left:${px(p.x)}; top:${px(p.y)};
        width:${px(p.taille)}; height:${px(p.taille)};">
        <svg viewBox="0 0 ${p.taille} ${p.taille}" width="${px(p.taille)}"
             height="${px(p.taille)}" style="position:absolute; left:0; top:0;">
            <path d="M ${C.x} ${C.y} L ${As.x} ${As.y}
                A ${rs} ${rs} 0 ${grand} 0 ${Bs.x} ${Bs.y}"
                  fill="none" stroke="#6e7684" stroke-width="0.6"/>
            <line x1="${C.x}" y1="${C.y}" x2="${A.x}" y2="${A.y}"
                  stroke="#1a202c" stroke-width="1.1" stroke-linecap="round"/>
            <line x1="${C.x}" y1="${C.y}" x2="${B.x}" y2="${B.y}"
                  stroke="#1a202c" stroke-width="1.1" stroke-linecap="round"/>
            <circle cx="${C.x}" cy="${C.y}" r="1.1" fill="#1a202c"/>
        </svg>${lignes}</div>`;
}

function dessinerEstimationPdf(doc, item, slot, solution) {
    const p = poseEstimation(slot);
    const m = item.meta;
    const a = pointDuCercle(p.cx, p.cy, m.depart, p.r);
    const b = pointDuCercle(p.cx, p.cy, m.depart + m.angle, p.r);
    doc.setDrawColor(...ENCRE.trait);
    doc.setLineWidth(0.5);
    doc.line(p.cx, p.cy, a.x, a.y);
    doc.line(p.cx, p.cy, b.x, b.y);
    doc.setFillColor(...ENCRE.trait);
    doc.circle(p.cx, p.cy, 0.5, 'F');
    // LE PETIT ARC DIT QUEL ANGLE ON MESURE. Sans lui, un angle rentrant se
    // confond avec son complément, et l'élève mesure le mauvais — ce qui est
    // la faute que ce niveau existe pour faire rencontrer, pas pour piéger.
    doc.setDrawColor(...ENCRE.gris);
    doc.setLineWidth(0.22);
    const rs = p.r * 0.42;
    for (let d = 0; d < m.angle; d += 4) {
        const u = pointDuCercle(p.cx, p.cy, m.depart + d, rs);
        const v = pointDuCercle(p.cx, p.cy, m.depart + Math.min(d + 4, m.angle), rs);
        doc.line(u.x, u.y, v.x, v.y);
    }
    const gauche = p.x + p.taille * 0.06, large = p.taille * 0.88;
    const valeurs = solution ? [`${m.angle}°`, `${m.angle}°`, '0°'] : ['', '', ''];
    LIGNES_ESTIMATION.forEach((titre, i) => {
        const y = p.base + (i + 1) * p.haut;
        doc.setDrawColor(...ENCRE.grille);
        doc.setLineWidth(0.18);
        doc.line(gauche, y, gauche + large, y);
        doc.setTextColor(...ENCRE.gris);
        doc.setFontSize(Math.max(5, Math.min(8, p.haut * 1.9)));
        doc.text(pourPdf(titre), gauche, y - p.haut * 0.25);
        if (valeurs[i]) {
            doc.setTextColor(29, 78, 216);
            doc.text(pourPdf(valeurs[i]), gauche + large, y - p.haut * 0.25, { align: 'right' });
        }
    });
}

RENDUS_GRILLES.estimerAngle = {
    titre: 'À vue d\'œil',
    nomBloc: 'Angle',
    consigne: () => 'Pour chaque angle : écris d\'abord ton ESTIMATION, sans rien '
        + 'mesurer. Mesure ensuite au rapporteur, et calcule l\'écart.',
    previewGrille: estimationPreviewHtml,
    pdfGrille: dessinerEstimationPdf,
    // TROIS PAR LIGNE : l'angle doit rester grand — on l'estime à l'œil — et
    // il lui faut trois lignes d'écriture dessous.
    parLigneDefaut: 3
};

RENDUS_GRILLES.pontLampe = {
    titre: 'Le Pont et la lampe',
    nomBloc: 'Énigme',
    consigne: (items) => (items[0].prompt && items[0].prompt.papier) || '',
    previewGrille: pontPreviewHtml,
    pdfGrille: dessinerPontPdf,
    illustre: true,
    proportions: proportionsEnigme,
    // DEUX PAR LIGNE : le tableau est haut, et il faut de quoi écrire des noms
    // à la main sur chaque ligne.
    parLigneDefaut: 2
};
