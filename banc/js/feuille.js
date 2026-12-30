// UNE FEUILLE OÙ L'ON ÉCRIT : la page du livre, le brouillon, la remarque à la main. Les trois sont le même objet.
//
// LES TRAITS SONT DES NOMBRES, PAS DES POINTS D'ÉCRAN : x et y en dix-millièmes de la largeur de la page. On les retrouve donc au bon
// endroit sur la liseuse, sur l'ordinateur, et dans le rapport.
//
// SUR UNE ENCRE ÉLECTRONIQUE, TOUT CE QUI SE REDESSINE CLIGNOTE. Le trait se pose donc morceau par morceau, sans jamais effacer ce qui est
// déjà là, et le lever du stylet ne redessine rien : ce qu'on a vu s'écrire est exactement ce qui reste.
import { touche } from './noyau.js';

const U = 10000, LONG = 1.6, dpr = () => Math.min(3, window.devicePixelRatio || 1);
export const ENCRES = { noir: '#000', bleu: '#0b3fd6', rouge: '#d1121b', claude: '#d1121b' };
export const TRAITS = { fin: 26, moyen: 48, gros: 110 };
/** LE STYLET SE FAIT CONNAÎTRE TOUT SEUL. Dès qu'il a touché l'écran une fois, le doigt cesse d'écrire et sert à tourner la page : la main posée sur la liseuse ne laisse plus de marque. */
let stylet = false; try { stylet = localStorage.getItem('banc-stylet') === '1'; } catch (e) { /* sans mémoire, il se fera connaître à nouveau */ }
const voirStylet = () => { if (stylet) return; stylet = true; try { localStorage.setItem('banc-stylet', '1'); } catch (e) { /* rien */ } };

/** L'encre « Pour Claude » est rouge, épaisse, bordée de blanc : sur une liseuse le rouge pâlit, et sur un décor chargé il se perd. */
const HALO = 70, grosseur = (o) => o.encre === 'claude' ? Math.max(64, TRAITS[o.trait]) : TRAITS[o.trait];
export function tracer(c, traits, ech, dx = 0, dy = 0) { const b = traits.filter(t => t.c === 'claude'); if (b.length) poserEncre(c, b, ech, dx, dy, true); poserEncre(c, traits, ech, dx, dy, false); }
function poserEncre(c, traits, ech, dx, dy, bord) {
    c.lineCap = c.lineJoin = 'round';
    for (const t of traits) { const p = t.p, k = ech / U; c.strokeStyle = c.fillStyle = bord ? '#fff' : ENCRES[t.c] || '#000'; c.lineWidth = Math.max(1, (t.e + (bord ? HALO : 0)) * k); c.beginPath(); if (p.length === 2) { c.arc(p[0] * k + dx, p[1] * k + dy, c.lineWidth / 2, 0, 7); c.fill(); continue; } c.moveTo(p[0] * k + dx, p[1] * k + dy); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * k + dx, p[i + 1] * k + dy); c.stroke(); }
}

/** Une épingle : un rond plein et son numéro, de la même taille à l'écran quel que soit l'agrandissement. */
export function piquer(c, epingles, ech, dx, dy, r) {
    c.textAlign = 'center'; c.textBaseline = 'middle'; for (const e of epingles) { const x = e.x * ech / U + dx, y = e.y * ech / U + dy; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = ENCRES.claude; c.fill(); c.lineWidth = r * .2; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(x, y, r * 1.16, 0, 7); c.lineWidth = r * .12; c.strokeStyle = '#000'; c.stroke(); c.fillStyle = '#fff'; c.font = `800 ${r * (e.k > 9 ? 1.05 : 1.3)}px Outfit, sans-serif`; c.fillText(e.k, x, y + r * .07); } c.textAlign = 'start'; c.textBaseline = 'alphabetic';
}

/**
 * @param {HTMLElement} boite le cadre où la feuille s'installe (elle le remplit)
 * @param {{ outil: () => { nom: string, encre: string, trait: string }, change: (traits: object[]) => void, tourner?: (sens: number) => void, piquer?: (x: number, y: number, ratio: number) => void, toucher?: (epingle: object) => void }} o
 *   piquer : l'outil « épingle » s'est posé là ; toucher : le doigt, ou l'épingle, est tombé sur une épingle déjà posée
 */
export function faireFeuille(boite, o) {
    const fond = document.createElement('canvas'), encre = document.createElement('canvas'); fond.className = 'f-fond'; encre.className = 'f-encre'; boite.classList.add('feuille'); boite.append(fond, encre);
    const cf = fond.getContext('2d'), ce = encre.getContext('2d');
    let W = 0, H = 0, traits = [], img = null, ratio = 1.4, vue = { z: 1, x: 0, y: 0 }, L = 0, faits = [], blanche = true, geste = null, doigts = new Map(), dernierStylet = 0, dessous = [], epingles = [];
    /** L'AUTRE CALQUE ET LES ÉPINGLES SONT PEINTS AVEC LA PAGE, dessous : la gomme ne les atteint pas, et écrire ne les redessine jamais. */
    const surUne = (q) => { const r = 24 / fen().l * U; return epingles.find(e => Math.hypot(e.x - q[0], e.y - q[1]) <= r); };
    const fen = () => ({ x: vue.x, y: vue.y, l: L * vue.z });
    /** La page entière tient dans le cadre ; une feuille blanche en prend toute la place. */
    function cadrer() { L = blanche ? W : Math.min(W, H / ratio); vue = { z: 1, x: (W - L) / 2, y: blanche ? 0 : (H - L * ratio) / 2 }; }
    /** Le brouillon est plus long que son cadre : au doigt, on le remonte. */
    function borner() { const l = L * vue.z, h = blanche ? Math.max(H * vue.z, l * LONG) : l * ratio; vue.x = l <= W ? (W - l) / 2 : Math.max(W - l, Math.min(0, vue.x)); vue.y = h <= H ? (H - h) / 2 : Math.max(H - h, Math.min(0, vue.y)); }
    function peindreFond() { const d = dpr(), f = fen(); cf.setTransform(1, 0, 0, 1, 0, 0); cf.fillStyle = '#fff'; cf.fillRect(0, 0, fond.width, fond.height); if (img && !blanche) { cf.imageSmoothingQuality = 'high'; cf.drawImage(img, f.x * d, f.y * d, f.l * d, f.l * ratio * d); cf.strokeStyle = '#000'; cf.lineWidth = Math.max(1, Math.round(d)); cf.strokeRect(f.x * d, f.y * d, f.l * d, f.l * ratio * d); if (dessous.length) tracer(cf, dessous, f.l * d, f.x * d, f.y * d); piquer(cf, epingles, f.l * d, f.x * d, f.y * d, 14 * d); } }
    function peindreEncre() { const d = dpr(), f = fen(); ce.setTransform(1, 0, 0, 1, 0, 0); ce.clearRect(0, 0, encre.width, encre.height); tracer(ce, traits, f.l * d, f.x * d, f.y * d); }
    function peindre() { peindreFond(); peindreEncre(); }
    function taille() { const r = boite.getBoundingClientRect(), d = dpr(); if (!r.width || !r.height || (r.width === W && r.height === H)) return; W = r.width; H = r.height; for (const c of [fond, encre]) { c.width = Math.round(W * d); c.height = Math.round(H * d); } cadrer(); peindre(); if (o.taille) o.taille(); }
    const ro = window.ResizeObserver ? new ResizeObserver(taille) : null; if (ro) ro.observe(boite); else window.addEventListener('resize', taille);

    const ici = (e) => { const r = encre.getBoundingClientRect(), f = fen(); return [Math.round((e.clientX - r.left - f.x) / f.l * U), Math.round((e.clientY - r.top - f.y) / f.l * U)]; };
    const garder = () => o.change(traits);
    function gommer(q) { const r = 14 / fen().l * U, g = traits.filter(t => touche(t.p, q[0], q[1], r + t.e / 2)); if (!g.length) return; geste.enleves.push(...g.map(t => [traits.indexOf(t), t])); traits = traits.filter(t => !g.includes(t)); peindreEncre(); }
    function abandonner() { if (geste && geste.trait) peindreEncre(); geste = null; }
    function bas(e) {
        if (e.pointerType === 'mouse' && e.button > 0) return; if (e.pointerType === 'pen') { voirStylet(); dernierStylet = Date.now(); } e.preventDefault();
        try { encre.setPointerCapture(e.pointerId); } catch (x) { /* un pointeur déjà levé */ }
        if (e.pointerType === 'touch') { if (Date.now() - dernierStylet < 900) return; doigts.set(e.pointerId, [e.clientX, e.clientY]); if (doigts.size === 2) { abandonner(); const [a, b] = [...doigts.values()]; geste = { pince: true, d: Math.hypot(a[0] - b[0], a[1] - b[1]), cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, v: { ...vue } }; return; } if (doigts.size > 2) return; }
        const t = o.outil(), nom = e.pointerType === 'touch' && stylet ? 'main' : (e.buttons & 32) || e.button === 5 ? 'gomme' : t.nom, q = ici(e);
        if (nom === 'main') { geste = { id: e.pointerId, main: true, X: e.clientX, Y: e.clientY, v: { ...vue } }; return; }
        if (nom === 'epingle') { geste = { id: e.pointerId, epingle: true }; return; }
        if (nom === 'gomme') { geste = { id: e.pointerId, gomme: true, enleves: [] }; gommer(q); return; }
        const tr = { c: t.encre, e: grosseur(t), p: q }; geste = { id: e.pointerId, trait: tr, der: q }; const d = dpr(), f = fen(); tracer(ce, [tr], f.l * d, f.x * d, f.y * d);
    }
    function bouge(e) {
        if (doigts.has(e.pointerId)) doigts.set(e.pointerId, [e.clientX, e.clientY]); if (!geste) return; if (e.pointerType === 'pen') dernierStylet = Date.now();
        if (geste.pince) { if (doigts.size < 2) return; const [a, b] = [...doigts.values()], r = encre.getBoundingClientRect(), z = Math.max(1, Math.min(6, geste.v.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / geste.d)), k = z / geste.v.z, cx = (a[0] + b[0]) / 2 - r.left, cy = (a[1] + b[1]) / 2 - r.top; vue = { z, x: cx - (geste.cx - r.left - geste.v.x) * k, y: cy - (geste.cy - r.top - geste.v.y) * k }; borner(); demander(); return; }
        if (geste.id !== e.pointerId) return;
        if (geste.main) { if (vue.z > 1 || blanche) { vue.x = geste.v.x + e.clientX - geste.X; vue.y = geste.v.y + e.clientY - geste.Y; borner(); demander(); } return; }
        const L2 = e.getCoalescedEvents ? e.getCoalescedEvents() : [], M = L2.length ? L2 : [e];
        if (geste.gomme) { for (const m of M) gommer(ici(m)); return; }
        const f = fen(), d = dpr(), k = f.l * d / U, p = geste.trait.p; ce.strokeStyle = ENCRES[geste.trait.c]; ce.lineWidth = Math.max(1, geste.trait.e * k); ce.lineCap = ce.lineJoin = 'round'; ce.beginPath(); ce.moveTo(geste.der[0] * k + f.x * d, geste.der[1] * k + f.y * d); let n = 0; 
        for (const m of M) { const q = ici(m); if (Math.hypot(q[0] - geste.der[0], q[1] - geste.der[1]) * k < .7) continue; p.push(q[0], q[1]); geste.der = q; ce.lineTo(q[0] * k + f.x * d, q[1] * k + f.y * d); n++; } if (!n) return; ce.stroke();
        // Le bord blanc se glisse SOUS l'encre déjà là : posé dessus, il mangerait le trait qu'on croise.
        if (geste.trait.c === 'claude') { ce.globalCompositeOperation = 'destination-over'; ce.strokeStyle = '#fff'; ce.lineWidth = (geste.trait.e + HALO) * k; ce.stroke(); ce.globalCompositeOperation = 'source-over'; }
    }
    function haut(e) {
        doigts.delete(e.pointerId); if (e.pointerType === 'pen') dernierStylet = Date.now(); if (!geste) return; const g = geste;
        if (g.pince) { if (!doigts.size) { geste = null; if (o.zoom) o.zoom(vue.z); } return; } if (g.id !== e.pointerId) return; geste = null;
        if (e.type === 'pointercancel') { if (g.trait) peindreEncre(); return; }
        if (g.epingle) { const q = ici(e), deja = surUne(q); if (deja) o.toucher(deja); else if (q[0] >= 0 && q[0] <= U && q[1] >= 0 && q[1] <= U * ratio) o.piquer(q[0], q[1], ratio); return; }
        if (g.main) { const dx = e.clientX - g.X, dy = e.clientY - g.Y; if (o.toucher && Math.hypot(dx, dy) < 10) { const q = surUne(ici(e)); if (q) { o.toucher(q); return; } } if (vue.z === 1 && o.tourner && Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy)) o.tourner(dx < 0 ? 1 : -1); return; }
        if (g.gomme) { if (g.enleves.length) { faits.push({ enleves: g.enleves }); garder(); } return; }
        traits.push(g.trait); faits.push({ pose: g.trait }); garder();
    }
    let prevu = 0; const demander = () => { if (!prevu) prevu = requestAnimationFrame(() => { prevu = 0; peindre(); }); };
    encre.addEventListener('pointerdown', bas); encre.addEventListener('pointermove', bouge); encre.addEventListener('pointerup', haut); encre.addEventListener('pointercancel', haut); encre.addEventListener('contextmenu', e => e.preventDefault());
    encre.addEventListener('wheel', e => { e.preventDefault(); if (!e.ctrlKey && vue.z === 1 && !blanche) return; const r = encre.getBoundingClientRect(); if (e.ctrlKey) zoomer(vue.z * Math.exp(-e.deltaY / 200), e.clientX - r.left, e.clientY - r.top); else { vue.x -= e.deltaX; vue.y -= e.deltaY; borner(); demander(); } }, { passive: false });
    function zoomer(z, cx = W / 2, cy = H / 2) { z = Math.max(1, Math.min(6, z)); const k = z / vue.z; vue = { z, x: cx - (cx - vue.x) * k, y: cy - (cy - vue.y) * k }; borner(); peindre(); if (o.zoom) o.zoom(z); }
    taille();
    return {
        /** Poser une page : son image, ses proportions, ses traits. Sans image, la feuille est blanche. */
        poser(im, t, garderVue, autre = [], ep = []) { img = im; dessous = autre; epingles = ep; blanche = !im; if (im) ratio = im.height / im.width; traits = t || []; faits = []; geste = null; if (!garderVue) cadrer(); else borner(); peindre(); },
        /** Changer de calque, ou d'épingles, sans toucher à la page. */
        calque(t, autre, ep) { if (t !== traits) faits = []; traits = t; dessous = autre; epingles = ep; geste = null; peindre(); },
        /** La même page, plus nette : ni les traits ni la vue ne bougent. */
        affiner(im) { img = im; peindreFond(); },
        traits: () => traits, zoom: () => vue.z, zoomer, taille, largeur: () => W, hauteurDePage: () => H, peutAnnuler: () => faits.length > 0,
        annuler() { const f = faits.pop(); if (!f) return false; if (f.pose) traits = traits.filter(t => t !== f.pose); else if (f.enleves) for (const [i, t] of f.enleves.reverse()) traits.splice(Math.min(i, traits.length), 0, t); peindreEncre(); garder(); return true; },
        effacer() { if (!traits.length) return; faits.push({ enleves: traits.map((t, i) => [i, t]).reverse() }); traits = []; peindreEncre(); garder(); },
        oter() { if (ro) ro.disconnect(); else window.removeEventListener('resize', taille); },
    };
}
