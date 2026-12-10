// PYTHAGORE À LIQUIDE — la toile, le geste, les compteurs.
//
// Rémy : « tu peux l'améliorer et l'intégrer en marche pour Pythagore où on
// doit remplir les deux petits carrés » (remarque 154). La simulation est dans
// core/pythagoreLiquide.js ; ici, ce que l'élève voit et ce qu'il touche.
//
// CE QUI CHANGE PAR RAPPORT À SA PAGE :
//   · LES CARREAUX. Chaque carré porte sa grille d'unités — 3 × 3, 4 × 4,
//     5 × 5 — et son compteur se lit « 6 sur 9 » : on voit l'AIRE se remplir,
//     carreau par carreau, et non un pourcentage ;
//   · LES LETTRES de la question, dans le triangle ; les carrés s'appellent
//     par leur côté ([AB], [AC], [BC]), comme dans les marches suivantes ;
//   · LE GESTE SUIT LE DOIGT. La figure tourne dans le sens où l'on tourne
//     — dans la page, elle tournait à rebours du doigt (mesuré : 45° du
//     doigt dans le sens inverse des aiguilles, son curseur lisait 315°, dans
//     un navigateur). Le curseur d'angle et
//     le bouton « Retourner » disparaissent : ils faisaient le travail à la
//     place de l'élève. Il en reste la pose : lâchée à l'envers, la figure se
//     pose d'elle-même sur sa pente d'écoulement, une fois. Au clavier, les
//     flèches ;
//   · LES COULEURS DU THÈME, claires ou sombres, au lieu d'un fond bleu nuit
//     fixe ;
//   · PLUS DE LIGNE DE CONTRÔLE (« gouttes : … — fuite ! ») : c'était l'outil
//     du banc d'essai, l'épreuve la remplace (tests/pythagoreLiquide.test.mjs) ;
//   · LA BOUCLE S'ARRÊTE quand on quitte la question : une simulation de
//     2 500 gouttes qui tourne derrière l'exercice suivant vide une batterie.

import {
    creerBassin, ZONES, PAROIS, CARRES, SOMMETS, TRIANGLE, CENTRE, RAYON,
    THETA_PLEIN, THETA_VIDE, estRempli, carreaux, corpsDEau, niveauAffiche
} from '../core/pythagoreLiquide.js';

/** Ce que la feuille de style du jeu doit porter pour la toile. */
export const CSS_LIQUIDE = `
    .pyl-toile { display: block; width: min(100%, 440px, 54vh); aspect-ratio: 1 / 1;
        height: auto; margin: 0 auto; touch-action: none; cursor: grab;
        border-radius: 14px; }
    .pyl-toile:active { cursor: grabbing; }
    .pyl-toile:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
    .pyl-dit { margin: 0; text-align: center; line-height: 1.4; }
    /* LES CARREAUX EN MOTS, pour qui n'a pas la toile sous les yeux : la
       toile les écrit déjà dans chaque carré, on ne les répète pas à l'écran. */
    .pyl-compte { position: absolute; width: 1px; height: 1px; overflow: hidden;
        clip-path: inset(50%); white-space: nowrap; margin: 0; }
`;

const DEG = Math.PI / 180;
/** Combien il faut que les carrés restent pleins pour que ce soit fait. */
const TENUE = 0.6;
/** À combien du bon retournement la figure lâchée se pose d'elle-même. */
const POSE = 30 * DEG;

/**
 * MONTE LE BASSIN dans `hote` et le fait vivre.
 *
 * @param {HTMLElement} hote
 * @param {Object} o
 * @param {{A:string,B:string,C:string}} o.lettres  les sommets de la question
 * @param {{a:string,b:string,c:string}} o.cotes    « AC », « AB », « BC »
 * @param {boolean} [o.miroir]      la figure retournée comme dans un miroir
 * @param {number}  [o.graine]
 * @param {boolean} [o.interactif=true]  faux pendant la démonstration
 * @param {(c:{a:number,b:number,c:number})=>void} [o.surCompte]  les carreaux, quand ils changent
 * @param {()=>void} [o.surGeste]   le premier geste de l'élève
 * @param {()=>void} [o.surRempli]  une fois, quand les deux petits sont pleins
 */
export function monterBassin(hote, o = {}) {
    const lettres = o.lettres || { A: 'A', B: 'B', C: 'C' };
    const cotes = o.cotes || { a: 'AC', b: 'AB', c: 'BC' };
    const miroir = !!o.miroir;
    const sens = miroir ? -1 : 1;
    let interactif = o.interactif !== false;

    const toile = document.createElement('canvas');
    toile.className = 'pyl-toile';
    toile.tabIndex = 0;
    toile.setAttribute('role', 'slider');
    toile.setAttribute('aria-label', 'Tourner la figure (flèches gauche et droite)');
    toile.setAttribute('aria-valuemin', '0');
    toile.setAttribute('aria-valuemax', '359');
    // Ce que l'élève voit et que la sonde ne voit pas : la figure en miroir.
    toile.dataset.miroir = miroir ? '1' : '0';
    hote.appendChild(toile);
    const ctx = toile.getContext('2d');

    const bassin = creerBassin({ graine: o.graine });
    let theta = THETA_PLEIN;

    // --- Les couleurs du thème -------------------------------------------------
    // RÉSOLUES PAR LE NAVIGATEUR, puis données au canevas en rgba : un jeton
    // peut renvoyer à un autre jeton, ou valoir un color-mix : le canevas ne
    // lit ni l'un ni l'autre.
    const rgbDe = (css, defaut) => {
        const sonde = document.createElement('span');
        sonde.style.color = css;
        hote.appendChild(sonde);
        const c = getComputedStyle(sonde).color || '';
        sonde.remove();
        const n = (c.match(/-?[\d.]+/g) || []).map(Number);
        if (n.length < 3) return defaut;
        // « color(srgb 0.1 0.2 0.3) » : des fractions, pas des octets.
        return /^color\(/.test(c) ? n.slice(0, 3).map(v => Math.round(v * 255)) : n.slice(0, 3);
    };
    const rgba = (rgb, a = 1) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
    const C = {
        trait: rgbDe('var(--text-main)', [31, 41, 55]),
        sourdine: rgbDe('var(--text-muted)', [107, 114, 128]),
        fond: rgbDe('var(--bg-panel)', [255, 255, 255]),
        accent: rgbDe('var(--primary)', [79, 70, 229]),
        juste: rgbDe('var(--success, #16a34a)', [22, 163, 74]),
        eau: [14, 165, 233]
    };

    // --- L'échelle, au rythme de la toile --------------------------------------
    let L = 300, H = 300, ech = 1, cx = 150, cy = 150;
    function dimensionner() {
        const r = toile.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const dpr = window.devicePixelRatio || 1;
        L = r.width; H = r.height;
        toile.width = Math.round(L * dpr); toile.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ech = Math.min(L, H) / (2 * RAYON * 1.04);
        cx = L / 2; cy = H / 2;
    }
    const surveille = typeof ResizeObserver === 'function' ? new ResizeObserver(dimensionner) : null;
    if (surveille) surveille.observe(toile);
    dimensionner();

    /** Du repère de la simulation à l'écran (y vers le bas), tourné de `theta`. */
    let co = Math.cos(theta), si = Math.sin(theta);
    const X = (x, y) => cx + sens * ((x - CENTRE[0]) * co - (y - CENTRE[1]) * si) * ech;
    const Y = (x, y) => cy - ((x - CENTRE[0]) * si + (y - CENTRE[1]) * co) * ech;

    // --- Le dessin ---------------------------------------------------------------
    let rempl = bassin.remplissage(theta);
    let compte = carreaux(rempl);
    let aTouche = false;
    let rempli = false;

    function chemin(points) {
        ctx.beginPath();
        points.forEach((p, i) => (i ? ctx.lineTo(X(p[0], p[1]), Y(p[0], p[1]))
            : ctx.moveTo(X(p[0], p[1]), Y(p[0], p[1]))));
        ctx.closePath();
    }

    function grilleDe(carre) {
        const [p0, p1, p2, p3] = carre.coins, n = carre.cote;
        const sur = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        ctx.beginPath();
        for (let i = 1; i < n; i++) {
            const t = i / n;
            for (const [a, b] of [[sur(p0, p1, t), sur(p3, p2, t)], [sur(p0, p3, t), sur(p1, p2, t)]]) {
                ctx.moveTo(X(a[0], a[1]), Y(a[0], a[1]));
                ctx.lineTo(X(b[0], b[1]), Y(b[0], b[1]));
            }
        }
        ctx.stroke();
    }

    function dessiner() {
        co = Math.cos(theta); si = Math.sin(theta);
        ctx.clearRect(0, 0, L, H);

        // Le fond des carrés.
        for (const k of ['a', 'b', 'c']) {
            chemin(CARRES[k].coins);
            ctx.fillStyle = rgba(C.trait, 0.04);
            ctx.fill();
        }

        // L'EAU QUE LE COMPTE DIT, mise à niveau par la pesanteur — remarque
        // 155 : dessinées seules, les gouttes laissaient vide le coin du haut
        // d'un carré déclaré plein (`corpsDEau`). Puis les gouttes par-dessus,
        // un carré chacune : ce sont elles qui coulent.
        ctx.fillStyle = rgba(C.eau);
        for (const k of ['a', 'b', 'c']) {
            const corps = corpsDEau(CARRES[k].coins.map(p => [X(p[0], p[1]), Y(p[0], p[1])]), niveauAffiche(k, rempl ? rempl[k] : 0));
            if (!corps) continue;
            ctx.beginPath();
            corps.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.closePath();
            ctx.fill();
        }
        const t = Math.max(1.4, 2 * bassin.R * ech), demi = t / 2;
        const { px, py, N } = bassin;
        for (let i = 0; i < N; i++) ctx.fillRect(X(px[i], py[i]) - demi, Y(px[i], py[i]) - demi, t, t);

        // La grille d'unités PAR-DESSUS l'eau : on compte les carreaux d'eau
        // comme ceux qui restent à remplir.
        ctx.strokeStyle = rgba(C.trait, 0.16);
        ctx.lineWidth = 1;
        for (const k of ['a', 'b', 'c']) grilleDe(CARRES[k]);

        // Le triangle, puis les parois par-dessus.
        chemin(TRIANGLE);
        ctx.fillStyle = rgba(C.accent, 0.08);
        ctx.fill();
        ctx.strokeStyle = rgba(C.trait, 0.45);
        ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = rgba(C.trait); ctx.lineWidth = Math.max(2, ech * 0.55); ctx.lineCap = 'round';
        ctx.beginPath();
        for (const [p, q] of PAROIS) { ctx.moveTo(X(p[0], p[1]), Y(p[0], p[1])); ctx.lineTo(X(q[0], q[1]), Y(q[0], q[1])); }
        ctx.stroke();

        // Les lettres, DANS le triangle (dehors, c'est l'eau), toujours droites.
        const g = [(SOMMETS.A[0] + SOMMETS.B[0] + SOMMETS.C[0]) / 3, (SOMMETS.A[1] + SOMMETS.B[1] + SOMMETS.C[1]) / 3];
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${Math.max(13, ech * 4.2)}px system-ui, sans-serif`;
        ctx.fillStyle = rgba(C.trait);
        for (const s of ['A', 'B', 'C']) {
            const p = SOMMETS[s], r = s === 'A' ? 0.36 : 0.3;
            const x = p[0] + (g[0] - p[0]) * r, y = p[1] + (g[1] - p[1]) * r;
            ctx.fillText(lettres[s], X(x, y), Y(x, y));
        }

        // Les compteurs, au milieu de chaque carré, toujours droits.
        for (const k of ['a', 'b', 'c']) {
            const c = CARRES[k], m = c.coins.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]);
            const x = X(m[0], m[1]), y = Y(m[0], m[1]);
            const max = c.cote ** 2, u = Math.max(11, ech * 3.2);
            const plein = k !== 'c' && compte[k] === max;
            const titre = `[${cotes[k]}]`, valeur = `${compte[k]} sur ${max}${plein ? ' ✓' : ''}`;
            ctx.font = `800 ${u * 1.15}px system-ui, sans-serif`;
            const w = Math.max(ctx.measureText(valeur).width, ctx.measureText(titre).width) + u * 0.9;
            ctx.fillStyle = rgba(C.fond, 0.82);
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x - w / 2, y - u * 1.35, w, u * 2.7, u * 0.5);
            else ctx.rect(x - w / 2, y - u * 1.35, w, u * 2.7);
            ctx.fill();
            ctx.fillStyle = rgba(C.sourdine);
            ctx.font = `700 ${u * 0.9}px system-ui, sans-serif`;
            ctx.fillText(titre, x, y - u * 0.6);
            ctx.fillStyle = rgba(plein ? C.juste : C.trait);
            ctx.font = `800 ${u * 1.15}px system-ui, sans-serif`;
            ctx.fillText(valeur, x, y + u * 0.55);
        }

        // L'invitation, tant que personne n'a touché la figure.
        if (!aTouche && interactif) {
            ctx.font = `700 ${Math.max(13, ech * 3.4)}px system-ui, sans-serif`;
            ctx.fillStyle = rgba(C.accent);
            ctx.fillText('↻ Tourne la figure', L / 2, H - Math.max(12, ech * 3));
        }
    }

    // --- Le geste ----------------------------------------------------------------
    let prise = null;   // { angle du doigt, theta } au moment où l'on prend
    let pose = null;    // l'angle où la figure lâchée va se poser
    const angleDoigt = (ev) => {
        const r = toile.getBoundingClientRect();
        return Math.atan2(cy - (ev.clientY - r.top), (ev.clientX - r.left) - cx);
    };
    function toucher() {
        if (aTouche) return;
        aTouche = true;
        if (o.surGeste) o.surGeste();
    }
    // LA VALEUR DU CURSEUR EST L'ANGLE À L'ÉCRAN, dans le sens inverse des
    // aiguilles : la même dans le miroir, où la simulation tourne à rebours.
    function tourner(delta) {
        theta += delta;
        const ecran = sens * (theta - THETA_PLEIN) / DEG;
        toile.setAttribute('aria-valuenow', String(Math.round((ecran % 360 + 360) % 360)));
    }
    const enBas = (ev) => {
        if (!interactif || rempli) return;
        auto = null; pose = null;
        prise = { a: angleDoigt(ev), t: theta };
        try { toile.setPointerCapture(ev.pointerId); } catch { /* un pointeur déjà relâché */ }
        toucher();
    };
    const enMouvement = (ev) => {
        if (!prise) return;
        ev.preventDefault();
        // LA FIGURE SUIT LE DOIGT : tourner dans le sens des aiguilles fait
        // tourner la figure dans le même sens. Dans le miroir, l'écran et la
        // simulation tournent en sens contraires.
        let d = angleDoigt(ev) - prise.a;
        if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
        prise.a += d;
        tourner(sens * d);
    };
    // LA FIGURE LÂCHÉE À L'ENVERS SE POSE sur sa pente d'écoulement, comme une
    // maquette sur son support — c'est ce que faisait le bouton « Retourner »
    // de la page de Rémy, à neuf degrés près. Mesuré sans écran (six gestes
    // d'élève, retournés en une ou deux secondes puis lâchés) : quatre
    // remplissent seuls en 9 à 10 s ; sans la pose, la figure lâchée à 15° ou
    // 30° de la bonne pente garde un tiers de son eau en haut.
    //
    // UNE FOIS, AU PREMIER RETOURNEMENT. Ensuite, c'est l'élève qui penche —
    // l'indice le lui dit (« penche la figure du côté de [PR] ») —, et une
    // figure qui revient d'elle-même défaire son geste lui donnerait tort.
    let dejaPosee = false;
    const enHaut = () => {
        if (!prise) return;
        prise = null;
        if (dejaPosee) return;
        const k = Math.round((theta - THETA_VIDE) / (2 * Math.PI));
        const cible = THETA_VIDE + 2 * Math.PI * k;
        if (Math.abs(theta - cible) <= POSE) { pose = cible; dejaPosee = true; }
    };
    const auClavier = (ev) => {
        if (!interactif || rempli) return;
        const pas = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[ev.key];
        if (!pas) return;
        ev.preventDefault();
        auto = null; pose = null;
        toucher();
        tourner(sens * pas * DEG);
    };
    toile.addEventListener('pointerdown', enBas);
    toile.addEventListener('pointermove', enMouvement);
    toile.addEventListener('pointerup', enHaut);
    toile.addEventListener('pointercancel', enHaut);
    toile.addEventListener('keydown', auClavier);
    tourner(0);

    // --- La démonstration : retourner, bercer, attendre --------------------------
    // Les réglages de la page de Rémy, « mesurés au banc d'essai » : une
    // rotation en une seconde, puis un bercement amorti de 10° qui décolle le
    // film du fond.
    let auto = null;
    function pousserAuto(dt) {
        auto.t += dt;
        const T = 1;
        const vers = auto.t < T ? auto.de + (THETA_VIDE - auto.de) * (auto.t / T)
            : THETA_VIDE + 10 * DEG * Math.exp(-(auto.t - T) / 2.5) * Math.sin((auto.t - T) * 3.4);
        tourner(vers - theta);
    }

    // --- La boucle -----------------------------------------------------------------
    // Six sous-pas par image (page de Rémy), jamais moins de quatre quand la
    // machine peine ; trois images de retard au plus, puis on lâche.
    let SUB = 6, cout = 6, reste = 0, prec = 0, raf = 0, vivant = true, tenu = 0, vu = '', images30 = 0;
    const DTF = 1 / 60;
    function boucle(t) {
        if (!vivant) return;
        let dt = prec ? (t - prec) / 1000 : DTF;
        prec = t;
        if (dt > 0.1) dt = 0.1;
        if (auto) pousserAuto(dt);
        else if (pose !== null) {
            const d = pose - theta;
            if (Math.abs(d) < 0.002) { tourner(d); pose = null; }
            else tourner(d * Math.min(1, dt * 6));
        }
        const t0 = performance.now();
        reste += dt;
        let images = 0;
        while (reste >= DTF && images < 3) {
            const h = DTF / SUB;
            for (let s = 0; s < SUB; s++) bassin.pas(theta, h);
            reste -= DTF; images++;
        }
        if (reste >= DTF) reste = 0;
        if (images) {
            cout = cout * 0.9 + ((performance.now() - t0) / images) * 0.1;
            if (cout > 13 && SUB > 4) SUB--;
            else if (cout < 5 && SUB < 6) SUB++;
        }
        // Le rythme, lisible par la sonde : sous-pas, et millisecondes par image.
        if (++images30 >= 30) { images30 = 0; toile.dataset.rythme = `${SUB} ${cout.toFixed(1)}`; }
        const r = bassin.remplissage(theta);
        rempl = r;
        compte = carreaux(r);
        const dit = `${compte.a} ${compte.b} ${compte.c}`;
        if (dit !== vu) { vu = dit; if (o.surCompte) o.surCompte({ ...compte }); }
        // FAIT QUAND C'EST TENU : un carré plein au passage, pendant qu'on
        // tourne encore, n'est pas un carré rempli.
        if (!rempli && estRempli(r)) {
            tenu += dt;
            if (tenu >= TENUE) {
                rempli = true; prise = null;
                toile.dataset.rempli = '1';
                if (o.surRempli) o.surRempli();
            }
        } else tenu = 0;
        dessiner();
        raf = requestAnimationFrame(boucle);
    }
    raf = requestAnimationFrame(boucle);

    return {
        toile,
        /** La démonstration tourne la figure toute seule. */
        auto() { auto = { t: 0, de: theta }; },
        /** Ce que la sonde lit : l'angle, les carreaux, le rythme. */
        etat() { return { theta, compte: { ...compte }, rempli, sub: SUB, cout }; },
        detruire() {
            vivant = false;
            cancelAnimationFrame(raf);
            if (surveille) surveille.disconnect();
            toile.removeEventListener('pointerdown', enBas);
            toile.removeEventListener('pointermove', enMouvement);
            toile.removeEventListener('pointerup', enHaut);
            toile.removeEventListener('pointercancel', enHaut);
            toile.removeEventListener('keydown', auClavier);
            toile.remove();
        }
    };
}

// Les zones sont exportées pour qui voudrait les dessiner autrement.
export { ZONES };
