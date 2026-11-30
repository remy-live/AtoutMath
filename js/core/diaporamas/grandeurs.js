// LES DIAPORAMAS DES GRANDEURS (suite) — l'aire par carreaux, le disque, les
// durées, lire l'heure, la vitesse.
//
// Voir `core/diaporama.js` pour la règle (un titre, un dessin qui se construit,
// UNE phrase) et `core/diaporamaOutils.js` pour les outils.

import { app, pose, texte, scene, saut, jeton } from '../diaporamaOutils.js';

// ── L'AIRE : COMPTER LES CARREAUX ────────────────────────────────────────

function vuesAireCarreaux() {
    const C = 52, X = 150, Y = 90;
    const cases = (cols, rangs, x0 = X, y0 = Y) => {
        let s = '';
        for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) {
            s += `<rect class="dp-case" x="${x0 + c * C}" y="${y0 + r * C}" width="${C}" height="${C}"/>`;
        }
        return s;
    };
    const rect = (cols, rangs, cls, x0 = X, y0 = Y) => `<rect class="dp-plein ${cls}" x="${x0}" y="${y0}" width="${cols * C}" height="${rangs * C}"/>`
        + cases(cols, rangs, x0, y0) + `<rect class="dp-forme" x="${x0}" y="${y0}" width="${cols * C}" height="${rangs * C}"/>`;
    return [
        {
            titre: 'Un carreau pour unité',
            legende: 'L\'aire mesure la place occupée : on la compte en carreaux.',
            pas: 4,
            svg: scene(cases(8, 5, 110, 70) + app(1, `<rect class="dp-plein dp-chaud" x="110" y="70" width="${C}" height="${C}"/>`
                + `<rect class="dp-forme" x="110" y="70" width="${C}" height="${C}"/>`)
                + app(2, texte(640, 110, '1 carreau', 'dp-gras dp-chaud') + texte(640, 150, '= 1 cm²', 'dp-gras dp-chaud')),
                'Un quadrillage, et un carreau colorié : l\'unité d\'aire')
        },
        {
            titre: 'On compte les carreaux',
            legende: 'Ce rectangle contient 15 carreaux : son aire est 15 cm².',
            pas: 7,
            svg: scene(rect(5, 3, 'dp-bleu')
                + Array.from({ length: 15 }, (_, k) => app(0.6 + k * 0.3, texte(X + (k % 5) * C + C / 2, Y + Math.floor(k / 5) * C + C / 2 + 9, String(k + 1), 'dp-gras dp-nu'))).join('')
                + app(5.6, texte(590, 180, '15 cm²', 'dp-formule')),
                'Un rectangle de cinq carreaux sur trois, numérotés de un à quinze')
        },
        {
            titre: 'Plus vite : des rangées',
            legende: 'Trois rangées de 5 carreaux : aire = longueur × largeur.',
            pas: 5,
            svg: scene(rect(5, 3, 'dp-bleu') + texte(X + 2.5 * C, Y - 14, '5', 'dp-gras') + texte(X - 18, Y + 1.5 * C + 9, '3', 'dp-gras', 'end')
                + [0, 1, 2].map(r => app(0.6 + r * 0.7, `<rect class="dp-cadre dp-chaud" x="${X + 4}" y="${Y + r * C + 4}" width="${5 * C - 8}" height="${C - 8}" rx="10"/>`)).join('')
                + app(3, texte(600, 160, '5 × 3 = 15', 'dp-formule'))
                + app(3.8, texte(600, 220, 'longueur × largeur', 'dp-gris')),
                'Trois rangées de cinq carreaux : cinq fois trois, quinze')
        },
        {
            titre: 'Le carré',
            legende: 'Pour un carré : aire = côté × côté.',
            pas: 4,
            svg: scene(rect(4, 4, 'dp-chaud', 180, 70) + texte(180 + 2 * C, 56, '4', 'dp-gras') + texte(162, 70 + 2 * C + 9, '4', 'dp-gras', 'end')
                + app(1.4, texte(600, 160, '4 × 4 = 16', 'dp-formule'))
                + app(2.4, texte(600, 220, '16 cm²', 'dp-grand dp-gras dp-chaud')),
                'Un carré de quatre carreaux de côté : seize carreaux')
        }
    ];
}

// ── LE CERCLE ET LE DISQUE ───────────────────────────────────────────────

function vuesDisque() {
    const cx = 240, cy = 210, R = 110;
    const cercle = `<circle class="dp-forme" cx="${cx}" cy="${cy}" r="${R}"/>` + `<circle class="dp-jeton dp-rouge" cx="${cx}" cy="${cy}" r="5"/>`;
    return [
        {
            titre: 'Rayon et diamètre',
            legende: 'Le diamètre traverse le cercle par son centre : il vaut deux rayons.',
            pas: 5,
            svg: scene(cercle + texte(cx - 12, cy - 12, 'O', 'dp-gras', 'end')
                // LE RAYON MONTE, LE DIAMÈTRE EST À PLAT : vu sur la planche, quand
                // les deux partaient en biais, « rayon » était écrit sur le
                // diamètre et « diamètre » sur le cercle.
                + app(1, `<path class="dp-tour dp-chaud" d="M${cx} ${cy} L${cx} ${cy - R}"/>` + texte(cx + 16, cy - R / 2 + 8, 'rayon', 'dp-gras dp-chaud', 'start'))
                + app(2.4, `<path class="dp-tour dp-bleu" d="M${cx - R} ${cy} L${cx + R} ${cy}"/>`
                    + texte(cx, cy + 42, 'diamètre', 'dp-gras dp-bleu'))
                + app(3.6, texte(590, 220, 'd = 2 × r', 'dp-formule')),
                'Un cercle de centre O, un rayon et un diamètre')
        },
        {
            titre: 'Le tour du cercle',
            legende: 'Déroulé, le tour mesure un peu plus de trois diamètres : π fois.',
            pas: 6,
            svg: scene(`<circle class="dp-forme" cx="130" cy="140" r="56"/>` + `<path class="dp-tour dp-bleu" d="M74 140 L186 140"/>` + texte(130, 126, 'd', 'dp-gras dp-bleu')
                + app(1, `<circle class="dp-tour dp-chaud" cx="130" cy="140" r="56"/>`)
                + app(2, `<path class="dp-tour dp-chaud" d="M130 290 L482 290"/>`)
                + [0, 1, 2].map(i => app(2.6 + i * 0.5, `<path class="dp-tour dp-bleu" d="M${132 + i * 112} 320 L${240 + i * 112} 320"/>` + texte(186 + i * 112, 356, 'd', 'dp-gras dp-bleu'))).join('')
                + app(4.2, texte(505, 356, '+ un peu', 'dp-petit dp-gris', 'start'))
                + app(4.8, texte(560, 150, 'P = π × d', 'dp-formule')),
                'Le tour du cercle, déroulé, vaut trois diamètres et un peu plus')
        },
        {
            titre: 'L\'aire du disque',
            legende: 'Le disque occupe un peu plus de trois carrés de côté r.',
            pas: 5,
            svg: scene(`<circle class="dp-plein dp-bleu" cx="${cx}" cy="${cy}" r="${R}"/>` + cercle
                + app(1, `<rect class="dp-cadre dp-chaud" x="${cx}" y="${cy - R}" width="${R}" height="${R}"/>` + texte(cx + R / 2, cy - R / 2 + 9, 'r × r', 'dp-gras dp-nu'))
                + app(2.2, pose(0, `M${cx - R} ${cy - R} L${cx + R} ${cy - R} L${cx + R} ${cy + R} L${cx - R} ${cy + R} Z M${cx - R} ${cy} L${cx + R} ${cy} M${cx} ${cy - R} L${cx} ${cy + R}`, 'dp-pointille'))
                + app(3.4, texte(590, 180, 'A = π × r × r', 'dp-grand dp-gras'))
                + app(4.2, texte(590, 240, 'π ≈ 3,14', 'dp-grand dp-gris')),
                'Le disque dans un carré coupé en quatre carrés de côté r')
        },
        {
            titre: 'Valeur exacte, valeur approchée',
            legende: 'Avec π on garde la valeur exacte ; avec 3,14 une valeur approchée.',
            pas: 5,
            svg: scene(texte(400, 90, 'r = 10 cm', 'dp-grand dp-gris')
                + app(1, texte(400, 180, 'A = π × 10 × 10', 'dp-formule'))
                + app(2.2, texte(400, 270, 'A = 100π cm²', 'dp-formule dp-bleu'))
                + app(3.4, texte(400, 350, 'A ≈ 314 cm²', 'dp-grand dp-gras dp-chaud')),
                'Pour un rayon de dix centimètres : cent pi centimètres carrés, environ trois cent quatorze')
        }
    ];
}

// ── LES DURÉES ───────────────────────────────────────────────────────────

function vuesDurees() {
    // La ligne du temps, en minutes. 6,8 px par minute : à 5,6, « 1 h 50 » et
    // « 2 h » se touchaient sous la droite (vu sur la planche).
    const Y = 250, x = (min) => 90 + (min - 95) * 6.8;
    const ligne = `<line class="dp-axe" x1="70" y1="${Y}" x2="730" y2="${Y}"/>`
        + [[110, '1 h 50'], [120, '2 h'], [180, '3 h']].map(([m, mot]) => `<line class="dp-cran" x1="${x(m)}" y1="${Y - 12}" x2="${x(m)}" y2="${Y + 12}"/>`
            + texte(x(m), Y + 46, mot, 'dp-gras')).join('');
    return [
        {
            titre: 'Soixante, et non cent',
            legende: 'Une heure, c\'est 60 minutes ; une minute, 60 secondes.',
            pas: 4,
            svg: scene(texte(400, 150, '1 h = 60 min', 'dp-formule') + app(1.4, texte(400, 260, '1 min = 60 s', 'dp-formule dp-bleu')),
                'Une heure égale soixante minutes, une minute égale soixante secondes')
        },
        {
            titre: 'Convertir des minutes',
            legende: 'Dans 135 minutes, il y a deux paquets de 60 : 2 h 15 min.',
            pas: 5,
            svg: scene(texte(400, 80, '135 min', 'dp-formule')
                + app(1, `<rect class="dp-plein dp-bleu" x="130" y="130" width="216" height="70"/><rect class="dp-forme" x="130" y="130" width="216" height="70"/>` + texte(238, 176, '60', 'dp-grand dp-gras dp-nu'))
                + app(1.8, `<rect class="dp-plein dp-bleu" x="346" y="130" width="216" height="70"/><rect class="dp-forme" x="346" y="130" width="216" height="70"/>` + texte(454, 176, '60', 'dp-grand dp-gras dp-nu'))
                + app(2.6, `<rect class="dp-plein dp-chaud" x="562" y="130" width="54" height="70"/><rect class="dp-forme" x="562" y="130" width="54" height="70"/>` + texte(589, 176, '15', 'dp-gras dp-nu'))
                + app(3.8, texte(400, 310, '2 h 15 min', 'dp-formule dp-vert')),
                'Cent trente-cinq minutes : soixante, soixante et quinze, soit deux heures quinze')
        },
        {
            titre: 'Ajouter des durées',
            legende: '80 minutes, c\'est une heure et 20 minutes de plus.',
            pas: 5,
            svg: scene(texte(400, 100, '2 h 55 + 2 h 25', 'dp-formule')
                + app(1.2, texte(400, 210, '= 4 h 80 min', 'dp-formule dp-gris'))
                + app(2.6, texte(400, 320, '= 5 h 20 min', 'dp-formule dp-vert')),
                'Deux heures cinquante-cinq plus deux heures vingt-cinq : cinq heures vingt')
        },
        {
            titre: 'Une différence : par bonds',
            legende: 'De 1 h 50 à 3 h : 10 minutes jusqu\'à 2 h, puis 1 heure.',
            pas: 6,
            svg: scene(ligne + app(1, jeton(x(110), Y, 'dp-chaud', 9))
                + app(2, saut(x(110), x(120), Y - 18, 60, 'dp-chaud') + texte(x(115), Y - 70, '+ 10 min', 'dp-petit dp-gras dp-chaud'))
                + app(3.2, saut(x(120), x(180), Y - 18, 120, 'dp-bleu') + texte(x(150), Y - 96, '+ 1 h', 'dp-gras dp-bleu'))
                + app(4.6, texte(400, 70, '1 h 10 min', 'dp-formule dp-vert')),
                'D\'une heure cinquante à deux heures, dix minutes ; de deux heures à trois heures, une heure')
        }
    ];
}

// ── LIRE L'HEURE ─────────────────────────────────────────────────────────

function vuesHorloge() {
    const cx = 250, cy = 210, R = 140;
    const pt = (angle, r) => [cx + r * Math.sin(angle * Math.PI / 180), cy - r * Math.cos(angle * Math.PI / 180)];
    let cadran = `<circle class="dp-forme" cx="${cx}" cy="${cy}" r="${R}"/>`;
    for (let h = 1; h <= 12; h++) {
        const [x1, y1] = pt(h * 30, R - 12), [x2, y2] = pt(h * 30, R), [tx, ty] = pt(h * 30, R - 32);
        cadran += `<line class="dp-cran" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`
            + texte(tx.toFixed(1), (ty + 8).toFixed(1), String(h), 'dp-petit dp-gras');
    }
    // LA GRANDE AIGUILLE S'ARRÊTE AVANT LES CHIFFRES (ils sont à 108 du centre) :
    // à 116, elle recouvrait celui qu'elle montre — vu sur la planche.
    const aiguille = (angle, r, cls) => { const [x, y] = pt(angle, r); return `<path class="dp-tour ${cls}" d="M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)}"/>`; };
    const axeC = `<circle class="dp-jeton dp-gris" cx="${cx}" cy="${cy}" r="7"/>`;
    const minutes = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 0].map((m, i) => {
        const [tx, ty] = pt((i + 1) * 30, R + 24);
        return app(0.6 + i * 0.25, texte(tx.toFixed(1), (ty + 7).toFixed(1), String(m), 'dp-petit dp-gras dp-chaud'));
    }).join('');
    return [
        {
            titre: 'Deux aiguilles',
            legende: 'La petite aiguille montre les heures, la grande les minutes.',
            pas: 5,
            svg: scene(cadran + app(1, aiguille(60, 58, 'dp-bleu')) + app(2, aiguille(0, 88, 'dp-chaud')) + axeC
                + app(1, texte(590, 170, 'petite : heures', 'dp-gras dp-bleu'))
                + app(2, texte(590, 230, 'grande : minutes', 'dp-gras dp-chaud'))
                + app(3.2, texte(590, 310, '2 h 00', 'dp-formule')),
                'Une horloge : la petite aiguille sur le deux, la grande sur le douze')
        },
        {
            titre: 'Cinq minutes par chiffre',
            legende: 'D\'un chiffre au suivant, la grande aiguille avance de 5 minutes.',
            pas: 5,
            svg: scene(cadran + minutes + aiguille(90, 88, 'dp-chaud') + axeC
                + app(3.8, texte(600, 220, 'sur le 3 : 15 min', 'dp-gras dp-chaud')),
                'Autour du cadran, les minutes de cinq en cinq : cinq, dix, quinze')
        },
        {
            titre: 'Une heure et demie',
            legende: 'À la demie, la petite aiguille est à mi-chemin entre deux chiffres.',
            pas: 5,
            svg: scene(cadran + app(1, aiguille(180, 88, 'dp-chaud')) + app(2, aiguille(45, 58, 'dp-bleu')) + axeC
                + app(1, texte(590, 170, 'grande sur le 6', 'dp-gras dp-chaud'))
                + app(2, texte(590, 230, 'petite après le 1', 'dp-gras dp-bleu'))
                + app(3.2, texte(590, 310, '1 h 30', 'dp-formule')),
                'La grande aiguille sur le six, la petite entre le un et le deux : une heure et demie')
        },
        {
            titre: 'Le matin ou l\'après-midi',
            legende: 'L\'après-midi, on ajoute 12 : 1 h 30 devient 13 h 30.',
            pas: 4,
            svg: scene(cadran + aiguille(180, 88, 'dp-chaud') + aiguille(45, 58, 'dp-bleu') + axeC
                + app(1, texte(590, 160, '1 h 30', 'dp-formule') + texte(590, 200, 'avant midi', 'dp-gris'))
                + app(2.4, texte(590, 290, '13 h 30', 'dp-formule dp-vert') + texte(590, 330, 'après midi', 'dp-gris')),
                'La même position des aiguilles : une heure trente ou treize heures trente')
        }
    ];
}

// ── LA VITESSE ───────────────────────────────────────────────────────────

function vuesVitesse() {
    const Y = 230, x = (h) => 130 + h * 170;
    const route = `<line class="dp-axe" x1="110" y1="${Y}" x2="690" y2="${Y}"/>`
        + [0, 1, 2, 3].map(h => `<line class="dp-cran" x1="${x(h)}" y1="${Y - 12}" x2="${x(h)}" y2="${Y + 12}"/>`).join('');
    const formule = (titre, legende, lignes, aria) => ({
        titre, legende, pas: 5,
        // La formule est là d'emblée ; l'exemple, puis son résultat, arrivent ensuite.
        svg: scene(lignes.map(([mot, cls], i) => {
            const t = texte(400, 110 + i * 110, mot, `dp-formule ${cls}`);
            return i === 0 ? t : app(0.4 + i * 1.2, t);
        }).join(''), aria)
    });
    return [
        {
            titre: 'Des kilomètres par heure',
            legende: 'À 5 km/h, on parcourt 5 km à chaque heure.',
            pas: 6,
            svg: scene(route + [0, 1, 2].map(h => app(0.8 + h * 1.1, saut(x(h), x(h + 1), Y - 16, 70, 'dp-bleu')
                + texte(x(h + 0.5), Y - 70, '1 h', 'dp-gras dp-bleu') + texte(x(h + 1), Y + 46, `${5 * (h + 1)} km`, 'dp-gras'))).join('')
                + texte(x(0), Y + 46, '0', 'dp-gras') + app(4.4, texte(400, 90, '5 km/h', 'dp-formule')),
                'Sur une route, un bond de cinq kilomètres à chaque heure')
        },
        formule('La distance', 'Distance = vitesse × durée.', [['d = v × t', ''], ['5 km/h × 3 h', 'dp-bleu'], ['= 15 km', 'dp-vert']],
            'La distance : cinq kilomètres par heure pendant trois heures, quinze kilomètres'),
        formule('La durée', 'Durée = distance ÷ vitesse.', [['t = d ÷ v', ''], ['25 km ÷ 5 km/h', 'dp-bleu'], ['= 5 h', 'dp-vert']],
            'La durée : vingt-cinq kilomètres à cinq kilomètres par heure, cinq heures'),
        formule('La vitesse', 'Vitesse = distance ÷ durée.', [['v = d ÷ t', ''], ['150 km ÷ 2 h', 'dp-bleu'], ['= 75 km/h', 'dp-vert']],
            'La vitesse : cent cinquante kilomètres en deux heures, soixante-quinze kilomètres par heure'),
        formule('Une autre grandeur quotient', 'La masse volumique : des grammes par centimètre cube.',
            [['11,3 g/cm³', ''], ['11,3 × 100 cm³', 'dp-bleu'], ['= 1 130 g', 'dp-vert']],
            'Onze virgule trois grammes par centimètre cube : cent centimètres cubes pèsent mille cent trente grammes')
    ];
}

export const DIAPORAMAS_GRANDEURS = [
    { id: 'aire-carreaux', titre: 'L\'aire : compter les carreaux',
        retenir: 'L\'aire d\'une figure mesure la place qu\'elle occupe : c\'est le nombre de carreaux unités qu\'elle contient. Aire du rectangle = longueur × largeur ; aire du carré = côté × côté. Elle s\'exprime en cm², en m²…',
        generateurs: ['mes.aire'], vues: vuesAireCarreaux },
    { id: 'disque', titre: 'Le cercle et le disque',
        retenir: 'Le périmètre d\'un cercle de rayon r vaut 2 × π × r, c\'est-à-dire π fois son diamètre. L\'aire du disque vaut π × r × r. Le nombre π vaut environ 3,14.',
        generateurs: ['mes.disque'], vues: vuesDisque },
    { id: 'durees', titre: 'Les durées',
        retenir: 'Une heure vaut 60 minutes et une minute 60 secondes. Quand on ajoute des durées, 60 minutes font une heure de plus. Pour une différence, on avance par bonds : jusqu\'à l\'heure ronde, puis jusqu\'à l\'arrivée.',
        generateurs: ['mes.durees'], vues: vuesDurees },
    { id: 'lire-l-heure', titre: 'Lire l\'heure',
        retenir: 'La petite aiguille montre les heures, la grande les minutes. D\'un chiffre au suivant, la grande aiguille avance de 5 minutes. L\'après-midi, on ajoute 12 aux heures : 1 h 30 devient 13 h 30.',
        generateurs: ['mes.horloge'], vues: vuesHorloge },
    { id: 'vitesse', titre: 'La vitesse',
        retenir: 'La vitesse moyenne est la distance parcourue divisée par la durée du trajet : v = d ÷ t. On en tire d = v × t et t = d ÷ v. Les unités suivent le calcul : des kilomètres divisés par des heures donnent des kilomètres par heure.',
        generateurs: ['mes.vitesse', 'mes.grandeurs-composees'], vues: vuesVitesse }
];
