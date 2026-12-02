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
    sujetDesCases, direDepuis, moisDe, elevesPourUneFeuille, composerPourUnEleve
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
 * @param {Function} [o.partager]  ({niveau, themes, clefs, graine}, {pour}) : donner ce sujet par un lien
 */
export function ouvrirLaFenetreDAutomatismes(o) {
    const etat = {
        niveau: NIVEAUX.includes(o.niveau) ? o.niveau : NIVEAUX[NIVEAUX.length - 1],
        reglage: reglageLu(o.reglage),
        graine: nouvelleGraine(),
        classe: bilanDesAutomatismes(o.bilans || []).classe,
        fragiles: bilanDesAutomatismes(o.bilans || []).aReprendre,
        // LA FEUILLE D'UN SEUL ÉLÈVE — Rémy, 2 décembre : « pouvoir les envoyer
        // en lien noté et corrigé si l'élève a des difficultés ». `pour` est
        // l'identifiant de l'élève choisi dans le menu, vide pour la classe ;
        // `lignes` sont les copies de chacun, thème par thème (le bilan).
        lignes: o.bilans || [], pour: '',
        cases: [], source: 'vus', choisie: -1, menu: false
    };
    const m = showModal('Épreuve d\'automatismes', `
        <div class="epa" data-epa>
            <div class="epa-tete">
                <label class="ec-auto-niveau">Niveau
                    <select data-epreuve-auto-niveau>${NIVEAUX.map(n => `<option value="${n}"${n === etat.niveau ? ' selected' : ''}>${n}</option>`).join('')}</select>
                </label>
                <label class="ec-auto-niveau" data-epa-pour-bloc hidden>Pour
                    <select data-epa-pour aria-describedby="epa-resume"></select>
                </label>
                <p class="epa-resume" id="epa-resume">${QUESTIONS} questions sur une seule copie · ${MINUTES_EPREUVE} minutes · sans calculatrice ·
                    une note sur 10. <b data-epa-pour-dit>Le même sujet pour toute la classe.</b></p>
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
                ${o.partager ? '<button type="button" class="ec-bouton ec-bouton--doux" data-epreuve-auto-lien>🔗 Envoyer par lien</button>' : ''}
                ${o.apercu ? '<button type="button" class="ec-bouton ec-bouton--doux" data-epreuve-auto-apercu>👁 Voir comme un élève</button>' : ''}
                <button type="button" class="ec-bouton ec-bouton--doux" data-epreuve-auto-imprimer>🖨 Imprimer ce sujet</button>
                <span class="ec-note" data-epa-pied-dit>Le même sujet à l'écran et sur papier, avec son corrigé sur une page à part.</span>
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

    // ── POUR QUI ? LA CLASSE, OU UN ÉLÈVE ──────────────────────────────────
    //
    // LE MENU NE PARAÎT QUE S'IL Y A DES ÉLÈVES, et un élève qui n'a rendu
    // aucune épreuve y est grisé : on ne compose pas « ce qu'il rate » pour
    // quelqu'un dont on ne sait rien. Sa feuille, c'est celle de la classe.
    const eleves = () => elevesPourUneFeuille(etat.lignes, etat.niveau);
    const eleveChoisi = () => (etat.pour ? eleves().find(e => e.id === etat.pour && e.posees > 0) || null : null);
    const nomDuTheme = (id) => (themesDuNiveau(etat.niveau).find(t => t.id === id) || { nom: id }).nom;
    const peindreLeMenuPour = () => {
        const liste = eleves();
        if (!eleveChoisi()) etat.pour = '';
        q('[data-epa-pour-bloc]').hidden = !liste.length;
        q('[data-epa-pour]').innerHTML = '<option value="">toute la classe</option>' + liste.map(e => {
            const dit = !e.posees ? 'aucune épreuve rendue'
                : e.aReprendre ? `${e.aReprendre} thème${e.aReprendre > 1 ? 's' : ''} à reprendre` : 'rien à reprendre';
            return `<option value="${esc(e.id)}"${e.id === etat.pour ? ' selected' : ''}${e.posees ? '' : ' disabled'}>${esc(e.prenom)} — ${dit}</option>`;
        }).join('');
    };
    // LE PIED SUIT : « Lancer l'épreuve » IMPOSE le sujet à toute la classe —
    // on ne le laisse pas sous la main quand la feuille est celle d'un seul.
    // Le lien devient alors le geste principal.
    const peindreLePied = () => {
        const e = eleveChoisi();
        q('[data-epreuve-auto-go]').hidden = !!e;
        const lien = q('[data-epreuve-auto-lien]');
        if (lien) lien.classList.toggle('ec-bouton--doux', !e);
        q('[data-epa-pour-dit]').textContent = e ? `Une feuille faite pour ${e.prenom}.` : 'Le même sujet pour toute la classe.';
        q('[data-epa-pied-dit]').textContent = e
            ? `Le lien ouvre cette feuille chez ${e.prenom} : notée sur 10, corrigée à la fin.`
            : 'Le même sujet à l\'écran et sur papier, avec son corrigé sur une page à part.';
    };
    // ── LA FEUILLE ─────────────────────────────────────────────────────────
    const recomposer = () => {
        const e = eleveChoisi();
        const c = e
            ? composerPourUnEleve({ cases: e.cases, reglage: etat.reglage, niveau: etat.niveau, graine: etat.graine })
            : composer({ reglage: etat.reglage, niveau: etat.niveau, graine: etat.graine, fragiles: etat.fragiles });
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
        const e = etat.source === 'eleve' ? eleveChoisi() : null;
        if (e) {
            // ON DIT D'OÙ VIENT LA FEUILLE, AVEC LES NOMBRES : « Fractions
            // (0 sur 4) » se vérifie d'un coup d'œil ; « ses difficultés » non.
            const noms = (p.repris || []).slice(0, 3).map(id => `${esc(nomDuTheme(id))} (${e.cases[id].justes} sur ${e.cases[id].posees})`);
            q('[data-epa-etat]').innerHTML = noms.length
                ? `D'abord ce que les copies de ${esc(e.prenom)} montrent de moins réussi : <b>${noms.join(', ')}</b>${(p.repris || []).length > 3 ? '…' : ''}.
                    Puis ce qui ne lui a pas encore été posé, et de quoi réussir — jamais plus de deux questions d'un même chapitre.`
                : `Les copies de ${esc(e.prenom)} ne montrent rien à reprendre : voici ce qui ne lui a pas encore été posé, puis ce qui tient le moins bien.`;
            return;
        }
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
        const pourQui = etat.source === 'eleve' ? eleveChoisi() : null;
        // SOUS CHAQUE QUESTION, CE QU'ON SAIT : pour la classe, de quand date le
        // chapitre ; pour un élève, ce qu'il en a réussi jusqu'ici.
        const etiquette = (l) => {
            if (!pourQui) return `<small class="${l.recent ? 'epa-q-recent' : 'epa-q-ancien'}">${esc(etat.source === 'defaut' ? 'proposé' : direDepuis(l.depuis, l.recent))}</small>`;
            const c = pourQui.cases[l.theme];
            return c ? `<small class="epa-taux epa-taux--${niveauDuTaux(c.justes, c.posees) || 'neutre'}">${c.justes} sur ${c.posees}</small>`
                : '<small class="epa-q-ancien">pas encore posé</small>';
        };
        const vus = vusParRecence(etat.reglage, etat.niveau);
        const offerts = vus.length ? vus : themesDuNiveau(etat.niveau).map(t => ({ id: t.id, nom: t.nom, depuis: null }));
        q('[data-epa-questions]').innerHTML = lignes.map((l, i) => {
            const choisie = i === etat.choisie;
            return `<li class="epa-q${choisie ? ' epa-q--choisie' : ''}${l.manque ? ' epa-q--manque' : ''}" data-epa-q="${i}">
                <div class="epa-q-tete">
                    <span class="epa-q-num">${l.numero}</span>
                    <span class="epa-q-theme">${esc(l.nom)}
                        ${etiquette(l)}</span>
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
    const toutRepeindre = () => { peindreLaListe(); peindreLeMenuPour(); recomposer(); peindreLaFeuille(); peindreLePied(); };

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
    q('[data-epa-pour]').onchange = (ev) => { etat.pour = ev.target.value; toutRepeindre(); q('[data-epa-pour]').focus(); };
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
        const e = eleveChoisi();
        // LE PRÉNOM SUR LA FEUILLE quand elle est faite pour quelqu'un : dans
        // une pile de trente, c'est ce qui la rend à la bonne personne.
        if (s && !imprimerLeSujet({ ...s, pour: e ? e.prenom : '' })) {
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

    // « ENVOYER PAR LIEN » — Rémy, 2 décembre : « pouvoir les envoyer en lien
    // noté et corrigé ». Le lien porte CE sujet (thèmes, clefs, graine) : celui
    // qui l'ouvre compose sur la feuille qu'on a sous les yeux, pas une autre.
    const lien = q('[data-epreuve-auto-lien]');
    if (lien) lien.onclick = () => {
        const s = sujet();
        const e = eleveChoisi();
        if (s) o.partager(s, { pour: e ? e.prenom : '' });
    };

    q('[data-epreuve-auto-go]').onclick = async () => {
        const s = sujet();
        // Jamais pour un seul élève : « Lancer » impose à toute la classe.
        if (!s || eleveChoisi()) return;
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
            etat.classe = b.classe; etat.fragiles = b.aReprendre; etat.lignes = lignes;
            peindreLaListe(); peindreLeMenuPour();
            // On ne recompose que si les révisions à faire d'abord ont changé —
            // et jamais sous les doigts de qui a déjà retouché la feuille, ni
            // quand elle est celle d'un élève (les révisions de la classe n'y
            // entrent pas).
            if (change && etat.choisie < 0 && !etat.pour) { recomposer(); }
            peindreLaFeuille(); peindreLePied();
        }).catch(() => {});
    }
    return m;
}
