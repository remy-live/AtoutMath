// Figures géométriques, en SVG.
//
// Pourquoi du SVG plutôt que des grilles CSS : `.canvas-area` centre ses
// enfants, qui se réduisent donc à leur contenu. Une grille en `1fr` s'y
// effondrait en bandeau vertical, et une figure en `width:100%` devenait
// minuscule. Un SVG porte son propre `viewBox` : il se dimensionne
// correctement quel que soit le conteneur, et reste net à toute taille.
//
// Ces fonctions sont pures (paramètres -> chaîne SVG) et partagées entre les
// générateurs (qui affichent une figure dans l'énoncé) et les activités (qui
// la rendent cliquable).

const UNIT = 34;      // pixels par unité du repère
const PAD = 30;       // marge pour les graduations et les flèches

/**
 * La marque d'un point.
 *
 * En géométrie, un point n'a pas d'épaisseur : ce qui le désigne est
 * l'INTERSECTION de deux traits, pas une tache. C'est la convention des
 * manuels, et elle compte — un disque de six pixels invite à croire qu'un
 * point occupe une surface, et rend la lecture d'une coordonnée approximative.
 *
 * Les trois marques sont dessinées ensemble et c'est le CSS qui montre la
 * bonne, selon `html[data-point]`. Deux raisons : changer d'habitude n'impose
 * pas de régénérer les figures affichées, et `figures.js` — partagé avec les
 * générateurs — n'a pas à lire un réglage d'interface.
 *
 * @param {number} x
 * @param {number} y
 * @param {string} [classe] - portée par le groupe, pour la couleur
 * @param {number} [taille] - demi-longueur des branches, en unités du viewBox
 */
/**
 * LES TRAITS D'UNE MARQUE DE POINT, EN DONNÉES.
 *
 * `marqueurPoint` rend du SVG où les trois marques sont dessinées et où le CSS
 * en cache deux — c'est ce qui permet au réglage de s'appliquer à l'instant où
 * on le touche, sans redessiner. Le PAPIER ne peut pas faire ça : jsPDF n'a pas
 * de feuille de style, et il faut lui dire quoi tracer.
 *
 * RÉMY : « il faut se fier au paramètre, sur le pdf un point est représenté par
 * un point alors que dans mes options j'avais mis une croix ». La fiche
 * dessinait un disque en dur, avec un commentaire qui le justifiait — et le
 * réglage qu'il avait choisi ne la concernait pas.
 *
 * D'où cette fonction : la MÊME géométrie, rendue en segments plutôt qu'en
 * balises, pour que les deux dessins ne puissent pas diverger.
 *
 * @returns {{disque:boolean, rayon:number,
 *            traits:{x1:number,y1:number,x2:number,y2:number}[]}}
 */
export function traitsDuPoint(x, y, style = 'croix', taille = 6) {
    const t = taille;
    const d = t * 0.72;
    if (style === 'disque') return { disque: true, rayon: t * 0.85, traits: [] };
    const traits = style === 'plus'
        ? [{ x1: x - t, y1: y, x2: x + t, y2: y },
            { x1: x, y1: y - t, x2: x, y2: y + t }]
        : [{ x1: x - d, y1: y - d, x2: x + d, y2: y + d },
            { x1: x - d, y1: y + d, x2: x + d, y2: y - d }];
    return { disque: false, rayon: 0, traits };
}

export function marqueurPoint(x, y, classe = '', taille = 6) {
    const n = (v) => Number(v).toFixed(2);
    // LES TROIS ÉCRITURES SORTENT DE `traitsDuPoint`, COMME CELLE DU PAPIER.
    // Les mêmes nombres recopiés à deux endroits finissent par ne plus être les
    // mêmes — c'est exactement ce qui venait d'arriver : la fiche avait son
    // disque en dur pendant que l'écran suivait le réglage.
    const rond = traitsDuPoint(x, y, 'disque', taille);
    const segments = (style, cls) => traitsDuPoint(x, y, style, taille).traits
        .map(s => `<line class="${cls}" x1="${n(s.x1)}" y1="${n(s.y1)}"`
            + ` x2="${n(s.x2)}" y2="${n(s.y2)}"/>`).join('');
    return `<g class="pt-marque ${classe}">
        <circle class="pt-disque" cx="${n(x)}" cy="${n(y)}" r="${n(rond.rayon)}"/>
        ${segments('croix', 'pt-croix')}${segments('plus', 'pt-plus')}
    </g>`;
}

/**
 * Repère du plan, avec axes fléchés, origine et graduations entières.
 *
 * @param {Object} cfg
 * @param {number} cfg.max               - valeur maximale des axes
 * @param {boolean} [cfg.relatifs]       - false = premier quadrant seulement
 * @param {{x:number,y:number,label?:string}} [cfg.point] - point à tracer
 * @param {boolean} [cfg.interactive]    - ajoute une cible cliquable par nœud
 * @returns {string}
 */
export function repereSvg({ max = 5, relatifs = false, point = null, interactive = false } = {}) {
    const min = relatifs ? -max : 0;
    const span = max - min;
    const size = span * UNIT;
    const W = size + PAD * 2;
    const H = size + PAD * 2;

    const sx = x => PAD + (x - min) * UNIT;
    const sy = y => PAD + (max - y) * UNIT;

    const parts = [];

    // Quadrillage léger : il guide la lecture sans concurrencer les axes.
    for (let i = min; i <= max; i++) {
        parts.push(`<line class="rep-grid" x1="${sx(i)}" y1="${sy(min)}" x2="${sx(i)}" y2="${sy(max)}"/>`);
        parts.push(`<line class="rep-grid" x1="${sx(min)}" y1="${sy(i)}" x2="${sx(max)}" y2="${sy(i)}"/>`);
    }

    // Axes, prolongés jusqu'à la flèche.
    parts.push(`<line class="rep-axis" x1="${sx(min) - 6}" y1="${sy(0)}" x2="${sx(max) + 16}" y2="${sy(0)}" marker-end="url(#rep-arrow)"/>`);
    parts.push(`<line class="rep-axis" x1="${sx(0)}" y1="${sy(min) + 6}" x2="${sx(0)}" y2="${sy(max) - 16}" marker-end="url(#rep-arrow)"/>`);

    // Graduations chiffrées. Le 0 est remplacé par le O de l'origine.
    for (let i = min; i <= max; i++) {
        if (i === 0) continue;
        parts.push(`<line class="rep-tick" x1="${sx(i)}" y1="${sy(0) - 4}" x2="${sx(i)}" y2="${sy(0) + 4}"/>`);
        parts.push(`<text class="rep-num" x="${sx(i)}" y="${sy(0) + 18}" text-anchor="middle">${i}</text>`);
        parts.push(`<line class="rep-tick" x1="${sx(0) - 4}" y1="${sy(i)}" x2="${sx(0) + 4}" y2="${sy(i)}"/>`);
        parts.push(`<text class="rep-num" x="${sx(0) - 9}" y="${sy(i) + 4}" text-anchor="end">${i}</text>`);
    }
    parts.push(`<text class="rep-num rep-origin" x="${sx(0) - 9}" y="${sy(0) + 18}" text-anchor="end">O</text>`);
    parts.push(`<text class="rep-axis-name" x="${sx(max) + 18}" y="${sy(0) + 16}">x</text>`);
    parts.push(`<text class="rep-axis-name" x="${sx(0) + 10}" y="${sy(max) - 16}">y</text>`);

    if (point) {
        const px = sx(point.x), py = sy(point.y);
        // Traits de rappel : c'est ce qui rend la lecture des coordonnées
        // évidente, et c'est la méthode qu'on veut voir reproduite.
        parts.push(`<line class="rep-helper" x1="${sx(0)}" y1="${py}" x2="${px}" y2="${py}"/>`);
        parts.push(`<line class="rep-helper" x1="${px}" y1="${sy(0)}" x2="${px}" y2="${py}"/>`);
        // UNE CROIX, PAS UN DISQUE. Rémy : « fais une croix pour le point ».
        // C'est la convention du tableau et du cahier, et elle n'est pas
        // décorative : un disque de six pixels de rayon COUVRE le nœud du
        // quadrillage, alors que les deux traits d'une croix se coupent
        // exactement dessus. L'élève lit la position, il ne la devine plus.
        // Le style se règle désormais une fois pour toutes (voir
        // `marqueurPoint`) : la croix reste la marque par défaut.
        parts.push(marqueurPoint(px, py, 'rep-point', 7));
        parts.push(`<text class="rep-point-label" x="${px + 11}" y="${py - 10}">${point.label || 'A'}</text>`);
    }

    if (interactive) {
        for (let x = min; x <= max; x++) {
            for (let y = min; y <= max; y++) {
                parts.push(
                    `<circle class="rep-hit" data-c="${x},${y}" cx="${sx(x)}" cy="${sy(y)}" r="13"
                             tabindex="0" role="button" aria-label="Point ${x} ; ${y}"></circle>`
                );
            }
        }
    }

    return `
    <svg class="rep-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"
         role="img" aria-label="Repère du plan gradué de ${min} à ${max}">
        <defs>
            <marker id="rep-arrow" viewBox="0 0 10 10" refX="8" refY="5"
                    markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/>
            </marker>
        </defs>
        ${parts.join('\n        ')}
    </svg>`;
}

/**
 * Rectangle coté. Le dessin est proportionnel aux dimensions réelles, mais
 * borné : un rectangle 12 × 1 doit rester lisible sans devenir un trait.
 */
export function rectangleSvg(L, l, unit = 'cm') {
    // LE CADRE EST TOUJOURS LE MÊME, ET C'EST TOUT L'INTÉRÊT.
    //
    // Rémy, au banc iPhone : « la première figure a de grosses écritures pour
    // les longueurs, les autres ça va ». Le viewBox épousait le rectangle : un
    // 3 × 1 rendait une boîte de 412 × 164, un 8 × 5 une boîte de 301 × 182.
    // Comme la cote est écrite en unités de ce repère, un même « 21 » sortait
    // à des tailles différentes d'une figure à l'autre — et sur la plus plate,
    // à la taille du titre.
    //
    // Le cadre est donc FIXE et le rectangle se pose dedans. Une taille de
    // cote donnée y rend la même chose pour toutes les figures, ce qui est le
    // moins qu'on demande à une cotation.
    const W = 420, H = 190;
    const padX = 62, padDroite = 30, padY = 16, padBottom = 48;
    const aireW = W - padX - padDroite;
    const aireH = H - padY - padBottom;
    const minH = 44;

    const scale = Math.min(aireW / L, aireH / Math.max(l, 1));
    const w = Math.round(L * scale);
    const h = Math.min(aireH, Math.max(minH, Math.round(l * scale)));

    // ET LE RECTANGLE SE CENTRE DANS LE CADRE. Rémy : « figure pas toujours
    // centrée ». Le cadre est fixe, mais le rectangle y était posé collé au
    // bord gauche : un 9 sur 2 le remplissait et paraissait centré, un 3 sur 2
    // laissait deux cents pixels de vide à droite et rien à gauche. On centre
    // ce qui reste de la place, et toute la cotation suit — les lignes
    // d'attache, les flèches et les deux nombres sont posés par rapport à x0.
    const x0 = Math.round(padX + (aireW - w) / 2);

    const dimY = padY + h + 16;   // ligne de cote horizontale
    const dimX = x0 - 18;         // ligne de cote verticale
    const midY = padY + h / 2;

    // La cote verticale est écrite le long de sa ligne, dans le sens de
    // lecture ascendant : c'est la convention de cotation, et cela évite que
    // le texte déborde à gauche quand il est grossi sur petit écran.
    return `
    <svg class="fig-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"
         role="img" aria-label="Rectangle de ${L} ${unit} sur ${l} ${unit}">
        <defs>
            <marker id="fig-arrow" viewBox="0 0 10 10" refX="9.5" refY="5"
                    markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path class="fig-arrow-head" d="M 0 0 L 10 5 L 0 10 z"/>
            </marker>
        </defs>

        <rect class="fig-shape" x="${x0}" y="${padY}" width="${w}" height="${h}" rx="3"/>

        <!-- Lignes d'attache puis ligne de cote à double flèche. -->
        <line class="fig-ext" x1="${x0}" y1="${padY + h}" x2="${x0}" y2="${dimY + 6}"/>
        <line class="fig-ext" x1="${x0 + w}" y1="${padY + h}" x2="${x0 + w}" y2="${dimY + 6}"/>
        <line class="fig-dim" x1="${x0}" y1="${dimY}" x2="${x0 + w}" y2="${dimY}"
              marker-start="url(#fig-arrow)" marker-end="url(#fig-arrow)"/>
        <text class="fig-label" x="${x0 + w / 2}" y="${dimY + 27}" text-anchor="middle">${L} ${unit}</text>

        <line class="fig-ext" x1="${x0}" y1="${padY}" x2="${dimX - 6}" y2="${padY}"/>
        <line class="fig-ext" x1="${x0}" y1="${padY + h}" x2="${dimX - 6}" y2="${padY + h}"/>
        <line class="fig-dim" x1="${dimX}" y1="${padY}" x2="${dimX}" y2="${padY + h}"
              marker-start="url(#fig-arrow)" marker-end="url(#fig-arrow)"/>
        <text class="fig-label" x="${dimX - 9}" y="${midY}" text-anchor="middle"
              transform="rotate(-90 ${dimX - 9} ${midY})">${l} ${unit}</text>
    </svg>`;
}

// --- Droite, demi-droite, segment -------------------------------------------
//
// La différence entre ces trois objets ne se dit pas, elle se VOIT : ce qui
// change d'une figure à l'autre, c'est jusqu'où va l'encre. Les trois tracés
// sont donc calculés sur une même ligne de référence, plus longue que l'écart
// entre les deux points, dont chaque objet ne garde qu'une portion :
//   segment [PQ]      — de P à Q, rien de plus ;
//   demi-droite [PQ)  — de P jusqu'au bord, en passant par Q ;
//   droite (PQ)       — d'un bord à l'autre.
// La ligne est légèrement inclinée : horizontale, elle se lisait comme un axe.

const NOT_W = 320, NOT_H = 108;
const NOT_P = 0.28, NOT_Q = 0.72;   // position des deux points sur la ligne

// Portion encrée, en fractions de la ligne de référence.
const NOT_TRACES = {
    droite: [0, 1],
    segment: [NOT_P, NOT_Q],
    demi_pq: [NOT_P, 1],
    demi_qp: [0, NOT_Q]
};

/**
 * @param {Object} cfg
 * @param {'droite'|'segment'|'demi_pq'|'demi_qp'} cfg.objet
 * @param {string} cfg.p - nom du premier point
 * @param {string} cfg.q - nom du second point
 */
export function notationSvg({ objet = 'segment', p = 'A', q = 'B' } = {}) {
    const x0 = 12, y0 = 80, x1 = NOT_W - 12, y1 = 30;
    const at = f => ({ x: x0 + f * (x1 - x0), y: y0 + f * (y1 - y0) });

    const [debut, fin] = NOT_TRACES[objet] || NOT_TRACES.segment;
    const D = at(debut), F = at(fin);
    const P = at(NOT_P), Q = at(NOT_Q);

    // La description dit ce qu'on VOIT, pas ce que c'est : nommer l'objet
    // donnerait la réponse à qui écoute la figure au lieu de la regarder.
    const vu = {
        droite: `Une ligne passant par ${p} et ${q}, prolongée au-delà des deux points.`,
        segment: `Une ligne joignant ${p} à ${q}, sans prolongement.`,
        demi_pq: `Une ligne partant de ${p}, passant par ${q} et prolongée au-delà de ${q}.`,
        demi_qp: `Une ligne partant de ${q}, passant par ${p} et prolongée au-delà de ${p}.`
    }[objet] || '';

    const point = (pt, nom) => `
        ${marqueurPoint(pt.x, pt.y, 'not-point', 6.5)}
        <text class="not-name" x="${pt.x.toFixed(1)}" y="${(pt.y - 15).toFixed(1)}" text-anchor="middle">${nom}</text>`;

    return `
    <svg class="fig-svg not-svg" viewBox="0 0 ${NOT_W} ${NOT_H}" width="${NOT_W}" height="${NOT_H}"
         role="img" aria-label="${vu}">
        <line class="not-trace" x1="${D.x.toFixed(1)}" y1="${D.y.toFixed(1)}"
              x2="${F.x.toFixed(1)}" y2="${F.y.toFixed(1)}"/>
        ${point(P, p)}
        ${point(Q, q)}
    </svg>`;
}

// --- Numération égyptienne --------------------------------------------------
//
// Les glyphes sont dessinés en SVG plutôt que pris dans le bloc Unicode
// « Egyptian Hieroglyphs » : ce dernier n'est présent dans presque aucune
// police système, et un carré blanc à la place d'un symbole rend l'exercice
// impossible. Des tracés simples, reconnaissables et de taille homogène.

/**
 * Les cinq glyphes, en TRACÉS PLEINS dans une case de 24 × 32.
 *
 * Ils étaient dessinés au trait fin : à trente-quatre pixels, une anse et une
 * corde enroulée se ressemblaient, le lotus n'était qu'un gribouillis, et il
 * fallait deviner au lieu de compter. Or l'exercice ne demande pas de
 * reconnaître un hiéroglyphe d'archéologue : il demande de voir d'un coup
 * d'œil « trois de ceux-là, deux de ceux-ci », puis d'additionner. Des formes
 * PLEINES et franchement différentes les unes des autres — une barre, une
 * arche, une spirale, une fleur, un doigt — servent ce comptage ; un trait de
 * 2 px ne le servait pas.
 *
 * Chaque glyphe déclare lui-même s'il se remplit ou s'il se trace : la spirale
 * de la centaine n'a de sens qu'en trait continu, tout le reste gagne à être
 * plein.
 */
/**
 * LES SEPT HIÉROGLYPHES, DESSINÉS PAR RÉMY.
 *
 * Ils ne sont pas redessinés à la main dans le code : ce sont ses tracés,
 * exportés depuis son dessin (`icones/hieroglyphes-source.svg`) et simplement
 * remis à l'échelle d'une case de 24 × 32. UNE SEULE échelle pour les sept,
 * pas une par glyphe : il les a dessinés à la bonne taille les uns par rapport
 * aux autres, et un bâton normalisé à la hauteur d'un têtard n'est plus un
 * bâton — c'est un mât.
 *
 * Chaque tracé garde son propre `fill` et son propre trait ; la couleur passe
 * par `currentColor`, que le thème fixe. Pour retoucher un glyphe, on retouche
 * le dessin et on ré-exporte : le fichier source est là pour ça.
 */
export const GLYPHES = {
    //  Le bâton : une unité. Un trait, rien de plus — et c'est ce qui le rend
    //  reconnaissable à côté de tous les autres.
    1: '<g transform="translate(-518.52 -650.92) scale(0.05068)"><path fill="currentColor" stroke="none" d="M 10493,12904 C 10493,13018 10493,13302 10493,13415 10493,13425 10444,13425 10444,13415 10444,13302 10444,13018 10444,12904 10444,12895 10493,12895 10493,12904 Z "/></g>',

    //  L'anse (l'entrave à bétail) : une dizaine. Une arche à pieds droits,
    //  avec les deux œillets de la corde.
    10: '<g transform="translate(-521.11 -712.59) scale(0.05068)"><path fill="currentColor" stroke="none" d="M 10657,14239 C 10649,14239 10644,14245 10644,14252 10644,14259 10649,14264 10657,14264 10664,14264 10669,14259 10669,14252 10669,14245 10664,14239 10657,14239 Z M 10395,14252 C 10395,14245 10390,14239 10383,14239 10376,14239 10370,14245 10370,14252 10370,14259 10376,14264 10383,14264 10390,14264 10395,14259 10395,14252 Z M 10395,14629 C 10395,14637 10370,14637 10370,14629 L 10370,14286 C 10355,14281 10345,14268 10345,14252 10345,14235 10355,14222 10370,14217 L 10370,14191 C 10370,14137 10464,14118 10520,14118 10576,14118 10669,14137 10669,14191 L 10669,14217 C 10684,14222 10694,14235 10694,14252 10694,14268 10684,14281 10669,14286 L 10669,14629 C 10669,14637 10644,14637 10644,14629 L 10644,14286 C 10630,14281 10619,14268 10619,14252 10619,14235 10630,14222 10644,14217 L 10644,14215 C 10644,14167 10568,14142 10520,14142 10472,14142 10395,14168 10395,14215 L 10395,14217 C 10409,14222 10420,14235 10420,14252 10420,14268 10409,14281 10395,14286 L 10395,14629 Z M 10669,14252 L 10669,14254 C 10669,14253 10670,14252 10670,14252 10670,14252 10669,14251 10669,14250 L 10669,14252 Z M 10395,14252 L 10395,14253 10395,14252 C 10395,14251 10395,14251 10395,14250 L 10395,14252 Z "/></g>',

    //  La corde enroulée : une centaine. La spirale part du centre et se
    //  déroule en une longue queue — c'est bien une corde qu'on enroule.
    100: '<g transform="translate(-520.27 -747.86) scale(0.05068)"><path fill="currentColor" stroke="none" d="M 10503,14896 C 10509,14903 10517,14950 10529,14956 10537,14960 10547,14960 10556,14956 10568,14950 10578,14938 10583,14926 10589,14907 10589,14885 10583,14867 10578,14854 10567,14843 10556,14837 10549,14833 10502,14808 10447,14867 10435,14885 10424,14905 10419,14926 10417,14936 10417,14946 10419,14956 10424,14977 10435,14997 10447,15014 10462,15037 10487,15052 10503,15074 10514,15092 10522,15112 10529,15133 10542,15171 10551,15211 10555,15251 10559,15280 10555,15311 10555,15340 10555,15350 10528,15350 10528,15340 10528,15311 10532,15280 10528,15251 10524,15211 10515,15171 10503,15133 10495,15112 10487,15092 10475,15074 10460,15052 10434,15037 10419,15014 10407,14997 10396,14977 10392,14956 10389,14946 10389,14936 10392,14926 10418,14837 10451,14818 10475,14808 10500,14796 10531,14796 10556,14808 10580,14818 10601,14841 10611,14867 10618,14885 10618,14907 10611,14926 10600,14951 10580,14974 10556,14985 10547,14989 10537,14989 10529,14985 10505,14974 10485,14951 10475,14926 10471,14917 10469,14903 10475,14896 10481,14889 10496,14889 10503,14896 Z "/> <path fill="none" stroke="currentColor" d="M 10503,14896 C 10509,14903 10517,14950 10529,14956 10537,14960 10547,14960 10556,14956 10568,14950 10578,14938 10583,14926 10589,14907 10589,14885 10583,14867 10578,14854 10567,14843 10556,14837 10549,14833 10502,14808 10447,14867 10435,14885 10424,14905 10419,14926 10417,14936 10417,14946 10419,14956 10424,14977 10435,14997 10447,15014 10462,15037 10487,15052 10503,15074 10514,15092 10522,15112 10529,15133 10542,15171 10551,15211 10555,15251 10559,15280 10555,15311 10555,15340 10555,15350 10528,15350 10528,15340 10528,15311 10532,15280 10528,15251 10524,15211 10515,15171 10503,15133 10495,15112 10487,15092 10475,15074 10460,15052 10434,15037 10419,15014 10407,14997 10396,14977 10392,14956 10389,14946 10389,14936 10392,14926 10418,14837 10451,14818 10475,14808 10500,14796 10531,14796 10556,14808 10580,14818 10601,14841 10611,14867 10618,14885 10618,14907 10611,14926 10600,14951 10580,14974 10556,14985 10547,14989 10537,14989 10529,14985 10505,14974 10485,14951 10475,14926 10471,14917 10469,14903 10475,14896 10481,14889 10496,14889 10503,14896 Z "/></g>',

    //  La fleur de lotus : un millier. La fleur en haut, la tige, et la base
    //  évasée.
    1000: '<g transform="translate(-519.61 -681.09) scale(0.05068)"><path fill="currentColor" stroke="none" d="M 10575,13652 C 10556,13670 10530,13682 10501,13684 L 10501,13923 10544,13898 10555,13918 10518,13942 C 10571,13953 10609,13996 10609,14051 L 10599,14051 10587,14051 10393,14051 10383,14051 10372,14051 C 10372,13996 10410,13953 10463,13942 L 10426,13918 10436,13898 10479,13923 10479,13684 C 10418,13679 10372,13633 10372,13572 10372,13508 10423,13460 10491,13460 10524,13460 10553,13472 10575,13492 L 10560,13507 10491,13572 10560,13637 10575,13652 Z M 10491,13480 C 10435,13480 10393,13520 10393,13572 10393,13624 10435,13664 10491,13664 10509,13664 10527,13659 10542,13651 L 10458,13572 10542,13493 C 10527,13485 10509,13480 10491,13480 Z M 10491,13959 C 10443,13959 10405,13989 10396,14030 L 10585,14030 C 10576,13989 10538,13959 10491,13959 Z "/></g>',

    //  Le doigt : dix milliers. Dressé, légèrement recourbé, avec son ongle —
    //  c'est l'ongle qui le distingue du bâton d'un coup d'œil.
    10000: '<g transform="translate(-519.79 -789.52) scale(0.05068)"><path fill="currentColor" stroke="none" d="M 10503,15893 L 10503,16179 10503,16181 10569,16179 10573,16016 10573,15940 10571,15864 C 10571,15864 10553,15816 10542,15790 10537,15780 10524,15753 10524,15753 L 10510,15725 10495,15701 10479,15679 10459,15657 10436,15636 10427,15656 10437,15742 10442,15750 10496,15836 10497,15840 10499,15843 10503,15893 Z "/><path class="egy-creux" stroke="none" d="M 10476,15685 C 10476,15685 10471,15687 10468,15687 10447,15687 10431,15670 10431,15670 L 10429,15662 10427,15653 C 10427,15653 10428,15633 10441,15622 10447,15632 10460,15653 10460,15653 L 10470,15667 10472,15671 10472,15672 10473,15674 10474,15678 10476,15685 Z "/> <path fill="none" stroke="currentColor" stroke-width="25" stroke-linejoin="round" d="M 10476,15685 C 10476,15685 10471,15687 10468,15687 10447,15687 10431,15670 10431,15670 L 10429,15662 10427,15653 C 10427,15653 10428,15633 10441,15622 10447,15632 10460,15653 10460,15653 L 10470,15667 10472,15671 10472,15672 10473,15674 10474,15678 10476,15685 Z "/></g>',

    //  Le têtard : cent milliers. Le Nil en charriait par milliers après la
    //  crue ; c'est de là que vient le symbole.
    100000: '<g transform="translate(-523.14 -817.99) scale(0.05068)"><path fill="currentColor" stroke="none" d="M 10425,16193 C 10401,16194 10364,16216 10363,16243 10362,16275 10412,16304 10425,16322 10438,16339 10456,16351 10447,16370 10440,16386 10440,16414 10458,16445 10477,16476 10497,16475 10497,16475 10497,16475 10491,16484 10494,16490 10496,16496 10499,16503 10514,16503 10526,16503 10668,16502 10668,16502 10671,16505 10695,16537 10703,16570 10712,16608 10717,16657 10724,16678 10734,16706 10758,16724 10756,16720 10759,16554 10735,16518 10712,16473 10689,16428 10680,16428 10666,16390 10651,16352 10637,16337 10617,16323 10597,16308 10549,16294 10528,16267 10507,16238 10515,16241 10491,16219 10467,16196 10449,16193 10425,16193 Z M 10429,16206 C 10448,16206 10465,16211 10486,16231 10505,16250 10507,16257 10527,16281 10545,16302 10585,16316 10603,16330 10622,16343 10635,16351 10650,16385 10663,16413 10675,16429 10696,16470 10718,16512 10747,16538 10745,16690 10743,16689 10731,16670 10728,16644 10726,16622 10718,16577 10708,16550 10699,16523 10678,16496 10674,16490 L 10674,16489 10673,16488 C 10666,16478 10641,16451 10641,16451 10641,16451 10637,16445 10633,16449 10629,16454 10640,16466 10658,16489 10637,16490 10533,16491 10523,16491 10509,16491 10507,16492 10505,16486 10503,16483 10504,16481 10505,16480 10514,16480 10570,16480 10584,16479 10600,16479 10606,16482 10606,16473 10605,16465 10593,16464 10582,16456 10570,16449 10556,16436 10551,16421 10543,16400 10551,16386 10557,16382 10564,16378 10569,16368 10565,16363 10561,16359 10556,16364 10546,16376 10536,16387 10527,16409 10540,16431 10547,16446 10573,16467 10573,16467 10573,16467 10512,16468 10506,16465 10506,16465 10489,16465 10470,16439 10449,16410 10451,16382 10458,16368 10466,16349 10447,16329 10435,16313 10431,16307 10422,16300 10411,16292 10412,16291 10412,16290 10415,16286 10420,16280 10429,16276 10424,16272 10421,16269 10412,16275 10400,16282 10390,16272 10376,16257 10376,16244 10377,16219 10410,16206 10429,16206 Z "/> <path fill="none" stroke="currentColor" stroke-width="11" stroke-linejoin="miter" d="M 10425,16193 C 10401,16194 10364,16216 10363,16243 10362,16275 10412,16304 10425,16322 10438,16339 10456,16351 10447,16370 10440,16386 10440,16414 10458,16445 10477,16476 10497,16475 10497,16475 10497,16475 10491,16484 10494,16490 10496,16496 10499,16503 10514,16503 10526,16503 10668,16502 10668,16502 10671,16505 10695,16537 10703,16570 10712,16608 10717,16657 10724,16678 10734,16706 10758,16724 10756,16720 10759,16554 10735,16518 10712,16473 10689,16428 10680,16428 10666,16390 10651,16352 10637,16337 10617,16323 10597,16308 10549,16294 10528,16267 10507,16238 10515,16241 10491,16219 10467,16196 10449,16193 10425,16193 Z "/> <path fill="none" stroke="currentColor" stroke-width="11" stroke-linejoin="miter" d="M 10429,16206 C 10448,16206 10465,16211 10486,16231 10505,16250 10507,16257 10527,16281 10545,16302 10585,16316 10603,16330 10622,16343 10635,16351 10650,16385 10663,16413 10675,16429 10696,16470 10718,16512 10747,16538 10745,16690 10743,16689 10731,16670 10728,16644 10726,16622 10718,16577 10708,16550 10699,16523 10678,16496 10674,16490 L 10674,16489 10673,16488 C 10666,16478 10641,16451 10641,16451 10641,16451 10637,16445 10633,16449 10629,16454 10640,16466 10658,16489 10637,16490 10533,16491 10523,16491 10509,16491 10507,16492 10505,16486 10503,16483 10504,16481 10505,16480 10514,16480 10570,16480 10584,16479 10600,16479 10606,16482 10606,16473 10605,16465 10593,16464 10582,16456 10570,16449 10556,16436 10551,16421 10543,16400 10551,16386 10557,16382 10564,16378 10569,16368 10565,16363 10561,16359 10556,16364 10546,16376 10536,16387 10527,16409 10540,16431 10547,16446 10573,16467 10573,16467 10573,16467 10512,16468 10506,16465 10506,16465 10489,16465 10470,16439 10449,16410 10451,16382 10458,16368 10466,16349 10447,16329 10435,16313 10431,16307 10422,16300 10411,16292 10412,16291 10412,16290 10415,16286 10420,16280 10429,16276 10424,16272 10421,16269 10412,16275 10400,16282 10390,16272 10376,16257 10376,16244 10377,16219 10410,16206 10429,16206 Z "/></g>',

    //  Le dieu Heh, bras levés : un million. Il tient les années dans ses mains
    //  — l'infini des Égyptiens.
    1000000: '<g transform="translate(-523.41 -850.96) scale(0.05068)"><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10594,16973 C 10580,16973 10566,16993 10554,16984 10542,16975 10514,16973 10528,16952 10536,16938 10552,16932 10568,16930 10582,16930 10594,16936 10608,16941 10625,16949 10627,16965 10628,16979 10628,16994 10635,17012 10615,17024 10606,17028 10580,17051 10579,17024 10579,17007 10589,16995 10592,16981 L 10598,16972 10594,16973 Z "/><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10531,16969 C 10519,16978 10500,16992 10512,17007 10531,17034 10561,17019 10545,17047 10537,17060 10518,17054 10503,17054 10490,17054 10425,17063 10428,17037 10429,17021 10425,17008 10421,16994 10418,16980 10425,16931 10414,16952 10393,16989 10401,16936 10403,16922 10408,16902 10408,16906 10402,16903 10387,16915 10383,16934 10386,16948 10387,16963 10393,16976 10395,16991 10398,17006 10393,17021 10394,17036 10397,17051 10385,17071 10408,17075 10425,17082 10485,17074 10499,17080 10512,17085 10533,17094 10539,17107 10549,17126 10541,17138 10543,17153 10545,17168 10546,17181 10546,17196 10542,17235 10563,17231 10578,17220 10589,17212 10604,17208 10618,17206 10633,17205 10641,17188 10637,17173 10635,17158 10631,17098 10637,17085 10646,17071 10666,17082 10681,17081 10696,17080 10712,17082 10728,17081 10738,17080 10746,17087 10758,17067 10754,17053 10756,17034 10757,17019 10758,17005 10754,16987 10754,16973 10754,16957 10746,16893 10735,16910 10727,16922 10749,16965 10739,16954 10720,16932 10704,16929 10731,16976 10731,16989 10734,17004 10732,17018 10729,17032 10734,17054 10713,17054 L 10670,17054 C 10656,17054 10592,17062 10596,17037 L 10598,17028 "/><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10635,17200 C 10654,17211 10651,17224 10652,17238 10655,17251 10657,17275 10633,17273 10619,17271 10524,17289 10514,17301 10514,17301 10497,17309 10494,17323 "/><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10552,17227 C 10546,17216 10520,17234 10511,17219 10501,17204 10446,17180 10433,17179 10420,17177 10400,17167 10397,17190 10396,17205 10401,17219 10403,17234 10405,17249 10410,17263 10413,17278 10416,17292 10417,17307 10412,17321 10405,17339 10373,17330 10372,17350 10393,17370 10425,17360 10447,17353 10446,17338 10437,17322 10442,17310 10452,17294 10454,17280 10453,17265 10453,17251 10438,17230 10449,17223 10464,17214 10516,17273 10531,17256 10531,17256 10556,17238 10552,17227 Z "/><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10446,17307 C 10445,17286 10520,17260 10520,17260 "/><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10443,17355 C 10456,17361 10472,17370 10487,17366 10553,17335 10600,17333 10612,17323 10622,17314 10641,17311 10642,17333 10644,17354 10597,17351 10635,17362 10654,17369 10660,17344 10665,17331 10671,17318 10682,17304 10675,17288 L 10661,17276 10648,17269 "/><path fill="none" stroke="currentColor" stroke-width="30" stroke-linejoin="round" d="M 10566,16930 C 10565,16915 10564,16902 10566,16887 10567,16874 10560,16842 10581,16849 10605,16857 10579,16864 10578,16908 L 10578,16922 10579,16930 "/></g>'
};

/**
 * @param {Array<{value:number, n:number}>} symboles - déjà triés par valeur décroissante
 */
/**
 * LA PLACE DE CHAQUE HIÉROGLYPHE, en cases.
 *
 * Les symboles s'écrivent À LA SUITE, comme des caractères — parce que c'est
 * ce qu'ils sont. On mettait un rang par ligne : deux lotus, retour à la
 * ligne, trois anses, retour à la ligne… Cela donnait au nombre l'allure d'un
 * tableau de numération, c'est-à-dire exactement la chose que ce système n'a
 * pas : un hiéroglyphe vaut ce qu'il vaut, où qu'il soit posé, et c'est toute
 * la leçon.
 *
 * Le groupement reste visible sans retour à la ligne : un blanc plus large
 * entre deux valeurs différentes. On lit toujours « deux lotus, trois anses,
 * un bâton » — le découpage du calcul — mais sur une ligne.
 *
 * Les positions sont en CASES (1 = une case pleine), à charge de l'appelant de
 * les multiplier par la taille qu'il donne à une case.
 *
 * @param {Array<{value:number, n:number}>} symboles - du plus fort au plus faible
 * @param {Object} [o]
 * @param {number} [o.gap]        - blanc entre deux symboles de même valeur
 * @param {number} [o.gapGroupe]  - blanc entre deux valeurs différentes
 * @param {number} [o.maxParLigne]
 * @returns {{cases: Array<{value:number, col:number, ligne:number}>,
 *            lignes:number, largeur:number}}
 */
export function placerGlyphes(symboles, o = {}) {
    // ON AVANCE DE LA LARGEUR DU DESSIN, PAS DE CELLE DE LA CASE. Les tracés
    // sont cadrés dans une boîte de 24 sur 32 : avancer d'une case entière
    // laissait un quart de blanc à droite de CHAQUE signe, avant même d'ajouter
    // l'écart. Rémy : « colle les caractères, il y a trop d'espaces ». Le pas
    // vaut donc 24/32, et l'écart qui s'y ajoute est celui d'une écriture
    // serrée — les hiéroglyphes se touchent presque, comme sur une stèle.
    const PAS = o.pas ?? 0.75;
    const gap = o.gap ?? 0.05;
    const gapGroupe = o.gapGroupe ?? 0.28;
    const maxParLigne = o.maxParLigne ?? 12;

    const suite = [];
    (symboles || []).forEach((s, rang) => {
        for (let i = 0; i < s.n; i++) {
            suite.push({ value: s.value, avant: i === 0 && rang > 0 ? gapGroupe : gap });
        }
    });

    const cases = [];
    let ligne = 0, col = 0, dansLaLigne = 0, largeur = 0;
    suite.forEach((g) => {
        if (dansLaLigne >= maxParLigne) { ligne++; col = 0; dansLaLigne = 0; }
        if (dansLaLigne > 0) col += g.avant;
        cases.push({ value: g.value, col, ligne });
        // La dernière case compte sa largeur PLEINE : c'est elle qui borne le
        // dessin, et un cadre trop court rognerait le dernier signe.
        col += PAS;
        largeur = Math.max(largeur, col);
        dansLaLigne++;
    });
    // OÙ FINIT LA DERNIÈRE LIGNE — et non où finit la plus longue. Ce qui vient
    // APRÈS le nombre (un signe égal, des pointillés) se pose au bout de ce
    // qu'on vient d'écrire ; sur un nombre replié, la dernière ligne est
    // souvent plus courte que la première, et s'aligner sur la plus large
    // laisserait un blanc entre les glyphes et le « = ».
    return {
        cases, lignes: Math.max(1, ligne + 1), largeur: Math.max(1, largeur),
        largeurDerniere: Math.max(1, col)
    };
}

/**
 * L'INTERLIGNE DES HIÉROGLYPHES — une seule valeur, partout.
 *
 * L'écran, l'aperçu de la fiche et le PDF l'écrivaient chacun de leur côté.
 * Trois copies d'un même nombre, c'est trois occasions qu'elles divergent, et
 * c'est arrivé.
 */
export const EGY_INTERLIGNE = 0.16;

/** La hauteur d'un plan, interlignes compris, en cases. */
export const hauteurPlan = (plan) =>
    plan.lignes + (plan.lignes - 1) * EGY_INTERLIGNE;

/**
 * LE SVG DES HIÉROGLYPHES, SANS MARGE, COLLÉ AU PLAN.
 *
 * Rémy, sur la fiche : « l'exercice 7 est très mal présenté et mal aligné ».
 *
 * IL L'ÉTAIT, ET LA CAUSE TENAIT À DOUZE PIXELS. L'aperçu posait ce SVG-ci
 * dans une boîte calculée, elle, par la géométrie du PDF — sans marge, et
 * d'une hauteur qui oubliait les interlignes. Comme le SVG portait douze
 * pixels de marge sur chaque bord, les deux cadres n'avaient NI la même taille
 * NI les mêmes proportions ; `preserveAspectRatio` faisait alors ce qu'on lui
 * demande, c'est-à-dire rentrer le dessin dans la boîte en le centrant, et
 * chaque nombre s'en trouvait réduit d'un facteur DIFFÉRENT — un nombre à
 * quatre signes n'a pas la même marge relative qu'un nombre à douze.
 *
 * D'où la feuille de Rémy : des rangées qui ne commencent pas au même endroit,
 * des signes deux fois plus gros d'une ligne à l'autre, et des « = » qui
 * flottent sous des dessins qui ne les touchent pas.
 *
 * Cette version-ci n'a pas de marge : son viewBox EST le plan. Posée dans une
 * boîte de mêmes proportions, elle tombe au pixel près là où le PDF la
 * dessine — et l'aperçu redevient ce qu'il prétend être.
 *
 * @param {Array} symboles
 * @param {number} [cell] la taille de case, dans l'unité de la boîte
 */
export function egyptianSvgCadre(symboles, cell = 44, o = {}) {
    const plan = placerGlyphes(symboles, o);
    const W = plan.largeur * cell;
    const H = hauteurPlan(plan) * cell;
    const echelle = (cell / 32).toFixed(4);
    const contenu = plan.cases.map(c => {
        const x = c.col * cell;
        const y = c.ligne * (1 + EGY_INTERLIGNE) * cell;
        return `<g class="egy-glyph" transform="translate(${x.toFixed(2)}, ${y.toFixed(2)}) scale(${echelle})">${GLYPHES[c.value]}</g>`;
    }).join('');
    const description = (symboles || []).map(s => `${s.n} × ${s.value}`).join(', ');
    return `<svg class="fig-svg egy-svg" viewBox="0 0 ${+W.toFixed(2)} ${+H.toFixed(2)}"
         preserveAspectRatio="xMinYMin meet"
         role="img" aria-label="Nombre en hiéroglyphes égyptiens : ${description}">${contenu}</svg>`;
}

export function egyptianSvg(symboles) {
    // Des cases de 44 px : l'exercice consiste à COMPTER des symboles, ce qui
    // suppose de les distinguer sans se pencher. La feuille reste bornée en
    // hauteur par le CSS, qui la réduira si le plateau est court.
    //
    // LA MARGE EST POUR L'ÉCRAN, où le dessin vit seul dans sa carte. Sur la
    // fiche, elle désalignait tout : voir `egyptianSvgCadre`.
    const CELL = 44, PAD = 12, INTERLIGNE = EGY_INTERLIGNE;
    const plan = placerGlyphes(symboles);
    const W = plan.largeur * CELL + PAD * 2;
    const H = (plan.lignes + (plan.lignes - 1) * INTERLIGNE) * CELL + PAD * 2;

    // Les tracés sont dessinés dans une case de 24 × 32 ; on les met à
    // l'échelle de la cellule plutôt que de réécrire chaque chemin.
    const echelle = (CELL / 32).toFixed(3);
    const contenu = plan.cases.map(c => {
        const x = PAD + c.col * CELL;
        const y = PAD + c.ligne * (1 + INTERLIGNE) * CELL;
        return `<g class="egy-glyph" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${echelle})">${GLYPHES[c.value]}</g>`;
    }).join('');

    const description = (symboles || []).map(s => `${s.n} × ${s.value}`).join(', ');
    return `
    <svg class="fig-svg egy-svg" viewBox="0 0 ${+W.toFixed(1)} ${+H.toFixed(1)}" width="${+W.toFixed(1)}" height="${+H.toFixed(1)}"
         role="img" aria-label="Nombre en hiéroglyphes égyptiens : ${description}">
        ${contenu}
    </svg>`;
}

/**
 * SEGMENT, DROITE, DEMI-DROITE — le dessin qui va avec la notation.
 *
 * Trois objets qui ne diffèrent QUE par ce qui se passe au-delà des deux
 * points, et une notation qui code exactement cela : le crochet ferme, la
 * parenthèse laisse filer. [AB] s'arrête aux deux bouts, (AB) ne s'arrête
 * jamais, [AB) part de A et continue au-delà de B.
 *
 * Le dessin dit donc la même chose que les signes, et c'est tout l'exercice :
 * l'élève qui écrit (AB) pour un segment n'a pas mal appris une règle, il n'a
 * pas vu que le crochet est un mur.
 *
 * @param {Object} cfg
 * @param {'segment'|'droite'|'demi-droite'} cfg.type
 * @param {string} cfg.a - le premier point (l'origine, pour une demi-droite)
 * @param {string} cfg.b
 * @param {number} [cfg.echelle] - 1 pour l'énoncé, 0,62 pour une proposition
 */
export function traceSvg({ type, a = 'A', b = 'B', echelle = 1 } = {}) {
    const W = 210, H = 62;
    const y = 40;
    // Les deux points sont au tiers et aux deux tiers : ce qui dépasse de part
    // et d'autre doit rester assez long pour se voir d'un coup d'œil.
    const xa = 70, xb = 140;
    const BORD = 8;
    const debut = type === 'droite' ? BORD : xa;
    const fin = type === 'segment' ? xb : W - BORD;

    // Une croix par point, comme au cahier — jamais une pastille : un disque
    // couvre le point qu'il prétend marquer.
    const croix = (x, nom) => `
        <g class="tr-pt">
            <line x1="${x - 5}" y1="${y - 5}" x2="${x + 5}" y2="${y + 5}"/>
            <line x1="${x - 5}" y1="${y + 5}" x2="${x + 5}" y2="${y - 5}"/>
        </g>
        <text class="tr-nom" x="${x}" y="${y - 12}" text-anchor="middle">${nom}</text>`;

    const nom = type === 'segment' ? `segment [${a}${b}]`
        : type === 'droite' ? `droite (${a}${b})` : `demi-droite [${a}${b})`;

    // Une vignette de proposition se pose sur une bulle colorée : elle porte sa
    // propre classe pour s'y dessiner en blanc, sans dépendre de la forme —
    // ronde ou rectangulaire — que le QCM aura choisie.
    const mini = echelle < 1 ? ' tr-svg--mini' : '';
    return `
    <svg class="fig-svg tr-svg${mini}" viewBox="0 0 ${W} ${H}"
         width="${Math.round(W * echelle)}" height="${Math.round(H * echelle)}"
         role="img" aria-label="${nom}">
        <line class="tr-trait" x1="${debut}" y1="${y}" x2="${fin}" y2="${y}"/>
        ${croix(xa, a)}
        ${croix(xb, b)}
    </svg>`;
}

/**
 * LES ZÉROS QU'ON AJOUTE AU BOUT D'UN NOMBRE — cachés jusqu'à ce qu'il le faille.
 *
 * RÉMY, 8 décembre (remarque 122) : « Pour graduer un axe, les élèves
 * galèrent. Par exemple pour le 0,01 entre 6,5 et 6,6, on peut leur dire de
 * rajouter un 0. Il peut se rajouter si l'élève se trompe (et pour la plupart
 * des exercices avec des axes […] après une erreur ou une longue attente
 * rajouter les 0 (en rouge clignotant) ».
 *
 * C'EST LE GESTE DU TABLEAU : entre 6,5 et 6,6 on ne voit rien à écrire ;
 * entre 6,50 et 6,60, on lit 6,51, 6,52… sans rien avoir à comprendre de
 * nouveau. Le nombre court reste ce qu'on écrit d'habitude — « 3,50 » n'est
 * pas faux, mais ce n'est pas ce qu'on écrit au tableau (voir `fr` dans
 * `axeSvg`) — et le zéro n'arrive que pour l'élève qui en a besoin.
 *
 * CACHÉ PAR UN ATTRIBUT, PAS SEULEMENT PAR LA FEUILLE DE STYLE : le dessin
 * voyage (bilan, aperçus) et doit rester juste là où cette feuille-ci ne
 * serait pas chargée. La feuille le MONTRE (`.ax-zeros-montres .ax-zero`),
 * et une règle de style l'emporte sur un attribut de présentation. Caché, il
 * ne compte pas dans le centrage : le nombre court reste centré sur son trait.
 *
 * @param {string} court  le nombre tel qu'on l'écrit (« 6,5 », « 8 »)
 * @param {number} rang   les décimales de la réponse attendue
 * @returns {string} du SVG : le nombre, suivi de ses zéros cachés s'il en manque
 */
export function nombreAvecZeros(court, rang) {
    const t = String(court);
    if (!(rang > 0) || !/^[−-]?\d+(,\d+)?$/.test(t)) return t;
    const decimales = t.includes(',') ? t.split(',')[1].length : 0;
    if (decimales >= rang) return t;
    const ajout = (decimales ? '' : ',') + '0'.repeat(rang - decimales);
    return `${t}<tspan class="ax-zero" display="none">${ajout}</tspan>`;
}

/**
 * UN AXE GRADUÉ ZOOMÉ, avec ses dix intervalles et un point à lire.
 *
 * Les deux bouts seuls sont chiffrés : si toutes les graduations portaient
 * leur nombre, il n'y aurait plus rien à trouver. C'est exactement la figure
 * de la fiche — deux repères, dix crans, et un point quelque part au milieu.
 *
 * @param {Object} cfg
 * @param {number} cfg.debut  - l'abscisse du grand trait de gauche
 * @param {number} cfg.fin    - celle du grand trait de droite
 * @param {number} cfg.pas    - la valeur d'un intervalle
 * @param {number} cfg.rang   - le nombre de décimales à écrire
 * @param {number} [cfg.point]- l'abscisse du point rouge, s'il y en a un
 */
export function axeSvg({
    debut = 0, fin = 1, pas = 0.1, rang = 1, point = null,
    intervalles = 0, etiquettes = null, grandsTous = 0, cases = null
} = {}) {
    // UNE DROITE GRADUÉE N'A PAS TOUJOURS DIX INTERVALLES, et c'est tout le
    // bloc 10 de sixième : pour lire une fraction, l'axe est coupé en DEUX,
    // TROIS ou QUATRE — autant que le dénominateur. Dix intervalles codés en
    // dur rendaient cet exercice impossible à dessiner.
    //
    // `grandsTous` dit tous les combien un trait est GRAND : à chaque unité,
    // donc tous les `den` crans quand l'axe porte plusieurs unités. Sans lui,
    // un axe de 0 à 2 en quarts montre huit traits identiques et personne ne
    // voit où tombe le 1.
    const W = 340, H = 86;
    const y = 40, G = 26, D = W - 26;
    const n = Math.max(1, intervalles || Math.round((fin - debut) / pas));
    const grand = Math.max(1, grandsTous || n);
    const x = (v) => G + ((v - debut) / (fin - debut)) * (D - G);
    // « 3,50 » n'est pas faux, mais ce n'est pas ce qu'on écrit au tableau :
    // on retire les zéros de queue, puis la virgule si elle reste seule.
    const fr = (v) => v.toFixed(rang).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ',');

    const traits = [];
    for (let k = 0; k <= n; k++) {
        const bout = k % grand === 0;
        const xx = G + (k / n) * (D - G);
        traits.push(`<line class="ax-cran${bout ? ' ax-cran--bout' : ''}"
            x1="${xx.toFixed(1)}" y1="${(y - (bout ? 13 : 7)).toFixed(1)}"
            x2="${xx.toFixed(1)}" y2="${(y + (bout ? 13 : 7)).toFixed(1)}"/>`);
    }
    // LES ÉTIQUETTES, ET ELLES NE SONT PAS TOUJOURS DES NOMBRES À VIRGULE.
    //
    // Par défaut, les deux bouts chiffrés : c'est l'énoncé, tout le reste est
    // la question. Mais une droite de fractions porte « 0 » et « 1 » aux bouts
    // et, s'il le faut, des fractions EMPILÉES — numérateur sur dénominateur,
    // barre au milieu. Les écrire « 3/4 » sur une ligne serait plus simple à
    // coder et faux à lire : ce n'est pas ainsi qu'on les écrit au tableau,
    // et c'est justement l'écriture qu'on apprend.
    const xDeCran = (i) => G + (i / n) * (D - G);
    const empilee = (xx, num, den) => `
        <text class="ax-nb" x="${xx.toFixed(1)}" y="${y + 24}" text-anchor="middle">${num}</text>
        <line class="ax-barre" x1="${(xx - 7).toFixed(1)}" y1="${y + 28}"
              x2="${(xx + 7).toFixed(1)}" y2="${y + 28}"/>
        <text class="ax-nb" x="${xx.toFixed(1)}" y="${y + 42}" text-anchor="middle">${den}</text>`;
    const nombres = (Array.isArray(etiquettes) && etiquettes.length
        ? etiquettes.map(e => (e.den !== undefined
            ? empilee(xDeCran(e.i), e.num, e.den)
            : `<text class="ax-nb" x="${xDeCran(e.i).toFixed(1)}" y="${y + 30}" text-anchor="middle">${e.texte}</text>`))
        : [debut, fin].map(v =>
            `<text class="ax-nb" x="${x(v).toFixed(1)}" y="${y + 30}" text-anchor="middle">${
                nombreAvecZeros(fr(v), rang)}</text>`)
    ).join('');

    // LE POINT SE DONNE PAR SA VALEUR, OU PAR SON RANG DE CRAN. Sur une droite
    // de tiers, la valeur 1/3 ne s'écrit pas exactement en virgule flottante :
    // `x(0.3333…)` tombe à côté du trait qu'on vient de dessiner, d'un pixel
    // ou deux — assez pour qu'une croix soit « entre deux traits ».
    const xPoint = point === null ? null
        : (typeof point === 'object' ? xDeCran(point.i) : x(point));
    // ── LES CASES À REMPLIR, SOUS LES GRADUATIONS ───────────────────────
    //
    // RÉMY, page « Ordre · Axe », exercices 13 et 15 : GRADUER un axe, et non
    // y lire un point. Entre 8,13 et 8,14, savoir ce qu'on écrit dans chaque
    // case est un autre savoir que lire une croix.
    //
    // CE SONT DE VRAIS `[data-trou]`, ET C'EST POURQUOI ILS SONT DANS LE
    // DESSIN. Le pavé numérique compte les `[data-trou]` de l'énoncé et allume
    // une case par trou (voir `aTrous` dans `activities/numeric.js`) ; il y
    // écrit par `textContent` et y pose un `onclick`. Un `<text>` de SVG sait
    // faire les trois. Les poser SOUS le dessin, dans une rangée HTML,
    // marcherait aussi — et perdrait l'alignement avec la graduation, qui est
    // toute la question.
    // LA LARGEUR D'UNE CASE SUIT CE QU'ON Y ÉCRIRA, et c'est la photo qui l'a
    // dit : une case de 34 px avec « 9,13 » dedans montrait les chiffres
    // par-dessus ses propres pointillés. On la taille donc sur le nombre de
    // signes attendus (`c.signes`), à 13 px de police tabulaire — sept pixels
    // et demi par signe, plus de quoi respirer.
    const boites = (Array.isArray(cases) ? cases : []).map((c, k) => {
        const xx = xDeCran(c.i);
        const w = Math.max(34, 11 + 7.6 * Math.max(1, c.signes || 4));
        return `<g class="ax-case">
            <rect x="${(xx - w / 2).toFixed(1)}" y="${y + 16}"
                  width="${w.toFixed(1)}" height="20" rx="5"/>
            <text class="np-trou ax-trou" data-trou="${k}"
                  x="${xx.toFixed(1)}" y="${y + 30}" text-anchor="middle">?</text>
        </g>`;
    }).join('');

    const marque = xPoint === null ? '' : `
        <g class="ax-point">
            <line x1="${(xPoint - 6).toFixed(1)}" y1="${y - 6}" x2="${(xPoint + 6).toFixed(1)}" y2="${y + 6}"/>
            <line x1="${(xPoint - 6).toFixed(1)}" y1="${y + 6}" x2="${(xPoint + 6).toFixed(1)}" y2="${y - 6}"/>
        </g>`;

    return `
    <svg class="fig-svg ax-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"
         role="img" aria-label="Axe gradué de ${fr(debut)} à ${fr(fin)} en ${n} intervalles">
        <defs>
            <marker id="ax-fleche" viewBox="0 0 10 10" refX="8" refY="5"
                    markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/>
            </marker>
        </defs>
        <line class="ax-axe" x1="8" y1="${y}" x2="${W - 6}" y2="${y}" marker-end="url(#ax-fleche)"/>
        ${traits.join('\n        ')}
        ${nombres}
        ${boites}
        ${marque}
    </svg>`;
}

/**
 * L'AXE AU CENTIÈME — deux précisions sur la MÊME droite.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, après avoir essayé la cascade de loupes : « Cascade de loupe, on
 * comprend pas trop en fait. » Et, dans le même souffle :
 *
 * > « on peut faire un exercice où on a un axe qui va de 8 à 9 donc 10
 * > séparations et entre chaque dixième encore dix séparations (avec un trait
 * > rouge pour les milieux) et on place un point et il faut lire, il faut
 * > évidemment qu'il y ait de la place en largeur »
 *
 * Puis, en le voyant : « ne mets pas la croix au dessus, il faut qu'elle soit
 * sur l'axe et tu peux mettre plusieurs points et aussi des axe qui commence à
 * 3,5 et finissent à 3,6 pour faire des millièmes ».
 *
 * ── LA CROIX EST SUR L'AXE, ET CE N'ÉTAIT PAS MON IDÉE ──────────────────
 *
 * Je l'avais posée AU-DESSUS pour qu'elle ne couvre pas les petits traits
 * qu'il faut compter. Rémy a tranché l'inverse, et il a raison pour une raison
 * que je n'avais pas vue : au-dessus, la croix ne désigne rien — il faut
 * redescendre à la verticale pour trouver SON trait, et c'est un geste de
 * plus, à faire de tête, qui n'a rien à voir avec la lecture. Sur l'axe, elle
 * EST à sa graduation.
 *
 * Ce qu'elle couvre, on le lui rend autrement : elle est CREUSE (deux traits
 * fins qui se croisent, pas un bloc), et les petits traits qu'elle recouvre
 * sont ceux qu'on vient de compter, pas ceux qui restent à compter.
 *
 * ── DEUX ÉCHELLES, LE MÊME DESSIN ───────────────────────────────────────
 *
 * De 8 à 9 : grand trait = dixième, petit trait = centième.
 * De 3,5 à 3,6 : grand trait = centième, petit trait = MILLIÈME.
 *
 * La figure ne sait pas laquelle elle dessine, et c'est voulu : elle reçoit le
 * nombre du bout gauche, celui du bout droit, et cent intervalles entre les
 * deux. Le sens — centièmes ou millièmes — vit dans le générateur. Un dessin
 * qui connaîtrait les deux cas aurait deux fois plus de raisons de se tromper.
 *
 * @param {Object} cfg
 * @param {string} cfg.gauche   le nombre du bout gauche, déjà écrit (« 3,5 »)
 * @param {string} cfg.droite   celui du bout droit (« 3,6 »)
 * @param {Array}  cfg.points   `{ lettre, cran }` — `cran` de 0 à 100
 * @param {boolean} [cfg.cases] poser une case à remplir par point
 */
export function axeCentiemesSvg({ gauche = '0', droite = '1', points = [],
    cases = false, dixiemes = null, rang = 0 } = {}) {
    // LA LARGEUR EST LE SUJET, PAS UN RÉGLAGE. Rémy : « il faut évidemment
    // qu'il y ait de la place en largeur ». Cent intervalles sur 860 unités
    // font 8,6 unités chacun — mesuré à l'écran, cela donne 9,5 px sur un
    // ordinateur et 7,2 ailleurs, le minimum pour que l'oeil sépare deux
    // graduations qu'on lui demande de compter.
    const G = 40, D = 900, W = 960;
    const y = 64;
    const avecCases = cases && points.length > 1;
    // LA LIGNE DES CASES NE S'AJOUTE QUE S'IL Y EN A. À un seul point, le pavé
    // n'allume pas son mécanisme de cases (il lui en faut DEUX) et la case
    // resterait décorative : on la laisse alors à l'afficheur du pavé.
    // LA HAUTEUR SE CALCULE SUR CE QU'ON DESSINE, et le compte se refait à la
    // main : la case descend à y+68+30 = 162, son étiquette écrit sa base à
    // y+86. À 150, les trois cases sortaient du cadre et leur contenu était
    // coupé en deux — vu sur la photo, pas sur un compteur.
    const H = avecCases ? 180 : 104;
    const pas = (D - G) / 100;
    const xDe = (i) => G + i * pas;

    const morceaux = [];
    morceaux.push(`<line class="ax-axe" x1="${G - 22}" y1="${y}" x2="${D + 26}" y2="${y}"
        marker-end="url(#cent-fleche)"/>`);

    for (let i = 0; i <= 100; i++) {
        const grand = i % 10 === 0;
        const milieu = i % 10 === 5;
        const h = grand ? 20 : milieu ? 13 : 7;
        const classe = grand ? 'ax-cran ax-cran--bout' : milieu ? 'cent-milieu' : 'cent-petit';
        morceaux.push(`<line class="${classe}" x1="${xDe(i).toFixed(1)}" y1="${y - h}"
            x2="${xDe(i).toFixed(1)}" y2="${y + h}"/>`);
    }

    // LES DEUX BOUTS, ET EUX SEULS. Écrire tous les grands traits donnerait la
    // moitié de la réponse : il ne resterait qu'à compter les petits depuis
    // l'étiquette la plus proche, et la lecture du grand trait — qui est le
    // premier savoir du chapitre — disparaîtrait.
    // `rang` : les décimales de la réponse — « 8 » se lit « 8,00 » quand
    // l'élève s'est trompé (voir `nombreAvecZeros`).
    morceaux.push(`<text class="ax-nb" x="${G}" y="${y + 40}"
        text-anchor="middle">${nombreAvecZeros(gauche, rang)}</text>`);
    morceaux.push(`<text class="ax-nb" x="${D}" y="${y + 40}"
        text-anchor="middle">${nombreAvecZeros(droite, rang)}</text>`);

    // ── SAUF DANS UN INDICE, ET C'EST PRÉCISÉMENT CE QU'IL DOIT DONNER ──────
    //
    // RÉMY, capture à l'appui : « pour la, un indice pourrait de graduer les
    // dixièmes ».
    //
    // « La moitié de la réponse », c'est la définition d'un bon indice. Le
    // paragraphe ci-dessus explique pourquoi l'axe NE PORTE PAS ces nombres en
    // temps normal ; la même raison dit pourquoi les montrer À LA DEMANDE est
    // exactement le bon coup de pouce : il ne reste plus qu'à compter les
    // petits traits depuis le grand le plus proche, c'est-à-dire la seconde
    // moitié du savoir, celle que l'élève doit faire seul.
    //
    // LES NOMBRES VIENNENT DU GÉNÉRATEUR, qui seul connaît l'échelle tirée :
    // de 8 à 9 un grand trait vaut un dixième, de 3,5 à 3,6 il vaut un
    // centième. Les recalculer ici demanderait de deviner le rang décimal, et
    // l'on écrirait « 3,51 » là où il faut « 3,510 ».
    (dixiemes || []).forEach((mot, k) => {
        if (!mot) return;
        morceaux.push(`<text class="cent-dixieme" x="${xDe((k + 1) * 10).toFixed(1)}"
            y="${y + 38}" text-anchor="middle">${nombreAvecZeros(mot, rang)}</text>`);
    });

    points.forEach((p) => {
        const xp = xDe(p.cran);
        // LA CROIX EST SUR L'AXE — voir l'en-tête. Creuse, pour rendre à la
        // graduation ce qu'elle lui prend.
        morceaux.push(`<g class="cent-point">
            <line x1="${(xp - 7).toFixed(1)}" y1="${y - 7}" x2="${(xp + 7).toFixed(1)}" y2="${y + 7}"/>
            <line x1="${(xp - 7).toFixed(1)}" y1="${y + 7}" x2="${(xp + 7).toFixed(1)}" y2="${y - 7}"/>
        </g>`);
        // SA LETTRE AU-DESSUS, quand il y en a plusieurs : sans elle, trois
        // croix et trois cases ne se correspondent plus.
        if (p.lettre) {
            morceaux.push(`<text class="cent-lettre" x="${xp.toFixed(1)}" y="${y - 24}"
                text-anchor="middle">${p.lettre}</text>`);
        }
    });

    if (avecCases) {
        // LES CASES SOUS L'AXE, une par point, dans l'ordre des lettres — et
        // non dans celui des abscisses : l'élève remplit A, puis B, puis C, et
        // c'est à lui de trouver où chacune se trouve.
        const n = points.length;
        const large = 96, ecart = (D - G) / n;
        points.forEach((p, k) => {
            const cx = G + ecart * (k + 0.5);
            morceaux.push(`<text class="cent-etiquette" x="${(cx - large / 2 - 10).toFixed(1)}"
                y="${y + 86}" text-anchor="end">${p.lettre} =</text>`);
            morceaux.push(`<g class="ax-case">
                <rect x="${(cx - large / 2).toFixed(1)}" y="${y + 68}"
                      width="${large}" height="30" rx="6"/>
                <text class="np-trou ax-trou" data-trou="${k}"
                      x="${cx.toFixed(1)}" y="${y + 89}" text-anchor="middle">?</text>
            </g>`);
        });
    }

    return `
    <svg class="fig-svg ax-svg cent-svg" viewBox="0 0 ${W} ${H}"
         role="img" aria-label="Une droite graduée de ${gauche} à ${droite}, portant ${
    points.length} point${points.length > 1 ? 's' : ''}">
        <defs>
            <marker id="cent-fleche" viewBox="0 0 10 10" refX="8" refY="5"
                    markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/>
            </marker>
        </defs>
        ${morceaux.join('\n        ')}
    </svg>`;
}

/**
 * UNE LOUPE QUI GLISSE LE LONG DE LA DROITE.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, en voyant le zoom qui remplaçait la droite : « je trouve la disposition
 * mauvaise. Je préfèrerais que l'élève puisse avoir une loupe et que ce soit
 * pas un étirement vertical qui déforme la croix, c'est pas terrible. »
 *
 * ── CE QU'UNE VRAIE LOUPE FAIT, ET QUE L'ÉTIREMENT NE FAISAIT PAS ──────
 *
 * Elle agrandit EN LARGEUR ET EN HAUTEUR, du même facteur. Rien n'est déformé :
 * la croix garde sa forme, les crans gardent leurs proportions. Le zoom d'avant
 * ne tirait QUE l'horizontale (`scaleX`) — c'est ce qui aplatissait la croix, et
 * Rémy l'a vu au premier coup d'oeil.
 *
 * ── LA PUISSANCE N'EST PAS UN CHIFFRE ROND, C'EST UNE CONTRAINTE ───────
 *
 * Une loupe de largeur `w` et de puissance `k` ne montre que `w/k` de la
 * droite. Pour qu'il y ait TOUJOURS au moins un grand trait sous le verre — un
 * trait qui porte un nombre, donc d'où l'on peut compter —, il faut que ce
 * morceau soit plus large qu'un dixième :
 *
 *     LARGE / K  ≥  (D − G) / 10        →  440 / 6 = 73 > 64        ✔
 *
 * À ×10, le même verre ne découvrirait que 44 unités, soit 0,7 dixième : on
 * pourrait alors ne voir aucun grand trait, et il n'y aurait plus rien d'où
 * compter. ×6 est le plus fort agrandissement qui garantisse un repère.
 *
 * ── POURQUOI UN ENCART, ET NON UN VERRE POSÉ SUR LA DROITE ─────────────
 *
 * Un verre de 440 unités centré sur son objet sortirait du dessin dès que
 * l'objet approche d'un bout : il faudrait que la droite commence à 228 unités
 * du bord, et il ne resterait alors que 300 unités de droite — des dixièmes de
 * 30 unités, illisibles. On garde donc le verre DANS le cadre et l'on relie le
 * morceau regardé au verre par un encart translucide, comme un détail de carte.
 * Près d'un bout l'encart penche : c'est exactement ce que fait une grosse
 * loupe tenue au bord d'une page.
 *
 * ── CE QUI EST DESSINÉ SOUS LE VERRE ──────────────────────────────────
 *
 * La MÊME droite, aux mêmes endroits, vue de plus près : les grands traits des
 * dixièmes, les petits des centièmes, un trait rouge au milieu de chaque
 * dixième, les nombres des dixièmes qui tombent dans le champ, et la croix si
 * elle y est. La loupe n'ajoute rien — elle ne fait que rapprocher.
 *
 * @param {Object} cfg
 * @param {string} cfg.gauche    le nombre du bout gauche, déjà écrit
 * @param {string} cfg.droite    celui du bout droit
 * @param {number} cfg.croix     où est la croix, en centièmes (0 à 100)
 * @param {number} cfg.centre    où est le centre du verre, en centièmes
 * @param {Function} cfg.nombre  (centièmes) → le nombre à écrire, en français
 */
export function loupeSvg({ gauche = '0', droite = '1', croix = null,
    centre = 50, nombre = (c) => String(c), rang = 0 } = {}) {
    const { G, D, W } = LOUPE_GEO;
    const H = 222;
    const y = 60;                      // la droite
    const K = 6;                       // la puissance du verre — voir l'en-tête
    const LARGE = 440, HAUT = 112;     // le verre
    const gy = 102;                    // son bord haut
    const pas = (D - G) / 100;         // un centième, sur la droite
    const xDe = (c) => G + c * pas;
    const demi = (LARGE / 2) / K;      // la demi-largeur du morceau regardé

    const m = [];

    // ── LA DROITE, EN ENTIER ET À SA TAILLE ───────────────────────────────
    m.push(`<line class="ax-axe" x1="${G - 26}" y1="${y}" x2="${D + 30}" y2="${y}"
        marker-end="url(#loupe-fleche)"/>`);

    // ── LES CENTIÈMES, PÂLES ET VERS LE BAS ───────────────────────────────
    //
    // RÉMY : « on pourrait aussi mettre les sousgradution sous le dessin ».
    //
    // ON LES AVAIT ÉCARTÉS, ET C'ÉTAIT UNE DEMI-RAISON. À 3 px d'écart sur un
    // téléphone, ces cent traits font une bande grise qu'on ne peut pas
    // compter — d'où la loupe. Mais une bande grise DIT quelque chose : qu'il y
    // a bien dix crans dans chaque dixième, et donc pourquoi la loupe est
    // nécessaire. Sans eux, rien n'annonce que la droite est plus fine qu'elle
    // n'en a l'air, et la loupe a l'air d'inventer les graduations qu'elle
    // montre.
    //
    // PÂLES ET VERS LE BAS SEULEMENT : ils informent sans prétendre qu'on peut
    // les lire à l'oeil nu. Vers le haut ils se mêleraient aux grands traits,
    // qui montent autant qu'ils descendent, et la hiérarchie serait perdue.
    for (let c = 0; c <= 100; c++) {
        if (c % 10 === 0) continue;
        m.push(`<line class="lp-sous" x1="${xDe(c).toFixed(1)}" y1="${y + 1}"
            x2="${xDe(c).toFixed(1)}" y2="${y + 8}"/>`);
    }
    for (let c = 0; c <= 100; c += 10) {
        const bout = c === 0 || c === 100;
        m.push(`<line class="ax-cran${bout ? ' ax-cran--bout' : ''}"
            x1="${xDe(c).toFixed(1)}" y1="${(y - (bout ? 16 : 10)).toFixed(1)}"
            x2="${xDe(c).toFixed(1)}" y2="${(y + (bout ? 16 : 10)).toFixed(1)}"/>`);
    }
    m.push(`<text class="lp-bout" x="${G}" y="${y - 26}"
        text-anchor="middle">${nombreAvecZeros(gauche, rang)}</text>`);
    m.push(`<text class="lp-bout" x="${D}" y="${y - 26}"
        text-anchor="middle">${nombreAvecZeros(droite, rang)}</text>`);
    if (croix !== null && croix !== undefined) {
        const xp = xDe(croix);
        m.push(`<g class="lp-croix">
            <line x1="${(xp - 7).toFixed(1)}" y1="${y - 7}" x2="${(xp + 7).toFixed(1)}" y2="${y + 7}"/>
            <line x1="${(xp - 7).toFixed(1)}" y1="${y + 7}" x2="${(xp + 7).toFixed(1)}" y2="${y - 7}"/>
        </g>`);
    }

    // ── LE MORCEAU REGARDÉ, ET L'ENCART QUI LE RELIE AU VERRE ─────────────
    //
    // LE CENTRE EST BORNÉ pour que le morceau regardé ne sorte pas de la
    // droite : poussé au-delà, le verre montrerait du vide d'un côté et l'élève
    // croirait sa loupe cassée.
    const cc = Math.max(demi / pas, Math.min(100 - demi / pas, centre));
    const cx = xDe(cc);
    const gx = Math.max(8, Math.min(W - LARGE - 8, cx - LARGE / 2));

    m.push(`<polygon class="lp-encart" points="${(cx - demi).toFixed(1)},${y + 14}
        ${(cx + demi).toFixed(1)},${y + 14} ${gx + LARGE},${gy} ${gx},${gy}"/>`);
    // LA POIGNÉE : elle couvre exactement le morceau regardé, et c'est elle
    // qu'on attrape. Une loupe dont on ne voit pas la prise ne se glisse pas.
    m.push(`<rect class="lp-poignee" x="${(cx - demi).toFixed(1)}" y="${y - 13}"
        width="${(2 * demi).toFixed(1)}" height="26" rx="7"/>`);

    // ── CE QU'ON VOIT DANS LE VERRE ───────────────────────────────────────
    //
    // `dedans(u)` envoie un point de la droite à sa place sous le verre : le
    // centre du morceau regardé tombe au centre du verre, et tout s'en écarte K
    // fois plus. Les ÉPAISSEURS, elles, ne changent pas — on rapproche, on ne
    // grossit pas les traits.
    const ya = gy + HAUT / 2;
    const dedans = (u) => (gx + LARGE / 2) + (u - cx) * K;
    const premier = Math.max(0, Math.floor(cc - (LARGE / 2) / K / pas));
    const dernier = Math.min(100, Math.ceil(cc + (LARGE / 2) / K / pas));

    const vu = [];
    vu.push(`<line class="lp-vue-axe" x1="${gx}" y1="${ya}" x2="${gx + LARGE}" y2="${ya}"/>`);
    for (let c = premier; c <= dernier; c++) {
        const dixieme = c % 10 === 0;
        const milieu = c % 10 === 5;
        const h = dixieme ? 26 : milieu ? 18 : 11;
        const classe = dixieme ? 'lp-vue-grand' : milieu ? 'lp-vue-milieu' : 'lp-vue-petit';
        vu.push(`<line class="${classe}" x1="${dedans(xDe(c)).toFixed(1)}"
            y1="${(ya - h).toFixed(1)}" x2="${dedans(xDe(c)).toFixed(1)}"
            y2="${(ya + h).toFixed(1)}"/>`);
        // LE NOMBRE D'UN DIXIÈME, quand il tombe sous le verre : c'est de lui
        // qu'on compte, et sans lui les centièmes ne disent rien. C'est la
        // contrainte qui a fixé la puissance du verre — voir l'en-tête.
        //
        // ET SEULEMENT S'IL TIENT EN ENTIER. Un nombre coupé en deux par le
        // bord du verre est illisible, et c'est justement celui dont on a
        // besoin pour compter. La marge de 26 unités n'est pas choisie au
        // jugé : les deux grands traits sont à 384 unités l'un de l'autre sous
        // le verre, qui en fait 440 ; au-delà de (440 − 384) / 2 = 28, il
        // existe des positions où AUCUN des deux ne tiendrait, et le verre
        // n'aurait plus de repère du tout.
        const place = dedans(xDe(c)) - (gx + LARGE / 2);
        if (dixieme && Math.abs(place) <= LARGE / 2 - 26) {
            // PRÈS D'UN BORD, LE NOMBRE S'ANCRE VERS L'INTÉRIEUR — et seulement
            // quand il porte des zéros cachés. MESURÉ : « 6,2 » devenu « 6,20 »
            // se recentrait, et son zéro rouge sortait du verre, rogné. Ancré
            // à l'endroit exact de son bord d'aujourd'hui (la demi-largeur
            // estimée à 26 px : 15 par chiffre, 8 pour la virgule), il ne bouge
            // pas tant que le zéro est caché ; montré, le zéro pousse vers le
            // dedans.
            const xx = dedans(xDe(c));
            const texte = nombre(c);
            const demi = [...String(texte)].reduce((w, ch) => w + (ch === ',' ? 8 : 15), 0) / 2;
            const [ancre, xt] = rang > 0 && LARGE / 2 - Math.abs(place) < 40
                ? (place > 0 ? ['end', xx + demi] : ['start', xx - demi])
                : ['middle', xx];
            vu.push(`<text class="lp-vue-nb" x="${xt.toFixed(1)}"
                y="${(ya + 40).toFixed(1)}" text-anchor="${ancre}">${nombreAvecZeros(texte, rang)}</text>`);
        }
    }
    if (croix !== null && croix !== undefined) {
        const xp = dedans(xDe(croix));
        // LA CROIX GARDE SA TAILLE ET SA FORME — c'est tout l'objet de cette
        // réécriture. Elle est seulement plus loin des autres traits.
        vu.push(`<g class="lp-croix lp-croix--vue">
            <line x1="${(xp - 9).toFixed(1)}" y1="${ya - 9}" x2="${(xp + 9).toFixed(1)}" y2="${ya + 9}"/>
            <line x1="${(xp - 9).toFixed(1)}" y1="${ya + 9}" x2="${(xp + 9).toFixed(1)}" y2="${ya - 9}"/>
        </g>`);
    }

    m.push(`<g class="lp-verre">
        <rect class="lp-verre-fond" x="${gx}" y="${gy}" width="${LARGE}"
              height="${HAUT}" rx="16"/>
        <g clip-path="url(#lp-verre-clip)">${vu.join('\n            ')}</g>
        <rect class="lp-verre-cadre" x="${gx}" y="${gy}" width="${LARGE}"
              height="${HAUT}" rx="16"/>
    </g>`);

    return `
    <svg class="fig-svg lp-svg" viewBox="0 0 ${W} ${H}" role="img"
         aria-label="Une droite graduée de ${gauche} à ${droite}, et une loupe qui glisse dessus">
        <defs>
            <marker id="loupe-fleche" viewBox="0 0 10 10" refX="8" refY="5"
                    markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/>
            </marker>
            <clipPath id="lp-verre-clip">
                <rect x="${gx}" y="${gy}" width="${LARGE}" height="${HAUT}" rx="16"/>
            </clipPath>
        </defs>
        ${m.join('\n        ')}
    </svg>`;
}

/**
 * OÙ EST LA DROITE DANS LE DESSIN, pour que l'activité traduise la position du
 * doigt en centièmes sans recopier `G`, `D` ni la largeur du `viewBox`.
 *
 * Une activité qui recopierait ces trois nombres les laisserait diverger au
 * premier changement de dessin — et le verre se poserait alors à côté du doigt,
 * d'un écart que personne ne saurait expliquer.
 */
export const LOUPE_GEO = { G: 56, D: 700, W: 760 };

/**
 * Enveloppe une figure pour qu'elle occupe une largeur stable et centrée.
 *
 * `classe` AJOUTE UN MODIFICATEUR AU CADRE, et il sert à une chose précise : le
 * cadre porte les mêmes plafonds de hauteur que le SVG, et un enfant ne dépasse
 * pas son cadre. Une figure HAUTE — la cascade de loupes — doit donc relever les
 * deux, et le CSS n'a aucun moyen de reconnaître le cadre d'une telle figure
 * sans `:has()`. On le lui dit.
 */
export function figure(svg, classe = '') {
    return `<div class="figure-wrap${classe ? ' ' + classe : ''}">${svg}</div>`;
}
