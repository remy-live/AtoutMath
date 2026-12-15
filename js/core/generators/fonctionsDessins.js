// LES DESSINS DES FONCTIONS — la machine, le tableau, le repère.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 2 décembre : « fais moi des exercices sur les fonctions […] il faut que
// les indices soit visuel et clair ».
//
// TROIS DESSINS, ET CHACUN DIT UNE SEULE CHOSE :
//
//   · LA MACHINE — une fonction PART d'un nombre et ARRIVE à un autre. Des
//     cases, des flèches, l'opération écrite sur la flèche. Chercher un
//     antécédent, c'est la même machine remontée à l'envers : les flèches du
//     dessous repartent de la fin, chacune avec l'opération contraire.
//   · LE TABLEAU — une colonne est un couple. On allume LA colonne, et une
//     flèche dit dans quel sens on la lit : vers le bas pour une image, vers
//     le haut pour un antécédent.
//   · LE REPÈRE — on part d'un axe, on va jusqu'à la droite, on tourne vers
//     l'autre axe. Le chemin est en pointillés, avec sa flèche : c'est le
//     geste du doigt sur la feuille.
//
// CES DESSINS SONT DES ÉNONCÉS AUTANT QUE DES INDICES : le graphique de
// « lis l'image de 2 » est le même que celui de son indice, le chemin en plus.
// L'élève retrouve dans l'aide la figure qu'il regardait, pas une autre.
//
// AUCUNE COULEUR NE PORTE SEULE UNE INFORMATION : chaque droite a sa lettre,
// chaque nombre lu est écrit. Et le trait prend la couleur du texte
// (`currentColor`) : la carte d'indice a son fond à elle, en clair comme en
// sombre.
//
// Du texte et des nombres en entrée, une chaîne SVG en sortie : rien du DOM,
// rien des jeux. Une épreuve les garde sans navigateur.

/** Le moins typographique, comme partout dans les énoncés. */
const nb = (v) => String(v).replace('-', '−');

/** Les trois teintes des dessins. L'orange est « ce qu'on cherche ». */
export const TEINTES = { f: '#2563eb', g: '#ea580c', cherche: '#ea580c', lu: '#0d9488' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ───────────────────────────── LA MACHINE ─────────────────────────────── */

/**
 * LA MACHINE : des cases reliées par des flèches, l'opération sur la flèche.
 *
 * @param {object} o
 * @param {string[]} o.cases     ce qu'il y a dans chaque case, de gauche à droite
 * @param {string[]} o.fleches   l'opération de chaque flèche (une de moins que de cases)
 * @param {string[]} [o.retour]  les opérations CONTRAIRES, de droite à gauche —
 *        dessinées sous la machine, pour remonter vers un antécédent
 * @param {number[]} [o.cherche] les cases « qu'on cherche », cerclées d'orange
 * @param {string} [o.titre]     dit aux lecteurs d'écran ce que montre le dessin
 */
export function machineSvg(o) {
    const cases = o.cases || [];
    const n = cases.length;
    const L = 260;
    const larg = n >= 3 ? 58 : 70;
    const pas = n > 1 ? (L - larg) / (n - 1) : 0;
    const yCase = 26, hCase = 34;
    const retour = Array.isArray(o.retour) && o.retour.length === n - 1;
    const H = retour ? 118 : 72;
    const cherche = new Set(o.cherche || []);
    let g = '';
    for (let i = 0; i < n - 1; i++) {
        const x1 = i * pas + larg + 3, x2 = (i + 1) * pas - 3, y = yCase + hCase / 2;
        // L'ALLER : au-dessus de l'axe des cases, l'opération écrite sur la flèche.
        g += `<path d="M ${x1} ${y} L ${x2 - 6} ${y}" stroke="currentColor" stroke-width="2" fill="none"/>`
            + `<path d="M ${x2} ${y} l -8 -4.5 l 0 9 z" fill="currentColor"/>`
            + `<text x="${(x1 + x2) / 2}" y="${yCase - 4}" text-anchor="middle" font-size="13" font-weight="700" `
            + `fill="currentColor">${esc(o.fleches[i] || '')}</text>`;
        if (retour) {
            // LE RETOUR : dessous, de droite à gauche, en orange — c'est le
            // chemin qu'on prend pour remonter.
            const yr = yCase + hCase + 26;
            g += `<path d="M ${x2} ${yr} L ${x1 + 6} ${yr}" stroke="${TEINTES.cherche}" stroke-width="2" `
                + 'stroke-dasharray="5 3" fill="none"/>'
                + `<path d="M ${x1} ${yr} l 8 -4.5 l 0 9 z" fill="${TEINTES.cherche}"/>`
                + `<text x="${(x1 + x2) / 2}" y="${yr + 18}" text-anchor="middle" font-size="13" font-weight="700" `
                + `fill="${TEINTES.cherche}">${esc(o.retour[i] || '')}</text>`;
        }
    }
    cases.forEach((t, i) => {
        const x = i * pas;
        const vu = cherche.has(i);
        g += `<rect x="${x + 1}" y="${yCase}" width="${larg - 2}" height="${hCase}" rx="8" fill="none" `
            + `stroke="${vu ? TEINTES.cherche : 'currentColor'}" stroke-width="${vu ? 3 : 1.8}"/>`
            + `<text x="${x + larg / 2}" y="${yCase + hCase / 2 + 6}" text-anchor="middle" font-size="16" `
            + `font-weight="800" fill="${vu ? TEINTES.cherche : 'currentColor'}">${esc(t)}</text>`;
    });
    return `<svg class="fd-machine" viewBox="0 0 ${L} ${H}" role="img" aria-label="${esc(o.titre || 'La machine de la fonction')}">${g}</svg>`;
}

/* ───────────────────────────── LE TABLEAU ─────────────────────────────── */

/**
 * LE TABLEAU DE VALEURS, DESSINÉ : une colonne allumée, et le sens de lecture.
 *
 * @param {object} o
 * @param {Array<number|string>} o.xs   la ligne du haut
 * @param {Array<number|string>} o.ys   la ligne du bas
 * @param {number} [o.vu]     la colonne allumée (rang)
 * @param {'image'|'antecedent'} [o.sens]  la flèche : vers le bas, ou vers le haut
 * @param {{rangs:[number,number], haut:string, bas:string}} [o.ecarts]
 *        deux colonnes reliées, et ce qui les sépare en haut et en bas — pour
 *        lire un coefficient : « +3 » en x, « +9 » en f(x)
 * @param {string} [o.titre]
 */
export function tableauSvg(o) {
    const xs = o.xs || [], ys = o.ys || [];
    const n = xs.length;
    const L = 260, tete = 44, hLigne = 30;
    const c = (L - tete) / Math.max(1, n);
    const haut = o.ecarts ? 22 : 4, bas = o.ecarts ? 22 : 4;
    const H = haut + 2 * hLigne + bas;
    let g = '';
    if (Number.isInteger(o.vu) && o.vu >= 0 && o.vu < n) {
        g += `<rect x="${tete + o.vu * c}" y="${haut}" width="${c}" height="${2 * hLigne}" `
            + `fill="${TEINTES.cherche}" opacity=".22"/>`;
    }
    g += `<rect x="1" y="${haut}" width="${L - 2}" height="${2 * hLigne}" fill="none" stroke="currentColor" stroke-width="1.6"/>`
        + `<path d="M 1 ${haut + hLigne} L ${L - 1} ${haut + hLigne}" stroke="currentColor" stroke-width="1.2"/>`;
    for (let i = 0; i <= n; i++) {
        const x = tete + i * c;
        if (i < n || i === 0) g += `<path d="M ${x} ${haut} L ${x} ${haut + 2 * hLigne}" stroke="currentColor" stroke-width="1.2"/>`;
    }
    const mot = (t, x, y, gras, teinte) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" `
        + `font-weight="${gras ? 800 : 600}" fill="${teinte || 'currentColor'}">${esc(t)}</text>`;
    g += mot('x', tete / 2, haut + hLigne / 2 + 5, true) + mot('f(x)', tete / 2, haut + hLigne * 1.5 + 5, true);
    xs.forEach((v, i) => {
        // DANS LA COLONNE ALLUMÉE, LES NOMBRES SE POUSSENT D'UN CRAN pour
        // laisser la flèche à leur droite : à cinq colonnes, elle leur
        // marchait dessus.
        const vu = i === o.vu;
        const x = tete + i * c + c / 2 - (vu && o.sens ? 5 : 0);
        g += mot(typeof v === 'number' ? nb(v) : v, x, haut + hLigne / 2 + 5, vu);
        g += mot(typeof ys[i] === 'number' ? nb(ys[i]) : ys[i], x, haut + hLigne * 1.5 + 5, vu);
    });
    if (Number.isInteger(o.vu) && o.sens) {
        // LA FLÈCHE DIT LE SENS, à droite de la colonne allumée : vers le bas,
        // on lit une image ; vers le haut, un antécédent.
        const x = tete + o.vu * c + c - 7;
        const y1 = haut + 9, y2 = haut + 2 * hLigne - 9;
        const versLeBas = o.sens === 'image';
        g += `<path d="M ${x} ${versLeBas ? y1 : y2} L ${x} ${versLeBas ? y2 - 6 : y1 + 6}" stroke="${TEINTES.cherche}" stroke-width="2.4" fill="none"/>`
            + (versLeBas
                ? `<path d="M ${x} ${y2} l -4.5 -8 l 9 0 z" fill="${TEINTES.cherche}"/>`
                : `<path d="M ${x} ${y1} l -4.5 8 l 9 0 z" fill="${TEINTES.cherche}"/>`);
    }
    if (o.ecarts) {
        const [i, j] = o.ecarts.rangs;
        const xa = tete + i * c + c / 2, xb = tete + j * c + c / 2;
        const arc = (y, dy, texte, yTexte) => `<path d="M ${xa} ${y} Q ${(xa + xb) / 2} ${y + dy} ${xb - 4} ${y}" stroke="${TEINTES.cherche}" `
            + 'stroke-width="2" fill="none"/>'
            + `<path d="M ${xb} ${y} l -8 ${dy < 0 ? -1 : 1} l 2 ${dy < 0 ? 7 : -7} z" fill="${TEINTES.cherche}"/>`
            + `<text x="${(xa + xb) / 2}" y="${yTexte}" text-anchor="middle" font-size="13" font-weight="800" fill="${TEINTES.cherche}">${esc(texte)}</text>`;
        g += arc(haut - 2, -16, o.ecarts.haut, 11) + arc(haut + 2 * hLigne + 2, 16, o.ecarts.bas, H - 2);
    }
    return `<svg class="fd-tableau" viewBox="0 0 ${L} ${H}" role="img" aria-label="${esc(o.titre || 'Un tableau de valeurs')}">${g}</svg>`;
}

/* ───────────────────────────── LE REPÈRE ──────────────────────────────── */

/**
 * LE REPÈRE : un quadrillage, deux axes, une ou deux droites, et ce qu'on y lit.
 *
 * @param {object} o
 * @param {number} o.xmin @param {number} o.xmax
 * @param {number} o.ymin @param {number} o.ymax   la fenêtre, en unités entières
 * @param {Array<{a:number, b:number, nom?:string, teinte?:string}>} [o.droites]
 * @param {Array<{x:number, y:number, sens:'image'|'antecedent', teinte?:string}>} [o.lectures]
 *        un chemin en pointillés : de l'axe des x à la droite puis à l'axe des
 *        y (image), ou l'inverse (antécédent)
 * @param {Array<{x:number, y:number, nom?:string, teinte?:string}>} [o.points]
 * @param {{x:number, y:number, a:number}} [o.escalier] une marche : +1 en x, +a en y
 * @param {string} [o.titre]
 */
export function repereSvg(o) {
    const { xmin, xmax, ymin, ymax } = o;
    const u = 20, m = 14;
    const L = (xmax - xmin) * u + 2 * m, H = (ymax - ymin) * u + 2 * m;
    const X = (x) => m + (x - xmin) * u;
    const Y = (y) => m + (ymax - y) * u;
    let g = '';
    // LE QUADRILLAGE, discret : il sert à compter les carreaux, pas à se lire.
    for (let x = xmin; x <= xmax; x++) g += `<path d="M ${X(x)} ${Y(ymin)} L ${X(x)} ${Y(ymax)}" stroke="currentColor" stroke-width=".6" opacity=".28"/>`;
    for (let y = ymin; y <= ymax; y++) g += `<path d="M ${X(xmin)} ${Y(y)} L ${X(xmax)} ${Y(y)}" stroke="currentColor" stroke-width=".6" opacity=".28"/>`;
    // LES AXES, leurs flèches, et une graduation SUR DEUX numérotée dès que
    // la fenêtre est large : dix nombres de 9 px côte à côte se chevauchent.
    g += `<path d="M ${X(xmin) - 4} ${Y(0)} L ${X(xmax) + 6} ${Y(0)}" stroke="currentColor" stroke-width="1.8"/>`
        + `<path d="M ${X(xmax) + 11} ${Y(0)} l -8 -4 l 0 8 z" fill="currentColor"/>`
        + `<path d="M ${X(0)} ${Y(ymin) + 4} L ${X(0)} ${Y(ymax) - 6}" stroke="currentColor" stroke-width="1.8"/>`
        + `<path d="M ${X(0)} ${Y(ymax) - 11} l -4 8 l 8 0 z" fill="currentColor"/>`;
    // EN 13 ET NON 9,5, ET UNE SUR DEUX DÈS HUIT CARREAUX (audit visuel du
    // 15 décembre) : dans les quatre cartes de « Quel graphique pour quelle
    // fonction ? », au téléphone, le repère est réduit d'un cinquième et ses
    // nombres tombaient à 7,7 px. En 13, ils ne tiennent plus côte à côte à
    // chaque carreau — on en numérote un sur deux, le quadrillage compte le reste.
    const pasX = (xmax - xmin) > 7 ? 2 : 1, pasY = (ymax - ymin) > 7 ? 2 : 1;
    for (let x = xmin; x <= xmax; x++) {
        if (x === 0) continue;
        g += `<path d="M ${X(x)} ${Y(0) - 3} L ${X(x)} ${Y(0) + 3}" stroke="currentColor" stroke-width="1.4"/>`;
        if (x % pasX === 0) g += `<text x="${X(x)}" y="${Y(0) + 15}" text-anchor="middle" font-size="13" fill="currentColor">${nb(x)}</text>`;
    }
    for (let y = ymin; y <= ymax; y++) {
        if (y === 0) continue;
        g += `<path d="M ${X(0) - 3} ${Y(y)} L ${X(0) + 3} ${Y(y)}" stroke="currentColor" stroke-width="1.4"/>`;
        if (y % pasY === 0) g += `<text x="${X(0) - 6}" y="${Y(y) + 4.5}" text-anchor="end" font-size="13" fill="currentColor">${nb(y)}</text>`;
    }
    g += `<text x="${X(0) - 6}" y="${Y(0) + 15}" text-anchor="end" font-size="13" fill="currentColor">0</text>`;
    // LES COURBES (remarque 124 — Rémy : « on peut aussi avoir autre chose que
    // des fonctions linéaires et affines »). Échantillonnées tous les vingtièmes
    // de carreau, et COUPÉES AU CADRE comme les droites : le tracé s'interrompt
    // où la courbe sort du quadrillage, et reprend où elle y rentre.
    for (const c of o.courbes || []) {
        const teinte = c.teinte || TEINTES.f;
        let d = '', dedans = false;
        for (let k = 0; k <= (xmax - xmin) * 20; k++) {
            const x = xmin + k / 20, y = c.f(x);
            const ici = Number.isFinite(y) && y >= ymin && y <= ymax;
            if (ici) d += `${dedans ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)} `;
            dedans = ici;
        }
        if (d) g += `<path d="${d.trim()}" stroke="${teinte}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
        if (c.nom) {
            // LE NOM PRÈS DU HAUT DE LA COURBE, côté droit, loin des axes.
            const xs = [];
            for (let x = xmax - 0.6; x > xmin; x -= 0.25) xs.push(x);
            const x = xs.find(v => { const y = c.f(v); return y <= ymax - 0.6 && y >= ymin + 0.6 && Math.abs(v) > 0.8; });
            if (x !== undefined) {
                g += `<text x="${(X(x) + 10).toFixed(1)}" y="${(Y(c.f(x)) + 4).toFixed(1)}" font-size="13" font-weight="800" font-style="italic" fill="${teinte}">${esc(c.nom)}</text>`;
            }
        }
    }
    // LES DROITES, coupées au cadre. On calcule les deux points où chacune
    // entre et sort de la fenêtre : un trait qui dépasserait du quadrillage
    // ferait lire des carreaux qui n'existent pas.
    const lettresPosees = [];
    for (const d of o.droites || []) {
        const bouts = boutsDansLeCadre(d.a, d.b, xmin, xmax, ymin, ymax);
        if (!bouts) continue;
        const teinte = d.teinte || TEINTES.f;
        g += `<path d="M ${X(bouts[0].x).toFixed(1)} ${Y(bouts[0].y).toFixed(1)} L ${X(bouts[1].x).toFixed(1)} ${Y(bouts[1].y).toFixed(1)}" `
            + `stroke="${teinte}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
        if (d.nom) {
            // LA LETTRE PRÈS DU BOUT HAUT DE LA DROITE, et À CÔTÉ d'elle. Posée
            // au bout bas, elle tombait dans les nombres de l'axe — « f 4 »,
            // vu sur la planche. On la met aux quatre cinquièmes du trait, en
            // montant, décalée de onze pixels perpendiculairement, vers la
            // droite : jamais sur le trait, jamais sur un axe.
            const [bas, haut] = bouts[0].y <= bouts[1].y ? bouts : [bouts[1], bouts[0]];
            const vx = X(haut.x) - X(bas.x), vy = Y(haut.y) - Y(bas.y);
            const n = Math.hypot(vx, vy) || 1;
            // La normale qui part vers la droite de l'écran.
            let nx = -vy / n, ny = vx / n;
            if (nx < 0) { nx = -nx; ny = -ny; }
            // ET LOIN DES AXES : une droite raide qui longe l'axe vertical
            // posait sa lettre sur les nombres (« 4f », vu sur la planche). On
            // essaie plusieurs places le long du trait, la plus haute d'abord.
            //
            // ET LOIN DES AUTRES DROITES ET DES POINTS MARQUÉS : à deux droites,
            // la lettre de l'une se posait sur le croisement.
            const autres = (o.droites || []).filter(x => x !== d);
            const marques = [...(o.points || []), ...(o.lectures || [])];
            const libre = (px, py) => {
                if (Math.abs(px - X(0)) <= 17 || Math.abs(py - Y(0)) <= 17) return false;
                const x = xmin + (px - m) / u, y = ymax - (py - m) / u;
                if (autres.some(z => Math.abs(z.a * x + z.b - y) / Math.hypot(1, z.a) * u < 14)) return false;
                // NI SUR LA LETTRE D'UNE AUTRE DROITE : « gf », vu sur une carte.
                if (lettresPosees.some(q => Math.hypot(px - q.x, py - q.y) < 20)) return false;
                return !marques.some(q => Math.hypot(px - X(q.x), py - Y(q.y)) < 26);
            };
            let lx = 0, ly = 0;
            for (const t of [0.82, 0.62, 0.92, 0.4, 0.2, 0.08]) {
                lx = X(bas.x) + vx * t + nx * 11;
                ly = Y(bas.y) + vy * t + ny * 11 + 4;
                if (libre(lx, ly - 4)) break;
            }
            lettresPosees.push({ x: lx, y: ly - 4 });
            g += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" font-style="italic" fill="${teinte}">${esc(d.nom)}</text>`;
        }
    }
    if (o.escalier) {
        // LA MARCHE : un carreau vers la droite, puis ce qu'il faut monter (ou
        // descendre) pour retrouver la droite. C'est le coefficient, dessiné.
        const e = o.escalier;
        const t = TEINTES.cherche;
        g += `<path d="M ${X(e.x)} ${Y(e.y)} L ${X(e.x + 1)} ${Y(e.y)} L ${X(e.x + 1)} ${Y(e.y + e.a)}" stroke="${t}" stroke-width="2.4" stroke-dasharray="5 3" fill="none"/>`
            + `<text x="${X(e.x + 0.5)}" y="${Y(e.y) + (e.a >= 0 ? 12 : -5)}" text-anchor="middle" font-size="11" font-weight="800" fill="${t}">+1</text>`
            + `<text x="${X(e.x + 1) + 5}" y="${Y(e.y + e.a / 2) + 4}" font-size="11" font-weight="800" fill="${t}">${e.a >= 0 ? '+' : '−'}${Math.abs(e.a)}</text>`;
    }
    for (const l of o.lectures || []) {
        const t = l.teinte || TEINTES.cherche;
        const pointe = (x, y, dx, dy) => `<path d="M ${x} ${y} l ${-dx * 8 - dy * 4.5} ${-dy * 8 - dx * 4.5} l ${dy * 9} ${dx * 9} z" fill="${t}"/>`;
        const trait = (x1, y1, x2, y2) => `<path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="${t}" stroke-width="2.2" stroke-dasharray="5 3" fill="none"/>`;
        const sy = Math.sign(l.y) || 1, sx = Math.sign(l.x) || 1;
        if (l.sens === 'image') {
            // DE L'AXE DES x À LA DROITE, PUIS VERS L'AXE DES y.
            g += trait(X(l.x), Y(0), X(l.x), Y(l.y)) + (l.y !== 0 ? pointe(X(l.x), Y(l.y) + sy * 5, 0, -sy) : '')
                + trait(X(l.x), Y(l.y), X(0), Y(l.y)) + (l.x !== 0 ? pointe(X(0) + sx * 5, Y(l.y), -sx, 0) : '');
        } else {
            g += trait(X(0), Y(l.y), X(l.x), Y(l.y)) + (l.x !== 0 ? pointe(X(l.x) - sx * 5, Y(l.y), sx, 0) : '')
                + trait(X(l.x), Y(l.y), X(l.x), Y(0)) + (l.y !== 0 ? pointe(X(l.x), Y(0) - sy * 5, 0, sy) : '');
        }
        g += `<circle cx="${X(l.x)}" cy="${Y(l.y)}" r="4" fill="${t}"/>`;
    }
    for (const p of o.points || []) {
        const t = p.teinte || TEINTES.cherche;
        g += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.6" fill="${t}" stroke="#fff" stroke-width="1.2"/>`;
        if (p.nom) g += `<text x="${X(p.x) + 8}" y="${Y(p.y) - 7}" font-size="11" font-weight="800" fill="${t}">${esc(p.nom)}</text>`;
    }
    return `<svg class="fd-repere" viewBox="0 0 ${L} ${H}" role="img" aria-label="${esc(o.titre || 'Un repère')}">${g}</svg>`;
}

/**
 * LES DEUX POINTS OÙ LA DROITE y = ax + b ENTRE ET SORT DU CADRE, de gauche à
 * droite — ou null si elle n'y passe pas.
 */
export function boutsDansLeCadre(a, b, xmin, xmax, ymin, ymax) {
    const pts = [];
    const ajoute = (x, y) => {
        if (x < xmin - 1e-9 || x > xmax + 1e-9 || y < ymin - 1e-9 || y > ymax + 1e-9) return;
        if (!pts.some(p => Math.abs(p.x - x) < 1e-9 && Math.abs(p.y - y) < 1e-9)) pts.push({ x, y });
    };
    ajoute(xmin, a * xmin + b);
    ajoute(xmax, a * xmax + b);
    if (a !== 0) { ajoute((ymin - b) / a, ymin); ajoute((ymax - b) / a, ymax); }
    if (pts.length < 2) return null;
    pts.sort((p, q) => p.x - q.x);
    return [pts[0], pts[pts.length - 1]];
}

/**
 * LA FENÊTRE QUI MONTRE TOUT CE QU'ON DOIT LIRE, avec un carreau de marge, et
 * TOUJOURS L'ORIGINE : un repère sans son zéro ne se lit pas.
 *
 * @param {Array<{x:number, y:number}>} points ce qui doit être visible
 */
export function fenetrePour(points, { minLargeur = 8, minHauteur = 8 } = {}) {
    const xs = [0, ...points.map(p => p.x)], ys = [0, ...points.map(p => p.y)];
    let xmin = Math.min(...xs) - 1, xmax = Math.max(...xs) + 1;
    let ymin = Math.min(...ys) - 1, ymax = Math.max(...ys) + 1;
    // ON ÉLARGIT DES DEUX CÔTÉS, un carreau à la fois, en commençant par le
    // côté positif : c'est celui qu'on lit le plus.
    for (let i = 0; xmax - xmin < minLargeur; i++) { if (i % 2 === 0) xmax++; else xmin--; }
    for (let i = 0; ymax - ymin < minHauteur; i++) { if (i % 2 === 0) ymax++; else ymin--; }
    return { xmin, xmax, ymin, ymax };
}

/* ───────────────────────────── L'ÉQUATION ─────────────────────────────── */

/**
 * UNE ÉQUATION QU'ON RÉSOUT, ligne à ligne, les signes « = » alignés.
 *
 * ENTRE DEUX LIGNES, CE QU'ON FAIT AUX DEUX MEMBRES — « − 3 de chaque côté ».
 * C'est ce geste-là qu'on ne voit pas dans une suite d'égalités toutes nues,
 * et c'est lui qu'on oublie : l'élève qui écrit « 2x = 11 − 3 » sans savoir
 * pourquoi le 3 a changé de signe n'a pas résolu, il a recopié.
 *
 * @param {Array<{gauche:string, droite:string, note?:string}>} lignes
 *        `note` dit ce qu'on fait pour passer à la ligne SUIVANTE
 * @param {string} [titre]
 */
export function equationSvg(lignes, titre) {
    const L = 260, hLigne = 24, hNote = 22;
    let y = 18, g = '';
    lignes.forEach((l, i) => {
        const derniere = i === lignes.length - 1;
        const teinte = derniere ? TEINTES.cherche : 'currentColor';
        // LE « = » A DE L'AIR AUTOUR DE LUI : collé, « 2x − 3=−9 » se lit comme
        // un seul mot — vu sur la planche des indices.
        g += `<text x="117" y="${y}" text-anchor="end" font-size="16" font-weight="800" fill="${teinte}">${esc(l.gauche)}</text>`
            + `<text x="130" y="${y}" text-anchor="middle" font-size="16" font-weight="800" fill="${teinte}">=</text>`
            + `<text x="143" y="${y}" font-size="16" font-weight="800" fill="${teinte}">${esc(l.droite)}</text>`;
        y += derniere ? 0 : hLigne - 14;
        if (l.note && !derniere) {
            g += `<path d="M 130 ${y - 4} L 130 ${y + 8}" stroke="${TEINTES.lu}" stroke-width="2" fill="none"/>`
                + `<path d="M 130 ${y + 13} l -4.5 -8 l 9 0 z" fill="${TEINTES.lu}"/>`
                + `<text x="140" y="${y + 8}" font-size="11.5" font-weight="700" fill="${TEINTES.lu}">${esc(l.note)}</text>`;
            y += hNote;
        }
        y += derniere ? 8 : 14;
    });
    return `<svg class="fd-equation" viewBox="0 0 ${L} ${y}" role="img" aria-label="${esc(titre || 'La résolution de l\'équation')}">${g}</svg>`;
}
