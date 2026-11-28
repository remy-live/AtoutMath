// PARALLÈLES, PERPENDICULAIRES, SÉCANTES — les figures et les questions, sans écran.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 28 novembre : « Je ne veux pas de tracé. Rien ne remplace l'usage des
// outils mais par contre, je veux bien qu'on apprenne à écrire les notations à
// dire, la droite en rouge est la perpendiculaire à (d) passant par A. Idem
// pour les parallèles. Que l'on utilise le vocabulaire parallèles,
// perpendiculaires, sécantes. » Puis, sur la proposition : « Oui pour les 5,
// médiatrice aussi. Oui pour LA plutôt que une, j'adore le plan ».
//
// LA LIGNE ROUGE TIENT : ici, on REGARDE une figure déjà tracée et l'on DIT ce
// qu'on voit. L'élève ne trace rien, nulle part.
//
// ── LA RÈGLE QUI COURT SOUS TOUT L'EXERCICE ──────────────────────────────
//
// On n'affirme que ce que la figure DIT, jamais ce qu'elle a l'air de dire :
//   · PERPENDICULAIRES seulement si un petit carré le code ;
//   · PARALLÈLES seulement si le quadrillage le montre (même pente, comptée en
//     carreaux) ou si l'énoncé le dit.
// C'est exactement ce qui sera exigé sur une copie, et c'est la marche 2 qui
// l'enseigne : des droites qui ont l'air perpendiculaires sans le carré, des
// droites qui ont l'air de ne pas se couper parce qu'elles se coupent hors du
// dessin.
//
// ── LES FIGURES SONT DES TRACÉS ÉLÉMENTAIRES ─────────────────────────────
//
// Le même principe que `core/cercleFigure.js` : une liste de traits, de croix
// et de mots, dans un carré de 100. L'écran en fait un SVG (`droitesSvg`), la
// fiche les dessine au jsPDF (`js/ui/fiches/figures.js`). Une seule figure,
// deux rendus — jamais deux dessins à tenir d'accord.

/** Le cadre où les droites se coupent : on laisse une marge pour les noms. */
export const CADRE = { min: 4, max: 96 };
const PAS_GRILLE = 10;

const rad = (d) => (d * Math.PI) / 180;
const norme = (v) => Math.hypot(v.x, v.y) || 1;
const unitaire = (v) => { const n = norme(v); return { x: v.x / n, y: v.y / n }; };
const plus = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const arr = (v) => Math.round(v * 100) / 100;

/** Une direction par son angle (degrés, sens trigonométrique, l'écran a son y vers le bas). */
export const direction = (angle) => ({ x: Math.cos(rad(angle)), y: -Math.sin(rad(angle)) });
/** Une direction du quadrillage : (dx, dy) en carreaux, dy vers le HAUT. */
export const directionGrille = ([dx, dy]) => unitaire({ x: dx, y: -dy });

/**
 * UNE DROITE COUPÉE AU CADRE : ses deux bouts visibles, ou null si elle ne le
 * traverse pas. La méthode des « tranches » : on resserre l'intervalle des t
 * sur chaque bord.
 */
export function couperAuCadre(p, u, { min = CADRE.min, max = CADRE.max } = {}) {
    let t0 = -Infinity, t1 = Infinity;
    for (const [pc, uc] of [[p.x, u.x], [p.y, u.y]]) {
        if (Math.abs(uc) < 1e-9) { if (pc < min || pc > max) return null; continue; }
        let a = (min - pc) / uc, b = (max - pc) / uc;
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    if (!(t1 > t0)) return null;
    return [plus(p, u, t0), plus(p, u, t1)];
}

/** Le point commun de deux droites, ou null si elles sont parallèles. */
export function intersection(p1, u1, p2, u2) {
    const det = u1.x * u2.y - u1.y * u2.x;
    if (Math.abs(det) < 1e-9) return null;
    const t = ((p2.x - p1.x) * u2.y - (p2.y - p1.y) * u2.x) / det;
    return plus(p1, u1, t);
}

/** L'angle aigu entre deux directions, en degrés (0 à 90). */
export function angleEntre(u, v) {
    const c = Math.abs(u.x * v.x + u.y * v.y) / (norme(u) * norme(v));
    return (Math.acos(Math.min(1, c)) * 180) / Math.PI;
}

const dansLeCadre = (q, m = 0) => q && q.x >= CADRE.min + m && q.x <= CADRE.max - m
    && q.y >= CADRE.min + m && q.y <= CADRE.max - m;

// ── LES TRACÉS ─────────────────────────────────────────────────────────────

/** Le quadrillage du cahier, pâle. */
function quadrillage() {
    const out = [];
    for (let v = PAS_GRILLE; v < 100; v += PAS_GRILLE) {
        out.push({ k: 'ligne', pts: [{ x: v, y: 2 }, { x: v, y: 98 }], pale: true });
        out.push({ k: 'ligne', pts: [{ x: 2, y: v }, { x: 98, y: v }], pale: true });
    }
    return out;
}

/**
 * UNE DROITE ET SON NOM. Le nom se pose près d'un bout, décalé sur le côté :
 * au milieu, il tomberait là où les droites se croisent.
 */
function droiteTracee(d) {
    const seg = couperAuCadre(d.p, d.u);
    if (!seg) return [];
    const out = [{ k: 'ligne', pts: seg, rouge: !!d.rouge, ep: d.ep }];
    if (d.nom) {
        const [a, b] = seg;
        const t = d.place ?? 0.86;
        const q = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        const n = { x: -d.u.y, y: d.u.x };
        const cote = d.cote ?? 1;
        out.push({ k: 'texte', x: arr(q.x + n.x * 5.2 * cote), y: arr(q.y + n.y * 5.2 * cote), t: d.nom, taille: 5.4, rouge: !!d.rouge,
            ligneDe: out[0] });
    }
    return out;
}

// ── OÙ POSER LES NOMS ──────────────────────────────────────────────────────
//
// REGARDÉ SUR LA FICHE : un « (d') » posé à un bout fixe de sa droite tombait
// contre une AUTRE droite, et l'on ne savait plus qui s'appelait comment. Une
// figure dont on lit mal les noms pose une autre question que celle qu'on
// croit poser. Chaque nom cherche donc sa place : on essaie des positions le
// long de sa droite, des deux côtés, et l'on garde la plus éloignée de tout le
// reste — les autres droites, les croix, les noms déjà posés, le bord.

function distanceAuSegment(q, a, b) {
    const ab = { x: b.x - a.x, y: b.y - a.y };
    const l2 = ab.x * ab.x + ab.y * ab.y || 1;
    const t = Math.max(0, Math.min(1, ((q.x - a.x) * ab.x + (q.y - a.y) * ab.y) / l2));
    return Math.hypot(q.x - a.x - ab.x * t, q.y - a.y - ab.y * t);
}

/** Les cinq points d'une étiquette : son centre et ses coins. */
function coinsDe(c, t) {
    const hw = t.taille * 0.3 * Math.max(1, [...String(t.t)].length), hh = t.taille * 0.5;
    return [c, { x: c.x - hw, y: c.y - hh }, { x: c.x + hw, y: c.y - hh }, { x: c.x - hw, y: c.y + hh }, { x: c.x + hw, y: c.y + hh }];
}

function degagement(c, t, obstacles, etiquettes) {
    const coins = coinsDe(c, t);
    let m = Infinity;
    for (const q of coins) {
        if (q.x < 1 || q.x > 99 || q.y < 1 || q.y > 99) return -Infinity;
        for (const o of obstacles) {
            m = Math.min(m, o.pts ? distanceAuSegment(q, o.pts[0], o.pts[1]) : Math.hypot(q.x - o.x, q.y - o.y) - 1.5);
        }
    }
    for (const e of etiquettes) {
        const hw = (e.taille * 0.3 * [...String(e.t)].length) + (t.taille * 0.3 * [...String(t.t)].length);
        const hh = (e.taille + t.taille) * 0.5;
        const dx = Math.abs(c.x - e.x) - hw, dy = Math.abs(c.y - e.y) - hh;
        m = Math.min(m, Math.max(dx, dy));
    }
    return m;
}

/**
 * Repose les noms de droites (`ligneDe`) et de points (`autour`), au plus
 * dégagé. Les noms de points d'abord : une lettre doit rester collée à sa
 * croix, un nom de droite a toute sa longueur pour se loger.
 */
export function placerLesNoms(traces) {
    const lignes = traces.filter(t => t.k === 'ligne' && !t.pale && !t.rue && t.pts.length === 2);
    const croix = traces.filter(t => t.k === 'croix');
    const codages = traces.filter(t => t.k === 'ligne' && t.codage);
    const poses = traces.filter(t => t.k === 'texte' && !t.ligneDe && !t.autour);
    const aPoser = [...traces.filter(t => t.autour), ...traces.filter(t => t.ligneDe)];
    for (const t of aPoser) {
        let meilleur = null;
        const essayer = (c) => {
            const propres = t.ligneDe ? lignes.filter(l => l !== t.ligneDe) : lignes;
            const obstacles = [...propres, ...croix, ...codages.flatMap(cg => cg.pts.slice(1).map((p, i) => ({ pts: [cg.pts[i], p] })))];
            // Le nom d'une droite se tient à distance de SA droite aussi, mais
            // sans la fuir : on le juge sur les autres.
            const s = degagement(c, t, obstacles, poses);
            if (!meilleur || s > meilleur.s) meilleur = { c, s };
        };
        if (t.autour) {
            for (let a = 0; a < 360; a += 30) {
                essayer({ x: t.autour.x + Math.cos(rad(a)) * 5.2, y: t.autour.y + Math.sin(rad(a)) * 5.2 });
            }
        } else {
            const [a, b] = t.ligneDe.pts;
            const u = unitaire({ x: b.x - a.x, y: b.y - a.y });
            const n = { x: -u.y, y: u.x };
            for (let k = 0.06; k <= 0.94; k += 0.04) {
                const q = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
                for (const s of [1, -1]) {
                    const ecart = 2.4 + Math.abs(n.x) * t.taille * 0.3 * [...String(t.t)].length + Math.abs(n.y) * t.taille * 0.5;
                    essayer({ x: q.x + n.x * ecart * s, y: q.y + n.y * ecart * s });
                }
            }
        }
        t.x = arr(meilleur.c.x); t.y = arr(meilleur.c.y);
        delete t.ligneDe; delete t.autour;
        poses.push(t);
    }
    return traces;
}

/** Un point : une croix et sa lettre. */
function pointTrace(p, nom, decalage = { x: -4, y: -4.5 }) {
    return [{ k: 'croix', x: arr(p.x), y: arr(p.y) },
        { k: 'texte', x: arr(p.x + decalage.x), y: arr(p.y + decalage.y), t: nom, taille: 5.4, autour: { x: p.x, y: p.y } }];
}

/**
 * LE PETIT CARRÉ — le seul signe qui permet de dire « perpendiculaires ». On
 * le pose dans le quart de plan le plus dégagé, pour qu'il ne chevauche pas un
 * nom.
 */
function carre(I, u, v, s = 4.6) {
    let meilleur = null;
    for (const su of [1, -1]) {
        for (const sv of [1, -1]) {
            const a = plus(I, u, s * su), c = plus(I, v, s * sv);
            const b = plus(a, v, s * sv);
            const centre = { x: (I.x + b.x) / 2, y: (I.y + b.y) / 2 };
            const marge = Math.min(centre.x - CADRE.min, CADRE.max - centre.x,
                centre.y - CADRE.min, CADRE.max - centre.y);
            if (!meilleur || marge > meilleur.marge) meilleur = { pts: [a, b, c], marge };
        }
    }
    return { k: 'ligne', pts: meilleur.pts.map(p => ({ x: arr(p.x), y: arr(p.y) })), codage: true };
}

/** Le codage du milieu : un même trait sur chaque moitié de [AB]. */
function marquesDuMilieu(A, B) {
    const u = unitaire({ x: B.x - A.x, y: B.y - A.y });
    const n = { x: -u.y, y: u.x };
    return [0.25, 0.75].map((t) => {
        const q = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
        const o = plus(q, u, 0.9);
        return { k: 'ligne', codage: true, pts: [plus(o, n, 2.4), plus(plus(o, n, -2.4), u, -1.8)]
            .map(p => ({ x: arr(p.x), y: arr(p.y) })) };
    });
}

/** Un nœud du quadrillage, en coordonnées du cadre. */
const noeud = (gx, gy) => ({ x: gx * PAS_GRILLE, y: gy * PAS_GRILLE });

// ── LES DIRECTIONS DU CAHIER ───────────────────────────────────────────────
//
// Des pentes qu'on compte en carreaux — « deux à droite, un en haut ». Les
// parallèles s'y lisent sans outil : même pente, autre point de départ.
export const PENTES = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2], [3, 1], [1, 3]];
const perpendiculaire = ([dx, dy]) => [-dy, dx];
const memePente = (a, b) => a[0] * b[1] - a[1] * b[0] === 0;
const pentesPerp = (a, b) => a[0] * b[0] + a[1] * b[1] === 0;

/**
 * DEUX DROITES SUR QUADRILLAGE, dans la relation demandée.
 *
 * Les SÉCANTES ne sont jamais perpendiculaires « par le quadrillage » : sinon,
 * sans carré, l'élève aurait raison de dire perpendiculaires et la règle se
 * contredirait. On les veut franchement obliques (25° à 70° entre elles).
 *
 * @param {'paralleles'|'perpendiculaires'|'secantes'} relation
 * @returns {{d1, d2, pente1, pente2}} deux droites { p, u }
 */
export function deuxDroitesSurGrille(rng, relation) {
    for (let essai = 0; essai < 200; essai++) {
        const a = rng.pick(PENTES);
        let b;
        if (relation === 'paralleles') b = a;
        else if (relation === 'perpendiculaires') b = perpendiculaire(a);
        else {
            b = rng.pick(PENTES);
            if (memePente(a, b) || pentesPerp(a, b)) continue;
        }
        const p1 = noeud(rng.int(2, 8), rng.int(2, 8));
        const p2 = noeud(rng.int(2, 8), rng.int(2, 8));
        const u1 = directionGrille(a), u2 = directionGrille(b);
        const s1 = couperAuCadre(p1, u1), s2 = couperAuCadre(p2, u2);
        if (!s1 || !s2 || norme({ x: s1[1].x - s1[0].x, y: s1[1].y - s1[0].y }) < 50
            || norme({ x: s2[1].x - s2[0].x, y: s2[1].y - s2[0].y }) < 50) continue;
        if (relation === 'paralleles') {
            // Deux parallèles DISTINCTES, assez écartées pour qu'on les voie deux.
            const n = { x: -u1.y, y: u1.x };
            const ecart = Math.abs((p2.x - p1.x) * n.x + (p2.y - p1.y) * n.y);
            if (ecart < 16) continue;
        } else {
            const I = intersection(p1, u1, p2, u2);
            if (!dansLeCadre(I, 18)) continue;
            if (relation === 'secantes') {
                const ang = angleEntre(u1, u2);
                if (ang < 25 || ang > 70) continue;
            }
        }
        return { d1: { p: p1, u: u1 }, d2: { p: p2, u: u2 }, pente1: a, pente2: b };
    }
    return deuxDroitesSurGrille(rng, 'paralleles');
}

/**
 * DEUX DROITES SANS QUADRILLAGE — la marche du codage.
 *   'code'    : perpendiculaires, et le carré le dit ;
 *   'presque' : elles en ont l'air (84° à 88°, ou 92° à 96°), sans carré ;
 *   'loin'    : elles ont l'air de ne pas se couper, et se coupent hors du dessin.
 */
export function deuxDroitesLibres(rng, cas) {
    for (let essai = 0; essai < 200; essai++) {
        const base = rng.int(0, 179);
        if (cas === 'loin') {
            // Presque parallèles : 7° à 12° d'écart, et le point commun HORS du
            // cadre — c'est tout le piège.
            const ecart = rng.int(7, 12) * (rng.int(0, 1) ? 1 : -1);
            const p1 = { x: 50, y: rng.int(28, 40) }, p2 = { x: 50, y: rng.int(62, 72) };
            const u1 = direction(rng.int(-12, 12)), u2 = direction(rng.int(-12, 12) + ecart);
            const I = intersection(p1, u1, p2, u2);
            if (!I || dansLeCadre(I, -20) || angleEntre(u1, u2) < 6) continue;
            if (!couperAuCadre(p1, u1) || !couperAuCadre(p2, u2)) continue;
            return { d1: { p: p1, u: u1 }, d2: { p: p2, u: u2 }, I };
        }
        const ecart = cas === 'code' ? 90 : rng.pick([84, 85, 86, 87, 88, 92, 93, 94, 95, 96]);
        const I = { x: rng.int(36, 64), y: rng.int(36, 64) };
        const u1 = direction(base), u2 = direction(base + ecart);
        return { d1: { p: I, u: u1 }, d2: { p: I, u: u2 }, I };
    }
    return deuxDroitesLibres(rng, 'code');
}

// ── LE RENDU À L'ÉCRAN ─────────────────────────────────────────────────────

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/**
 * Les tracés en SVG. Les couleurs viennent de la feuille de style (`.dr-*`) :
 * elles suivent le thème et le contraste de la roue d'affichage.
 */
export function droitesSvg(traces, { aria = 'Une figure de droites', taille = 300 } = {}) {
    // Le plan du quartier a son propre rendu : un sol, des maisons, des rues.
    if (traces[0] && traces[0].k === 'fond') return planSvg(traces, { aria, taille });
    const k = taille / 100;
    const T = (v) => arr(v * k);
    let d = '';
    for (const t of traces) {
        if (t.k === 'ligne') {
            const cls = t.pale ? 'dr-grille' : t.rue ? 'dr-rue' : t.codage ? 'dr-codage'
                : t.rouge ? 'dr-rouge' : 'dr-trait';
            d += `<path class="${cls}" d="${t.pts.map((p, i) => `${i ? 'L' : 'M'}${T(p.x)} ${T(p.y)}`).join(' ')}"/>`;
        } else if (t.k === 'croix') {
            const s = 1.9;
            d += `<path class="dr-croix" d="M${T(t.x - s)} ${T(t.y - s)} L${T(t.x + s)} ${T(t.y + s)} M${T(t.x - s)} ${T(t.y + s)} L${T(t.x + s)} ${T(t.y - s)}"/>`;
        } else if (t.k === 'texte') {
            const rot = t.rot ? ` transform="rotate(${arr(t.rot)} ${T(t.x)} ${T(t.y)})"` : '';
            d += `<text class="dr-texte${t.rouge ? ' dr-texte--rouge' : ''}${t.rue ? ' dr-texte--rue' : ''}" x="${T(t.x)}" y="${T(t.y)}"
                font-size="${T(t.taille)}" text-anchor="middle" dominant-baseline="central"${rot}>${esc(t.t)}</text>`;
        }
    }
    return `<svg class="dr-svg" viewBox="0 0 ${taille} ${taille}" role="img" aria-label="${esc(aria)}">${d}</svg>`;
}

// ── LES MOTS ───────────────────────────────────────────────────────────────

export const RELATIONS = {
    paralleles: { mot: 'parallèles', symbole: '//', phrase: 'est parallèle à' },
    perpendiculaires: { mot: 'perpendiculaires', symbole: '⊥', phrase: 'est perpendiculaire à' },
    secantes: { mot: 'sécantes', symbole: null, phrase: 'coupe' }
};

/** Les noms, par lettres ou par points. */
function nommer(rng, style) {
    if (style === 'points') {
        const paires = [['A', 'B', 'C', 'D'], ['E', 'F', 'G', 'H'], ['M', 'N', 'P', 'R'], ['R', 'S', 'T', 'U']];
        const [a, b, c, d] = rng.pick(paires);
        return { n1: `(${a}${b})`, n2: `(${c}${d})`, points: [[a, b], [c, d]] };
    }
    return rng.pick([{ n1: '(d)', n2: "(d')" }, { n1: '(d₁)', n2: '(d₂)' }]);
}

/** Les tracés de deux droites, nommées par lettres ou par deux points chacune. */
function tracesDeDeux(f, noms, { grille = false, carreEn = null, rouge2 = false } = {}) {
    const out = grille ? quadrillage() : [];
    const avecPoints = !!noms.points;
    out.push(...droiteTracee({ ...f.d1, nom: avecPoints ? null : noms.n1, place: 0.86 }));
    out.push(...droiteTracee({ ...f.d2, nom: avecPoints ? null : noms.n2, place: 0.14, cote: -1, rouge: rouge2 }));
    if (avecPoints) {
        [f.d1, f.d2].forEach((d, i) => {
            const seg = couperAuCadre(d.p, d.u);
            const [a, b] = seg;
            const A = { x: a.x + (b.x - a.x) * 0.22, y: a.y + (b.y - a.y) * 0.22 };
            const B = { x: a.x + (b.x - a.x) * 0.78, y: a.y + (b.y - a.y) * 0.78 };
            const n = { x: -d.u.y * 4.6, y: d.u.x * 4.6 };
            out.push(...pointTrace(A, noms.points[i][0], n), ...pointTrace(B, noms.points[i][1], n));
        });
    }
    if (carreEn) out.push(carre(carreEn, f.d1.u, f.d2.u));
    return out;
}

// ── LES MARCHES DE « PARALLÈLES, PERPENDICULAIRES, SÉCANTES » ─────────────

export const MARCHES_DROITES = [
    { id: 'mot', nom: '1. Le mot juste' },
    { id: 'codage', nom: '2. On lit le codage, pas l\'allure' },
    { id: 'notation', nom: '3. Écrire et lire les notations' },
    { id: 'raisonner', nom: '4. Raisonner sans tracer' },
    { id: 'plan', nom: '5. Le plan du quartier' }
];

const MOTS = ['paralleles', 'perpendiculaires', 'secantes'];

/**
 * MARCHE 1 — LE MOT JUSTE, sur quadrillage.
 *
 * LE MOT LE PLUS PRÉCIS, et la correction le dit : deux perpendiculaires SONT
 * sécantes. Le même soin que pour le cube, qui est un pavé droit — « sécantes »
 * n'est pas faux, il en dit moins. Rémy l'a choisi ainsi.
 */
function questionMot(rng) {
    const rel = rng.pick(MOTS);
    const f = deuxDroitesSurGrille(rng, rel);
    const noms = nommer(rng, rng.pick(['lettres', 'lettres', 'points']));
    const I = rel === 'paralleles' ? null : intersection(f.d1.p, f.d1.u, f.d2.p, f.d2.u);
    const traces = tracesDeDeux(f, noms, { grille: true, carreEn: rel === 'perpendiculaires' ? I : null });
    const enonce = `Les droites ${noms.n1} et ${noms.n2} sont…`;
    return {
        marche: 'mot', enonce, traces, reponse: rel, cle: `mot-${rel}-${f.pente1}-${f.pente2}`,
        choix: MOTS.map(id => ({ value: id, label: RELATIONS[id].mot, correct: id === rel,
            why: pourquoiMot(rel, id, noms) })),
        explication: explicationMot(rel, noms),
        indices: [
            'Commence par regarder si elles se coupent — sur le dessin, ou plus loin si on les prolongeait.',
            'Si elles se coupent, cherche le petit carré : lui seul permet de dire « perpendiculaires ». '
                + 'Si elles ne se coupent pas, compte les carreaux : même pente, elles sont parallèles.',
            `Elles sont ${RELATIONS[rel].mot}.`
        ],
        papier: `${noms.n1} et ${noms.n2} sont : ………………`,
        reponsePapier: RELATIONS[rel].mot
    };
}

function pourquoiMot(juste, dit, noms) {
    if (juste === dit) return undefined;
    if (juste === 'perpendiculaires' && dit === 'secantes') {
        return `Elles sont bien sécantes — mais le petit carré dit plus : elles se coupent à angle droit. `
            + 'Le mot le plus précis est « perpendiculaires ».';
    }
    if (dit === 'perpendiculaires') return 'Il n\'y a pas de petit carré : rien ne permet de dire « perpendiculaires ».';
    if (dit === 'paralleles') return `${noms.n1} et ${noms.n2} se coupent : des parallèles ne se coupent jamais.`;
    return `${noms.n1} et ${noms.n2} ne se coupent pas, même prolongées : sur le quadrillage, elles ont la même pente.`;
}

function explicationMot(rel, noms) {
    if (rel === 'paralleles') return `${noms.n1} et ${noms.n2} ont la même pente sur le quadrillage : elles ne se coupent jamais. Elles sont PARALLÈLES : ${noms.n1} // ${noms.n2}.`;
    if (rel === 'perpendiculaires') return `${noms.n1} et ${noms.n2} se coupent, et le petit carré dit qu'elles forment un angle droit. Elles sont PERPENDICULAIRES : ${noms.n1} ⊥ ${noms.n2}. (Elles sont aussi sécantes — c'est vrai, mais « perpendiculaires » en dit plus.)`;
    return `${noms.n1} et ${noms.n2} se coupent en un point, sans angle droit codé. Elles sont SÉCANTES.`;
}

/**
 * MARCHE 2 — ON LIT LE CODAGE, PAS L'ALLURE.
 *
 * Trois cas, et deux sont des pièges : l'angle qui a l'air droit sans carré,
 * et les droites qui ont l'air de ne pas se couper parce qu'elles se coupent
 * hors du dessin.
 */
function questionCodage(rng) {
    const cas = rng.pick(['code', 'presque', 'loin']);
    const f = deuxDroitesLibres(rng, cas);
    const noms = nommer(rng, 'lettres');
    const traces = tracesDeDeux(f, noms, { carreEn: cas === 'code' ? f.I : null });
    const rel = cas === 'code' ? 'perpendiculaires' : 'secantes';
    const enonce = `Que peut-on AFFIRMER de ${noms.n1} et ${noms.n2} ?`;
    const explication = cas === 'code'
        ? `Le petit carré code un angle droit : on peut affirmer que ${noms.n1} ⊥ ${noms.n2}.`
        : cas === 'presque'
            ? `Elles ont l'air perpendiculaires, mais AUCUN petit carré ne le dit : on ne peut affirmer `
                + `qu'une chose, elles se coupent. Elles sont SÉCANTES. Sur une copie, « ça se voit » n'est pas une preuve.`
            : `Elles ne se coupent pas SUR LE DESSIN, mais elles se rapprochent : prolongées, elles se `
                + `coupent plus loin. Elles sont SÉCANTES, pas parallèles.`;
    return {
        marche: 'codage', enonce, traces, reponse: rel, cle: `codage-${cas}-${rng.int(0, 2)}`,
        choix: [
            { value: 'perpendiculaires', label: 'Elles sont perpendiculaires.', correct: rel === 'perpendiculaires',
                why: rel === 'perpendiculaires' ? undefined : 'Aucun petit carré : on ne peut pas affirmer l\'angle droit.' },
            { value: 'secantes', label: 'Elles sont sécantes.', correct: rel === 'secantes',
                why: rel === 'secantes' ? undefined : 'Sécantes, oui — mais le petit carré permet d\'en dire plus : perpendiculaires.' },
            { value: 'paralleles', label: 'Elles sont parallèles.', correct: false,
                why: cas === 'loin' ? 'Elles se rapprochent : prolongées, elles finissent par se couper.' : 'Elles se coupent : ce ne sont pas des parallèles.' }
        ],
        explication,
        indices: [
            'On n\'affirme que ce que la figure DIT : un petit carré pour un angle droit. L\'allure ne compte pas.',
            cas === 'loin'
                ? 'Suis les deux droites avec le doigt jusqu\'au bord : l\'écart entre elles est-il le même partout ?'
                : 'Cherche le petit carré à l\'endroit où elles se coupent. Y est-il ?',
            explication
        ],
        papier: `Que peut-on affirmer de ${noms.n1} et ${noms.n2} ? ………………`,
        reponsePapier: RELATIONS[rel].mot
    };
}

/**
 * MARCHE 3 — ÉCRIRE ET LIRE LES NOTATIONS, et « LA » perpendiculaire.
 *
 * Quatre façons, en tournant : écrire ce que dit la figure ; lire une notation
 * en français ; combien de perpendiculaires passent par A ; combien en tout.
 */
function questionNotation(rng) {
    const sorte = rng.pick(['ecrire', 'ecrire', 'lire', 'combien']);
    if (sorte === 'combien') return questionCombien(rng);
    const rel = rng.pick(['paralleles', 'perpendiculaires']);
    const f = deuxDroitesSurGrille(rng, rel);
    const noms = nommer(rng, rng.pick(['lettres', 'points']));
    const I = rel === 'paralleles' ? null : intersection(f.d1.p, f.d1.u, f.d2.p, f.d2.u);
    const traces = tracesDeDeux(f, noms, { grille: true, carreEn: I });
    const autre = rel === 'paralleles' ? 'perpendiculaires' : 'paralleles';
    const s = RELATIONS[rel].symbole, sAutre = RELATIONS[autre].symbole;
    const juste = `${noms.n1} ${s} ${noms.n2}`;
    // LES FAUTES QU'ON FAIT VRAIMENT : le mauvais symbole ; des crochets (ce
    // sont des segments) ; pas de parenthèses du tout.
    const sans = (n) => n.replace(/[()]/g, '');
    const crochets = (n) => n.replace('(', '[').replace(')', ']');
    if (sorte === 'ecrire') {
        const leurres = [
            { v: `${noms.n1} ${sAutre} ${noms.n2}`, why: `${sAutre} veut dire « ${RELATIONS[autre].mot} » : ce n'est pas ce que montre la figure.` },
            noms.points
                ? { v: `${crochets(noms.n1)} ${s} ${crochets(noms.n2)}`, why: 'Les crochets désignent des SEGMENTS. Une droite s\'écrit entre parenthèses.' }
                : { v: `${sans(noms.n1)} ${s} ${sans(noms.n2)}`, why: `Le nom d'une droite garde ses parenthèses : ${noms.n1}, pas ${sans(noms.n1)}.` },
            { v: `${sans(noms.n1)} ${sAutre} ${sans(noms.n2)}`, why: 'Deux fautes : le symbole, et les parenthèses du nom des droites.' }
        ];
        return {
            marche: 'notation', enonce: `Comment écrit-on, avec un symbole, ce que montre la figure ?`, traces,
            reponse: juste, cle: `ecrire-${rel}-${noms.n1}`,
            choix: [{ value: juste, label: juste, correct: true }, ...leurres.map(l => ({ value: l.v, label: l.v, why: l.why }))],
            explication: `${noms.n1} et ${noms.n2} sont ${RELATIONS[rel].mot} : on écrit ${juste}. Le symbole ${s} se lit « est ${rel === 'paralleles' ? 'parallèle' : 'perpendiculaire'} à ».`,
            indices: [
                rel === 'paralleles' ? 'Elles ont la même pente : elles sont parallèles.' : 'Le petit carré : elles sont perpendiculaires.',
                '// se lit « est parallèle à », ⊥ se lit « est perpendiculaire à ». Et une droite garde ses parenthèses.',
                `On écrit ${juste}.`
            ],
            papier: `Écris avec un symbole : ………………`,
            reponsePapier: juste
        };
    }
    // LIRE : du symbole à la phrase.
    const notee = `${noms.n1} ${s} ${noms.n2}`;
    const motLu = rel === 'paralleles' ? 'parallèle' : 'perpendiculaire';
    const motAutre = rel === 'paralleles' ? 'perpendiculaire' : 'parallèle';
    const juste2 = `La droite ${noms.n1} est ${motLu} à la droite ${noms.n2}.`;
    const leurres2 = [
        { v: `La droite ${noms.n1} est ${motAutre} à la droite ${noms.n2}.`, why: `${s} veut dire « ${motLu} », pas « ${motAutre} ».` },
        { v: noms.points ? `Le segment ${crochets(noms.n1)} est ${motLu} au segment ${crochets(noms.n2)}.` : `Le point ${sans(noms.n1)} est ${motLu} au point ${sans(noms.n2)}.`,
            why: 'Des parenthèses : ce sont des DROITES.' },
        { v: `La droite ${noms.n1} coupe la droite ${noms.n2}.`, why: rel === 'paralleles' ? 'Des parallèles ne se coupent jamais.' : `Elle la coupe, oui — mais ${s} dit plus : à angle droit.` }
    ];
    return {
        marche: 'notation', enonce: `Comment se lit « ${notee} » ?`, traces,
        reponse: juste2, cle: `lire-${rel}-${noms.n1}`,
        choix: [{ value: juste2, label: juste2, correct: true }, ...leurres2.map(l => ({ value: l.v, label: l.v, why: l.why }))],
        explication: `« ${notee} » se lit : ${juste2}`,
        indices: [
            '// se lit « est parallèle à », ⊥ se lit « est perpendiculaire à ».',
            'Les parenthèses désignent des droites ; les crochets, des segments.',
            `« ${notee} » se lit : ${juste2}`
        ],
        papier: `« ${notee} » se lit : ………………`,
        reponsePapier: juste2
    };
}

/**
 * « LA » PERPENDICULAIRE, ET NON « UNE ». Rémy : « Oui pour LA plutôt que une ».
 * Il y a une infinité de perpendiculaires à (d) ; une seule passe par A. C'est
 * pour cela qu'on écrit LA perpendiculaire à (d) passant par A — le mot dit
 * qu'il n'y en a qu'une, et c'est une vraie idée de mathématiques.
 */
function questionCombien(rng) {
    const rel = rng.pick(['perpendiculaires', 'paralleles']);
    const parA = rng.int(0, 2) > 0;
    const mot = rel === 'perpendiculaires' ? 'perpendiculaires' : 'parallèles';
    const p = noeud(rng.int(2, 8), rng.int(3, 7));
    const u = directionGrille(rng.pick(PENTES));
    const traces = [...quadrillage(), ...droiteTracee({ p, u, nom: '(d)' })];
    let A = null;
    for (let e = 0; e < 40 && !A; e++) {
        const q = noeud(rng.int(2, 8), rng.int(2, 8));
        const n = { x: -u.y, y: u.x };
        if (Math.abs((q.x - p.x) * n.x + (q.y - p.y) * n.y) > 14) A = q;
    }
    if (parA) traces.push(...pointTrace(A, 'A'));
    const enonce = parA
        ? `Combien de droites ${mot} à (d) passent par le point A ?`
        : `Combien y a-t-il de droites ${mot} à (d) ?`;
    const juste = parA ? 'une' : 'infinite';
    const choix = [
        { value: 'une', label: 'Une seule', correct: juste === 'une',
            why: juste === 'une' ? undefined : 'Sans point imposé, on peut en tracer partout : il y en a une infinité.' },
        { value: 'deux', label: 'Deux', correct: false, why: 'Par un point donné, il n\'en passe qu\'une seule.' },
        { value: 'infinite', label: 'Une infinité', correct: juste === 'infinite',
            why: juste === 'infinite' ? undefined : 'Il y en a une infinité en tout, mais une SEULE passe par A.' },
        { value: 'aucune', label: 'Aucune', correct: false, why: 'Il y en a toujours : on peut toujours en tracer une.' }
    ];
    const article = rel === 'perpendiculaires' ? 'la perpendiculaire' : 'la parallèle';
    return {
        marche: 'notation', enonce, traces, reponse: juste, cle: `combien-${rel}-${parA}`,
        choix,
        explication: parA
            ? `Par le point A, il passe UNE SEULE droite ${mot.slice(0, -1)} à (d). C'est pour cela qu'on dit « ${article} à (d) passant par A » — avec LA, parce qu'il n'y en a qu'une.`
            : `Il y en a une infinité : on peut en tracer par n'importe quel point. C'est en imposant un point que l'on peut dire « ${article} à (d) passant par A ».`,
        indices: [
            'Imagine que tu tiens l\'équerre (ou la règle) contre (d), et que tu la fais glisser.',
            parA ? 'Combien de positions passent EXACTEMENT par A ?' : 'Tu peux t\'arrêter n\'importe où : combien de positions possibles ?',
            parA ? 'Une seule : c\'est pour cela qu\'on dit LA.' : 'Une infinité.'
        ],
        papier: `${enonce} ………………`,
        reponsePapier: parA ? 'une seule' : 'une infinité'
    };
}

/**
 * MARCHE 4 — RAISONNER SANS TRACER : les trois propriétés du cours de sixième,
 * et le cas où l'on ne peut rien conclure.
 */
export const PROPRIETES_DROITES = {
    deuxPerp: 'si deux droites sont perpendiculaires à une même droite, alors elles sont parallèles',
    parPerp: 'si deux droites sont parallèles, toute droite perpendiculaire à l\'une est perpendiculaire à l\'autre',
    deuxPar: 'si deux droites sont parallèles à une même droite, alors elles sont parallèles entre elles'
};

function questionRaisonner(rng) {
    const cas = rng.pick(['deuxPerp', 'parPerp', 'deuxPar', 'rien']);
    const base = rng.pick([[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2]]);
    const u = directionGrille(base), v = directionGrille(perpendiculaire(base));
    const n = ['(d₁)', '(d₂)', '(d₃)'];
    const traces = [];
    let enonce, juste, faits = '';
    const c = { x: 50, y: 50 };
    if (cas === 'deuxPar') {
        // Trois parallèles ; l'énoncé dit deux des relations.
        const ps = [-24, 2, 26].map(k => plus(c, v, k));
        const ordre = rng.int(0, 1) ? [0, 2, 1] : [1, 0, 2];
        ps.forEach((p, i) => traces.push(...droiteTracee({ p, u, nom: n[ordre[i]], place: 0.88 })));
        faits = `On sait que ${n[0]} // ${n[2]} et que ${n[1]} // ${n[2]}. `;
        enonce = `${faits}Que peut-on dire de ${n[0]} et ${n[1]} ?`;
        juste = 'par-deuxPar';
    } else {
        // Une transversale (d₃) et deux droites qui la coupent.
        const t1 = plus(c, u, -22), t2 = plus(c, u, 20);
        traces.push(...droiteTracee({ p: c, u, nom: n[2], place: 0.9 }));
        const pres = cas === 'rien' ? directionGrille(rng.pick([[1, 0], [0, 1]]).map((x, i) => x)) : v;
        const v2 = cas === 'rien' ? (() => {
            // Presque perpendiculaire, et PAS codée : on ne peut rien affirmer.
            const a = Math.atan2(-v.y, v.x) * 180 / Math.PI + rng.pick([-5, -4, 4, 5]);
            return direction(a);
        })() : v;
        void pres;
        traces.push(...droiteTracee({ p: t1, u: v, nom: n[0], place: 0.12, cote: -1 }));
        traces.push(...droiteTracee({ p: t2, u: v2, nom: n[1], place: 0.12, cote: -1 }));
        if (cas === 'deuxPerp' || cas === 'rien') {
            traces.push(carre(t1, u, v));
            if (cas === 'deuxPerp') traces.push(carre(t2, u, v));
            enonce = `Que peut-on dire de ${n[0]} et ${n[1]} ?`;
            juste = cas === 'deuxPerp' ? 'par-deuxPerp' : 'rien';
        } else {
            // On sait d₁ // d₂, et d₃ ⊥ d₁ (codé) : que dire de d₃ et d₂ ?
            traces.push(carre(t1, u, v));
            faits = `On sait que ${n[0]} // ${n[1]}. `;
            enonce = `${faits}Que peut-on dire de ${n[2]} et ${n[1]} ?`;
            juste = 'perp-parPerp';
        }
    }
    const LIBELLES = {
        'par-deuxPerp': `${n[0]} // ${n[1]}, car ${PROPRIETES_DROITES.deuxPerp}.`,
        'par-deuxPar': `${n[0]} // ${n[1]}, car ${PROPRIETES_DROITES.deuxPar}.`,
        'perp-parPerp': `${n[2]} ⊥ ${n[1]}, car ${PROPRIETES_DROITES.parPerp}.`,
        rien: `On ne peut rien conclure : aucun angle droit n'est codé entre ${n[1]} et ${n[2]}.`
    };
    const AUTRES = {
        'par-deuxPerp': ['perp-faux', 'rien', 'par-deuxPar'],
        'par-deuxPar': ['par-deuxPerp', 'perp-faux', 'rien'],
        'perp-parPerp': ['par-faux', 'rien', 'par-deuxPerp'],
        rien: ['par-deuxPerp', 'perp-faux', 'par-deuxPar']
    };
    const LEURRES = {
        ...LIBELLES,
        'perp-faux': `${n[0]} ⊥ ${n[1]}, car elles sont toutes les deux perpendiculaires à ${n[2]}.`,
        'par-faux': `${n[2]} // ${n[1]}, car ${n[1]} est parallèle à ${n[0]}.`
    };
    const POURQUOI = {
        'par-deuxPerp': 'Ce n\'est pas cette propriété qui s\'applique ici : relis ce que la figure et l\'énoncé disent.',
        'par-deuxPar': 'L\'énoncé ne dit pas que ces deux droites sont parallèles à une même troisième.',
        'perp-parPerp': 'Cette propriété demande deux parallèles et une perpendiculaire.',
        rien: 'Ici, on peut conclure : relis les codages et l\'énoncé.',
        'perp-faux': 'Deux droites perpendiculaires à une même droite sont PARALLÈLES, pas perpendiculaires.',
        'par-faux': 'Une perpendiculaire à l\'une de deux parallèles est perpendiculaire à l\'autre, pas parallèle.'
    };
    const choix = [
        { value: juste, label: LIBELLES[juste], correct: true },
        ...AUTRES[juste].map(id => ({ value: id, label: LEURRES[id], why: POURQUOI[id] }))
    ];
    return {
        marche: 'raisonner', enonce, traces, reponse: juste, cle: `raisonner-${cas}-${base}`,
        choix,
        explication: LIBELLES[juste],
        indices: [
            'Fais la liste de ce que tu SAIS : les petits carrés de la figure, et ce que dit l\'énoncé.',
            'Les trois propriétés : deux perpendiculaires à une même droite sont parallèles ; deux parallèles à une même droite sont parallèles ; une perpendiculaire à l\'une de deux parallèles est perpendiculaire à l\'autre.',
            LIBELLES[juste]
        ],
        papier: `${enonce} ………………`,
        reponsePapier: LIBELLES[juste]
    };
}

// ── MARCHE 5 — LE PLAN DU QUARTIER ─────────────────────────────────────────
//
// Rémy : « j'adore le plan, bonne idée », puis, devant la première version —
// quatre bandes orange sur le quadrillage du cahier : « fais qqch de plus
// réaliste et joli ! »
//
// UN VRAI PLAN, DONC : un sol, des maisons rangées le long des rues, un square
// et ses arbres, une rose des vents. Les rues ont un bord et une chaussée,
// comme sur une carte, et l'on reconnaît les GRANDES voies — avenues et
// boulevards, plus larges et dorées — des petites rues blanches.
//
// CE QUI NE BOUGE PAS, C'EST LA RÈGLE. Les rues restent des DROITES (aucune
// courbe qui ferait hésiter), et le croisement à angle droit porte son petit
// carré : c'est lui seul qui permet de dire « perpendiculaires ». Les
// parallèles se voient sans quadrillage : elles gardent le même écart d'un
// bord à l'autre, et les maisons s'alignent entre elles.

const NOMS_DE_RUES = ['rue des Lilas', 'rue Pasteur', 'avenue Victor-Hugo', 'boulevard de la Gare',
    'rue du Moulin', 'rue des Écoles', 'avenue Jean-Jaurès', 'rue de la Poste', 'chemin des Vignes',
    'rue Voltaire'];
const NOMS_DE_SQUARES = ['Square', 'Jardin public', 'Parc', 'Square des Tilleuls'];

/** Demi-largeur d'une chaussée, en centièmes du plan : les grandes voies sont plus larges. */
export const grandeVoie = (nom) => /^(avenue|boulevard)/.test(nom);
const demiChaussee = (nom) => (grandeVoie(nom) ? 3.5 : 2.8);
export const BORD = 0.75;

/** La distance SIGNÉE d'un point à l'axe d'une rue. */
const cote = (q, r) => (q.x - r.p.x) * -r.u.y + (q.y - r.p.y) * r.u.x;

/**
 * UN RECTANGLE EST-IL À L'ÉCART DE TOUTES LES RUES ? Ses quatre coins doivent
 * être du même côté de chaque axe, et assez loin : sans cela, une rue en biais
 * passerait entre deux coins sans qu'aucun ne la touche.
 */
function aLEcart(coins, rues, marge) {
    for (const r of rues) {
        const s = coins.map(q => cote(q, r));
        const tous = s.every(v => v > 0) || s.every(v => v < 0);
        if (!tous || Math.min(...s.map(Math.abs)) < demiChaussee(r.nom) + BORD + marge) return false;
    }
    return true;
}
const coinsDuRect = (x0, y0, x1, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
const arrPts = (pts) => pts.map(p => ({ x: arr(p.x), y: arr(p.y) }));

/** Deux quadrilatères convexes se chevauchent-ils ? (séparation par les côtés) */
function chevauchent(a, b) {
    for (const poly of [a, b]) {
        for (let i = 0; i < poly.length; i++) {
            const p = poly[i], q = poly[(i + 1) % poly.length];
            const ax = { x: -(q.y - p.y), y: q.x - p.x };
            const proj = (pts) => pts.map(m => m.x * ax.x + m.y * ax.y);
            const pa = proj(a), pb = proj(b);
            if (Math.max(...pa) <= Math.min(...pb) || Math.max(...pb) <= Math.min(...pa)) return false;
        }
    }
    return true;
}

export function planDuQuartier(rng) {
    const noms = rng.shuffle([...NOMS_DE_RUES]).slice(0, 4);
    // Deux rues parallèles, une rue perpendiculaire, une rue en biais. Le plan
    // peut être retourné d'un quart de tour.
    const tourne = rng.int(0, 1) === 1;
    const T = (p) => (tourne ? { x: 100 - p.y, y: p.x } : p);
    const H = (dx, dy) => (tourne ? directionGrille([dy, dx]) : directionGrille([dx, dy]));
    const y1 = rng.pick([20, 30]), y2 = rng.pick([70, 80]), x3 = rng.pick([40, 50, 60]);
    const rues = [
        { nom: noms[0], p: T({ x: 50, y: y1 }), u: H(1, 0), role: 'h1' },
        { nom: noms[1], p: T({ x: 50, y: y2 }), u: H(1, 0), role: 'h2' },
        { nom: noms[2], p: T({ x: x3, y: 50 }), u: H(0, 1), role: 'v' },
        // LA RUE EN BIAIS CROISE LES DEUX PARALLÈLES SUR LE PLAN : passant par
        // (c, 50) à 45°, elle les coupe à c ± 30 — d'où c entre 40 et 60, et
        // jamais sur la rue perpendiculaire.
        { nom: noms[3], p: T({ x: x3 === 50 ? rng.pick([40, 60]) : 50, y: 50 }), u: H(1, rng.pick([1, -1])), role: 'b' }
    ];
    const traces = [{ k: 'fond' }];

    // LE SQUARE : un pâté de quatre cases à l'écart des rues, s'il en est un.
    const S = 7.5;
    const cases = [];
    for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) cases.push([i, j]);
    const prises = new Set();
    const libresPourSquare = cases.filter(([i, j]) => i < 12 && j < 12
        && aLEcart(coinsDuRect(i * S + 1.2, j * S + 1.2, (i + 2) * S - 0.4, (j + 2) * S - 0.4), rues, 0.8)
        && (i + 2) * S < 99 && (j + 2) * S < 99);
    let square = null;
    if (libresPourSquare.length) {
        const [i, j] = rng.pick(libresPourSquare);
        const x0 = i * S + 1.2, y0 = j * S + 1.2, x1 = (i + 2) * S - 0.4, y1b = (j + 2) * S - 0.4;
        square = { x0, y0, x1, y1: y1b };
        for (const [a, b] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) prises.add(`${a},${b}`);
        traces.push({ k: 'parc', pts: arrPts(coinsDuRect(x0, y0, x1, y1b)) });
        // Des arbres en quinconce, un peu dérangés : une rangée trop régulière
        // fait un damier, pas un jardin.
        for (let ax = x0 + 2.2; ax < x1 - 1.4; ax += 3.6) {
            for (let ay = y0 + 2.2; ay < y1b - 1.4; ay += 3.4) {
                if (rng.int(0, 5) === 0) continue;
                // La bande du milieu reste à l'herbe : le nom du square s'y écrit.
                if (x1 - x0 > 12 && Math.abs(ay - (y0 + y1b) / 2) < 2.2) continue;
                traces.push({ k: 'arbre', x: arr(ax + rng.int(-6, 6) / 10), y: arr(ay + rng.int(-6, 6) / 10),
                    r: arr(1.2 + rng.int(0, 6) / 10) });
            }
        }
    }

    // LA ROSE DES VENTS, dans le coin le plus dégagé.
    const coins = [{ x: 8, y: 9 }, { x: 92, y: 9 }, { x: 8, y: 91 }, { x: 92, y: 91 }];
    const nord = coins.map(c => ({ c, ok: aLEcart(coinsDuRect(c.x - 4.5, c.y - 6, c.x + 4.5, c.y + 5), rues, 0.6)
        && !(square && c.x + 5 > square.x0 && c.x - 5 < square.x1 && c.y + 6 > square.y0 && c.y - 6 < square.y1) }))
        .filter(o => o.ok).map(o => o.c)[0] || null;

    // LES MAISONS BORDENT LES RUES, façade tournée vers elles — y compris le
    // long de la rue en biais. Regardé : une maison par case du quadrillage
    // faisait un damier, pas un quartier. Les grandes voies d'abord, puis les
    // petites rues comblent ce qui reste ; une parcelle sur sept reste vide.
    const occupe = [];
    if (square) occupe.push(coinsDuRect(square.x0 - 0.6, square.y0 - 0.6, square.x1 + 0.6, square.y1 + 0.6));
    if (nord) occupe.push(coinsDuRect(nord.x - 4, nord.y - 6.5, nord.x + 4, nord.y + 6.5));
    const dedans = (pts, m = 1) => pts.every(q => q.x > m && q.x < 100 - m && q.y > m && q.y < 100 - m);
    for (const r of [...rues.filter(x => grandeVoie(x.nom)), ...rues.filter(x => !grandeVoie(x.nom))]) {
        const n = { x: -r.u.y, y: r.u.x };
        for (const s of [1, -1]) {
            let t = -75 + rng.int(0, 30) / 10;
            while (t < 75) {
                const w = 3.8 + rng.int(0, 30) / 10, prof = 3.4 + rng.int(0, 22) / 10;
                const recul = demiChaussee(r.nom) + BORD + 0.8 + rng.int(0, 6) / 10;
                const avant = plus(plus(r.p, r.u, t), n, s * recul);
                const pts = [avant, plus(avant, r.u, w), plus(plus(avant, r.u, w), n, s * prof), plus(avant, n, s * prof)];
                t += w + 0.7 + rng.int(0, 8) / 10;
                if (rng.int(0, 6) === 0 || !dedans(pts) || !aLEcart(pts, rues, 0.4)) continue;
                if (occupe.some(o => chevauchent(o, pts))) continue;
                occupe.push(pts);
                traces.push({ k: 'bati', pts: arrPts(pts) });
            }
        }
    }
    // DES ARBRES DANS LES JARDINS DE DERRIÈRE, là où rien d'autre ne tient.
    for (let essai = 0, poses = 0; essai < 160 && poses < 16; essai++) {
        const c = { x: rng.int(30, 970) / 10, y: rng.int(30, 970) / 10 };
        const ray = 1.1 + rng.int(0, 6) / 10;
        const boite = coinsDuRect(c.x - ray - 0.3, c.y - ray - 0.3, c.x + ray + 0.3, c.y + ray + 0.3);
        if (!aLEcart(boite, rues, 0.2) || occupe.some(o => chevauchent(o, boite))) continue;
        occupe.push(boite);
        traces.push({ k: 'arbre', x: arr(c.x), y: arr(c.y), r: arr(ray) });
        poses++;
    }

    // LES RUES, d'un bord du plan à l'autre.
    for (const r of rues) {
        const seg = couperAuCadre(r.p, r.u, { min: -1, max: 101 });
        traces.push({ k: 'route', pts: arrPts(seg), l: demiChaussee(r.nom), grande: grandeVoie(r.nom) });
    }
    // LE NOM S'ÉCRIT SUR LA RUE, comme sur un vrai plan, et dans le plus long
    // tronçon entre deux croisements. Posé à côté, à une place fixe, il
    // chevauchait la rue voisine : regardé sur la fiche, « rue Pasteur » et
    // « rue des Écoles » se croisaient au même carrefour que leurs rues.
    for (const r of rues) {
        const [a, b] = couperAuCadre(r.p, r.u, { min: 0, max: 100 });
        const long = Math.hypot(b.x - a.x, b.y - a.y);
        const coupes = [0, long];
        for (const o of rues) {
            if (o === r) continue;
            const X = intersection(r.p, r.u, o.p, o.u);
            if (X && X.x >= 0 && X.x <= 100 && X.y >= 0 && X.y <= 100) coupes.push((X.x - a.x) * r.u.x + (X.y - a.y) * r.u.y);
        }
        coupes.sort((m, n) => m - n);
        let g = 0;
        for (let i = 1; i < coupes.length; i++) if (coupes[i] - coupes[i - 1] > coupes[g + 1] - coupes[g]) g = i - 1;
        const libre = coupes[g + 1] - coupes[g] - 8;
        const taille = Math.max(2.2, Math.min(demiChaussee(r.nom) * 1.15, libre / (r.nom.length * 0.5)));
        const q = plus(a, r.u, (coupes[g] + coupes[g + 1]) / 2);
        let rot = Math.atan2(r.u.y, r.u.x) * 180 / Math.PI;
        if (rot > 90) rot -= 180;
        if (rot < -90) rot += 180;
        traces.push({ k: 'texte', x: arr(q.x), y: arr(q.y), t: r.nom, taille: arr(taille), rot, rue: true, grande: grandeVoie(r.nom) });
    }
    if (square && square.x1 - square.x0 > 12) {
        const nomSquare = rng.pick(NOMS_DE_SQUARES.filter(n => n.length * 1.3 < square.x1 - square.x0));
        if (nomSquare) traces.push({ k: 'texte', x: arr((square.x0 + square.x1) / 2), y: arr((square.y0 + square.y1) / 2),
            t: nomSquare, taille: 2.4, lieu: true });
    }
    // Le petit carré au croisement de la rue perpendiculaire et d'une parallèle,
    // posé SUR la chaussée : c'est là qu'on regarde.
    const v = rues[2], h = rues[rng.int(0, 1)];
    // LES LIGNES DU MILIEU, puis le petit carré là où elles se croisent.
    // Rémy : « l'angle droit là est bizarre non peut faire les lignes de
    // milieu de route ». Posé au coin du trottoir, le carré codait l'angle de
    // deux trottoirs ; or les droites dont on parle sont les AXES des rues. Ils
    // traversent les carrefours, et le carré tient DANS le carrefour.
    for (const r of rues) {
        traces.push({ k: 'axe', pts: arrPts(couperAuCadre(r.p, r.u, { min: 0, max: 100 })), grande: grandeVoie(r.nom) });
    }
    const cote2 = 0.9 * Math.min(demiChaussee(v.nom), demiChaussee(h.nom));
    const I = intersection(v.p, v.u, h.p, h.u);
    const angle = { ...carre(I, h.u, v.u, cote2), plan: true };
    // Rempli d'un rouge léger : tenu dans le carrefour, un carré au trait seul
    // ne faisait que huit pixels, et l'œil le cherchait.
    traces.push({ k: 'coin', pts: [{ x: arr(I.x), y: arr(I.y) }, ...angle.pts] }, angle);
    if (nord) traces.push({ k: 'nord', x: nord.x, y: nord.y });
    return { rues, traces, carreAvec: h.role };
}

/** Un identifiant par plan : deux plans sur une page ne partagent pas leur découpe. */
let numeroDePlan = 0;

/**
 * LE PLAN EN SVG. Les couleurs sont celles d'une carte imprimée et ne suivent
 * pas le thème : un plan est un objet qu'on regarde, comme une photo — en
 * thème sombre, il reste une feuille claire posée sur l'écran.
 */
export function planSvg(traces, { aria = 'Le plan d\'un quartier', taille = 300 } = {}) {
    const k = taille / 100;
    const T = (v) => arr(v * k);
    const id = `drp-${++numeroDePlan}`;
    const chemin = (pts, ferme) => pts.map((p, i) => `${i ? 'L' : 'M'}${T(p.x)} ${T(p.y)}`).join(' ') + (ferme ? ' Z' : '');
    const de = (sorte) => traces.filter(t => t.k === sorte);
    const routes = de('route');
    let d = `<rect class="drp-sol" x="0" y="0" width="${taille}" height="${taille}"/>`;
    for (const t of de('parc')) d += `<path class="drp-parc" d="${chemin(t.pts, true)}"/>`;
    for (const t of de('arbre')) d += `<circle class="drp-arbre" cx="${T(t.x)}" cy="${T(t.y)}" r="${T(t.r)}"/>`;
    for (const t of de('bati')) d += `<path class="drp-bati" d="${chemin(t.pts, true)}"/>`;
    // LES BORDS D'ABORD, TOUTES LES CHAUSSÉES ENSUITE : ainsi les carrefours se
    // fondent, au lieu qu'une rue barre l'autre d'un trait. Et les grandes
    // voies passent par-dessus les petites, comme sur une vraie carte.
    for (const t of routes) d += `<path class="drp-bord${t.grande ? ' drp-bord--grande' : ''}" d="${chemin(t.pts)}" stroke-width="${T(2 * (t.l + BORD))}"/>`;
    for (const t of [...routes.filter(r => !r.grande), ...routes.filter(r => r.grande)]) {
        d += `<path class="drp-chaussee${t.grande ? ' drp-chaussee--grande' : ''}" d="${chemin(t.pts)}" stroke-width="${T(2 * t.l)}"/>`;
    }
    for (const t of de('axe')) d += `<path class="drp-axe${t.grande ? ' drp-axe--grande' : ''}" d="${chemin(t.pts)}"/>`;
    for (const t of traces) {
        if (t.k === 'texte') {
            const rot = t.rot ? ` transform="rotate(${arr(t.rot)} ${T(t.x)} ${T(t.y)})"` : '';
            // Le nom d'une rue s'écrit sur sa ligne du milieu : un liseré de la
            // couleur de la chaussée interrompt les tirets sous les lettres.
            d += `<text class="${t.lieu ? 'drp-lieu' : `drp-nom${t.grande ? ' drp-nom--grande' : ''}`}" x="${T(t.x)}" y="${T(t.y)}" font-size="${T(t.taille)}"
                text-anchor="middle" dominant-baseline="central"${rot}>${esc(t.t)}</text>`;
        } else if (t.k === 'coin') {
            d += `<path class="drp-coin" d="${chemin(t.pts, true)}"/>`;
        } else if (t.k === 'ligne' && t.codage) {
            d += `<path class="drp-codage" d="${chemin(t.pts)}"/>`;
        } else if (t.k === 'nord') {
            const x = t.x, y = t.y;
            d += `<path class="drp-nord" d="${chemin([{ x, y: y - 4.6 }, { x: x + 2.2, y: y + 1.6 }, { x, y: y + 0.4 }, { x: x - 2.2, y: y + 1.6 }], true)}"/>`
                + `<text class="drp-nord-n" x="${T(x)}" y="${T(y + 4.4)}" font-size="${T(3.2)}" text-anchor="middle" dominant-baseline="central">N</text>`;
        }
    }
    return `<svg class="dr-svg dr-plan" viewBox="0 0 ${taille} ${taille}" role="img" aria-label="${esc(aria)}">`
        + `<defs><clipPath id="${id}"><rect x="0" y="0" width="${taille}" height="${taille}" rx="${T(4)}"/></clipPath></defs>`
        + `<g clip-path="url(#${id})">${d}</g>`
        + `<rect class="drp-cadre" x="0.5" y="0.5" width="${taille - 1}" height="${taille - 1}" rx="${T(4)}"/></svg>`;
}

function questionPlan(rng) {
    const plan = planDuQuartier(rng);
    const [h1, h2, v, b] = plan.rues;
    const sorte = rng.pick(['relation', 'relation', 'laquelle']);
    if (sorte === 'laquelle') {
        const cible = rng.int(0, 1) ? h1 : h2;
        const juste = cible === h1 ? h2 : h1;
        const Maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
        const enonce = `Quelle rue est parallèle à la ${cible.nom.replace(/^rue /, 'rue ')} ?`
            .replace('à la avenue', 'à l\'avenue').replace('à la boulevard', 'au boulevard').replace('à la chemin', 'au chemin');
        return {
            marche: 'plan', enonce, traces: plan.traces, reponse: juste.nom, cle: `plan-laquelle-${cible.nom}`,
            choix: [juste, v, b].map(r => ({ value: r.nom, label: Maj(r.nom), correct: r === juste,
                why: r === juste ? undefined : (r === v ? 'Elle croise la rue à angle droit : elle lui est perpendiculaire.' : 'Elle la croise en biais : elles sont sécantes.') })),
            explication: `${Maj(juste.nom)} et ${cible.nom} ont la même direction sur le plan : elles ne se croisent jamais. Elles sont parallèles.`,
            indices: ['Des rues parallèles ne se croisent jamais, même prolongées.', 'Suis-les du regard d\'un bord à l\'autre du plan : l\'écart entre elles reste le même, et les maisons s\'alignent entre elles.', `${Maj(juste.nom)}.`],
            papier: `${enonce} ………………`, reponsePapier: Maj(juste.nom)
        };
    }
    // UNE RELATION ENTRE DEUX RUES. La rue perpendiculaire n'est dite
    // perpendiculaire qu'à celle dont le croisement porte le carré ; à l'autre
    // parallèle, elle l'est aussi, et la propriété le dit — mais on ne la pose
    // qu'avec le carré, pour que la règle ne se contredise pas.
    const avecCarre = plan.carreAvec === 'h1' ? h1 : h2;
    const paire = rng.pick([[h1, h2, 'paralleles'], [v, avecCarre, 'perpendiculaires'], [b, rng.pick([h1, h2, v]), 'secantes']]);
    const [r1, r2, rel] = paire;
    const de = (nom) => (/^(rue|avenue)/.test(nom) ? `la ${nom}`.replace('la avenue', 'l\'avenue') : `le ${nom}`);
    const Maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const enonce = `${Maj(de(r1.nom))} et ${de(r2.nom)} sont…`;
    return {
        marche: 'plan', enonce, traces: plan.traces, reponse: rel, cle: `plan-${r1.nom}-${r2.nom}`,
        choix: MOTS.map(id => ({ value: id, label: RELATIONS[id].mot, correct: id === rel,
            why: id === rel ? undefined : (id === 'secantes' && rel === 'perpendiculaires'
                ? 'Elles se croisent, oui — et le petit carré dit à angle droit : « perpendiculaires » est plus précis.'
                : `Regarde comment ${de(r1.nom)} et ${de(r2.nom)} se croisent sur le plan, ou ne se croisent pas.`) })),
        explication: rel === 'paralleles'
            ? `${Maj(de(r1.nom))} et ${de(r2.nom)} suivent la même direction : elles ne se croisent jamais. Elles sont parallèles.`
            : rel === 'perpendiculaires'
                ? `${Maj(de(r1.nom))} croise ${de(r2.nom)} et le petit carré code un angle droit : elles sont perpendiculaires.`
                : `${Maj(de(r1.nom))} croise ${de(r2.nom)} en biais : elles sont sécantes.`,
        indices: ['Se croisent-elles sur le plan ?', 'Si elles se croisent, y a-t-il un petit carré au croisement ?', `Elles sont ${RELATIONS[rel].mot}.`],
        papier: `${Maj(de(r1.nom))} et ${de(r2.nom)} sont : ………………`,
        reponsePapier: RELATIONS[rel].mot
    };
}

/** UNE QUESTION de « Parallèles, Perpendiculaires, Sécantes », selon la marche. */
export function questionDeDroites(rng, marche = 'mot') {
    if (marche === 'plan') return questionPlan(rng);
    const q = marche === 'codage' ? questionCodage(rng)
        : marche === 'notation' ? questionNotation(rng)
            : marche === 'raisonner' ? questionRaisonner(rng) : questionMot(rng);
    placerLesNoms(q.traces);
    return q;
}

// ── « LA DROITE ROUGE » — la phrase en trois morceaux ──────────────────────
//
// Rémy : « je veux bien qu'on apprenne à écrire les notations à dire, la
// droite en rouge est la perpendiculaire à (d) passant par A. Idem pour les
// parallèles », et « médiatrice aussi ».
//
// LA PHRASE SE COMPOSE, ELLE NE SE CHOISIT PAS TOUTE FAITE : trois rangées
// d'étiquettes — ce qu'est la droite, par rapport à quoi, par quel point.
// Choisir parmi quatre phrases entières laisserait l'œil comparer des phrases ;
// composer oblige à décider chaque morceau, et c'est le morceau faux que la
// correction désigne.
//
// LA FIGURE EST SUR QUADRILLAGE : la parallèle rouge se lit à sa pente, la
// perpendiculaire rouge porte son petit carré, la médiatrice ses deux codages
// (l'angle droit et le milieu).
//
// AUCUNE AUTRE PHRASE NE DOIT ÊTRE VRAIE. (d') n'est jamais perpendiculaire ni
// parallèle à (d) : sinon la perpendiculaire rouge à (d) serait AUSSI la
// parallèle à (d'), et l'élève qui le dirait aurait raison. Et la droite rouge
// ne passe jamais par l'autre point.

export const MORCEAUX = {
    nature: [
        { value: 'parallele', label: 'la parallèle' },
        { value: 'perpendiculaire', label: 'la perpendiculaire' },
        { value: 'mediatrice', label: 'la médiatrice' }
    ],
    ref: [
        { value: 'd', label: 'à (d)' },
        { value: 'd2', label: "à (d')" },
        { value: 'AB', label: 'de [AB]' }
    ],
    point: [
        { value: 'A', label: 'passant par A' },
        { value: 'B', label: 'passant par B' },
        { value: 'rien', label: '(rien de plus)' }
    ]
};

const surLaDroite = (q, d, tol = 3) => {
    const n = { x: -d.u.y, y: d.u.x };
    return Math.abs((q.x - d.p.x) * n.x + (q.y - d.p.y) * n.y) < tol;
};

export const CAS_ROUGE = ['perpendiculaire-d-A', 'perpendiculaire-d2-B', 'parallele-d-A', 'parallele-d2-B',
    'perpendiculaire-d-B', 'parallele-d2-A', 'mediatrice'];

/**
 * UNE FIGURE DE « LA DROITE ROUGE ».
 * @returns {{traces, juste:{nature, ref, point}, phrase}}
 */
export function figureRouge(rng, cas = rng.pick(CAS_ROUGE)) {
    for (let essai = 0; essai < 300; essai++) {
        const a = rng.pick(PENTES);
        const b = rng.pick(PENTES);
        if (memePente(a, b) || pentesPerp(a, b)) continue;
        const d = { p: noeud(rng.int(3, 7), rng.int(3, 7)), u: directionGrille(a) };
        const d2 = { p: noeud(rng.int(3, 7), rng.int(3, 7)), u: directionGrille(b) };
        const I = intersection(d.p, d.u, d2.p, d2.u);
        if (!dansLeCadre(I, 14)) continue;
        const A = noeud(rng.int(2, 8), rng.int(2, 8)), B = noeud(rng.int(2, 8), rng.int(2, 8));
        if (A.x === B.x && A.y === B.y) continue;
        if (norme({ x: A.x - B.x, y: A.y - B.y }) < 24) continue;
        if ([A, B].some(P => surLaDroite(P, d, 6) || surLaDroite(P, d2, 6))) continue;
        const traces = [...quadrillage()];
        if (cas === 'mediatrice') {
            // [AB] tracé, la médiatrice en rouge — et (d) seule à côté, pour
            // que « à (d) » reste une étiquette possible et fausse.
            const ab = [a, b].find(() => true);
            void ab;
            const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
            const uAB = unitaire({ x: B.x - A.x, y: B.y - A.y });
            const vRouge = { x: -uAB.y, y: uAB.x };
            if (angleEntre(vRouge, d.u) < 15 || angleEntre(vRouge, d.u) > 75) continue;
            if (surLaDroite(M, d, 8)) continue;
            traces.push(...droiteTracee({ ...d, nom: '(d)' }));
            traces.push({ k: 'ligne', pts: [A, B] });
            traces.push(...droiteTracee({ p: M, u: vRouge, rouge: true }));
            traces.push(carre(M, uAB, vRouge, 3.6), ...marquesDuMilieu(A, B));
            traces.push(...pointTrace(A, 'A'), ...pointTrace(B, 'B'));
            return { traces: placerLesNoms(traces), juste: { nature: 'mediatrice', ref: 'AB', point: 'rien' } };
        }
        const [nature, refId, point] = cas.split('-');
        const ref = refId === 'd' ? d : d2;
        const P = point === 'A' ? A : B;
        const Q = point === 'A' ? B : A;
        const uRouge = nature === 'parallele' ? ref.u : { x: -ref.u.y, y: ref.u.x };
        const rouge = { p: P, u: uRouge };
        if (surLaDroite(Q, rouge, 6)) continue;
        // LA DROITE ROUGE NE PASSE PAS PAR LE CROISEMENT DE (d) ET (d') : vu sur
        // la fiche, la perpendiculaire à (d') y passait, et le petit carré posé
        // à ce croisement triple ne disait plus à QUI elle était perpendiculaire.
        // DEUX GARDES POUR UN SEUL DÉFAUT, et c'est mesuré : la distance J–I
        // ci-dessous l'empêche déjà pour la perpendiculaire. L'épreuve ne tombe
        // qu'en retirant les deux (`epreuveTombe`) ; chacune reste, parce que
        // celle-ci couvre aussi la parallèle.
        if (surLaDroite(I, rouge, 9)) continue;
        // La parallèle doit être bien distincte de sa référence.
        if (nature === 'parallele' && surLaDroite(P, ref, 10)) continue;
        if (!couperAuCadre(rouge.p, rouge.u)) continue;
        traces.push(...droiteTracee({ ...d, nom: '(d)' }));
        traces.push(...droiteTracee({ ...d2, nom: "(d')", place: 0.14, cote: -1 }));
        traces.push(...droiteTracee({ ...rouge, rouge: true }));
        if (nature === 'perpendiculaire') {
            const J = intersection(rouge.p, rouge.u, ref.p, ref.u);
            if (!dansLeCadre(J, 6)) continue;
            if (Math.hypot(J.x - I.x, J.y - I.y) < 14) continue;
            traces.push(carre(J, ref.u, rouge.u, 3.8));
        }
        traces.push(...pointTrace(A, 'A'), ...pointTrace(B, 'B'));
        return { traces: placerLesNoms(traces), juste: { nature, ref: refId, point } };
    }
    return figureRouge(rng, 'perpendiculaire-d-A');
}

/** La phrase, écrite. */
export function phraseDe(p) {
    const lab = (k, v) => (MORCEAUX[k].find(m => m.value === v) || {}).label || '…';
    const pt = p.point === 'rien' ? '' : ` ${lab('point', p.point)}`;
    return `La droite rouge est ${lab('nature', p.nature)} ${lab('ref', p.ref)}${pt}.`;
}

/**
 * JUGER LA PHRASE, MORCEAU PAR MORCEAU — et nommer le premier qui est faux.
 * @returns {{juste:boolean, faux:string|null, pourquoi:string}}
 */
export function jugerPhrase(juste, dite) {
    for (const k of ['nature', 'ref', 'point']) {
        if (dite[k] === juste[k]) continue;
        return { juste: false, faux: k, pourquoi: pourquoiMorceau(k, juste, dite) };
    }
    return { juste: true, faux: null, pourquoi: '' };
}

function pourquoiMorceau(k, j, d) {
    if (k === 'nature') {
        if (j.nature === 'mediatrice') return 'Le petit carré ET les deux codages du milieu : la droite rouge coupe [AB] en son milieu, à angle droit. C\'est la MÉDIATRICE de [AB].';
        if (j.nature === 'perpendiculaire') return 'Le petit carré dit que la droite rouge coupe sa droite à angle droit : c\'est LA PERPENDICULAIRE.';
        return 'La droite rouge a la même pente que sa droite sur le quadrillage : elles ne se coupent jamais. C\'est LA PARALLÈLE.';
    }
    if (k === 'ref') {
        if (j.ref === 'AB') return 'La médiatrice est celle d\'un SEGMENT : ici, [AB].';
        const nom = j.ref === 'd' ? '(d)' : "(d')";
        return j.nature === 'perpendiculaire'
            ? `Le petit carré est posé au croisement avec ${nom} : c'est à ${nom} qu'elle est perpendiculaire.`
            : `C'est avec ${nom} qu'elle a la même pente : c'est à ${nom} qu'elle est parallèle.`;
    }
    if (j.point === 'rien') return 'La médiatrice de [AB] est déjà une seule droite : il n\'y a rien à ajouter.';
    return `La droite rouge passe par le point ${j.point}, pas par ${d.point === 'rien' ? 'aucun point' : d.point}. Et il faut le dire : sans point, il y en aurait une infinité.`;
}
