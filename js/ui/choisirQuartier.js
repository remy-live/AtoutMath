// CHOISIR « NOTRE QUARTIER » — la fenêtre du professeur (Micro Math).
//
// Rémy : « J'aimerai bien un mode dans le paramètre où on peut avoir notre
// quartier. »
//
// ON CHERCHE UNE ADRESSE, ON REGARDE LE PLAN, ON LE GARDE. La recherche passe
// par Nominatim et le plan par Overpass, deux services d'OpenStreetMap : ce
// sont les SEULS appels du logiciel vers l'extérieur, faits par le professeur
// et lui seul, une fois. Ce qui est gardé est un plan compact rangé dans
// l'étape : l'élève n'appelle personne (voir games/microMath/quartier.js).
//
// La fenêtre le DIT : l'adresse tapée part chez OpenStreetMap. Et le plan
// porte la mention de ses auteurs, que la licence demande.

import { showModal } from './modal.js';
import { requeteOverpass, planDepuisOverpass, lirePlan, resumePlan, COTE } from '../games/microMath/quartier.js';

export const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
export const OVERPASS = 'https://overpass-api.de/api/interpreter';

const echapper = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** « 48.8566, 2.3522 » tapé tel quel : on n'a pas besoin de chercher. */
export function coordonneesTapees(texte) {
    const m = String(texte || '').trim().match(/^(-?\d{1,2}(?:[.,]\d+)?)\s*[;,\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/);
    if (!m) return null;
    const lat = Number(m[1].replace(',', '.')), lon = Number(m[2].replace(',', '.'));
    if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180)) return null;
    return { lat, lon, nom: `${lat.toFixed(4)}, ${lon.toFixed(4)}` };
}

/** Un nom court pour le plan : « Collège Jean Moulin » plutôt que l'adresse entière. */
const nomCourt = (r) => (r.name || String(r.display_name || '').split(',')[0] || 'Notre quartier').trim().slice(0, 60);

/**
 * Le plan dessiné en petit, pour que le professeur reconnaisse ses rues.
 * 640 px de dessin pour 320 à l'écran : sur un écran Retina, un canevas de
 * 320 était flou (mesuré sur la photo de la sonde).
 */
function dessinerApercu(canvas, plan) {
    const ctx = canvas.getContext('2d');
    const k = canvas.width / plan.s;
    ctx.fillStyle = '#e8e0cf';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const poly = (pts, fill) => {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) (i ? ctx.lineTo : ctx.moveTo).call(ctx, pts[i] * k, pts[i + 1] * k);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
    };
    plan.p.forEach((p) => poly(p, '#b9d99a'));
    plan.e.forEach((p) => poly(p, '#8ec5e8'));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3b424c';
    ctx.lineWidth = Math.max(3, 22 * k);
    for (const [, pts] of plan.r) {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) (i ? ctx.lineTo : ctx.moveTo).call(ctx, pts[i] * k, pts[i + 1] * k);
        ctx.stroke();
    }
    plan.m.forEach((m) => poly(m, '#c0846a'));
    // Le lieu choisi, au centre.
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 10, 0, Math.PI * 2);
    ctx.fill();
}

/**
 * OUVRE LA FENÊTRE.
 *
 * @param {object|null} planActuel  le plan déjà rangé dans l'étape (relu)
 * @param {{ chercher?: Function, telecharger?: Function }} [outils]  pour les
 *        épreuves : remplacent les appels au réseau.
 * @returns {Promise<string|null>} le plan à ranger (JSON), ou null si l'on ferme
 */
export function choisirQuartier(planActuel, outils = {}) {
    const chercher = outils.chercher || (async (q) => {
        const r = await fetch(`${NOMINATIM}?format=jsonv2&limit=6&accept-language=fr&q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(`recherche : ${r.status}`);
        return r.json();
    });
    const telecharger = outils.telecharger || (async (lat, lon) => {
        const r = await fetch(OVERPASS, { method: 'POST', body: new URLSearchParams({ data: requeteOverpass(lat, lon) }) });
        if (!r.ok) throw new Error(`plan : ${r.status}`);
        return r.json();
    });

    return new Promise((resolve) => {
        let rendu = null;
        const fen = showModal('Notre quartier', `
            <div class="qrt" data-quartier-fenetre>
              <p class="qrt-dit">Tape l'adresse du collège (ou d'un lieu que tes élèves connaissent) : ils rouleront
                 dans les rues à ${COTE / 2 - 10} m autour. La recherche et le plan viennent d'<b>OpenStreetMap</b> :
                 ce que tu tapes part chez eux. Les élèves, eux, n'appellent personne — le plan est rangé dans l'étape.</p>
              <form class="qrt-cherche" data-qrt="form">
                <input type="search" class="cfg-input" data-qrt="q" placeholder="Collège Jean Moulin, Lyon" autocomplete="off" aria-label="Adresse ou lieu">
                <button type="submit" class="btn-toggle glass-btn primary active" data-qrt="chercher">Chercher</button>
              </form>
              <p class="qrt-etat" data-qrt="etat" aria-live="polite">${planActuel ? `Rangé dans l'étape : ${echapper(resumePlan(planActuel))}.` : ''}</p>
              <ul class="qrt-resultats" data-qrt="resultats"></ul>
              <div class="qrt-apercu" data-qrt="apercu" hidden>
                <canvas width="640" height="640" data-qrt="carte" aria-label="Aperçu du plan"></canvas>
                <div class="qrt-apercu-cote">
                  <label class="qrt-titre">Nom affiché aux élèves
                    <input type="text" class="cfg-input" data-qrt="titre" maxlength="60"></label>
                  <p data-qrt="resume"></p>
                  <p class="qrt-osm">Plan © les contributeurs d'OpenStreetMap (licence ODbL).</p>
                  <button type="button" class="btn-toggle glass-btn primary active" data-qrt="garder">Garder ce quartier</button>
                </div>
              </div>
            </div>`, { width: '720px', onClose: () => resolve(rendu) });
        const el = fen.element;
        const $ = (k) => el.querySelector(`[data-qrt="${k}"]`);
        const etat = (t) => { $('etat').textContent = t; };
        let plan = null;

        async function prendre(lieu) {
            $('resultats').innerHTML = '';
            $('apercu').hidden = true;
            etat(`Je télécharge le plan autour de « ${lieu.nom} »… (quelques secondes)`);
            try {
                const osm = await telecharger(lieu.lat, lieu.lon);
                plan = planDepuisOverpass(osm, { lat: lieu.lat, lon: lieu.lon, titre: lieu.nom });
            } catch (e) {
                plan = null;
                etat(`Le plan n'a pas pu venir (${e.message}). Réessaie dans un instant : le service d'OpenStreetMap est parfois très demandé.`);
                return;
            }
            if (!plan || !lirePlan(plan)) {
                etat('Pas assez de rues autour de ce lieu pour rouler. Essaie une adresse plus en ville.');
                return;
            }
            etat('');
            $('titre').value = plan.t;
            $('resume').textContent = resumePlan(plan);
            dessinerApercu($('carte'), plan);
            $('apercu').hidden = false;
        }

        $('form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const q = $('q').value.trim();
            if (!q) return;
            const coords = coordonneesTapees(q);
            if (coords) { prendre(coords); return; }
            etat('Je cherche…');
            $('resultats').innerHTML = '';
            let liste;
            try { liste = await chercher(q); } catch (err) {
                etat(`La recherche n'a pas répondu (${err.message}).`);
                return;
            }
            if (!Array.isArray(liste) || !liste.length) { etat('Aucun lieu trouvé. Ajoute la ville, ou le code postal.'); return; }
            etat('Lequel ?');
            $('resultats').innerHTML = liste.slice(0, 6).map((r, i) =>
                `<li><button type="button" class="qrt-lieu" data-qrt-lieu="${i}"><b>${echapper(nomCourt(r))}</b>
                   <small>${echapper(r.display_name || '')}</small></button></li>`).join('');
            $('resultats').onclick = (ev) => {
                const b = ev.target.closest('[data-qrt-lieu]');
                if (!b) return;
                const r = liste[Number(b.dataset.qrtLieu)];
                prendre({ lat: Number(r.lat), lon: Number(r.lon), nom: nomCourt(r) });
            };
        });

        $('garder').addEventListener('click', () => {
            if (!plan) return;
            const titre = $('titre').value.trim();
            if (titre) plan.t = titre.slice(0, 60);
            rendu = JSON.stringify(plan);
            fen.close();
        });
        setTimeout(() => $('q').focus(), 50);
    });
}
