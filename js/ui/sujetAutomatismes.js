// LE SUJET D'AUTOMATISMES, SUR PAPIER.
//
// Rémy, sur la proposition : la version papier de l'épreuve, pour les jours
// sans ordinateurs. « reprends » — dans l'ordre : le tableau élèves × thèmes,
// puis le papier.
//
// UNE PAGE DU NAVIGATEUR, ET NON UNE FICHE jsPDF. Les dix questions viennent
// de dix exercices différents, et leurs figures — droite graduée, solide,
// diagramme — sont des SVG que la fiche jsPDF ne sait pas poser : chacune y
// est redessinée à la main par son exercice. Ici, on imprime ce que l'élève
// voit à l'écran, figure comprise, avec les feuilles de style de l'application.
//
// LE MÊME SUJET QU'À L'ÉCRAN quand on part de la même fenêtre : la graine est
// tirée à l'ouverture de « Épreuve d'automatismes », et « Lancer » comme
// « Imprimer » s'en servent.
//
// AUCUN GESTIONNAIRE DANS LA PAGE : une fenêtre ouverte par `window.open('')`
// hérite de notre CSP, qui refuse `onclick`. Le bouton se branche depuis
// l'ouvreur — voir `brancherLesBoutons` dans `ui/billets.js`.

import { sujetDeLEpreuve, MINUTES_EPREUVE } from '../core/automatismes.js';
// Les fractions du corrigé s'écrivent en colonne, comme sur la copie.
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** La page entière : le sujet, puis le corrigé sur une page à part. */
export function htmlDuSujet({ niveau, themes, clefs = null, graine, feuilles = [], pour = '' }) {
    const sujet = sujetDeLEpreuve({ niveau, themes, clefs, graine });
    const liens = feuilles.map(h => `<link rel="stylesheet" href="${esc(h)}">`).join('\n');
    return `<!doctype html>
<html lang="fr" data-theme="light"><head><meta charset="utf-8">
<title>Automatismes ${esc(niveau)} — sujet ${esc(graine)}</title>
${liens}
<style>
    @page { size: A4; margin: 10mm; }
    html, body { background: #fff !important; color: #111; }
    body { margin: 0; padding: 16px; font-family: Helvetica, Arial, sans-serif; }
    .sj-barre { display: flex; gap: 10px; justify-content: flex-end; margin-bottom: 12px; }
    .sj-barre button { font: inherit; font-weight: 700; padding: 8px 16px; border-radius: 10px;
        border: 1px solid #94a3b8; background: #4f46e5; color: #fff; cursor: pointer; }
    /* LA FEUILLE A LA LARGEUR DU PAPIER, À L'ÉCRAN AUSSI : 190 mm, la page A4
       moins ses marges. C'est ce qui permet de MESURER à l'écran la hauteur
       qu'aura le sujet imprimé — voir tenirSurUnePage. */
    .sj-feuille, .sj-corrige { width: 190mm; }
    .sj-tete { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; border-bottom: 2px solid #111;
        padding-bottom: 8px; margin-bottom: 10px; }
    .sj-titre { font-size: 1.35rem; font-weight: 800; margin: 0; }
    .sj-cadre { text-align: right; font-size: .95rem; line-height: 1.8; }
    .sj-consigne { grid-column: 1 / -1; font-size: .9rem; margin: 0; }
    .sj-grille { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .sj-q { border: 1px solid #64748b; border-radius: 8px; padding: 6px 10px; break-inside: avoid;
        display: flex; flex-direction: column; gap: 4px; }
    .sj-num { font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: #475569; }
    .sj-num b { font-size: 1rem; color: #111; }
    .sj-q .game-question { font-size: .9rem; font-weight: 700; margin: 0; text-align: left; color: #111; }
    /* REGARDÉ SUR LE PDF : à leur taille d'écran, deux figures poussaient les
       questions 9 et 10 sur une deuxième page. Une épreuve de dix questions
       tient sur UNE feuille : la figure est bornée en hauteur. */
    .sj-q .figure-wrap { width: 100%; max-width: 200px; margin: 0 auto; display: flex; justify-content: center; }
    .sj-q .figure-wrap svg { max-width: 100%; max-height: 30mm; width: auto; height: auto; }
    /* LES FIGURES QUI PRENNENT TOUTE LA LARGEUR (width="100%"), PAS SEULEMENT
       CELLES D'UN « figure-wrap ». REGARDÉ le 3 décembre : la roue des
       probabilités n'en a pas, et elle faisait à elle seule une case de dix
       centimètres — le sujet passait sur deux feuilles. Et width: auto la
       faisait DISPARAITRE (une figure sans taille propre tombe à zéro) :
       regardé aussi. La largeur reste la sienne, la hauteur est bornée, et le
       dessin se centre dans ce cadre. */
    .sj-q .sj-enonce svg[width="100%"]:not([class^="fd-"]) { display: block; width: 100%; max-height: 30mm; height: auto; margin: 0 auto; }
    /* LES TAILLES D'ÉCRAN NE SONT PAS CELLES DU PAPIER. Regardé sur le PDF :
       « 46/10 = ? » occupait la moitié d'une case, et la fraction à remplir
       un quart de page. Tout l'énoncé revient au corps d'une feuille. */
    .sj-enonce, .sj-enonce *:not(svg *) { font-size: 14px !important; line-height: 1.35 !important; }
    /* SAUF À L'INTÉRIEUR DES DESSINS. Un texte de SVG se mesure dans le cadre
       du dessin, pas sur la page : forcé à 14, il devient énorme dans un petit
       cadre et minuscule dans un grand. REGARDÉ sur le PDF (2 décembre) : sur
       la figure de Thalès, « 4 cm », « 2 cm », E et D s'écrivaient les uns sur
       les autres ; libérés, ils retrouvent la place que l'exercice leur donne
       à l'écran. Les dessins des fonctions (machine, tableau, repère) posent
       leurs nombres au pixel : ils en ont besoin plus que tous les autres. */
    .sj-q .fd-figure { max-width: 46mm; margin: 2px auto 0 !important; }
    .sj-q .fd-figure svg { display: block; width: 100%; height: auto; max-height: 36mm; }
    /* LE DESSIN À DROITE DE LA QUESTION, la réponse dessous à gauche. Posé
       SOUS l'énoncé, un repère faisait une case de 62 mm : avec les trois
       thèmes de fonctions cochés — six questions à dessin, ce qui arrive le
       jour même où l'on finit le chapitre —, la feuille débordait sur une
       deuxième page (REGARDÉ : 3 pages au lieu de 2). À côté, la case fait la
       hauteur du dessin, et les dix questions tiennent sur UNE feuille. */
    .sj-q:has(.fd-figure) { display: grid; grid-template-columns: 1fr 46mm; grid-template-rows: auto 1fr auto;
        column-gap: 8px; row-gap: 4px; }
    .sj-q:has(.fd-figure) .sj-num { grid-column: 1 / -1; }
    .sj-q:has(.fd-figure) .sj-enonce { display: contents; }
    .sj-q:has(.fd-figure) .game-question { grid-column: 1; grid-row: 2; }
    .sj-q:has(.fd-figure) .fd-figure { grid-column: 2; grid-row: 2 / 4; align-self: center; margin: 0 !important; }
    .sj-q:has(.fd-figure) .sj-rep { grid-column: 1; grid-row: 3; }
    .sj-q:has(.fd-figure) .sj-rep span { width: 55%; }
    .sj-enonce * { margin-top: 0 !important; margin-bottom: 0 !important; min-height: 0 !important; }
    .sj-enonce > * + * { margin-top: 4px !important; }
    /* L'OMBRE DU TEXTE EST CELLE DE L'ÉCRAN : imprimée, elle rend la lettre floue. */
    .sj-q, .sj-q * { text-shadow: none !important; }
    /* LES CASES D'UNE FRACTION RESTENT DES CASES VIDES, à remplir au stylo. */
    .sj-q [data-trou] { display: inline-block; min-width: 2.6em; min-height: 1.3em !important; border: 1.5px solid #111;
        border-radius: 4px; background: #fff !important; padding: 0 !important; }
    .sj-rep { margin-top: auto; padding-top: 6px; font-size: .9rem; }
    .sj-rep span { display: inline-block; width: 70%; border-bottom: 1.5px dotted #111; }
    .sj-corrige { break-before: page; page-break-before: always; margin-top: 24px; }
    .sj-corrige h2 { font-size: 1.15rem; margin: 0 0 8px; }
    /* LES NUMÉROS DEDANS : en colonnes, la puce posée DEHORS est rognée — vu
       sur le PDF, les numéros 1 à 5 avaient disparu, et un corrigé sans
       numéros ne se recopie pas. */
    .sj-corrige ol { columns: 2; font-size: 1rem; line-height: 1.9; list-style-position: inside; padding-left: 0; }
    .sj-corrige li { break-inside: avoid; }
    @media print { .sj-barre { display: none; } body { padding: 0; } }
</style></head>
<body>
    <div class="sj-barre"><button type="button" id="btn-imprimer">Imprimer</button></div>
    <div class="sj-feuille">
    <header class="sj-tete">
        <h1 class="sj-titre">Automatismes — ${esc(niveau)}</h1>
        <div class="sj-cadre">Nom : ${pour ? `<b>${esc(pour)}</b>` : '…………………………'}<br>Classe : ……… &nbsp; Note : …… / ${sujet.length}</div>
        <p class="sj-consigne">${MINUTES_EPREUVE} minutes, <b>sans calculatrice</b>. Aucune justification n'est
            demandée : seule la réponse compte. Commence par ce que tu sais, et reviens ensuite au reste.</p>
    </header>
    <main class="sj-grille">
        ${sujet.map(q => `<section class="sj-q">
            <div class="sj-num"><b>${q.numero}.</b> ${esc(q.nom)}</div>
            <div class="sj-enonce">${q.html || `<div class="game-question">${afficherEnColonnes(q.texte)}</div>`}</div>
            ${q.cases > 1 ? '' : '<div class="sj-rep">Réponse : <span>&nbsp;</span></div>'}
        </section>`).join('')}
    </main>
    </div>
    <section class="sj-corrige">
        <h2>Corrigé — Automatismes ${esc(niveau)} (sujet ${esc(graine)})</h2>
        <ol>${sujet.map(q => `<li><b>${afficherEnColonnes(q.reponse)}</b> <small>— ${esc(q.nom)}</small></li>`).join('')}</ol>
    </section>
</body></html>`;
}

/**
 * DES COTES QU'ON LIT SUR LE PAPIER.
 *
 * Rémy, 3 décembre : « oui fais le 3 » — dont « sur la feuille imprimée, les
 * cotes du pavé et de la pyramide sont minuscules ». MESURÉ sur la feuille
 * (tools/tmp/cotesImprimees.mjs) : « 8 cm », « h = 3 cm » faisaient 2,4 mm de
 * haut, contre 3,7 mm pour l'énoncé. La figure est bornée à 30 mm pour que dix
 * questions tiennent sur une page ; ses textes rapetissent avec elle, et ceux
 * d'un pavé, déjà petits à l'écran, ne se lisaient plus.
 *
 * ON NE TOUCHE PAS À LA FIGURE, SEULEMENT À SES MOTS : chaque texte trop petit
 * est agrandi jusqu'au plancher, mesuré une fois la page posée. Un texte qui
 * dépasse déjà le plancher garde sa taille — les sommets de Thalès sont grands
 * exprès. Et le dessin laisse déborder ses mots plutôt que de les couper.
 *
 * @param {Document} doc la page du sujet, mise en page
 * @param {number} [plancherMm] la hauteur minimale d'un texte, en millimètres
 * @returns {number} combien de textes ont été agrandis
 */
export function agrandirLesCotes(doc, plancherMm = PLANCHER_DES_COTES_MM) {
    const plancher = plancherMm * 96 / 25.4;
    const agrandis = new Set();
    // TROIS PASSES, ET NON UNE : la boîte d'un texte ne grandit pas tout à fait
    // comme sa police (l'interligne, la fonte de repli), et une seule passe
    // laissait « 8 cm » à 2,9 mm pour un plancher de 3,2 — MESURÉ.
    for (let passe = 0; passe < 3; passe++) {
    for (const t of doc.querySelectorAll('.sj-q svg text')) {
        const h = t.getBoundingClientRect().height;
        if (!(h > 0) || h >= plancher * 0.98 || !t.textContent.trim()) continue;
        const vue = doc.defaultView;
        const taille = parseFloat(vue.getComputedStyle(t).fontSize);
        if (!(taille > 0)) continue;
        t.style.fontSize = `${(taille * plancher / h).toFixed(2)}px`;
        const svg = t.closest('svg');
        if (svg) svg.style.overflow = 'visible';
        agrandis.add(t);
    }
    }
    return agrandis.size;
}
/**
 * LE SUJET TIENT SUR UNE FEUILLE.
 *
 * Le commentaire des figures l'annonçait depuis le début — « une épreuve de
 * dix questions tient sur UNE feuille » —, et c'était faux une fois sur deux.
 * MESURÉ le 3 décembre (tools/tmp/hauteurSujet.mjs), vingt-quatre sujets :
 * onze débordaient, jusqu'à 338 mm pour 277 de page utile, et les questions 9
 * et 10 s'imprimaient seules sur une deuxième feuille. Les figures ne sont pas
 * en cause une à une ; c'est leur nombre — trois Thalès et deux pavés suffisent.
 *
 * ON MESURE, PUIS ON RÉDUIT LE TOUT, et seulement ce qu'il faut : la feuille
 * a la largeur du papier à l'écran aussi (`.sj-feuille`), sa hauteur à l'écran
 * est donc celle qu'elle aura imprimée. Jamais en dessous de 75 % : en deçà,
 * mieux vaut une deuxième page qu'un énoncé qu'on ne lit plus.
 *
 * @returns {number} le facteur appliqué (1 : rien à faire)
 */
export function tenirSurUnePage(doc) {
    const feuille = doc.querySelector('.sj-feuille');
    if (!feuille) return 1;
    feuille.style.zoom = '';
    const utile = (297 - 2 * MARGE_DE_PAGE_MM) * 96 / 25.4;
    // UN PEU DE JEU sous la page pleine : l'arrondi d'impression d'un navigateur
    // à l'autre ne doit pas faire passer la dernière ligne à la page suivante.
    const haut = feuille.getBoundingClientRect().height;
    if (!(haut > 0) || haut <= utile * 0.98) return 1;
    const k = Math.max(0.75, Math.floor((utile * 0.98 / haut) * 100) / 100);
    feuille.style.zoom = String(k);
    return k;
}
/** La marge de la page imprimée — celle de `@page` dans la feuille de style ci-dessus. */
export const MARGE_DE_PAGE_MM = 10;

/** 3,2 mm : à peine moins que l'énoncé (3,7), assez pour « 8 cm » lu sans plisser les yeux. */
export const PLANCHER_DES_COTES_MM = 3.2;

/**
 * OUVRIR LE SUJET DANS UNE FENÊTRE À IMPRIMER.
 * @returns {Window|null} la fenêtre, ou null si le navigateur l'a bloquée
 */
export function imprimerLeSujet({ niveau, themes, clefs = null, graine, pour = '' }) {
    const f = window.open('', '_blank');
    if (!f) return null;
    const feuilles = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href);
    f.document.write(htmlDuSujet({ niveau, themes, clefs, graine, feuilles, pour }));
    f.document.close();
    // LES CASES D'UNE FRACTION SE VIDENT : à l'écran elles portent un « ? »,
    // sur le papier c'est l'élève qui les remplit au stylo.
    f.document.querySelectorAll('[data-trou]').forEach(t => { t.textContent = ''; });
    // LES COTES SE MESURENT UNE FOIS LES FEUILLES DE STYLE ARRIVÉES : avant,
    // la figure n'a pas encore sa taille de papier, et la mesure ment.
    // D'ABORD TENIR SUR UNE PAGE, PUIS LES COTES : les cotes se mesurent à la
    // taille où elles seront imprimées, réduction comprise.
    const coter = () => { tenirSurUnePage(f.document); agrandirLesCotes(f.document); };
    if (f.document.readyState === 'complete') coter(); else f.addEventListener('load', coter, { once: true });
    // ET ENCORE QUAND LES POLICES SONT LÀ, puis juste avant d'imprimer : une
    // police arrivée après le chargement allonge les énoncés d'une ligne ici et
    // là, et la mesure du chargement ne vaut plus. MESURÉ par la vraie fenêtre :
    // réduite à 80 % au chargement, la feuille en demandait 75 une fois posée.
    if (f.document.fonts && f.document.fonts.ready) f.document.fonts.ready.then(coter).catch(() => {});
    f.addEventListener('beforeprint', coter);
    const b = f.document.getElementById('btn-imprimer');
    if (b) b.addEventListener('click', () => f.print());
    return f;
}
