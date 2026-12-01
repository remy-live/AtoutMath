// LA FENÊTRE « ÉPREUVE D'AUTOMATISMES » — ce que la classe a vu, et la feuille.
//
// RÉMY, 29 novembre : « il y a qqch à repenser dans ce que l'on met dedans,
// j'ai du mal, un drag drop ? et puis il y a des choses un peu chaude pour le
// niveau 6eme, volume d'un cone ! » ; le 30, les maquettes vues : « Ok
// allons-y pour les automatismes je te fais confiance ».
//
// DEUX COLONNES, DEUX QUESTIONS :
//
//   · À GAUCHE, « qu'a-t-on déjà fait ? » — on coche un chapitre le jour où il
//     est fini, UNE FOIS. C'est gardé pour la classe, au serveur : la semaine
//     suivante la fenêtre s'ouvre déjà réglée.
//   · À DROITE, « que vont-ils lire ? » — les dix QUESTIONS, et non dix noms
//     de thèmes. « Volume d'un cône » ne se voyait pas dans une liste ; ici il
//     se lit, et se remplace d'un geste.
//
// PAS DE GLISSER-DÉPOSER. Il l'avait proposé, d'où la maquette A ; mais au
// doigt, sur une tablette tenue d'une main devant la classe, un glisser dans
// une liste qui défile rate une fois sur trois. Deux flèches font le même
// travail sans jamais lâcher la question en route.
//
// La composition elle-même — six récentes, quatre révisions — est dans
// core/compositionAutomatismes.js ; cet écran ne fait que la montrer.

import { showModal, showToast } from './modal.js';
import { NIVEAUX, MINUTES_EPREUVE, themesDuNiveau, bilanDesAutomatismes, niveauDuTaux, nouvelleGraine } from '../core/automatismes.js';
import {
    QUESTIONS, reglageLu, cocher, vusParRecence, composer, feuille, autreQuestion, changerDeTheme, deplacer,
    sujetDesCases, direDepuis, moisDe
} from '../core/compositionAutomatismes.js';
import { imprimerLeSujet } from './sujetAutomatismes.js';
// AUCUNE FRACTION À PLAT : un énoncé qui n'a que son texte passe par là.
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const aujourdhui = () => new Date().toISOString().slice(0, 10);

/** « réussi à 38 % » — seulement quand trois questions au moins ont été posées. */
function tauxDit(classe, id) {
    const c = classe && classe[id];
    if (!c || !c.posees) return null;
    return { pct: Math.round(100 * c.justes / c.posees), niveau: c.posees >= 3 ? niveauDuTaux(c.justes, c.posees) : '' };
}

/**
 * @param {object} o
 * @param {string} o.nomDeLaClasse
 * @param {string} o.niveau        le niveau de la classe
 * @param {object} o.reglage       ce que la classe a vu, tel que le serveur le rend
 * @param {Array}  [o.bilans]      les lignes du bilan déjà en mémoire
 * @param {Function} o.garder      (reglage) => Promise — garde la liste pour la classe
 * @param {Function} [o.bilanFrais] () => Promise<Array> — le bilan à jour
 * @param {Function} o.lancer      ({niveau, themes, clefs, graine}) => Promise<boolean>
 * @param {Function} [o.apercu]    ({niveau, themes, clefs, graine}, retour) : jouer ce sujet en essai
 */
export function ouvrirLaFenetreDAutomatismes(o) {
    const etat = {
        niveau: NIVEAUX.includes(o.niveau) ? o.niveau : NIVEAUX[NIVEAUX.length - 1],
        reglage: reglageLu(o.reglage),
        graine: nouvelleGraine(),
        classe: bilanDesAutomatismes(o.bilans || []).classe,
        fragiles: bilanDesAutomatismes(o.bilans || []).aReprendre,
        cases: [], source: 'vus', choisie: -1, menu: false
    };
    const m = showModal('Épreuve d\'automatismes', `
        <div class="epa" data-epa>
            <div class="epa-tete">
                <label class="ec-auto-niveau">Niveau
                    <select data-epreuve-auto-niveau>${NIVEAUX.map(n => `<option value="${n}"${n === etat.niveau ? ' selected' : ''}>${n}</option>`).join('')}</select>
                </label>
                <p class="epa-resume">${QUESTIONS} questions sur une seule copie · ${MINUTES_EPREUVE} minutes · sans calculatrice ·
                    une note sur 10. <b>Le même sujet pour toute la classe.</b></p>
            </div>
            <div class="epa-corps">
                <section class="epa-vus" aria-labelledby="epa-vus-titre">
                    <h4 class="epa-h" id="epa-vus-titre">Déjà vu ${o.nomDeLaClasse ? `en ${esc(o.nomDeLaClasse)}` : 'par la classe'}
                        <span class="epa-compte" data-epreuve-auto-compte></span></h4>
                    <div class="epa-liste" data-epreuve-auto-liste></div>
                    <p class="ec-note">Cochez un chapitre le jour où il est fait : c'est gardé pour la classe,
                        et l'épreuve ne pioche que là.</p>
                </section>
                <section class="epa-feuille" aria-labelledby="epa-feuille-titre">
                    <div class="epa-feuille-tete">
                        <h4 class="epa-h" id="epa-feuille-titre">L'épreuve proposée</h4>
                        <button type="button" class="ec-bouton ec-bouton--doux" data-epa-autre-sujet>Tirer un autre sujet</button>
                    </div>
                    <div class="epa-dose" data-epa-dose hidden>
                        <label for="epa-recentes">Récent</label>
                        <input type="range" id="epa-recentes" min="0" max="${QUESTIONS}" step="1" data-epa-recentes>
                        <span>Révisions</span>
                        <b data-epa-dose-dit></b>
                    </div>
                    <p class="ec-note ec-note--bloc" data-epa-etat></p>
                    <ol class="epa-questions" data-epa-questions></ol>
                </section>
            </div>
            <div class="ec-echeance-gestes epa-pied">
                <button type="button" class="ec-bouton" data-epreuve-auto-go>Lancer l'épreuve</button>
                ${o.apercu ? '<button type="button" class="ec-bouton ec-bouton--doux" data-epreuve-auto-apercu>👁 Voir comme un élève</button>' : ''}
                <button type="button" class="ec-bouton ec-bouton--doux" data-epreuve-auto-imprimer>🖨 Imprimer ce sujet</button>
                <span class="ec-note">Le même sujet à l'écran et sur papier, avec son corrigé sur une page à part.</span>
            </div>
        </div>`, { width: '1080px' });
    const boite = m && m.element;
    if (!boite) return null;
    const q = (s) => boite.querySelector(s);

    // ── LA COLONNE DE GAUCHE ───────────────────────────────────────────────
    const peindreLaListe = () => {
        q('[data-epreuve-auto-liste]').innerHTML = themesDuNiveau(etat.niveau).map(t => {
            const depuis = etat.reglage.themes[t.id];
            const taux = tauxDit(etat.classe, t.id);
            return `<label class="epa-theme${depuis ? ' epa-theme--vu' : ''}">
                <input type="checkbox" data-epreuve-auto-theme value="${esc(t.id)}"${depuis ? ' checked' : ''}>
                <span class="epa-theme-nom">${esc(t.nom)}</span>
                ${depuis ? `<small class="epa-theme-date">${esc(moisDe(depuis))}</small>` : ''}
                ${taux ? `<small class="epa-taux epa-taux--${taux.niveau || 'neutre'}" title="Réussite de la classe aux épreuves">${taux.pct} %</small>` : ''}
            </label>`;
        }).join('');
        const k = vusParRecence(etat.reglage, etat.niveau).length;
        q('[data-epreuve-auto-compte]').textContent = k ? `${k} chapitre${k > 1 ? 's' : ''} coché${k > 1 ? 's' : ''}` : 'rien de coché';
    };

    // ── LA FEUILLE ─────────────────────────────────────────────────────────
    const recomposer = () => {
        const c = composer({ reglage: etat.reglage, niveau: etat.niveau, graine: etat.graine, fragiles: etat.fragiles });
        etat.cases = c.cases; etat.source = c.source; etat.partage = c;
        etat.choisie = -1; etat.menu = false;
    };
    const direLEtat = () => {
        const p = etat.partage || {};
        const dose = q('[data-epa-dose]');
        dose.hidden = !(etat.source === 'vus' && p.anciens > 0);
        if (!dose.hidden) {
            q('[data-epa-recentes]').value = String(etat.reglage.recentes);
            const r = etat.cases.filter(c => c.recent).length;
            q('[data-epa-dose-dit]').textContent = `${r} récente${r > 1 ? 's' : ''}, ${etat.cases.length - r} révision${etat.cases.length - r > 1 ? 's' : ''}`;
        }
        const repris = etat.cases.filter(c => !c.recent && etat.fragiles.includes(c.theme)).map(c => c.theme);
        q('[data-epa-etat]').innerHTML = etat.source === 'defaut'
            ? `Rien n'est encore coché : voici les dix thèmes proposés d'office en ${esc(etat.niveau)}.
                <b>Cochez à gauche ce que la classe a vu</b>, la feuille suivra.`
            : (p.anciens > 0
                ? 'Ce qu\'on vient de faire d\'abord, puis les révisions — jamais plus de deux questions d\'un même chapitre.'
                : 'Tous les chapitres cochés sont récents : ils se partagent les dix questions.')
              + (repris.length ? ' Les révisions commencent par ce que la classe réussit le moins.' : '');
    };
    const peindreLaFeuille = () => {
        const lignes = feuille(etat.cases, etat.niveau, etat.graine);
        const vus = vusParRecence(etat.reglage, etat.niveau);
        const offerts = vus.length ? vus : themesDuNiveau(etat.niveau).map(t => ({ id: t.id, nom: t.nom, depuis: null }));
        q('[data-epa-questions]').innerHTML = lignes.map((l, i) => {
            const choisie = i === etat.choisie;
            return `<li class="epa-q${choisie ? ' epa-q--choisie' : ''}${l.manque ? ' epa-q--manque' : ''}" data-epa-q="${i}">
                <div class="epa-q-tete">
                    <span class="epa-q-num">${l.numero}</span>
                    <span class="epa-q-theme">${esc(l.nom)}
                        <small class="${l.recent ? 'epa-q-recent' : 'epa-q-ancien'}">${esc(etat.source === 'defaut' ? 'proposé' : direDepuis(l.depuis, l.recent))}</small></span>
                    <button type="button" class="epa-q-modifier" data-epa-choisir="${i}" aria-expanded="${choisie}"
                        aria-label="Modifier la question ${l.numero}">${choisie ? 'Fermer' : 'Modifier'}</button>
                </div>
                <div class="epa-q-enonce">${l.manque
                    ? '<p class="ec-note">Aucune question tapée pour ce thème à ce niveau : changez-le.</p>'
                    : (l.html || `<div class="game-question">${afficherEnColonnes(l.texte)}</div>`)}</div>
                ${choisie ? `<div class="epa-q-gestes">
                    <button type="button" class="ec-bouton" data-epa-autre="${i}">Autre question</button>
                    <button type="button" class="ec-bouton ec-bouton--doux" data-epa-menu="${i}" aria-expanded="${etat.menu}">Changer de thème</button>
                    <button type="button" class="ec-bouton ec-bouton--doux epa-fleche" data-epa-monter="${i}" aria-label="Monter la question"${i === 0 ? ' disabled' : ''}>↑</button>
                    <button type="button" class="ec-bouton ec-bouton--doux epa-fleche" data-epa-descendre="${i}" aria-label="Descendre la question"${i === lignes.length - 1 ? ' disabled' : ''}>↓</button>
                </div>` : ''}
                ${choisie && etat.menu ? `<div class="epa-q-themes" role="group" aria-label="Un autre thème pour la question ${l.numero}">
                    ${offerts.map(t => {
                        const taux = tauxDit(etat.classe, t.id);
                        return `<button type="button" class="epa-q-choix${t.id === l.theme ? ' epa-q-choix--ici' : ''}" data-epa-theme="${esc(t.id)}">
                            <span>${esc(t.nom)}</span>
                            <small class="epa-taux epa-taux--${(taux && taux.niveau) || 'neutre'}">${taux ? `${taux.pct} %` : 'pas encore posé'}</small></button>`;
                    }).join('')}
                    <p class="ec-note">À droite : la réussite de la classe aux dernières épreuves.</p>
                </div>` : ''}
            </li>`;
        }).join('');
        direLEtat();
        // LE SUJET, LISIBLE SUR LA FENÊTRE : ce qui partira si l'on lance — le
        // niveau, la graine, les thèmes et leurs clefs. Une sonde le relit pour
        // vérifier que la copie de l'élève et la correction au tableau sont
        // bien CETTE feuille-là.
        q('[data-epa]').dataset.epaSujet = JSON.stringify({ niveau: etat.niveau, graine: etat.graine, ...sujetDesCases(etat.cases) });
        return lignes;
    };
    const toutRepeindre = () => { peindreLaListe(); recomposer(); peindreLaFeuille(); };

    // ── GARDER POUR LA CLASSE, sans attendre un bouton « Enregistrer » ────
    //
    // Une case cochée est gardée : un bouton de plus serait un bouton oublié,
    // et la fenêtre rouverte la semaine suivante aurait tout perdu. Les
    // écritures se suivent (une seule en vol) pour que la dernière gagne.
    let enVol = Promise.resolve();
    const garder = () => {
        const copie = reglageLu(etat.reglage);
        enVol = enVol.then(() => o.garder(copie)).then(r => {
            if (r && r.erreur) showToast(`La liste n'a pas pu être gardée : ${r.erreur}`, 'error');
        }).catch(() => showToast('La liste n\'a pas pu être gardée : pas de réseau.', 'error'));
    };

    // ── LES GESTES ─────────────────────────────────────────────────────────
    q('[data-epreuve-auto-niveau]').onchange = (ev) => { etat.niveau = ev.target.value; toutRepeindre(); };
    q('[data-epreuve-auto-liste]').onchange = (ev) => {
        const c = ev.target.closest('[data-epreuve-auto-theme]');
        if (!c) return;
        etat.reglage = cocher(etat.reglage, c.value, c.checked, aujourdhui());
        garder(); toutRepeindre();
        // LE FOCUS REVIENT SUR LA CASE : la liste vient d'être repeinte, et au
        // clavier on perdrait sa place à chaque chapitre coché.
        const meme = q(`[data-epreuve-auto-theme][value="${c.value}"]`);
        if (meme) meme.focus();
    };
    q('[data-epa-recentes]').oninput = (ev) => {
        etat.reglage = { ...etat.reglage, recentes: Number(ev.target.value) };
        recomposer(); peindreLaFeuille();
    };
    q('[data-epa-recentes]').onchange = garder;
    q('[data-epa-autre-sujet]').onclick = () => { etat.graine = nouvelleGraine(); recomposer(); peindreLaFeuille(); };
    q('[data-epa-questions]').onclick = (ev) => {
        const b = ev.target.closest('button');
        if (!b) return;
        const d = b.dataset;
        const garderLeFocus = (sel) => { const x = q(sel); if (x) x.focus(); };
        if (d.epaChoisir !== undefined) {
            const i = Number(d.epaChoisir);
            etat.choisie = etat.choisie === i ? -1 : i; etat.menu = false;
            peindreLaFeuille(); garderLeFocus(`[data-epa-choisir="${i}"]`);
        } else if (d.epaAutre !== undefined) {
            const i = Number(d.epaAutre);
            etat.cases = autreQuestion(etat.cases, i, etat.niveau, etat.graine);
            peindreLaFeuille(); garderLeFocus(`[data-epa-autre="${i}"]`);
        } else if (d.epaMenu !== undefined) {
            etat.menu = !etat.menu;
            peindreLaFeuille(); garderLeFocus(`[data-epa-menu="${d.epaMenu}"]`);
        } else if (d.epaTheme !== undefined) {
            const i = etat.choisie;
            const depuis = etat.reglage.themes[d.epaTheme] || null;
            etat.cases = changerDeTheme(etat.cases, i, d.epaTheme, etat.niveau, etat.graine, depuis);
            etat.menu = false;
            peindreLaFeuille(); garderLeFocus(`[data-epa-menu="${i}"]`);
        } else if (d.epaMonter !== undefined || d.epaDescendre !== undefined) {
            const i = Number(d.epaMonter ?? d.epaDescendre), sens = d.epaMonter !== undefined ? -1 : 1;
            etat.cases = deplacer(etat.cases, i, sens);
            etat.choisie = i + sens;
            peindreLaFeuille();
            // LA FLÈCHE SUIT LA QUESTION : on peut la monter de trois crans
            // sans rechercher le bouton à chaque fois.
            const suite = q(`[data-epa-${sens < 0 ? 'monter' : 'descendre'}="${i + sens}"]`);
            if (suite && !suite.disabled) suite.focus(); else garderLeFocus(`[data-epa-choisir="${i + sens}"]`);
        }
    };

    const sujet = () => {
        const lignes = feuille(etat.cases, etat.niveau, etat.graine);
        if (!lignes.length) { showToast('La feuille est vide : cochez au moins un chapitre.', 'error'); return null; }
        if (lignes.some(l => l.manque)) { showToast('Une question n\'a pas d\'énoncé : changez son thème.', 'error'); return null; }
        return { niveau: etat.niveau, graine: etat.graine, ...sujetDesCases(etat.cases) };
    };
    q('[data-epreuve-auto-imprimer]').onclick = () => {
        const s = sujet();
        if (s && !imprimerLeSujet(s)) {
            showToast("Le navigateur a bloqué la fenêtre d'impression. "
                + 'Autorisez les fenêtres pour ce site, puis réessayez.', 'error');
        }
    };
    // L'APERÇU — Rémy : « on pourrait avoir des apercus pour automatisme et
    // session express ». On voyait déjà les dix QUESTIONS ; on ne voyait pas
    // l'ÉCRAN que l'élève aura devant lui — la copie, le pavé, le temps.
    //
    // LA FENÊTRE SE CACHE, ELLE NE SE FERME PAS : le sujet qu'on vient de
    // régler question par question doit être là au retour, avec « Lancer »
    // sous la main. Elle passerait sinon PAR-DESSUS le jeu (elle est plus
    // haute dans l'empilement), et la refermer perdrait le réglage.
    const voir = q('[data-epreuve-auto-apercu]');
    if (voir) voir.onclick = () => {
        const s = sujet();
        if (!s) return;
        const voile = boite.closest('.modal-overlay');
        if (voile) voile.style.display = 'none';
        o.apercu(s, () => { if (voile && voile.isConnected) voile.style.display = 'flex'; });
    };

    q('[data-epreuve-auto-go]').onclick = async () => {
        const s = sujet();
        if (!s) return;
        if (await o.lancer(s) && m.close) m.close();
    };

    toutRepeindre();
    // LE BILAN SE REDEMANDE À CHAQUE OUVERTURE : celui gardé en mémoire depuis
    // l'onglet « Bilans » date d'avant les dernières copies.
    if (o.bilanFrais) {
        o.bilanFrais().then(lignes => {
            if (!lignes || !boite.isConnected) return;
            const b = bilanDesAutomatismes(lignes);
            const change = JSON.stringify(b.aReprendre) !== JSON.stringify(etat.fragiles);
            etat.classe = b.classe; etat.fragiles = b.aReprendre;
            peindreLaListe();
            // On ne recompose que si les révisions à faire d'abord ont changé —
            // et jamais sous les doigts de qui a déjà retouché la feuille.
            if (change && etat.choisie < 0) { recomposer(); }
            peindreLaFeuille();
        }).catch(() => {});
    }
    return m;
}
