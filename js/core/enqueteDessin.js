// LES DESSINS DE L'ENQUÊTE — le plan en volume, les meubles, les visages.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// REFAIT LE 13 DÉCEMBRE. Rémy, devant la maquette tirée des photos du livre :
// « améliore les graphismes », puis « donne un peu un effet de volume ».
//
// LE VOLUME, SANS TROIS DIMENSIONS. On regarde le plan d'en haut, un peu de
// face : chaque meuble et chaque mur a un DESSUS clair et, juste en dessous,
// sa FACE avant, plus sombre, de la hauteur de l'objet ; il pose son OMBRE
// floue sur le sol, en bas à droite. Une armoire a une face haute, un tapis
// n'en a pas. C'est l'artifice des plans d'architecte et des jeux de société :
// l'œil lit une hauteur, et l'on garde une vue de dessus, la seule où une
// rangée et une colonne se voient d'un coup d'œil.
//
// UNE SEULE IMAGE POUR TOUT LE PLAN, et non une image par case : un mur passe
// d'une case à l'autre, une ombre aussi, et l'on ne peut pas les couper aux
// bords d'une case sans que cela se voie. L'écran pose par-dessus une grille de
// boutons transparents pour les clics.
//
// POURQUOI CE FICHIER NE CONNAÎT NI LE DOM NI LE JEU : il ne rend que des
// chaînes. L'épreuve compte, sans navigateur, qu'un sol existe pour chaque
// pièce, un dessin pour chaque meuble, un visage pour chaque prénom, et que
// deux pièces voisines n'ont jamais le même sol.

import { MEUBLES, estBloquee } from './enquete.js';

/** Une case vaut 100 unités ; la marge porte le mur extérieur et sa face. */
export const U = 100;
export const MARGE = 18;

/** Un hexadécimal assombri (t entre 0 et 1). */
function sombre(hex, t) {
    const v = parseInt(hex.slice(1), 16);
    const f = (x) => Math.round(x * (1 - t)).toString(16).padStart(2, '0');
    return '#' + f(v >> 16) + f((v >> 8) & 255) + f(v & 255);
}

// ────────────────────────────────────────────────────────────── LES SOLS ────
//
// Une matière par pièce, nommée par le LIEU et non par la scène : la cour est
// en herbe partout où elle apparaît. Un motif en `<pattern>`, posé une fois.

const MOTIFS = {
    // DES SOLS PRESQUE UNIS, 14 DÉCEMBRE. Rémy : « les dessins ne sont pas très
    // clairs et un peu brouillons ». Damier, hachures, lames, carreaux et
    // semis de points couraient sous chaque case : ils se battaient avec la
    // GRILLE, qui porte pourtant tout le jeu (une personne par rangée, une par
    // colonne). Une pièce se reconnaît maintenant à sa COULEUR, franche, et
    // l'herbe garde quelques touffes, assez rares pour ne rien brouiller.
    herbe: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#bcdf93"/>'
        + '<path d="M22 30 q-2 -4 -4 -6 M22 30 q0 -5 .6 -8 M22 30 q2 -4 4 -5" stroke="#9ccb70" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
        + '<path d="M70 64 q-2 -4 -4 -6 M70 64 q0 -5 .6 -8 M70 64 q2 -4 4 -5" stroke="#9ccb70" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
        + '<path d="M40 86 q-2 -4 -4 -6 M40 86 q0 -5 .6 -8 M40 86 q2 -4 4 -5" stroke="#9ccb70" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
        + '</pattern>',
    beton: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#dde1e6"/>'
        + '</pattern>',
    parquet: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#e9b57e"/>'
        + '</pattern>',
    // LES LAMES PASSENT AU ROSE : en ocre clair, la salle de spectacle et la
    // salle de musique, voisines, étaient deux oranges qu'on confondait.
    lames: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#f4d0c6"/>'
        + '</pattern>',
    carrelage: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#f5e3a6"/>'
        + '</pattern>',
    carreauxBleus: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#d3e9f3"/>'
        + '</pattern>',
    moquette: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#ccd5f1"/>'
        + '</pattern>',
    lino: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#ead8f2"/>'
        + '</pattern>',
    terre: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#d9b68c"/>'
        + '</pattern>',
    dalles: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#ebe6dc"/>'
        + '</pattern>',
    sable: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#f4e0ab"/></pattern>',
    neige: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#f2f6fb"/></pattern>',
    paille: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#ecd48c"/></pattern>',
    paves: (id) => `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse">`
        + '<rect width="100" height="100" fill="#c9c3ba"/></pattern>',
};

/** Le sol de chaque lieu du catalogue. */
export const SOLS = {
    'la cour': 'herbe', 'le jardin': 'herbe', 'le préau': 'beton', 'le potager': 'terre',
    'le hall': 'dalles', 'le couloir': 'dalles', 'la salle de sciences': 'carreauxBleus',
    'la réserve': 'beton', 'le bureau': 'lames', 'le CDI': 'moquette',
    'le réfectoire': 'carrelage', 'la cuisine': 'carreauxBleus', 'le gymnase': 'parquet',
    'les vestiaires': 'beton', 'la salle de musique': 'parquet', 'le foyer': 'lino',
    'la salle de spectacle': 'lames', 'la serre': 'carreauxBleus',
    "la salle d'arts plastiques": 'carrelage', "l'infirmerie": 'carreauxBleus',
    'la salle polyvalente': 'lames',
    'la plage': 'sable', 'le ponton': 'terre', 'la cabane': 'parquet',
    'la grande salle': 'dalles', 'la galerie': 'parquet', 'la boutique': 'moquette',
    'la piste': 'neige', 'le chalet': 'parquet', 'le local à skis': 'beton',
    'la cour de la ferme': 'terre', "l'étable": 'paille', 'le pré': 'herbe',
    'la place': 'paves', 'la salle chauffée': 'lames', 'le coin des lutins': 'moquette',
    'la salle informatique': 'carreauxBleus', "l'atelier": 'beton', 'le bureau du prof': 'lames',
    'la cour': 'herbe', 'le jardin': 'herbe', 'le préau': 'beton', 'le potager': 'terre',
    'le hall': 'dalles', 'le couloir': 'dalles', 'la salle de sciences': 'carreauxBleus',
    'la réserve': 'beton', 'le bureau': 'lames', 'le CDI': 'moquette',
    'le réfectoire': 'carrelage', 'la cuisine': 'carreauxBleus', 'le gymnase': 'parquet',
    'les vestiaires': 'beton', 'la salle de musique': 'parquet', 'le foyer': 'lino',
    'la salle de spectacle': 'lames', 'la serre': 'carreauxBleus',
    "la salle d'arts plastiques": 'carrelage', "l'infirmerie": 'carreauxBleus',
    'la salle polyvalente': 'lames'
};

/** Une couleur pleine qui rappelle le sol — pour la pastille d'une carte. */
export const TEINTES = {
    herbe: '#bcdf93', beton: '#dde1e6', parquet: '#e9b57e', lames: '#f4d0c6',
    carrelage: '#f5e3a6', carreauxBleus: '#d3e9f3', moquette: '#ccd5f1', lino: '#ead8f2',
    terre: '#d9b68c', dalles: '#ebe6dc', sable: '#f4e0ab', neige: '#f2f6fb', paille: '#ecd48c', paves: '#c9c3ba'
};

export function teinteDuLieu(nom) {
    return TEINTES[SOLS[nom]] || '#e9eef5';
}

// ─────────────────────────────────────────────────────────────── LE RELIEF ──
//
// Un meuble est une liste de formes vues de DESSUS ; `relief` leur donne une
// ombre portée, une face avant de hauteur `z`, puis le dessus. Les DÉTAILS
// (le grain du bois, les touches du piano) se posent sur le dessus, à plat.

const R = (x, y, w, h, fill, rx = 4) => ({ t: 'rect', a: `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"`, fill });
const C = (cx, cy, r, fill) => ({ t: 'circle', a: `cx="${cx}" cy="${cy}" r="${r}"`, fill });
const E = (cx, cy, rx, ry, fill) => ({ t: 'ellipse', a: `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, fill });
const P = (d, fill) => ({ t: 'path', a: `d="${d}"`, fill });

function relief(formes, z, details = '') {
    const tracer = (f, fill, trait) => `<${f.t} ${f.a} fill="${fill}"`
        + (trait ? ` stroke="${trait}" stroke-width="1.6" stroke-linejoin="round"` : '') + '/>';
    // UNE OMBRE COURTE ET PÂLE : longue et décalée vers la droite, elle
    // débordait sur la case voisine et salissait le plan.
    const ombre = `<g transform="translate(${(z * 0.2 + 1.5).toFixed(1)} ${(z * 0.45 + 2).toFixed(1)})"`
        + ' opacity=".18" filter="url(#eqFlou)">'
        + formes.map(f => tracer(f, '#3a2717')).join('') + '</g>';
    const face = z > 0 ? `<g transform="translate(0 ${z})">`
        + formes.map(f => tracer(f, sombre(f.fill, 0.3), sombre(f.fill, 0.55))).join('') + '</g>' : '';
    const dessus = formes.map(f => tracer(f, f.fill, sombre(f.fill, 0.45))).join('');
    return ombre + face + dessus + details;
}

/**
 * LES MEUBLES. Chacun reçoit la largeur et la hauteur de sa boîte (100 pour
 * une case, 200 pour deux) et dessine en coordonnées locales. On laisse en bas
 * de la boîte la place de la face avant.
 */
const DESSINS = {
    // L'ARBRE, REFAIT LE 13 DÉCEMBRE. Rémy : « l'arbre est caché sous le
    // buisson ». Les deux étaient trois ronds verts ; on ne distinguait pas
    // l'un de l'autre. L'arbre a maintenant un TRONC visible, une couronne
    // haute, ombrée du coin clair au coin sombre, et une grande ombre portée
    // loin sur le sol — c'est elle qui dit qu'il est haut. Le buisson reste
    // bas, plus large que haut, plus sombre, et fleuri.
    arbre: (w, h) => {
        const x = w / 2, y = h / 2;
        return `<ellipse cx="${x + 14}" cy="${y + 26}" rx="34" ry="15" fill="#2b1d10" opacity=".28" filter="url(#eqFlou)"/>`
            + `<ellipse cx="${x}" cy="${y + 33}" rx="9" ry="3.5" fill="#4b3420" opacity=".5"/>`
            + `<path d="M${x - 6} ${y + 34} L${x - 4} ${y + 10} H${x + 4} L${x + 6} ${y + 34} Z" fill="#8a5c34" stroke="#5a3a1e" stroke-width="1.6"/>`
            + `<path d="M${x + 1} ${y + 32} L${x + 2} ${y + 12} H${x + 4} L${x + 6} ${y + 34} Z" fill="#6b4425"/>`
            // LA COURONNE RESTE DANS SA CASE : elle montait jusqu'au bord
            // supérieur, et dans un coin du plan la haie, dessinée par-dessus,
            // la mangeait — c'est l'arbre « caché sous le buisson » de la
            // capture de Rémy. Le haut de la couronne est à 38 du centre ; le
            // mur ou la haie commence à 42.
            + `<g stroke="#3d7a2c" stroke-width="1.8">`
            + `<circle cx="${x - 15}" cy="${y - 6}" r="15" fill="url(#eqFeuillage)"/>`
            + `<circle cx="${x + 15}" cy="${y - 6}" r="15" fill="url(#eqFeuillage)"/>`
            + `<circle cx="${x}" cy="${y + 1}" r="15" fill="url(#eqFeuillage)"/>`
            + `<circle cx="${x}" cy="${y - 19}" r="18" fill="url(#eqFeuillage)"/></g>`
            + `<circle cx="${x - 6}" cy="${y - 26}" r="6" fill="#a6db7f" opacity=".85"/>`
            + `<circle cx="${x - 20}" cy="${y - 11}" r="4" fill="#a6db7f" opacity=".7"/>`
            + `<circle cx="${x + 9}" cy="${y - 8}" r="2.6" fill="#a6db7f" opacity=".6"/>`;
    },
    buisson: (w, h) => relief([E(w / 2 - 18, h / 2 + 4, 17, 14, '#3f8435'), E(w / 2 + 18, h / 2 + 4, 17, 14, '#3f8435'),
        E(w / 2, h / 2 - 2, 20, 16, '#4c943f')], 6,
        [[-24, 2], [-6, -8], [10, 0], [26, 6], [-14, 10], [4, 10]].map(([dx, dy], i) =>
            `<circle cx="${w / 2 + dx}" cy="${h / 2 + dy}" r="2.6" fill="${i % 2 ? '#fff4f8' : '#f39ac0'}"/>`).join('')),
    fontaine: (w, h) => relief([C(w / 2, h / 2 - 4, 32, '#cfd6dc')], 12,
        `<circle cx="${w / 2}" cy="${h / 2 - 4}" r="23" fill="#7cc7ea"/>`
        + `<circle cx="${w / 2}" cy="${h / 2 - 4}" r="6" fill="#e9eef2" stroke="#9aa7b2" stroke-width="1.5"/>`
        + `<path d="M${w / 2 - 12} ${h / 2 - 12} q4 -3 8 0" stroke="#fff" stroke-width="2" fill="none"/>`),
    poteau: (w, h) => relief([R(w / 2 - 13, h / 2 - 22, 26, 26, '#cdd1d6', 3)], 20),
    plante: (w, h) => relief([P(`M${w / 2 - 16} ${h / 2 - 2} h32 l-5 26 h-22 z`, '#d1784c')], 8)
        + relief([C(w / 2 - 12, h / 2 - 12, 13, '#4fa25a'), C(w / 2 + 12, h / 2 - 12, 13, '#4fa25a'),
            C(w / 2, h / 2 - 24, 15, '#62b86b')], 5),
    table: (w, h) => relief([R(12, 14, w - 24, h - 42, '#c78d55', 6)], 12,
        `<path d="M24 ${h / 2 - 10} H${w - 24} M30 ${h / 2 + 4} H${w - 40}" stroke="#b07740" stroke-width="2" opacity=".7"/>`),
    paillasse: (w, h) => relief([R(8, 12, w - 16, h - 40, '#eef2f5', 5)], 16,
        `<rect x="${w / 2 - 16}" y="22" width="32" height="22" rx="4" fill="#a9bfcf" stroke="#7d97aa" stroke-width="1.5"/>`
        + `<path d="M${w / 2} 22 v-6" stroke="#7d97aa" stroke-width="3"/>`
        + `<circle cx="28" cy="${h / 2 - 2}" r="6" fill="#f2b84b"/><circle cx="${w - 28}" cy="${h / 2 - 2}" r="6" fill="#7ac36a"/>`),
    armoire: (w, h) => relief([R(12, 8, w - 24, 46, '#a9774b', 4)], 30,
        `<path d="M${w / 2} 12 v38" stroke="#7d5432" stroke-width="2"/>`
        + `<circle cx="${w / 2 - 6}" cy="31" r="2.5" fill="#f3d59b"/><circle cx="${w / 2 + 6}" cy="31" r="2.5" fill="#f3d59b"/>`),
    carton: (w, h) => relief([R(w / 2 - 30, h / 2 - 32, 60, 46, '#d8ad72', 2)], 18,
        `<path d="M${w / 2} ${h / 2 - 32} v46" stroke="#f3e0b8" stroke-width="7"/>`),
    casier: (w, h) => relief([R(10, 10, w - 20, 40, '#7aa7cc', 3)], 30,
        `<path d="M${w / 2 - 13} 12 v36 M${w / 2 + 13} 12 v36" stroke="#55809f" stroke-width="2"/>`
        + `<path d="M${w / 2 - 33} 20 h10 M${w / 2 - 6} 20 h12 M${w / 2 + 22} 20 h10" stroke="#55809f" stroke-width="2"/>`),
    bureau: (w, h) => relief([R(10, 14, w - 20, h - 46, '#b98653', 5)], 13,
        `<rect x="${w / 2 - 22}" y="22" width="26" height="18" rx="2" fill="#fafafa" stroke="#c5ccd3" stroke-width="1.5"/>`
        + `<rect x="${w / 2 + 10}" y="20" width="14" height="22" rx="2" fill="#3c4a5a"/>`),
    etagere: (w, h) => relief([R(8, 10, w - 16, 34, '#b17b49', 3)], 32,
        [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${14 + i * ((w - 28) / 7)}" y="14" width="${(w - 28) / 7 - 2}" height="26"`
            + ` rx="1.5" fill="${['#e05252', '#4f8fd6', '#f2b84b', '#5fb36f', '#a46bd6', '#ef8a3c', '#3fb3b0'][i]}"/>`).join('')),
    four: (w, h) => relief([R(14, 10, w - 28, h - 40, '#d9dee3', 5)], 20,
        [[0.35, 0.33], [0.65, 0.33], [0.35, 0.62], [0.65, 0.62]].map(([a, b]) =>
            `<circle cx="${w * a}" cy="${10 + (h - 40) * b}" r="9" fill="#3a3f46"/>`
            + `<circle cx="${w * a}" cy="${10 + (h - 40) * b}" r="4" fill="#ef6b3a"/>`).join('')),
    frigo: (w, h) => relief([R(w / 2 - 30, 8, 60, 50, '#f1f5f8', 6)], 34,
        `<path d="M${w / 2 + 20} 18 v26" stroke="#9aa7b2" stroke-width="3" stroke-linecap="round"/>`),
    distributeur: (w, h) => relief([R(w / 2 - 22, h / 2 - 16, 44, 34, '#e9eef2', 5)], 18,
        `<circle cx="${w / 2}" cy="${h / 2 - 1}" r="13" fill="#8fd3f4" stroke="#4aa3cf" stroke-width="2"/>`),
    cage: (w, h) => relief([R(10, 16, w - 20, 30, '#e6e9ec', 3)], 12,
        `<path d="M14 20 H${w - 14} M14 30 H${w - 14} M14 40 H${w - 14}` + [...Array(8).keys()].map(i =>
            ` M${14 + i * (w - 28) / 7} 18 V44`).join('') + '" stroke="#b9c1c9" stroke-width="1.2"/>'
        + `<path d="M12 46 V16 H${w - 12} V46" stroke="#e05252" stroke-width="5" fill="none" stroke-linejoin="round"/>`),
    piano: (w, h) => relief([R(10, 8, w - 20, h - 36, '#2e2a35', 6)], 20,
        `<rect x="18" y="${h - 46}" width="${w - 36}" height="14" fill="#fbfbf8" stroke="#555" stroke-width="1"/>`
        + [...Array(Math.floor((w - 40) / 12)).keys()].filter(i => i % 7 !== 2 && i % 7 !== 6).map(i =>
            `<rect x="${24 + i * 12}" y="${h - 46}" width="6" height="8" fill="#222"/>`).join('')),
    batterie: (w, h) => relief([C(w / 2, h / 2 - 2, 22, '#d64f4f'), C(w / 2 - 28, h / 2 - 16, 12, '#ece4d6'),
        C(w / 2 + 28, h / 2 - 16, 12, '#ece4d6')], 10,
        `<circle cx="${w / 2}" cy="${h / 2 - 2}" r="14" fill="#f4ede1"/>`
        + `<ellipse cx="${w / 2 + 30}" cy="${h / 2 + 18}" rx="13" ry="6" fill="#e8c35a" stroke="#b8902e" stroke-width="1.5"/>`),
    babyfoot: (w, h) => relief([R(12, 12, w - 24, h - 42, '#6b4a2b', 4)], 16,
        `<rect x="18" y="18" width="${w - 36}" height="${h - 54}" fill="#3b9a5d"/>`
        + [0.3, 0.5, 0.7].map(a => `<path d="M8 ${12 + (h - 42) * a} H${w - 8}" stroke="#c9ced3" stroke-width="2.5"/>`).join('')),
    chevalet: (w, h) => `<path d="M${w / 2 - 22} ${h - 18} L${w / 2} 14 L${w / 2 + 22} ${h - 18}" stroke="#8a5b34"`
        + ' stroke-width="4" fill="none" stroke-linecap="round"/>'
        + relief([R(w / 2 - 26, 18, 52, 40, '#fdfcf8', 2)], 5,
            `<circle cx="${w / 2 - 8}" cy="34" r="8" fill="#f2b84b"/><path d="M${w / 2 - 20} 52 q14 -16 40 -6" stroke="#4f8fd6" stroke-width="4" fill="none"/>`),
    bac: (w, h) => relief([R(12, 10, w - 24, h - 38, '#8b5b36', 4)], 13,
        `<rect x="19" y="17" width="${w - 38}" height="${h - 52}" rx="2" fill="#6c4a2e"/>`
        + [0.3, 0.5, 0.7].map(a => `<circle cx="${w * a}" cy="${h / 2 - 8}" r="5" fill="#6fbf5a"/>`).join('')),
    banc: (w, h) => relief([R(8, h / 2 - 20, w - 16, 14, '#c58a49', 3), R(8, h / 2 - 3, w - 16, 14, '#b47a3b', 3)], 7),
    marelle: (w, h) => `<g stroke="#fff" stroke-width="3" fill="rgba(255,255,255,.18)" opacity=".95">`
        + `<rect x="${w / 2 - 15}" y="${h - 34}" width="30" height="24"/>`
        + `<rect x="${w / 2 - 30}" y="${h - 58}" width="30" height="24"/><rect x="${w / 2}" y="${h - 58}" width="30" height="24"/>`
        + `<rect x="${w / 2 - 15}" y="${h - 82}" width="30" height="24"/></g>`
        + `<text x="${w / 2}" y="${h - 16}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="system-ui">1</text>`
        + `<text x="${w / 2}" y="${h - 64}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="system-ui">4</text>`,
    pouf: (w, h) => relief([C(w / 2, h / 2 - 4, 25, '#e8708b')], 10,
        `<ellipse cx="${w / 2 - 8}" cy="${h / 2 - 13}" rx="9" ry="5" fill="#f6a8ba"/>`),
    chaise: (w, h) => relief([R(w / 2 - 20, h / 2 - 14, 40, 34, '#4f8fc1', 5)], 8)
        + relief([R(w / 2 - 20, h / 2 - 30, 40, 9, '#3f78a6', 3)], 18),
    tabouret: (w, h) => relief([C(w / 2, h / 2 - 4, 17, '#e3a24b')], 12),
    escabeau: (w, h) => relief([R(w / 2 - 18, 12, 36, h - 42, '#c9d1d8', 3)], 10,
        `<path d="M${w / 2 - 14} 30 h28 M${w / 2 - 14} 46 h28" stroke="#8d99a5" stroke-width="3"/>`),
    canape: (w, h) => (w >= h
        ? relief([R(10, 22, w - 20, h - 52, '#6f90d8', 8)], 10)
        + relief([R(10, 8, w - 20, 16, '#5a7cc4', 6), R(6, 14, 16, h - 44, '#5a7cc4', 6),
            R(w - 22, 14, 16, h - 44, '#5a7cc4', 6)], 18)
        : relief([R(22, 10, w - 52, h - 30, '#6f90d8', 8)], 10)
        + relief([R(8, 10, 16, h - 30, '#5a7cc4', 6)], 18)),
    tapis: (w, h) => relief([R(10, 10, w - 20, h - 22, '#d96d4b', 6)], 2,
        `<rect x="18" y="18" width="${w - 36}" height="${h - 38}" rx="4" fill="none" stroke="#f3c26b" stroke-width="3" stroke-dasharray="7 5"/>`),
    tapisGym: (w, h) => relief([R(8, 12, w - 16, h - 28, '#3f80d9', 5)], 5,
        (w >= h ? `<path d="M${w / 2} 14 V${h - 18}" stroke="#2f62ad" stroke-width="2"/>`
            : `<path d="M10 ${h / 2} H${w - 10}" stroke="#2f62ad" stroke-width="2"/>`)),
    estrade: (w, h) => relief([R(6, 8, w - 12, h - 24, '#a86d3f', 3)], 11,
        [...Array(Math.floor((w - 12) / 22)).keys()].map(i =>
            `<path d="M${6 + (i + 1) * 22} 10 V${h - 18}" stroke="#8d5a32" stroke-width="1.4"/>`).join('')),
    lit: (w, h) => relief([R(12, 8, w - 24, h - 26, '#f3f5f8', 6)], 11,
        `<rect x="20" y="14" width="${w - 40}" height="22" rx="7" fill="#ffffff" stroke="#c9d1da" stroke-width="1.5"/>`
        + `<rect x="14" y="${h * 0.38}" width="${w - 28}" height="${h * 0.62 - 20}" rx="5" fill="#8fc3e9"/>`),
    parasol: (w, h) => `<ellipse cx="${w / 2 + 12}" cy="${h / 2 + 22}" rx="30" ry="12" fill="#2b1d10" opacity=".25" filter="url(#eqFlou)"/>`
        + `<path d="M${w / 2} ${h / 2} V${h / 2 + 30}" stroke="#8a6a44" stroke-width="3"/>`
        + [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a1 = k * Math.PI / 4, a2 = (k + 1) * Math.PI / 4, R = 32;
            return `<path d="M${w / 2} ${h / 2 - 6} L${w / 2 + R * Math.cos(a1)} ${h / 2 - 6 + R * Math.sin(a1)} A${R} ${R} 0 0 1 ${w / 2 + R * Math.cos(a2)} ${h / 2 - 6 + R * Math.sin(a2)} Z" fill="${k % 2 ? '#fff' : '#ef4444'}" stroke="#b91c1c" stroke-width="1"/>`; }).join('')
        + `<circle cx="${w / 2}" cy="${h / 2 - 6}" r="3" fill="#7c2d12"/>`,
    serviette: (w, h) => relief([R(22, 14, w - 44, h - 30, '#38bdf8', 3)], 1,
        `<path d="M24 26 H${w - 24} M24 40 H${w - 24} M24 54 H${w - 24}" stroke="#fef08a" stroke-width="5"/>`),
    chateau: (w, h) => relief([R(w / 2 - 26, h / 2 - 8, 52, 26, '#e3c27a', 2), R(w / 2 - 26, h / 2 - 24, 14, 18, '#e3c27a', 1),
        R(w / 2 + 12, h / 2 - 24, 14, 18, '#e3c27a', 1), R(w / 2 - 8, h / 2 - 30, 16, 24, '#ebcd8a', 1)], 8,
        `<path d="M${w / 2} ${h / 2 - 30} v-10 l8 4 -8 4" fill="#ef4444" stroke="#7c2d12" stroke-width="1"/>`),
    transat: (w, h) => relief([R(w / 2 - 20, 18, 40, 22, '#f97316', 4)], 14)
        + relief([R(w / 2 - 20, 42, 40, 30, '#fdba74', 4)], 6, `<path d="M${w / 2 - 20} 52 H${w / 2 + 20} M${w / 2 - 20} 62 H${w / 2 + 20}" stroke="#ea580c" stroke-width="2"/>`),
    glaciere: (w, h) => relief([R(w / 2 - 22, h / 2 - 16, 44, 30, '#2563eb', 5)], 16,
        `<rect x="${w / 2 - 22}" y="${h / 2 - 16}" width="44" height="10" rx="4" fill="#f8fafc"/>`),
    statue: (w, h) => relief([R(w / 2 - 20, h / 2 + 4, 40, 22, '#d6d3d1', 2)], 8)
        + relief([C(w / 2, h / 2 - 10, 14, '#e7e5e4'), E(w / 2, h / 2 - 30, 8, 9, '#f5f5f4')], 16),
    vitrine: (w, h) => relief([R(12, 14, w - 24, h - 44, '#a78b6d', 3)], 22,
        `<rect x="18" y="20" width="${w - 36}" height="${h - 56}" fill="#cfeaf7" opacity=".85"/>`
        + `<circle cx="${w / 2 - 12}" cy="${h / 2 - 10}" r="7" fill="#f59e0b"/><rect x="${w / 2 + 2}" y="${h / 2 - 16}" width="12" height="12" fill="#a855f7"/>`
        + `<path d="M22 24 l14 -2" stroke="#fff" stroke-width="2"/>`),
    maquette: (w, h) => relief([R(14, 18, w - 28, h - 44, '#e7e5e4', 3)], 10,
        `<path d="M${w / 2 - 22} ${h / 2 + 4} l10 -18 l10 18 z M${w / 2 + 2} ${h / 2 + 4} h20 v-14 h-20 z" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>`),
    sapin: (w, h) => `<ellipse cx="${w / 2 + 12}" cy="${h / 2 + 26}" rx="26" ry="11" fill="#2b1d10" opacity=".28" filter="url(#eqFlou)"/>`
        + `<rect x="${w / 2 - 4}" y="${h / 2 + 18}" width="8" height="14" fill="#7a5230"/>`
        + `<path d="M${w / 2} ${h / 2 - 38} L${w / 2 + 24} ${h / 2 - 4} H${w / 2 - 24} Z M${w / 2} ${h / 2 - 24} L${w / 2 + 30} ${h / 2 + 20} H${w / 2 - 30} Z" fill="#166534" stroke="#14532d" stroke-width="1.5"/>`
        + `<path d="M${w / 2 - 6} ${h / 2 - 28} L${w / 2} ${h / 2 - 38} L${w / 2 + 6} ${h / 2 - 28}" fill="#fff" opacity=".85"/>`,
    bonhomme: (w, h) => relief([C(w / 2, h / 2 + 8, 20, '#f8fafc'), C(w / 2, h / 2 - 18, 13, '#ffffff')], 6,
        `<circle cx="${w / 2 - 4}" cy="${h / 2 - 20}" r="1.8" fill="#1f2937"/><circle cx="${w / 2 + 4}" cy="${h / 2 - 20}" r="1.8" fill="#1f2937"/>`
        + `<path d="M${w / 2} ${h / 2 - 16} l9 2 -9 2z" fill="#f97316"/><path d="M${w / 2 - 13} ${h / 2 - 8} h26" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>`),
    luge: (w, h) => relief([R(w / 2 - 16, 16, 32, h - 40, '#b45309', 6)], 6,
        `<path d="M${w / 2 - 20} 14 V${h - 20} M${w / 2 + 20} 14 V${h - 20}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`
        + `<path d="M${w / 2 - 16} 30 H${w / 2 + 16} M${w / 2 - 16} 46 H${w / 2 + 16}" stroke="#92400e" stroke-width="2"/>`),
    cheminee: (w, h) => relief([R(12, 8, w - 24, 46, '#9f4b36', 3)], 26,
        `<rect x="${w / 2 - 18}" y="22" width="36" height="28" fill="#1f1210"/><path d="M${w / 2 - 10} 48 q10 -26 20 0 z" fill="#f97316"/><path d="M${w / 2 - 5} 48 q5 -14 10 0z" fill="#fde047"/>`),
    skis: (w, h) => relief([R(12, 14, w - 24, 14, '#78716c', 2)], 22,
        [0, 1, 2, 3].map(k => `<rect x="${20 + k * 16}" y="10" width="7" height="32" rx="3" fill="${['#ef4444', '#2563eb', '#16a34a', '#f59e0b'][k]}"/>`).join('')),
    foin: (w, h) => relief([R(14, 16, w - 28, h - 40, '#e2b34a', 8)], 12,
        `<path d="M24 28 H${w - 24} M24 40 H${w - 24} M24 52 H${w - 24}" stroke="#b4882c" stroke-width="2"/><path d="M${w / 2} 16 V${h - 24}" stroke="#7c2d12" stroke-width="2"/>`),
    tracteur: (w, h) => relief([R(w * 0.18, h / 2 - 22, w * 0.5, 40, '#dc2626', 6), R(w * 0.62, h / 2 - 14, w * 0.2, 26, '#b91c1c', 4)], 14,
        `<rect x="${w * 0.26}" y="${h / 2 - 16}" width="${w * 0.22}" height="20" rx="3" fill="#bae6fd"/>`)
        + relief([C(w * 0.26, h / 2 + 22, 14, '#1f2937'), C(w * 0.7, h / 2 + 24, 10, '#1f2937')], 4),
    abreuvoir: (w, h) => relief([R(14, h / 2 - 16, w - 28, 30, '#78716c', 6)], 12,
        `<rect x="20" y="${h / 2 - 11}" width="${w - 40}" height="20" rx="4" fill="#60a5fa"/>`),
    poulailler: (w, h) => relief([R(16, 22, w - 32, h - 46, '#a16207', 2)], 22,
        `<path d="M10 24 L${w / 2} 6 L${w - 10} 24 Z" fill="#7c2d12"/><circle cx="${w / 2}" cy="${h / 2 + 2}" r="7" fill="#1c1917"/>`),
    brouette: (w, h) => relief([P(`M${w / 2 - 24} ${h / 2 - 14} H${w / 2 + 18} L${w / 2 + 10} ${h / 2 + 10} H${w / 2 - 18} Z`, '#16a34a')], 10,
        `<path d="M${w / 2 - 24} ${h / 2 - 14} l-10 -8 M${w / 2 - 18} ${h / 2 + 10} l-14 4" stroke="#7a5230" stroke-width="3"/><circle cx="${w / 2 + 16}" cy="${h / 2 + 18}" r="6" fill="#1f2937"/>`),
    stand: (w, h) => relief([R(10, 20, w - 20, h - 46, '#b45309', 2)], 20,
        `<path d="M6 24 L${w / 2} 4 L${w - 6} 24 Z" fill="#fff" stroke="#dc2626" stroke-width="2"/>`
        + `<path d="M14 26 H${w - 14}" stroke="#dc2626" stroke-width="5" stroke-dasharray="8 6"/><circle cx="${w / 2 - 12}" cy="${h / 2 + 4}" r="5" fill="#fde047"/><circle cx="${w / 2 + 10}" cy="${h / 2 + 6}" r="5" fill="#f87171"/>`),
    manege: (w, h) => relief([C(w / 2, h / 2, 34, '#fde68a')], 10,
        [0, 1, 2, 3, 4, 5].map(k => `<circle cx="${w / 2 + 24 * Math.cos(k * Math.PI / 3)}" cy="${h / 2 + 24 * Math.sin(k * Math.PI / 3)}" r="5" fill="${['#ef4444', '#3b82f6', '#22c55e'][k % 3]}"/>`).join('')
        + `<circle cx="${w / 2}" cy="${h / 2}" r="9" fill="#dc2626"/>`),
    brasero: (w, h) => relief([C(w / 2, h / 2 + 2, 18, '#44403c')], 14,
        `<circle cx="${w / 2}" cy="${h / 2 + 2}" r="12" fill="#f97316"/><circle cx="${w / 2 - 3}" cy="${h / 2}" r="6" fill="#fde047"/>`),
    ordinateur: (w, h) => relief([R(12, 22, w - 24, h - 48, '#cbd5e1', 4)], 12,
        `<rect x="${w / 2 - 18}" y="16" width="36" height="24" rx="2" fill="#1e293b" stroke="#64748b" stroke-width="2"/><rect x="${w / 2 - 14}" y="20" width="28" height="16" fill="#38bdf8"/>`
        + `<rect x="${w / 2 - 16}" y="${h - 46}" width="32" height="8" rx="2" fill="#475569"/>`),
    imprimante: (w, h) => relief([R(w / 2 - 26, 14, 52, 50, '#334155', 3)], 20,
        `<rect x="${w / 2 - 20}" y="20" width="40" height="38" fill="#0f172a"/><path d="M${w / 2 - 8} 50 h16 l-4 -10 h-8z" fill="#f472b6"/><path d="M${w / 2 - 20} 30 H${w / 2 + 20}" stroke="#94a3b8" stroke-width="2"/>`),
    etabli: (w, h) => relief([R(8, 16, w - 16, h - 42, '#c08a52', 3)], 14,
        `<rect x="22" y="26" width="28" height="8" rx="2" fill="#64748b"/><circle cx="${w - 40}" cy="${h / 2 - 4}" r="8" fill="#f59e0b"/><path d="M${w / 2} 24 l18 14" stroke="#475569" stroke-width="4" stroke-linecap="round"/>`),
};

export const MEUBLES_DESSINES = Object.keys(DESSINS);

/** Un meuble seul, dans un carré — pour la carte d'un indice. */
export function meubleSvg(type, taille = 40) {
    const d = DESSINS[type];
    if (!d) return '';
    return `<svg viewBox="-6 -6 112 116" width="${taille}" height="${taille}" role="img"`
        + ` aria-label="${(MEUBLES[type] || {}).un || type}">${FILTRE}`
        // LA MARELLE EST PEINTE EN BLANC SUR LE SOL : sans son herbe, la carte
        // montrait un carré vide.
        + (type === 'marelle' ? '<rect x="-6" y="-6" width="112" height="116" rx="14" fill="#9fcf78"/>' : '')
        + `${d(100, 100)}</svg>`;
}

/** Une fenêtre, pour la carte « devant une fenêtre ». */
export function fenetreSvg(taille = 40) {
    return `<svg viewBox="0 0 40 40" width="${taille}" height="${taille}" role="img" aria-label="une fenêtre">`
        + '<rect x="4" y="5" width="32" height="30" rx="3" fill="#f5efe4" stroke="#6d5c48" stroke-width="2"/>'
        + '<rect x="8" y="9" width="24" height="22" fill="#bfe6f7"/>'
        + '<path d="M20 9 V31 M8 20 H32" stroke="#fff" stroke-width="2.5"/>'
        + '<path d="M11 13 l6 -2" stroke="#fff" stroke-width="2" opacity=".8"/></svg>';
}

const FILTRE = '<defs><filter id="eqFlou" x="-30%" y="-30%" width="160%" height="160%">'
    + '<feGaussianBlur stdDeviation="1.6"/></filter>'
    // LE FEUILLAGE : clair en haut à gauche, sombre en bas à droite — la même
    // lumière que celle qui pose les ombres.
    + '<radialGradient id="eqFeuillage" cx="35%" cy="30%" r="75%">'
    + '<stop offset="0" stop-color="#8fd06a"/><stop offset=".55" stop-color="#5fa646"/>'
    + '<stop offset="1" stop-color="#3f7f31"/></radialGradient></defs>';

// ────────────────────────────────────────────────────────────── LE PLAN ─────

/** Les arêtes du plan : entre deux pièces différentes, ou au bord. */
function aretes(scene) {
    const n = scene.taille, out = [];
    const dehors = new Set(scene.dehors || []);
    const genre = (a, b) => (b === null ? (dehors.has(a) ? 'haie' : 'mur')
        : (dehors.has(a) && dehors.has(b) ? 'ligne' : 'mur'));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const L = scene.plan[r][c];
        if (r === 0) out.push({ x1: c, y1: 0, x2: c + 1, y2: 0, genre: genre(L, null), bord: 'n', r, c });
        if (c === 0) out.push({ x1: 0, y1: r, x2: 0, y2: r + 1, genre: genre(L, null), bord: 'o', r, c });
        if (r === n - 1) out.push({ x1: c, y1: n, x2: c + 1, y2: n, genre: genre(L, null), bord: 's', r, c });
        if (c === n - 1) out.push({ x1: n, y1: r, x2: n, y2: r + 1, genre: genre(L, null), bord: 'e', r, c });
        if (c + 1 < n && scene.plan[r][c + 1] !== L) {
            out.push({ x1: c + 1, y1: r, x2: c + 1, y2: r + 1, genre: genre(L, scene.plan[r][c + 1]),
                paire: [L, scene.plan[r][c + 1]].sort().join('') });
        }
        if (r + 1 < n && scene.plan[r + 1][c] !== L) {
            out.push({ x1: c, y1: r + 1, x2: c + 1, y2: r + 1, genre: genre(L, scene.plan[r + 1][c]),
                paire: [L, scene.plan[r + 1][c]].sort().join('') });
        }
    }
    return out;
}

/**
 * LES PORTES : une par paire de pièces voisines, au milieu de leur mur commun.
 *
 * Elles ne jouent aucun rôle dans l'énigme — et c'est voulu : un plan sans
 * porte est une boîte de cases, un plan avec portes est un bâtiment.
 */
export function portesDuPlan(scene) {
    const parPaire = new Map();
    for (const a of aretes(scene)) {
        if (!a.paire || a.genre !== 'mur') continue;
        if (!parPaire.has(a.paire)) parPaire.set(a.paire, []);
        parPaire.get(a.paire).push(a);
    }
    return [...parPaire.values()].map(l => l[Math.floor((l.length - 1) / 2)]);
}

/** Recolle les segments qui se suivent sur la même droite, pour un mur sans couture. */
function recoller(segs) {
    const cle = (s) => (s.y1 === s.y2 ? `h${s.y1}` : `v${s.x1}`);
    const groupes = new Map();
    for (const s of segs) {
        const k = cle(s) + s.genre;
        if (!groupes.has(k)) groupes.set(k, []);
        groupes.get(k).push(s);
    }
    const out = [];
    for (const l of groupes.values()) {
        const horiz = l[0].y1 === l[0].y2;
        l.sort((a, b) => (horiz ? a.x1 - b.x1 : a.y1 - b.y1));
        let cur = { ...l[0] };
        for (const s of l.slice(1)) {
            if (horiz ? s.x1 === cur.x2 : s.y1 === cur.y2) { cur.x2 = s.x2; cur.y2 = s.y2; } else { out.push(cur); cur = { ...s }; }
        }
        out.push(cur);
    }
    return out;
}

/** L'étiquette d'une pièce : la première case sans meuble, en lisant de haut en bas. */
export function caseDeLEtiquette(scene, L) {
    const n = scene.taille;
    const libre = (r, c) => r >= 0 && c >= 0 && r < n && c < n && scene.plan[r][c] === L
        && !scene.meubles.some(x => x.cases.some(([a, b]) => a === r && b === c));
    // UN NOM LONG CHERCHE D'ABORD DEUX CASES LIBRES CÔTE À CÔTE (14 décembre) :
    // posé dans une case seule au bord du plan, « la salle de musique » était
    // écrasé à la moitié de sa largeur ; posé à côté d'un meuble, il le
    // recouvrait.
    if ((scene.lieux[L] || '').length > 12) {
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (libre(r, c) && libre(r, c + 1)) return { r, c };
    }
    let secours = null;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (scene.plan[r][c] !== L) continue;
        if (!secours) secours = { r, c };
        if (libre(r, c)) return { r, c };
    }
    return secours;
}

/**
 * LE PLAN ENTIER, en SVG.
 *
 * @param {object} scene
 * @param {object} [opts]
 * @param {string} [opts.surligner]  la lettre d'une pièce à entourer (celle de l'objet)
 * @param {{r:number,c:number}} [opts.objet]  où dessiner l'objet retrouvé
 * @param {boolean} [opts.papier]  pour la feuille : quadrillage plus marqué
 */
export function planSvg(scene, opts = {}) {
    const n = scene.taille, W = n * U + 2 * MARGE;
    const X = (v) => MARGE + v * U;
    const lettres = [...new Set(scene.plan.join(''))];
    const id = (L) => `eqSol-${scene.id}-${L}`;
    let defs = FILTRE.replace('</defs>', '');
    for (const L of lettres) defs += MOTIFS[SOLS[scene.lieux[L]] || 'dalles'](id(L));
    defs += '</defs>';

    // LES SOLS, case par case.
    let sols = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        sols += `<rect x="${X(c)}" y="${X(r)}" width="${U}" height="${U}" fill="url(#${id(scene.plan[r][c])})"/>`;
    }
    // (LE VOILE SOMBRE LE LONG DES MURS EST RETIRÉ, 14 décembre : il
    // salissait les cases du bord, et c'est le mur, net, qui dit où finit une
    // pièce.)

    // LES MEUBLES, du haut vers le bas : la face d'un meuble passe devant celui de derrière.
    const meubles = scene.meubles.slice().sort((a, b) => Math.max(...a.cases.map(q => q[0]))
        - Math.max(...b.cases.map(q => q[0])))
        .map(x => {
            const rs = x.cases.map(q => q[0]), cs = x.cases.map(q => q[1]);
            const r0 = Math.min(...rs), c0 = Math.min(...cs);
            const w = (Math.max(...cs) - c0 + 1) * U, h = (Math.max(...rs) - r0 + 1) * U;
            // CHAQUE MEUBLE SE RESSERRE DANS SA CASE (14 décembre) : un banc ou
            // une table allaient d'un bord à l'autre, touchaient le mur et la
            // case voisine, et l'on ne voyait plus où s'arrêtait la case. À 86 %
            // de sa boîte, centré, il laisse un liseré de sol tout autour.
            const k = 0.86, dx = X(c0) + w * (1 - k) / 2, dy = X(r0) + h * (1 - k) / 2;
            return `<g transform="translate(${dx} ${dy}) scale(${k})" data-meuble="${x.m}">${DESSINS[x.m](w, h)}</g>`;
        }).join('');

    // LES MURS : la face (décalée vers le bas), puis le dessus, chacun cerné.
    const portes = portesDuPlan(scene);
    const estPorte = (a) => portes.some(p => p.x1 === a.x1 && p.y1 === a.y1 && p.x2 === a.x2 && p.y2 === a.y2);
    const toutes = aretes(scene);
    // LA PORTE EST UNE OUVERTURE AU MILIEU DE SON ARÊTE : le mur garde un
    // bout de chaque côté, recollé à ses voisins.
    const morceaux = portes.flatMap(p => (p.y1 === p.y2
        ? [{ ...p, x2: p.x1 + 0.22 }, { ...p, x1: p.x1 + 0.78 }]
        : [{ ...p, y2: p.y1 + 0.22 }, { ...p, y1: p.y1 + 0.78 }]));
    const murs = recoller([...toutes.filter(a => a.genre === 'mur' && !estPorte(a)), ...morceaux]);
    const haies = recoller(toutes.filter(a => a.genre === 'haie'));
    const lignes = recoller(toutes.filter(a => a.genre === 'ligne'));
    const trait = (s, dy = 0) => `M${X(s.x1)} ${X(s.y1) + dy} L${X(s.x2)} ${X(s.y2) + dy}`;
    // DES MURS NETS, 14 DÉCEMBRE. Ils avaient une face décalée vers le bas et
    // une ombre floue : trois traits à peu près parallèles par mur, que l'œil
    // ne savait pas où arrêter. Maintenant, le trait double des plans
    // d'architecte — un contour sombre, un cœur clair —, posé exactement sur
    // la limite des cases. Le volume reste aux meubles, qui en ont besoin.
    const ep = (s) => (s.paire ? 10 : 14);
    const couche = (segs, couleur, bord, plus = 0) => segs.map(s =>
        `<path d="${trait(s)}" stroke="${bord}" stroke-width="${ep(s) + plus}" stroke-linecap="square"/>`).join('')
        + segs.map(s => `<path d="${trait(s)}" stroke="${couleur}" stroke-width="${ep(s) + plus - 5}" stroke-linecap="square"/>`).join('');
    const dessinMurs = couche(murs, '#f6f0e5', '#5a4a3c');
    const dessinHaies = couche(haies, '#73b04f', '#3d6f2b', 4)
        // QUELQUES FEUILLES, d'un seul rang : deux rangs décalés faisaient
        // un pointillé qui vibrait.
        + haies.map(s => `<path d="${trait(s)}" stroke="#9fd477" stroke-width="4" stroke-linecap="round" stroke-dasharray="0.1 12"/>`).join('');
    const dessinLignes = lignes.map(s => `<path d="${trait(s)}" stroke="#ffffff" stroke-width="4"`
        + ' stroke-dasharray="12 9" opacity=".9"/>').join('');

    // LES PORTES : UNE OUVERTURE DANS LE MUR, et rien d'autre. Le seuil de
    // bois brun se lisait comme un banc posé contre le mur (planche du
    // 14 décembre). Le mur s'interrompt au milieu de l'arête (voir
    // `morceaux`, plus haut) ; ses deux bouts suffisent à dire « passage ».
    const dessinPortes = '';

    // LES FENÊTRES : un vitrage bleu posé dans le mur extérieur.
    const dessinFenetres = (scene.fenetres || []).map(f => {
        const [r, c] = f.case;
        const horiz = f.cote === 'n' || f.cote === 's';
        const x = horiz ? X(c) + 22 : X(f.cote === 'o' ? 0 : n) - 5;
        const y = horiz ? X(f.cote === 'n' ? 0 : n) - 5 : X(r) + 22;
        const w = horiz ? U - 44 : 10, h = horiz ? 10 : U - 44;
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#bfe6f7" stroke="#4d7f99" stroke-width="2"/>`
            + (horiz ? `<path d="M${x + w / 2} ${y} v${h}" stroke="#fff" stroke-width="2"/>`
                : `<path d="M${x} ${y + h / 2} h${w}" stroke="#fff" stroke-width="2"/>`)
            + `<g data-fenetre="${r}.${c}"></g>`;
    }).join('');

    // LES NOMS DES PIÈCES, en haut d'une case libre de chacune.
    const etiquettes = lettres.map(L => {
        const p = caseDeLEtiquette(scene, L);
        const nom = scene.lieux[L];
        // UN NOM LONG DÉBORDE SUR LA CASE VOISINE quand elle est de la même
        // pièce : « la salle d'arts plastiques » écrasée dans une seule case
        // ne se lisait plus (planche du 13 décembre).
        const voisine = p.c + 1 < n && scene.plan[p.r][p.c + 1] === L
            && !scene.meubles.some(x => x.cases.some(([a, b]) => a === p.r && b === p.c + 1));
        const largeur = Math.min(voisine ? 2 * U - 16 : U - 10, nom.length * 7 + 16);
        const x = X(p.c) + 6, y = X(p.r) + 10;
        const texte = (t, ty, w, fs = 12) => `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="system-ui, sans-serif"`
            + ` font-size="${fs}" font-weight="700" fill="#3d2f22"`
            + (t.length * 7 * fs / 12 + 6 > w ? ` textLength="${w - 10}" lengthAdjust="spacingAndGlyphs"` : '') + `>${t}</text>`;
        // TROP LONG POUR SA CASE, ET PAS DE VOISINE LIBRE : SUR DEUX LIGNES
        // (14 décembre). Tassé sur une ligne, « la salle de musique » tombait
        // à la moitié de sa largeur et ne se lisait plus.
        if (nom.length * 7 + 16 > largeur * 1.18 && nom.includes(' ')) {
            const milieu = nom.length / 2;
            const coupe = [...nom].map((ch, k) => (ch === ' ' ? k : -1)).filter(k => k > 0)
                .sort((a, b) => Math.abs(a - milieu) - Math.abs(b - milieu))[0];
            const l1 = nom.slice(0, coupe), l2 = nom.slice(coupe + 1);
            // En corps 11, dans toute la case : sur deux lignes, chacune
            // tient alors sans être tassée (« la salle d'arts » l'était à 72 %).
            const w2 = U - 8, x2 = X(p.c) + 4;
            return `<g data-etiquette="${L}"><rect x="${x2}" y="${y}" width="${w2}" height="31" rx="9.5"`
                + ' fill="#fffdf8" fill-opacity=".94" stroke="#6d5c48" stroke-width="1.2"/>'
                + texte(l1, y + 13.5, w2, 11).replace(`x="${x + w2 / 2}"`, `x="${x2 + w2 / 2}"`)
                + texte(l2, y + 26, w2, 11).replace(`x="${x + w2 / 2}"`, `x="${x2 + w2 / 2}"`) + '</g>';
        }
        return `<g data-etiquette="${L}"><rect x="${x}" y="${y}" width="${largeur}" height="19" rx="9.5"`
            + ' fill="#fffdf8" fill-opacity=".94" stroke="#6d5c48" stroke-width="1.2"/>'
            + texte(nom, y + 13.5, largeur) + '</g>';
    }).join('');

    // LA PIÈCE DE L'OBJET, entourée d'orange quand on l'a trouvée.
    let surligne = '';
    if (opts.surligner) {
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            if (scene.plan[r][c] === opts.surligner) {
                surligne += `<rect x="${X(c)}" y="${X(r)}" width="${U}" height="${U}" fill="#f97316" fill-opacity=".16"/>`;
            }
        }
        surligne += toutes.filter(a => {
            if (a.paire) return a.paire.includes(opts.surligner);
            return scene.plan[a.r][a.c] === opts.surligner;
        }).map(a => `<path d="${trait(a)}" stroke="#ea580c" stroke-width="5" stroke-dasharray="10 6" stroke-linecap="round"/>`).join('');
    }
    let objet = '';
    if (opts.objet) {
        const cx = X(opts.objet.c) + U / 2, cy = X(opts.objet.r) + U / 2;
        objet = `<g data-objet>${'<ellipse cx="' + (cx + 4) + '" cy="' + (cy + 30) + '" rx="18" ry="6" fill="#3a2717" opacity=".25"/>'}`
            + `<path d="M${cx} ${cy + 28} C ${cx - 26} ${cy} ${cx - 24} ${cy - 30} ${cx} ${cy - 30}`
            + ` C ${cx + 24} ${cy - 30} ${cx + 26} ${cy} ${cx} ${cy + 28} Z" fill="#f97316" stroke="#9a3412" stroke-width="2.5"/>`
            + `<circle cx="${cx}" cy="${cy - 8}" r="10" fill="#fff7ed"/>`
            + `<path d="M${cx} ${cy - 15} l2 5 5 .5 -4 3.5 1.2 5 -4.2 -2.6 -4.2 2.6 1.2 -5 -4 -3.5 5 -.5z" fill="#f59e0b"/></g>`;
    }

    // UN QUADRILLAGE LÉGER, à l'écran comme sur la feuille. Les sols à motif
    // effaçaient les cases, et sur le papier l'élève doit savoir où écrire un
    // prénom ; les règles parlent de rangées et de colonnes, il faut les voir.
    let quadrillage = '';
    for (let i = 1; i < n; i++) {
        quadrillage += `<path d="M${X(i)} ${X(0)} V${X(n)} M${X(0)} ${X(i)} H${X(n)}"`
            // EN TRAIT PLEIN, 14 décembre : le pointillé léger disparaissait
            // sous les sols et les meubles — « pas très clair », dit Rémy.
            + ` stroke="#3a2717" stroke-opacity="${opts.papier ? 0.4 : 0.22}" stroke-width="${opts.papier ? 1.8 : 1.5}"/>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" class="eq-plan" viewBox="0 0 ${W} ${W}" role="img" aria-label="Le plan : ${scene.titre}"`
        + ' preserveAspectRatio="xMidYMid meet">'
        + defs
        + `<rect x="0" y="0" width="${W}" height="${W}" rx="10" fill="#e9dfcf"/>`
        + sols + quadrillage + dessinLignes + surligne + dessinPortes
        // LES MURS D'ABORD, LES MEUBLES ENSUITE. Rémy, 14 décembre : « la
        // bordure cache le décor, par exemple le sapin : il faut que le sapin
        // soit au-dessus, le mur est derrière ». Dessinés après les meubles, la
        // haie et le mur passaient DEVANT tout ce qui touchait le bord de sa
        // case : la pointe du sapin, la couronne de l'arbre, le haut d'une
        // armoire. Vu de dessus et un peu de face, un meuble posé contre un
        // mur est devant lui ; il le recouvre, et non l'inverse.
        + dessinHaies + dessinMurs + dessinFenetres + meubles + etiquettes + objet + '</svg>';
}

/** La part du plan occupée par la marge, en pour cent — pour poser la grille de clics. */
export function margeEnPourcent(scene) {
    return (MARGE / (scene.taille * U + 2 * MARGE)) * 100;
}

/** Les cases d'où l'on ne peut pas se tenir — l'écran les rend non cliquables. */
export function casesBloquees(scene) {
    const n = scene.taille, out = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (estBloquee(scene, r, c)) out.push({ r, c });
    return out;
}

// ─────────────────────────────────────────────────────────── LES VISAGES ────
//
// Huit prénoms, huit visages, et la table est FIXE : le même prénom porte
// toujours le même visage, dans la case comme sur la carte.

export const VISAGES = {
    'Léa':    { peau: '#e0a97b', cheveux: '#1f1a16', coupe: 'boucles', haut: '#a855f7' },
    'Malik':  { peau: '#8d5524', cheveux: '#18120d', coupe: 'court',   haut: '#0ea5e9' },
    'Chloé':  { peau: '#f5d6b4', cheveux: '#d08a2c', coupe: 'queue',   haut: '#ef4444' },
    'Ismaël': { peau: '#c6854f', cheveux: '#241a12', coupe: 'court',   haut: '#3b82f6' },
    'Jade':   { peau: '#f0c9a0', cheveux: '#8b5a2b', coupe: 'long',    haut: '#10b981' },
    'Théo':   { peau: '#f3c89d', cheveux: '#c2762f', coupe: 'court',   haut: '#64748b' },
    'Anaïs':  { peau: '#e8bb92', cheveux: '#3f2a1b', coupe: 'long',    haut: '#ec4899' },
    'Noé':    { peau: '#f3c89d', cheveux: '#5c3a1e', coupe: 'court',   haut: '#f59e0b' }
};

const PALE = {
    '#a855f7': '#f3e8ff', '#0ea5e9': '#e0f2fe', '#ef4444': '#fee2e2',
    '#3b82f6': '#dbeafe', '#10b981': '#d1fae5', '#64748b': '#e9eef3',
    '#ec4899': '#fce7f3', '#f59e0b': '#fef3c7'
};

function chevelure(v) {
    if (v.coupe === 'long') {
        return `<path d="M13 34 Q11 14 24 12 Q37 14 35 34 L31 34 Q33 19 24 18 Q15 19 17 34 Z"`
            + ` fill="${v.cheveux}"/>`;
    }
    if (v.coupe === 'queue') {
        return `<path d="M15 21 Q24 9 33 21 Q33 14 24 13 Q15 14 15 21 Z" fill="${v.cheveux}"/>`
            + `<circle cx="36" cy="25" r="5" fill="${v.cheveux}"/>`;
    }
    if (v.coupe === 'boucles') {
        return `<circle cx="18" cy="17" r="6" fill="${v.cheveux}"/>`
            + `<circle cx="24" cy="14" r="6.5" fill="${v.cheveux}"/>`
            + `<circle cx="30" cy="17" r="6" fill="${v.cheveux}"/>`;
    }
    return `<path d="M15 21 Q24 9 33 21 Q33 15 24 13 Q15 15 15 21 Z" fill="${v.cheveux}"/>`;
}

/** Le portrait d'un prénom, dans un carré de la taille demandée. */
export function portraitSvg(nom, taille = 48) {
    const v = VISAGES[nom];
    if (!v) return '';
    return `<svg viewBox="0 0 48 48" width="${taille}" height="${taille}"`
        + ` role="img" aria-label="${nom}">`
        + `<rect width="48" height="48" rx="13" fill="${PALE[v.haut] || '#eef2f7'}"/>`
        + `<path d="M9 48 Q9 35 24 35 Q39 35 39 48 Z" fill="${v.haut}"/>`
        + `<circle cx="24" cy="24" r="10.5" fill="${v.peau}"/>`
        + chevelure(v)
        + '<circle cx="20.5" cy="24.5" r="1.5" fill="#20160f"/>'
        + '<circle cx="27.5" cy="24.5" r="1.5" fill="#20160f"/>'
        + '<path d="M21 29.5 Q24 31.8 27 29.5" stroke="#20160f" stroke-width="1.5"'
        + ' fill="none" stroke-linecap="round"/></svg>';
}

/**
 * LE PION D'UN SUSPECT SUR LE PLAN : le visage dans un médaillon qui a, lui
 * aussi, son épaisseur et son ombre — il se pose SUR le plan, il ne s'y peint pas.
 */
export function pionSvg(nom) {
    const v = VISAGES[nom];
    if (!v) return '';
    const clip = 'eqPion' + Object.keys(VISAGES).indexOf(nom);
    return '<svg viewBox="0 0 60 64" role="img" aria-label="' + nom + '">'
        + '<ellipse cx="32" cy="57" rx="22" ry="6" fill="#2b1d10" opacity=".28"/>'
        + `<circle cx="30" cy="33" r="26" fill="${sombre(v.haut, 0.35)}"/>`
        + `<circle cx="30" cy="29" r="26" fill="${v.haut}"/>`
        + `<circle cx="30" cy="29" r="22" fill="${PALE[v.haut] || '#eef2f7'}"/>`
        + `<clipPath id="${clip}"><circle cx="30" cy="29" r="22"/></clipPath>`
        + `<g clip-path="url(#${clip})"><g transform="translate(6 5)">`
        + `<path d="M9 47 Q9 35 24 35 Q39 35 39 47 Z" fill="${v.haut}"/>`
        + `<circle cx="24" cy="24" r="10.5" fill="${v.peau}"/>` + chevelure(v)
        + '<circle cx="20.5" cy="24.5" r="1.5" fill="#20160f"/><circle cx="27.5" cy="24.5" r="1.5" fill="#20160f"/>'
        + '<path d="M21 29.5 Q24 31.8 27 29.5" stroke="#20160f" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
        + '</g></g></svg>';
}
