// LA LOUPE QU'ON SORT — sur « L'Axe au Centième ».
//
// RÉMY, 8 décembre (remarque 127) : « Pour l'axe au centième, ce serait cool
// de pouvoir sortir une loupe ».
//
// ── POURQUOI CET EXERCICE-LÀ ────────────────────────────────────────────────
//
// MESURÉ (tools/surLesEcrans.mjs, et la photo d'avant de ce lot) : entre deux
// petits traits de l'axe au centième, 9,5 px sur un ordinateur, 7,2 px au
// téléphone — et COMPTER CES TRAITS EST L'EXERCICE. « Graduer un axe », que
// j'avais d'abord nommé, en a dix sur toute sa largeur, à 50 px l'un de
// l'autre au téléphone : une loupe n'y aurait rien montré de plus.
//
// ── CE N'EST PAS « POSE LA LOUPE » ──────────────────────────────────────────
//
// Là-bas, la loupe EST l'exercice : la droite ne porte pas ses centièmes, on
// ne peut répondre qu'en l'y promenant. Ici, la droite les porte déjà ; la
// loupe est un OUTIL qu'on sort si l'on veut, qu'on range, et qui ne compte
// pour rien. C'est pourquoi elle vit dans la barre des outils
// (activities/outils.js), à côté des rappels qui ne se paient pas.
//
// ── UNE VRAIE LOUPE : LE VERRE BOUGE, LE PAPIER AUSSI ───────────────────────
//
// Le verre est posé sur le dessin et montre, agrandi, ce qu'il couvre : rien
// n'est redessiné, c'est le dessin lui-même, copié et grossi d'un même
// facteur dans les deux sens (une croix reste une croix — la leçon de « Pose
// la Loupe »). On le TIRE le long de la droite ; on peut aussi TOUCHER la
// droite à côté de lui, il s'y rend en glissant. Et au téléphone, où l'axe
// glisse dans sa boîte, faire glisser l'axe SOUS le verre marche aussi : le
// verre reste où il est, et c'est le papier qui passe dessous.
//
// LA PUISSANCE SUIT L'ÉCRAN, pas un nombre écrit une fois : elle est choisie
// pour que deux petits traits soient à 24 px l'un de l'autre sous le verre,
// quelle que soit la taille du dessin — trois fois au téléphone, deux fois
// sur un ordinateur où ils sont déjà plus grands.
//
// ── CE QUI RESTE D'UNE QUESTION À L'AUTRE ───────────────────────────────────
//
// Une loupe sortie le reste à la question suivante, à la même place : l'élève
// qui en a eu besoin une fois en aura besoin encore, et la ressortir à chaque
// question serait un geste pour rien. Elle se range d'un clic.

/** Les conteneurs dont la loupe est sortie, et où est son centre (0 à 1). */
const sorties = new WeakMap();

/** L'écart visé entre deux petits traits, sous le verre. */
const ECART_VISE = 24;
/** La taille du verre, en pixels d'écran. */
const LARGEUR = 190, HAUTEUR = 130;

const borner = (v, a, b) => Math.max(a, Math.min(b, v));

/** Le dessin qu'on regarde : l'axe de la question, pas celui d'un indice. */
function leDessin(container) {
    const zone = container.querySelector('.figure-wrap--cent');
    const svg = zone && zone.querySelector('svg');
    return svg ? { zone, svg } : null;
}

/** Combien d'unités du dessin entre deux petits traits, et où est la droite. */
function geometrie(svg) {
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const largeurVb = vb && vb.width ? vb.width : svg.getBoundingClientRect().width;
    const petits = [...svg.querySelectorAll('.cent-petit')];
    const pas = petits.length > 1
        ? Math.abs(Number(petits[1].getAttribute('x1')) - Number(petits[0].getAttribute('x1')))
        : largeurVb / 100;
    const axe = svg.querySelector('.ax-axe');
    const y = axe ? Number(axe.getAttribute('y1')) : (vb ? vb.height / 2 : 0);
    return { largeurVb, pas: pas || 8.6, y };
}

/**
 * Sort la loupe sur la question affichée. Rien si la question n'a pas d'axe.
 * @returns {boolean} vrai si la loupe est posée
 */
function poser(container) {
    const etat = sorties.get(container);
    const dessin = leDessin(container);
    if (!etat || !dessin) return false;
    const { zone, svg } = dessin;
    const hote = zone.parentElement;
    hote.querySelectorAll(':scope > .lv-verre').forEach(v => v.remove());
    hote.classList.add('lv-hote');

    const verre = document.createElement('div');
    verre.className = 'lv-verre';
    verre.tabIndex = 0;
    verre.setAttribute('role', 'slider');
    verre.setAttribute('aria-label', 'La loupe : tire-la le long de la droite, ou utilise les flèches');
    verre.setAttribute('aria-valuemin', '0');
    verre.setAttribute('aria-valuemax', '100');
    verre.innerHTML = `<div class="lv-dedans"></div>
        <button type="button" class="lv-ranger" aria-label="Ranger la loupe">✕</button>`;
    hote.appendChild(verre);
    const dedans = verre.querySelector('.lv-dedans');

    let copie = null;
    // LA COPIE DU DESSIN, SANS RIEN DE CE QUI LE FAIT RÉPONDRE. Le pavé
    // numérique compte les `[data-trou]` de la question pour allumer ses
    // cases : une copie qui les garderait doublerait les cases à remplir.
    const recopier = () => {
        const c = svg.cloneNode(true);
        c.querySelectorAll('[data-trou]').forEach(t => t.removeAttribute('data-trou'));
        c.querySelectorAll('[role], [tabindex]').forEach(t => {
            t.removeAttribute('role'); t.removeAttribute('tabindex');
        });
        c.removeAttribute('role');
        c.setAttribute('aria-hidden', 'true');
        c.classList.add('lv-copie');
        dedans.replaceChildren(c);
        copie = c;
    };

    const placer = () => {
        if (!verre.isConnected || !svg.isConnected) { arreter(); return; }
        const r = svg.getBoundingClientRect();
        const z = zone.getBoundingClientRect();
        const h = hote.getBoundingClientRect();
        if (!r.width) return;
        const { largeurVb, pas, y } = geometrie(svg);
        const echelle = r.width / largeurVb;
        const k = borner(ECART_VISE / (pas * echelle), 1.6, 4);
        // LE CENTRE DU VERRE, À L'ÉCRAN : une fraction de la partie VISIBLE
        // de la boîte, bornée au dessin. Faire glisser l'axe ne le déplace
        // donc pas — c'est le papier qui bouge dessous.
        const gauche = Math.max(z.left, r.left), droite = Math.min(z.right, r.right);
        // ET LE VERRE RESTE DANS L'ÉCRAN. MESURÉ : touché au bord de la
        // droite, il partait à −51 px, à moitié dehors. Borné ainsi, il ne
        // centre plus les vingt derniers pixels de l'axe — qui restent visibles
        // sous lui, près de son bord, et que le grand trait du bout signale.
        const ecran = document.documentElement.clientWidth;
        const cxEcran = borner(borner(z.left + etat.fx * z.width, gauche, droite),
            4 + LARGEUR / 2, ecran - 4 - LARGEUR / 2);
        const cx = cxEcran - r.left;
        const cy = y * echelle;
        verre.style.left = `${(cxEcran - h.left - LARGEUR / 2).toFixed(1)}px`;
        verre.style.top = `${(r.top + cy - h.top - HAUTEUR / 2).toFixed(1)}px`;
        // EN STYLE, PAS EN ATTRIBUT : les règles des figures (« width: 100% »,
        // « height: auto ») l'emportent sur les attributs `width`/`height`
        // d'un SVG. MESURÉ : le verre restait blanc, la copie rétrécie à sa
        // largeur et déplacée hors de lui.
        copie.style.width = `${(r.width * k).toFixed(1)}px`;
        copie.style.height = `${(r.height * k).toFixed(1)}px`;
        copie.style.transform = `translate(${(LARGEUR / 2 - cx * k).toFixed(1)}px, `
            + `${(HAUTEUR / 2 - cy * k).toFixed(1)}px)`;
        verre.setAttribute('aria-valuenow', String(Math.round(100 * cx / r.width)));
        verre.dataset.puissance = k.toFixed(2);
    };

    // ── LES GESTES ─────────────────────────────────────────────────────────
    const fin = new AbortController();
    const signal = fin.signal;
    const arreter = () => { fin.abort(); observateur.disconnect(); };

    let tenu = null;
    verre.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.lv-ranger')) return;
        e.preventDefault();
        verre.setPointerCapture(e.pointerId);
        tenu = { x: e.clientX, fx: etat.fx };
        verre.classList.add('lv-verre--tenu');
    }, { signal });
    verre.addEventListener('pointermove', (e) => {
        if (!tenu) return;
        const z = zone.getBoundingClientRect();
        etat.fx = borner(tenu.fx + (e.clientX - tenu.x) / z.width, 0, 1);
        placer();
    }, { signal });
    const lacher = () => { tenu = null; verre.classList.remove('lv-verre--tenu'); };
    verre.addEventListener('pointerup', lacher, { signal });
    verre.addEventListener('pointercancel', lacher, { signal });

    // TOUCHER LA DROITE À CÔTÉ DU VERRE l'y envoie, en glissant : on voit le
    // trajet, les traits défilent sous le verre. Une case à remplir garde son
    // geste à elle — la toucher la choisit, comme sans loupe.
    let vol = 0;
    svg.addEventListener('click', (e) => {
        if (e.target.closest('[data-trou]')) return;
        const z = zone.getBoundingClientRect();
        const but = borner((e.clientX - z.left) / z.width, 0, 1);
        const depart = etat.fx, t0 = performance.now(), num = ++vol;
        const pas = (t) => {
            if (num !== vol || signal.aborted) return;
            const a = Math.min(1, (t - t0) / 260);
            etat.fx = depart + (but - depart) * (1 - Math.pow(1 - a, 3));
            placer();
            if (a < 1) requestAnimationFrame(pas);
        };
        requestAnimationFrame(pas);
    }, { signal });

    // AU CLAVIER, un petit trait à la fois. Les flèches ne vont pas plus loin
    // que le verre : le pavé écoute le clavier sur tout l'exercice.
    verre.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault(); e.stopPropagation();
        const z = zone.getBoundingClientRect();
        const r = svg.getBoundingClientRect();
        const { largeurVb, pas } = geometrie(svg);
        const un = (pas * r.width / largeurVb) / z.width;
        etat.fx = borner(etat.fx + (e.key === 'ArrowLeft' ? -un : un), 0, 1);
        placer();
    }, { signal });

    verre.querySelector('.lv-ranger').addEventListener('click', () => {
        rangerLaLoupe(container);
    }, { signal });

    zone.addEventListener('scroll', placer, { signal, passive: true });
    window.addEventListener('resize', placer, { signal });
    // CE QUE L'ÉLÈVE ÉCRIT DANS LES CASES, et les zéros qui apparaissent après
    // une erreur, se voient aussi sous le verre : la copie suit le dessin.
    const observateur = new MutationObserver(() => {
        if (!svg.isConnected) { arreter(); return; }
        recopier(); placer();
    });
    observateur.observe(svg, { subtree: true, childList: true, characterData: true, attributes: true });

    // LA MISE EN PAGE N'EST PAS FINIE QUAND LA QUESTION S'AFFICHE. MESURÉ au
    // poste : reposée à la question suivante, la loupe tombait 32 px sous la
    // droite — le pavé se range à côté de la figure APRÈS ce premier calcul.
    // Elle se replace donc à chaque changement de taille du dessin ou de ce
    // qui l'entoure, et une fois encore à l'image suivante.
    const taille = new ResizeObserver(() => placer());
    taille.observe(svg);
    taille.observe(hote);
    signal.addEventListener('abort', () => taille.disconnect());

    recopier();
    placer();
    requestAnimationFrame(() => { if (!signal.aborted) placer(); });
    return true;
}

/** Le bouton de chaque conteneur, pour qu'il dise toujours ce qu'il fera. */
const boutons = new WeakMap();

/** Le bouton dit ce qu'il va faire. */
function dire(container) {
    const btn = boutons.get(container);
    if (!btn || !btn.isConnected) return;
    const sortie = sorties.has(container);
    btn.setAttribute('aria-pressed', String(sortie));
    btn.textContent = sortie ? 'Ranger la loupe' : '🔍 Sortir la loupe';
}

/** Range la loupe et oublie qu'elle était sortie. */
export function rangerLaLoupe(container) {
    sorties.delete(container);
    container.querySelectorAll('.lv-verre').forEach(v => v.remove());
    container.querySelectorAll('.lv-hote').forEach(h => h.classList.remove('lv-hote'));
    dire(container);
}

/**
 * Branche le bouton « Sortir la loupe » d'une question. À rappeler à chaque
 * question : une loupe restée sortie s'y repose d'elle-même.
 */
export function brancherLaLoupe(container, btn) {
    boutons.set(container, btn);
    btn.dataset.loupe = '';
    btn.onclick = () => {
        if (sorties.has(container)) { rangerLaLoupe(container); return; }
        sorties.set(container, { fx: 0.5 });
        if (!poser(container)) sorties.delete(container);
        dire(container);
    };
    if (sorties.has(container) && !poser(container)) sorties.delete(container);
    dire(container);
}
