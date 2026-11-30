// LA PARTIE COURS D'UNE NOTION, SUR PAPIER — bien illustrée.
//
// RÉMY, 29 novembre, sur les diaporamas : « penses tu qu'il faille l'intégrer
// dans le polycopié aussi ? », puis « Pour le polycopié évidemment c'est en
// option » ; le 30 : « tu me fait les polycopiés ». J'étais parti vers une
// page par notion AVEC un format « bandes à découper » et une bascule ; il a
// corrigé tout de suite : « Ah non je veux juste des parties cours bien
// illustrés en fait ».
//
// DONC UNE PAGE DE COURS, ET RIEN D'AUTRE :
//   · le titre de la notion ;
//   · « À RETENIR » — la règle, écrite. Un diaporama MONTRE, il ne formule
//     pas : sans cet encadré la feuille serait une suite d'images, pas un
//     cours. C'est le champ `retenir` de chaque diaporama ;
//   · les étapes, numérotées, chacune avec son dessin FINI et sa phrase.
//
// UNE PAGE DU NAVIGATEUR, ET NON UNE PAGE DE LA FICHE jsPDF — pour la même
// raison que le sujet d'automatismes (voir ui/sujetAutomatismes.js) : la fiche
// redessine chaque figure à la main, alors qu'une vue de diaporama est un SVG.
// Ici on imprime LE dessin de l'écran, trait pour trait, et les fractions en
// colonne.
//
// AUCUN GESTIONNAIRE DANS LA PAGE : une fenêtre ouverte par `window.open('')`
// hérite de notre CSP, qui refuse `onclick`. Le bouton se branche depuis
// l'ouvreur.

import { diaporamaDe } from '../core/diaporama.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * UNE PARENTHÈSE NE SE COUPE PAS EN FIN DE LIGNE. Vu sur le cours de la
 * distributivité : « k × (a » d'un côté, « + b) » de l'autre. Les espaces
 * du dedans deviennent insécables ; le reste de la phrase coule.
 */
const proteger = (t) => String(t ?? '').replace(/\(([^()]*)\)/g, (m) => m.replace(/ /g, '\u00A0'));

const etapeHtml = (v, i) => `<figure class="cdn-etape">
        <figcaption class="cdn-etape-titre"><b>${i + 1}</b> ${esc(v.titre)}</figcaption>
        <div class="cdn-dessin">${v.svg}</div>
        <p class="cdn-phrase">${afficherEnColonnes(proteger(v.legende))}</p>
    </figure>`;

/**
 * LA PAGE ENTIÈRE — une feuille par notion.
 * @param {{ids:string[], feuilles?:string[]}} o
 */
export function htmlDuCours({ ids, feuilles = [] }) {
    const notions = ids.map(id => diaporamaDe(id)).filter(Boolean);
    const liens = feuilles.map(h => `<link rel="stylesheet" href="${esc(h)}">`).join('\n');
    const titre = notions.length === 1 ? notions[0].titre : `${notions.length} notions`;
    return `<!doctype html>
<html lang="fr" data-theme="light"><head><meta charset="utf-8">
<title>Cours — ${esc(titre)}</title>
${liens}
<style>
    @page { size: A4; margin: 11mm; }
    /* LES FEUILLES DE L'APPLICATION FONT DU CORPS UN ÉCRAN : une colonne
       flexible, haute comme la fenêtre, qui ne défile pas. Imprimée telle
       quelle, la deuxième notion se posait SUR la première — vu sur le
       premier PDF. Le corps redevient une page qui coule. */
    html, body { display: block !important; height: auto !important; width: auto !important; overflow: visible !important;
        background: #fff !important; color: #111; }
    body { margin: 0; padding: 16px; font-family: Helvetica, Arial, sans-serif;
        -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .cdn-barre { display: flex; justify-content: flex-end; margin-bottom: 14px; }
    .cdn-barre button { font: inherit; font-weight: 700; padding: 10px 18px; min-height: 44px; border-radius: 10px;
        border: 1px solid #4f46e5; background: #4f46e5; color: #fff; cursor: pointer; }
    /* L'IMAGE FINIE : sur le papier rien ne bouge, chaque morceau est à sa
       place d'arrivée — les mêmes règles que « sans mouvement » à l'écran. */
    .dp-app, .dp-legende { animation: none !important; opacity: 1 !important; transform: none !important; }
    .dp-trace { animation: none !important; stroke-dashoffset: 0 !important; }
    .dp-part { animation: none !important; opacity: .14 !important; }
    .dp-sort { animation: none !important; opacity: 0 !important; }
    .dp-svg { display: block; width: 100%; height: auto; }
    .cdn-page { break-after: page; page-break-after: always; max-width: 188mm; margin: 0 auto; }
    .cdn-page:last-child { break-after: auto; page-break-after: auto; }
    .cdn-tete { border-bottom: 2.5px solid #111; padding-bottom: 6px; margin-bottom: 10px; }
    .cdn-sur { display: block; font-size: .78rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: #475569; }
    .cdn-titre { font-size: 1.7rem; font-weight: 800; margin: 2px 0 0; line-height: 1.15; }
    /* « À RETENIR » : la règle. Un filet épais à gauche plutôt qu'un fond
       plein — il se photocopie en noir sans devenir une tache grise. */
    .cdn-retenir { border: 1.5px solid #111; border-left-width: 7px; border-radius: 6px; padding: 8px 12px; margin-bottom: 12px;
        break-inside: avoid; }
    .cdn-retenir-mot { display: block; font-size: .78rem; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 3px; }
    .cdn-retenir p { margin: 0; font-size: 1.05rem; font-weight: 600; line-height: 1.5; }
    .cdn-etapes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
    .cdn-etape { margin: 0; break-inside: avoid; display: flex; flex-direction: column; }
    .cdn-etape-titre { font-size: 1rem; font-weight: 800; margin-bottom: 4px; }
    .cdn-etape-titre b { display: inline-block; min-width: 1.5em; text-align: center; border: 1.5px solid #111; border-radius: 999px;
        margin-right: 5px; font-size: .9em; }
    .cdn-dessin { border: 1px solid #94a3b8; border-radius: 6px; overflow: hidden; background: #fff; }
    .cdn-phrase { margin: 4px 0 0; font-size: .95rem; font-weight: 600; line-height: 1.4; }
    /* Cinq ou six étapes : trois rangées de deux tiennent sur la feuille si le
       dessin ne prend pas toute la largeur de sa colonne. */
    .cdn-etapes--serrees .cdn-dessin { width: 84%; margin: 0 auto; }
    @media print { .cdn-barre { display: none; } body { padding: 0; } }
</style></head>
<body>
    <div class="cdn-barre"><button type="button" id="btn-imprimer">Imprimer</button></div>
    ${notions.map(d => `<section class="cdn-page">
        <header class="cdn-tete"><span class="cdn-sur">Cours</span><h1 class="cdn-titre">${esc(d.titre)}</h1></header>
        ${d.retenir ? `<div class="cdn-retenir"><span class="cdn-retenir-mot">À retenir</span><p>${afficherEnColonnes(proteger(d.retenir))}</p></div>` : ''}
        <div class="cdn-etapes${d.vues.length > 4 ? ' cdn-etapes--serrees' : ''}">${d.vues.map(etapeHtml).join('')}</div>
    </section>`).join('')}
</body></html>`;
}

/**
 * OUVRIR LE COURS DANS UNE FENÊTRE À IMPRIMER.
 * @param {string[]} ids les notions, dans l'ordre où on les veut
 * @returns {Window|null} la fenêtre, ou null si le navigateur l'a bloquée
 */
export function imprimerLeCours(ids) {
    const liste = (Array.isArray(ids) ? ids : [ids]).filter(id => diaporamaDe(id));
    if (!liste.length) return null;
    const f = window.open('', '_blank');
    if (!f) return null;
    const feuilles = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href);
    f.document.write(htmlDuCours({ ids: liste, feuilles }));
    f.document.close();
    const b = f.document.getElementById('btn-imprimer');
    if (b) b.addEventListener('click', () => f.print());
    return f;
}
