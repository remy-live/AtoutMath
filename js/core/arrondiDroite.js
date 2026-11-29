// L'ARRONDI SUR LA DROITE — on le voit avant de le calculer.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 29 novembre : « clique sur la valeur arrondie de 2,52 au dixième et
// sur l'axe on voit le 2,52 placé entre 2,5 et 2,6 et on clique sur 2,5. On
// pourrait avoir plusieurs étapes où c'est à l'élève d'encadrer le nombre et
// de placer la valeur 2,5 et 2,6 puis on lui demande lequel est le plus
// proche en rappelant que à 2,55 on prend 2,6. Il faut que visuellement
// l'élève comprenne. »
//
// RIEN NE SE TAPE : tout se TOUCHE sur une droite graduée déjà tracée. Ce
// n'est pas une construction (la ligne rouge du logiciel) : on désigne un
// trait qui existe.
//
// ── DEUX DROITES, ET L'UNE EST LA LOUPE DE L'AUTRE ───────────────────────
//
//   en haut   2 ─┼──┼──┼──┼──┼──┼──┼──┼──┼──┼─ 3      (les dixièmes)
//                               ╲        ╱
//   en bas    2,5 ─┼─┼─┼─┼─┼╎┼─┼─┼─┼─┼─ 2,6          (les centièmes, et le
//                     ✕ 2,52   2,55                   milieu en pointillé)
//
// La droite du bas est le morceau entre les deux dixièmes, agrandi : les deux
// traits obliques le disent sans un mot. C'est le dessin de la loupe déjà
// employé par « Par Défaut, par Excès, Arrondi » (`core/arrondiDessin.js`).
//
// ── LES NOMBRES SONT DES ENTIERS ─────────────────────────────────────────
//
// 2,52 au dixième s'écrit ici N = 252 centièmes : le rang gardé vaut 10
// unités, le milieu 5. Aucun flottant ne décide d'un arrondi — 2,55 se
// coupe exactement, et l'on prend la borne du DESSUS, comme Rémy le rappelle.
//
// Aucun DOM ici : des nombres et une chaîne SVG.

import { RANGS, rangDe, nombreDecimal, indicesDe, expliquer } from './arrondi.js';

export const MARCHES_ARRONDI_DROITE = [
    { id: 'voir', nom: '1. Je vois : le nombre est déjà placé' },
    { id: 'encadrer', nom: '2. J\'encadre, puis je choisis' },
    { id: 'milieu', nom: '3. Près du milieu, et pile au milieu' },
    { id: 'seul', nom: '4. Sans le milieu dessiné' }
];

/** Les rangs que l'exercice sait dessiner : il faut un chiffre de plus après. */
export const RANGS_DROITE = RANGS.filter(r => ['unite', 'dixieme', 'centieme'].includes(r.id));

/** k unités de 10^−(d+1), écrit avec `decs` décimales, à la française. */
export function ecrireU(k, d, decs) {
    return (k / 10 ** (d + 1)).toFixed(decs).replace('.', ',');
}

/**
 * UN NOMBRE À ARRONDIR, ET TOUT CE QUE LES DEUX DROITES EN DESSINENT.
 *
 * @param {'voir'|'encadrer'|'milieu'|'seul'} marche
 * @param {string[]} rangs les rangs permis
 */
export function tirerSurLaDroite(rng, marche = 'voir', rangs = ['dixieme']) {
    const permis = RANGS_DROITE.filter(r => (rangs || []).includes(r.id));
    const liste = permis.length ? permis : [rangDe('dixieme')];
    const r = liste[rng.int(0, liste.length - 1)];
    const d = r.decimales;
    // LE CHIFFRE QUI DÉCIDE. « Près du milieu » tire 4, 5 ou 6 — et 5 une fois
    // sur deux, parce que c'est la règle à apprendre. Ailleurs, jamais 0 (le
    // nombre tomberait sur un trait) et jamais 5 : le milieu a sa marche.
    const decide = marche === 'milieu' ? rng.pick([4, 5, 5, 6]) : rng.pick([1, 2, 3, 4, 6, 7, 8, 9]);
    // Le nombre : un entier, puis les décimales du rang, puis le chiffre qui
    // décide. LE DERNIER CHIFFRE GARDÉ VA DE 1 À 8 : à 0, la borne du dessous
    // tomberait sur le grand trait du bout, déjà nommé ; à 9, celle du dessus
    // changerait de dizaine et sortirait de la droite du haut. Les deux bornes
    // sont alors deux petits traits sans nom — c'est à l'élève de les trouver.
    const entier = rng.int(1, 19);
    const garde = [];
    for (let i = 0; i < d; i++) garde.push(i === d - 1 ? rng.int(1, 8) : rng.int(0, 9));
    // À L'UNITÉ, la droite du haut va de dizaine en dizaine : l'unité gardée
    // obéit à la même règle, de 1 à 8 dans sa dizaine.
    const ent = d === 0 ? Math.floor(entier / 10) * 10 + rng.int(1, 8) : entier;
    const chiffres = [...garde, decide];
    const N = Number(`${ent}${chiffres.join('')}`);
    const bas = Math.floor(N / 10) * 10, haut = bas + 10, milieu = bas + 5;
    // LA DROITE LARGE : le rang au-dessus, dix crans du rang gardé.
    const de = Math.floor(N / 100) * 100;
    const t = { n: nombreDecimal(ent, chiffres), rang: r.id, sorte: 'arrondi', decimales: d };
    return {
        marche, rang: r.id, nomRang: r.nom, d, N, bas, haut, milieu, decide,
        reponse: decide >= 5 ? 'haut' : 'bas',
        x: ecrireU(N, d, d + 1),
        basTxt: ecrireU(bas, d, d), hautTxt: ecrireU(haut, d, d), milieuTxt: ecrireU(milieu, d, d + 1),
        large: { de, a: de + 100, deTxt: ecrireU(de, d, Math.max(0, d - 1)), aTxt: ecrireU(de + 100, d, Math.max(0, d - 1)) },
        // Le cran du bas et du haut sur la droite large (de 1 à 9).
        cranBas: (bas - de) / 10, cranHaut: (haut - de) / 10,
        // Ce que comptent les crans de la droite large : le rang demandé.
        crans: d === 0 ? 'unités' : d === 1 ? 'dixièmes' : 'centièmes',
        t
    };
}

/** La valeur arrondie, comme on la compare. */
export const valeurDe = (q, borne) => Number((borne === 'haut' ? q.hautTxt : q.basTxt).replace(',', '.'));

export const enonceDe = (q) => `Clique sur la valeur arrondie de ${q.x} ${q.nomRang}.`;
export const consigneEncadrer = (q) => `Encadre ${q.x} entre deux ${q.crans}. Touche le trait juste AVANT ${q.x}.`;
export const indicesDeLaDroite = (q) => indicesDe(q.t);
export const explicationDe = (q) => expliquer(q.t);

/** LE RAPPEL DE RÉMY, mot pour mot dans l'idée : « à 2,55 on prend 2,6 ». */
export const rappelDuMilieu = (q) => `Rappel : pile au milieu, à ${q.milieuTxt}, on prend celle du DESSUS — ${q.hautTxt}.`;

/**
 * LE POURQUOI D'UNE BORNE FAUSSE — avec les distances, qui sont tout le
 * dessin : « 2,52 est à 0,02 de 2,5 et à 0,08 de 2,6 ».
 */
export function pourquoiDe(q) {
    if (q.N === q.milieu) {
        return `${q.x} est pile au milieu, entre ${q.basTxt} et ${q.hautTxt}. La règle : au milieu, on prend la valeur du DESSUS — ${q.hautTxt}.`;
    }
    const dBas = ecrireU(q.N - q.bas, q.d, q.d + 1), dHaut = ecrireU(q.haut - q.N, q.d, q.d + 1);
    const juste = q.reponse === 'haut' ? q.hautTxt : q.basTxt;
    return `${q.x} est à ${dBas} de ${q.basTxt} et à ${dHaut} de ${q.hautTxt} : le plus proche est ${juste}.`;
}

/**
 * UN CRAN TOUCHÉ PENDANT L'ENCADREMENT : juste, ou pourquoi pas.
 * @returns {{juste: boolean, pourquoi?: string}}
 */
export function jugerCran(q, attendu, cran) {
    const c = Number(cran);
    if (c === (attendu === 'bas' ? q.cranBas : q.cranHaut)) return { juste: true };
    const v = ecrireU(q.large.de + c * 10, q.d, q.d);
    if (attendu === 'bas') {
        return { juste: false, pourquoi: c * 10 + q.large.de > q.N
            ? `${v} est APRÈS ${q.x} : cherche le trait juste AVANT la croix.`
            : `${v} est bien avant ${q.x}, mais il y a un trait plus près de la croix.` };
    }
    return { juste: false, pourquoi: c * 10 + q.large.de < q.N
        ? `${v} est AVANT ${q.x} : cherche le trait juste APRÈS la croix.`
        : `${v} est bien après ${q.x}, mais il y a un trait plus près de la croix.` };
}

// ── LE DESSIN ────────────────────────────────────────────────────────────

const L = 600;                 // la largeur du dessin
const G = 50, D = 550;         // les deux bouts des droites
const pos = (k, de, a) => G + ((k - de) / (a - de)) * (D - G);

/**
 * LES DEUX DROITES EN SVG.
 *
 * @param {object} q        la question
 * @param {object} vue      ce qu'on montre :
 *   large            la droite du haut (marche « encadrer »)
 *   trouves          les crans déjà trouvés sur la droite du haut
 *   toucherLesCrans  les crans de la droite du haut se touchent
 *   loupe            la droite du bas
 *   milieu           le milieu en pointillé, nommé
 *   distances        les deux flèches et leurs longueurs (après la réponse)
 *   choix            la borne touchée : 'bas' | 'haut' | null
 *   bornes           les deux bornes se touchent
 */
export function droitesArrondiSvg(q, vue = {}) {
    let s = '';
    const yH = 76;
    const yB = vue.large ? 236 : 110;
    const h = vue.loupe ? yB + 84 : yH + 76;
    if (vue.large) {
        const de = q.large.de, a = q.large.a;
        s += `<line class="ad-axe" x1="${G - 24}" y1="${yH}" x2="${D + 24}" y2="${yH}"/>`;
        for (let c = 0; c <= 10; c++) {
            const x = pos(de + c * 10, de, a);
            const bout = c === 0 || c === 10;
            const trouve = (vue.trouves || []).includes(c);
            s += `<line class="ad-cran${bout ? ' ad-cran--grand' : ''}${trouve ? ' ad-cran--trouve' : ''}" x1="${x}" y1="${yH - (bout ? 16 : 11)}" x2="${x}" y2="${yH + (bout ? 16 : 11)}"/>`;
            if (bout) {
                s += `<text class="ad-nombre" x="${x}" y="${yH + 44}" text-anchor="middle">${bout && c === 0 ? q.large.deTxt : q.large.aTxt}</text>`;
            } else if (trouve) {
                s += `<text class="ad-nombre ad-nombre--trouve" x="${x}" y="${yH - 24}" text-anchor="middle">${ecrireU(de + c * 10, q.d, q.d)}</text>`;
            }
        }
        // LA CROIX ET SON NOM SOUS LA DROITE : au-dessus, il y a la place des
        // deux crans que l'élève va nommer en les touchant.
        s += croix(pos(q.N, de, a), yH, q.x, yH + 44);
        if (vue.loupe) {
            s += `<path class="ad-loupe" d="M${pos(q.bas, de, a)} ${yH + 14} L${G} ${yB - 40} M${pos(q.haut, de, a)} ${yH + 14} L${D} ${yB - 40}"/>`;
        }
        // LA CIBLE D'UN CRAN, large comme un doigt : posée APRÈS la croix, sinon
        // la croix prend le doigt qui visait le trait d'à côté.
        if (vue.toucherLesCrans) {
            for (let c = 1; c <= 9; c++) {
                const x = pos(de + c * 10, de, a);
                s += `<rect class="ad-cible" data-cran="${c}" x="${x - 24}" y="${yH - 34}" width="48" height="68" role="button" tabindex="0" aria-label="Le trait ${ecrireU(de + c * 10, q.d, q.d)}"/>`;
            }
        }
    }
    if (vue.loupe) {
        s += `<line class="ad-axe" x1="${G - 24}" y1="${yB}" x2="${D + 24}" y2="${yB}"/>`;
        for (let c = 0; c <= 10; c++) {
            const x = pos(q.bas + c, q.bas, q.haut);
            const bout = c === 0 || c === 10;
            s += `<line class="ad-cran${bout ? ' ad-cran--grand' : ''}" x1="${x}" y1="${yB - (bout ? 18 : 9)}" x2="${x}" y2="${yB + (bout ? 18 : 9)}"/>`;
        }
        if (vue.milieu) {
            const xm = pos(q.milieu, q.bas, q.haut);
            s += `<line class="ad-milieu" x1="${xm}" y1="${yB - 30}" x2="${xm}" y2="${yB + 26}"/>
                <text class="ad-milieu-txt" x="${xm}" y="${yB + 50}" text-anchor="middle">milieu ${q.milieuTxt}</text>`;
        }
        const xN = pos(q.N, q.bas, q.haut);
        if (vue.distances) {
            const xb = pos(q.bas, q.bas, q.haut), xh = pos(q.haut, q.bas, q.haut);
            s += fleche(xN, xb, yB - 52, ecrireU(q.N - q.bas, q.d, q.d + 1), q.reponse === 'bas')
                + fleche(xN, xh, yB - 52, ecrireU(q.haut - q.N, q.d, q.d + 1), q.reponse === 'haut');
        }
        s += croix(xN, yB, q.x, yB - 18);
        for (const borne of ['bas', 'haut']) {
            const x = pos(borne === 'bas' ? q.bas : q.haut, q.bas, q.haut);
            const txt = borne === 'bas' ? q.basTxt : q.hautTxt;
            const etat = vue.choix === borne ? (borne === q.reponse ? ' ad-borne--juste' : ' ad-borne--faux') : '';
            const touche = vue.bornes ? ` data-borne="${borne}" role="button" tabindex="0" aria-label="${txt}"` : '';
            s += `<g class="ad-borne${vue.bornes ? ' ad-borne--active' : ''}${etat}"${touche}>
                <rect class="ad-borne-fond" x="${x - 46}" y="${yB + 26}" width="92" height="50" rx="14"/>
                <text class="ad-borne-txt" x="${x}" y="${yB + 59}" text-anchor="middle">${txt}</text>
            </g>`;
        }
    }
    return `<svg class="ad-svg" viewBox="0 0 ${L} ${h}" role="img" aria-label="${esc(`${q.x}, placé sur une droite graduée`)}">${s}</svg>`;
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function croix(x, y, nom, yNom) {
    const r = 9;
    return `<path class="ad-croix" d="M${x - r} ${y - r} L${x + r} ${y + r} M${x - r} ${y + r} L${x + r} ${y - r}"/>`
        + (nom ? `<text class="ad-x" x="${x}" y="${yNom}" text-anchor="middle">${esc(nom)}</text>` : '');
}

function fleche(x1, x2, y, longueur, proche) {
    const cls = proche ? 'ad-fleche ad-fleche--proche' : 'ad-fleche';
    const sens = x2 > x1 ? 1 : -1;
    // Le trait s'arrête à la pointe : la pointe touche le trait de la borne.
    return `<g class="${cls}"><line x1="${x1}" y1="${y}" x2="${x2 - sens * 10}" y2="${y}"/>
        <path class="ad-tete" d="M${x2} ${y} l${-sens * 12} -7 l0 14 Z"/>
        <text x="${(x1 + x2) / 2}" y="${y - 10}" text-anchor="middle">${esc(longueur)}</text></g>`;
}

/** Le dessin de la correction : le milieu, les distances, la bonne borne. */
export const correctionSvg = (q) => droitesArrondiSvg(q, { loupe: true, milieu: true, distances: true, choix: q.reponse });
