// LES DIAPORAMAS DE L'ALGÈBRE — l'opposé et les parenthèses, réduire une
// expression, résoudre une équation, les fonctions ; et, pour la seconde, les
// intervalles, la réunion et l'intersection, les ensembles de nombres, la
// valeur absolue.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.

import { app, trace, texte, scene, frac, fleche, flecheV, saut, jeton } from '../diaporamaOutils.js';

/** Une droite graduée d'entiers, de `de` à `a`, avec les nombres dits. */
function axe(y, de, a, { x0 = 100, large = 600, dits = null } = {}) {
    const u = large / (a - de), x = (v) => x0 + (v - de) * u;
    let s = `<line class="dp-axe" x1="${x0 - 26}" y1="${y}" x2="${x0 + large + 26}" y2="${y}"/>`;
    for (let v = de; v <= a; v++) {
        s += `<line class="dp-cran" x1="${x(v)}" y1="${y - 9}" x2="${x(v)}" y2="${y + 9}"/>`;
        if (!dits || dits.includes(v)) s += texte(x(v), y + 42, String(v).replace('-', '−'), v === 0 ? 'dp-gras' : 'dp-petit');
    }
    return { s, x };
}
/** Un morceau de droite surligné, de v1 à v2, et ses deux bornes (pleine = comprise). */
const portion = (x, y, v1, v2, cls, { plein1 = true, plein2 = true, dy = 0 } = {}) =>
    `<path class="dp-tour ${cls}" d="M${x(v1)} ${y + dy} L${x(v2)} ${y + dy}"/>`
    + [[v1, plein1], [v2, plein2]].map(([v, plein]) => `<circle class="${plein ? `dp-jeton ${cls}` : `dp-cadre ${cls}`}" cx="${x(v)}" cy="${y + dy}" r="9"${plein ? '' : ' style="fill:var(--bg-panel)"'}/>`).join('');

// ── L'OPPOSÉ, ET LES PARENTHÈSES ─────────────────────────────────────────

function vuesOpposes() {
    const Y = 260, d = axe(Y, -8, 8, { dits: [-7, -3, 0, 3, 7] });
    return [
        {
            titre: 'Deux nombres opposés',
            legende: 'Même distance à zéro, de part et d\'autre : 3 et −3 sont opposés.',
            pas: 5,
            svg: scene(d.s + app(1, jeton(d.x(3), Y, 'dp-chaud', 9) + saut(d.x(0), d.x(3), Y - 16, 60, 'dp-chaud') + texte(d.x(1.5), Y - 60, '3', 'dp-gras dp-chaud'))
                + app(2.4, jeton(d.x(-3), Y, 'dp-bleu', 9) + saut(d.x(0), d.x(-3), Y - 16, 60, 'dp-bleu') + texte(d.x(-1.5), Y - 60, '3', 'dp-gras dp-bleu'))
                + app(3.6, texte(400, 100, 'opposé de 3 : −3', 'dp-grand dp-gras')),
                'Trois et moins trois, à la même distance de zéro')
        },
        {
            titre: 'L\'opposé de l\'opposé',
            legende: 'Prendre deux fois l\'opposé ramène au nombre de départ.',
            pas: 5,
            svg: scene(d.s + jeton(d.x(7), Y, 'dp-chaud', 9)
                + app(1, saut(d.x(7), d.x(-7), Y - 16, 150, 'dp-bleu') + jeton(d.x(-7), Y, 'dp-bleu', 9))
                + app(2.4, saut(d.x(-7), d.x(7), Y + 60, -70, 'dp-chaud'))
                + app(3.6, texte(400, 80, '−(−7) = 7', 'dp-formule')),
                'De sept à moins sept, puis retour à sept')
        },
        {
            titre: 'Soustraire, c\'est ajouter l\'opposé',
            legende: 'Soustraire un nombre, c\'est ajouter son opposé.',
            pas: 5,
            svg: scene(texte(380, 130, '5 − (+3)', 'dp-formule', 'end') + app(1, texte(400, 130, '=', 'dp-formule') + texte(420, 130, '5 + (−3)', 'dp-formule dp-bleu', 'start'))
                + app(2.2, texte(380, 250, '5 − (−3)', 'dp-formule', 'end')) + app(3.2, texte(400, 250, '=', 'dp-formule') + texte(420, 250, '5 + (+3)', 'dp-formule dp-chaud', 'start')),
                'Cinq moins plus trois égale cinq plus moins trois ; cinq moins moins trois égale cinq plus trois')
        },
        {
            titre: 'Enlever les parenthèses',
            legende: '−(−7) devient + 7, et −(+5) devient − 5.',
            pas: 5,
            svg: scene(texte(400, 110, '−(−7) − (+5)', 'dp-formule')
                + app(1.4, texte(400, 220, '= 7 − 5', 'dp-formule dp-bleu'))
                + app(2.8, texte(400, 330, '= 2', 'dp-formule dp-vert')),
                'Moins moins sept, moins plus cinq : sept moins cinq, soit deux')
        }
    ];
}

// ── RÉDUIRE UNE EXPRESSION ───────────────────────────────────────────────

function vuesReduire() {
    const tuileX = (x, y, cls = 'dp-bleu') => `<rect class="dp-face dp-face--devant ${cls}" x="${x}" y="${y}" width="90" height="44" rx="6"/>` + texte(x + 45, y + 31, 'x', 'dp-gras dp-nu');
    const unite = (x, y) => `<rect class="dp-face dp-face--devant dp-chaud" x="${x}" y="${y}" width="44" height="44" rx="6"/>` + texte(x + 22, y + 31, '1', 'dp-gras dp-nu');
    return [
        {
            titre: 'Une lettre est un nombre',
            legende: 'Devant une lettre, on n\'écrit pas le signe ×.',
            pas: 4,
            svg: scene(texte(380, 130, '5 × b', 'dp-formule', 'end') + app(1, texte(400, 130, '=', 'dp-formule') + texte(420, 130, '5b', 'dp-formule dp-bleu', 'start'))
                + app(2.2, texte(380, 260, 'b × b', 'dp-formule', 'end') + texte(400, 260, '=', 'dp-formule') + texte(420, 260, 'b²', 'dp-formule dp-bleu', 'start')),
                'Cinq fois b s\'écrit cinq b ; b fois b s\'écrit b au carré')
        },
        {
            titre: 'On regroupe ce qui se ressemble',
            legende: 'Des x avec des x : 3x + 2x = 5x.',
            pas: 5,
            svg: scene([0, 1, 2].map(i => tuileX(110 + i * 100, 110)).join('') + texte(425, 142, '+', 'dp-grand')
                + [0, 1].map(i => app(1, tuileX(460 + i * 100, 110))).join('')
                + app(2.6, texte(400, 290, '3x + 2x = 5x', 'dp-formule')),
                'Trois tuiles x et deux tuiles x : cinq tuiles x')
        },
        {
            titre: 'On ne mélange pas',
            legende: 'Des x et des unités : 3x + 2 ne se réduit pas.',
            pas: 5,
            svg: scene([0, 1, 2].map(i => tuileX(150 + i * 100, 110)).join('') + texte(465, 142, '+', 'dp-grand')
                + app(1, unite(500, 110) + unite(554, 110))
                + app(2.4, texte(400, 290, '3x + 2', 'dp-formule'))
                + app(3.4, texte(400, 350, 'reste 3x + 2', 'dp-gras dp-rouge')),
                'Trois tuiles x et deux unités : rien ne se regroupe')
        },
        {
            titre: 'Les carrés entre eux',
            legende: 'Les n² se comptent entre eux, à part des n.',
            pas: 5,
            svg: scene(texte(400, 120, '2n² + 5n² = 7n²', 'dp-formule')
                + app(1.6, texte(400, 240, '4n² + 3n', 'dp-formule dp-gris'))
                + app(2.8, texte(400, 310, 'ne se réduit pas', 'dp-gras dp-rouge')),
                'Deux n carré plus cinq n carré : sept n carré ; quatre n carré plus trois n ne se réduit pas')
        }
    ];
}

// ── RÉSOUDRE UNE ÉQUATION ────────────────────────────────────────────────
//
// LA BALANCE : ce qu'on fait d'un côté, on le fait de l'autre. C'est l'image
// de « La Balance des Équations », et celle que la classe garde.

function vuesEquations() {
    const balance = `<path class="dp-forme" d="M400 150 L370 300 L430 300 Z"/><line class="dp-axe" x1="120" y1="150" x2="680" y2="150"/>`
        + `<path class="dp-forme" d="M110 150 L110 250 L330 250 L330 150"/><path class="dp-forme" d="M470 150 L470 250 L690 250 L690 150"/>`;
    const boiteX = (x, y) => `<rect class="dp-face dp-face--devant dp-bleu" x="${x}" y="${y}" width="56" height="56" rx="6"/>` + texte(x + 28, y + 38, 'x', 'dp-gras dp-nu');
    const poids = (n, x0, y0, parRang = 6) => Array.from({ length: n }, (_, k) => jeton(x0 + (k % parRang) * 32, y0 - Math.floor(k / parRang) * 32, 'dp-chaud', 13)).join('');
    return [
        {
            titre: 'Un nombre à trouver',
            legende: 'Résoudre : trouver le nombre x qui rend l\'égalité vraie.',
            pas: 4,
            svg: scene(texte(400, 160, '2x + 3 = 11', 'dp-formule')
                + app(1.6, texte(400, 280, 'x = ?', 'dp-formule dp-bleu')),
                'L\'équation deux x plus trois égale onze')
        },
        {
            titre: 'Une balance en équilibre',
            legende: 'À gauche deux boîtes x et 3 poids, à droite 11 poids.',
            pas: 5,
            svg: scene(balance + app(0.8, boiteX(130, 188) + boiteX(192, 188)) + app(1.6, poids(3, 270, 232, 1))
                + app(2.6, poids(11, 500, 232)) + app(3.6, texte(400, 360, '2x + 3 = 11', 'dp-grand dp-gras')),
                'Une balance : deux boîtes et trois poids d\'un côté, onze poids de l\'autre')
        },
        {
            titre: 'On retire 3 de chaque côté',
            legende: 'La même chose des deux côtés : l\'équilibre tient.',
            pas: 5,
            svg: scene(balance + boiteX(160, 188) + boiteX(222, 188) + poids(8, 500, 232)
                + app(1, texte(220, 120, '− 3', 'dp-gras dp-rouge') + texte(580, 120, '− 3', 'dp-gras dp-rouge'))
                + app(2.4, texte(400, 360, '2x = 8', 'dp-formule')),
                'Trois poids retirés de chaque plateau : deux boîtes pèsent huit')
        },
        {
            titre: 'On partage en deux',
            legende: 'On divise les deux côtés par 2 : une boîte pèse 4.',
            pas: 5,
            svg: scene(balance + boiteX(192, 188) + poids(4, 532, 232)
                + app(1, texte(220, 120, '÷ 2', 'dp-gras dp-rouge') + texte(580, 120, '÷ 2', 'dp-gras dp-rouge'))
                + app(2.4, texte(400, 360, 'x = 4', 'dp-formule dp-vert')),
                'Une seule boîte face à quatre poids : x égale quatre')
        },
        {
            titre: 'On vérifie',
            legende: 'On remplace x par 4 : l\'égalité est vraie.',
            pas: 4,
            svg: scene(texte(400, 130, '2 × 4 + 3', 'dp-formule')
                + app(1.2, texte(400, 230, '= 8 + 3', 'dp-formule dp-gris'))
                + app(2.4, texte(400, 330, '= 11', 'dp-formule dp-vert')),
                'Deux fois quatre plus trois : onze, l\'égalité est vraie')
        }
    ];
}

// ── LES FONCTIONS ────────────────────────────────────────────────────────

function vuesFonctions() {
    const machine = `<rect class="dp-pale dp-bleu" x="300" y="130" width="200" height="110" rx="18"/><rect class="dp-forme" x="300" y="130" width="200" height="110" rx="18"/>`
        + texte(400, 200, 'f', 'dp-formule dp-nu dp-bleu');
    const U = 44, O = [300, 330], px = (v) => O[0] + v * U, py = (v) => O[1] - v * U;
    let repere = '';
    for (let v = -3; v <= 4; v++) repere += `<line class="dp-quadrillage" x1="${px(v)}" y1="${py(6)}" x2="${px(v)}" y2="${py(-1)}"/>`;
    for (let v = -1; v <= 6; v++) repere += `<line class="dp-quadrillage" x1="${px(-3)}" y1="${py(v)}" x2="${px(4)}" y2="${py(v)}"/>`;
    repere += `<line class="dp-axe" x1="${px(-3) - 10}" y1="${py(0)}" x2="${px(4) + 14}" y2="${py(0)}"/><line class="dp-axe" x1="${px(0)}" y1="${py(-1) + 10}" x2="${px(0)}" y2="${py(6) - 14}"/>`
        + texte(px(1), py(0) + 26, '1', 'dp-petit') + texte(px(0) - 14, py(5) + 7, '5', 'dp-petit', 'end') + texte(px(0) - 14, py(3) + 7, '3', 'dp-petit', 'end');
    return [
        {
            titre: 'Une machine à transformer',
            legende: 'Une fonction transforme un nombre en un autre.',
            pas: 5,
            svg: scene(machine + app(1, texte(170, 200, '5', 'dp-formule dp-chaud') + fleche(210, 290, 185, 'dp-chaud'))
                + app(2.4, fleche(510, 590, 185, 'dp-vert') + texte(640, 200, '9', 'dp-formule dp-vert'))
                + app(3.6, texte(400, 330, 'f(5) = 9', 'dp-formule')),
                'Le nombre cinq entre dans la machine f, le nombre neuf en sort')
        },
        {
            titre: 'Image et antécédent',
            legende: '9 est l\'image de 5 ; 5 est un antécédent de 9.',
            pas: 5,
            svg: scene(machine + texte(170, 200, '5', 'dp-formule dp-chaud') + fleche(210, 290, 185, 'dp-chaud')
                + fleche(510, 590, 185, 'dp-vert') + texte(640, 200, '9', 'dp-formule dp-vert')
                + app(1.2, texte(640, 270, 'image', 'dp-gras dp-vert'))
                + app(2.6, texte(170, 270, 'antécédent', 'dp-gras dp-chaud')),
                'Neuf est l\'image de cinq, cinq est un antécédent de neuf')
        },
        {
            titre: 'Avec une formule',
            legende: 'Pour calculer une image, on remplace x par le nombre choisi.',
            pas: 5,
            svg: scene(texte(400, 100, 'f(x) = 2x + 3', 'dp-formule')
                + app(1.4, texte(400, 210, 'f(1) = 2 × 1 + 3', 'dp-formule dp-bleu'))
                + app(2.8, texte(400, 320, 'f(1) = 5', 'dp-formule dp-vert')),
                'f de x égale deux x plus trois : f de un égale cinq')
        },
        {
            titre: 'Sur le graphique',
            legende: 'L\'antécédent se lit en abscisse, l\'image en ordonnée.',
            pas: 6,
            svg: scene(repere + trace(0.6, `M${px(-2)} ${py(-1)} L${px(1.5)} ${py(6)}`, 'dp-tour dp-bleu')
                + app(2, flecheV(px(1), py(0), py(5), 'dp-chaud'))
                + app(3.2, fleche(px(1), px(0), py(5), 'dp-vert') + jeton(px(1), py(5), 'dp-rouge', 8))
                + app(4.4, texte(600, 180, 'f(1) = 5', 'dp-grand dp-gras')),
                'Sur la droite qui représente f, le point d\'abscisse un a pour ordonnée cinq')
        }
    ];
}

// ── LES INTERVALLES (seconde) ────────────────────────────────────────────

function vuesIntervalles() {
    const Y = 250, d = axe(Y, -4, 5);
    const crochet = (v, sens, cls) => texte(d.x(v), Y + 16, sens > 0 ? '[' : ']', `dp-formule ${cls}`);
    return [
        {
            titre: 'Un morceau de la droite',
            legende: 'Tous les nombres compris entre −2 et 3.',
            pas: 4,
            svg: scene(d.s + app(1, portion(d.x, Y, -2, 3, 'dp-bleu', { plein2: false })),
                'Sur la droite graduée, la portion de moins deux à trois')
        },
        {
            titre: 'Trois écritures',
            legende: 'Une inégalité, un intervalle, un dessin : la même chose.',
            pas: 5,
            svg: scene(d.s + portion(d.x, Y, -2, 3, 'dp-bleu', { plein2: false })
                + app(1, texte(250, 110, '−2 ⩽ x &lt; 3', 'dp-formule'))
                + app(2.4, texte(580, 110, '[−2 ; 3[', 'dp-formule dp-bleu')),
                'x supérieur ou égal à moins deux et strictement inférieur à trois : l\'intervalle moins deux fermé, trois ouvert')
        },
        {
            titre: 'Le sens du crochet',
            legende: 'Tourné vers l\'intérieur, la borne est comprise ; vers l\'extérieur, exclue.',
            pas: 5,
            svg: scene(d.s + `<path class="dp-tour dp-bleu" d="M${d.x(-2)} ${Y} L${d.x(3)} ${Y}"/>`
                + app(1, crochet(-2, 1, 'dp-vert') + texte(d.x(-2), 150, 'comprise', 'dp-gras dp-vert'))
                + app(2.4, crochet(3, 1, 'dp-rouge') + texte(d.x(3), 150, 'exclue', 'dp-gras dp-rouge')),
                'Un crochet tourné vers l\'intérieur en moins deux, vers l\'extérieur en trois')
        },
        {
            titre: 'Jusqu\'à l\'infini',
            legende: 'L\'infini n\'est pas un nombre : de son côté le crochet est ouvert.',
            pas: 5,
            svg: scene(d.s + app(1, `<path class="dp-tour dp-chaud" d="M${d.x(1)} ${Y} L${d.x(5) + 20}  ${Y}"/>` + crochet(1, 1, 'dp-chaud')
                + `<path class="dp-pointe dp-chaud" d="M${d.x(5) + 34} ${Y} l-14 -8 l0 16 Z"/>`)
                + app(2.2, texte(250, 110, 'x ⩾ 1', 'dp-formule'))
                + app(3.4, texte(580, 110, '[1 ; +∞[', 'dp-formule dp-chaud')),
                'Tous les nombres supérieurs ou égaux à un : l\'intervalle de un fermé à plus l\'infini')
        }
    ];
}

// ── RÉUNION ET INTERSECTION (seconde) ────────────────────────────────────

function vuesEnsemblistes() {
    const Y = 270, d = axe(Y, -4, 6);
    const I = portion(d.x, Y, -3, 2, 'dp-bleu', { dy: -40 }) + texte(d.x(-3) - 22, Y - 32, 'I', 'dp-gras dp-bleu', 'end');
    const J = portion(d.x, Y, 0, 5, 'dp-chaud', { dy: -80 }) + texte(d.x(5) + 22, Y - 72, 'J', 'dp-gras dp-chaud', 'start');
    const d2 = axe(Y, -8, 1);
    return [
        {
            titre: 'Deux intervalles',
            legende: 'I = [−3 ; 2] et J = [0 ; 5], posés au-dessus de la droite.',
            pas: 4,
            svg: scene(d.s + app(1, I) + app(2, J),
                'L\'intervalle I de moins trois à deux, l\'intervalle J de zéro à cinq')
        },
        {
            titre: 'L\'intersection : ce qui est commun',
            legende: 'Les nombres qui sont à la fois dans I et dans J.',
            pas: 5,
            svg: scene(d.s + I + J + app(1, `<rect class="dp-zone dp-vert" x="${d.x(0)}" y="${Y - 100}" width="${d.x(2) - d.x(0)}" height="100"/>` + portion(d.x, Y, 0, 2, 'dp-vert'))
                + app(2.4, texte(400, 90, 'I ∩ J = [0 ; 2]', 'dp-formule dp-vert')),
                'La partie commune aux deux intervalles : de zéro à deux')
        },
        {
            titre: 'La réunion : tout ce qui est couvert',
            legende: 'Les nombres qui sont dans I ou dans J.',
            pas: 5,
            svg: scene(d.s + I + J + app(1, portion(d.x, Y, -3, 5, 'dp-vert'))
                + app(2.4, texte(400, 90, 'I ∪ J = [−3 ; 5]', 'dp-formule dp-vert')),
                'Tout ce que couvrent les deux intervalles : de moins trois à cinq')
        },
        {
            titre: 'Quand il n\'y a rien de commun',
            legende: 'Deux intervalles séparés : leur intersection est vide.',
            pas: 5,
            svg: scene(d2.s + app(1, portion(d2.x, Y, -7, -6, 'dp-bleu', { dy: -40 })) + app(1.8, portion(d2.x, Y, -3, 0, 'dp-chaud', { dy: -40 }))
                + app(3, texte(400, 100, 'I ∩ J = ∅', 'dp-formule dp-rouge')),
                'De moins sept à moins six, et de moins trois à zéro : aucun nombre en commun')
        }
    ];
}

// ── LES ENSEMBLES DE NOMBRES (seconde) ───────────────────────────────────

function vuesEnsembles() {
    // Cinq boîtes emboîtées, de la plus petite (N) à la plus grande (R).
    //
    // CHAQUE BOÎTE GARDE UNE BANDE LARGE À DROITE, pour son exemple. Vu sur la
    // planche : emboîtées à marges égales (30 px), « −3 », « 2,5 » et « √2 »
    // étaient écrits À CHEVAL sur le bord de leur boîte — on ne lisait plus
    // dans laquelle ils étaient, et c'est la seule chose que ce dessin dit.
    const B = [
        { nom: 'N', ex: '7', x: 250, y: 170, w: 110, h: 90, cls: 'dp-bleu' },
        { nom: 'Z', ex: '−3', x: 200, y: 140, w: 236, h: 150, cls: 'dp-chaud' },
        { nom: 'D', ex: '2,5', x: 150, y: 110, w: 362, h: 210, cls: 'dp-vert' },
        { nom: 'Q', ex: null, x: 100, y: 80, w: 488, h: 270, cls: 'dp-rouge' },
        { nom: 'R', ex: '√2', x: 50, y: 50, w: 614, h: 330, cls: 'dp-gris' }
    ];
    const boite = (k) => {
        const b = B[k];
        const exX = k === 0 ? b.x + b.w / 2 : b.x + b.w - 38, exY = b.y + b.h / 2 + 9;
        return `<rect class="dp-cadre ${b.cls}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="16"/>`
            + texte(b.x + 20, b.y + 28, b.nom, `dp-gras ${b.cls}`, 'start')
            + (b.ex ? texte(exX, exY, b.ex, 'dp-gras') : frac(exX, exY - 9, '1', '3', ''));
    };
    const jusqu = (n) => Array.from({ length: n }, (_, k) => boite(k)).join('');
    return [
        {
            titre: 'Les entiers',
            legende: 'N : les entiers naturels. Z : on leur ajoute les entiers négatifs.',
            pas: 4,
            svg: scene(app(0.6, boite(0)) + app(1.8, boite(1)),
                'La boîte N, avec sept, dans la boîte Z, avec moins trois')
        },
        {
            titre: 'Les décimaux',
            legende: 'D : les nombres qui s\'écrivent avec une virgule et un nombre fini de chiffres.',
            pas: 4,
            svg: scene(jusqu(2) + app(1, boite(2)),
                'La boîte D contient Z et N, et aussi deux virgule cinq')
        },
        {
            titre: 'Les rationnels',
            legende: 'Q : les quotients de deux entiers, comme 1/3, qui n\'est pas décimal.',
            pas: 4,
            svg: scene(jusqu(3) + app(1, boite(3)),
                'La boîte Q contient D, et aussi un tiers')
        },
        {
            titre: 'Les réels',
            legende: 'R : tous les nombres de la droite graduée, comme √2 ou π.',
            pas: 4,
            svg: scene(jusqu(4) + app(1, boite(4)),
                'La boîte R contient toutes les autres, et aussi racine de deux')
        },
        {
            titre: 'Le plus petit ensemble',
            legende: 'Chaque nombre a une plus petite boîte : −3 est dans Z, 2,5 dans D.',
            pas: 5,
            svg: scene(jusqu(5)
                + app(1, `<rect class="dp-pale dp-chaud" x="${B[1].x}" y="${B[1].y}" width="${B[1].w}" height="${B[1].h}" rx="16"/>`)
                + app(2.4, texte(784, 200, '−3 ∈ Z', 'dp-gras', 'end') + texte(784, 250, '−3 ∉ N', 'dp-gras dp-rouge', 'end')),
                'Moins trois appartient à Z, mais pas à N')
        }
    ];
}

// ── LA VALEUR ABSOLUE (seconde) ──────────────────────────────────────────

function vuesValeurAbsolue() {
    const Y = 260, d = axe(Y, -4, 6);
    return [
        {
            titre: 'Une distance à zéro',
            legende: 'La valeur absolue d\'un nombre est sa distance à zéro.',
            pas: 5,
            svg: scene(d.s + app(1, jeton(d.x(-3), Y, 'dp-bleu', 9) + saut(d.x(0), d.x(-3), Y - 16, 60, 'dp-bleu') + texte(d.x(-1.5), Y - 62, '3', 'dp-gras dp-bleu'))
                + app(2.2, jeton(d.x(3), Y, 'dp-chaud', 9) + saut(d.x(0), d.x(3), Y - 16, 60, 'dp-chaud') + texte(d.x(1.5), Y - 62, '3', 'dp-gras dp-chaud'))
                + app(3.4, texte(400, 100, '|−3| = |3| = 3', 'dp-formule')),
                'Moins trois et trois sont à la distance trois de zéro')
        },
        {
            titre: 'La distance entre deux nombres',
            legende: '|x − 3| est la distance entre x et 3.',
            pas: 5,
            svg: scene(d.s + jeton(d.x(3), Y, 'dp-rouge', 9) + app(1, jeton(d.x(5), Y, 'dp-bleu', 9))
                + app(2, saut(d.x(3), d.x(5), Y - 16, 56, 'dp-bleu') + texte(d.x(4), Y - 60, '2', 'dp-gras dp-bleu'))
                + app(3.2, texte(400, 100, '|5 − 3| = 2', 'dp-formule')),
                'Entre trois et cinq, une distance de deux')
        },
        {
            titre: 'À moins de 1 de 3',
            legende: '|x − 3| ⩽ 1 : les nombres dont la distance à 3 ne dépasse pas 1.',
            pas: 5,
            svg: scene(d.s + jeton(d.x(3), Y, 'dp-rouge', 9)
                + app(1, saut(d.x(3), d.x(2), Y - 16, 46, 'dp-vert') + saut(d.x(3), d.x(4), Y - 16, 46, 'dp-vert'))
                + app(2.2, portion(d.x, Y, 2, 4, 'dp-vert'))
                + app(3.4, texte(400, 100, 'x ∈ [2 ; 4]', 'dp-formule dp-vert')),
                'Un pas de chaque côté de trois : l\'intervalle de deux à quatre')
        },
        {
            titre: 'Un centre et un rayon',
            legende: '|x − a| ⩽ r : l\'intervalle de centre a et de rayon r.',
            pas: 5,
            svg: scene(d.s + portion(d.x, Y, 2, 4, 'dp-vert') + jeton(d.x(3), Y, 'dp-rouge', 9)
                + app(1, texte(d.x(3), Y - 30, 'centre 3', 'dp-gras dp-rouge'))
                + app(2.2, texte(d.x(5.4), Y - 30, 'rayon 1', 'dp-gras dp-vert'))
                + app(3.4, texte(400, 100, '[3 − 1 ; 3 + 1]', 'dp-formule')),
                'L\'intervalle de centre trois et de rayon un : de trois moins un à trois plus un')
        }
    ];
}

export const DIAPORAMAS_ALGEBRE = [
    { id: 'opposes', titre: 'L\'opposé, et les parenthèses',
        retenir: 'L\'opposé d\'un nombre est à la même distance de zéro, de l\'autre côté : l\'opposé de 3 est −3, celui de −7 est 7. Soustraire un nombre, c\'est ajouter son opposé. Devant une parenthèse, le signe − change le signe du nombre : −(−7) = 7 et −(+5) = −5 ; le signe + ne le change pas : +(−4) = −4.',
        generateurs: ['num.oppose.regle', 'num.oppose.enlever'], vues: vuesOpposes },
    { id: 'reduire', titre: 'Réduire une expression',
        retenir: 'Réduire une expression, c\'est regrouper les termes de même nature : les x avec les x, les x² avec les x², les nombres entre eux. 3x + 2x = 5x, mais 3x + 2 ne se réduit pas.',
        generateurs: ['num.litteral.reduire', 'num.litteral.puissances'], vues: vuesReduire },
    { id: 'equations', titre: 'Résoudre une équation',
        retenir: 'Résoudre une équation, c\'est trouver la valeur de l\'inconnue qui rend l\'égalité vraie. On garde l\'égalité en faisant la même opération sur ses deux membres. On vérifie en remplaçant l\'inconnue par la valeur trouvée.',
        generateurs: ['alg.equations'], vues: vuesEquations },
    { id: 'fonctions', titre: 'Les fonctions : image et antécédent',
        retenir: 'Une fonction associe à chaque nombre x un nombre noté f(x), son image. Si f(5) = 9, alors 9 est l\'image de 5 et 5 est un antécédent de 9. Sur un graphique, x se lit en abscisse et f(x) en ordonnée.',
        generateurs: ['alg.fonctions', 'alg.fonction-repere'], vues: vuesFonctions },
    { id: 'intervalles', titre: 'Les intervalles',
        retenir: 'Un intervalle est l\'ensemble des nombres compris entre deux bornes. Un crochet tourné vers l\'intérieur dit que la borne est comprise, vers l\'extérieur qu\'elle est exclue : [−2 ; 3[ contient −2 mais pas 3. Du côté de l\'infini, le crochet est toujours ouvert.',
        generateurs: ['nb.intervalles'], vues: vuesIntervalles },
    { id: 'reunion-intersection', titre: 'Réunion et intersection',
        retenir: 'L\'intersection I ∩ J contient les nombres qui sont à la fois dans I et dans J. La réunion I ∪ J contient ceux qui sont dans I ou dans J. Deux intervalles sans nombre commun ont une intersection vide, notée ∅.',
        generateurs: ['nb.intervalles.ensemblistes'], vues: vuesEnsemblistes },
    { id: 'ensembles-de-nombres', titre: 'Les ensembles de nombres',
        retenir: 'Les ensembles de nombres sont emboîtés : les entiers naturels (N), les entiers relatifs (Z), les décimaux (D), les rationnels (Q), les réels (R). Chaque nombre a un plus petit ensemble : −3 est dans Z, 2,5 dans D, 1/3 dans Q, √2 dans R.',
        generateurs: ['nb.ensembles'], vues: vuesEnsembles },
    { id: 'valeur-absolue', titre: 'La valeur absolue',
        retenir: 'La valeur absolue d\'un nombre est sa distance à zéro : |−3| = 3. |x − a| est la distance entre x et a. L\'inégalité |x − a| ⩽ r décrit l\'intervalle [a − r ; a + r], de centre a et de rayon r.',
        generateurs: ['nb.valeur-absolue'], vues: vuesValeurAbsolue }
];
