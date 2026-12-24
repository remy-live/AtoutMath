// LE STUDIO SCRATCH — la scène : 480 × 360, l'origine au milieu, comme l'original.
//
// Elle est l'HÔTE de la machine : elle donne la souris et les touches, dit qui
// touche qui, trace au stylo, joue les sons, pose les questions. Tout le reste
// est du dessin sur canevas, sans bibliothèque.
//
// LES CONTACTS SE LISENT SUR LES PIXELS, pas sur des rectangles : un chat dont
// l'oreille frôle une balle la touche, et la même balle dans le vide entre ses
// pattes ne la touche pas. C'est ce qu'un élève voit, donc ce qu'il attend.
//
// PAS DE `ctx.filter` : Safari l'ignorait encore il y a peu, et un iPad aurait
// eu un studio sans effets. Les effets sont calculés, puis gardés en mémoire
// tant qu'ils ne changent pas.

import { dessinDe } from './costumes.js';
import { LARGEUR as L, HAUTEUR as H } from './projet.js';

const NET = 2;                                   // deux points par unité : net sur une tablette
const TOUCHE = { ' ': 'espace', ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite', Spacebar: 'espace' };
export const nomDeTouche = (k) => TOUCHE[k] || (k.length === 1 ? k.toLowerCase() : null);
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rvb = (hex) => { const n = parseInt(String(hex).replace('#', ''), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
/** Teinte, saturation, éclat (0–100) et transparence du stylo → une couleur CSS. */
export function couleurDuStylo(s) { const h = s.h / 100 * 6, S = s.s / 100, V = s.b / 100, f = (n) => { const k = (n + h) % 6; return Math.round(255 * (V - V * S * Math.max(0, Math.min(k, 4 - k, 1)))); }; return `rgba(${f(5)},${f(3)},${f(1)},${(1 - s.a / 100).toFixed(3)})`; }

/** Les effets de Scratch, avec ses formules : pixel, tourbillon, œil de poisson, puis couleur et luminosité. */
function deformer(src, e) {
    const w = src.width, h = src.height, A = src.getContext('2d').getImageData(0, 0, w, h).data, out = toile(w, h), c = out.getContext('2d'), I = c.createImageData(w, h), D = I.data;
    const pix = Math.abs(e.pixel || 0) / 10, tour = -(e.tourbillon || 0) * Math.PI / 180, oeil = Math.max(0, ((e.oeil || 0) + 100) / 100), teinte = ((e.couleur || 0) / 200) % 1, lum = (e.luminosite || 0) / 100 * 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let u = (x + .5) / w, v = (y + .5) / h;
        if (pix > 0) { const P = Math.max(1, pix * NET); u = (Math.floor(u * w / P) + .5) * P / w; v = (Math.floor(v * h / P) + .5) * P / h; }
        if (tour) { const a = u - .5, b = v - .5, m = Math.hypot(a, b), k = Math.max(1 - m / .5, 0), t = tour * k * k, s = Math.sin(t), q = Math.cos(t); u = .5 + q * a - s * b; v = .5 + s * a + q * b; }
        if (oeil !== 1) { const a = (u - .5) / .5, b = (v - .5) / .5, m = Math.hypot(a, b) || 1e-6, r = Math.pow(Math.min(m, 1), oeil) * Math.max(1, m); u = .5 + r * a / m * .5; v = .5 + r * b / m * .5; }
        const X = Math.floor(u * w), Y = Math.floor(v * h); if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const i = (Y * w + X) * 4, o = (y * w + x) * 4; let r = A[i], g = A[i + 1], b = A[i + 2]; const al = A[i + 3]; if (!al) continue;
        if (teinte) {
            const M = Math.max(r, g, b), d = M - Math.min(r, g, b); let S = M ? d / M : 0, V = M / 255, T = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
            if (V < .055) { V = .11; S = 1; } else if (S < .09) S = .09;
            T = ((T / 6 + teinte) % 1 + 1) % 1 * 6; const f = (n) => { const k = (n + T) % 6; return 255 * (V - V * S * Math.max(0, Math.min(k, 4 - k, 1))); }; r = f(5); g = f(3); b = f(1);
        }
        D[o] = r + lum; D[o + 1] = g + lum; D[o + 2] = b + lum; D[o + 3] = al;
    }
    c.putImageData(I, 0, 0); return out;
}

/** @param {HTMLElement} cadre  un bloc en 4/3 ; la scène le remplit */
export function creerScene(cadre, o = {}) {
    cadre.innerHTML = `<canvas class="st-toile" width="${L * NET}" height="${H * NET}"></canvas><div class="st-temoins"></div>
        <form class="st-question" hidden><label></label><span><input type="text" autocomplete="off" spellcheck="false" aria-label="Ta réponse"><button type="submit" aria-label="Répondre">✓</button></span></form>`;
    const ecran = cadre.querySelector('.st-toile'), c = ecran.getContext('2d'), encre = toile(L * NET, H * NET), ce = encre.getContext('2d'), brouillon = toile(L, H), cb = brouillon.getContext('2d', { willReadFrequently: true }), autre = toile(L, H), ca = autre.getContext('2d', { willReadFrequently: true });
    ce.lineCap = ce.lineJoin = 'round';
    const images = new Map(), effets = new Map();
    let machine = null;

    // ── LES IMAGES ────────────────────────────────────────────────────────────
    async function charger(noms) {
        await Promise.all([...new Set(noms)].filter(n => !images.has(n)).map(async (n) => {
            const d = await dessinDe(n), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.svg.replace(/(<svg[^>]*?) width="[^"]*" height="[^"]*"/, `$1 width="${d.w * NET * 1.5}" height="${d.h * NET * 1.5}"`));
            try { await im.decode(); } catch (e) { return; }
            const t = toile(d.w * NET, d.h * NET), x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, t.width, t.height);
            // LE VRAI CONTOUR : douze points extrêmes, pour savoir où le lutin s'arrête quand il tourne.
            const A = x.getImageData(0, 0, t.width, t.height).data, pts = [];
            for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, dx = Math.cos(a), dy = Math.sin(a); let m = -1e9, p = [0, 0]; for (let Y = 0; Y < t.height; Y += 2) for (let X = 0; X < t.width; X += 2) if (A[(Y * t.width + X) * 4 + 3] > 40) { const s = X * dx + Y * dy; if (s > m) { m = s; p = [X / NET - d.w / 2, d.h / 2 - Y / NET]; } } pts.push(p); }
            images.set(n, { t, w: d.w, h: d.h, pts });
        }));
    }
    const imageDe = (a) => { const k = a.costumes[a.costume]; return images.get(k && k.dessin); };
    /** L'image du costume, ses effets faits. */
    function habit(a) {
        const im = imageDe(a), e = a.effets || {}; if (!im) return null;
        const f = ['couleur', 'luminosite', 'oeil', 'tourbillon', 'pixel'].filter(k => Math.round(e[k] || 0)); if (!f.length) return im.t;
        const cle = a.costumes[a.costume].dessin + f.map(k => k + Math.round(e[k])).join(); let t = effets.get(cle);
        if (!t) { if (effets.size > 60) effets.delete(effets.keys().next().value); t = deformer(im.t, e); effets.set(cle, t); }
        return t;
    }
    const tour = (a) => (a.rot === 'tour' ? (a.dir - 90) * Math.PI / 180 : 0), miroir = (a) => (a.rot === 'gd' && a.dir < 0 ? -1 : 1);
    function peindreActeur(x, a, net, alpha = true) {
        const im = imageDe(a), t = habit(a); if (!t) return;
        const k = a.taille / 100 * net; x.save(); if (alpha) x.globalAlpha = Math.max(0, Math.min(1, 1 - (a.effets.fantome || 0) / 100));
        x.translate((L / 2 + a.x) * net, (H / 2 - a.y) * net); x.rotate(tour(a)); x.scale(miroir(a) * k, k); x.drawImage(t, -im.w / 2, -im.h / 2, im.w, im.h); x.restore();
    }
    // ── DESSINER ──────────────────────────────────────────────────────────────
    function decor(x, net) { const im = habit(machine.scene); x.fillStyle = '#fff'; x.fillRect(0, 0, L * net, H * net); if (im) x.drawImage(im, 0, 0, L * net, H * net); }
    function dessiner() {
        if (!machine) return;
        c.setTransform(1, 0, 0, 1, 0, 0); decor(c, NET); c.drawImage(encre, 0, 0);
        for (const a of machine.acteurs) if (!a.scene && a.visible) peindreActeur(c, a, NET);
        for (const a of machine.acteurs) if (a.bulle && a.visible) bulle(a);
    }
    function bulle(a) {
        const F = 14, b = bornes(a) || { g: a.x, d: a.x, h: a.y, b: a.y }; c.save(); c.scale(NET, NET); c.font = `500 ${F}px Outfit, Arial, sans-serif`;
        const l = []; for (const p of a.bulle.texte.split('\n')) { let m = ''; for (const w of p.split(' ')) { let q = w; while (c.measureText(q).width > 160) { let n = q.length; while (c.measureText(q.slice(0, n)).width > 160) n--; if (m) { l.push(m); m = ''; } l.push(q.slice(0, n)); q = q.slice(n); } if (m && c.measureText(m + ' ' + q).width > 160) { l.push(m); m = q; } else m = m ? m + ' ' + q : q; } l.push(m); }
        const w = Math.max(44, ...l.map(x => c.measureText(x).width)) + 20, h = l.length * 18 + 16; let gauche = false, x = L / 2 + b.d - 4; if (x + w > L - 4) { gauche = true; x = L / 2 + b.g - w + 4; } x = Math.max(4, Math.min(L - w - 4, x));
        const y = Math.max(4, Math.min(H - h - 16, H / 2 - b.h - h - 6)), px = gauche ? x + w - 22 : x + 22, s = gauche ? 1 : -1;
        c.fillStyle = '#fff'; c.strokeStyle = '#b8c0d0'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.roundRect(x, y, w, h, 14);
        if (a.bulle.genre === 'dire') { c.stroke(); c.beginPath(); c.moveTo(px - 8, y + h - 1); c.lineTo(px + s * 13, y + h + 12); c.lineTo(px + 8, y + h - 1); c.stroke(); c.fill(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); } else { c.stroke(); c.fill(); for (const [d, r, e] of [[0, 5, 5], [s * 9, 3.2, 13]]) { c.beginPath(); c.arc(px + d, y + h + e, r, 0, 7); c.stroke(); c.fill(); } }
        c.fillStyle = '#2b3247'; l.forEach((t, i) => c.fillText(t, x + 10, y + 22 + i * 18)); c.restore();
    }

    // ── LES CONTACTS ──────────────────────────────────────────────────────────
    function bornes(a) {
        const im = imageDe(a); if (!im) return null;
        const k = a.taille / 100, t = -tour(a), C = Math.cos(t), S = Math.sin(t), m = miroir(a); let g = 1e9, d = -1e9, h = -1e9, b = 1e9;
        for (const [px, py] of im.pts) { const X = px * k * m, Y = py * k, x = a.x + X * C - Y * S, y = a.y + X * S + Y * C; if (x < g) g = x; if (x > d) d = x; if (y > h) h = y; if (y < b) b = y; }
        return { g, d, h, b };
    }
    const fenetre = (r) => { const x = Math.max(0, Math.floor(L / 2 + r.g) - 1), y = Math.max(0, Math.floor(H / 2 - r.h) - 1); return { x, y, w: Math.min(L, Math.ceil(L / 2 + r.d) + 1) - x, h: Math.min(H, Math.ceil(H / 2 - r.b) + 1) - y }; };
    const seul = (x, l) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L, H); for (const a of l) peindreActeur(x, a, 1, false); };
    function touche(a, quoi) {
        const r = bornes(a); if (!r) return false;
        if (quoi === '_bord') return r.g <= -L / 2 || r.d >= L / 2 || r.h >= H / 2 || r.b <= -H / 2;
        if (quoi === '_souris') { const s = hote.souris; if (s.x < r.g - 1 || s.x > r.d + 1 || s.y > r.h + 1 || s.y < r.b - 1 || Math.abs(s.x) > L / 2 || Math.abs(s.y) > H / 2) return false; seul(cb, [a]); return cb.getImageData(Math.min(L - 1, Math.max(0, Math.round(L / 2 + s.x))), Math.min(H - 1, Math.max(0, Math.round(H / 2 - s.y))), 1, 1).data[3] > 30; }
        if (!a.visible) return false;
        const l = machine.acteurs.filter(x => x !== a && !x.scene && x.visible && x.nom === quoi && (() => { const q = bornes(x); return q && q.g <= r.d && q.d >= r.g && q.b <= r.h && q.h >= r.b; })()); if (!l.length) return false;
        const f = fenetre(r); if (f.w <= 0 || f.h <= 0) return false; seul(cb, [a]); seul(ca, l);
        const A = cb.getImageData(f.x, f.y, f.w, f.h).data, B = ca.getImageData(f.x, f.y, f.w, f.h).data; for (let i = 3; i < A.length; i += 4) if (A[i] > 30 && B[i] > 30) return true; return false;
    }
    function toucheCouleur(a, hex, deMoi) {
        const r = bornes(a); if (!r) return false; const f = fenetre(r); if (f.w <= 0 || f.h <= 0) return false;
        seul(cb, [a]); ca.setTransform(1, 0, 0, 1, 0, 0); decor(ca, 1); ca.drawImage(encre, 0, 0, L, H); for (const x of machine.acteurs) if (x !== a && !x.scene && x.visible) peindreActeur(ca, x, 1);
        const A = cb.getImageData(f.x, f.y, f.w, f.h).data, B = ca.getImageData(f.x, f.y, f.w, f.h).data, [R, G, U] = rvb(hex), M = deMoi ? rvb(deMoi) : null, pres = (D, i, p, q, s) => Math.abs(D[i] - p) < 9 && Math.abs(D[i + 1] - q) < 9 && Math.abs(D[i + 2] - s) < 17;
        for (let i = 0; i < A.length; i += 4) if (A[i + 3] > 30 && pres(B, i, R, G, U) && (!M || pres(A, i, M[0], M[1], M[2]))) return true; return false;
    }
    /** Le lutin du dessus, sous ce point de la scène. */
    function sous(x, y) { const s = { ...hote.souris }; hote.souris.x = x; hote.souris.y = y; const a = [...machine.acteurs].reverse().find(q => !q.scene && q.visible && touche(q, '_souris')); hote.souris.x = s.x; hote.souris.y = s.y; return a || null; }
    /** La couleur affichée en ce point : la pipette. */
    const couleurEn = (cx, cy) => { const r = ecran.getBoundingClientRect(), d = c.getImageData(Math.max(0, Math.min(L * NET - 1, Math.floor((cx - r.left) / r.width * L * NET))), Math.max(0, Math.min(H * NET - 1, Math.floor((cy - r.top) / r.height * H * NET))), 1, 1).data; return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); };

    // ── LES SONS, fabriqués : pas un fichier à charger ────────────────────────
    let audio = null; const joues = new Set();
    const SON = {   // [durée, voix : [départ, durée, forme, f0, f1, force]…]
        miaou: [.75, [[0, .18, 'sawtooth', 420, 760, .16], [.18, .5, 'sawtooth', 760, 380, .16]]], pop: [.12, [[0, .1, 'sine', 700, 180, .5]]], bip: [.22, [[0, .2, 'square', 880, 880, .1]]],
        cloche: [1.3, [[0, 1.2, 'sine', 1046, 1046, .3], [0, .8, 'sine', 2093, 2093, .12]]], tambour: [.32, [[0, .3, 'sine', 170, 48, .8]]], gagne: [.75, [[0, .14, 'triangle', 523, 523, .3], [.14, .14, 'triangle', 659, 659, .3], [.28, .42, 'triangle', 784, 784, .3]]], perdu: [.8, [[0, .22, 'triangle', 392, 392, .3], [.22, .22, 'triangle', 330, 330, .3], [.44, .34, 'triangle', 262, 240, .3]]] };
    const ouvrirSon = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { /* pas de son ici */ } };
    function jouer(nom, a) {
        const s = SON[nom]; if (!s) return 0; const k = 2 ** ((a.sons.hauteur || 0) / 120); const ms = s[0] / k * 1000;
        try {
            ouvrirSon();
            const sortie = audio.createGain(), pan = audio.createStereoPanner ? audio.createStereoPanner() : null; sortie.gain.value = a.volume / 100; if (pan) { pan.pan.value = Math.max(-1, Math.min(1, (a.sons.balance || 0) / 100)); sortie.connect(pan); pan.connect(audio.destination); } else sortie.connect(audio.destination);
            const q = { sortie, pan, a, voix: [] }, t0 = audio.currentTime + .005; joues.add(q); setTimeout(() => joues.delete(q), ms + 200);
            for (const [d, l, forme, f0, f1, v] of s[1]) { const os = audio.createOscillator(), g = audio.createGain(), t = t0 + d / k, T = t + l / k; os.type = forme; os.frequency.setValueAtTime(f0 * k, t); os.frequency.exponentialRampToValueAtTime(f1 * k, T); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, T); os.connect(g); g.connect(sortie); os.start(t); os.stop(T + .02); q.voix.push(os); }
        } catch (e) { /* pas de son sur cet appareil : le programme continue, à la même vitesse */ }
        return ms;
    }
    // ── LA QUESTION ───────────────────────────────────────────────────────────
    const boite = cadre.querySelector('.st-question'), champ = boite.querySelector('input'); let rendreReponse = null;
    boite.onsubmit = (e) => { e.preventDefault(); const f = rendreReponse; rendreReponse = null; boite.hidden = true; if (f) f(champ.value); };

    const hote = {
        maintenant: () => performance.timeOrigin + performance.now(), touches: new Set(), souris: { x: 0, y: 0, bas: false }, utilisateur: o.utilisateur || '', bornes, touche, toucheCouleur, jouer,
        ligne(x0, y0, x1, y1, s) { ce.strokeStyle = ce.fillStyle = couleurDuStylo(s); ce.lineWidth = s.taille * NET; ce.beginPath(); if (x0 === x1 && y0 === y1) { ce.arc((L / 2 + x0) * NET, (H / 2 - y0) * NET, s.taille * NET / 2, 0, 7); ce.fill(); } else { ce.moveTo((L / 2 + x0) * NET, (H / 2 - y0) * NET); ce.lineTo((L / 2 + x1) * NET, (H / 2 - y1) * NET); ce.stroke(); } },
        estampiller: (a) => peindreActeur(ce, a, NET), effacerStylo: () => ce.clearRect(0, 0, L * NET, H * NET),
        arreterSons() { for (const q of joues) for (const v of q.voix) { try { v.stop(); } catch (e) { /* déjà fini */ } } joues.clear(); }, reglerSon(a) { for (const q of joues) if (q.a === a) { q.sortie.gain.value = a.volume / 100; if (q.pan) q.pan.pan.value = Math.max(-1, Math.min(1, (a.sons.balance || 0) / 100)); } },
        demander(t, f) { rendreReponse = f; boite.hidden = false; const l = boite.querySelector('label'); l.textContent = t; l.hidden = !t; champ.value = ''; champ.focus({ preventScroll: true }); }, neDemanderPlus() { rendreReponse = null; boite.hidden = true; },
        montrerTemoin: o.montrerTemoin, erreur: o.erreur || (() => { })
    };

    // ── LA SOURIS SUR LA SCÈNE ────────────────────────────────────────────────
    const point = (e) => { const r = ecran.getBoundingClientRect(); return { x: Math.max(-L / 2, Math.min(L / 2, (e.clientX - r.left) / r.width * L - L / 2)), y: Math.max(-H / 2, Math.min(H / 2, H / 2 - (e.clientY - r.top) / r.height * H)) }; };
    let pris = null;
    const surBouge = (e) => { const p = point(e); hote.souris.x = p.x; hote.souris.y = p.y; if (!pris || pris.id !== e.pointerId) return; if (!pris.parti && Math.hypot(p.x - pris.p.x, p.y - pris.p.y) < 4) return; pris.parti = true; if (pris.a && (pris.a.glissable || o.edite())) { const s = pris.a.stylo.bas; pris.a.stylo.bas = false; machine.aller(pris.a, Math.round(p.x - pris.dx), Math.round(p.y - pris.dy), true); pris.a.stylo.bas = s; machine.redessin = true; if (o.surBouge) o.surBouge(pris.a); } };
    const surHaut = (e) => { hote.souris.bas = false; if (!pris || pris.id !== e.pointerId) return; const q = pris; pris = null; if (!q.parti) machine.clic(q.a || machine.scene); if (o.surChoix && q.a) o.surChoix(q.a, q.parti); };
    ecran.addEventListener('pointerdown', (e) => { if (!machine) return; const p = point(e); hote.souris = Object.assign(hote.souris, p, { bas: true }); const a = sous(p.x, p.y); pris = { id: e.pointerId, a, p, dx: a ? p.x - a.x : 0, dy: a ? p.y - a.y : 0 }; if (a && !a.glissable && !o.edite()) { machine.clic(a); pris.parti = true; } e.preventDefault(); });
    window.addEventListener('pointermove', surBouge); window.addEventListener('pointerup', surHaut); window.addEventListener('pointercancel', surHaut);

    return { hote, charger, dessiner, ouvrirSon, bornes, couleurEn, sous, ecran, temoins: cadre.querySelector('.st-temoins'), brancher: (m) => { machine = m; },
        arreter() { hote.arreterSons(); if (audio) audio.close().catch(() => { }); window.removeEventListener('pointermove', surBouge); window.removeEventListener('pointerup', surHaut); window.removeEventListener('pointercancel', surHaut); } };
}
