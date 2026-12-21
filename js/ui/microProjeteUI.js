// MICRO MATH AU TABLEAU — toute la piste vue d'en haut, et le classement.
//
// RÉMY, 21 décembre, à « et au tableau projeté ? » : « Toute la piste vue
// d'en haut » — la mini-carte en grand, un point par élève avec son prénom,
// le classement à côté. Comme la vue du tableau du Sprint
// (`sprintProjeteUI.js`), dont elle suit le plan :
//
// LE TABLEAU LIT OVH, À LA SECONDE, et non le relais : il n'a pas de clé de
// partie (c'est un professeur, pas un coureur), et une seconde suffit à qui
// regarde de loin. Pour que les voitures ne sautent pas d'un battement à
// l'autre, on les PROLONGE à leur dernière vitesse, une seconde et demie au
// plus — une voiture qui ne bat plus s'arrête, elle ne file pas seule.

import { auServeur } from '../core/espaceProf.js';
import { getTrackData } from '../games/microMath/tracks.js';
import { circuitDeClasse, classerMicro } from './microDeClasseUI.js';
import { PORTIQUES_MICRO } from '../core/suiviDuJeu.js';

const PAS_MS = 1000;
const PROLONGER_MS = 1500;
/** Le départ suit l'annonce de quatre secondes, comme sur les tablettes (`VERT_APRES_MS`). */
const VERT_APRES_MS = 4000;
const COULEURS = ['#ef4444', '#2563eb', '#16a34a', '#9333ea', '#eab308', '#0891b2', '#db2777', '#ea580c', '#475569', '#65a30d'];

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * COMBIEN DE TEMPS LAISSER À LA COURSE, en secondes. Mesuré au pilote des
 * rivaux : 44 à 73 s sur les grands circuits ; un élève qui freine à chaque
 * portique en met trois ou quatre fois plus. La course se ferme d'elle-même
 * quand le temps tombe.
 */
export function dureeDeMicro(circuit) {
    return ['cour', 'stade', 'salle'].includes(circuit) ? 300 : 240;
}

/** La position à dessiner : la dernière lue, prolongée à la dernière vitesse connue. Pure. */
export function prolongerKart(c, maintenant) {
    if (!c || Number(c.temps) > 0) return { x: c ? c.x : 0, y: c ? c.y : 0 };
    const dt = Math.min(PROLONGER_MS, Math.max(0, maintenant - c.lu)) / 1000;
    return { x: c.x + (c.vx || 0) * dt, y: c.y + (c.vy || 0) * dt };
}

export function ouvrirMicroProjete(classId) {
    const voile = document.createElement('div');
    voile.className = 'sdc-voile mpj-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Micro Math, la course vue par toute la classe');
    voile.innerHTML = `
        <div class="mpj-scene">
            <canvas class="mpj-piste" data-mpj-piste></canvas>
            <aside class="mpj-cote">
                <h2 class="mpj-titre" data-mpj-titre>Micro Math</h2>
                <p class="mpj-etat" data-mpj-etat>On attend la course…</p>
                <ol class="mpj-classement" data-mpj-classement></ol>
            </aside>
        </div>
        <button type="button" class="sdc-quitter" data-sdc-quitter>Fermer</button>`;
    document.body.appendChild(voile);
    const canvas = voile.querySelector('[data-mpj-piste]');
    const ctx = canvas.getContext('2d');

    const karts = new Map();     // id → { prenom, x, y, vx, vy, lu, justes, portiques, temps, couleur }
    let track = null;
    let circuit = '';
    let depart = 0;
    let avecNoms = true;
    let ferme = false;
    let rafId = 0;

    const couleurDe = (id) => {
        const ids = [...karts.keys()].sort();
        return COULEURS[Math.max(0, ids.indexOf(id)) % COULEURS.length];
    };

    function dessiner() {
        if (ferme) return;
        const r = canvas.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
            canvas.width = Math.round(r.width * dpr);
            canvas.height = Math.round(r.height * dpr);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = '#1f2a1f';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (track) {
            const pad = 30 * dpr;
            const k = Math.min((canvas.width - 2 * pad) / track.worldWidth, (canvas.height - 2 * pad) / track.worldHeight);
            const ox = (canvas.width - track.worldWidth * k) / 2, oy = (canvas.height - track.worldHeight * k) / 2;
            const X = (x) => ox + x * k, Y = (y) => oy + y * k;
            ctx.fillStyle = track.theme.deskColor;
            ctx.fillRect(ox, oy, track.worldWidth * k, track.worldHeight * k);
            // LA PISTE : sa bordure, puis l'asphalte, à la vraie largeur.
            const trace = () => {
                ctx.beginPath();
                track.points.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
                ctx.closePath();
            };
            ctx.lineJoin = 'round';
            trace(); ctx.strokeStyle = track.theme.roadEdgeColor; ctx.lineWidth = (track.roadHalfWidth * 2 + 26) * k; ctx.stroke();
            trace(); ctx.strokeStyle = track.theme.roadColor; ctx.lineWidth = track.roadHalfWidth * 2 * k; ctx.stroke();
            // LA LIGNE D'ARRIVÉE, et les portiques en jaune.
            const p0 = track.points[0];
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 6 * dpr;
            ctx.beginPath();
            ctx.moveTo(X(p0.x + p0.nx * track.roadHalfWidth), Y(p0.y + p0.ny * track.roadHalfWidth));
            ctx.lineTo(X(p0.x - p0.nx * track.roadHalfWidth), Y(p0.y - p0.ny * track.roadHalfWidth));
            ctx.stroke();
            ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
            for (const g of track.gates) { ctx.beginPath(); ctx.arc(X(g.x), Y(g.y), 5 * dpr, 0, Math.PI * 2); ctx.fill(); }
            // LES VOITURES : une pastille, et le prénom.
            const maintenant = Date.now();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.font = `800 ${Math.round(15 * dpr)}px Outfit, system-ui, sans-serif`;
            for (const [id, c] of karts) {
                if (!(c.x > 0 || c.y > 0)) continue;
                const p = prolongerKart(c, maintenant);
                ctx.fillStyle = c.couleur || couleurDe(id);
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 2.5 * dpr;
                ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 9 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                if (avecNoms && c.prenom) {
                    ctx.lineWidth = 4 * dpr;
                    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
                    ctx.strokeText(c.prenom, X(p.x), Y(p.y) - 12 * dpr);
                    ctx.fillStyle = '#f8fafc';
                    ctx.fillText(c.prenom, X(p.x), Y(p.y) - 12 * dpr);
                }
            }
        }
        rafId = requestAnimationFrame(dessiner);
    }

    function ecrireLeClassement() {
        const liste = classerMicro([...karts.entries()].map(([id, c]) => ({ id, ...c })));
        voile.querySelector('[data-mpj-classement]').innerHTML = liste.slice(0, 15).map((c) => `
            <li><i style="background:${c.couleur || couleurDe(c.id)}"></i>
                <span class="mpj-nom">${esc(avecNoms ? c.prenom : 'Élève')}</span>
                <span class="mpj-res">${Number(c.temps) > 0
                    ? `${String(Math.round(Number(c.temps) / 100) / 10).replace('.', ',')} s`
                    : `${Math.min(PORTIQUES_MICRO, c.portiques || 0)}/${PORTIQUES_MICRO}`}</span>
                <span class="mpj-justes">${c.justes || 0} ✓</span></li>`).join('');
    }

    const lire = async () => {
        if (ferme) return;
        let r;
        try { r = await auServeur('/teacher/class', { classId, action: 'course' }); } catch (e) { return; }
        if (!r || ferme) return;
        const j = r.jeu;
        const reglages = (j && j.reglages) || r.reglages || {};
        if (j && j.type === 'micro') {
            const c = circuitDeClasse(reglages);
            if (c !== circuit) {
                circuit = c;
                track = getTrackData(c);
                voile.querySelector('[data-mpj-titre]').textContent = `Micro Math — ${track.theme.name}`;
            }
            avecNoms = reglages.noms !== false;
            depart = j.debut * 1000 + VERT_APRES_MS;
            const reste = Math.ceil((depart - Date.now() - (r.maintenant ? (Date.now() / 1000 - r.maintenant) * 1000 : 0)) / 1000);
            voile.querySelector('[data-mpj-etat]').textContent = reste > 0 ? `Départ dans ${reste} s` : `Course en cours — ${j.reste} s restantes`;
        } else if (r.finie) {
            voile.querySelector('[data-mpj-etat]').textContent = 'Course terminée';
        }
        const liste = Array.isArray(r.karts) ? r.karts : [];
        if (!liste.length && !j) return;
        const maintenant = Date.now();
        const vus = new Set();
        for (const k of liste) {
            const id = String(k.id);
            vus.add(id);
            const avant = karts.get(id);
            const x = (Number(k.x) || 0) * 1000, y = (Number(k.y) || 0) * 1000;
            const dt = avant ? (maintenant - avant.lu) / 1000 : 0;
            karts.set(id, {
                prenom: k.prenom || 'Élève', x, y, lu: maintenant,
                vx: avant && dt > 0.2 ? (x - avant.x) / dt : 0,
                vy: avant && dt > 0.2 ? (y - avant.y) / dt : 0,
                justes: Number(k.justes) || 0, portiques: Number(k.portiques) || 0, temps: Number(k.temps) || 0
            });
        }
        for (const id of [...karts.keys()]) if (!vus.has(id)) karts.delete(id);
        for (const [id, c] of karts) c.couleur = couleurDe(id);
        ecrireLeClassement();
    };

    const minuteur = setInterval(lire, PAS_MS);
    lire();
    rafId = requestAnimationFrame(dessiner);

    const fermer = () => {
        if (ferme) return;
        ferme = true;
        clearInterval(minuteur);
        cancelAnimationFrame(rafId);
        voile.remove();
    };
    voile.querySelector('[data-sdc-quitter]').onclick = fermer;
    const api = { fermer, etat: () => ({ circuit, karts: [...karts.entries()].map(([id, c]) => ({ id, ...c })) }) };
    voile.microProjete = api;
    return api;
}
