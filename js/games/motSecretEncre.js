// LE CRAYON ET LE BROUILLON DU MOT SECRET.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 24 décembre : « Il faut pouvoir écrire dessus en tant qu'élève et un
// brouillon ». Sur sa feuille d'origine, on entoure, on barre, on note « = 7 »
// à côté du perroquet : à l'écran, la page ne se laissait que remplir.
//
// DEUX SURFACES, UN SEUL CRAYON : la page elle-même, et une feuille à carreaux
// qui s'ouvre dessous sans la cacher. Trois outils : écrire à la main, écrire au
// clavier là où l'on touche (à la souris, tracer un 8 ne va pas), gommer.
//
// CE N'EST PAS LE BROUILLON DU LOGICIEL (celui du bandeau). Celui-là s'efface à
// chaque question — la règle de Rémy pour une question d'une minute — et ici un
// cadenas ouvert est une question : la feuille se serait vidée au milieu de la
// page. Celle-ci vit aussi longtemps que la page, et revient avec elle après un
// rechargement. Il n'y en a qu'un à l'écran : `brouillonDansLeJeu`, au catalogue.
//
// NI RÈGLE NI COMPAS : on écrit, on ne construit pas (docs/architecture.md §0).
//
// L'ENCRE TIENT À SA CARTE. Chaque trait est noté dans le repère du dessin où il
// commence, pas dans celui de l'écran : tourner la tablette ou passer en plein
// écran range les cartes autrement, et « = 7 » reste à côté du perroquet.

export const COULEURS = [['#1f3f9e', 'bleu'], ['#c7361f', 'rouge'], ['#1b7a4b', 'vert']];
const TRAITS_MAX = 900, RETOURS_MAX = 60;
const r1 = (v) => Math.round(v * 10) / 10;

/** [x0, y0, x1, y1, …] → un tracé souple, par les milieux. */
export function chemin(p) {
    if (p.length < 4) return `M${p[0]} ${p[1]}h.01`;
    let d = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${r1((p[i] + p[i + 2]) / 2)} ${r1((p[i + 1] + p[i + 3]) / 2)}`;
    return d + `L${p[p.length - 2]} ${p[p.length - 1]}`;
}

/** Les points trop proches ne disent rien de plus : un trait pèse trois fois moins, gardé sur l'appareil. */
export function alleger(p, pas) {
    const l = p.slice(0, 2);
    for (let i = 2; i < p.length; i += 2) {
        const fin = i === p.length - 2;
        if (fin || Math.hypot(p[i] - l[l.length - 2], p[i + 1] - l[l.length - 1]) >= pas) l.push(p[i], p[i + 1]);
    }
    return l;
}

const auSegment = (x, y, a, b, c, d) => {
    const u = c - a, v = d - b, n = u * u + v * v, k = n ? Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / n)) : 0;
    return Math.hypot(x - a - k * u, y - b - k * v);
};
/** La gomme, à (x, y) et de rayon r, touche-t-elle ce trait (ou ce mot) ? */
export function touche(t, x, y, r) {
    if (t.t !== undefined) return x > t.p[0] - r && x < t.p[0] + t.t.length * t.z * .58 + r && y > t.p[1] - t.z * .8 - r && y < t.p[1] + r;
    const p = t.p;
    if (p.length < 4) return Math.hypot(x - p[0], y - p[1]) <= r;
    for (let i = 0; i < p.length - 2; i += 2) if (auSegment(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) <= r) return true;
    return false;
}

export const STYLE_ENCRE = `
.ms-plan { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.ms-panneau svg { overflow: visible; }
.encre { pointer-events: none; }
.encre path { fill: none; stroke-width: 3.2px; vector-effect: non-scaling-stroke; stroke-linecap: round; stroke-linejoin: round; }
.encre text { font-weight: 700; }
.ms--encre .ms-page, .ms--encre .ms-panneau svg { touch-action: none; cursor: crosshair; }
.ms--encre .ms-page * { cursor: inherit; }
.ms-feuille { flex: 0 0 50%; min-height: 0; position: relative; display: flex; flex-direction: column; background: #fff; border-top: 3px solid var(--fort); }
.ms--etroit .ms-feuille { flex-basis: 58%; }
.ms-feuille header { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 2px 6px 2px 14px; font-weight: 700; color: var(--fort); border-bottom: 1px solid #d5dcea; }
.ms-feuille header button { width: 44px; height: 38px; border: 0; background: none; color: var(--fort); font: 700 20px Outfit, sans-serif; cursor: pointer; }
.ms-carreaux { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.ms-carreaux svg { display: block; width: 100%; height: 1500px; touch-action: none; cursor: crosshair;
    background: #fff linear-gradient(#d9e3f3 1px, transparent 1px) 0 0 / 24px 24px; background-image: linear-gradient(#d9e3f3 1px, transparent 1px), linear-gradient(90deg, #d9e3f3 1px, transparent 1px); }
.ms-encrier { display: flex; gap: 5px; align-items: center; justify-content: space-between; }
.ms-outil { width: 38px; height: 40px; border: 2px solid transparent; border-radius: 10px; background: #eef1f7; color: #1d2430; font: 700 17px Outfit, sans-serif; padding: 0;
    display: grid; place-items: center; cursor: pointer; }
.ms-outil i { width: 20px; height: 20px; border-radius: 50%; }
.ms-outil[aria-pressed="true"] { border-color: #1d2430; background: #fff; }
.ms-outil:disabled { opacity: .35; cursor: default; }
.ms-btn[aria-pressed="true"] { background: var(--fort); color: #fff; }
.ms-outil:focus-visible, .ms-feuille button:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.ms-plume { position: absolute; z-index: 6; width: 150px; height: 34px; border: 2px solid var(--fort); border-radius: 8px; padding: 0 8px; background: #fff;
    font: 700 18px Outfit, sans-serif; color: #1f3f9e; }`;

const GOMME = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16l9-11a2 2 0 0 1 3 0l5 4a2 2 0 0 1 0 3l-7 8H7z" fill="#f3a3b5" stroke="#1d2430" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 10l8 7" stroke="#1d2430" stroke-width="1.8"/></svg>';

/**
 * @param {HTMLElement} ms    la racine du jeu
 * @param {object} o
 * @param {() => object} o.lire      l'état de la page ; l'encre y vit dans `encre`
 * @param {() => void}   o.garder    un trait posé ou gommé : à garder
 * @param {() => void}   o.redire    les outils ont changé : repeindre le carnet
 * @param {(m:string) => void} o.dire
 * @param {() => void}   o.prendre   on prend le crayon : ranger le clavier à l'écran
 */
export function creerLEncre(ms, o) {
    let outil = '', couleur = 0, ouverte = false, stylet = false, geste = null, dite = false;
    let retours = [];
    const doigts = new Map();
    const encre = () => (o.lire().encre ||= []);
    const NS = 'http://www.w3.org/2000/svg';

    // ── OÙ L'ON EST : la feuille, ou une carte d'un panneau ───────────────────
    const cartesDe = (pan) => { const s = pan.querySelector('svg'); return s ? [...s.children].filter(x => x.tagName === 'g' && !x.classList.contains('encre')) : []; };
    const repere = (s, k) => {
        if (s === 'B') return ms.querySelector('.ms-carreaux svg');
        const pan = ms.querySelector(`.ms-panneau[data-etape="${s}"]`);
        return pan ? cartesDe(pan)[k] || null : null;
    };
    function lieu(e) {
        const f = e.target.closest('.ms-carreaux');
        if (f) return { s: 'B', k: 0 };
        const pan = e.target.closest('.ms-panneau[data-etape]');
        if (!pan) return null;
        let mieux = null, ecart = Infinity;
        cartesDe(pan).forEach((c, k) => {
            const b = c.getBoundingClientRect(), d = Math.hypot(Math.max(b.left - e.clientX, 0, e.clientX - b.right), Math.max(b.top - e.clientY, 0, e.clientY - b.bottom));
            if (d < ecart) { ecart = d; mieux = { s: pan.dataset.etape, k }; }
        });
        return mieux;
    }
    const auPoint = (l, x, y) => {
        const m = repere(l.s, l.k).getScreenCTM(), i = m.inverse();
        return { x: r1(i.a * x + i.c * y + i.e), y: r1(i.b * x + i.d * y + i.f), ech: Math.hypot(m.a, m.b) || 1 };
    };

    // ── DESSINER ─────────────────────────────────────────────────────────────
    function couche(s, k) {
        const r = repere(s, k);
        if (!r) return null;
        const svg = s === 'B' ? r : r.ownerSVGElement;
        let c = svg.querySelector(`:scope > .encre[data-k="${k}"]`);
        if (!c) {
            c = document.createElementNS(NS, 'g'); c.setAttribute('class', 'encre'); c.dataset.k = k;
            if (s !== 'B' && r.getAttribute('transform')) c.setAttribute('transform', r.getAttribute('transform'));
            svg.appendChild(c);
        }
        return c;
    }
    function poserLe(t) {
        const c = couche(t.s, t.k); if (!c) return null;
        const f = COULEURS[t.c] ? COULEURS[t.c][0] : COULEURS[0][0], x = document.createElementNS(NS, t.t !== undefined ? 'text' : 'path');
        if (t.t !== undefined) { x.setAttribute('x', t.p[0]); x.setAttribute('y', t.p[1]); x.setAttribute('font-size', t.z); x.setAttribute('fill', f); x.textContent = t.t; }
        else { x.setAttribute('d', chemin(t.p)); x.setAttribute('stroke', f); }
        c.appendChild(x);
        return x;
    }
    function peindre() {
        ms.classList.toggle('ms--encre', !!outil);
        ms.querySelectorAll('.encre').forEach(x => x.remove());
        encre().forEach(poserLe);
    }
    /** Avant de changer l'encre : l'état d'avant se garde, « ↶ » le rend. */
    const retenir = () => { retours.push([...encre()]); if (retours.length > RETOURS_MAX) retours.shift(); };
    const fait = () => { o.garder(); o.redire(); };

    // ── LE GESTE ─────────────────────────────────────────────────────────────
    //
    // UN DOIGT ÉCRIT, DEUX DOIGTS FONT DÉFILER. Et dès qu'un stylet s'est
    // montré, le doigt ne fait plus que défiler : la paume posée sur la tablette
    // laissait des traits partout.
    function lacher(garde) {
        const g = geste; geste = null;
        if (!g) return;
        if (g.trait) {
            if (garde && encre().length < TRAITS_MAX) { g.trait.p = alleger(g.trait.p, 2.2 / g.ech); retenir(); encre().push(g.trait); g.vue.setAttribute('d', chemin(g.trait.p)); fait(); }
            else if (g.vue) g.vue.remove();
        } else if (g.gomme && g.efface) fait();
    }
    function defiler(dx, dy, l) {
        const z = l && l.s === 'B' ? ms.querySelector('.ms-carreaux') : ms.querySelector('.ms-page');
        z.scrollTop -= dy;
        const pan = l && l.s !== 'B' && ms.querySelector(`.ms-panneau[data-etape="${l.s}"] .ms-defile`);
        if (pan) pan.scrollLeft -= dx;
    }
    function gommer(x, y) {
        const l = geste.lieu, avant = encre();
        const reste = avant.filter(t => { if (t.s !== l.s || !repere(t.s, t.k)) return true; const q = auPoint(t, x, y); return !touche(t, q.x, q.y, 11 / q.ech); });
        if (reste.length === avant.length) return;
        if (!geste.efface) { retenir(); geste.efface = true; }
        o.lire().encre = reste; peindre();
    }
    function surPointeur(e) {
        const feuille = !!e.target.closest('.ms-carreaux');
        if ((!outil && !feuille) || !e.target.closest('.ms-page, .ms-carreaux') || e.target.closest('[data-gomme]')) return false;
        if (e.button > 0) return true;
        const l = lieu(e);
        if (e.pointerType === 'pen') stylet = true;
        if (e.pointerType === 'touch') {
            doigts.set(e.pointerId, [e.clientX, e.clientY]);
            if (doigts.size > 1 || stylet) { lacher(false); geste = { glisse: true, lieu: l }; e.preventDefault(); return true; }
        }
        if (!l) return true;
        e.preventDefault();
        plume(true);
        const q = auPoint(l, e.clientX, e.clientY), a = outil || 'crayon';
        if (a === 'texte') { geste = { ecrire: true, lieu: l, x: e.clientX, y: e.clientY }; return true; }
        if (a === 'gomme') { geste = { gomme: true, lieu: l, id: e.pointerId }; gommer(e.clientX, e.clientY); return true; }
        const trait = { s: l.s, k: l.k, c: couleur, p: [q.x, q.y] };
        geste = { trait, lieu: l, ech: q.ech, id: e.pointerId, vue: poserLe(trait) };
        return true;
    }
    const surMouvement = (e) => {
        const vu = doigts.get(e.pointerId);
        if (vu) {
            const dx = e.clientX - vu[0], dy = e.clientY - vu[1];
            doigts.set(e.pointerId, [e.clientX, e.clientY]);
            if (geste && geste.glisse) { defiler(dx / doigts.size, dy / doigts.size, geste.lieu); return; }
        }
        if (!geste || geste.id !== e.pointerId) return;
        if (geste.gomme) { gommer(e.clientX, e.clientY); return; }
        if (!geste.trait) return;
        const l = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
        for (const p of (l.length ? l : [e])) { const q = auPoint(geste.lieu, p.clientX, p.clientY); geste.trait.p.push(q.x, q.y); }
        geste.vue.setAttribute('d', chemin(geste.trait.p));
    };
    const surLever = (e) => {
        doigts.delete(e.pointerId);
        if (!geste) return;
        if (geste.glisse) { if (!doigts.size) geste = null; return; }
        if (geste.ecrire) { const g = geste; geste = null; ouvrirLaPlume(g); return; }
        if (geste.id === e.pointerId) lacher(e.type !== 'pointercancel');
    };
    window.addEventListener('pointermove', surMouvement);
    window.addEventListener('pointerup', surLever);
    window.addEventListener('pointercancel', surLever);

    // ── ÉCRIRE AU CLAVIER, LÀ OÙ L'ON A TOUCHÉ ────────────────────────────────
    let champ = null;
    function ouvrirLaPlume(g) {
        plume(true);
        const b = ms.getBoundingClientRect(), q = auPoint(g.lieu, g.x, g.y);
        champ = document.createElement('input');
        champ.type = 'text'; champ.className = 'ms-plume'; champ.maxLength = 40; champ.autocomplete = 'off'; champ.spellcheck = false;
        champ.setAttribute('aria-label', 'Écrire à cet endroit');
        champ.style.left = `${Math.max(4, Math.min(b.width - 158, g.x - b.left - 6))}px`;
        champ.style.top = `${Math.max(4, Math.min(b.height - 40, g.y - b.top - 17))}px`;
        champ.style.color = COULEURS[couleur][0];
        champ.trait = { s: g.lieu.s, k: g.lieu.k, c: couleur, z: r1(20 / q.ech), p: [q.x, r1(q.y + 7 / q.ech)] };
        champ.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') plume(true); else if (e.key === 'Escape') plume(false); };
        champ.onblur = () => plume(true);
        ms.appendChild(champ); champ.focus();
    }
    /** Referme le champ ouvert, en gardant ce qui y est écrit — ou non. */
    function plume(garde) {
        if (!champ) return;
        const c = champ, t = c.value.trim(); champ = null;
        c.onblur = null; c.remove();
        if (!garde || !t || encre().length >= TRAITS_MAX) return;
        retenir(); const trait = { ...c.trait, t }; encre().push(trait); poserLe(trait); fait();
    }

    // ── LES BOUTONS ───────────────────────────────────────────────────────────
    const boutons = () => `<button type="button" class="ms-btn" data-encre="crayon" aria-pressed="${!!outil}" aria-label="Écrire sur la page">✏️<span class="ms-court"> Écrire</span></button>
        <button type="button" class="ms-btn" data-encre="feuille" aria-pressed="${ouverte}" aria-label="Brouillon">📝<span class="ms-court"> Brouillon</span></button>`;
    const outils = () => {
        if (!outil && !ouverte) return '';
        const a = outil || 'crayon', b = (k, dedans, nom, on) => `<button type="button" class="ms-outil" data-encre="${k}" title="${nom}" aria-label="${nom}"${on === undefined ? '' : ` aria-pressed="${on}"`}`;
        const ici = encre().some(t => (t.s === 'B') === ouverte);
        return `<div class="ms-encrier" role="group" aria-label="Le crayon">${COULEURS.map(([f, nom], i) => b('c' + i, '', `Crayon ${nom}`, a === 'crayon' && couleur === i) + `><i style="background:${f}"></i></button>`).join('')}${
            b('texte', '', 'Écrire au clavier : touchez l\'endroit', a === 'texte').replace('touchez', 'touche')}>Aa</button>${
            b('gomme', '', 'Gomme', a === 'gomme')}>${GOMME}</button>${
            b('retour', '', 'Annuler')}${retours.length ? '' : ' disabled'}>↶</button>${
            b('vider', '', ouverte ? 'Effacer tout le brouillon' : 'Effacer tout ce qui est écrit sur la page')}${ici ? '' : ' disabled'}>🗑</button></div>`;
    };
    /** Pose ou retire la feuille à carreaux, sous la page. */
    function feuille() {
        const plan = ms.querySelector('.ms-plan'), la = plan.querySelector('.ms-feuille');
        if (!ouverte) { if (la) la.remove(); return; }
        if (la) return;
        plan.insertAdjacentHTML('beforeend', `<section class="ms-feuille" aria-label="Brouillon"><header><span>Brouillon</span><button type="button" data-encre="feuille" aria-label="Fermer le brouillon">✕</button></header>
            <div class="ms-carreaux"><svg xmlns="${NS}"></svg></div></section>`);
    }
    function surClic(e) {
        const b = e.target.closest('[data-encre]');
        if (!b) return !!outil && !!e.target.closest('.ms-page') && !e.target.closest('[data-gomme]');
        const k = b.dataset.encre;
        plume(true);
        if (k === 'crayon') outil = outil ? '' : 'crayon';
        else if (k === 'feuille') { ouverte = !ouverte; feuille(); }
        else if (/^c\d$/.test(k)) { outil = 'crayon'; couleur = +k[1]; }
        else if (k === 'texte' || k === 'gomme') outil = k;
        else if (k === 'retour' && retours.length) { o.lire().encre = retours.pop(); o.garder(); }
        else if (k === 'vider') { retenir(); o.lire().encre = encre().filter(t => (t.s === 'B') !== ouverte); o.garder(); }
        if (!dite && outil && o.auDoigt()) { dite = true; o.dire('Un doigt écrit, deux doigts font défiler la page.'); }
        if (outil || ouverte) o.prendre();
        peindre(); o.redire();
        return true;
    }

    return {
        surPointeur, surClic, boutons, outils, feuille,
        /** La page vient d'être refaite : la feuille et l'encre reprennent leur place. */
        peindre: () => { feuille(); peindre(); },
        annuler: () => { if (!retours.length) return false; o.lire().encre = retours.pop(); o.garder(); peindre(); o.redire(); return true; },
        /** Une autre page : crayon posé, brouillon fermé, rien à annuler. */
        neuve: () => { plume(false); outil = ''; ouverte = false; retours = []; geste = null; },
        arreter: () => { window.removeEventListener('pointermove', surMouvement); window.removeEventListener('pointerup', surLever); window.removeEventListener('pointercancel', surLever); }
    };
}
