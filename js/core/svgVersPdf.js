// UN DESSIN SVG, RECOPIÉ TRAIT POUR TRAIT DANS UN PDF.
//
// RÉMY, 24 décembre : « au fait la fiche pdf du mot secret n'est pas fait ».
// Une page du mot secret est un SVG de trois cents tracés ; jsPDF ne sait pas
// le lire. L'Enquête, elle, passe par une PHOTO (fiches/planEnImage.js) : un
// plan de huit centimètres s'en contente. Une page entière, non — à 300 points
// par pouce elle pèse plus d'un mégaoctet, et trente feuilles différentes pour
// une classe en feraient quarante. En traits, une page en pèse cent mille, et
// le texte reste net à la photocopie.
//
// ON NE GÈRE QUE CE QUE NOS DESSINS EMPLOIENT : g, rect, circle, ellipse, line,
// path, text ; les transformations translate, scale, rotate et matrix ; les
// opacités. Un dégradé devient sa couleur moyenne : dans nos dessins, il n'y en
// a que sur des reflets de quelques millimètres.
//
// PUR : aucune trace du document HTML ici. `doc` est un jsPDF, ou dans les
// épreuves un cahier qui note les ordres reçus.

const NOMMEES = { white: '#ffffff', black: '#000000', red: '#ff0000', none: null, transparent: null };
/** « #1a2 », « #11aa22 », « white » → [r, v, b], ou null pour « rien ». */
export function couleur(s) {
    if (s === undefined || s === null) return null;
    const t = s in NOMMEES ? NOMMEES[s] : s;
    if (!t) return null;
    const h = t.replace('#', ''), c = h.length === 3 ? [...h].map(x => x + x).join('') : h;
    if (!/^[0-9a-f]{6}$/i.test(c)) throw new Error(`couleur SVG inconnue : ${s}`);
    return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16));
}

// ─── Les transformations : une matrice [a b c d e f], comme dans SVG ─────────
const fois = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export function matrice(texte, m = [1, 0, 0, 1, 0, 0]) {
    for (const [, nom, dedans] of String(texte || '').matchAll(/(\w+)\(([^)]*)\)/g)) {
        const n = dedans.trim().split(/[\s,]+/).map(Number);
        if (nom === 'translate') m = fois(m, [1, 0, 0, 1, n[0], n[1] || 0]);
        else if (nom === 'scale') m = fois(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]);
        else if (nom === 'rotate') { const a = n[0] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); m = fois(m, n.length > 2 ? fois([1, 0, 0, 1, n[1], n[2]], fois([c, s, -s, c, 0, 0], [1, 0, 0, 1, -n[1], -n[2]])) : [c, s, -s, c, 0, 0]); }
        else if (nom === 'matrix') m = fois(m, n);
        else throw new Error(`transformation SVG non gérée : ${nom}`);
    }
    return m;
}

// ─── Les tracés ──────────────────────────────────────────────────────────────
const COMBIEN = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
/** Un arc d'ellipse en cubiques de Bézier (la norme SVG, annexe F.6). */
function arc(x0, y0, rx, ry, phi, grand, sens, x, y) {
    if (!rx || !ry || (x0 === x && y0 === y)) return [['L', x, y]];
    rx = Math.abs(rx); ry = Math.abs(ry);
    const p = phi * Math.PI / 180, C = Math.cos(p), S = Math.sin(p), dx = (x0 - x) / 2, dy = (y0 - y) / 2, a = C * dx + S * dy, b = -S * dx + C * dy;
    const l = a * a / (rx * rx) + b * b / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
    const q = rx * rx * b * b + ry * ry * a * a, k = (grand === sens ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - q) / q));
    const cx1 = k * rx * b / ry, cy1 = -k * ry * a / rx, cx = C * cx1 - S * cy1 + (x0 + x) / 2, cy = S * cx1 + C * cy1 + (y0 + y) / 2;
    const t0 = Math.atan2((b - cy1) / ry, (a - cx1) / rx); let d = Math.atan2((-b - cy1) / ry, (-a - cx1) / rx) - t0;
    if (sens && d < 0) d += 2 * Math.PI; if (!sens && d > 0) d -= 2 * Math.PI;
    const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 2) - 1e-9)), e = d / n, h = 4 / 3 * Math.tan(e / 4), out = [];
    const pt = (u, v) => [cx + C * rx * u - S * ry * v, cy + S * rx * u + C * ry * v];
    for (let i = 0; i < n; i++) { const s = t0 + i * e, f = s + e; out.push(['C', ...pt(Math.cos(s) - h * Math.sin(s), Math.sin(s) + h * Math.cos(s)), ...pt(Math.cos(f) + h * Math.sin(f), Math.sin(f) - h * Math.cos(f)), ...pt(Math.cos(f), Math.sin(f))]); }
    return out;
}
/** L'attribut « d » en ordres absolus : M, L, C et Z seulement. */
export function ordres(d) {
    const out = []; let i = 0, x = 0, y = 0, X0 = 0, Y0 = 0, cmd = '', avant = '', cx = 0, cy = 0;
    const blanc = () => { while (i < d.length && /[\s,]/.test(d[i])) i++; };
    const nombre = () => { blanc(); const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i.exec(d.slice(i, i + 40)); if (!m) throw new Error(`tracé SVG illisible près de « ${d.slice(i, i + 20)} »`); i += m[0].length; return Number(m[0]); };
    // LES DRAPEAUX D'UN ARC SE COLLENT : dans « 01.123 » il y en a deux, puis un nombre.
    const drapeau = () => { blanc(); const c = d[i++]; if (c !== '0' && c !== '1') throw new Error('tracé SVG : drapeau d\'arc attendu'); return c === '1'; };
    for (blanc(); i < d.length; blanc()) {
        if (/[a-z]/i.test(d[i])) cmd = d[i++]; else if (cmd === 'M') cmd = 'L'; else if (cmd === 'm') cmd = 'l';
        const C = cmd.toUpperCase(), rel = cmd !== C; if (!(C in COMBIEN)) throw new Error(`tracé SVG : commande « ${cmd} »`);
        if (C === 'Z') { out.push(['Z']); x = X0; y = Y0; avant = 'Z'; continue; }
        const n = C === 'A' ? [nombre(), nombre(), nombre(), drapeau(), drapeau(), nombre(), nombre()] : Array.from({ length: COMBIEN[C] }, nombre);
        const ax = (v) => (rel ? x + v : v), ay = (v) => (rel ? y + v : v), lisse = (l) => (l.includes(avant) ? [2 * x - cx, 2 * y - cy] : [x, y]);
        if (C === 'M') { x = ax(n[0]); y = ay(n[1]); X0 = x; Y0 = y; out.push(['M', x, y]); }
        else if (C === 'L' || C === 'H' || C === 'V') { const px = C === 'V' ? x : ax(n[0]), py = C === 'V' ? ay(n[0]) : C === 'H' ? y : ay(n[1]); x = px; y = py; out.push(['L', x, y]); }
        else if (C === 'C' || C === 'S') { const [a, b] = C === 'S' ? lisse('CS') : [ax(n[0]), ay(n[1])], k = C === 'S' ? 0 : 2; cx = ax(n[k]); cy = ay(n[k + 1]); const px = ax(n[k + 2]), py = ay(n[k + 3]); out.push(['C', a, b, cx, cy, px, py]); x = px; y = py; }
        else if (C === 'Q' || C === 'T') { const [a, b] = C === 'T' ? lisse('QT') : [ax(n[0]), ay(n[1])], k = C === 'T' ? 0 : 2, px = ax(n[k]), py = ay(n[k + 1]); out.push(['C', x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), px + 2 / 3 * (a - px), py + 2 / 3 * (b - py), px, py]); cx = a; cy = b; x = px; y = py; }
        else { const px = ax(n[5]), py = ay(n[6]); out.push(...arc(x, y, n[0], n[1], n[2], n[3], n[4], px, py)); x = px; y = py; }
        avant = C;
    }
    return out;
}
const K = .5522847498;
const ovale = (x, y, a, b) => [['M', x + a, y], ['C', x + a, y + K * b, x + K * a, y + b, x, y + b], ['C', x - K * a, y + b, x - a, y + K * b, x - a, y], ['C', x - a, y - K * b, x - K * a, y - b, x, y - b], ['C', x + K * a, y - b, x + a, y - K * b, x + a, y], ['Z']];
const rectangle = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); const q = r * (1 - K); return r <= 0 ? [['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']] : [['M', x + r, y], ['L', x + w - r, y], ['C', x + w - q, y, x + w, y + q, x + w, y + r], ['L', x + w, y + h - r], ['C', x + w, y + h - q, x + w - q, y + h, x + w - r, y + h], ['L', x + r, y + h], ['C', x + q, y + h, x, y + h - q, x, y + h - r], ['L', x, y + r], ['C', x, y + q, x + q, y, x + r, y], ['Z']]; };

// ─── Lire, puis dessiner ─────────────────────────────────────────────────────
const attributs = (s) => { const o = {}; for (const [, k, v] of s.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) o[k] = v; return o; };
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const HERITE = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'fill-rule', 'font-size', 'font-weight', 'text-anchor', 'fill-opacity', 'stroke-opacity', 'font-style'];

/** La couleur moyenne d'un dégradé, et ce qu'elle laisse voir. */
function moyenne(stops) {
    const l = stops.map(s => ({ c: couleur(s['stop-color'] || '#000000'), o: Number(s['stop-opacity'] ?? 1) })), t = l.reduce((a, s) => a + s.o, 0) || 1;
    return { rvb: [0, 1, 2].map(i => Math.round(l.reduce((a, s) => a + s.c[i] * s.o, 0) / t)), o: l.reduce((a, s) => a + s.o, 0) / (l.length || 1) };
}

/**
 * @param {Object} doc  le document jsPDF, en millimètres
 * @param {string} svg  le dessin
 * @param {{x:number, y:number, largeur:number, police?:(graisse:number) => [string, string]}} o
 *        `police` rend le nom et le style à demander à jsPDF pour cette graisse.
 */
export function dessinerSvg(doc, svg, o) {
    const PT = 72 / 25.4, police = o.police || ((g) => ['helvetica', g >= 600 ? 'bold' : 'normal']);
    const degrades = {}; for (const [, id, dedans] of svg.matchAll(/<(?:linear|radial)Gradient[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/(?:linear|radial)Gradient>/g)) degrades[id] = moyenne([...dedans.matchAll(/<stop([^>]*)>/g)].map(m => attributs(m[1])));
    const peinture = (v) => { const u = /^url\(#(.+)\)$/.exec(v || ''); if (u) return degrades[u[1]] || null; const c = couleur(v); return c ? { rvb: c, o: 1 } : null; };
    let etat = null, opaque = '1/1';
    const pile = [], opacite = (f, t) => { const k = `${f}/${t}`; if (k === opaque || !doc.GState) return; opaque = k; doc.setGState(new doc.GState({ opacity: f, 'stroke-opacity': t })); };
    const poser = (l, S, a, evide = a['fill-rule'] === 'evenodd') => {
        const f = peinture(a.fill ?? '#000000'), t = Number(a['stroke-width'] ?? 1) > 0 ? peinture(a.stroke) : null; if (!f && !t) return;
        const [A, B, C, D, E, F] = S.m, px = (x, y) => A * x + C * y + E, py = (x, y) => B * x + D * y + F;
        opacite(f ? S.o * f.o * Number(a['fill-opacity'] ?? 1) : 1, t ? S.o * t.o * Number(a['stroke-opacity'] ?? 1) : 1);
        if (f) doc.setFillColor(...f.rvb);
        if (t) {
            const e = Math.sqrt(Math.abs(A * D - B * C)); doc.setDrawColor(...t.rvb); doc.setLineWidth(Number(a['stroke-width'] ?? 1) * e);
            doc.setLineCap(a['stroke-linecap'] || 'butt'); doc.setLineJoin(a['stroke-linejoin'] || 'miter');
            doc.setLineDashPattern(a['stroke-dasharray'] ? a['stroke-dasharray'].split(/[\s,]+/).map(v => Number(v) * e) : [], 0);
        }
        for (const [c, ...n] of l) {
            if (c === 'M') doc.moveTo(px(n[0], n[1]), py(n[0], n[1])); else if (c === 'L') doc.lineTo(px(n[0], n[1]), py(n[0], n[1]));
            else if (c === 'C') doc.curveTo(px(n[0], n[1]), py(n[0], n[1]), px(n[2], n[3]), py(n[2], n[3]), px(n[4], n[5]), py(n[4], n[5])); else doc.close();
        }
        if (f && t) (evide ? doc.fillStrokeEvenOdd() : doc.fillStroke()); else if (f) (evide ? doc.fillEvenOdd() : doc.fill()); else doc.stroke();
    };
    const n = (v, d = 0) => (v === undefined ? d : Number(v));
    for (const [, ferme, nom, attr, seul, texte] of svg.matchAll(/<(\/?)([\w:]+)((?:\s+[\w:-]+\s*=\s*"[^"]*")*)\s*(\/?)>|([^<]+)/g)) {
        if (texte !== undefined) { if (etat && etat.nom === 'text') etat.texte = (etat.texte || '') + texte.replace(/&(\w+);/g, (m, e) => ENTITES[e] ?? m).replace(/&#(\d+);/g, (m, e) => String.fromCodePoint(+e)); continue; }
        if (ferme) {
            if (etat && etat.nom === 'text' && nom === 'text') {
                const a = etat.a, [A, B, C, D, E, F] = etat.m, X = n(a.x), Y = n(a.y), corps = n(a['font-size'], 16) * Math.sqrt(Math.abs(A * D - B * C)), f = peinture(a.fill ?? '#000000');
                if (f && etat.texte) { opacite(etat.o * f.o, 1); doc.setTextColor(...f.rvb); doc.setFont(...police(Number(a['font-weight'] === 'bold' ? 700 : a['font-weight'] || 400))); doc.setFontSize(corps * PT); doc.text(etat.texte, A * X + C * Y + E, B * X + D * Y + F, { align: { middle: 'center', end: 'right' }[a['text-anchor']] || 'left', angle: -Math.atan2(B, A) * 180 / Math.PI }); }
            }
            etat = pile.pop() || null; continue;
        }
        const a = { ...attributs(attr || '') };
        if (nom === 'svg') { const [vx, vy, vw] = (a.viewBox || `0 0 ${a.width || 100} 100`).split(/[\s,]+/).map(Number), k = o.largeur / vw, vh = Number((a.viewBox || '').split(/[\s,]+/)[3]) || vw;
            // RIEN NE DÉPASSE LE CADRE, comme à l'écran : un motif de fond posé à cheval
            // sur le bord sortait de la page, quand elle n'occupe qu'une partie de la feuille.
            doc.saveGraphicsState(); doc.moveTo(o.x, o.y); doc.lineTo(o.x + vw * k, o.y); doc.lineTo(o.x + vw * k, o.y + vh * k); doc.lineTo(o.x, o.y + vh * k); doc.close(); doc.clip(); doc.discardPath();
            pile.push(etat); etat = { nom, m: [k, 0, 0, k, o.x - vx * k, o.y - vy * k], o: 1, a: {} }; continue; }
        const cache = (etat && etat.cache) || ['defs', 'style', 'title', 'linearGradient', 'radialGradient', 'clipPath'].includes(nom), herite = {}; for (const k of HERITE) if (etat && etat.a[k] !== undefined) herite[k] = etat.a[k];
        const S = { nom, cache, m: matrice(a.transform, etat ? etat.m : undefined), o: (etat ? etat.o : 1) * n(a.opacity, 1), a: { ...herite, ...a } };
        if (!cache) {
            const q = S.a;
            if (nom === 'path') poser(ordres(q.d || ''), S, q); else if (nom === 'circle') poser(ovale(n(q.cx), n(q.cy), n(q.r), n(q.r)), S, q); else if (nom === 'ellipse') poser(ovale(n(q.cx), n(q.cy), n(q.rx), n(q.ry)), S, q);
            else if (nom === 'rect') poser(rectangle(n(q.x), n(q.y), n(q.width), n(q.height), n(q.rx)), S, q); else if (nom === 'line') poser([['M', n(q.x1), n(q.y1)], ['L', n(q.x2), n(q.y2)]], S, { ...q, fill: 'none' });
            else if (!['g', 'text', 'stop'].includes(nom)) throw new Error(`élément SVG non géré : ${nom}`);
        }
        if (!seul) { pile.push(etat); etat = S; }
    }
    opacite(1, 1); doc.setLineDashPattern([], 0); doc.restoreGraphicsState();
}
