// LE STUDIO SCRATCH — la machine : elle exécute les blocs, pas à pas.
//
// ───────────────────────────────────────────────────────────────────────────
//
// POURQUOI UNE AUTRE MACHINE. Celle des vingt et une figures (core/scratchVM.js)
// calcule tout le tracé d'avance puis le rejoue : c'est parfait pour corriger une
// figure, et cela ferme la porte à « demander », « répéter indéfiniment », aux
// touches, aux clones et au bouton Stop. Ici, chaque script est un FIL qui
// s'arrête et reprend, et tous les fils avancent ensemble, trente fois par seconde.
//
// LE TEMPS EST CELUI DE SCRATCH, parce qu'un élève règle ses jeux dessus : une
// boucle rend la main à chaque tour ; si rien n'a bougé à l'écran, elle repart
// tout de suite ; sinon elle attend l'image suivante. « répéter 10 : avancer de
// 10 » se voit donc avancer, et « répéter 1000 : ajouter 1 à score » est
// instantané — comme dans l'original.
//
// AUCUN DESSIN ICI. L'hôte (scene.js à l'écran, une maquette dans les épreuves)
// donne l'heure, le hasard, la souris, dit qui touche qui, et trace.

import { BLOCS } from './blocs.js';
import { objets, LARGEUR, HAUTEUR } from './projet.js';

export const CLONES_MAX = 300;
const BUDGET_MS = 25, RAPIDE_MS = 500, RAD = Math.PI / 180;
// LE BUDGET SE COMPTE À LA VRAIE MONTRE, jamais à celle de l'hôte : une épreuve
// fige la sienne, et une boucle qui ne bouge rien n'en serait plus sortie.
const montre = () => performance.now();

// ── LES VALEURS ──────────────────────────────────────────────────────────────

/** Un nombre, à la manière de Scratch : ce qui n'en est pas un vaut 0. LA VIRGULE COMPTE : « 2,5 » est un nombre en français. */
export function nombre(v) {
    if (typeof v === 'number') return Number.isNaN(v) ? 0 : v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const n = Number(String(v ?? '').trim().replace(',', '.'));
    return Number.isNaN(n) ? 0 : n;
}
const strict = (v) => { if (typeof v === 'number') return v; const t = String(v ?? '').trim(); return t === '' || typeof v === 'boolean' ? NaN : Number(t.replace(',', '.')); };
/** Plus petit, égal, plus grand : en nombres si les deux en sont, sinon en mots, sans regarder les majuscules. */
export function comparer(a, b) {
    const x = strict(a), y = strict(b);
    if (!Number.isNaN(x) && !Number.isNaN(y)) return x === y ? 0 : x < y ? -1 : 1;
    const s = texte(a).toLowerCase(), t = texte(b).toLowerCase();
    return s === t ? 0 : s < t ? -1 : 1;
}
const VRAI = ['', '0', 'false', 'faux'];
export const vrai = (v) => (typeof v === 'boolean' ? v : typeof v === 'number' ? v !== 0 && !Number.isNaN(v) : !VRAI.includes(String(v ?? '').toLowerCase()));
/** Ce qui s'écrit. À `montrer`, deux décimales et une virgule ; dans un calcul de mots, tout. */
export const texte = (v) => (typeof v === 'boolean' ? (v ? 'vrai' : 'faux') : typeof v === 'number' ? (Object.is(v, -0) ? '0' : v === Infinity ? 'Infini' : v === -Infinity ? '−Infini' : Number.isNaN(v) ? 'NaN' : String(Math.abs(v) < 1e6 ? net(v) : v).replace('.', ',')) : String(v ?? ''));
export const montrerValeur = (v) => texte(typeof v === 'number' && Number.isFinite(v) && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v);
const net = (v) => Math.round(v * 1e10) / 1e10;
const angle = (d) => { let a = d % 360; if (a > 180) a -= 360; if (a <= -180) a += 360; return a; };
/** Une place de liste : un numéro, « dernier », « tout », « au hasard » ; −1 si elle n'existe pas. */
function place(m, v, n, ajout = 0) {
    const t = String(v).toLowerCase();
    if (/^(dernier|last|fin)/.test(t)) return n + ajout;
    if (/hasard|random|any/.test(t)) return n + ajout ? 1 + Math.floor(m.hote.hasard() * (n + ajout)) : -1;
    const i = Math.floor(nombre(v)); return i >= 1 && i <= n + ajout ? i : -1;
}

// ── LES ACTEURS : la scène, les lutins, les clones ───────────────────────────

class Acteur {
    constructor(modele, de = null) {
        const s = de || modele;
        this.modele = modele; this.id = de ? `${modele.id}#${Acteur.n = (Acteur.n || 0) + 1}` : modele.id;
        this.clone = !!de; this.scene = !!modele.scene; this.nom = modele.nom;
        for (const k of ['x', 'y', 'dir', 'taille', 'visible', 'rot', 'glissable', 'volume', 'costume']) this[k] = s[k];
        this.effets = { ...(de ? de.effets : {}) }; this.sons = { ...(de ? de.sons : { hauteur: 0, balance: 0 }) };
        this.stylo = { ...(de ? de.stylo : { bas: false, h: 60, s: 80, b: 82, a: 0, taille: 1 }) };
        this.bulle = null;
        this.vars = new Map(de ? de.vars : modele.vars.map(v => [v.id, v.v]));
        this.listes = new Map(de ? [...de.listes].map(([k, l]) => [k, [...l]]) : modele.listes.map(l => [l.id, [...(l.v || [])]]));
    }
    get costumes() { return this.modele.costumes; }
}

// ── LA MACHINE ───────────────────────────────────────────────────────────────

export class Machine {
    constructor(projet, hote = {}) {
        this.projet = projet;
        this.hote = { maintenant: () => Date.now(), hasard: Math.random, touches: new Set(), souris: { x: 0, y: 0, bas: false }, utilisateur: '', bornes: () => null, touche: () => false, toucheCouleur: () => false,
            ligne() { }, estampiller() { }, effacerStylo() { }, jouer: () => 0, arreterSons() { }, reglerSon() { }, demander() { }, neDemanderPlus() { }, erreur() { }, ...hote };
        this.fils = []; this.no = 0; this.debutChrono = this.hote.maintenant(); this.reponse = ''; this.fronts = new Map(); this.questions = [];
        this.recharger();
    }
    /** Le projet a changé (un lutin de plus, un costume) : les acteurs se refont, sans rien perdre de ce qui tourne. */
    recharger() {
        const avant = new Map((this.acteurs || []).filter(a => !a.clone).map(a => [a.id, a]));
        this.scene = avant.get('scene') || new Acteur(this.projet.scene); this.scene.modele = this.projet.scene;
        const originaux = this.projet.lutins.map(l => { const a = avant.get(l.id) || new Acteur(l); a.modele = l; a.nom = l.nom; a.costume = Math.min(a.costume, l.costumes.length - 1); return a; });
        const vivants = new Set(this.projet.lutins.map(l => l.id));
        const clones = (this.acteurs || []).filter(a => a.clone && vivants.has(a.modele.id));
        // L'ORDRE DES PLANS se garde : le dernier de la liste est devant.
        const rang = new Map((this.acteurs || []).map((a, i) => [a.id, i]));
        this.acteurs = [this.scene, ...[...originaux, ...clones].sort((a, b) => (rang.get(a.id) ?? 1e6) - (rang.get(b.id) ?? 1e6))];
        for (const o of objets(this.projet)) {
            const a = this.acteurs.find(x => x.id === o.id); if (!a) continue;
            const garde = (carte, liste, neuf) => { for (const v of liste) if (!carte.has(v.id)) carte.set(v.id, neuf(v)); for (const k of [...carte.keys()]) if (!liste.some(v => v.id === k)) carte.delete(k); };
            garde(a.vars, o.vars, v => v.v); garde(a.listes, o.listes, l => [...(l.v || [])]);
        }
        this.fils = this.fils.filter(T => this.acteurs.includes(T.qui));
        this.redessin = true;
    }
    /** Ce que la partie a changé — positions, valeurs — retourne au projet : on enregistre ce qu'on voit. */
    ranger() {
        for (const a of this.acteurs) {
            if (a.clone) continue;
            const o = a.modele;
            o.costume = a.costume; o.volume = a.volume;
            if (!a.scene) for (const k of ['x', 'y', 'dir', 'taille', 'visible', 'rot', 'glissable']) o[k] = a[k];
            for (const v of o.vars) if (a.vars.has(v.id)) v.v = a.vars.get(v.id);
            for (const l of o.listes) if (a.listes.has(l.id)) l.v = [...a.listes.get(l.id)];
        }
        this.projet.lutins.sort((x, y) => this.acteurs.findIndex(a => a.id === x.id) - this.acteurs.findIndex(a => a.id === y.id));
        return this.projet;
    }
    get tourne() { return this.fils.length > 0; }
    get chrono() { return (this.hote.maintenant() - this.debutChrono) / 1000; }
    acteur(id) { return this.acteurs.find(a => a.id === id); }
    parNom(nom) { return this.acteurs.find(a => !a.clone && a.nom === nom); }

    // ── DÉMARRER, ARRÊTER ────────────────────────────────────────────────────
    lancer(qui, blocs, o = {}) {
        if (!blocs.length) return null;
        const tete = blocs[0].id, deja = this.fils.find(T => T.qui === qui && T.tete === tete);
        if (deja) { if (o.sansRelance) return null; deja.mort = true; }
        const T = { qui, tete, blocs, params: null, rapide: 0, mort: false, image: -1 };
        T.gen = this.derouler(BLOCS[blocs[0].op].forme === 'chapeau' || blocs[0].op === 'definition' ? blocs.slice(1) : blocs, T);
        this.fils.push(T);
        return T;
    }
    /** Tous les scripts qui commencent par ce chapeau. */
    chapeaux(op, quand = () => true, qui = null, o = {}) {
        const l = [];
        for (const a of qui ? [qui] : [...this.acteurs].reverse()) for (const s of a.modele.scripts) if (s.blocs[0].op === op && quand(s.blocs[0], a)) { const T = this.lancer(a, s.blocs, o); if (T) l.push(T); }
        return l;
    }
    arreter() {
        for (const T of this.fils) T.mort = true;
        this.fils = []; this.questions = []; this.hote.neDemanderPlus(); this.hote.arreterSons();
        this.acteurs = this.acteurs.filter(a => !a.clone);
        for (const a of this.acteurs) { a.effets = {}; a.bulle = null; a.sons = { hauteur: 0, balance: 0 }; }
        this.redessin = true;
    }
    drapeau() { this.arreter(); this.debutChrono = this.hote.maintenant(); this.fronts.clear(); this.chapeaux('drapeau'); }
    touche(t) { this.chapeaux('quandTouche', b => b.c.T === t || b.c.T === 'toutes', null, { sansRelance: true }); }
    clic(a) { this.chapeaux('quandClic', undefined, a); }
    envoyer(nom) { const n = String(nom).toLowerCase(); return this.chapeaux('recevoir', b => String(b.c.M).toLowerCase() === n); }

    // ── UNE IMAGE ─────────────────────────────────────────────────────────────
    image() {
        this.redessin = false; this.no++;
        for (const a of this.acteurs) for (const s of a.modele.scripts) if (s.blocs[0].op === 'quandPlus') {
            const cle = a.id + s.blocs[0].id, ok = this.chrono > nombre(this.val({ qui: a }, s.blocs[0].a.N));
            if (ok && !this.fronts.get(cle)) this.lancer(a, s.blocs);
            this.fronts.set(cle, ok);
        }
        const debut = montre();
        let encore = true;
        while (encore && !this.redessin) {
            encore = false;
            for (const T of [...this.fils]) {
                if (T.mort || T.image === this.no) continue;
                let r;
                try { r = T.gen.next(); } catch (e) { T.mort = true; this.hote.erreur(e, T); continue; }
                if (r.done) T.mort = true; else if (r.value === 'image') T.image = this.no; else encore = true;
            }
            const n = this.fils.length; this.fils = this.fils.filter(T => !T.mort);
            if (this.fils.some(T => T.image === -1)) encore = true;
            if (n && montre() - debut > BUDGET_MS) break;
        }
        return this.redessin;
    }

    // ── LES VALEURS D'UN BLOC ────────────────────────────────────────────────
    val(T, x) { return x && x.op ? REPOND[x.op](this, T, x) : x; }
    v(T, b, k) { return this.val(T, (b.a || {})[k]); }
    n(T, b, k) { return nombre(this.v(T, b, k)); }
    t(T, b, k) { return texte(this.v(T, b, k)); }
    c(T, b, k) { const x = (b.a || {})[k]; return x && x.op ? vrai(this.val(T, x)) : false; }
    /** La boîte d'une variable : au lutin d'abord, à tout le monde sinon. */
    boite(T, id, genre = 'vars') { return T.qui[genre].has(id) ? T.qui[genre] : this.scene[genre].has(id) ? this.scene[genre] : null; }
    liste(T, id) { const l = this.boite(T, id, 'listes'); return l ? l.get(id) : []; }

    // ── DÉROULER UN SCRIPT ───────────────────────────────────────────────────
    *derouler(blocs, T) {
        for (const b of blocs || []) {
            if (T.mort) return 'fin';
            T.ici = b.id;
            const f = FAIT[b.op];
            if (!f) continue;
            const r = f(this, T, b);
            if (r && r.next) { const s = yield* r; if (s) return s; } else if (r) return r;
        }
        return undefined;
    }
    /** La fin d'un tour de boucle : rendre la main — sauf dans un bloc « sans rafraîchissement ». */
    *tour(T) {
        if (T.rapide && montre() - T.rapide < RAPIDE_MS) return;
        if (T.rapide) { yield 'image'; T.rapide = montre(); } else yield 'tour';
    }
    *patienter(ms) { const fin = this.hote.maintenant() + ms; yield 'image'; while (this.hote.maintenant() < fin) yield 'image'; }

    // ── BOUGER ───────────────────────────────────────────────────────────────
    aller(a, x, y, force = false) {
        if (a.scene) return;
        [x, y] = this.retenir(a, x, y);
        if (a.stylo.bas && !force) this.hote.ligne(a.x, a.y, x, y, a.stylo);
        if (x !== a.x || y !== a.y) { a.x = x; a.y = y; if (a.visible || a.stylo.bas) this.redessin = true; }
    }
    /** Un lutin ne sort jamais tout à fait : il en reste un bout au bord, pour qu'on le retrouve. */
    retenir(a, x, y) {
        const r = this.hote.bornes(a);
        if (!r) return [Math.max(-LARGEUR / 2, Math.min(LARGEUR / 2, x)), Math.max(-HAUTEUR / 2, Math.min(HAUTEUR / 2, y))];
        const dx = x - a.x, dy = y - a.y, bout = Math.min(15, (r.d - r.g) / 2, (r.h - r.b) / 2);
        const L = LARGEUR / 2 - bout, H = HAUTEUR / 2 - bout;
        if (r.d + dx < -L) x = Math.ceil(a.x - (L + r.d)); else if (r.g + dx > L) x = Math.floor(a.x + (L - r.g));
        if (r.h + dy < -H) y = Math.ceil(a.y - (H + r.h)); else if (r.b + dy > H) y = Math.floor(a.y + (H - r.b));
        return [x, y];
    }
    tourner(a, d) { if (a.scene) return; d = angle(d); if (d !== a.dir) { a.dir = d; if (a.visible) this.redessin = true; } }
    /** Où est « la souris », « au hasard », un autre lutin ? */
    lieu(T, nom) {
        if (nom === '_souris') return { x: this.hote.souris.x, y: this.hote.souris.y };
        if (nom === '_hasard') return { x: Math.round(this.hote.hasard() * LARGEUR - LARGEUR / 2), y: Math.round(this.hote.hasard() * HAUTEUR - HAUTEUR / 2) };
        const a = this.parNom(texte(nom)); return a && !a.scene ? { x: a.x, y: a.y } : null;
    }
    *glisser(T, s, x, y) {
        const a = T.qui, x0 = a.x, y0 = a.y, d0 = this.hote.maintenant();
        if (s <= 0) { this.aller(a, x, y); return; }
        yield 'image';
        for (;;) { const k = (this.hote.maintenant() - d0) / (s * 1000); if (k >= 1) break; this.aller(a, x0 + (x - x0) * k, y0 + (y - y0) * k); yield 'image'; }
        this.aller(a, x, y);
    }
    // ── CHANGER D'ALLURE ─────────────────────────────────────────────────────
    /** Un costume, par son nom, son numéro, ou « suivant ». Rend vrai s'il existe. */
    habiller(a, v) {
        const l = a.costumes, n = l.length, i = typeof v === 'number' ? -1 : l.findIndex(c => c.nom === String(v));
        let k = i;
        if (k < 0) {
            const t = String(v).toLowerCase();
            if (t === '_suivant') k = a.costume + 1; else if (t === '_precedent') k = a.costume - 1; else if (t === '_hasard') k = n > 1 ? a.costume + 1 + Math.floor(this.hote.hasard() * (n - 1)) : 0;
            else { const x = strict(v); if (Number.isNaN(x)) return false; k = Math.round(x) - 1; }
        }
        a.costume = ((k % n) + n) % n; this.redessin = true; return true;
    }
    decor(v) { if (!this.habiller(this.scene, v)) return []; const nom = this.scene.costumes[this.scene.costume].nom; return this.chapeaux('quandFond', b => b.c.F === nom); }
    bulle(a, genre, t) { if (a.scene) return; const s = montrerValeur(t); a.bulle = s === '' ? null : { genre, texte: s.slice(0, 330) }; this.redessin = true; }
    ajusterTaille(a, t) { if (a.scene) return; a.taille = Math.max(5, Math.min(535, t)); this.redessin = true; }
    cloner(T, nom) {
        const a = nom === '_moi' ? T.qui : this.parNom(texte(nom));
        if (!a || a.scene || this.acteurs.filter(x => x.clone).length >= CLONES_MAX) return;
        const c = new Acteur(a.modele, a);
        this.acteurs.splice(this.acteurs.indexOf(a), 0, c);       // juste derrière l'original
        this.redessin = true; this.chapeaux('quandClone', undefined, c);
    }
    enlever(a) { this.acteurs = this.acteurs.filter(x => x !== a); for (const T of this.fils) if (T.qui === a) T.mort = true; this.redessin = true; }
}

// ── CE QUE FAIT CHAQUE BLOC ──────────────────────────────────────────────────
//
// Une ligne par bloc, sous le nom qu'il a dans blocs.js. Une fonction ordinaire
// agit et rend la main ; un générateur (*) peut attendre. Rendre un mot arrête :
// 'fin' tout le script, 'proc' le bloc fabriqué où l'on est.

const styloCouleur = (hex) => { const n = parseInt(String(hex).slice(1), 16) || 0, r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), d = M - Math.min(r, g, b);
    const h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: h / 6 * 100, s: M ? d / M * 100 : 0, b: M * 100, a: 0 }; };
const REGLAGE = { couleur: 'h', saturation: 's', luminosite: 'b', transparence: 'a' };
const reglerStylo = (a, q, v) => { const k = REGLAGE[q]; a.stylo[k] = k === 'h' ? ((v % 100) + 100) % 100 : Math.max(0, Math.min(100, v)); };

export const FAIT = {
    avancer: (m, T, b) => { const a = T.qui, n = m.n(T, b, 'N'), d = (90 - a.dir) * RAD; m.aller(a, net(a.x + n * Math.cos(d)), net(a.y + n * Math.sin(d))); },
    droite: (m, T, b) => m.tourner(T.qui, T.qui.dir + m.n(T, b, 'N')),
    gauche: (m, T, b) => m.tourner(T.qui, T.qui.dir - m.n(T, b, 'N')),
    allerA: (m, T, b) => { const p = m.lieu(T, m.v(T, b, 'OU')); if (p) m.aller(T.qui, p.x, p.y); },
    allerXY: (m, T, b) => m.aller(T.qui, m.n(T, b, 'X'), m.n(T, b, 'Y')),
    *glisserA(m, T, b) { const s = m.n(T, b, 'S'), p = m.lieu(T, m.v(T, b, 'OU')); if (p) yield* m.glisser(T, s, p.x, p.y); },
    *glisserXY(m, T, b) { yield* m.glisser(T, m.n(T, b, 'S'), m.n(T, b, 'X'), m.n(T, b, 'Y')); },
    orienter: (m, T, b) => m.tourner(T.qui, m.n(T, b, 'N')),
    orienterVers: (m, T, b) => { const p = m.lieu(T, m.v(T, b, 'QUI')), a = T.qui; if (p) m.tourner(a, 90 - Math.atan2(p.y - a.y, p.x - a.x) / RAD); },
    ajX: (m, T, b) => m.aller(T.qui, T.qui.x + m.n(T, b, 'N'), T.qui.y),
    metX: (m, T, b) => m.aller(T.qui, m.n(T, b, 'N'), T.qui.y),
    ajY: (m, T, b) => m.aller(T.qui, T.qui.x, T.qui.y + m.n(T, b, 'N')),
    metY: (m, T, b) => m.aller(T.qui, T.qui.x, m.n(T, b, 'N')),
    rebondir: (m, T) => {
        const a = T.qui, r = m.hote.bornes(a) || { g: a.x, d: a.x, h: a.y, b: a.y }; if (a.scene) return;
        const e = { g: LARGEUR / 2 + r.g, h: HAUTEUR / 2 - r.h, d: LARGEUR / 2 - r.d, b: HAUTEUR / 2 + r.b }, pres = Object.entries(e).map(([k, v]) => [k, Math.max(0, v)]).sort((x, y) => x[1] - y[1])[0];
        if (pres[1] > 0) return;
        const d = (90 - a.dir) * RAD; let dx = Math.cos(d), dy = -Math.sin(d);
        if (pres[0] === 'g') dx = Math.max(.2, Math.abs(dx)); else if (pres[0] === 'd') dx = -Math.max(.2, Math.abs(dx)); else if (pres[0] === 'h') dy = Math.max(.2, Math.abs(dy)); else dy = -Math.max(.2, Math.abs(dy));
        m.tourner(a, Math.atan2(dy, dx) / RAD + 90);
        const q = m.hote.bornes(a) || r; let x = a.x, y = a.y;
        if (q.g < -LARGEUR / 2) x += -LARGEUR / 2 - q.g; if (q.d > LARGEUR / 2) x += LARGEUR / 2 - q.d; if (q.b < -HAUTEUR / 2) y += -HAUTEUR / 2 - q.b; if (q.h > HAUTEUR / 2) y += HAUTEUR / 2 - q.h;
        m.aller(a, x, y);
    },
    sensRotation: (m, T, b) => { T.qui.rot = b.c.S; m.redessin = true; },

    *direSec(m, T, b) { m.bulle(T.qui, 'dire', m.v(T, b, 'T')); const x = T.qui.bulle; yield* m.patienter(m.n(T, b, 'S') * 1000); if (T.qui.bulle === x) { T.qui.bulle = null; m.redessin = true; } },
    dire: (m, T, b) => m.bulle(T.qui, 'dire', m.v(T, b, 'T')),
    *penserSec(m, T, b) { m.bulle(T.qui, 'penser', m.v(T, b, 'T')); const x = T.qui.bulle; yield* m.patienter(m.n(T, b, 'S') * 1000); if (T.qui.bulle === x) { T.qui.bulle = null; m.redessin = true; } },
    penser: (m, T, b) => m.bulle(T.qui, 'penser', m.v(T, b, 'T')),
    costume: (m, T, b) => { m.habiller(T.qui, m.v(T, b, 'C')); },
    costumeSuivant: (m, T) => { m.habiller(T.qui, '_suivant'); },
    fond: (m, T, b) => { m.decor(m.v(T, b, 'F')); },
    fondSuivant: (m) => { m.decor('_suivant'); },
    ajTaille: (m, T, b) => m.ajusterTaille(T.qui, T.qui.taille + m.n(T, b, 'N')),
    metTaille: (m, T, b) => m.ajusterTaille(T.qui, m.n(T, b, 'N')),
    ajEffet: (m, T, b) => { const e = T.qui.effets; e[b.c.E] = (e[b.c.E] || 0) + m.n(T, b, 'N'); m.redessin = true; },
    metEffet: (m, T, b) => { T.qui.effets[b.c.E] = m.n(T, b, 'N'); m.redessin = true; },
    sansEffets: (m, T) => { T.qui.effets = {}; m.redessin = true; },
    montrer: (m, T) => { if (!T.qui.scene) { T.qui.visible = true; m.redessin = true; } },
    cacher: (m, T) => { if (!T.qui.scene) { T.qui.visible = false; m.redessin = true; } },
    plan: (m, T, b) => { const a = T.qui; if (a.scene) return; const l = m.acteurs.filter(x => x !== a); if (b.c.P === 'avant') l.push(a); else l.splice(1, 0, a); m.acteurs = l; m.redessin = true; },
    couches: (m, T, b) => { const a = T.qui; if (a.scene) return; const i = m.acteurs.indexOf(a), l = m.acteurs.filter(x => x !== a), k = Math.round(m.n(T, b, 'N')) * (b.c.P === 'avant' ? 1 : -1); l.splice(Math.max(1, Math.min(l.length, i + k)), 0, a); m.acteurs = l; m.redessin = true; },

    *jouerJusque(m, T, b) { yield* m.patienter(m.hote.jouer(m.t(T, b, 'S'), T.qui) || 0); },
    jouer: (m, T, b) => { m.hote.jouer(m.t(T, b, 'S'), T.qui); },
    arreterSons: (m) => m.hote.arreterSons(),
    ajSon: (m, T, b) => { T.qui.sons[b.c.E] = (T.qui.sons[b.c.E] || 0) + m.n(T, b, 'N'); m.hote.reglerSon(T.qui); },
    metSon: (m, T, b) => { T.qui.sons[b.c.E] = m.n(T, b, 'N'); m.hote.reglerSon(T.qui); },
    sansSon: (m, T) => { T.qui.sons = { hauteur: 0, balance: 0 }; m.hote.reglerSon(T.qui); },
    ajVolume: (m, T, b) => { T.qui.volume = Math.max(0, Math.min(100, T.qui.volume + m.n(T, b, 'N'))); m.hote.reglerSon(T.qui); },
    metVolume: (m, T, b) => { T.qui.volume = Math.max(0, Math.min(100, m.n(T, b, 'N'))); m.hote.reglerSon(T.qui); },

    envoyer: (m, T, b) => { m.envoyer(m.t(T, b, 'M')); },
    *envoyerAttendre(m, T, b) { const l = m.envoyer(m.t(T, b, 'M')); while (l.some(x => !x.mort)) yield 'image'; },

    *attendre(m, T, b) { yield* m.patienter(Math.max(0, m.n(T, b, 'S')) * 1000); },
    *repeter(m, T, b) { const n = Math.round(m.n(T, b, 'N')); for (let i = 0; i < n; i++) { const s = yield* m.derouler(b.d, T); if (s) return s; yield* m.tour(T); } return undefined; },
    *indefiniment(m, T, b) { for (;;) { const s = yield* m.derouler(b.d, T); if (s) return s; yield* m.tour(T); } },
    *si(m, T, b) { return m.c(T, b, 'C') ? yield* m.derouler(b.d, T) : undefined; },
    *sinon(m, T, b) { return yield* m.derouler(m.c(T, b, 'C') ? b.d : b.e, T); },
    *attendreQue(m, T, b) { while (!m.c(T, b, 'C')) yield 'image'; },
    *jusqua(m, T, b) { while (!m.c(T, b, 'C')) { const s = yield* m.derouler(b.d, T); if (s) return s; yield* m.tour(T); } return undefined; },
    stop: (m, T, b) => { if (b.c.Q === 'tout') { m.arreter(); return 'fin'; } if (b.c.Q === 'autres') { for (const x of m.fils) if (x !== T && x.qui === T.qui) x.mort = true; return undefined; } return 'proc'; },
    cloner: (m, T, b) => m.cloner(T, m.v(T, b, 'QUI')),
    supprimerClone: (m, T) => { if (!T.qui.clone) return undefined; m.enlever(T.qui); return 'fin'; },

    *demander(m, T, b) {
        const q = { qui: T.qui, texte: m.t(T, b, 'T') }; m.questions.push(q);
        while (m.questions[0] !== q) yield 'image';
        // LE LUTIN VISIBLE POSE SA QUESTION EN BULLE ; caché, elle s'écrit au-dessus de la case.
        const bulle = !T.qui.scene && T.qui.visible; if (bulle) m.bulle(T.qui, 'dire', q.texte);
        let r = null; m.hote.demander(bulle ? '' : q.texte, (x) => { r = String(x); });
        while (r === null) yield 'image';
        m.reponse = r; m.questions.shift(); if (bulle) { T.qui.bulle = null; m.redessin = true; }
    },
    glissable: (m, T, b) => { T.qui.glissable = b.c.S === 'oui'; },
    razChrono: (m) => { m.debutChrono = m.hote.maintenant(); m.fronts.clear(); },

    metVar: (m, T, b) => { const B = m.boite(T, b.c.V); if (B) { B.set(b.c.V, m.v(T, b, 'N')); m.temoin = true; } },
    ajVar: (m, T, b) => { const B = m.boite(T, b.c.V); if (B) { B.set(b.c.V, net(nombre(B.get(b.c.V)) + m.n(T, b, 'N'))); m.temoin = true; } },
    montreVar: (m, T, b) => m.hote.montrerTemoin && m.hote.montrerTemoin('variable', b.c.V, true),
    cacheVar: (m, T, b) => m.hote.montrerTemoin && m.hote.montrerTemoin('variable', b.c.V, false),
    ajListe: (m, T, b) => { const l = m.liste(T, b.c.L); if (l.length < 200000) l.push(m.v(T, b, 'T')); m.temoin = true; },
    supListe: (m, T, b) => { const l = m.liste(T, b.c.L), v = m.v(T, b, 'N'); if (/^(tout|all)/i.test(String(v))) l.length = 0; else { const i = place(m, v, l.length); if (i > 0) l.splice(i - 1, 1); } m.temoin = true; },
    videListe: (m, T, b) => { m.liste(T, b.c.L).length = 0; m.temoin = true; },
    insListe: (m, T, b) => { const l = m.liste(T, b.c.L), i = place(m, m.v(T, b, 'N'), l.length, 1); if (i > 0) l.splice(i - 1, 0, m.v(T, b, 'T')); m.temoin = true; },
    remListe: (m, T, b) => { const l = m.liste(T, b.c.L), i = place(m, m.v(T, b, 'N'), l.length); if (i > 0) l[i - 1] = m.v(T, b, 'T'); m.temoin = true; },
    montreListe: (m, T, b) => m.hote.montrerTemoin && m.hote.montrerTemoin('liste', b.c.L, true),
    cacheListe: (m, T, b) => m.hote.montrerTemoin && m.hote.montrerTemoin('liste', b.c.L, false),

    *appel(m, T, b) {
        const avant = T.params, vite = T.rapide; let r;
        T.fond = (T.fond || 0) + 1; if (T.fond > 1000) throw new RangeError('trop d\'appels imbriqués');
        for (;;) {
            const s = T.qui.modele.scripts.find(x => x.blocs[0].op === 'definition' && x.blocs[0].proc === b.proc), proc = T.qui.modele.procs[b.proc];
            if (!s || !proc) break;
            const params = {}; (proc.m || []).forEach((x, i) => { if (x.p) params[x.nom] = x.p === 'b' ? m.c(T, b, `P${i}`) : m.v(T, b, `P${i}`); });
            T.params = params; if (proc.rapide && !T.rapide) T.rapide = montre();
            // UN BLOC QUI S'APPELLE LUI-MÊME rend la main à chaque appel : sans cela, la récursion sans fin gèle la page.
            yield* m.tour(T);
            // LE DERNIER BLOC EST UN APPEL : on y va sans s'empiler. « définir jouer… jouer » est
            // une boucle de jeu courante ; mesuré, elle s'arrêtait après 1605 tours, Scratch jamais.
            const l = s.blocs.slice(1), fin = l[l.length - 1], suite = fin && fin.op === 'appel' ? fin : null;
            r = yield* m.derouler(suite ? l.slice(0, -1) : l, T);
            if (!suite || r) break;
            b = suite;
        }
        T.fond--; T.params = avant; T.rapide = vite;
        return r === 'fin' ? r : undefined;
    },

    effacerTout: (m) => { m.hote.effacerStylo(); m.redessin = true; },
    estampiller: (m, T) => { if (!T.qui.scene) { m.hote.estampiller(T.qui); m.redessin = true; } },
    styloBas: (m, T) => { const a = T.qui; if (a.scene) return; a.stylo.bas = true; m.hote.ligne(a.x, a.y, a.x, a.y, a.stylo); m.redessin = true; },
    styloHaut: (m, T) => { if (!T.qui.scene) T.qui.stylo.bas = false; },
    styloCouleur: (m, T, b) => { if (!T.qui.scene) Object.assign(T.qui.stylo, styloCouleur(m.v(T, b, 'C'))); },
    ajStylo: (m, T, b) => { if (!T.qui.scene) reglerStylo(T.qui, b.c.Q, T.qui.stylo[REGLAGE[b.c.Q]] + m.n(T, b, 'N')); },
    metStylo: (m, T, b) => { if (!T.qui.scene) reglerStylo(T.qui, b.c.Q, m.n(T, b, 'N')); },
    ajTailleStylo: (m, T, b) => { if (!T.qui.scene) T.qui.stylo.taille = Math.max(1, Math.min(1200, T.qui.stylo.taille + m.n(T, b, 'N'))); },
    metTailleStylo: (m, T, b) => { if (!T.qui.scene) T.qui.stylo.taille = Math.max(1, Math.min(1200, m.n(T, b, 'N'))); }
};

// ── CE QUE RÉPOND CHAQUE BLOC ROND OU POINTU ─────────────────────────────────

const F = { abs: Math.abs, plancher: Math.floor, plafond: Math.ceil, racine: Math.sqrt, sin: x => net(Math.sin(x * RAD)), cos: x => net(Math.cos(x * RAD)),
    tan: x => { const a = ((x % 360) + 360) % 360; return a === 90 ? Infinity : a === 270 ? -Infinity : net(Math.tan(x * RAD)); }, asin: x => net(Math.asin(x) / RAD), acos: x => net(Math.acos(x) / RAD), atan: x => net(Math.atan(x) / RAD), ln: Math.log, log: x => Math.log(x) / Math.LN10, exp: Math.exp, dix: x => 10 ** x };
const numNom = (a, q) => (q === 'nom' ? a.costumes[a.costume].nom : a.costume + 1);

export const REPOND = {
    x: (m, T) => net(T.qui.x || 0), y: (m, T) => net(T.qui.y || 0), direction: (m, T) => net(T.qui.dir ?? 90),
    costumeNo: (m, T, b) => numNom(T.qui, b.c.Q), fondNo: (m, T, b) => numNom(m.scene, b.c.Q), taille: (m, T) => Math.round(T.qui.taille ?? 100), volume: (m, T) => T.qui.volume,
    toucheObjet: (m, T, b) => { const q = m.v(T, b, 'QUI'); return !T.qui.scene && !!m.hote.touche(T.qui, q === '_souris' || q === '_bord' ? q : texte(q)); },
    toucheCouleur: (m, T, b) => !T.qui.scene && !!m.hote.toucheCouleur(T.qui, m.v(T, b, 'C'), null),
    couleurSurCouleur: (m, T, b) => !T.qui.scene && !!m.hote.toucheCouleur(T.qui, m.v(T, b, 'D'), m.v(T, b, 'C')),
    distance: (m, T, b) => { const p = m.lieu(T, m.v(T, b, 'QUI')); return p && !T.qui.scene ? net(Math.hypot(p.x - T.qui.x, p.y - T.qui.y)) : 10000; },
    reponse: (m) => m.reponse,
    touchePressee: (m, T, b) => { const t = String(m.v(T, b, 'T')).toLowerCase(); return t === 'toutes' ? m.hote.touches.size > 0 : m.hote.touches.has(t); },
    sourisPressee: (m) => !!m.hote.souris.bas, sourisX: (m) => Math.round(m.hote.souris.x), sourisY: (m) => Math.round(m.hote.souris.y),
    chrono: (m) => Math.floor(m.chrono * 1000) / 1000,
    proprieteDe: (m, T, b) => {
        const nom = m.v(T, b, 'QUI'), a = nom === '_scene' ? m.scene : m.parNom(texte(nom)), p = b.c.P; if (!a) return 0;
        if (p === 'fond') return m.scene.costume + 1; if (p === 'costume') return a.costume + 1; if (p === 'nom') return a.costumes[a.costume].nom; if (['x', 'y', 'dir', 'taille', 'volume'].includes(p)) return net(a[p] || 0);
        return a.vars.has(p) ? a.vars.get(p) : 0;
    },
    date: (m, T, b) => { const d = new Date(m.hote.maintenant()); return { annee: d.getFullYear(), mois: d.getMonth() + 1, jour: d.getDate(), semaine: d.getDay() + 1, heure: d.getHours(), minute: d.getMinutes(), seconde: d.getSeconds() }[b.c.Q]; },
    jours2000: (m) => { const d = new Date(m.hote.maintenant()), z = new Date(2000, 0, 1); return (d - z - (d.getTimezoneOffset() - z.getTimezoneOffset()) * 60000) / 86400000; },
    utilisateur: (m) => m.hote.utilisateur,

    // 0,1 + 0,2 fait 0,3 : Scratch affiche 0.30000000000000004, et un élève de cinquième n'a pas à voir cela.
    plus: (m, T, b) => net(m.n(T, b, 'A') + m.n(T, b, 'B')), moins: (m, T, b) => net(m.n(T, b, 'A') - m.n(T, b, 'B')), fois: (m, T, b) => net(m.n(T, b, 'A') * m.n(T, b, 'B')), divise: (m, T, b) => m.n(T, b, 'A') / m.n(T, b, 'B'),
    hasard: (m, T, b) => {
        const s = m.v(T, b, 'A'), t = m.v(T, b, 'B'), a = Math.min(nombre(s), nombre(t)), z = Math.max(nombre(s), nombre(t)), virgule = (x) => (typeof x === 'number' ? !Number.isInteger(x) : /[.,]/.test(String(x)));
        return a === z ? a : virgule(s) || virgule(t) ? a + m.hote.hasard() * (z - a) : a + Math.floor(m.hote.hasard() * (z - a + 1));
    },
    superieur: (m, T, b) => comparer(m.v(T, b, 'A'), m.v(T, b, 'B')) > 0, inferieur: (m, T, b) => comparer(m.v(T, b, 'A'), m.v(T, b, 'B')) < 0, egal: (m, T, b) => comparer(m.v(T, b, 'A'), m.v(T, b, 'B')) === 0,
    et: (m, T, b) => m.c(T, b, 'A') && m.c(T, b, 'B'), ou: (m, T, b) => m.c(T, b, 'A') || m.c(T, b, 'B'), non: (m, T, b) => !m.c(T, b, 'A'),
    regrouper: (m, T, b) => m.t(T, b, 'A') + m.t(T, b, 'B'), lettre: (m, T, b) => [...m.t(T, b, 'T')][Math.floor(m.n(T, b, 'N')) - 1] ?? '', longueur: (m, T, b) => [...m.t(T, b, 'T')].length,
    contient: (m, T, b) => m.t(T, b, 'A').toLowerCase().includes(m.t(T, b, 'B').toLowerCase()),
    modulo: (m, T, b) => { const n = m.n(T, b, 'B'); let r = m.n(T, b, 'A') % n; if (r / n < 0) r += n; return net(r); },
    arrondi: (m, T, b) => Math.round(m.n(T, b, 'N')), fonction: (m, T, b) => F[b.c.F](m.n(T, b, 'N')),

    variable: (m, T, b) => { const B = m.boite(T, b.c.V); return B ? B.get(b.c.V) : 0; },
    liste: (m, T, b) => { const l = m.liste(T, b.c.L).map(texte); return l.join(l.every(x => x.length === 1) ? '' : ' '); },
    element: (m, T, b) => { const l = m.liste(T, b.c.L), i = place(m, m.v(T, b, 'N'), l.length); return i > 0 ? l[i - 1] : ''; },
    position: (m, T, b) => { const v = m.v(T, b, 'T'); return m.liste(T, b.c.L).findIndex(x => comparer(x, v) === 0) + 1; },
    longListe: (m, T, b) => m.liste(T, b.c.L).length, contListe: (m, T, b) => { const v = m.v(T, b, 'T'); return m.liste(T, b.c.L).some(x => comparer(x, v) === 0); },
    param: (m, T, b) => (T.params && b.c.V in T.params ? T.params[b.c.V] : 0), paramB: (m, T, b) => (T.params && b.c.V in T.params ? vrai(T.params[b.c.V]) : false)
};
