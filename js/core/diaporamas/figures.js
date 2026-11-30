// LES DIAPORAMAS DES FIGURES — les angles, les angles et les parallèles, le
// cercle, le codage, les droites, les notations, les solides, Thalès, la
// trigonométrie, les transformations.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.
//
// LA LIGNE ROUGE TIENT ICI AUSSI : ces images MONTRENT — un rapporteur posé,
// une figure qui tourne. Aucune ne fait tracer : « Rien ne remplace le geste. »

import { app, trace, pose, texte, scene, frac, secteur, saut, jeton } from '../diaporamaOutils.js';

const rad = (a) => a * Math.PI / 180;
/** Le point à la distance r de (cx, cy), dans la direction a (degrés, sens direct). */
const vers = (cx, cy, r, a) => [Number((cx + r * Math.cos(rad(a))).toFixed(1)), Number((cy - r * Math.sin(rad(a))).toFixed(1))];
const seg = (p, q, cls = 'dp-forme') => `<path class="${cls}" d="M${p[0]} ${p[1]} L${q[0]} ${q[1]}"/>`;
const point = (p, nom, dx = 12, dy = -10, cls = '') => jeton(p[0], p[1], cls || 'dp-gris', 5) + (nom ? texte(p[0] + dx, p[1] + dy, nom, `dp-gras ${cls}`, dx < 0 ? 'end' : 'start') : '');
/** Le petit carré d'un angle droit en p, entre les directions a et a + 90. */
const droit = (p, a, t = 16) => {
    const u = vers(p[0], p[1], t, a), w = vers(p[0], p[1], t, a + 90), c = vers(u[0], u[1], t, a + 90);
    return `<path class="dp-pointille dp-droit" d="M${u[0]} ${u[1]} L${c[0]} ${c[1]} L${w[0]} ${w[1]}"/>`;
};
/** Une petite marque de codage au milieu de [pq] ; n traits. */
const marque = (p, q, n = 1, cls = 'dp-rouge') => {
    const a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI;
    let s = '';
    // LES TRAITS S'ÉCARTENT DE 9 PX, QUELLE QUE SOIT LA LONGUEUR DU SEGMENT, et
    // prennent la couleur demandée. Vu sur la planche : écartés d'une FRACTION
    // du segment, deux traits sur un petit segment se fondaient en un seul —
    // et la classe de la croix les peignait en rouge quoi qu'on demande.
    const milieu = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    for (let k = 0; k < n; k++) {
        const m = vers(milieu[0], milieu[1], (k - (n - 1) / 2) * 9, a);
        const u = vers(m[0], m[1], 10, a + 70), w = vers(m[0], m[1], 10, a + 250);
        s += `<path class="dp-fleche ${cls}" d="M${u[0]} ${u[1]} L${w[0]} ${w[1]}"/>`;
    }
    return s;
};

// ── LES ANGLES ───────────────────────────────────────────────────────────

function vuesAngles() {
    const O = [300, 300];
    const angle = (o, a, r, cls) => secteur(o[0], o[1], r, 0, a, cls) + seg(o, vers(o[0], o[1], 150, 0), 'dp-forme dp-forme--fort') + seg(o, vers(o[0], o[1], 150, a), 'dp-forme dp-forme--fort');
    const petit = (cx, a, nom, cls, t) => {
        const o = [cx, 250];
        return app(t, secteur(cx, 250, 34, 0, a, cls) + seg(o, vers(cx, 250, 80, 0)) + seg(o, vers(cx, 250, 80, a))
            + (a === 90 ? droit(o, 0, 14) : '') + texte(cx + 20, 310, nom, `dp-gras ${cls}`));
    };
    // Le rapporteur : un demi-disque gradué de 10 en 10, centré sur le sommet.
    const R = 200;
    let rapporteur = `<path class="dp-pale dp-bleu" d="M${O[0] - R} ${O[1]} A${R} ${R} 0 0 1 ${O[0] + R} ${O[1]} Z"/><path class="dp-pointille" d="M${O[0] - R} ${O[1]} A${R} ${R} 0 0 1 ${O[0] + R} ${O[1]}"/>`;
    for (let a = 0; a <= 180; a += 10) {
        rapporteur += seg(vers(O[0], O[1], R - (a % 30 === 0 ? 20 : 10), a), vers(O[0], O[1], R, a), 'dp-cran');
        // « 0 » ET « 180 » MONTENT D'UN CRAN : écrits à leur place, ils étaient
        // barrés par le côté de l'angle posé sur le zéro (vu sur la planche).
        if (a % 30 === 0) { const t = vers(O[0], O[1], R - 38, a); rapporteur += texte(t[0], t[1] + (a % 180 === 0 ? -10 : 7), String(a), 'dp-petit dp-nu'); }
    }
    // LE SECOND CÔTÉ S'ARRÊTE AVANT LE NOMBRE QU'IL DÉSIGNE : prolongé jusqu'au
    // bord, il passait SUR le « 60 » qu'on demande justement de lire.
    const cotes = (a) => seg(O, vers(O[0], O[1], 260, 0), 'dp-forme dp-forme--fort') + seg(O, vers(O[0], O[1], R - 62, a), 'dp-forme dp-forme--fort');
    return [
        {
            titre: 'Deux demi-droites, un sommet',
            legende: 'Un angle : deux demi-droites qui partent du même point, le sommet.',
            pas: 4,
            svg: scene(trace(0.4, `M${O[0]} ${O[1]} L${O[0] + 260} ${O[1]}`, 'dp-forme dp-forme--fort') + trace(1.2, `M${O[0]} ${O[1]} L${vers(O[0], O[1], 260, 50).join(' ')}`, 'dp-forme dp-forme--fort')
                + app(2.2, secteur(O[0], O[1], 90, 0, 50, 'dp-bleu')) + app(3, point(O, 'sommet', -12, 26, 'dp-rouge')),
                'Deux demi-droites issues d\'un même point forment un angle')
        },
        {
            titre: 'Aigu, droit, obtus, plat',
            legende: 'Moins de 90° : aigu. Entre 90° et 180° : obtus.',
            pas: 5,
            svg: scene(petit(110, 40, 'aigu', 'dp-bleu', 0.6) + petit(290, 90, 'droit', 'dp-vert', 1.4) + petit(500, 130, 'obtus', 'dp-chaud', 2.2)
                + app(3, secteur(690, 250, 34, 0, 180, 'dp-rouge') + seg([610, 250], [770, 250]) + texte(690, 310, 'plat', 'dp-gras dp-rouge')),
                'Quatre angles : un aigu, un droit, un obtus, un plat')
        },
        {
            titre: 'On pose le rapporteur',
            legende: 'Le centre sur le sommet, le zéro le long d\'un côté.',
            pas: 5,
            svg: scene(cotes(60) + app(1, rapporteur) + app(2.4, jeton(O[0], O[1], 'dp-rouge', 7) + texte(O[0], O[1] + 34, 'centre', 'dp-gras dp-rouge'))
                + app(3.4, texte(O[0] + R + 14, O[1] + 34, 'zéro', 'dp-gras dp-bleu', 'end')),
                'Un rapporteur posé sur l\'angle, son centre sur le sommet')
        },
        {
            titre: 'On lit la mesure',
            legende: 'L\'autre côté passe par une graduation : l\'angle mesure 60°.',
            pas: 5,
            svg: scene(rapporteur + cotes(60) + app(1, secteur(O[0], O[1], 70, 0, 60, 'dp-chaud'))
                + app(2.2, `<circle class="dp-cadre dp-rouge" cx="${vers(O[0], O[1], R - 38, 60)[0]}" cy="${vers(O[0], O[1], R - 38, 60)[1]}" r="22"/>`)
                + app(3.4, texte(630, 150, '60°', 'dp-formule dp-rouge')),
                'Le second côté passe par la graduation soixante : l\'angle mesure soixante degrés')
        }
    ];
}

// ── LES ANGLES ET LES PARALLÈLES ─────────────────────────────────────────

function vuesAnglesParalleles() {
    const A = 54.6;                                  // l'inclinaison de la sécante
    const P1 = [356.8, 140], P2 = [463.2, 290];
    const d1 = seg([130, 140], [670, 140]), d2 = seg([130, 290], [670, 290]), sec = seg([300, 60], [520, 370]);
    // Les quatre angles autour d'un point : 0 haut-droit, 1 haut-gauche, 2 bas-gauche, 3 bas-droit.
    const coin = (p, k, cls, r = 40) => secteur(p[0], p[1], r, [0, 180 - A, 180, 360 - A][k], [180 - A, 180, 360 - A, 360][k], cls);
    const croises = seg([180, 110], [620, 310]) + seg([180, 310], [620, 110]);
    return [
        {
            titre: 'Opposés par le sommet',
            legende: 'Deux droites sécantes : les angles qui se font face sont égaux.',
            pas: 5,
            svg: scene(croises + app(1, secteur(400, 210, 60, -24.4, 24.4, 'dp-bleu')) + app(2, secteur(400, 210, 60, 155.6, 204.4, 'dp-bleu'))
                + app(3.2, secteur(400, 210, 44, 24.4, 155.6, 'dp-chaud') + secteur(400, 210, 44, 204.4, 335.6, 'dp-chaud')),
                'Deux droites qui se coupent : quatre angles, égaux deux à deux')
        },
        {
            titre: 'Deux droites et une sécante',
            legende: 'Une sécante coupe deux droites : huit angles, quatre à chaque croisement.',
            pas: 5,
            svg: scene(d1 + d2 + app(0.8, sec) + [0, 1, 2, 3].map(k => app(1.6 + k * 0.3, coin(P1, k, k % 2 ? 'dp-bleu' : 'dp-chaud', 30))).join('')
                + [0, 1, 2, 3].map(k => app(2.8 + k * 0.3, coin(P2, k, k % 2 ? 'dp-bleu' : 'dp-chaud', 30))).join(''),
                'Deux droites horizontales coupées par une droite oblique')
        },
        {
            titre: 'Alternes-internes',
            legende: 'Entre les deux droites, de part et d\'autre de la sécante.',
            pas: 5,
            svg: scene(app(0.6, `<rect class="dp-zone dp-gris" x="130" y="140" width="540" height="150"/>`) + d1 + d2 + sec
                + app(1.6, coin(P1, 3, 'dp-bleu', 50)) + app(2.6, coin(P2, 1, 'dp-bleu', 50))
                + app(3.6, texte(250, 222, 'entre les droites', 'dp-petit dp-gris')),
                'Un angle sous la première droite à droite, un angle sur la seconde à gauche')
        },
        {
            titre: 'Correspondants',
            legende: 'Du même côté de la sécante, à la même place sur chaque droite.',
            pas: 5,
            svg: scene(d1 + d2 + sec + app(1, coin(P1, 1, 'dp-chaud', 50)) + app(2.2, coin(P2, 1, 'dp-chaud', 50))
                + app(3.2, pose(0, `M${P1[0] - 46} ${P1[1] - 30} L${P2[0] - 46} ${P2[1] - 30}`, 'dp-pointille')),
                'Deux angles à la même place, en haut à gauche de chaque croisement')
        },
        {
            titre: 'Si les droites sont parallèles',
            legende: 'Alors alternes-internes et correspondants ont la même mesure.',
            pas: 5,
            svg: scene(d1 + d2 + sec + texte(600, 224, 'parallèles', 'dp-gras dp-vert')
                + coin(P1, 3, 'dp-bleu', 50) + coin(P2, 1, 'dp-bleu', 50) + coin(P1, 1, 'dp-bleu', 50)
                + app(1.4, texte(P1[0] + 70, P1[1] + 46, '55°', 'dp-gras dp-bleu', 'start') + texte(P1[0] - 70, P1[1] - 16, '55°', 'dp-gras dp-bleu', 'end'))
                + app(2.6, texte(P2[0] - 70, P2[1] - 16, '55°', 'dp-gras dp-bleu', 'end')),
                'Avec deux droites parallèles, les trois angles marqués mesurent cinquante-cinq degrés')
        }
    ];
}

// ── LE CERCLE ────────────────────────────────────────────────────────────

function vuesCercle() {
    const O = [280, 210], R = 130;
    const cercle = `<circle class="dp-forme" cx="${O[0]}" cy="${O[1]}" r="${R}"/>`;
    const centre = point(O, 'O', -10, -10, 'dp-rouge');
    return [
        {
            titre: 'Tous à la même distance',
            legende: 'Les points du cercle sont tous à la même distance du centre.',
            pas: 6,
            svg: scene(centre + [20, 80, 150, 215, 290].map((a, i) => app(0.6 + i * 0.5, seg(O, vers(O[0], O[1], R, a), 'dp-pointille') + jeton(...vers(O[0], O[1], R, a), 'dp-bleu', 6))).join('')
                + trace(3.4, `M${O[0] + R} ${O[1]} A${R} ${R} 0 1 0 ${O[0] + R} ${O[1] + 0.1}`, 'dp-forme'),
                'Des points à égale distance d\'un centre O dessinent un cercle')
        },
        {
            titre: 'Rayon et diamètre',
            legende: 'Un rayon joint le centre au cercle ; un diamètre vaut deux rayons.',
            pas: 5,
            svg: scene(cercle + centre + app(1, seg(O, vers(O[0], O[1], R, 90), 'dp-tour dp-chaud') + texte(O[0] + 16, O[1] - R / 2 + 8, 'rayon', 'dp-gras dp-chaud', 'start'))
                + app(2.4, seg(vers(O[0], O[1], R, 180), vers(O[0], O[1], R, 0), 'dp-tour dp-bleu') + texte(O[0], O[1] + 42, 'diamètre', 'dp-gras dp-bleu'))
                + app(3.6, texte(600, 220, 'd = 2 × r', 'dp-formule')),
                'Un rayon et un diamètre du cercle')
        },
        {
            titre: 'Corde et arc',
            legende: 'Une corde joint deux points du cercle ; un arc est un morceau du cercle.',
            pas: 5,
            svg: scene(cercle + centre + app(1, seg(vers(O[0], O[1], R, 110), vers(O[0], O[1], R, 190), 'dp-tour dp-vert') + texte(O[0] - 150, O[1] - 60, 'corde', 'dp-gras dp-vert', 'end'))
                + app(2.4, `<path class="dp-tour dp-chaud" d="M${vers(O[0], O[1], R, -50).join(' ')} A${R} ${R} 0 0 0 ${vers(O[0], O[1], R, 30).join(' ')}"/>`
                    + texte(O[0] + R + 22, O[1] + 30, 'arc', 'dp-gras dp-chaud', 'start')),
                'Une corde et un arc de cercle')
        },
        {
            titre: 'Le cercle et le disque',
            legende: 'Le cercle est la ligne ; le disque, toute la surface à l\'intérieur.',
            pas: 4,
            svg: scene(app(0.6, `<circle class="dp-tour dp-bleu" cx="220" cy="200" r="100"/>` + texte(220, 350, 'le cercle', 'dp-gras dp-bleu'))
                + app(1.8, `<circle class="dp-plein dp-chaud" cx="560" cy="200" r="100"/><circle class="dp-forme" cx="560" cy="200" r="100"/>` + texte(560, 350, 'le disque', 'dp-gras dp-chaud')),
                'À gauche un cercle, la ligne seule ; à droite un disque, la surface')
        }
    ];
}

// ── LE CODAGE ────────────────────────────────────────────────────────────

function vuesCodage() {
    const L = [[400, 70], [560, 210], [400, 350], [240, 210]];        // un losange
    const Rc = [[200, 110], [600, 110], [600, 310], [200, 310]];      // un rectangle
    const poly = (p) => `<path class="dp-forme dp-forme--fort" d="M${p.map(q => q.join(' ')).join(' L')} Z"/>`;
    return [
        {
            titre: 'La même marque, la même longueur',
            legende: 'Deux segments qui portent la même marque ont la même longueur.',
            pas: 4,
            svg: scene(seg([150, 140], [400, 140], 'dp-forme dp-forme--fort') + seg([430, 300], [650, 190], 'dp-forme dp-forme--fort')
                + app(1, marque([150, 140], [400, 140], 1)) + app(1.8, marque([430, 300], [650, 190], 1))
                + app(3, texte(400, 380, 'même longueur', 'dp-gras dp-rouge')),
                'Deux segments portant chacun un trait de codage')
        },
        {
            titre: 'Le petit carré : un angle droit',
            legende: 'Un petit carré dans le coin dit que l\'angle est droit.',
            pas: 4,
            svg: scene(seg([240, 310], [560, 310], 'dp-forme dp-forme--fort') + seg([240, 310], [240, 90], 'dp-forme dp-forme--fort')
                + app(1.2, droit([240, 310], 0, 26)) + app(2.4, texte(430, 200, '90°', 'dp-formule dp-rouge')),
                'Deux segments perpendiculaires, avec le petit carré de l\'angle droit')
        },
        {
            titre: 'Lire une figure codée',
            legende: 'Quatre côtés de même marque : c\'est un losange.',
            pas: 6,
            svg: scene(poly(L) + [0, 1, 2, 3].map(k => app(0.8 + k * 0.6, marque(L[k], L[(k + 1) % 4], 1))).join('')
                + app(3.8, texte(690, 220, 'losange', 'dp-grand dp-gras')),
                'Un quadrilatère dont les quatre côtés portent la même marque')
        },
        {
            titre: 'Deux marques différentes',
            legende: 'Quatre angles droits, côtés opposés égaux : un rectangle.',
            pas: 6,
            svg: scene(poly(Rc) + app(0.8, marque(Rc[0], Rc[1], 1) + marque(Rc[2], Rc[3], 1)) + app(1.8, marque(Rc[1], Rc[2], 2, 'dp-bleu') + marque(Rc[3], Rc[0], 2, 'dp-bleu'))
                + app(3, droit(Rc[0], 270, 18) + droit(Rc[1], 180, 18) + droit(Rc[2], 90, 18) + droit(Rc[3], 0, 18))
                + app(4.2, texte(400, 380, 'on lit le codage', 'dp-gras')),
                'Un rectangle codé : un trait sur les longueurs, deux traits sur les largeurs, quatre angles droits')
        }
    ];
}

// ── SÉCANTES, PERPENDICULAIRES, PARALLÈLES ───────────────────────────────

function vuesDroites() {
    const h = (y) => seg([120, y], [680, y], 'dp-forme dp-forme--fort');
    const v = (x, cls = 'dp-forme dp-forme--fort') => seg([x, 50], [x, 370], cls);
    return [
        {
            titre: 'Sécantes',
            legende: 'Deux droites sécantes se coupent en un point.',
            pas: 4,
            svg: scene(seg([140, 320], [660, 120], 'dp-forme dp-forme--fort') + app(0.8, seg([180, 90], [620, 350], 'dp-forme dp-forme--fort'))
                + app(2, jeton(389, 213, 'dp-rouge', 8) + texte(389, 180, 'un point', 'dp-gras dp-rouge')),
                'Deux droites qui se coupent en un point')
        },
        {
            titre: 'Perpendiculaires',
            legende: 'Elles se coupent en formant un angle droit. On écrit (d₁) ⊥ (d₂).',
            pas: 4,
            svg: scene(h(230) + app(0.8, v(400)) + app(1.8, droit([400, 230], 0, 22))
                + app(2.8, texte(600, 120, '(d₁) ⊥ (d₂)', 'dp-grand dp-gras')),
                'Deux droites qui se coupent à angle droit')
        },
        {
            titre: 'Parallèles',
            legende: 'Elles ne se coupent jamais, même en les prolongeant. On écrit (d₁) // (d₂).',
            pas: 4,
            svg: scene(h(150) + app(0.8, h(270))
                + app(1.8, pose(0, 'M250 150 L250 270 M550 150 L550 270', 'dp-pointille') + texte(400, 220, 'même écart', 'dp-gras dp-gris'))
                + app(3, texte(400, 350, '(d₁) // (d₂)', 'dp-grand dp-gras')),
                'Deux droites qui gardent toujours le même écart')
        },
        {
            titre: 'Deux perpendiculaires à une même droite',
            legende: 'Deux droites perpendiculaires à une même troisième sont parallèles.',
            pas: 5,
            svg: scene(h(290) + app(0.8, v(280, 'dp-tour dp-bleu') + droit([280, 290], 0, 20)) + app(1.8, v(520, 'dp-tour dp-bleu') + droit([520, 290], 0, 20))
                + app(3.2, texte(400, 120, 'parallèles', 'dp-grand dp-gras dp-bleu')),
                'Deux droites verticales perpendiculaires à la même droite horizontale : elles sont parallèles')
        },
        {
            titre: 'Une perpendiculaire à deux parallèles',
            legende: 'Si deux droites sont parallèles, une perpendiculaire à l\'une l\'est à l\'autre.',
            pas: 5,
            svg: scene(h(140) + h(290) + texte(570, 224, '(d₁) // (d₂)', 'dp-gras dp-vert')
                + app(1, v(340, 'dp-tour dp-chaud') + droit([340, 140], 0, 20)) + app(2.4, droit([340, 290], 0, 20)),
                'Une droite perpendiculaire à la première parallèle l\'est aussi à la seconde')
        }
    ];
}

// ── SEGMENT, DEMI-DROITE, DROITE ─────────────────────────────────────────

function vuesNotations() {
    const A = [250, 210], B = [550, 210];
    const pts = point(A, 'A', -4, -18) + point(B, 'B', 4, -18);
    const nom = (mot) => texte(400, 340, mot, 'dp-formule');
    return [
        {
            titre: 'Le segment [AB]',
            legende: 'Il s\'arrête à A et à B : des crochets.',
            pas: 4,
            svg: scene(trace(0.6, `M${A[0]} ${A[1]} L${B[0]} ${B[1]}`, 'dp-tour dp-bleu') + pts + app(2, nom('[AB]')),
                'Un segment d\'extrémités A et B')
        },
        {
            titre: 'La demi-droite [AB)',
            legende: 'Elle part de A, passe par B et continue : un crochet, une parenthèse.',
            pas: 4,
            svg: scene(trace(0.6, `M${A[0]} ${A[1]} L750 ${B[1]}`, 'dp-tour dp-chaud') + pts + app(2, nom('[AB)')),
                'Une demi-droite d\'origine A qui passe par B')
        },
        {
            titre: 'La droite (AB)',
            legende: 'Elle continue des deux côtés, sans fin : des parenthèses.',
            pas: 4,
            svg: scene(trace(0.6, `M50 ${A[1]} L750 ${B[1]}`, 'dp-tour dp-vert') + pts + app(2, nom('(AB)')),
                'Une droite qui passe par A et B')
        },
        {
            titre: 'La longueur AB',
            legende: 'Sans crochet ni parenthèse, AB est un nombre : une longueur.',
            pas: 4,
            svg: scene(seg(A, B, 'dp-tour dp-bleu') + pts
                + app(1, pose(0, `M${A[0]} 250 L${A[0]} 270 L${B[0]} 270 L${B[0]} 250`, 'dp-pointille') + texte(400, 302, '5 cm', 'dp-gras'))
                + app(2.4, texte(400, 380, 'AB = 5 cm', 'dp-formule')),
                'La longueur du segment AB : cinq centimètres')
        },
        {
            titre: 'Appartient, n\'appartient pas',
            legende: 'M est sur le segment ; N est sur la droite, mais pas sur le segment.',
            pas: 5,
            svg: scene(seg([50, 210], [750, 210], 'dp-pointille') + seg(A, B, 'dp-tour dp-bleu') + pts
                + app(1, point([380, 210], 'M', 0, -18, 'dp-vert') + texte(250, 320, 'M ∈ [AB]', 'dp-grand dp-gras dp-vert'))
                + app(2.4, point([670, 210], 'N', 0, -18, 'dp-rouge') + texte(560, 320, 'N ∉ [AB]', 'dp-grand dp-gras dp-rouge'))
                + app(3.6, texte(560, 370, 'N ∈ (AB)', 'dp-gras')),
                'Le point M appartient au segment AB ; le point N appartient à la droite mais pas au segment')
        }
    ];
}

// ── LES SOLIDES ──────────────────────────────────────────────────────────

function vuesSolides() {
    // Un pavé en perspective cavalière : la face avant, puis le fond décalé.
    const pave = (x, y, w, h, dx, dy) => {
        const a = [x, y], b = [x + w, y], c = [x + w, y + h], d = [x, y + h];
        const dec = (p) => [p[0] + dx, p[1] - dy];
        const visibles = `<path class="dp-forme" d="M${a} L${b} L${c} L${d} Z M${a} L${dec(a)} L${dec(b)} L${b} M${dec(b)} L${dec(c)} L${c}"/>`;
        const caches = `<path class="dp-pointille" d="M${d} L${dec(d)} L${dec(a)} M${dec(d)} L${dec(c)}"/>`;
        return { a, b, c, d, dec, visibles, caches };
    };
    const p = pave(230, 150, 220, 160, 80, 60);
    const sommets = [p.a, p.b, p.c, p.d, p.dec(p.a), p.dec(p.b), p.dec(p.c), p.dec(p.d)];
    // Une pyramide à base carrée.
    const S = [400, 60], Bq = [[250, 300], [470, 300], [560, 240], [340, 240]];
    const pyr = `<path class="dp-forme" d="M${Bq[0]} L${Bq[1]} L${Bq[2]} M${S} L${Bq[0]} M${S} L${Bq[1]} M${S} L${Bq[2]}"/><path class="dp-pointille" d="M${Bq[2]} L${Bq[3]} L${Bq[0]} M${S} L${Bq[3]}"/>`;
    const compte = (y, n, mot, cls, t) => app(t, texte(640, y, String(n), `dp-formule ${cls}`, 'end') + texte(656, y, mot, `dp-gras ${cls}`, 'start'));
    return [
        {
            titre: 'Faces, arêtes, sommets',
            legende: 'Une face est une surface plane, une arête un côté, un sommet un coin.',
            pas: 5,
            svg: scene(app(1, `<path class="dp-plein dp-bleu" d="M${p.a} L${p.b} L${p.c} L${p.d} Z"/>`) + p.caches + p.visibles
                + app(1, texte(385, 212, 'face', 'dp-gras dp-nu dp-bleu'))
                + app(2.2, seg(p.b, p.dec(p.b), 'dp-tour dp-chaud') + texte(520, 100, 'arête', 'dp-gras dp-chaud', 'start'))
                + app(3.4, jeton(p.c[0], p.c[1], 'dp-rouge', 9) + texte(p.c[0] + 16, p.c[1] + 30, 'sommet', 'dp-gras dp-rouge', 'start')),
                'Un pavé droit : une face, une arête et un sommet mis en couleur')
        },
        {
            titre: 'Le pavé droit',
            legende: 'Les arêtes cachées se dessinent en pointillés.',
            pas: 6,
            svg: scene(p.caches + p.visibles + sommets.map((s, i) => app(0.6 + i * 0.25, jeton(s[0], s[1], 'dp-rouge', 6))).join('')
                + compte(140, 6, 'faces', 'dp-bleu', 3) + compte(220, 12, 'arêtes', 'dp-chaud', 3.8) + compte(300, 8, 'sommets', 'dp-rouge', 4.6),
                'Un pavé droit : six faces, douze arêtes, huit sommets')
        },
        {
            titre: 'La pyramide',
            legende: 'Une base, et des faces triangulaires qui se rejoignent au sommet.',
            pas: 5,
            svg: scene(app(0.6, `<path class="dp-pale dp-chaud" d="M${Bq[0]} L${Bq[1]} L${Bq[2]} L${Bq[3]} Z"/>`) + pyr
                + app(1.4, texte(400, 340, 'base carrée', 'dp-gras dp-chaud'))
                + compte(140, 5, 'faces', 'dp-bleu', 2.4) + compte(220, 8, 'arêtes', 'dp-chaud', 3.2) + compte(300, 5, 'sommets', 'dp-rouge', 4),
                'Une pyramide à base carrée : cinq faces, huit arêtes, cinq sommets')
        },
        {
            titre: 'Les solides qui roulent',
            legende: 'Le cylindre, le cône et la boule ont une surface courbe.',
            pas: 5,
            svg: scene(app(0.6, `<ellipse class="dp-forme" cx="150" cy="110" rx="70" ry="22"/><path class="dp-forme" d="M80 110 L80 290 A70 22 0 0 0 220 290 L220 110"/><path class="dp-pointille" d="M80 290 A70 22 0 0 1 220 290"/>`
                + texte(150, 360, 'cylindre', 'dp-gras dp-bleu'))
                + app(1.8, `<path class="dp-forme" d="M400 80 L330 290 A70 22 0 0 0 470 290 Z"/><path class="dp-pointille" d="M330 290 A70 22 0 0 1 470 290"/>` + texte(400, 360, 'cône', 'dp-gras dp-chaud'))
                + app(3, `<circle class="dp-forme" cx="650" cy="200" r="100"/><path class="dp-forme" d="M550 200 A100 30 0 0 0 750 200"/><path class="dp-pointille" d="M550 200 A100 30 0 0 1 750 200"/>`
                    + texte(650, 360, 'boule', 'dp-gras dp-vert')),
                'Un cylindre, un cône et une boule')
        }
    ];
}

// ── LE THÉORÈME DE THALÈS ────────────────────────────────────────────────

function vuesThales() {
    const A = [330, 60], B = [150, 340], C = [600, 340];
    const k = 1 / 3, D = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], E = [A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k];
    const fmt = (p) => p.map(v => Number(v.toFixed(1)));
    const Df = fmt(D), Ef = fmt(E);
    const grand = `<path class="dp-forme dp-forme--fort" d="M${A} L${B} L${C} Z"/>`;
    const noms = point(A, 'A', 0, -14) + point(B, 'B', -12, 22) + point(C, 'C', 12, 22) + point(Df, 'D', -12, 2) + point(Ef, 'E', 12, 2);
    const de = seg(Df, Ef, 'dp-tour dp-bleu');
    return [
        {
            titre: 'Une parallèle à un côté',
            legende: 'Dans le triangle ABC, la droite (DE) est parallèle à (BC).',
            pas: 5,
            svg: scene(grand + app(1, de) + noms + app(2.2, seg(B, C, 'dp-tour dp-bleu'))
                + app(3.2, texte(650, 150, '(DE) // (BC)', 'dp-gras dp-bleu')),
                'Un triangle ABC, et une droite DE parallèle au côté BC')
        },
        {
            titre: 'Deux triangles de même forme',
            legende: 'Le petit triangle ADE est une réduction du grand triangle ABC.',
            pas: 5,
            svg: scene(app(0.6, `<path class="dp-pale dp-chaud" d="M${A} L${B} L${C} Z"/>`) + app(1.8, `<path class="dp-plein dp-bleu" d="M${A} L${Df} L${Ef} Z"/>`)
                + grand + de + noms,
                'Le petit triangle ADE dans le grand triangle ABC')
        },
        {
            titre: 'Des longueurs proportionnelles',
            legende: 'Les côtés du petit triangle, sur ceux du grand : trois rapports égaux.',
            pas: 6,
            svg: scene(grand + de + noms
                + app(1, frac(540, 110, 'AD', 'AB', 'dp-grand')) + app(2, texte(595, 122, '=', 'dp-grand') + frac(650, 110, 'AE', 'AC', 'dp-grand'))
                + app(3, texte(705, 122, '=', 'dp-grand') + frac(755, 110, 'DE', 'BC', 'dp-grand dp-bleu')),
                'A D sur A B égale A E sur A C égale D E sur B C')
        },
        {
            titre: 'Calculer une longueur',
            legende: 'AD est le tiers de AB : DE est le tiers de BC.',
            pas: 6,
            svg: scene(grand + de + noms + texte(Df[0] - 30, Df[1] - 36, 'AD = 2', 'dp-gras dp-chaud', 'end') + texte(215, 222, 'AB = 6', 'dp-gras dp-chaud', 'end')
                + texte((Df[0] + Ef[0]) / 2, Df[1] - 12, '3', 'dp-gras dp-bleu') + texte(375, 374, '?', 'dp-gras dp-rouge')
                + app(1, frac(560, 110, '2', '6', 'dp-grand dp-chaud') + texte(615, 122, '=', 'dp-grand') + frac(670, 110, '3', 'BC', 'dp-grand dp-bleu'))
                + app(2.6, texte(650, 250, 'BC = 9', 'dp-formule dp-rouge')),
                'A D égale deux, A B égale six, D E égale trois : B C égale neuf')
        }
    ];
}

// ── LA TRIGONOMÉTRIE ─────────────────────────────────────────────────────

function vuesTrigo() {
    // L'ANGLE DESSINÉ MESURE BIEN 40°, celui qu'on écrit à la troisième vue :
    // 300 de base, 252 de haut (300 × tan 40°). Le premier jet faisait 29° sous
    // l'étiquette « 40° » — un professeur le voit du fond de la classe.
    const A = [170, 330], B = [470, 330], C = [470, 78];
    const tri = `<path class="dp-forme dp-forme--fort" d="M${A} L${B} L${C} Z"/>` + droit(B, 90, 20) + secteur(A[0], A[1], 70, 0, 40, 'dp-rouge');
    const rapport = (y, nom, haut, bas, cls, t) => app(t, texte(330, y + 12, nom, `dp-grand dp-gras ${cls}`, 'end') + texte(350, y + 12, '=', 'dp-grand')
        + frac(480, y, haut, bas, cls));
    return [
        {
            titre: 'Les trois côtés, vus d\'un angle',
            legende: 'Face à l\'angle droit, l\'hypoténuse ; face à l\'angle choisi, le côté opposé.',
            pas: 5,
            svg: scene(tri + app(1, seg(A, C, 'dp-tour dp-bleu') + texte(300, 176, 'hypoténuse', 'dp-gras dp-bleu', 'end'))
                + app(2.2, seg(A, B, 'dp-tour dp-vert') + texte(320, 372, 'adjacent', 'dp-gras dp-vert'))
                + app(3.4, seg(B, C, 'dp-tour dp-chaud') + texte(490, 212, 'opposé', 'dp-gras dp-chaud', 'start')),
                'Un triangle rectangle : l\'hypoténuse, le côté adjacent et le côté opposé à un angle')
        },
        {
            titre: 'Trois rapports',
            legende: 'Chacun relie deux côtés du triangle à l\'angle.',
            pas: 5,
            svg: scene(rapport(90, 'cosinus', 'adjacent', 'hypoténuse', 'dp-vert', 0.6) + rapport(210, 'sinus', 'opposé', 'hypoténuse', 'dp-chaud', 1.8)
                + rapport(330, 'tangente', 'opposé', 'adjacent', 'dp-bleu', 3),
                'Cosinus : adjacent sur hypoténuse ; sinus : opposé sur hypoténuse ; tangente : opposé sur adjacent')
        },
        {
            titre: 'Choisir le bon rapport',
            legende: 'On connaît l\'hypoténuse, on cherche l\'adjacent : c\'est le cosinus.',
            pas: 5,
            svg: scene(tri + seg(A, C, 'dp-tour dp-bleu') + seg(A, B, 'dp-tour dp-vert')
                + texte(300, 176, '3 cm', 'dp-gras dp-bleu', 'end') + texte(320, 376, '?', 'dp-grand dp-gras dp-vert') + texte(272, 318, '40°', 'dp-gras dp-rouge')
                + app(1.6, texte(650, 180, 'cosinus', 'dp-grand dp-gras dp-vert')),
                'On connaît l\'angle et l\'hypoténuse, on cherche le côté adjacent')
        },
        {
            titre: 'Calculer',
            legende: 'AB = 3 × cos 40° ≈ 2,3 cm.',
            pas: 5,
            svg: scene(texte(330, 122, 'cos 40° =', 'dp-formule', 'end') + frac(400, 110, 'AB', '3', 'dp-formule dp-vert')
                + app(1.4, texte(400, 240, 'AB = 3 × cos 40°', 'dp-formule'))
                + app(2.8, texte(400, 340, 'AB ≈ 2,3 cm', 'dp-formule dp-vert')),
                'Cosinus de quarante degrés égale AB sur trois : AB vaut environ deux virgule trois centimètres')
        }
    ];
}

// ── LES TRANSFORMATIONS ──────────────────────────────────────────────────
//
// LA MÊME FIGURE — un « L » de quatre carreaux — glisse, fait demi-tour,
// tourne, se retourne. Qu'elle soit la même partout laisse voir ce que chaque
// transformation change, et ce qu'aucune ne change.

function vuesTransformations() {
    const C = 34, X = 162, Y = 40, NC = 14, NR = 10;
    const gx = (i) => X + i * C, gy = (j) => Y + j * C;
    let grille = '';
    for (let i = 0; i <= NC; i++) grille += `<line class="dp-quadrillage" x1="${gx(i)}" y1="${Y}" x2="${gx(i)}" y2="${gy(NR)}"/>`;
    for (let j = 0; j <= NR; j++) grille += `<line class="dp-quadrillage" x1="${X}" y1="${gy(j)}" x2="${gx(NC)}" y2="${gy(j)}"/>`;
    // Le « L », en coordonnées de quadrillage (sommets).
    const Lf = [[2, 3], [3, 3], [3, 5], [4, 5], [4, 6], [2, 6]];
    const fig = (pts, cls) => { const d = `M${pts.map(([i, j]) => `${gx(i)} ${gy(j)}`).join(' L')} Z`; return `<path class="dp-plein ${cls}" d="${d}"/><path class="dp-forme" d="${d}"/>`; };
    const O = [7, 5];
    const centre = jeton(gx(O[0]), gy(O[1]), 'dp-rouge', 7) + texte(gx(O[0]) + 12, gy(O[1]) - 10, 'O', 'dp-gras dp-rouge', 'start');
    const glisse = Lf.map(([i, j]) => [i + 7, j - 2]);
    const demiTour = Lf.map(([i, j]) => [2 * O[0] - i, 2 * O[1] - j]);
    const quart = Lf.map(([i, j]) => [O[0] + (j - O[1]), O[1] - (i - O[0])]);
    const miroir = Lf.map(([i, j]) => [14 - i, j]);
    // LA FLÈCHE TOURNE DANS LE SENS OÙ LA FIGURE TOURNE : de l'ouest vers le sud,
    // autour de O. Vu sur la planche — un arc posé au-dessus, de gauche à
    // droite, montrait le sens des aiguilles pendant que la figure faisait
    // l'inverse.
    const surArc = (a) => [gx(O[0]) + 4.2 * C * Math.cos(a * Math.PI / 180), gy(O[1]) - 4.2 * C * Math.sin(a * Math.PI / 180)];
    const [d0, d1] = [surArc(196), surArc(232)], tg = [-Math.sin(232 * Math.PI / 180), -Math.cos(232 * Math.PI / 180)];
    const pied = [d1[0] - 14 * tg[0], d1[1] - 14 * tg[1]], f1 = (v) => v.toFixed(1);
    const tourne = `<path class="dp-saut dp-rouge" d="M${f1(d0[0])} ${f1(d0[1])} A${4.2 * C} ${4.2 * C} 0 0 0 ${f1(pied[0])} ${f1(pied[1])}"/>`
        + `<path class="dp-pointe dp-rouge" d="M${f1(d1[0])} ${f1(d1[1])} L${f1(pied[0] - 7 * tg[1])} ${f1(pied[1] + 7 * tg[0])} L${f1(pied[0] + 7 * tg[1])} ${f1(pied[1] - 7 * tg[0])} Z"/>`;
    return [
        {
            titre: 'La translation : on glisse',
            legende: 'Tous les points avancent du même déplacement, sans tourner.',
            pas: 5,
            svg: scene(grille + fig(Lf, 'dp-bleu')
                + app(1, [Lf[0], Lf[3]].map(([i, j]) => `<path class="dp-fleche dp-rouge" d="M${gx(i)} ${gy(j)} L${gx(i + 7) - 8} ${gy(j - 2) + 2}"/><path class="dp-pointe dp-rouge" d="M${gx(i + 7)} ${gy(j - 2)} l-14 -3 l4 12 Z"/>`).join(''))
                + app(2.6, fig(glisse, 'dp-chaud')),
                'Une figure en L glisse de sept carreaux à droite et deux vers le haut')
        },
        {
            titre: 'La symétrie centrale : un demi-tour',
            legende: 'Chaque point passe de l\'autre côté du centre, à la même distance.',
            pas: 5,
            svg: scene(grille + fig(Lf, 'dp-bleu') + centre
                + app(1, pose(0, `M${gx(Lf[0][0])} ${gy(Lf[0][1])} L${gx(demiTour[0][0])} ${gy(demiTour[0][1])} M${gx(Lf[4][0])} ${gy(Lf[4][1])} L${gx(demiTour[4][0])} ${gy(demiTour[4][1])}`, 'dp-pointille'))
                + app(2.4, fig(demiTour, 'dp-chaud')),
                'La figure en L et son image par un demi-tour autour du point O')
        },
        {
            titre: 'La rotation : on tourne',
            legende: 'La figure tourne d\'un angle donné autour du centre : ici un quart de tour.',
            pas: 5,
            svg: scene(grille + fig(Lf, 'dp-bleu') + centre
                + app(1, tourne)
                + app(2.4, fig(quart, 'dp-chaud')),
                'La figure en L et son image par un quart de tour autour du point O')
        },
        {
            titre: 'La symétrie axiale : on retourne',
            legende: 'La figure se retourne par pliage le long de l\'axe.',
            pas: 5,
            svg: scene(grille + fig(Lf, 'dp-bleu') + `<line class="dp-coupe" x1="${gx(7)}" y1="${Y - 14}" x2="${gx(7)}" y2="${gy(NR) + 14}"/>`
                + app(1.4, fig(miroir, 'dp-chaud')),
                'La figure en L et son image retournée de l\'autre côté d\'un axe vertical')
        },
        {
            titre: 'Ce qui ne change jamais',
            legende: 'Longueurs, angles et aires sont conservés : la figure reste la même.',
            pas: 5,
            svg: scene(grille + fig(Lf, 'dp-bleu') + fig(glisse, 'dp-chaud')
                + app(1, texte(gx(3), gy(7), '4 carreaux', 'dp-gras dp-bleu')) + app(2, texte(gx(10), gy(5), '4 carreaux', 'dp-gras dp-chaud'))
                + app(3.2, texte(gx(7), gy(9) + 10, 'même forme', 'dp-grand dp-gras')),
                'La figure et son image ont la même forme et la même aire')
        }
    ];
}

export const DIAPORAMAS_FIGURES = [
    { id: 'angles', titre: 'Les angles',
        retenir: 'Un angle est formé de deux demi-droites de même origine, son sommet. Il se mesure en degrés, avec un rapporteur : aigu s\'il mesure moins de 90°, droit s\'il mesure 90°, obtus entre 90° et 180°, plat s\'il mesure 180°.',
        generateurs: ['geo.angles', 'geo.estimerAngle'], vues: vuesAngles },
    { id: 'angles-paralleles', titre: 'Les angles et les parallèles',
        retenir: 'Deux angles opposés par le sommet ont la même mesure. Quand deux droites parallèles sont coupées par une sécante, les angles alternes-internes ont la même mesure, et les angles correspondants aussi.',
        generateurs: ['geo.angles-nommer'], vues: vuesAnglesParalleles },
    { id: 'cercle', titre: 'Le cercle',
        retenir: 'Un cercle de centre O est l\'ensemble des points situés à la même distance de O : le rayon. Un diamètre est une corde qui passe par le centre ; il mesure deux rayons. Le disque est la surface que le cercle délimite.',
        generateurs: ['geo.cercle-vocabulaire'], vues: vuesCercle },
    { id: 'codage', titre: 'Le codage d\'une figure',
        retenir: 'Le codage écrit sur la figure ce que l\'on sait : deux segments qui portent la même marque ont la même longueur, un petit carré indique un angle droit. On ne se fie pas à l\'œil : seul le codage compte.',
        generateurs: ['geo.codage', 'geo.elements'],
        // « geo.elements » SERT TROIS NOTIONS, selon son réglage : le codage et le
        // milieu se lisent ici, l'appartenance (∈, ∉) avec les notations. Sans ce
        // filtre, « Lire un codage » recevait les images du segment et de la droite.
        si: { 'geo.elements': (p) => p.notion === 'codage' || p.notion === 'milieu' },
        vues: vuesCodage },
    { id: 'droites', titre: 'Sécantes, perpendiculaires, parallèles',
        retenir: 'Deux droites sécantes se coupent en un point. Elles sont perpendiculaires si elles forment un angle droit, parallèles si elles ne se coupent jamais. Deux droites perpendiculaires à une même troisième sont parallèles entre elles.',
        generateurs: ['geo.droites', 'geo.droite-rouge', 'geo.redaction'], vues: vuesDroites },
    { id: 'notations', titre: 'Segment, demi-droite, droite',
        retenir: 'Le segment [AB] s\'arrête à A et à B. La demi-droite [AB) part de A et continue après B. La droite (AB) est illimitée des deux côtés. AB, sans crochet ni parenthèse, est une longueur.',
        generateurs: ['geo.elements', 'geo.notation', 'geo.notations'],
        si: { 'geo.elements': (p) => p.notion === 'appartenance' },
        vues: vuesNotations },
    { id: 'solides', titre: 'Les solides',
        retenir: 'Un solide a des faces, des arêtes (les côtés des faces) et des sommets (les coins). Un pavé droit a 6 faces, 12 arêtes et 8 sommets. En perspective, les arêtes cachées se dessinent en pointillés.',
        // « Combien de Cubes ? » N'EST PAS ICI : on y compte les cubes d'un
        // empilement, pas les faces d'un solide. Une image juste sous la mauvaise
        // question est une image fausse.
        generateurs: ['geo.solides', 'geo.solides-nommer'], vues: vuesSolides },
    { id: 'thales', titre: 'Le théorème de Thalès',
        retenir: 'Si D est sur (AB), E sur (AC), et si (DE) est parallèle à (BC), alors AD/AB = AE/AC = DE/BC. Le triangle ADE est une réduction, ou un agrandissement, du triangle ABC.',
        generateurs: ['geo.thales'], vues: vuesThales },
    { id: 'trigonometrie', titre: 'La trigonométrie',
        retenir: 'Dans un triangle rectangle : cosinus = côté adjacent ÷ hypoténuse ; sinus = côté opposé ÷ hypoténuse ; tangente = côté opposé ÷ côté adjacent. On choisit le rapport qui relie le côté connu au côté cherché.',
        generateurs: ['geo.trigo.calcul'], vues: vuesTrigo },
    { id: 'transformations', titre: 'Translation, symétrie centrale, rotation',
        retenir: 'Une translation fait glisser une figure sans la tourner. Une symétrie centrale lui fait faire un demi-tour autour d\'un point. Une rotation la fait tourner d\'un angle donné autour d\'un centre. Toutes conservent les longueurs, les angles et les aires.',
        generateurs: ['geo.transfo.quadrillage', 'geo.transfo.pavage', 'geo.transfo.pavageImage'], vues: vuesTransformations }
];
