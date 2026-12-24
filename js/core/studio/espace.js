// LE STUDIO SCRATCH — l'espace où l'on assemble les blocs.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY : « que l'on puisse bien serrer les blocs ». Trois choses le font :
//   · la pièce tenue suit le doigt là où on l'a prise, sans sauter ;
//   · son OMBRE se glisse dans la pile avant qu'on lâche : on voit où elle ira,
//     la bouche s'ouvre, un « répéter » vide enveloppe déjà la suite ;
//   · une fois lâchée, le modèle est redessiné en entier : l'écart entre deux
//     blocs est nul par construction, il n'y a pas de position à arrondir.
//
// LES GESTES SONT CEUX DE SCRATCH : prendre un bloc emporte ceux du dessous ;
// lâcher sur la palette jette ; le fond se tire ; la molette défile, Ctrl +
// molette zoome ; clic droit ou appui long ouvre le menu.
//
// L'ANNULATION GARDE DES ÉTATS, pas des gestes : un projet est du texte, en
// garder soixante copies coûte moins cher que de savoir défaire vingt actions.

import { BLOCS, estChapeau, estReponse, estFin, aUneBouche } from './blocs.js';
import { mesure, pile, rendrePile, rendre, hauteur } from './dessin.js';
import { copier, parcourir, neufId } from './projet.js';

const RAYON = 48, RAYON_TENU = 68, RETOURS = 60;
export const ZOOM = { min: .35, max: 1.6, depart: .72 };

/**
 * @param {object} o
 * @param {SVGSVGElement} o.svg     l'espace
 * @param {HTMLElement}   o.voile   au-dessus de tout : la pièce tenue y est dessinée
 * @param {() => object}  o.objet   le lutin (ou la scène) dont on voit les scripts
 * @param {(t:string) => number} o.mesurer
 * @param {(menu, v, b, k) => string} o.nomDe   le texte d'une valeur de menu
 * @param {(x:number, y:number) => boolean} o.surLaPalette  ce point jette-t-il ?
 */
export function creerEspace(o) {
    const { svg, voile } = o;
    let vue = { x: 30, y: 30, z: ZOOM.depart }, ctx = null, tenue = null, avant = [], apres = [], pince = null, presse = null, tournent = new Set();
    const doigts = new Map();
    const scripts = () => o.objet().scripts;
    const contexte = () => ({ objet: o.objet(), mesurer: o.mesurer, mesurerNu: o.mesurerNu, nomDe: o.nomDe, boites: new Map(), sites: [], apercu: tenue && tenue.cible && tenue.cible.genre === 'suite' ? { liste: tenue.cible.liste, index: tenue.cible.index, bloc: tenue.blocs[0], enveloppe: tenue.cible.enveloppe } : null });

    // ── DESSINER ─────────────────────────────────────────────────────────────
    svg.innerHTML = '<defs><pattern id="st-grain" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M14 16h4M16 14v4" stroke="#d5dbe6" stroke-width="1.6"/></pattern></defs><rect class="st-plan" width="100%" height="100%" fill="url(#st-grain)"/><g class="st-scripts"></g>';
    const plan = svg.querySelector('.st-plan'), couche = svg.querySelector('.st-scripts'), grain = svg.querySelector('#st-grain');
    function placer() {
        couche.setAttribute('transform', `translate(${vue.x} ${vue.y}) scale(${vue.z})`);
        grain.setAttribute('patternTransform', `translate(${vue.x} ${vue.y}) scale(${vue.z})`);
    }
    function dessiner() {
        ctx = contexte();
        couche.innerHTML = scripts().map((s, i) => {
            const l = pile(s.blocs, ctx), tete = s.blocs[0];
            // EN TÊTE D'UNE PILE : on peut y poser le bas de ce qu'on tient, sauf si elle a un chapeau.
            if (tete && !estChapeau(tete.op) && !estReponse(tete.op)) ctx.sites.push({ genre: 'suite', liste: s.blocs, index: 0, x: s.x, y: s.y, tete: s });
            // L'ombre en tête pousse vers le HAUT : la pile, elle, ne bouge pas.
            const dy = l[0] && l[0].ombre ? (ctx.apercu.enveloppe ? -l[0].haut : -l[0].h) : 0, dx = l[0] && l[0].ombre && ctx.apercu.enveloppe ? -16 : 0;
            return `<g class="st-script${tournent.has(tete && tete.id) ? ' st-tourne' : ''}" data-s="${i}">${rendrePile(l, s.x + dx, s.y + dy, s.x + dx, s.y + dy, ctx, s.blocs)}</g>`;
        }).join('');
        allumerCase();
        placer();
    }
    function allumerCase() {
        couche.querySelectorAll('.st-visee').forEach(x => x.remove());
        const c = tenue && tenue.cible;
        if (!c || c.genre !== 'case') return;
        const e = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        e.setAttribute('class', 'st-visee'); e.setAttribute('x', c.x - 3); e.setAttribute('y', c.y - c.h / 2 - 3); e.setAttribute('width', c.w + 6); e.setAttribute('height', c.h + 6); e.setAttribute('rx', (c.h + 6) / 2);
        couche.appendChild(e);
    }
    const auPlan = (cx, cy) => { const r = svg.getBoundingClientRect(); return { x: (cx - r.left - vue.x) / vue.z, y: (cy - r.top - vue.y) / vue.z }; };

    // ── TROUVER UN BLOC ───────────────────────────────────────────────────────
    /** Où est ce bloc : sa liste et son rang, ou la case qui le porte. */
    function trouver(id) {
        const dans = (liste, script) => {
            for (let i = 0; i < liste.length; i++) {
                const b = liste[i];
                if (b.id === id) return { b, liste, i, script };
                for (const [k, x] of Object.entries(b.a || {})) if (x && x.op) { if (x.id === id) return { b: x, porteur: b, k, script }; const r = dans([x], script); if (r) return r; }
                for (const l of [b.d, b.e]) if (l) { const r = dans(l, script); if (r) return r; }
            }
            return null;
        };
        for (const s of scripts()) { const r = dans(s.blocs, s); if (r) return r; }
        return null;
    }

    // ── ANNULER ───────────────────────────────────────────────────────────────
    // LES BLOCS FABRIQUÉS EN FONT PARTIE : annuler « Créer un bloc » ne doit pas laisser
    // dans la palette un bloc sans définition.
    const etat = (ob = o.objet()) => JSON.stringify([ob.scripts, ob.procs]);
    const remettre = (ob, e) => { [ob.scripts, ob.procs] = JSON.parse(e); };
    function retenir(e = etat()) { avant.push([o.objet().id, e]); if (avant.length > RETOURS) avant.shift(); apres = []; }
    function remonter(de, vers) {
        while (de.length) {
            const [id, e] = de.pop(), ob = o.parId(id);
            if (!ob) continue;
            vers.push([id, etat(ob)]); remettre(ob, e);
            if (ob !== o.objet()) o.montrer(ob);
            dessiner(); o.change(); return true;
        }
        return false;
    }
    const change = () => { dessiner(); o.change(); };

    // ── PRENDRE, TENIR, LÂCHER ───────────────────────────────────────────────
    /** Détache un bloc (et sa suite, sauf `seul`) du modèle. Un trou de case reprend sa valeur d'avant. */
    function detacher(id, seul = false) {
        const r = trouver(id); if (!r) return null;
        if (r.porteur) { const v = (r.porteur.o || {})[r.k]; if (v === undefined) { const d = BLOCS[r.porteur.op].args[r.k]; if (d && d[0] !== 'b') r.porteur.a[r.k] = d[1]; else if (!d) r.porteur.a[r.k] = ''; else delete r.porteur.a[r.k]; } else r.porteur.a[r.k] = v; return [r.b]; }
        const l = seul ? r.liste.splice(r.i, 1) : r.liste.splice(r.i);
        const ob = o.objet(); ob.scripts = ob.scripts.filter(s => s.blocs.length);
        return l;
    }
    /** On tient ces blocs : (dx, dy) est l'endroit où le doigt les a pris, en unités de bloc. */
    function tenir(blocs, dx, dy, e, neuf = false, etatAvant = etat()) {
        tenue = { blocs, dx, dy, neuf, cible: null, avant: etatAvant, id: e.pointerId, reponse: estReponse(blocs[0].op) };
        const c = { ...contexte(), apercu: null }, l = pile(blocs, c);
        tenue.h = hauteur(l); tenue.haut = l[0].haut; tenue.hr = l[0].h;
        voile.innerHTML = `<svg class="st-tenue" width="10" height="10" style="overflow:visible;position:absolute"><g transform="scale(${vue.z})">${rendrePile(l, 0, 0, 0, 0, { ...c, boites: null, sites: null }, null)}</g></svg>`;
        voile.hidden = false; svg.classList.add('st-porte');
        dessiner(); bouger(e);
    }
    function bouger(e) {
        const t = tenue, R0 = voile.getBoundingClientRect(), s = voile.firstElementChild;
        s.style.left = `${e.clientX - R0.left - t.dx * vue.z}px`; s.style.top = `${e.clientY - R0.top - t.dy * vue.z}px`;
        const jette = o.surLaPalette(e.clientX, e.clientY); s.classList.toggle('st-jete', jette);
        const p = auPlan(e.clientX, e.clientY), x = p.x - t.dx, y = p.y - t.dy, c = jette ? null : viser(x, y, p), a = t.cible;
        t.x = x; t.y = y;
        if ((c && a && c.genre === a.genre && c.liste === a.liste && c.index === a.index && c.bloc === a.bloc && c.k === a.k && !!c.enveloppe === !!a.enveloppe) || (!c && !a)) return;
        t.cible = c; dessiner();
        // LES CROCHETS SE LISENT SANS L'OMBRE : sinon elle déplacerait ce qu'on vise, et l'accroche tremblerait.
    }
    /** L'accroche la plus proche de la pièce tenue, ou rien. */
    function viser(x, y, doigt) {
        const t = tenue, op = t.blocs[0].op; let mieux = null, d0 = Infinity;
        const essayer = (s, d, plus = {}) => { const tenu = t.cible && s.liste === t.cible.liste && s.index === t.cible.index && s.k === t.cible.k && s.bloc === t.cible.bloc; const rayon = tenu ? RAYON_TENU : RAYON; if (d < rayon && d - (tenu ? 14 : 0) < d0) { d0 = d - (tenu ? 14 : 0); mieux = { ...s, ...plus }; } };
        const sites = (t.sites ||= sitesSansOmbre());
        if (t.reponse) {
            const hexa = BLOCS[op].forme === 'hexa';
            for (const s of sites) if (s.genre === 'case' && (s.type === 'b') <= hexa && (s.type !== 'b' || hexa) && !t.blocs.includes(s.bloc)) {
                const dedans = doigt.x > s.x && doigt.x < s.x + s.w && Math.abs(doigt.y - s.y) < s.h / 2;
                essayer(s, dedans ? s.h / 100 : Math.hypot(x - s.x, y + t.hr / 2 - s.y));
            }
            return mieux;
        }
        const dernier = t.blocs[t.blocs.length - 1], fin = estFin(dernier.op), chapeau = estChapeau(op), avaleur = t.blocs.length === 1 && aUneBouche(op) && !t.blocs[0].d.length;
        for (const s of sites) {
            if (s.genre !== 'suite') continue;
            const reste = s.liste.length - s.index;
            if (s.tete) {
                if (avaleur) essayer(s, Math.hypot(x + 16 - s.x, y + t.haut - s.y), { enveloppe: true });
                if (!fin) essayer(s, Math.hypot(x - s.x, y + t.h - s.y));
                continue;
            }
            if (chapeau || (reste && fin && !avaleur)) continue;
            essayer(s, Math.hypot(x - s.x, y - s.y), { enveloppe: avaleur && reste > 0 });
        }
        return mieux;
    }
    function sitesSansOmbre() { const c = { ...contexte(), apercu: null }; for (const s of scripts()) { const t = s.blocs[0]; rendrePile(pile(s.blocs, c), s.x, s.y, s.x, s.y, c, s.blocs); if (t && !estChapeau(t.op) && !estReponse(t.op)) c.sites.push({ genre: 'suite', liste: s.blocs, index: 0, x: s.x, y: s.y, tete: s }); } return c.sites; }

    function lacher(e, garder = true) {
        const t = tenue; tenue = null;
        voile.hidden = true; voile.innerHTML = ''; svg.classList.remove('st-porte');
        const ob = o.objet(), vers = garder ? o.surUneCarte(e.clientX, e.clientY) : null;
        // LÂCHÉ SUR LA CARTE D'UN AUTRE LUTIN : il en reçoit une copie, l'original reste où il était — comme dans Scratch.
        if (vers) { if (!t.neuf) remettre(ob, t.avant); o.copierVers(vers, t.blocs); change(); return; }
        const jette = !garder || o.surLaPalette(e.clientX, e.clientY);
        if (jette && !t.neuf && o.refuse(t.blocs)) { remettre(ob, t.avant); change(); return; }
        if (jette) { if (!t.neuf) retenir(t.avant); change(); return; }
        const c = t.cible;
        if (!c) ob.scripts.push({ x: Math.round(t.x), y: Math.round(t.y), blocs: t.blocs });
        else if (c.genre === 'case') poserDansLaCase(c, t.blocs[0]);
        else {
            const reste = c.liste.splice(c.index);
            if (c.tete) { if (c.enveloppe) { c.tete.x -= 16; c.tete.y -= t.haut; } else c.tete.y -= t.h; }
            if (c.enveloppe) { t.blocs[0].d = reste; c.liste.push(...t.blocs); } else c.liste.push(...t.blocs, ...reste);
        }
        retenir(t.avant); change();
    }
    function poserDansLaCase(c, b) {
        const la = (c.bloc.a ||= {})[c.k];
        if (la && la.op) { const B = ctx.boites.get(la.id) || c; o.objet().scripts.push({ x: Math.round(B.x + B.w + 30), y: Math.round(B.y + 26), blocs: [la] }); } else (c.bloc.o ||= {})[c.k] = la ?? '';
        c.bloc.a[c.k] = b;
    }

    // ── LES POINTEURS ─────────────────────────────────────────────────────────
    function surBas(e) {
        if (tenue) return;
        doigts.set(e.pointerId, [e.clientX, e.clientY]);
        if (doigts.size === 2) { const [a, b] = [...doigts.values()]; annulerAppui(); presse = null; pince = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: vue.z, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; return; }
        o.fermer();
        if (e.button === 2) return;
        const g = e.target.closest('[data-b]'), param = e.target.closest('[data-param]'), cas = e.target.closest('.st-case');
        presse = { id: e.pointerId, x: e.clientX, y: e.clientY, bloc: g && g.dataset.b, cas: cas && { el: cas, k: cas.dataset.case, g: cas.dataset.g }, param: param && { nom: param.dataset.param, p: param.dataset.genre, el: param }, vx: vue.x, vy: vue.y };
        if (e.pointerType === 'touch') presse.long = setTimeout(() => { if (presse && !presse.parti) { const p = presse; presse = null; o.menu(p.bloc, p.x, p.y); } }, 550);
        try { svg.setPointerCapture(e.pointerId); } catch (x) { /* pointeur déjà levé */ }
        e.preventDefault();
    }
    const annulerAppui = () => { if (presse && presse.long) clearTimeout(presse.long); };
    function surBouge(e) {
        if (doigts.has(e.pointerId)) doigts.set(e.pointerId, [e.clientX, e.clientY]);
        if (tenue) { if (e.pointerId === tenue.id) bouger(e); return; }
        if (pince && doigts.size === 2) {
            const [a, b] = [...doigts.values()], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
            vue.x += x - pince.x; vue.y += y - pince.y; pince.x = x; pince.y = y;
            zoomer(pince.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pince.d, x, y); return;
        }
        if (!presse || e.pointerId !== presse.id) return;
        const dx = e.clientX - presse.x, dy = e.clientY - presse.y;
        if (!presse.parti && Math.hypot(dx, dy) < (e.pointerType === 'touch' ? 7 : 4)) return;
        presse.parti = true; annulerAppui();
        if (!presse.bloc) { vue.x = presse.vx + dx; vue.y = presse.vy + dy; placer(); return; }
        const p = auPlan(presse.x, presse.y), q = presse; presse = null;
        if (q.param) {
            const r = q.param.el.getBoundingClientRect(), z = auPlan(r.left, r.top);
            tenir([{ id: neufId(), op: q.param.p === 'b' ? 'paramB' : 'param', c: { V: q.param.nom } }], p.x - z.x, p.y - z.y, e, true); return;
        }
        const B = ctx.boites.get(q.bloc), av = etat(), l = detacher(q.bloc, e.ctrlKey || e.metaKey);
        if (l) tenir(l, p.x - B.x, p.y - B.y, e, false, av);
    }
    function surHaut(e) {
        doigts.delete(e.pointerId); if (doigts.size < 2) pince = null;
        if (tenue) { if (e.pointerId === tenue.id) lacher(e, e.type !== 'pointercancel' || !tenue.neuf); return; }
        if (!presse || e.pointerId !== presse.id) return;
        annulerAppui(); const p = presse; presse = null;
        if (p.parti || e.type === 'pointercancel') return;
        if (p.cas && p.cas.g !== 'b') o.editer(trouver(p.bloc).b, p.cas.k, p.cas.g, p.cas.el);
        else if (p.bloc && !p.param) o.clic(trouver(p.bloc), p.x, p.y);
    }
    svg.addEventListener('pointerdown', surBas);
    window.addEventListener('pointermove', surBouge); window.addEventListener('pointerup', surHaut); window.addEventListener('pointercancel', surHaut);
    svg.addEventListener('contextmenu', (e) => { e.preventDefault(); annulerAppui(); presse = null; if (tenue) return; const g = e.target.closest('[data-b]'); o.menu(g && g.dataset.b, e.clientX, e.clientY); });
    svg.addEventListener('wheel', (e) => { e.preventDefault(); if (tenue) return; o.fermer(); if (e.ctrlKey || e.metaKey) zoomer(vue.z * Math.exp(-e.deltaY * .0022), e.clientX, e.clientY); else { const k = e.deltaMode === 1 ? 24 : 1; vue.x -= (e.shiftKey ? e.deltaY : e.deltaX) * k; vue.y -= (e.shiftKey ? 0 : e.deltaY) * k; placer(); } }, { passive: false });

    function zoomer(z, cx, cy) {
        const r = svg.getBoundingClientRect(), x = (cx ?? r.left + r.width / 2) - r.left, y = (cy ?? r.top + r.height / 2) - r.top, n = Math.max(ZOOM.min, Math.min(ZOOM.max, z));
        vue.x = x - (x - vue.x) * n / vue.z; vue.y = y - (y - vue.y) * n / vue.z; vue.z = n; placer(); o.fermer();
    }
    /** Montre tout ce qui est écrit : au début, et quand on se perd. */
    function cadrer(z = vue.z) {
        const l = [...ctx.boites.values()], r = svg.getBoundingClientRect(); vue.z = z;
        if (!l.length) { vue.x = 30; vue.y = 30; } else { vue.x = 34 - Math.min(...l.map(b => b.x)) * z; vue.y = 40 - Math.min(...l.map(b => b.y)) * z; }
        if (r.width) placer();
    }
    function ranger() {
        retenir(); let y = 20; const c = contexte();
        for (const s of scripts()) { const l = pile(s.blocs, c); s.x = 20; s.y = y + (estChapeau(s.blocs[0].op) ? 18 : 0); y = s.y + hauteur(l) + 40; }
        change(); cadrer();
    }
    const compter = (l) => [...parcourir(l)].length;
    return {
        dessiner, placer, etat, zoomer: (k) => zoomer(vue.z * k), taille1: () => { zoomer(ZOOM.depart); cadrer(); }, cadrer, ranger, trouver, retenir, change,
        /** Une pièce tirée de la palette : (dx, dy) en unités de bloc. */
        prendre: (bloc, dx, dy, e) => tenir([bloc], dx, dy, e, true),
        /** Un bloc touché dans la palette, au clavier ou d'un appui : il se pose sous le dernier script vu. */
        ajouter(bloc) {
            retenir();
            const s = scripts()[scripts().length - 1], d = s && s.blocs[s.blocs.length - 1];
            if (estReponse(bloc.op) || estChapeau(bloc.op) || !d || estReponse(d.op) || estFin(d.op)) { this.recevoir(o.objet(), [bloc]); change(); this.montrerLeDernier(); return; } s.blocs.push(bloc);
            change();
        },
        annuler: () => remonter(avant, apres), retablir: () => remonter(apres, avant),
        peut: () => ({ annuler: avant.length > 0, retablir: apres.length > 0 }),
        dupliquer(id) { const r = trouver(id); if (!r) return; retenir(); const B = ctx.boites.get(id); o.objet().scripts.push({ x: B.x + 36, y: B.y + 36, blocs: copier(r.porteur ? [r.b] : r.liste.slice(r.i)) }); change(); },
        coller(blocs) { retenir(); this.recevoir(o.objet(), blocs); change(); this.montrerLeDernier(); },
        /** Le dernier script posé : s'il est hors de vue, l'espace glisse jusqu'à lui. */
        montrerLeDernier() { const s = scripts()[scripts().length - 1], r = svg.getBoundingClientRect(); if (!s || !r.width) return; const x = vue.x + s.x * vue.z, y = vue.y + s.y * vue.z; if (y > r.height - 90 || y < 30) vue.y += r.height * .45 - y; if (x > r.width - 120 || x < 0) vue.x += 34 - x; placer(); },
        /** Des blocs reçus d'ailleurs, posés sous ce qu'il y a déjà. */
        recevoir(ob, blocs) { const c = { ...contexte(), objet: ob }, y = ob.scripts.reduce((m, s) => Math.max(m, s.y + hauteur(pile(s.blocs, c)) + 40), 20); ob.scripts.push({ x: 20, y: Math.round(y) + 20, blocs: copier(blocs) }); },
        copier: (id) => { const r = trouver(id); return r ? copier(r.porteur ? [r.b] : r.liste.slice(r.i)) : null; },
        supprimer(id, seul = true) { retenir(); detacher(id, seul); change(); },
        combien: (id) => { const r = trouver(id); return r ? compter([r.b]) : 0; },
        toutSupprimer() { retenir(); o.objet().scripts = []; change(); },
        /** Les scripts qui tournent brillent. */
        allumer(ids) { if (ids.size === tournent.size && [...ids].every(x => tournent.has(x))) return; tournent = ids; couche.querySelectorAll('.st-script').forEach((g) => { const s = scripts()[+g.dataset.s]; g.classList.toggle('st-tourne', !!s && tournent.has(s.blocs[0].id)); }); },
        boite: (id) => ctx.boites.get(id), vue: () => ({ ...vue }), oublier: () => { avant = []; apres = []; }, tient: () => !!tenue,
        arreter() { annulerAppui(); window.removeEventListener('pointermove', surBouge); window.removeEventListener('pointerup', surHaut); window.removeEventListener('pointercancel', surHaut); }
    };
}
export { mesure, rendre };
