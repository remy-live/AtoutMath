// LES DESSINS DES PROBABILITÉS À DEUX ÉPREUVES — le tableau et l'arbre.
//
// RÉMY, 8 décembre (remarque 120) : « Pour probabilités deux épreuves, illustre
// avec un arbre par exemple pour le lancer de deux dés ou un tableau, car
// c'est pas évident ».
//
// AVANT : les six marches de « Probabilités : deux épreuves » n'avaient AUCUN
// dessin. Les indices disaient « Dessine l'arbre », « Fais le tableau à double
// entrée » — c'est-à-dire qu'ils demandaient à l'élève précisément ce qui
// n'était pas évident pour lui.
//
// ── DEUX DESSINS, ET CE QU'ILS N'ONT PAS LE DROIT DE DIRE ───────────────────
//
//   · LE TABLEAU des deux dés : 6 lignes, 6 colonnes, 36 cases. Vide, il ne
//     dit rien de plus que l'énoncé — il montre seulement qu'il y a 36 cas, ce
//     qui est la leçon. Rempli des sommes, c'est un indice : il ne reste qu'à
//     compter les cases.
//   · L'ARBRE à deux niveaux : une branche par issue de la première épreuve,
//     et au bout de CHACUNE, celles de la seconde. Avec ses probabilités sur
//     les branches (en colonnes, jamais « 1/6 » à plat), c'est le dessin du
//     tableau noir ; le chemin cherché peut s'y marquer.
//
// PUR : du SVG en texte, rien du DOM — la feuille de style (préfixe `pdx-`)
// donne les couleurs, qui suivent le thème clair ou sombre.

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Une fraction EN COLONNES dans un dessin, centrée sur (x, y). */
function fraction(x, y, num, den) {
    const larg = Math.max(String(num).length, String(den).length) * 7 + 8;
    return `<g class="pdx-frac">
        <rect x="${(x - larg / 2).toFixed(1)}" y="${(y - 14).toFixed(1)}" width="${larg}" height="28" rx="5"/>
        <text x="${x.toFixed(1)}" y="${(y - 3).toFixed(1)}" text-anchor="middle">${num}</text>
        <line x1="${(x - larg / 2 + 3).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + larg / 2 - 3).toFixed(1)}" y2="${y.toFixed(1)}"/>
        <text x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" text-anchor="middle">${den}</text>
    </g>`;
}

/**
 * LE TABLEAU À DOUBLE ENTRÉE DE DEUX DÉS À 6 FACES.
 *
 * @param {object} o
 * @param {boolean} [o.sommes]  écrire la somme dans chaque case
 * @param {(a:number, b:number) => boolean} [o.marquer]  les cases à colorer
 * @param {string} [o.legende]  ce que le dessin montre, pour qui ne le voit pas
 */
export function tableauDeuxDesSvg({ sommes = false, marquer = () => false, legende = '' } = {}) {
    const C = 34, X0 = 26, Y0 = 24;
    const W = X0 + 7 * C + 4, H = Y0 + 7 * C + 4;
    const m = [];
    m.push(`<text class="pdx-titre" x="${X0 + C + 3 * C}" y="14" text-anchor="middle">2ᵉ dé</text>`);
    m.push(`<text class="pdx-titre" x="12" y="${Y0 + C + 3 * C}" text-anchor="middle"
        transform="rotate(-90 12 ${Y0 + C + 3 * C})">1ᵉʳ dé</text>`);
    // LE COIN DIT CE QU'IL Y A DANS LES CASES : « + » quand on y écrit la somme.
    m.push(`<rect class="pdx-coin" x="${X0}" y="${Y0}" width="${C}" height="${C}"/>`);
    if (sommes) m.push(`<text class="pdx-entete-nb" x="${X0 + C / 2}" y="${Y0 + C / 2 + 5}" text-anchor="middle">+</text>`);
    for (let k = 1; k <= 6; k++) {
        m.push(`<rect class="pdx-entete" x="${X0 + k * C}" y="${Y0}" width="${C}" height="${C}"/>
            <text class="pdx-entete-nb" x="${X0 + k * C + C / 2}" y="${Y0 + C / 2 + 5}" text-anchor="middle">${k}</text>`);
        m.push(`<rect class="pdx-entete" x="${X0}" y="${Y0 + k * C}" width="${C}" height="${C}"/>
            <text class="pdx-entete-nb" x="${X0 + C / 2}" y="${Y0 + k * C + C / 2 + 5}" text-anchor="middle">${k}</text>`);
    }
    let marquees = 0;
    for (let a = 1; a <= 6; a++) {
        for (let b = 1; b <= 6; b++) {
            const oui = !!marquer(a, b);
            if (oui) marquees++;
            const x = X0 + b * C, y = Y0 + a * C;
            m.push(`<rect class="pdx-case${oui ? ' pdx-case--marquee' : ''}" x="${x}" y="${y}" width="${C}" height="${C}"
                data-de1="${a}" data-de2="${b}"/>`);
            if (sommes) {
                m.push(`<text class="pdx-nb${oui ? ' pdx-nb--marque' : ''}" x="${x + C / 2}" y="${y + C / 2 + 5}"
                    text-anchor="middle">${a + b}</text>`);
            }
        }
    }
    const dit = legende || `Le tableau des deux dés : 6 lignes pour le premier, 6 colonnes pour le `
        + `second, 36 cases${marquees ? ` dont ${marquees} coloriée${marquees > 1 ? 's' : ''}` : ''}.`;
    return `<svg class="pdx-svg pdx-tableau" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(dit)}">
        ${m.join('\n')}</svg>`;
}

/**
 * L'ARBRE DE DEUX ÉPREUVES.
 *
 * @param {object} o
 * @param {{nom:string, p?:[number,number]}[]} o.premiers  les branches de la première épreuve
 * @param {(i:number) => {nom:string, p?:[number,number]}[]} o.seconds
 *        celles de la seconde, au bout de la branche i — elles peuvent changer
 *        d'une branche à l'autre : c'est tout le « sans remise »
 * @param {boolean} [o.probas]  écrire la probabilité sur chaque branche
 * @param {(i:number, j:number) => boolean} [o.marquer]  les chemins à colorer
 */
export function arbreSvg({ premiers, seconds, probas = false, marquer = () => false, legende = '' }) {
    // LES FRACTIONS DU SECOND NIVEAU AU BOUT DE LEUR BRANCHE, juste avant
    // l'issue. MESURÉ : posées au milieu des branches, les six « 1/6 » d'un
    // dé s'empilaient au même endroit — les branches partent du même point —
    // et se lisaient « 1 1 1 1 1 6 ». Au bout, elles sont écartées de toute
    // la hauteur d'une feuille (30 unités pour une fraction de 28).
    const nFeuilles = premiers.reduce((n, p, i) => n + seconds(i).length, 0);
    // UN PETIT ARBRE S'ÉCARTE DAVANTAGE : à quatre feuilles serrées comme
    // douze, les deux fractions du premier niveau se touchaient près de la
    // racine (MESURÉ sur l'arbre des tirages sans remise).
    const pas = probas ? (nFeuilles <= 4 ? 46 : 30) : 21;
    const xRacine = 12, x1 = 112, xDepart2 = 156;
    const xFin2 = probas ? 224 : 244, xFrac2 = 240, xFeuille = probas ? 258 : 250;
    const feuilles = [];
    premiers.forEach((p, i) => seconds(i).forEach((s, j) => feuilles.push({ i, j, s })));
    const H = feuilles.length * pas + 12;
    const W = 304;
    const yFeuille = (k) => 6 + pas / 2 + k * pas;
    const yPremier = premiers.map((p, i) => {
        const ks = feuilles.map((f, k) => (f.i === i ? k : -1)).filter(k => k >= 0);
        return (yFeuille(ks[0]) + yFeuille(ks[ks.length - 1])) / 2;
    });
    const yRacine = H / 2;
    const traits = [], etiquettes = [], fractions = [];
    let chemins = 0;
    premiers.forEach((p, i) => {
        const surChemin = seconds(i).some((s, j) => marquer(i, j));
        traits.push(`<line class="pdx-branche${surChemin ? ' pdx-branche--marquee' : ''}"
            x1="${xRacine}" y1="${yRacine.toFixed(1)}" x2="${x1 - 6}" y2="${yPremier[i].toFixed(1)}"/>`);
        etiquettes.push(`<text class="pdx-noeud${surChemin ? ' pdx-noeud--marque' : ''}" x="${x1}"
            y="${(yPremier[i] + 5).toFixed(1)}">${esc(p.nom)}</text>`);
        if (probas && p.p) {
            fractions.push(fraction((xRacine + x1 - 6) / 2, (yRacine + yPremier[i]) / 2, p.p[0], p.p[1]));
        }
    });
    feuilles.forEach((f, k) => {
        const oui = !!marquer(f.i, f.j);
        if (oui) chemins++;
        const y = yFeuille(k);
        traits.push(`<line class="pdx-branche${oui ? ' pdx-branche--marquee' : ''}"
            x1="${xDepart2}" y1="${yPremier[f.i].toFixed(1)}" x2="${xFin2}" y2="${y.toFixed(1)}"/>`);
        etiquettes.push(`<text class="pdx-feuille${oui ? ' pdx-noeud--marque' : ''}" x="${xFeuille}"
            y="${(y + 5).toFixed(1)}">${esc(f.s.nom)}</text>`);
        if (probas && f.s.p) fractions.push(fraction(xFrac2, y, f.s.p[0], f.s.p[1]));
    });
    const dit = legende || `Un arbre : ${premiers.length} branches pour la première épreuve, `
        + `${feuilles.length} bouts de branches en tout${chemins ? `, ${chemins} chemin${chemins > 1 ? 's' : ''} colorié${chemins > 1 ? 's' : ''}` : ''}.`;
    return `<svg class="pdx-svg pdx-arbre" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(dit)}">
        <circle class="pdx-racine" cx="${xRacine}" cy="${yRacine.toFixed(1)}" r="4"/>
        ${traits.join('\n')}
        ${fractions.join('\n')}
        ${etiquettes.join('\n')}</svg>`;
}
