// CHOISIR LES ÉNIGMES D'UNE ÉTAPE — à gauche les 126 vignettes et leurs tiroirs, à droite celle qu'on feuillette.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 25 décembre : « je peux les choisir dans les réglages où dans l'apercu, j'ai l'énigme, le déroulé et la solution on et
// on navigue », puis « li faur bien classer pour pas trop galérer à rechercher, er mettre aussi ce que ca expl;oite
// (calcul/angle) ». C'est la maquette qu'il a retenue.
//
// ON PEUT TOUT CROISER : la série, la classe, ce qu'on travaille, un mot. Un tiroir vide le dit AVANT qu'on l'ouvre : le nombre
// d'énigmes est écrit dessus, et il tient compte des autres choix.
//
// L'ORDRE DU CHOIX EST CELUI DE L'ÉLÈVE : le numéro posé sur la vignette est son rang dans l'étape.
//
// LA MÊME FENÊTRE SERT AU MOT SECRET. Rémy, devant son menu « Quelle page » : « il n'y a pas d'apercu ». Une SOURCE dit quelles
// pages on montre, où sont leurs dessins et si l'on en prend une ou plusieurs (js/ui/choisirMotSecret.js donne la seconde).

import { showModal } from './modal.js';
import { ENIGMES } from '../core/enigmes/liste.js';
import { SERIES, CLASSES, THEMES, nomDuTheme, filtrer, lireChoix, ecrireChoix } from '../core/enigmes/choix.js';
import { pageDe, solutionDe, vignetteDe } from '../core/enigmes/pages.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const VUES = [['enigme', 'Énigme'], ['deroule', 'Déroulé'], ['solution', 'Solution']];
const etoiles = (e) => (e.dur ? `<span class="enf-etoiles" role="img" aria-label="difficulté ${e.dur} sur 5">${'★'.repeat(e.dur)}<i>${'★'.repeat(5 - e.dur)}</i></span>` : '');

const SUR_FEUILLE = {
    titre: 'Énigmes sur feuille', liste: ENIGMES, groupes: SERIES, groupeDe: (e) => e.id[0], classes: CLASSES, plusieurs: true, exemple: 'fractions, angles, sapin…',
    page: pageDe, solution: (id) => Promise.all([pageDe(id), solutionDe(id)]).then(l => l.join('')), vignette: vignetteDe,
    ordres: (n) => [['suite', `Les ${n} à la suite`], ['hasard', 'Une par élève, au hasard']],
    essayer: async (racine, e) => {
        const { STYLE_FEUILLE, GABARIT_FEUILLE, monterFeuille } = await import('../games/enigmeFeuilleMoteur.js');
        racine.innerHTML = `<style>${STYLE_FEUILLE}</style>${GABARIT_FEUILLE}`; return monterFeuille(racine, { fiche: e, rang: 0, total: 1, corrige: true });
    },
    imprimer: (id) => ['logi-enigme-feuille', { feuilles: id }]
};
/**
 * @param {string} feuilles  ce qui est rangé dans l'étape : « d1,m3 »
 * @param {string} ordre     « suite » ou « hasard »
 * @returns {Promise<{feuilles: string, ordre: string}|null>} null si l'on ferme sans garder
 */
export const choisirEnigmes = (feuilles, ordre = 'suite') => ouvrirLaGalerie(SUR_FEUILLE, lireChoix(feuilles), ordre)
    .then(r => r && { feuilles: ecrireChoix(r.choix), ordre: r.choix.length > 1 ? r.ordre : 'suite' });

/** La fenêtre. @returns {Promise<{choix: string[], ordre: string}|null>} */
export function ouvrirLaGalerie(source, depart, ordre) {
    const { liste: LISTE, groupes: GROUPES, groupeDe } = source;
    const passe = (g) => filtrer(LISTE, { ...g, serie: '' }).filter(e => !g.serie || groupeDe(e) === g.serie);
    return new Promise((resolve) => {
        let rendu = null, choix = [...depart], f = { serie: '', niveau: '', theme: '', texte: '' }, vue = 'enigme', L = LISTE, essai = null;
        let ici = choix[0] || LISTE[0].id;
        const fen = showModal(source.titre, `<div class="enf" data-enigmes>
            <section class="enf-choix">
              <input type="search" class="cfg-input enf-cherche" data-enf="texte" placeholder="Chercher : ${source.exemple}" autocomplete="off" aria-label="Chercher une énigme">
              <div class="enf-filtres">
                <div class="enf-puces" data-enf="serie" role="group" aria-label="La série"></div>
                <div class="enf-puces" data-enf="niveau" role="group" aria-label="La classe"></div>
                <div class="enf-puces enf-puces--themes" data-enf="theme" role="group" aria-label="Ce qu'elles font travailler"></div>
              </div>
              <div class="enf-galerie" data-enf="galerie"></div>
            </section>
            <section class="enf-vue" data-enf="vue" aria-live="polite"></section>
            <footer class="enf-pied" data-enf="pied"></footer>
          </div>`, { width: '1560px', onClose: () => { if (essai) essai.fermer(); document.removeEventListener('keydown', surTouche, true); resolve(rendu); } });
        fen.element.classList.add('enf-fenetre');
        const el = fen.element, $ = (k) => el.querySelector(`[data-enf="${k}"]`), fiche = () => LISTE.find(e => e.id === ici);

        // ── LES TIROIRS ──────────────────────────────────────────────────────
        const puce = (cle, v, nom, n) => `<button type="button" class="enf-puce" data-filtre="${cle}" data-v="${v}" aria-pressed="${f[cle] === v}"${n || f[cle] === v ? '' : ' disabled'}>${esc(nom)}<small>${n}</small></button>`;
        const compte = (cle, v) => passe({ ...f, [cle]: v }).length;
        function lesFiltres() {
            $('serie').innerHTML = GROUPES.length < 2 ? '' : puce('serie', '', 'Toutes', compte('serie', '')) + GROUPES.map(s => puce('serie', s.id, s.nom, compte('serie', s.id))).join('');
            $('niveau').innerHTML = source.classes.map(c => puce('niveau', c, c, compte('niveau', c))).join('');
            $('theme').innerHTML = THEMES.map(t => [t, compte('theme', t.id)]).filter(([t, n]) => n || f.theme === t.id).map(([t, n]) => puce('theme', t.id, t.nom, n)).join('');
        }
        const carte = (e) => { const r = choix.indexOf(e.id); return `<div class="enf-carte" data-id="${e.id}"${e.id === ici ? ' aria-current="true"' : ''}><button type="button" class="enf-voir" data-voir="${e.id}"><img src="${source.vignette(e.id)}" width="280" height="396" loading="lazy" alt=""><b>${esc(e.titre)}</b><span>${e.niveau} · ${esc(e.maths[0])}</span></button>
            <button type="button" class="enf-coche" data-coche="${e.id}" aria-pressed="${r >= 0}" aria-label="${r >= 0 ? 'Retirer' : 'Choisir'} « ${esc(e.titre)} »">${r < 0 ? '+' : source.plusieurs ? r + 1 : '✓'}</button></div>`; };
        function laGalerie() {
            L = GROUPES.flatMap(s => passe(f).filter(e => groupeDe(e) === s.id));
            $('galerie').innerHTML = GROUPES.map(s => { const l = L.filter(e => groupeDe(e) === s.id); return l.length ? `<h4>${s.nom} <small>${esc(s.dit)}</small></h4><div class="enf-cartes">${l.map(carte).join('')}</div>` : ''; }).join('')
                || '<p class="enf-rien">Aucune énigme avec ces choix. <button type="button" class="cfg-liste-btn" data-tout>Tout remontrer</button></p>';
        }

        // ── LA PAGE FEUILLETÉE ───────────────────────────────────────────────
        function deroule(e) {
            const pas = (n, dit, pouce, sol) => `<li><i style="background:${e.teinte}">${n}</i><div>${dit ? `<p>${esc(dit)}</p>` : ''}${pouce ? `<p class="enf-pouce">💡 ${esc(pouce)}</p>` : ''}${sol ? `<p class="enf-sol">✓ ${esc(sol)}</p>` : ''}</div></li>`;
            if (e.consignes.length) return `${e.id[0] === 'd' ? '' : `<p class="enf-dit">« ${esc(e.phrase)} »</p>`}<ol class="enf-pas">${e.consignes.map((c, i) => pas(i + 1, c, e.pouces[i], e.solution[i])).join('')}</ol><p class="enf-petit">${esc(source.dit || 'Ce que la feuille demande, le coup de pouce que l\'élève peut obtenir, et ce qu\'il doit trouver.')}</p>`;
            return `<p class="enf-dit">« ${esc(e.phrase)} »</p><p class="enf-petit">La feuille n'en dit pas plus : l'élève cherche. Voici les coups de pouce, dans l'ordre, qui sont aussi le chemin.</p>
                <ol class="enf-pas">${e.pouces.map((p, i) => pas(i + 1, '', p, '')).join('')}</ol><p class="enf-sol">✓ ${esc(e.solution.join(' '))}</p>`;
        }
        function laVue() {
            const e = fiche(), i = L.findIndex(x => x.id === ici), pris = choix.includes(ici);
            $('vue').innerHTML = `<div class="enf-tete"><div class="enf-onglets" role="tablist">${VUES.map(([v, nom]) => `<button type="button" role="tab" data-onglet="${v}" aria-selected="${vue === v}">${nom}</button>`).join('')}</div>
                <div class="enf-nav"><button type="button" data-va="-1" aria-label="Énigme précédente"${L.length < 2 ? ' disabled' : ''}>‹</button><b>${i >= 0 ? `${i + 1} sur ${L.length}` : `${L.length} trouvée${L.length > 1 ? 's' : ''}`}</b><button type="button" data-va="1" aria-label="Énigme suivante"${L.length < 2 ? ' disabled' : ''}>›</button></div></div>
              <div class="enf-page${vue === 'deroule' ? ' enf-page--texte' : ''}">${vue === 'deroule' ? deroule(e) : `<div class="enf-feuille" data-enf="feuille"><span>La feuille arrive…</span></div>`}</div>
              <div class="enf-infos"><h4>${esc(e.titre)}</h4><p class="enf-petit">${e.niveau} · environ ${e.duree} min ${etoiles(e)}</p>
                <p class="enf-petit"><b>On y travaille</b> ${esc(e.maths.join(', '))}</p><div class="enf-puces">${e.themes.map(t => `<button type="button" class="enf-puce" data-filtre="theme" data-v="${t}" aria-pressed="${f.theme === t}">${esc(nomDuTheme(t))}</button>`).join('')}</div>
                <p class="enf-reponse">Réponse <b>${esc(e.reponse)}</b></p>
                <div class="enf-boutons"><button type="button" class="enf-bt enf-bt--fort" data-coche="${ici}" aria-pressed="${pris}">${pris ? '✓ Choisie' : '+ Choisir'}</button><button type="button" class="enf-bt" data-essayer>▶ Essayer comme un élève</button><button type="button" class="enf-bt" data-imprimer>🖨 Imprimer</button></div></div>`;
            if (vue === 'deroule') return;
            const id = ici, v = vue; Promise.resolve().then(() => (v === 'solution' ? source.solution(id) : source.page(id))).then((t) => { const z = $('feuille'); if (z && ici === id && vue === v) z.innerHTML = t; })
                .catch(() => { const z = $('feuille'); if (z && ici === id) z.innerHTML = '<span>La feuille n\'est pas arrivée. Vérifiez la connexion, puis cliquez sur l\'onglet.</span>'; });
        }
        function lePied() {
            const n = choix.length, mn = choix.reduce((a, id) => a + LISTE.find(e => e.id === id).duree, 0), ordres = n ? source.ordres(n, fiche(), choix) : [];
            $('pied').innerHTML = `<span class="enf-panier">${n ? `<b>${source.plusieurs ? `${n} énigme${n > 1 ? 's' : ''}` : esc(LISTE.find(e => e.id === choix[0]).titre)}</b> ${choix.slice(0, 8).map(id => `<img src="${source.vignette(id)}" width="28" height="40" alt="" data-voir="${id}">`).join('')}${n > 8 ? `<small>+${n - 8}</small>` : ''}` : '<b>Aucune énigme choisie</b>'}</span>
                ${n > 1 || (n && !source.plusieurs) ? `<span class="enf-ordre" role="group" aria-label="Comment les donner">${ordres.map(([v, nom]) => `<button type="button" class="enf-puce" data-ordre="${v}" aria-pressed="${ordre === v}">${nom}</button>`).join('')}</span>` : ''}
                <small class="enf-petit">${n ? `environ ${ordre === 'hasard' && n > 1 ? Math.round(mn / n) : mn} min` : ''}</small>
                ${n && source.plusieurs ? '<button type="button" class="enf-bt" data-vider>Tout retirer</button>' : ''}<button type="button" class="enf-bt enf-bt--fort" data-garder${n ? '' : ' disabled'}>Garder ce choix</button>`;
        }
        const tout = () => { lesFiltres(); laGalerie(); laVue(); lePied(); };
        function montrer(id, defiler = false) {
            ici = id; el.querySelectorAll('.enf-carte[aria-current]').forEach(c => c.removeAttribute('aria-current'));
            const c = el.querySelector(`.enf-carte[data-id="${id}"]`); if (c) { c.setAttribute('aria-current', 'true'); if (defiler) c.scrollIntoView({ block: 'nearest' }); }
            laVue();
        }
        function cocher(id) {
            choix = choix.includes(id) ? choix.filter(x => x !== id) : source.plusieurs ? [...choix, id] : [id];
            // Une page montrée du doigt, c'est cette page-là qu'on veut, et non « au hasard ».
            if (!source.plusieurs && choix.length) ordre = source.ordres(1, fiche(), choix)[0][0];
            // On ne refait pas la galerie : elle garderait sa place, mais ses images clignoteraient.
            el.querySelectorAll('.enf-coche').forEach(b => { const r = choix.indexOf(b.dataset.coche); b.setAttribute('aria-pressed', String(r >= 0)); b.textContent = r < 0 ? '+' : source.plusieurs ? r + 1 : '✓'; });
            laVue(); lePied();
        }
        function aller(pas) { if (!L.length) return; const i = L.findIndex(e => e.id === ici); montrer(L[i < 0 ? 0 : (i + pas + L.length) % L.length].id, true); }

        // ── ESSAYER : le vrai écran de l'élève, sans rien enregistrer ─────────
        async function essayer() {
            const z = document.createElement('div'); z.className = 'enf-essai'; z.innerHTML = '<header><b>Comme un élève</b><button type="button" class="enf-bt">Revenir au choix</button></header><div class="enf-essai-jeu"></div>'; el.appendChild(z);
            const jeu = await source.essayer(z.querySelector('.enf-essai-jeu').attachShadow({ mode: 'open' }), fiche());
            essai = { jeu, fermer: () => { jeu.arreter(); z.remove(); essai = null; } }; z.querySelector('button').onclick = () => essai.fermer(); el.jeuEssai = jeu;
        }
        async function imprimer() {
            const [{ getExerciseById }, { ouvrirFicheModal }] = await Promise.all([import('../data/catalog.js'), import('./printSheet.js')]);
            const [exo, reglages] = source.imprimer(ici); ouvrirFicheModal(getExerciseById(exo), reglages);
        }

        el.addEventListener('click', (e) => {
            const b = e.target.closest('[data-filtre], [data-voir], [data-coche], [data-onglet], [data-va], [data-ordre], [data-tout], [data-vider], [data-garder], [data-essayer], [data-imprimer]'); if (!b || b.closest('.enf-essai')) return; const d = b.dataset;
            if (d.filtre) { f[d.filtre] = f[d.filtre] === d.v ? '' : d.v; lesFiltres(); laGalerie(); el.querySelector('.enf-choix').scrollTop = 0; if (L.length && !L.some(x => x.id === ici)) ici = L[0].id; laGalerie(); laVue(); }
            else if (d.coche) cocher(d.coche); else if (d.voir) { montrer(d.voir); if (getComputedStyle(el.querySelector('.enf')).display !== 'grid') $('vue').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
            else if (d.onglet) { vue = d.onglet; laVue(); } else if (d.va) aller(+d.va); else if (d.ordre) { ordre = d.ordre; lePied(); }
            else if ('tout' in d) { f = { serie: '', niveau: '', theme: '', texte: '' }; $('texte').value = ''; tout(); } else if ('vider' in d) { choix = []; tout(); }
            else if ('garder' in d) { rendu = { choix, ordre }; fen.close(); }
            else if ('essayer' in d) essayer(); else if ('imprimer' in d) imprimer();
        });
        let attente = 0; $('texte').addEventListener('input', () => { clearTimeout(attente); attente = setTimeout(() => { f.texte = $('texte').value; lesFiltres(); laGalerie(); if (L.length && !L.some(x => x.id === ici)) montrer(L[0].id); else laVue(); }, 140); });
        function surTouche(e) { if (essai || !el.isConnected || /^(input|textarea|select)$/i.test(e.target.tagName) || document.querySelector('.modal-overlay:last-of-type') !== el.parentElement) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { aller(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); } }
        document.addEventListener('keydown', surTouche, true);
        tout(); const c = el.querySelector('.enf-carte[aria-current]'); if (c) c.scrollIntoView({ block: 'nearest' });
        // POUR LES SONDES, ET POUR ELLES SEULES.
        el.enigmes = { choix: () => [...choix], liste: () => L.map(e => e.id) };
    });
}
