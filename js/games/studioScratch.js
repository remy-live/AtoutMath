// LE STUDIO SCRATCH — l'écran : la palette, l'espace, la scène, les lutins.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 24 décembre : « J'aimerais que tu vérifies le studio scratch que tu
// ajoutes les fonctions qui n'y sont pas variables comprise pour que l'on ait
// presque comme le scratch d'origine et surtout qu'il n'y ait aucun bug et que
// l'on puisse bien serrer les blocs ».
//
// IL REMPLACE L'ATELIER LIBRE (`geo-chat-libre`), et lui seul. Les vingt et une
// figures du Chat Géomètre gardent leur machine et leur écran : là-bas on repasse
// un tracé noté, avec huit blocs choisis ; ici on programme ce qu'on veut.
//
// RIEN NE SE PERD : le projet s'enregistre tout seul sur l'appareil, à chaque
// geste. « Projet » en garde une trentaine, et les met dans un fichier.
//
// AUCUNE BIBLIOTHÈQUE. Les blocs : core/studio/blocs.js ; leur dessin :
// dessin.js ; l'assemblage : espace.js ; l'exécution : machine.js ; la scène :
// scene.js. Ce fichier-ci les relie.

import { BaseGame } from '../core/BaseGame.js';
import { state } from '../core/state.js';
import { getActiveProfileId, getActiveProfile } from '../core/profile.js';
import { BLOCS, FAMILLES, PALETTE, PROPRIETES, COULEUR, estReponse, estChapeau } from '../core/studio/blocs.js';
import { mesure, rendre, avecSignes } from '../core/studio/dessin.js';
import { creerEspace, ZOOM } from '../core/studio/espace.js';
import { creerScene, nomDeTouche } from '../core/studio/scene.js';
import { Machine, montrerValeur, nombre } from '../core/studio/machine.js';
import { projetNeuf, relire, blocNeuf, lutinNeuf, neufId, objets, blocsDe, parcourir, texteDeProc, casesDeProc } from '../core/studio/projet.js';
import { LUTINS, FONDS, nomDuLutin, dessinDe } from '../core/studio/costumes.js';
import { EXEMPLES } from '../core/studio/exemples.js';
import { STYLE_STUDIO } from './studioScratchStyle.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CLE = 'atoutmath.studio.', PROJETS_MAX = 30;

export function monterStudio(racine, o = {}) {
    racine.innerHTML = `<style>${STYLE_STUDIO}</style><div class="st" tabindex="-1">
        <header class="st-barre">
            <button type="button" class="st-btn" data-a="projet" aria-haspopup="menu" aria-label="Projet">📁<span class="st-mot"> Projet</span> ▾</button>
            <input class="st-nom" type="text" maxlength="40" aria-label="Le nom du projet" spellcheck="false">
            <button type="button" class="st-btn st-btn--rond" data-a="annuler" title="Annuler" aria-label="Annuler">↶</button>
            <button type="button" class="st-btn st-btn--rond" data-a="retablir" title="Rétablir" aria-label="Rétablir">↷</button>
            <span class="st-garde" role="status"></span>
            <button type="button" class="st-btn" data-a="aide" aria-label="Aide">❔<span class="st-mot"> Aide</span></button>
            ${o.fini ? '<button type="button" class="st-btn st-btn--fini" data-a="fini">✓ J\'ai fini</button>' : ''}
        </header>
        <div class="st-corps">
            <nav class="st-familles" aria-label="Les familles de blocs">${FAMILLES.map(([k, nom, c, , b]) => `<button type="button" data-f="${k}"><i style="background:${c};border-color:${b}"></i>${nom}</button>`).join('')}</nav>
            <div class="st-palette" aria-label="Les blocs"></div>
            <div class="st-espace"><svg class="st-svg" xmlns="http://www.w3.org/2000/svg" aria-label="L'espace de programmation"></svg>
                <div class="st-zoom"><button type="button" data-a="zoom+" aria-label="Agrandir les blocs">+</button><button type="button" data-a="zoom-" aria-label="Réduire les blocs">−</button><button type="button" data-a="zoom=" aria-label="Taille normale, tout revoir">=</button></div></div>
            <aside class="st-droite">
                <div class="st-commandes"><button type="button" class="st-go" data-a="drapeau" title="Lancer" aria-label="Lancer le programme"><svg viewBox="0 0 22 22" width="26" height="26"><path d="M3 1.500v19" stroke="#45993d" stroke-width="2.600" stroke-linecap="round"/><path d="M4.300 3c5-2.600 7.500 2.400 14 .3v9.400c-6.500 2.100-9-2.900-14-.3z" fill="#4cbf56" stroke="#45993d" stroke-width="1.400" stroke-linejoin="round"/></svg></button>
                    <button type="button" class="st-stop" data-a="stop" title="Tout arrêter" aria-label="Tout arrêter"><svg viewBox="0 0 22 22" width="24" height="24"><path d="M7 1.500h8L20.500 7v8L15 20.500H7L1.500 15V7z" fill="#ec5959" stroke="#b84848" stroke-width="1.500"/></svg></button>
                    <span class="st-xy"></span><button type="button" class="st-btn st-btn--rond" data-a="plein" title="Plein écran" aria-label="Scène en plein écran">⛶</button></div>
                <div class="st-cadre"><div class="st-scene"></div></div>
                <div class="st-infos"></div>
                <div class="st-lutins"></div>
            </aside>
        </div>
        <div class="st-voile" hidden></div><div class="st-flottant" hidden></div><div class="st-dialogue" hidden></div>
    </div>`;
    const st = racine.querySelector('.st'), q = (s) => st.querySelector(s), svg = q('.st-svg'), palette = q('.st-palette'), flottant = q('.st-flottant'), dialogue = q('.st-dialogue');
    let projet = null, machine = null, courant = '', arrete = false, doigt = false, collage = null, raf = 0, dernier = 0, vivants = new Map(), noImage = 0;

    // ── MESURER LE TEXTE ──────────────────────────────────────────────────────
    const jauge = document.createElement('canvas').getContext('2d'), largeurs = new Map();
    const mesurerNu = (t) => { t = String(t); let w = largeurs.get(t); if (w === undefined) { jauge.font = '500 16px Outfit, "Helvetica Neue", Arial, sans-serif'; w = jauge.measureText(t).width; largeurs.set(t, w); } return w; };
    const mesurer = avecSignes(mesurerNu);

    const objet = () => objets(projet).find(x => x.id === courant) || projet.lutins[0] || projet.scene;
    const acteur = () => machine.acteur(objet().id);

    // ── LES MENUS QUI DÉPENDENT DU PROJET ─────────────────────────────────────
    const variablesDe = (g) => [...projet.scene[g], ...(objet().scene ? [] : objet()[g])];
    const autres = () => projet.lutins.filter(l => l !== objet()).map(l => [l.nom, l.nom]);
    function menuDe(menu, b) {
        if (Array.isArray(menu)) return menu;
        switch (menu) {
            case 'lieux': return [['_hasard', 'position aléatoire'], ['_souris', 'pointeur de souris'], ...autres()];
            case 'cibles': return [['_souris', 'pointeur de souris'], ...autres()];
            case 'touchables': return [['_souris', 'pointeur de souris'], ['_bord', 'bord'], ...autres()];
            case 'clonables': return [...(objet().scene ? [] : [['_moi', 'moi-même']]), ...autres()];
            case 'costumes': return objet().costumes.map(c => [c.nom, c.nom]);
            case 'fonds': return [...projet.scene.costumes.map(c => [c.nom, c.nom]), ...(b && b.op === 'fond' ? [['_suivant', 'arrière-plan suivant'], ['_precedent', 'arrière-plan précédent'], ['_hasard', 'arrière-plan au hasard']] : [])];
            case 'messages': return projet.messages.map(m => [m, m]);
            case 'variables': return variablesDe('vars').map(v => [v.id, v.nom]);
            case 'listes': return variablesDe('listes').map(v => [v.id, v.nom]);
            case 'objets': return [['_scene', 'Scène'], ...projet.lutins.map(l => [l.nom, l.nom])];
            case 'proprietes': { const n = b && b.a && b.a.QUI, ob = n === '_scene' ? projet.scene : projet.lutins.find(l => l.nom === n); return [...(ob && ob.scene ? PROPRIETES.filter(p => ['fond', 'volume'].includes(p[0])) : PROPRIETES.filter(p => p[0] !== 'fond')), ...((ob && ob.vars) || []).map(v => [v.id, v.nom])]; }
            default: return [];
        }
    }
    function nomDe(menu, v, b) {
        if (!menu) { if (b.op === 'variable') return (variablesDe('vars').find(x => x.id === v) || { nom: '?' }).nom; if (b.op === 'liste') return (variablesDe('listes').find(x => x.id === v) || { nom: '?' }).nom; return String(v); }
        const r = menuDe(menu, b).find(x => x[0] === v);
        return r ? r[1] : v === '' || v === undefined ? '…' : menu === 'variables' || menu === 'listes' ? '?' : String(v);
    }
    /** Un bloc de la palette, ses menus réglés sur ce qui existe dans CE projet. */
    function pret(op, plus) {
        const b = blocNeuf(op, plus);
        for (const [k, [g, , menu]] of Object.entries(BLOCS[op].args)) {
            if (typeof menu !== 'string' || menu === 'cadran') continue;
            const l = menuDe(menu, b), sac = g === 'f' ? (b.c ||= {}) : (b.a ||= {});
            if (sac[k] === '' && l.length) sac[k] = menu === 'costumes' && l.length > 1 ? l[1][0] : menu === 'objets' && l.length > 1 ? l[1][0] : l[0][0];
        }
        return b;
    }

    // ── LA PALETTE ────────────────────────────────────────────────────────────
    const modeles = new Map(); let procsVus = '';
    function peindrePalette() {
        const ctx = { objet: objet(), mesurer, mesurerNu, nomDe }, scene = objet().scene, Z = ZOOM.depart, haut = palette.scrollTop, gauche = palette.scrollLeft;
        modeles.clear(); let n = 0;
        const bloc = (b, op = b.op) => {
            const m = mesure(b, ctx), dh = m.forme === 'chapeau' ? 20 : 0, cle = `m${n++}`; modeles.set(cle, b);
            const T = BLOCS[op].temoin ? temoinDe(b) : null;
            return `<div class="st-ligne">${BLOCS[op].temoin ? `<input type="checkbox" data-temoin="${cle}" ${T && T.visible ? 'checked' : ''} aria-label="Montrer sur la scène">` : ''}<svg class="st-modele" data-m="${cle}" tabindex="0" role="button" aria-label="${esc(BLOCS[op].texte.replace(/%[A-Z]+/g, '…') || 'bloc')}" width="${Math.ceil((m.w + 2) * Z)}" height="${Math.ceil((m.h + dh + 10) * Z)}" viewBox="-1 ${-dh - 1} ${m.w + 2} ${m.h + dh + 10}">${rendre(m, 0, 0, 0, 0, ctx)}</svg></div>`;
        };
        const btn = (a, t) => `<button type="button" class="st-creer" data-a="${a}">${t}</button>`;
        const PAS_POUR_LA_SCENE = new Set(['montrer', 'cacher', 'direSec', 'dire', 'penserSec', 'penser', 'ajTaille', 'metTaille', 'plan', 'couches', 'taille', 'costume', 'costumeSuivant', 'costumeNo', 'quandClone', 'supprimerClone', 'toucheObjet', 'toucheCouleur', 'couleurSurCouleur', 'distance', 'glissable', 'estampiller', 'styloBas', 'styloHaut', 'styloCouleur', 'ajStylo', 'metStylo', 'ajTailleStylo', 'metTailleStylo']);
        palette.innerHTML = FAMILLES.map(([f, nom]) => {
            let s = `<section data-f="${f}"><h3>${nom}</h3>`;
            if (f === 'mouvement' && scene) return s + '<p class="st-note">La scène est sélectionnée : elle ne bouge pas. Choisissez un lutin.</p></section>'.replace('Choisissez', 'Choisis');
            if (f === 'variables') s += btn('variable+', 'Créer une variable') + variablesDe('vars').map(v => bloc(blocNeuf('variable', { c: { V: v.id } }))).join('');
            if (f === 'listes') s += btn('liste+', 'Créer une liste') + variablesDe('listes').map(v => bloc(blocNeuf('liste', { c: { L: v.id } }))).join('');
            if (f === 'mesblocs') return s + btn('bloc+', 'Créer un bloc') + Object.entries(objet().procs).map(([id, p]) => bloc({ id: neufId(), op: 'appel', proc: id, a: Object.fromEntries(casesDeProc(p).filter(x => x.p !== 'b').map(x => [x.cle, ''])) })).join('') + '</section>';
            if ((f === 'variables' && !variablesDe('vars').length) || (f === 'listes' && !variablesDe('listes').length)) return s + '</section>';
            return s + PALETTE[f].filter(op => !scene || !PAS_POUR_LA_SCENE.has(op)).map(op => (op === '-' ? '<hr>' : bloc(pret(op)))).join('') + '</section>';
        }).join('');
        palette.scrollTop = haut; palette.scrollLeft = gauche; procsVus = objet().id + JSON.stringify(objet().procs);
    }
    palette.addEventListener('scroll', () => { const R = palette.getBoundingClientRect(), e = etroit(), y = (e ? R.left : R.top) + 60; let f = 'mouvement'; palette.querySelectorAll('section').forEach(s => { const r = s.getBoundingClientRect(); if ((e ? r.left : r.top) < y) f = s.dataset.f; }); allumerFamille(f); }, { passive: true });
    const allumerFamille = (f) => q('.st-familles').querySelectorAll('button').forEach(b => { const on = b.dataset.f === f; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); if (on && etroit()) b.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
    // PRENDRE UN BLOC DE LA PALETTE : à la souris, dès qu'il bouge ; au doigt, vers
    // la droite (ou vers le haut, au téléphone) — de haut en bas, la palette défile.
    let tire = null;
    palette.addEventListener('pointerdown', (e) => { const m = e.target.closest('.st-modele'); fermer(); if (!m || e.button) return; const r = m.getBoundingClientRect(), v = m.viewBox.baseVal; tire = { m, id: e.pointerId, x: e.clientX, y: e.clientY, dx: (e.clientX - r.left) / ZOOM.depart + v.x, dy: (e.clientY - r.top) / ZOOM.depart + v.y }; });
    const surTire = (e) => {
        if (!tire || e.pointerId !== tire.id) return; const dx = e.clientX - tire.x, dy = e.clientY - tire.y;
        if (e.pointerType === 'touch' ? !(etroit() ? -dy > 9 && -dy > Math.abs(dx) : Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy)) : Math.hypot(dx, dy) < 4) return;
        const t = tire, b = JSON.parse(JSON.stringify(modeles.get(t.m.dataset.m))); tire = null; b.id = neufId(); for (const x of parcourir([b])) x.id = neufId();
        if (etroit()) st.classList.remove('st--tiroir');
        espace.prendre(b, t.dx, t.dy, e);
    };
    const finTire = (e) => { if (!tire || e.pointerId !== tire.id) return; const t = tire; tire = null; if (e.type === 'pointercancel') return; if (Math.hypot(e.clientX - t.x, e.clientY - t.y) < 6) essayerModele(t.m); };
    window.addEventListener('pointermove', surTire); window.addEventListener('pointerup', finTire); window.addEventListener('pointercancel', finTire);
    /** Toucher un bloc de la palette : comme dans Scratch, il s'exécute sans être posé. Entrée, ou un double appui, le pose. */
    let dernierModele = [null, 0];
    function essayerModele(m) { const b = modeles.get(m.dataset.m), t = Date.now(); if (dernierModele[0] === m && t - dernierModele[1] < 420) { dernierModele = [null, 0]; poser(b); return; } dernierModele = [m, t]; executer({ b, script: { blocs: [b] } }, m.getBoundingClientRect()); }
    const poser = (b) => { const c = JSON.parse(JSON.stringify(b)); for (const x of parcourir([c])) x.id = neufId(); espace.ajouter(c); };
    palette.addEventListener('keydown', (e) => { const m = e.target.closest('.st-modele'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); poser(modeles.get(m.dataset.m)); } });
    palette.addEventListener('change', (e) => { const k = e.target.dataset.temoin; if (k) { montrerTemoin(modeles.get(k), e.target.checked); } });
    palette.addEventListener('contextmenu', (e) => { const m = e.target.closest('.st-modele'); if (!m) return; e.preventDefault(); const b = modeles.get(m.dataset.m); if (b.op === 'variable' || b.op === 'liste') menuVariable(b.op, b.c.V || b.c.L, e.clientX, e.clientY); else if (b.op === 'appel') menuProc(b.proc, e.clientX, e.clientY); });

    // ── L'ESPACE ──────────────────────────────────────────────────────────────
    const etroit = () => st.classList.contains('st--etroit');
    const espace = creerEspace({
        svg, voile: q('.st-voile'), objet, mesurer, mesurerNu, nomDe, fermer, parId: (id) => objets(projet).find(x => x.id === id), montrer: (ob) => { courant = ob.id; toutPeindre(false); },
        surLaPalette: (x, y) => { const e = q('.st-espace').getBoundingClientRect(), d = q('.st-droite').getBoundingClientRect(); return etroit() ? y > e.bottom : x < e.left && !(x > d.left && x < d.right); },
        surUneCarte: (x, y) => { const c = racine.elementsFromPoint(x, y).find(e => e.dataset && e.dataset.l && e.dataset.l !== objet().id); return c ? objets(projet).find(l => l.id === c.dataset.l) || null : null; },
        copierVers: (ob, blocs) => { espace.recevoir(ob, adapter(ob, objet(), blocs)); garde(`Copié chez « ${ob.nom} ».`); },
        // UNE DÉFINITION QUI SERT ENCORE NE SE JETTE PAS : les appels resteraient sans rien derrière.
        refuse: (blocs) => { const d = blocs[0].op === 'definition' && [...blocsDe(objet())].some(b => b.op === 'appel' && b.proc === blocs[0].proc); if (d) garde('Ce bloc sert encore : retire-le d\'abord du programme.'); return d; },
        change: () => { accorder(); garder(); boutons(); }, editer, clic: (r, x, y) => { if (r) executer(r, { left: x, top: y, right: x, width: 0 }); }, menu: menuBloc
    });
    /** « Mes blocs » suit les définitions écrites : jetée, le bloc s'en va ; annulée, il revient. */
    function accorder() {
        const ob = objet(), la = new Set(ob.scripts.filter(s => s.blocs[0].op === 'definition').map(s => s.blocs[0].proc));
        if (!espace.tient()) for (const id of Object.keys(ob.procs)) if (!la.has(id)) delete ob.procs[id];
        const vu = ob.id + JSON.stringify(ob.procs); if (vu !== procsVus) peindrePalette();
    }
    /**
     * DES BLOCS QUI CHANGENT DE LUTIN emmènent ce qu'il leur faut : une variable
     * « pour ce lutin seulement » est retrouvée par son nom ou créée, un bloc
     * fabriqué arrive avec sa définition. Sans quoi la copie serait pleine de « ? ».
     */
    function adapter(vers, de, blocs) {
        const l = JSON.parse(JSON.stringify(blocs));
        for (const [g, k] of [['vars', 'V'], ['listes', 'L']]) for (const b of parcourir(l)) {
            const v = b.c && b.c[k] && b.op !== 'param' && b.op !== 'paramB' && de[g].find(x => x.id === b.c[k]); if (!v || de.scene) continue;
            const chez = vers.scene ? projet.scene : vers; let w = chez[g].find(x => x.nom === v.nom);
            if (!w) { w = { id: neufId('v'), nom: v.nom, v: JSON.parse(JSON.stringify(v.v)) }; chez[g].push(w); } b.c[k] = w.id;
        }
        const noms = new Map(), signe = (p) => JSON.stringify(p.m);
        for (const b of parcourir(l)) if (b.op === 'appel' && de.procs[b.proc]) {
            if (!noms.has(b.proc)) {
                const P = de.procs[b.proc], deja = Object.entries(vers.procs).find(([, p]) => signe(p) === signe(P)); noms.set(b.proc, deja ? deja[0] : neufId('p'));
                if (!deja) { const id = noms.get(b.proc), d = de.scripts.find(s => s.blocs[0].op === 'definition' && s.blocs[0].proc === b.proc); vers.procs[id] = JSON.parse(JSON.stringify(P)); if (d) { const c = adapter(vers, { ...de, procs: { ...de.procs, [b.proc]: undefined } }, d.blocs); for (const x of parcourir(c)) if (x.proc === b.proc) x.proc = id; espace.recevoir(vers, c); } }
            }
            b.proc = noms.get(b.proc);
        }
        machine.recharger(); return l;
    }
    const boutons = () => { const p = espace.peut(); q('[data-a="annuler"]').disabled = !p.annuler; q('[data-a="retablir"]').disabled = !p.retablir; };
    /** Toucher un bloc l'exécute, seul ou avec toute sa pile ; un bloc rond dit ce qu'il vaut. */
    function executer(r, ou) {
        const T = r.script.blocs[0], qui = acteur();
        if (estReponse(r.script.blocs.length === 1 ? T.op : 'drapeau') || estReponse(r.b.op)) { const b = estReponse(r.b.op) ? r.b : T; let v; try { v = machine.val({ qui, params: null }, b); } catch (e) { v = '?'; } dire(montrerValeur(v), ou); return; }
        const tourne = machine.fils.find(x => x.qui === qui && x.tete === T.id);
        if (tourne) tourne.mort = true; else machine.lancer(qui, r.script.blocs);
    }
    function dire(t, ou) { flotter(`<div class="st-valeur">${esc(t === '' ? '(vide)' : t)}</div>`, ou.left + (ou.width || 0) / 2, ou.top - 8, 'haut'); clearTimeout(dire.t); dire.t = setTimeout(() => { if (flottant.querySelector('.st-valeur')) fermer(); }, 2600); }

    // ── CE QUI FLOTTE : menus, champs, cadran, couleurs ──────────────────────
    let quandFerme = null;
    function flotter(html, x, y, ou = 'bas') {
        fermer(); flottant.innerHTML = html; flottant.hidden = false;
        const R = st.getBoundingClientRect(), r = flottant.getBoundingClientRect(); let X = x - R.left - r.width / 2, Y = ou === 'haut' ? y - R.top - r.height : y - R.top + 6;
        if (ou === 'coin') { X = x - R.left; Y = y - R.top; }
        if (Y + r.height > R.height - 6) Y = Math.max(6, (ou === 'coin' ? R.height - 6 : y - R.top - 44) - r.height);
        flottant.style.left = `${Math.max(6, Math.min(R.width - r.width - 6, X))}px`; flottant.style.top = `${Math.max(6, Y)}px`;
        return flottant;
    }
    function fermer() { if (flottant.hidden) return; const f = quandFerme; quandFerme = null; if (f) f(); flottant.hidden = true; flottant.innerHTML = ''; }
    /** Un menu : [texte, geste] ; un geste absent grise la ligne, '-' sépare. */
    function menu(l, x, y, ou = 'coin') {
        const f = flotter(`<div class="st-menu" role="menu">${l.map((m, i) => (m === '-' ? '<hr>' : `<button type="button" role="menuitem" data-i="${i}" ${m[1] ? '' : 'disabled'} class="${m[2] || ''}">${esc(m[0])}</button>`)).join('')}</div>`, x, y, ou);
        f.onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const g = l[+b.dataset.i][1]; fermer(); g(); };
        const on = f.querySelector('.on'); if (on) on.scrollIntoView({ block: 'center' });
        return f;
    }

    /** Une valeur touchée dans un bloc : on la change sur place. */
    function editer(b, k, genre, el) {
        const [, , menuK] = b.op === 'appel' ? ['s'] : BLOCS[b.op].args[k], r = el.getBoundingClientRect(), sac = genre === 'f' ? b.c : (b.a ||= {});
        const avant = espace.etat(), poserV = (v) => { if (sac[k] === v) return; sac[k] = v; espace.retenir(avant); espace.change(); };
        if (genre === 'm' || genre === 'f') {
            const l = menuDe(menuK, b).map(([v, t]) => [t, () => poserV(v), v === sac[k] ? 'on' : '']);
            if (menuK === 'messages') l.push('-', ['Nouveau message…', () => demanderNom('Nouveau message', 'Le nom du message', '', (n) => { if (!projet.messages.includes(n)) projet.messages.push(n); poserV(n); peindrePalette(); })]);
            if (menuK === 'variables' || menuK === 'listes') l.push('-', ...actionsVariable(menuK === 'variables' ? 'variable' : 'liste', sac[k]));
            menu(l.length ? l : [['(rien à choisir)', null]], r.left, r.bottom + 4); return;
        }
        if (genre === 'k') { couleurs(sac[k], r, poserV); return; }
        // UN NOMBRE, UN TEXTE : le champ se pose sur la case, et garde ce qu'on a tapé en le quittant.
        // L'ancien atelier rendait l'ancienne valeur : « 120 » tapé puis Lancer, il lançait 50.
        const Z = el.getBoundingClientRect().height / 32, n = genre === 'n', depart = String(sac[k] ?? '').replace('.', n || typeof sac[k] === 'number' ? ',' : '.');
        const f = flotter(`<input class="st-champ" type="text" autocomplete="off" spellcheck="false" ${n && doigt ? 'readonly inputmode="none"' : ''} aria-label="${n ? 'Un nombre' : 'Un texte'}">${n && doigt ? `<div class="st-pave">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', ','].map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}<button type="button" data-t="⌫">⌫</button><button type="button" class="ok" data-t="ok">OK</button></div>` : ''}${menuK === 'cadran' ? '<svg class="st-cadran" viewBox="-60 -60 120 120" width="132" height="132"><circle r="54" fill="#4C97FF"/><circle r="54" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="1 13.137"/><g class="aig"><path d="M0 0V-38" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cy="-42" r="11" fill="#fff"/></g></svg>' : ''}`, r.left + r.width / 2, r.top, 'coin');
        const c = f.querySelector('.st-champ'), R = st.getBoundingClientRect(); let premier = true;
        const large = () => { const w = Math.max(r.width, (mesurerNu(c.value) + 26) * Z); c.style.width = `${w}px`; };
        c.style.height = `${32 * Z}px`; c.style.fontSize = `${16 * Z}px`; c.value = depart; large();
        f.style.left = `${Math.max(2, Math.min(R.width - f.offsetWidth - 2, r.left - R.left))}px`; f.style.top = `${r.top - R.top}px`;
        if (f.getBoundingClientRect().bottom > R.bottom - 4) f.style.top = `${Math.max(4, R.height - f.offsetHeight - 4)}px`;
        let annule = false;
        quandFerme = () => { if (annule || c.value === depart) return; const t = c.value.trim(), x = Number(t.replace(',', '.').replace('−', '-')); poserV(n ? (t === '' ? '' : Number.isNaN(x) ? 0 : x) : c.value); };
        c.oninput = () => { if (n) c.value = c.value.replace(/[^\d.,eE+\-−]/g, ''); large(); };
        c.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); fermer(); st.focus({ preventScroll: true }); } else if (e.key === 'Escape') { annule = true; fermer(); st.focus({ preventScroll: true }); } };
        const pave = f.querySelector('.st-pave'); if (pave) pave.onclick = (e) => { const t = e.target.dataset.t; if (!t) return; if (t === 'ok') { fermer(); return; } if (t === '⌫') c.value = premier ? '' : c.value.slice(0, -1); else if (t === '−') c.value = c.value.startsWith('-') ? c.value.slice(1) : '-' + (premier ? '' : c.value); else c.value = premier ? t : c.value + t; premier = false; large(); };
        const cadran = f.querySelector('.st-cadran'); if (cadran) { const montrer = () => cadran.querySelector('.aig').setAttribute('transform', `rotate(${nombre(c.value)})`); montrer(); const vise = (e) => { const z = cadran.getBoundingClientRect(); let a = Math.round(Math.atan2(e.clientX - z.left - z.width / 2, -(e.clientY - z.top - z.height / 2)) * 180 / Math.PI / 15) * 15; if (a <= -180) a = 180; c.value = String(a); premier = true; montrer(); large(); }; cadran.onpointerdown = (e) => { cadran.setPointerCapture(e.pointerId); vise(e); cadran.onpointermove = vise; }; cadran.onpointerup = () => { cadran.onpointermove = null; }; c.addEventListener('input', montrer); }
        // LE FOYER SE DONNE APRÈS LE CLIC : pendant, le navigateur le reprend aussitôt — c'est ce qui empêchait de taper un nombre dans l'ancien atelier.
        setTimeout(() => { if (c.isConnected) { c.focus({ preventScroll: true }); c.select(); } }, 0);
    }
    function couleurs(v, r, poserV) {
        const hsv = (hex) => { const n = parseInt(hex.slice(1), 16), a = [n >> 16 & 255, n >> 8 & 255, n & 255].map(x => x / 255), M = Math.max(...a), d = M - Math.min(...a), h = !d ? 0 : M === a[0] ? ((a[1] - a[2]) / d + 6) % 6 : M === a[1] ? (a[2] - a[0]) / d + 2 : (a[0] - a[1]) / d + 4; return [h / 6 * 100, M ? d / M * 100 : 0, M * 100]; };
        const hex = ([h, s, b]) => { const H = h / 100 * 6, S = s / 100, V = b / 100, f = (n) => { const k = (n + H) % 6; return Math.round(255 * (V - V * S * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(5)}${f(3)}${f(1)}`; };
        let c = /^#[0-9a-f]{6}$/i.test(v) ? v : '#2f6fd0', t = hsv(c);
        const f = flotter(`<div class="st-couleurs"><div class="st-nuancier">${['#e4483a', '#f08a1c', '#f5c518', '#2f9e5b', '#12b3a6', '#2f6fd0', '#8a4bc0', '#e0559a', '#8b5a2b', '#000000', '#808080', '#ffffff'].map(x => `<button type="button" data-c="${x}" style="background:${x}" aria-label="${x}"></button>`).join('')}</div>
            ${['Couleur', 'Saturation', 'Luminosité'].map((n, i) => `<label>${n}<input type="range" min="0" max="100" data-r="${i}" value="${t[i]}"></label>`).join('')}<div class="st-couleur-bas"><i></i><button type="button" class="st-btn" data-pipette>💧 Pipette</button></div></div>`, r.left + r.width / 2, r.bottom);
        const vu = () => { f.querySelector('i').style.background = c; }; vu(); quandFerme = () => { if (c !== v) poserV(c); };
        f.oninput = (e) => { t[+e.target.dataset.r] = +e.target.value; c = hex(t); vu(); };
        f.onclick = (e) => { const x = e.target.dataset.c; if (x) { c = x; fermer(); } else if (e.target.closest('[data-pipette]')) { quandFerme = null; fermer(); st.classList.add('st--pipette'); garde('Touche la couleur voulue sur la scène.'); const prend = (ev) => { ev.preventDefault(); ev.stopPropagation(); st.classList.remove('st--pipette'); garde(''); if (scene.ecran === ev.target) { c = scene.couleurEn(ev.clientX, ev.clientY); poserV(c); } }; st.addEventListener('pointerdown', prend, { capture: true, once: true }); } };
    }

    const coller = () => { const de = objets(projet).find(x => x.id === collage.de); espace.coller(de && de !== objet() ? adapter(objet(), de, collage.blocs) : collage.blocs); peindrePalette(); };
    function menuBloc(id, x, y) {
        const p = espace.peut();
        if (!id) { const n = [...blocsDe(objet())].length; menu([['Annuler', p.annuler ? espace.annuler : null], ['Rétablir', p.retablir ? espace.retablir : null], '-', ['Coller', collage ? coller : null], ['Ranger les blocs', n ? espace.ranger : null], '-', [`Supprimer tous les blocs (${n})`, n ? espace.toutSupprimer : null]], x, y); return; }
        const r = espace.trouver(id), n = espace.combien(id), def = r.b.op === 'definition';
        menu([['Dupliquer', def ? null : () => espace.dupliquer(id)], ['Copier', def ? null : () => { collage = { de: objet().id, blocs: espace.copier(id) }; garde('Copié. « Coller » : clic droit sur le fond, chez ce lutin ou un autre.'); }], ...(def ? [['Modifier le bloc…', () => dialogueBloc(r.b.proc)]] : r.b.op === 'appel' ? [['Modifier le bloc…', () => dialogueBloc(r.b.proc)]] : []), '-', [n > 1 ? `Supprimer ${n} blocs` : 'Supprimer le bloc', () => { if (def) supprimerProc(r.b.proc); else espace.supprimer(id); }]], x, y);
    }

    // ── LES FENÊTRES DU STUDIO ────────────────────────────────────────────────
    function ouvrirDialogue(titre, html, ok, texteOk = 'OK') {
        fermer(); dialogue.hidden = false;
        dialogue.innerHTML = `<form role="dialog" tabindex="-1" aria-modal="true" aria-label="${esc(titre)}"><header><b>${esc(titre)}</b><button type="button" data-non aria-label="Fermer">✕</button></header><div class="st-dedans">${html}</div>${ok ? `<footer><span class="st-refus" role="alert"></span><button type="button" class="st-btn" data-non>Annuler</button><button type="submit" class="st-btn st-btn--plein">${texteOk}</button></footer>` : ''}</form>`;
        const f = dialogue.firstElementChild, clore = () => { dialogue.hidden = true; dialogue.innerHTML = ''; st.focus({ preventScroll: true }); };
        f.querySelectorAll('[data-non]').forEach(b => { b.onclick = clore; });
        f.onsubmit = (e) => { e.preventDefault(); const r = ok ? ok(f) : null; if (typeof r === 'string') f.querySelector('.st-refus').textContent = r; else clore(); };
        f.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') clore(); };
        const i = f.querySelector('input[type="text"]'); setTimeout(() => { if (i && !doigt) { i.focus(); i.select(); } else if (f.isConnected && !f.contains(racine.activeElement)) f.focus({ preventScroll: true }); }, 0);
        dialogue.onpointerdown = (e) => { if (e.target === dialogue) clore(); };
        return { f, clore };
    }
    const demanderNom = (titre, quoi, v, ok, refuse = () => null) => ouvrirDialogue(titre, `<label class="st-l">${esc(quoi)}<input type="text" name="nom" maxlength="40" autocomplete="off" value="${esc(v)}"></label>`, (f) => { const n = f.nom.value.trim(); if (!n) return 'Il faut un nom.'; const r = refuse(n); if (r) return r; ok(n); return null; });
    const NOMS = { variable: ['vars', 'V', 'variable'], liste: ['listes', 'L', 'liste'] };
    function creerVariable(genre) {
        const [g, , mot] = NOMS[genre], scene = objet().scene;
        const { f } = ouvrirDialogue(`Nouvelle ${mot}`, `<label class="st-l">Le nom de la ${mot}<input type="text" name="nom" maxlength="40" autocomplete="off"></label>${scene ? '' : '<div class="st-choix"><label><input type="radio" name="qui" value="tous" checked> Pour tous les lutins</label><label><input type="radio" name="qui" value="moi"> Pour ce lutin seulement</label></div>'}`, (F) => {
            const n = F.nom.value.trim(), chez = !scene && F.qui.value === 'moi' ? objet() : projet.scene; if (!n) return 'Il faut un nom.';
            if ([...variablesDe(g), ...(chez.scene ? projet.lutins.flatMap(l => l[g]) : [])].some(v => v.nom === n)) return `« ${n} » existe déjà.`;
            const v = { id: neufId('v'), nom: n, v: genre === 'liste' ? [] : 0 }; chez[g].push(v); machine.recharger(); montrerTemoin(blocNeuf(genre, { c: { [NOMS[genre][1]]: v.id } }), true); peindrePalette(); espace.dessiner(); garder(); return null;
        });
        return f;
    }
    const proprio = (g, id) => objets(projet).find(o => o[g].some(v => v.id === id));
    function actionsVariable(genre, id) {
        const [g, , mot] = NOMS[genre], ob = proprio(g, id), v = ob && ob[g].find(x => x.id === id); if (!v) return [];
        return [[`Renommer la ${mot}…`, () => demanderNom(`Renommer « ${v.nom} »`, 'Le nouveau nom', v.nom, (n) => { v.nom = n; peindrePalette(); espace.dessiner(); peindreTemoins(); garder(); }, n => (n !== v.nom && variablesDe(g).some(x => x.nom === n) ? `« ${n} » existe déjà.` : null))],
            [`Supprimer la ${mot} « ${v.nom} »`, () => {
                ob[g] = ob[g].filter(x => x !== v); const c = NOMS[genre][1]; projet.temoins = projet.temoins.filter(t => (t.c || {})[c] !== id);
                // LES BLOCS QUI L'EMPLOYAIENT S'EN VONT AVEC ELLE, comme dans Scratch : sinon le programme garderait des « ? ».
                const nettoyer = (l) => l.filter(b => (b.c || {})[c] !== id || !['variable', 'metVar', 'ajVar', 'montreVar', 'cacheVar', 'liste', 'ajListe', 'supListe', 'videListe', 'insListe', 'remListe', 'element', 'position', 'longListe', 'contListe', 'montreListe', 'cacheListe'].includes(b.op)).map(b => { for (const [k, x] of Object.entries(b.a || {})) if (x && x.op) { const r = nettoyer([x]); if (!r.length) { const d = b.op === 'appel' ? ['s', ''] : BLOCS[b.op].args[k]; if (d[0] === 'b') delete b.a[k]; else b.a[k] = d[1]; } } if (b.d) b.d = nettoyer(b.d); if (b.e) b.e = nettoyer(b.e); return b; });
                for (const o2 of objets(projet)) { for (const s of o2.scripts) s.blocs = nettoyer(s.blocs); o2.scripts = o2.scripts.filter(s => s.blocs.length); }
                espace.oublier(); machine.recharger(); peindrePalette(); espace.dessiner(); peindreTemoins(); boutons(); garder();
            }]];
    }
    const menuVariable = (genre, id, x, y) => menu(actionsVariable(genre, id), x, y);

    // ── MES BLOCS ─────────────────────────────────────────────────────────────
    function dialogueBloc(id = null) {
        const p = id ? JSON.parse(JSON.stringify(objet().procs[id])) : { m: [{ mot: 'mon bloc' }], rapide: false };
        const ligne = () => p.m.map((x, i) => `<span class="st-piece${x.p ? ' st-piece--p' : ''}">${x.p ? `<em>${x.p === 'b' ? 'condition' : 'nombre ou texte'}</em>` : '<em>texte</em>'}<input type="text" data-i="${i}" maxlength="30" value="${esc(x.mot ?? x.nom)}" autocomplete="off">${p.m.length > 1 ? `<button type="button" data-moins="${i}" aria-label="Enlever">✕</button>` : ''}</span>`).join('');
        const { f } = ouvrirDialogue(id ? 'Modifier le bloc' : 'Créer un bloc', `<div class="st-pieces">${ligne()}</div><div class="st-plus"><button type="button" class="st-btn" data-plus="s">+ nombre ou texte</button><button type="button" class="st-btn" data-plus="b">+ condition</button><button type="button" class="st-btn" data-plus="mot">+ du texte</button></div><label class="st-coche"><input type="checkbox" name="rapide" ${p.rapide ? 'checked' : ''}> Exécuter sans rafraîchissement d'écran</label>`, (F) => {
            const noms = p.m.filter(x => x.p).map(x => x.nom.trim()); if (noms.some(n => !n)) return 'Donne un nom à chaque case.'; if (new Set(noms).size < noms.length) return 'Deux cases ont le même nom.';
            p.m = p.m.map(x => (x.p ? { p: x.p, nom: x.nom.trim() } : { mot: x.mot.trim() })).filter(x => x.p || x.mot); if (!p.m.some(x => x.mot)) return 'Écris au moins un mot.';
            p.rapide = F.rapide.checked; const cle = id || neufId('p'), etatAvant = espace.etat(); objet().procs[cle] = p;
            if (!id) { espace.retenir(etatAvant); espace.recevoir(objet(), [{ id: neufId(), op: 'definition', proc: cle }]); }
            peindrePalette(); espace.dessiner(); if (!id) espace.montrerLeDernier(); boutons(); garder(); return null;
        });
        const refaire = () => { f.querySelector('.st-pieces').innerHTML = ligne(); };
        f.addEventListener('input', (e) => { const i = e.target.dataset.i; if (i !== undefined) { const x = p.m[+i]; if (x.p) x.nom = e.target.value; else x.mot = e.target.value; } });
        f.addEventListener('click', (e) => { const a = e.target.closest('[data-plus]'), b = e.target.closest('[data-moins]'); if (a) { const k = a.dataset.plus, n = p.m.filter(x => x.p).length + 1; p.m.push(k === 'mot' ? { mot: 'texte' } : { p: k, nom: k === 'b' ? `condition${n}` : `nombre${n}` }); refaire(); const l = f.querySelectorAll('.st-pieces input'); l[l.length - 1].focus(); l[l.length - 1].select(); } else if (b) { p.m.splice(+b.dataset.moins, 1); refaire(); } });
    }
    function supprimerProc(id) { const sert = [...blocsDe(objet())].some(b => b.op === 'appel' && b.proc === id); if (sert) { garde('Ce bloc sert encore : retire-le d\'abord du programme.'); return; } espace.retenir(); objet().scripts = objet().scripts.filter(s => s.blocs[0].proc !== id || s.blocs[0].op !== 'definition'); espace.change(); }
    const menuProc = (id, x, y) => menu([['Modifier le bloc…', () => dialogueBloc(id)], ['Supprimer le bloc', () => supprimerProc(id)]], x, y);

    // ── LA SCÈNE ET LA MACHINE ────────────────────────────────────────────────
    const profil = getActiveProfile && getActiveProfile();
    const scene = creerScene(q('.st-scene'), {
        utilisateur: (profil && (profil.name || profil.prenom)) || '', edite: () => !st.classList.contains('st--plein'),
        surBouge: () => { infos(); }, surChoix: (a, bouge) => { if (a.modele.id !== courant && !bouge && !machine.tourne) choisir(a.modele.id); if (bouge) garder(); },
        montrerTemoin: (genre, id, on) => montrerTemoin(blocNeuf(genre, { c: { [NOMS[genre][1]]: id } }), on),
        erreur: () => garde('Un bloc s\'appelle lui-même sans fin : je l\'ai arrêté.')
    });
    const cleTemoin = (b) => `${b.op}|${Object.values(b.c || {}).join()}|${['variable', 'liste'].includes(b.op) ? '' : ['chrono', 'reponse', 'fondNo', 'date', 'utilisateur'].includes(b.op) ? 'scene' : objet().id}`;
    const temoinDe = (b) => projet.temoins.find(t => t.cle === cleTemoin(b));
    function montrerTemoin(b, on) {
        let t = temoinDe(b);
        if (!t) { if (!on) return; const n = projet.temoins.filter(x => x.visible).length; const g = b.op === 'variable' ? 'vars' : 'listes', ob = ['variable', 'liste'].includes(b.op) ? proprio(g, b.c.V || b.c.L) : null; t = { cle: cleTemoin(b), op: b.op, c: { ...b.c }, qui: ob ? ob.id : cleTemoin(b).endsWith('scene') ? 'scene' : objet().id, x: 6 + (n > 11 ? 150 : 0), y: 6 + (n % 12) * 27, mode: 'normal', visible: true }; projet.temoins.push(t); }
        t.visible = on; peindreTemoins(); garder();
        palette.querySelectorAll('[data-temoin]').forEach(c => { const x = temoinDe(modeles.get(c.dataset.temoin)); c.checked = !!(x && x.visible); });
    }
    function etiquette(t) {
        const ob = objets(projet).find(o => o.id === t.qui); if (!ob) return '?';
        const g = t.op === 'variable' ? 'vars' : 'listes', n = ['variable', 'liste'].includes(t.op) ? (ob[g].find(v => v.id === (t.c.V || t.c.L)) || { nom: '?' }).nom : BLOCS[t.op].texte.replace(/%Q/, () => nomDe(BLOCS[t.op].args.Q[2], t.c.Q, { op: t.op }));
        return ob.scene ? n : `${ob.nom} : ${n}`;
    }
    function peindreTemoins() {
        vivants.clear();
        scene.temoins.innerHTML = projet.temoins.filter(t => t.visible).map((t) => { const C = COULEUR[BLOCS[t.op].cat].fond, i = projet.temoins.indexOf(t); return `<div class="st-temoin st-temoin--${t.op === 'liste' ? 'liste' : t.mode}" data-t="${i}" style="left:${t.x / 4.8}%;top:${t.y / 3.6}%"><span>${esc(etiquette(t))}</span>${t.op === 'liste' ? '<ol></ol><small></small>' : `<b style="background:${C}"></b>${t.mode === 'curseur' ? '<input type="range" min="0" max="100" aria-label="Changer la valeur">' : ''}`}</div>`; }).join('');
        rafraichirTemoins(true);
    }
    function rafraichirTemoins(force) {
        scene.temoins.querySelectorAll('.st-temoin').forEach((el) => {
            const t = projet.temoins[+el.dataset.t], qui = t && (machine.acteur(t.qui) || machine.scene); if (!qui) return;
            if (t.op === 'liste') { const l = qui.listes.get(t.c.L) || machine.scene.listes.get(t.c.L) || [], v = l.map(montrerValeur), s = v.join('\n'); if (!force && vivants.get(el) === s) return; vivants.set(el, s); el.querySelector('ol').innerHTML = v.slice(0, 300).map((x, i) => `<li><i>${i + 1}</i><b>${esc(x)}</b></li>`).join('') || '<li class="vide">(vide)</li>'; el.querySelector('small').textContent = `longueur ${l.length}`; return; }
            const v = montrerValeur(machine.val({ qui }, { op: t.op, c: t.c })); if (!force && vivants.get(el) === v) return; vivants.set(el, v); el.querySelector('b').textContent = v; const c = el.querySelector('input'); if (c && c !== racine.activeElement) c.value = nombre(v);
        });
    }
    // LES TÉMOINS SE DÉPLACENT, et un double appui change leur forme : normal, grand, curseur.
    let porte = null;
    scene.temoins.addEventListener('pointerdown', (e) => { const el = e.target.closest('.st-temoin'); if (!el || e.target.type === 'range') return; const t = projet.temoins[+el.dataset.t], r = scene.ecran.getBoundingClientRect(); porte = { el, t, id: e.pointerId, x: e.clientX, y: e.clientY, x0: t.x, y0: t.y, k: 480 / r.width }; el.setPointerCapture(e.pointerId); e.preventDefault(); });
    scene.temoins.addEventListener('pointermove', (e) => { if (!porte || e.pointerId !== porte.id) return; const p = porte; p.t.x = Math.max(0, Math.min(440, p.x0 + (e.clientX - p.x) * p.k)); p.t.y = Math.max(0, Math.min(338, p.y0 + (e.clientY - p.y) * p.k)); p.el.style.left = `${p.t.x / 4.8}%`; p.el.style.top = `${p.t.y / 3.6}%`; });
    scene.temoins.addEventListener('pointerup', (e) => { if (!porte) return; const p = porte; porte = null; if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4) garder(); });
    scene.temoins.addEventListener('dblclick', (e) => { const el = e.target.closest('.st-temoin'); if (!el) return; const t = projet.temoins[+el.dataset.t], l = t.op === 'variable' ? ['normal', 'grand', 'curseur'] : ['normal', 'grand']; if (t.op === 'liste') return; t.mode = l[(l.indexOf(t.mode) + 1) % l.length]; peindreTemoins(); garder(); });
    scene.temoins.addEventListener('input', (e) => { const el = e.target.closest('.st-temoin'), t = projet.temoins[+el.dataset.t], qui = machine.acteur(t.qui) || machine.scene; qui.vars.set(t.c.V, +e.target.value); el.querySelector('b').textContent = e.target.value; });

    function boucle(t) {
        raf = requestAnimationFrame(boucle);
        if (t - dernier < 1000 / 30 - 3 || !machine || o.fige && o.fige()) return;
        dernier = t; noImage++;
        const sale = machine.redessin, tournait = machine.tourne, bouge = machine.image();
        if (sale || bouge) scene.dessiner();
        if (tournait || machine.tourne || sale || noImage % 10 === 0) rafraichirTemoins(false);
        espace.allumer(new Set(machine.fils.map(T => T.tete)));
        if (tournait && !machine.tourne) { q('[data-a="drapeau"]').classList.remove('on'); garder(); } else q('[data-a="drapeau"]').classList.toggle('on', machine.tourne);
        if (noImage % 5 === 0) { infos(true); const s = scene.hote.souris; q('.st-xy').textContent = `x : ${String(Math.round(s.x)).replace('-', '−')}  y : ${String(Math.round(s.y)).replace('-', '−')}`; }
    }

    // ── LES LUTINS ────────────────────────────────────────────────────────────
    const vignettes = new Map();
    const vignette = (d) => { if (!vignettes.has(d)) { vignettes.set(d, ''); dessinDe(d).then(x => { vignettes.set(d, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x.svg)); st.querySelectorAll(`img[data-d="${d}"]`).forEach(i => { i.src = vignettes.get(d); }); }); } return `<img data-d="${d}" alt="" draggable="false" ${vignettes.get(d) ? `src="${vignettes.get(d)}"` : ''}>`; };
    function peindreLutins() {
        const S = projet.scene, ob = objet();
        q('.st-lutins').innerHTML = `<div class="st-cartes">${projet.lutins.map(l => `<div class="st-carte${l === ob ? ' on' : ''}" data-l="${l.id}"><button type="button" class="st-carte-b" data-l="${l.id}" aria-pressed="${l === ob}">${vignette((l.costumes[Math.min(l.costume, l.costumes.length - 1)] || {}).dessin)}<span>${esc(l.nom)}</span></button>${l === ob ? `<button type="button" class="st-oter" data-oter="${l.id}" aria-label="Supprimer ${esc(l.nom)}">✕</button>` : ''}</div>`).join('')}<button type="button" class="st-carte st-carte--plus" data-a="lutin+" aria-label="Ajouter un lutin">＋<span>Lutin</span></button></div>
            <button type="button" class="st-carte st-carte--scene${ob.scene ? ' on' : ''}" data-l="scene" aria-pressed="${!!ob.scene}">${vignette(S.costumes[S.costume].dessin)}<span>Scène</span></button>`;
    }
    function infos(vif = false) {
        const ob = objet(), a = machine.acteur(ob.id), z = q('.st-infos'); if (!a) return;
        if (vif && (z.contains(racine.activeElement) || z.dataset.l !== ob.id)) return;
        const v = { x: Math.round(a.x), y: Math.round(a.y), taille: Math.round(a.taille), dir: Math.round(a.dir) };
        if (vif) { if (!ob.scene) { for (const [k, n] of Object.entries(v)) { const i = z.querySelector(`[data-p="${k}"]`); if (i && i.value !== String(n)) i.value = n; } const o2 = z.querySelector('[data-p="visible"]'); if (o2.getAttribute('aria-pressed') !== String(a.visible)) o2.setAttribute('aria-pressed', a.visible); } z.querySelectorAll('.st-costume').forEach((c, i) => c.classList.toggle('on', i === a.costume)); return; }
        z.dataset.l = ob.id;
        z.innerHTML = (ob.scene ? '<b class="st-quoi">Les arrière-plans</b>' : `<label class="st-inf-nom">Lutin <input type="text" data-p="nom" maxlength="24" value="${esc(ob.nom)}"></label><label>x <input type="text" inputmode="numeric" data-p="x" value="${v.x}"></label><label>y <input type="text" inputmode="numeric" data-p="y" value="${v.y}"></label><label>Taille <input type="text" inputmode="numeric" data-p="taille" value="${v.taille}"></label><label>Direction <input type="text" inputmode="numeric" data-p="dir" value="${v.dir}"></label><button type="button" class="st-btn st-oeil" data-p="visible" aria-pressed="${a.visible}" title="Visible ou caché">👁</button><button type="button" class="st-btn st-double" data-a="lutin2" title="Dupliquer ce lutin" aria-label="Dupliquer ce lutin">⧉</button>`)
            + `<div class="st-costumes">${ob.costumes.map((c, i) => `<span class="st-costume${i === a.costume ? ' on' : ''}"><button type="button" data-costume="${i}" title="${esc(c.nom)}">${vignette(c.dessin)}<i>${i + 1}</i></button>${ob.costumes.length > 1 ? `<button type="button" class="st-oter" data-sans="${i}" aria-label="Supprimer ${esc(c.nom)}">✕</button>` : ''}</span>`).join('')}<button type="button" class="st-costume st-costume--plus" data-a="costume+" aria-label="${ob.scene ? 'Ajouter un arrière-plan' : 'Ajouter un costume'}" title="${ob.scene ? 'Ajouter un arrière-plan' : 'Ajouter un costume'}">＋</button></div>`;
    }
    q('.st-infos').addEventListener('change', (e) => {
        const k = e.target.dataset.p, a = acteur(), ob = objet(); if (!k) return;
        if (k === 'nom') { const n = e.target.value.trim(); if (n && !projet.lutins.some(l => l !== ob && l.nom === n)) renommer(ob, n); else { e.target.value = ob.nom; if (n) garde(`« ${n} » existe déjà.`); } return; }
        const n = nombre(e.target.value.replace('−', '-')); if (k === 'x' || k === 'y') { const s = a.stylo.bas; a.stylo.bas = false; machine.aller(a, k === 'x' ? n : a.x, k === 'y' ? n : a.y); a.stylo.bas = s; } else if (k === 'taille') machine.ajusterTaille(a, n); else if (k === 'dir') machine.tourner(a, n);
        machine.redessin = true; garder(); infos();
    });
    q('.st-infos').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); });
    function renommer(ob, n) { const v = ob.nom; for (const x of objets(projet)) for (const b of blocsDe(x)) for (const k of ['OU', 'QUI']) if (b.a && b.a[k] === v) b.a[k] = n; ob.nom = n; machine.acteurs.forEach(a => { if (a.modele === ob) a.nom = n; }); peindreLutins(); espace.dessiner(); peindreTemoins(); garder(); }
    function choisir(id) { if (id === courant) return; fermer(); courant = id; toutPeindre(false); espace.cadrer(); garder(); }
    const nomLibre = (n, l) => { let k = n, i = 2; while (l.some(x => x.nom === k)) k = `${n} ${i++}`; return k; };
    function bibliotheque(titre, noms, nomme, ok) {
        const { f, clore } = ouvrirDialogue(titre, `<div class="st-biblio">${noms.map(d => `<button type="button" data-d="${d}">${vignette(d)}<span>${esc(nomme(d))}</span></button>`).join('')}</div>`, null); f.classList.add('st-large');
        f.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b && b.tagName === 'BUTTON') { clore(); ok(b.dataset.d); } });
    }
    async function ajouterLutin(d) { const l = lutinNeuf(nomLibre(nomDuLutin(d), projet.lutins), d === 'chat' ? ['chat', 'chat2'] : d, { x: Math.round(Math.random() * 200 - 100), y: Math.round(Math.random() * 120 - 60) }); projet.lutins.push(l); await scene.charger(l.costumes.map(c => c.dessin)); machine.recharger(); courant = l.id; toutPeindre(false); espace.cadrer(); garder(); }
    /** Le même lutin une seconde fois, ses blocs et ses variables à lui avec, un peu à côté. */
    function dupliquerLutin(ob) {
        if (ob.scene) return; machine.ranger(); const c = JSON.parse(JSON.stringify(ob)); c.id = neufId('l'); c.nom = nomLibre(ob.nom.replace(/ \d+$/, ''), projet.lutins); c.x = Math.min(200, c.x + 40); c.y = Math.max(-140, c.y - 20);
        const neuf = new Map(); for (const g of ['vars', 'listes']) for (const v of c[g]) { const id = neufId('v'); neuf.set(v.id, id); v.id = id; }
        for (const s of c.scripts) for (const b of parcourir(s.blocs)) { b.id = neufId(); for (const k of ['V', 'L']) if (b.c && neuf.has(b.c[k])) b.c[k] = neuf.get(b.c[k]); }
        projet.lutins.push(c); machine.recharger(); courant = c.id; toutPeindre(false); espace.cadrer(); garder();
    }
    q('.st-lutins').addEventListener('contextmenu', (e) => { const c = e.target.closest('.st-carte[data-l]'), ob = c && projet.lutins.find(x => x.id === c.dataset.l); if (!ob) return; e.preventDefault(); choisir(ob.id); menu([['Dupliquer', () => dupliquerLutin(ob)], ['Supprimer', () => supprimerLutin(ob)]], e.clientX, e.clientY); });
    const supprimerLutin = (ob) => ouvrirDialogue(`Supprimer « ${ob.nom} » ?`, '<p>Le lutin et tous ses blocs seront supprimés.</p>', () => { projet.lutins = projet.lutins.filter(x => x !== ob); projet.temoins = projet.temoins.filter(t => t.qui !== ob.id); courant = (projet.lutins[0] || projet.scene).id; machine.recharger(); espace.oublier(); toutPeindre(false); espace.cadrer(); garder(); return null; }, 'Supprimer');
    async function ajouterCostume(d) { const ob = objet(); await scene.charger([d]); const base = ob.scene ? 'arrière-plan' : 'costume'; let i = ob.costumes.length + 1; while (ob.costumes.some(c => c.nom === base + i)) i++; ob.costumes.push({ nom: base + i, dessin: d }); acteur().costume = ob.costumes.length - 1; machine.redessin = true; infos(); peindreLutins(); peindrePalette(); garder(); }
    st.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const { l, oter, costume, sans, f, a, p } = b.dataset;
        if (f) { if (etroit()) { st.classList.add('st--tiroir'); st.classList.remove('st--fiche'); } const s = palette.querySelector(`section[data-f="${f}"]`); if (s) { if (etroit()) palette.scrollLeft = s.offsetLeft; else palette.scrollTop = s.offsetTop - 4; } allumerFamille(f); return; }
        if (oter) { supprimerLutin(objet()); return; }
        // AU TÉLÉPHONE, LA FICHE DU LUTIN (nom, x, y, costumes) S'OUVRE EN LE TOUCHANT UNE SECONDE FOIS : elle n'a pas de place à demeure.
        if (l) { if (l === courant && etroit()) { st.classList.toggle('st--fiche'); st.classList.remove('st--tiroir'); } else choisir(l); return; }
        if (costume !== undefined) { machine.habiller(acteur(), +costume + 1); infos(); peindreLutins(); garder(); return; }
        if (sans !== undefined) { const ob = objet(); ob.costumes.splice(+sans, 1); const x = acteur(); x.costume = Math.min(x.costume, ob.costumes.length - 1); machine.redessin = true; infos(); peindreLutins(); peindrePalette(); garder(); return; }
        if (p === 'visible') { const x = acteur(); x.visible = !x.visible; machine.redessin = true; infos(); garder(); return; }
        const G = {
            drapeau: () => { fermer(); machine.drapeau(); }, stop: () => { fermer(); machine.arreter(); garder(); }, annuler: () => { fermer(); espace.annuler(); }, retablir: () => { fermer(); espace.retablir(); },
            'zoom+': () => espace.zoomer(1.2), 'zoom-': () => espace.zoomer(1 / 1.2), 'zoom=': () => espace.taille1(), 'variable+': () => creerVariable('variable'), 'liste+': () => creerVariable('liste'), 'bloc+': () => dialogueBloc(),
            lutin2: () => dupliquerLutin(objet()), 'lutin+': () => bibliotheque('Choisis un lutin', LUTINS, nomDuLutin, ajouterLutin), 'costume+': () => (objet().scene ? bibliotheque('Choisis un arrière-plan', Object.keys(FONDS), d => FONDS[d][0], ajouterCostume) : bibliotheque('Choisis un costume', [...LUTINS.slice(0, 1), 'chat2', ...LUTINS.slice(1)], d => (d === 'chat2' ? 'Chat qui marche' : nomDuLutin(d)), ajouterCostume)),
            plein: () => { st.classList.toggle('st--plein'); b.setAttribute('aria-label', st.classList.contains('st--plein') ? 'Quitter le plein écran' : 'Scène en plein écran'); mettreEnPlace(); }, projet: () => menuProjet(b.getBoundingClientRect()), aide: ouvrirAide, fini: () => { machine.arreter(); garder(true); o.fini([...objets(projet)].reduce((n, x) => n + [...blocsDe(x)].length, 0)); }
        }[a];
        if (G) G();
    });

    // ── LE CLAVIER ────────────────────────────────────────────────────────────
    const ailleurs = () => { let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'range'; };
    const surTouche = (e) => {
        if (arrete || !st.isConnected || !st.offsetParent || !dialogue.hidden || ailleurs()) return;
        if (e.ctrlKey || e.metaKey) { const k = e.key.toLowerCase(); if (k === 'z') { (e.shiftKey ? espace.retablir : espace.annuler)(); e.preventDefault(); } else if (k === 'y') { espace.retablir(); e.preventDefault(); } else if (k === 'v' && collage) { coller(); e.preventDefault(); } return; }
        const t = nomDeTouche(e.key); if (!t) return;
        scene.hote.touches.add(t); machine.touche(t);
        if (['espace', 'haut', 'bas', 'gauche', 'droite'].includes(t)) { const a = racine.activeElement; if (!(t === 'espace' && a && a.tagName === 'BUTTON')) e.preventDefault(); }
    };
    const surLever = (e) => { const t = nomDeTouche(e.key); if (t) scene.hote.touches.delete(t); }, vider = () => scene.hote.touches.clear();
    document.addEventListener('keydown', surTouche); document.addEventListener('keyup', surLever); window.addEventListener('blur', vider);
    const surDoigt = (e) => { doigt = e.pointerType !== 'mouse'; st.classList.toggle('st--doigt', doigt); if (!flottant.hidden && !e.composedPath().includes(flottant) && !e.composedPath().includes(svg)) fermer(); };
    st.addEventListener('pointerdown', surDoigt, true);
    // SAFARI N'OUVRE LE SON QUE SUR UN GESTE : le premier appui levé l'ouvre, sinon « jouer le son » se tairait sur un iPad.
    st.addEventListener('pointerup', () => scene.ouvrirSon(), { once: true, capture: true });

    // ── GARDER, OUVRIR ────────────────────────────────────────────────────────
    const cle = CLE + (o.profil || 'local');
    const lireTout = () => { try { const x = JSON.parse(localStorage.getItem(cle) || 'null'); return x && x.projets ? x : { courant: '', projets: {} }; } catch (e) { return { courant: '', projets: {} }; } };
    let minuteur = 0, dit = 0;
    const garde = (t) => { q('.st-garde').textContent = t; clearTimeout(dit); if (t) dit = setTimeout(() => { q('.st-garde').textContent = ''; }, 3500); };
    function garder(tout = false) {
        if (o.sansMemoire) return;
        clearTimeout(minuteur);
        const f = () => { try { const T = lireTout(); T.projets[projet.id] = { nom: projet.nom, quand: Date.now(), p: JSON.stringify({ ...machine.ranger(), courant }) }; T.courant = projet.id; const l = Object.entries(T.projets).sort((a, b) => b[1].quand - a[1].quand); T.projets = Object.fromEntries(l.slice(0, PROJETS_MAX)); localStorage.setItem(cle, JSON.stringify(T)); } catch (e) { garde('La mémoire de l\'appareil est pleine : enregistre ton projet dans un fichier.'); } };
        if (tout === true) f(); else minuteur = setTimeout(f, 700);
    }
    async function ouvrir(p) {
        if (machine) machine.arreter();
        projet = p; projet.id ||= neufId('j'); courant = objets(p).some(x => x.id === p.courant) ? p.courant : (p.lutins[0] || p.scene).id;
        await scene.charger(objets(p).flatMap(x => x.costumes.map(c => c.dessin))); if (arrete) return;
        scene.hote.effacerStylo(); machine = new Machine(p, scene.hote); scene.brancher(machine); espace.oublier(); toutPeindre(); espace.cadrer(); q('.st-nom').value = p.nom;
    }
    function toutPeindre(temoins = true) { peindrePalette(); espace.dessiner(); peindreLutins(); infos(); boutons(); peindreTemoins(); machine.redessin = true; }
    q('.st-nom').addEventListener('change', (e) => { projet.nom = e.target.value.trim() || 'Mon projet'; e.target.value = projet.nom; garder(); }); q('.st-nom').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); });
    const nouveau = (p) => { garder(true); ouvrir(p).then(() => garder()); };
    function menuProjet(r) {
        menu([['Nouveau projet', () => nouveau(projetNeuf())], ['Mes projets…', mesProjets], ['Enregistrer une copie', () => { garder(true); projet.id = neufId('j'); projet.nom = `${projet.nom} (copie)`.slice(0, 40); q('.st-nom').value = projet.nom; garder(true); garde('Copie enregistrée.'); }], '-', ...EXEMPLES.map(x => [`Exemple : ${x.nom}`, () => nouveau(x.projet())]), '-', ['Mettre dans un fichier', versFichier], ['Ouvrir un fichier…', deFichier]], r.left, r.bottom + 6);
    }
    function mesProjets() {
        garder(true); const T = lireTout(), l = Object.entries(T.projets).sort((a, b) => b[1].quand - a[1].quand);
        const { f, clore } = ouvrirDialogue('Mes projets', `<ul class="st-projets">${l.map(([id, x]) => `<li><button type="button" data-o="${id}"><b>${esc(x.nom)}</b><span>${new Date(x.quand).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span></button>${id === projet.id ? '<em>ouvert</em>' : `<button type="button" class="st-oter" data-x="${id}" aria-label="Supprimer ${esc(x.nom)}">✕</button>`}</li>`).join('')}</ul>`, null);
        f.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { const r = relire(T.projets[b.dataset.o].p); clore(); if (r) { r.projet.id = b.dataset.o; nouveau(r.projet); } } else if (b.dataset.x) { const id = b.dataset.x; if (!b.classList.contains('sur')) { b.classList.add('sur'); b.textContent = 'Supprimer ?'; return; } delete T.projets[id]; try { localStorage.setItem(cle, JSON.stringify(T)); } catch (x) { /* rien */ } b.closest('li').remove(); } });
    }
    function versFichier() { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ ...machine.ranger(), courant })], { type: 'application/json' })); a.href = u; a.download = `${projet.nom.replace(/[^\p{L}\p{N} _-]/gu, '') || 'projet'}.studio.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
    function deFichier() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files[0]; if (!f) return; const r = relire(await f.text()); if (!r) { garde('Ce fichier n\'est pas un projet du studio.'); return; } r.projet.id = neufId('j'); nouveau(r.projet); if (r.perdus) garde(`${r.perdus} bloc(s) inconnu(s) laissé(s) de côté.`); }; i.click(); }
    function ouvrirAide() {
        ouvrirDialogue('Comment faire', `<ul class="st-aide"><li><b>Prendre un bloc</b> : fais-le glisser de la palette vers l'espace${etroit() ? ' (vers le haut)' : ''}. Double appui : il se pose tout seul.</li><li><b>Serrer deux blocs</b> : approche-les, une ombre grise montre où il ira. Lâche.</li><li><b>Entourer</b> : approche un « répéter » vide du haut d'une pile, il l'enveloppe.</li><li><b>Prendre un bloc emporte ceux du dessous.</b> Avec Ctrl, il vient seul.</li><li><b>Jeter</b> : ramène le bloc sur la palette.</li><li><b>Clic droit</b> (ou appui long) : dupliquer, supprimer, ranger.</li><li><b>Toucher un bloc</b> l'essaie tout de suite ; un bloc rond dit ce qu'il vaut.</li><li><b>Une variable</b> : famille Variables, « Créer une variable ». Double appui sur son étiquette dans la scène : grande, puis avec un curseur.</li><li><b>Ton projet s'enregistre tout seul</b> sur cet appareil. « Projet » le met dans un fichier.</li></ul>`, null);
    }

    // ── LA MISE EN PLACE ──────────────────────────────────────────────────────
    function mettreEnPlace() { const w = st.clientWidth, h = st.clientHeight; if (!w) return; st.classList.toggle('st--etroit', w < 700); st.classList.toggle('st--moyen', w >= 700 && w < 1080); const c = q('.st-cadre'), plein = st.classList.contains('st--plein'); if (plein) { const L = Math.min(w - 16, (h - 64) * 4 / 3); c.style.width = `${L}px`; } else c.style.width = ''; if (projet) espace.placer(); }
    const oeil = new ResizeObserver(() => { fermer(); mettreEnPlace(); }); oeil.observe(st); mettreEnPlace();
    if (document.fonts && document.fonts.load) document.fonts.load('500 16px Outfit').then(() => { largeurs.clear(); if (projet && !arrete) { peindrePalette(); espace.dessiner(); if (machine) machine.redessin = true; } });

    const T0 = o.sansMemoire ? null : lireTout(), dejaLa = T0 && T0.projets[T0.courant] && relire(T0.projets[T0.courant].p), dep = o.depart && EXEMPLES.find(x => x.id === o.depart);
    const pret0 = (dep && !(dejaLa && dejaLa.projet.exemple === dep.id) ? ouvrir(dep.projet()) : dejaLa ? (dejaLa.projet.id = T0.courant, ouvrir(dejaLa.projet)) : ouvrir(projetNeuf())).then(() => { if (!arrete) raf = requestAnimationFrame(boucle); });

    return {
        pret: pret0, ouvrir, projet: () => projet, machine: () => machine, espace, scene, objet, garder,
        arreter() { if (arrete) return; arrete = true; if (machine) { if (!o.sansMemoire) garder(true); machine.arreter(); } cancelAnimationFrame(raf); clearTimeout(minuteur); oeil.disconnect(); espace.arreter(); scene.arreter(); document.removeEventListener('keydown', surTouche); document.removeEventListener('keyup', surLever); window.removeEventListener('blur', vider); window.removeEventListener('pointermove', surTire); window.removeEventListener('pointerup', finTire); window.removeEventListener('pointercancel', finTire); }
    };
}

// ── L'EXERCICE ───────────────────────────────────────────────────────────────

export class StudioScratch extends BaseGame {
    constructor(container, isDemo, params) { super(container, isDemo, params, 'studio-scratch'); }
    render() {
        const hote = document.createElement('div'); hote.className = 'studio-hote'; hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:480px;overflow:hidden;';
        this.container.appendChild(hote);
        const racine = hote.attachShadow({ mode: 'open' }), parcours = !!(state.activeSequenceRunner && state.activeSequenceRunner.step);
        // POUR LES SONDES, ET POUR ELLES SEULES.
        hote.studio = this;
        this.jeu = monterStudio(racine, {
            profil: getActiveProfileId() || 'local', sansMemoire: this.isDemo, fige: () => this.gelDemo, depart: this.isDemo ? 'rosace' : (this.params || {}).depart || '',
            fini: parcours && !this.isDemo ? (n) => this.terminerPartie({ gagne: true, quoi: 'Réaliser un programme dans le studio Scratch', obtenu: `${n} blocs` }) : null
        });
    }
    /** Le robot montre un programme qui tourne : la rosace, tracée bloc après bloc. */
    runDemoSequence() { this.jeu.pret.then(() => { if (this.jeu) this.jeu.machine().drapeau(); }); }
    startGameLoop() { }
    showNext() { return false; }
    pause() { if (this.jeu) { this.jeu.arreter(); this.jeu = null; } super.pause(); }
}
export function engineStudioScratch(container, isDemo, params) { const g = new StudioScratch(container, isDemo, params); g.start(); return g; }
