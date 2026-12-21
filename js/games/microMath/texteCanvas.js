// MICRO MATH — UN TEXTE DE MATHÉMATIQUES, DESSINÉ SUR LA PISTE.
//
// Les panneaux des voies et la correction qui flotte au-dessus de la voiture
// sont dessinés sur le canevas, qui ne sait pas ce qu'est une fraction. Rémy,
// quatre fois : « je ne veux que des fractions en colonnes ». On découpe donc
// le texte avec `morceauxEnColonnes` — le même découpage que partout dans le
// logiciel — et chaque fraction se dessine sur deux étages autour d'un trait,
// comme sur les radeaux de la Traversée Piégée.
//
// Le texte peut être CERNÉ (contour sombre sous la couleur) : c'est ainsi que
// le jeu de Rémy écrit ses messages flottants, lisibles sur n'importe quel sol.

import { morceauxEnColonnes } from '../../core/maths/fractionColonne.js';

const ETAGE = 0.78;

/** Y a-t-il une fraction à empiler dans ce texte ? */
export const porteUneFraction = (texte) => morceauxEnColonnes(texte).some((m) => m.haut !== undefined);

/**
 * Dessine `texte` centré en (cx, cy).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} texte
 * @param {number} cx
 * @param {number} cy
 * @param {{taille:number, poids?:number, famille?:string, largeurMax?:number,
 *          hauteurMax?:number, remplissage?:string, contour?:string, epaisseur?:number}} o
 */
export function dessinerTexteMaths(ctx, texte, cx, cy, o) {
    const morceaux = morceauxEnColonnes(String(texte == null ? '' : texte));
    const famille = o.famille || 'Outfit, system-ui, sans-serif';
    const police = (t) => `${o.poids || 800} ${t}px ${famille}`;
    let t = o.taille;
    const aDesEtages = morceaux.some((m) => m.haut !== undefined);
    if (aDesEtages && o.hauteurMax) t = Math.min(t, o.hauteurMax / (2.15 * ETAGE));
    const mesurer = (taille) => {
        let w = 0;
        for (const m of morceaux) {
            if (m.texte !== undefined) { ctx.font = police(taille); w += ctx.measureText(m.texte).width; }
            else {
                ctx.font = police(taille * ETAGE);
                w += Math.max(ctx.measureText(m.haut).width, ctx.measureText(m.bas).width) + taille * 0.34;
            }
        }
        return w;
    };
    let w = mesurer(t);
    if (o.largeurMax && w > o.largeurMax && w > 0) { t = Math.max(9, Math.floor(t * o.largeurMax / w)); w = mesurer(t); }

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const ecrire = (s, x, y, align) => {
        ctx.textAlign = align;
        if (o.contour) { ctx.lineWidth = o.epaisseur || 5; ctx.strokeStyle = o.contour; ctx.strokeText(s, x, y); }
        ctx.fillStyle = o.remplissage || '#1f2937';
        ctx.fillText(s, x, y);
    };
    let x = cx - w / 2;
    for (const m of morceaux) {
        if (m.texte !== undefined) {
            ctx.font = police(t);
            ecrire(m.texte, x, cy, 'left');
            x += ctx.measureText(m.texte).width;
            continue;
        }
        const tf = t * ETAGE;
        ctx.font = police(tf);
        const largeur = Math.max(ctx.measureText(m.haut).width, ctx.measureText(m.bas).width) + t * 0.34;
        const milieu = x + largeur / 2;
        ecrire(m.haut, milieu, cy - tf * 0.62, 'center');
        ecrire(m.bas, milieu, cy + tf * 0.68, 'center');
        const trait = Math.max(2, t * 0.09);
        const x0 = x + t * 0.08, lt = largeur - t * 0.16;
        if (o.contour) {
            ctx.fillStyle = o.contour;
            const e = (o.epaisseur || 5) / 2;
            ctx.fillRect(x0 - e, cy - trait / 2 - e, lt + 2 * e, trait + 2 * e);
        }
        ctx.fillStyle = o.remplissage || '#1f2937';
        ctx.fillRect(x0, cy - trait / 2, lt, trait);
        x += largeur;
    }
    ctx.restore();
    return w;
}
