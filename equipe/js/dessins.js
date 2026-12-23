// LE DOCUMENT DE CHAQUE PROBLÈME, QUI SE REMPLIT AVEC LES CARTES.
//
// Au brevet, un problème vient avec un plan, un graphique, un tableau. Ici ce
// document est VIDE au départ : chaque carte posée y inscrit son nombre, chez
// toute l'équipe à la fois. On voit donc d'un coup d'œil ce qui manque — un
// « ? » — sans que personne ait à le dire.
//
// Et il avance avec les réponses : les murs se peignent, la voiture roule, l'eau
// monte. C'est l'avancement de l'équipe, sans barre de progression.
//
// ON NE DEMANDE RIEN À TRACER : ce sont des schémas à lire. La ligne rouge de
// Rémy (« pas de construction géométrique avec des outils virtuels ») est tenue.

import { fr, euros } from './calcul.js?e=1';
import { DUREES } from './problemes.js?e=1';
import { surLaTable } from './partie.js?e=1';

let compteur = 0;

/** Une étiquette : le nombre quand la carte est posée, « ? » sinon. */
const et = (x, y, texte, su, l = 54) => `<rect x="${x - l / 2}" y="${y - 12}" width="${l}" height="24" rx="12" fill="var(--pan)" stroke="${su ? 'var(--pri)' : 'var(--bord)'}" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle"${su ? '' : ' class="vide"'}>${su ? texte : '?'}</text>`;

function chambre(S, a) {
    const { d } = S;
    const id = `clip${++compteur}`;
    const murs = (c, o) => `<polygon points="20,5 90,30 90,125 20,185" fill="${o}"/><polygon points="340,5 270,30 270,125 340,185" fill="${o}"/><rect x="90" y="30" width="180" height="95" fill="${c}"/>`;
    return `<defs><clipPath id="${id}"><rect width="360" height="${190 * S.q / 4}"/></clipPath></defs>
    <polygon points="90,125 270,125 340,185 20,185" fill="var(--sol)"/>${murs('var(--mur)', 'var(--mur2)')}<g clip-path="url(#${id})">${murs('var(--peint)', 'var(--peint2)')}</g>
    <rect x="146" y="44" width="68" height="50" rx="3" fill="var(--ciel)" stroke="var(--pan)" stroke-width="5"/><path d="M180 44v50" stroke="var(--pan)" stroke-width="4"/>
    <polygon points="286,46 320,41 320,168 286,139" fill="var(--bois)"/><circle cx="292" cy="98" r="3" fill="#f4d58d"/>
    <polygon points="98,112 150,112 128,158 58,158" fill="var(--lit)"/><polygon points="58,158 128,158 128,170 58,170" fill="var(--lit2)"/><polygon points="150,112 150,122 128,170 128,158" fill="var(--lit2)"/><polygon points="102,114 142,114 137,125 95,125" fill="#fff"/>
    <path d="M205 146v20a15 5 0 0 0 30 0v-20z" fill="var(--metal)"/><ellipse cx="220" cy="146" rx="15" ry="5" fill="var(--peint)"/><path d="M205 147a15 19 0 0 1 30 0" fill="none" stroke="var(--metal2)" stroke-width="2"/>
    ${et(208, 125, `${fr(d.L)} m`, a('sol'), 46)}${et(36, 172, `${fr(d.l)} m`, a('sol'), 46)}${et(66, 60, '2,50 m', a('haut'), 66)}${et(180, 69, `${fr(d.fen)} m²`, a('fen'), 58)}${et(311, 104, `${fr(d.porte)} m²`, a('porte'), 50)}`;
}

function piscine(S, a) {
    const { d } = S;
    const nx = 16;
    const haut = Math.max(d.a * nx, d.carte + d.b * nx, d.budget) * 1.04;
    const X = (s) => 38 + s * (312 / nx);
    const Y = (e) => 160 - e * (146 / haut);
    const pas = haut > 120 ? 50 : 20;
    let g = '';
    for (let e = pas; e < haut; e += pas) g += `<path d="M38 ${Y(e)}H350" stroke="var(--bord)"/><text x="32" y="${Y(e) + 5}" text-anchor="end" class="pt">${e}</text>`;
    for (let s = 5; s <= nx; s += 5) g += `<path d="M${X(s)} 14V160" stroke="var(--bord)"/><text x="${X(s)}" y="178" text-anchor="middle" class="pt">${s}</text>`;
    const croise = d.carte / (d.a - d.b);
    return `<rect x="38" y="14" width="312" height="146" fill="var(--pan)"/>${g}
    ${a('budget') ? `<path d="M38 ${Y(d.budget)}H350" stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 5"/><text x="346" y="${Y(d.budget) - 5}" text-anchor="end" style="paint-order:stroke;stroke:var(--pan);stroke-width:5px">budget ${d.budget} €</text>` : ''}
    ${a('nb') ? `<path d="M${X(d.n)} 14V160" stroke="var(--pri)" stroke-width="2" stroke-dasharray="3 4"/>` : ''}
    ${a('sans') ? `<path d="M${X(0)} ${Y(0)}L${X(nx)} ${Y(d.a * nx)}" stroke="var(--c1)" stroke-width="4" stroke-linecap="round"/>` : ''}
    ${a('carte') ? `<circle cx="${X(0)}" cy="${Y(d.carte)}" r="6" fill="var(--c2)"/>` : ''}
    ${a('carte') && a('avec') ? `<path d="M${X(0)} ${Y(d.carte)}L${X(nx)} ${Y(d.carte + d.b * nx)}" stroke="var(--c2)" stroke-width="4" stroke-linecap="round"/>` : ''}
    ${S.q > 2 ? `<circle cx="${X(croise)}" cy="${Y(d.a * croise)}" r="9" fill="none" stroke="var(--ink)" stroke-width="3"/>` : ''}
    <path d="M38 10V160H352" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="44" y="24" class="pt">€</text><text x="350" y="192" text-anchor="end" class="pt">séances</text>
    <text x="60" y="30" style="fill:var(--c1)">${a('sans') ? 'sans la carte' : ''}</text><text x="60" y="48" style="fill:var(--c2)">${a('carte') && a('avec') ? 'avec la carte' : ''}</text>
    ${a('sans') || a('carte') ? '' : '<text x="194" y="92" text-anchor="middle" class="vide">Le graphique attend vos prix.</text>'}`;
}

function trajet(S, a) {
    const { d } = S;
    const [vx, vy] = [[30, 138], [196, 138], [250, 118], [300, 104], [318, 100]][S.q];
    return `<rect width="360" height="194" fill="var(--ciel)"/><path d="M0 100Q60 62 130 92T260 84T360 78V194H0z" fill="var(--colline2)"/><path d="M0 122Q90 100 180 118T360 104V194H0z" fill="var(--colline)"/>
    <ellipse cx="338" cy="104" rx="44" ry="11" fill="var(--eau)"/>
    <path d="M200 142C240 142 236 118 268 116S302 106 322 104" fill="none" stroke="var(--route)" stroke-width="9" stroke-linecap="round"/>
    <path d="M0 142H204" stroke="var(--route)" stroke-width="24"/><path d="M4 142H200" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/>
    <path d="M205 130v-26" stroke="var(--metal2)" stroke-width="3"/><rect x="194" y="82" width="22" height="22" rx="4" fill="#1d4ed8"/><text x="205" y="98" text-anchor="middle" style="fill:#fff">P</text>
    <g transform="translate(${vx} ${vy})"><rect x="-17" y="-9" width="34" height="11" rx="4" fill="var(--c1)"/><path d="M-9 -9l4 -8h12l5 8z" fill="var(--c1)"/><path d="M-4 -10l2.500 -5h7l3 5z" fill="#fff"/><circle cx="-9" cy="3" r="4.500" fill="#111827"/><circle cx="9" cy="3" r="4.500" fill="#111827"/></g>
    ${et(62, 34, `${d.d1} km`, a('d1'), 66)}${et(62, 62, `${d.v1} km/h`, a('v1'), 80)}${et(205, 62, `${d.pause} min`, a('pause'), 62)}${et(304, 30, `${d.d2} km`, a('d2'), 60)}${et(304, 58, `${d.v2} km/h`, a('v2'), 74)}
    ${et(96, 176, `${d.conso} L pour 100 km`, a('conso'), 134)}${et(236, 176, `${euros(d.litre)} € le litre`, a('litre'), 118)}`;
}

function cuve(S, a) {
    const { d } = S;
    // La face avant fait 1,80 m de haut, dessinés sur 108 : l'eau s'y met à l'échelle.
    const bas = 158;
    const plein = 108 * d.e / 1.8;
    const eau = plein * S.q / 4;
    const y = bas - eau;
    const robinet = (x, c, coule) => `<path d="M${x - 16} 26h12v-8h8v8h6a8 8 0 0 1 8 8v6h-9v-5h-25z" fill="${c}"/>${coule ? `<path d="M${x + 13.5} 41V${y - 8}" stroke="var(--eau)" stroke-width="5" stroke-linecap="round"/>` : ''}`;
    return `<polygon points="110,50 150,28 270,28 230,50" fill="var(--creux2)"/><polygon points="230,50 270,28 270,136 230,158" fill="var(--creux2)"/><rect x="110" y="50" width="120" height="108" fill="var(--pan)"/>
    ${eau > 0 ? `<rect x="110" y="${y}" width="120" height="${eau}" fill="var(--eau)"/><polygon points="230,${y} 270,${y - 22} 270,136 230,158" fill="var(--eau2)"/><polygon points="110,${y} 150,${y - 22} 270,${y - 22} 230,${y}" fill="var(--eau3)"/>` : ''}
    ${a('eau') ? `<path d="M104 ${bas - plein}H230" stroke="var(--pri)" stroke-width="2" stroke-dasharray="6 4"/>` : ''}
    <path d="M110 50h120v108H110zM230 50l40 -22v108l-40 22M110 50l40 -22h120" fill="none" stroke="var(--metal2)" stroke-width="2.500" stroke-linejoin="round"/>
    ${robinet(148, '#2563eb', a('ra') && S.q < 4)}${robinet(206, '#dc2626', a('rb') && S.q < 4)}
    ${et(170, 178, `${fr(d.L)} m`, a('fond'), 54)}${et(272, 158, `${fr(d.l)} m`, a('fond'), 54)}${et(72, bas - plein / 2, `${euros(d.e)} m`, a('eau'), 62)}
    ${et(62, 20, `${d.ra} L par min`, a('ra'), 104)}${et(302, 14, `${d.rb} L par min`, a('rb'), 104)}${et(316, 88, a('prix') ? `${euros(d.prix)} €` : '', a('prix'), 64)}<text x="316" y="118" text-anchor="middle" class="pt">le m³</text>`;
}

function ecrans(S, a) {
    const { d } = S;
    const X = (h) => 20 + h * 54;
    let g = '';
    DUREES.forEach((h, i) => {
        const su = a(`h${h}`);
        const haut = su ? d.e[i] * 11 : 26;
        g += `<rect x="${X(h) - 20}" y="${152 - haut}" width="40" height="${haut}" rx="4" fill="${su ? (a('limite') && h > 2 ? 'var(--c1)' : 'var(--c2)') : 'none'}" ${su ? '' : 'stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="4 4"'}/><text x="${X(h)}" y="${152 - haut + (su ? -6 : 18)}" text-anchor="middle"${su ? '' : ' class="vide"'}>${su ? d.e[i] : '?'}</text>`;
    });
    for (let h = 1; h <= 5; h++) g += `<text x="${X(h)}" y="170" text-anchor="middle" class="pt">${h} h</text>`;
    return `${g}<path d="M30 152H330" stroke="var(--ink)" stroke-width="2"/><text x="26" y="20" class="pt">nombre d'élèves</text>
    ${a('limite') ? `<path d="M${X(2) + 27} 26V152" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/><text x="${X(2) + 33}" y="38">au-delà de 2 h</text>` : ''}
    ${S.q > 1 ? `<path d="M${X(d.moy)} 154l-7 11h14z" fill="var(--pri)"/><text x="${X(d.moy)}" y="187" text-anchor="middle" style="fill:var(--prit)">moyenne ${fr(d.moy)} h</text>` : ''}
    ${a('college') ? `<text x="342" y="20" text-anchor="end">collège : ${d.college} élèves</text>` : ''}`;
}

const DESSINS = { chambre, piscine, trajet, cuve, ecrans };

export function dessin(S) {
    const a = (id) => surLaTable(S, id);
    return `<svg class="piece" viewBox="0 0 360 194" role="img" aria-label="${S.probleme.titre}">${DESSINS[S.probleme.id](S, a)}</svg>`;
}
