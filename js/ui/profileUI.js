// Vue « Mon Profil ».
//
// Trois évolutions par rapport à la version précédente :
//  - les compétences sont affichées avec leur NIVEAU (non acquis → expert) et
//    un taux pondéré par la date, pas un pourcentage brut sur tout l'historique ;
//  - le carnet d'erreurs montre le DIAGNOSTIC de l'erreur quand il est connu,
//    pas seulement « tu as répondu X au lieu de Y » ;
//  - la remédiation part de la compétence et de ses prérequis, et rejoue les
//    questions ratées à l'identique grâce à leur graine.

import { demander } from './demander.js';
import { state } from '../core/state.js';
// La leçon mise en page — voir `ui/leconHtml.js`.
import { leconHtml } from './leconHtml.js';
import { badgesCatalog, progressionFamilles } from '../core/gamification.js';
import { computeSkillStats, getWeakSkills, getStrongSkills, getTotalCorrectCount, getDueSkills } from '../core/stats.js';
import { getSkill, skillLabel } from '../data/skills.js';
import { exercisesForSkill, getExerciseById, estRevisable } from '../data/catalog.js';
import { isGame } from '../core/gameAccess.js';
import { grouperParExercice, questionsOuvertes, fusionnerDoublons } from '../core/carnet.js';
import { visuelDe, corrigeDe, lectureDuCarnet } from '../core/visuelQuestion.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import {
    startErrorReview, startSkillSession, startRecommendedSession, buildRecommendedPreview
} from '../core/remediation.js';
import { formatDuration } from './reportUI.js';
import { etatSeance } from '../core/seanceDistante.js';
import { listProfiles, getActiveProfileId, createProfile, renameProfile, deleteProfile } from '../core/profile.js';
import { showConfirm, showModal } from './modal.js';

export function initProfileUI() {
    document.addEventListener('errors_updated', () => { renderErrors(); renderPlan(); majComptesOnglets(); });
    // Les médailles se rafraîchissent aussi sur les tentatives : leurs barres
    // suivent la série, la vitesse et la régularité, pas seulement le score.
    document.addEventListener('attempts_updated', () => {
        renderSkills(); renderHeader(); renderPlan(); renderBadges(); majComptesOnglets();
    });
    document.addEventListener('score_updated', () => { renderHeader(); renderBadges(); majComptesOnglets(); });
    document.addEventListener('time_updated', renderHeader);
    document.addEventListener('badges_updated', () => { renderBadges(); majComptesOnglets(); });
    document.addEventListener('profiles_updated', () => { renderProfiles(); majComptesOnglets(); });

    const btnRevision = document.getElementById('btn-start-revision');
    if (btnRevision) btnRevision.onclick = () => startErrorReview();

    // LE BOUTON « TOUT RÉVISER » SE BRANCHE DANS `renderPlan`, et non ici :
    // c'est là qu'on sait ce qui est affiché, donc ce que « tout » désigne.
    // Branché ici, il relancerait une liste recalculée — voir
    // `startRecommendedSession`.

    ['profile-group-exo', 'profile-show-games'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', renderErrors);
    });

    initProfileSwitcher();
    initOnglets();

    renderHeader();
    renderPlan();
    renderSkills();
    renderErrors();
    renderBadges();
    renderProfiles();
    majComptesOnglets();
}

// --- LES QUATRE ONGLETS -------------------------------------------------------
//
// La page empilait sept sections sur près de quatre mille pixels, dont mille
// cinq cents pour le seul carnet d'erreurs : il fallait faire défiler cinq
// écrans pour voir ses badges, et « ce qu'il faut faire maintenant » se
// noyait au milieu du reste. Les quatre grandes sections deviennent quatre
// onglets, et l'en-tête — score, niveau, profils — leur reste commun.
//
// LE COMPTEUR SUR L'ONGLET compte autant que l'onglet lui-même : il dit s'il y
// a quelque chose à voir SANS avoir à cliquer. « Mes erreurs » vide et « Mes
// erreurs (12) » n'appellent pas le même geste.

const CLE_ONGLET = 'mathbox-profil-onglet';

/**
 * L'ONGLET « ⚔ LA LIGUE » PARAÎT QUAND LE PROFESSEUR OUVRE LA LIGUE.
 *
 * C'est le battement de la séance qui le dit (`ligue` dans l'état, voir
 * `liguePourLeBattement` côté serveur), avec le nombre de duels qui attendent
 * l'élève : le compteur sur l'onglet est ce qui le fait venir jouer.
 */
function majOngletLigue() {
    const btn = document.querySelector('.prof-onglets [data-onglet="ligue"]');
    if (!btn) return;
    const l = etatSeance().ligue;
    const active = !!(l && l.active);
    btn.hidden = !active;
    const compte = btn.querySelector('[data-compte="ligue"]');
    const n = active ? Number(l.aJouer) || 0 : 0;
    if (compte) {
        compte.textContent = n ? String(n) : '';
        compte.hidden = !n;
        compte.title = n ? `${n} duel${n > 1 ? 's' : ''} à jouer` : '';
    }
    // FERMÉE PENDANT QU'IL LA REGARDAIT : on le ramène à ses révisions plutôt
    // que de laisser un panneau qui n'a plus de sens.
    if (!active && btn.classList.contains('prof-onglet-btn--actif')) montrerOnglet('reviser');
}

function initOnglets() {
    const barre = document.querySelector('.prof-onglets');
    if (!barre) return;
    majOngletLigue();
    document.addEventListener('seance_distante', majOngletLigue);
    let vise = null;
    try { vise = localStorage.getItem(CLE_ONGLET); } catch (e) { vise = null; }
    const connus = [...barre.querySelectorAll('[data-onglet]')].map(b => b.dataset.onglet);
    montrerOnglet(connus.includes(vise) ? vise : 'reviser');
    barre.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-onglet]');
        if (btn) montrerOnglet(btn.dataset.onglet);
    });
}

/**
 * OUVRIR LE CARNET D'ERREURS POUR DE BON.
 *
 * Le bouton 📓 de la barre du haut amenait sur la page « profil » puis faisait
 * défiler jusqu'au carnet — mais depuis que la page est en quatre onglets, le
 * carnet est le plus souvent CACHÉ à l'arrivée : on atterrissait sur « À
 * réviser » avec un `scrollIntoView` sans effet, et rien ne se passait. Il faut
 * choisir l'onglet avant de chercher la section.
 */
export function ouvrirCarnet() {
    montrerOnglet('erreurs');
    const cible = document.getElementById('error-log-container');
    if (!cible) return;
    requestAnimationFrame(() => {
        // `start` et non `center` : la barre d'onglets est `sticky` en haut du
        // panneau, et centrer le carnet glissait son premier cadre DERRIÈRE
        // elle. Le décalage est déclaré en CSS (`scroll-margin-top`).
        cible.scrollIntoView({ block: 'start', behavior: 'smooth' });
        cible.classList.add('carnet-vu');
        setTimeout(() => cible.classList.remove('carnet-vu'), 1600);
    });
}

function montrerOnglet(nom) {
    document.querySelectorAll('.prof-onglets [data-onglet]').forEach(b => {
        const actif = b.dataset.onglet === nom;
        b.classList.toggle('prof-onglet-btn--actif', actif);
        b.setAttribute('aria-selected', String(actif));
    });
    document.querySelectorAll('.prof-panneau').forEach(s => {
        s.hidden = s.dataset.panneau !== nom;
    });
    // L'ALBUM SE DEMANDE AU SERVEUR QUAND ON L'OUVRE (remarque 166) : il
    // change avec chaque séance finie et chaque don, et l'on ne le garde pas.
    if (nom === 'album') {
        import('./cartesUI.js').then(m => m.ouvrirAlbum(document.getElementById('cfig-album')))
            .catch(() => { /* le panneau dira qu'il n'a pas pu s'ouvrir */ });
    }
    // LA LIGUE AUSSI SE DEMANDE EN OUVRANT : les cotes bougent quand un
    // camarade joue, et c'est le serveur qui les tient (api/lib/ligue.php).
    if (nom === 'ligue') {
        import('./ligueUI.js').then(m => m.ouvrirMaLigue(document.getElementById('ligue-panneau')))
            .catch(() => { /* le panneau dira qu'il n'a pas pu s'ouvrir */ });
    }
    try { localStorage.setItem(CLE_ONGLET, nom); } catch (e) { /* privé */ }
}

/**
 * Ce que chaque onglet a dans le ventre. On COMPTE ce que l'élève verra, pas
 * ce qui existe en base : un carnet filtré sur les seules erreurs révisables
 * annoncerait sinon douze entrées pour en montrer trois.
 */
function majComptesOnglets() {
    const poser = (cle, n, mot) => {
        const el = document.querySelector(`[data-compte="${cle}"]`);
        if (!el) return;
        el.textContent = n ? String(n) : '';
        el.hidden = !n;
        if (mot) el.title = `${n} ${mot}${n > 1 ? 's' : ''}`;
    };
    poser('reviser', getDueSkills().length, 'notion à revoir');
    poser('progres', computeSkillStats().length, 'notion travaillée');
    poser('erreurs', questionsOuvertes(
        state.errorHistory.filter(e => estRevisable(e.exoId))).length, 'erreur');
    // `state.badges` est un OBJET { badgeId: date }, pas un tableau : compter
    // sa `length` donnait toujours zéro, et l'onglet paraissait vide alors
    // qu'il portait déjà six médailles.
    poser('badges', Object.keys(state.badges || {}).length, 'badge');
}

// --- En-tête : score, niveau, temps -----------------------------------------

function renderHeader() {
    const score = state.score;
    const level = Math.floor(score / 100) + 1;
    const xpInLevel = score % 100;

    // Les quatre titres, en français : majuscule au premier mot, et c'est tout.
    let rank = 'Apprenti mathématicien';
    if (level >= 3) rank = 'Calculateur averti';
    if (level >= 5) rank = 'Expert des chiffres';
    if (level >= 10) rank = 'Génie des maths';

    setText('profile-score-value', score);
    setText('profile-correct-count', getTotalCorrectCount());
    // ON ÉCRIT DANS LE <b>, PAS DANS LE BOUTON. Un `textContent` posé sur
    // `.score-display` effaçait l'étoile dessinée en SVG et la remplaçait par un
    // émoji : la barre du haut changeait d'aspect au premier calcul juste.
    document.querySelectorAll('.score-display').forEach(el => {
        const chiffre = el.querySelector('[data-score]');
        if (chiffre) chiffre.textContent = score;
        else el.textContent = '⭐ ' + score;
    });

    const timeEl = document.getElementById('profile-time-value');
    if (timeEl) timeEl.textContent = formatDuration(state.timeSpentTotal);

    // « XP » ÉTAIT LE TROISIÈME NOM DU MÊME NOMBRE. Le niveau vaut
    // `score ÷ 100` et la barre montre `score % 100` : c'est le compteur de la
    // barre du haut, appelé « étoiles » là-haut et « Points totaux » deux
    // lignes plus haut. Trois mots pour un chiffre, dont un mot d'anglais de
    // jeu vidéo qu'un élève de sixième n'a aucune raison de connaître — et que
    // Rémy n'emploie nulle part ailleurs. On dit « points », qui est déjà le
    // mot des exploits (« Gagner 250 points »), et l'on dit à quoi ils servent.
    const levelEl = document.getElementById('profile-level');
    if (levelEl) {
        levelEl.innerHTML = `
            <div class="profile-rank">${rank} <span class="profile-rank-level">(Niveau ${level})</span></div>
            <div class="profile-xp-bar"><div style="width:${xpInLevel}%"></div></div>
            <div class="profile-xp-text">${xpInLevel} / 100 points avant le niveau ${level + 1}</div>`;
    }
}

// --- Plan de révision --------------------------------------------------------
//
// Le profil disait à l'élève CE QU'IL VAUT (des pourcentages, des niveaux) mais
// jamais CE QU'IL DOIT FAIRE. Cette section répond à la seule question qui
// compte quand on ouvre son profil : « je révise quoi, là, maintenant ? ».
//
// Trois notions au plus, chacune avec le motif qui l'a fait remonter, la leçon
// en une phrase, et les exercices qui la travaillent — cliquables. Au-delà de
// trois, ce n'est plus un plan, c'est une liste.

function renderPlan() {
    const container = document.getElementById('revision-plan-container');
    const btn = document.getElementById('btn-seance-conseillee');
    if (!container) return;

    const plan = buildRecommendedPreview(3);
    if (!plan.length) {
        container.innerHTML = `<div class="empty-state-msg">Fais quelques exercices : ton plan de révision
            se construira tout seul à partir de ce que tu réussis et de ce que tu rates.</div>`;
        if (btn) btn.style.display = 'none';
        return;
    }
    // ── « TOUT RÉVISER » ────────────────────────────────────────────────────
    //
    // Rémy : « Dans ce que tu dois réviser, tu peux mettre un bouton Tout
    // réviser. »
    //
    // LE GESTE EXISTAIT ; C'EST LE NOM QUI MANQUAIT. Mesuré sur l'écran de
    // l'élève (tools/tmp/ceQueTuDoisReviser.mjs) : trois cartes, trois boutons
    // « ▶ Réviser », et au-dessus « ▶ Lancer la séance conseillée » — qui
    // enchaîne précisément ces trois-là. Rien ne le disait. Rémy, qui a écrit
    // tout ce logiciel avec moi, ne l'avait pas reconnu : un élève de sixième
    // ne le reconnaîtra pas davantage.
    //
    // LE COMPTE EST DANS LE NOM, comme « Réviser mes 79 erreurs » dans
    // l'onglet voisin : « tout » tout seul ne dit pas si l'on s'engage pour
    // trois minutes ou pour une heure. Et c'est `plan.length`, le nombre de
    // cartes RÉELLEMENT affichées — pas une constante qui lui ressemble.
    //
    // À UNE SEULE NOTION, ON SE TAIT : le bouton ferait exactement ce que fait
    // le « ▶ Réviser » de l'unique carte, dix pixels plus bas. Deux boutons
    // voisins qui promettent la même chose, c'est le défaut qu'on a déjà payé
    // sur la barre d'outils du professeur.
    if (btn) {
        const seul = plan.length < 2;
        btn.style.display = seul ? 'none' : 'inline-flex';
        btn.textContent = `▶ Tout réviser : ${plan.length} notions`;
        btn.onclick = () => startRecommendedSession(plan);
    }

    // DEUX LIGNES ET UN BOUTON.
    //
    // La carte disait tout d'un coup : la notion, la leçon, les exercices, un
    // bouton dans un coin. C'est trop à lire pour l'élève à qui elle
    // s'adresse, et le geste à faire — appuyer sur « Réviser » — se perdait au
    // milieu. Il reste donc le nom de la notion, une phrase qui dit pourquoi
    // elle est là, et le bouton en grand juste dessous. Le reste — la leçon,
    // les exercices — n'est pas perdu : il est replié, à un appui de là, pour
    // qui veut savoir.
    container.innerHTML = plan.map((r, i) => {
        const def = getSkill(r.skillId);
        // LA LEÇON EST MISE EN PAGE, pas jetée en un paragraphe — voir
        // `ui/leconHtml.js`. Rémy : « ça donne pas envie de lire ».
        const lecon = def && def.lesson ? `<div class="plan-lecon">${leconHtml(def)}</div>` : '';
        const exos = exercisesForSkill(r.skillId).slice(0, 3);
        const liens = exos.length
            ? `<div class="plan-exos">${exos.map(e =>
                `<button class="plan-exo" data-exo="${escapeHtml(e.id)}">${escapeHtml(e.title)}</button>`).join('')}</div>`
            : '';
        const detail = (lecon || liens)
            ? `<details class="plan-detail">
                   <summary>Pourquoi, et avec quoi ?</summary>
                   ${lecon}${liens}
               </details>`
            : '';
        return `
        <div class="plan-card">
            <div class="plan-head">
                <span class="plan-rang">${i + 1}</span>
                <span class="plan-titre">${escapeHtml(r.label)}</span>
                <span class="plan-motif plan-motif--${r.reason}">${escapeHtml(r.motif || '')}</span>
            </div>
            <p class="plan-court">${escapeHtml(raisonCourte(r))}</p>
            <button type="button" class="plan-btn" data-plan-revise="${escapeHtml(r.skillId)}">▶ Réviser</button>
            ${detail}
        </div>`;
    }).join('');

    container.querySelectorAll('[data-plan-revise]').forEach(b => {
        b.onclick = () => startSkillSession(b.dataset.planRevise);
    });
    container.querySelectorAll('[data-exo]').forEach(b => {
        b.onclick = async () => {
            const exo = getExerciseById(b.dataset.exo);
            if (!exo) return;
            const { openGameLayer } = await import('../games/engine.js');
            openGameLayer(exo, false);
        };
    });
}

/**
 * Pourquoi cette notion est là, en UNE phrase.
 *
 * Le motif brut (« remédiation », « révision ») ne veut rien dire pour un
 * élève. On lui dit ce qui s'est passé, avec ses chiffres quand on les a :
 * c'est ce qui rend le conseil crédible plutôt qu'arbitraire.
 */
function raisonCourte(r) {
    const m = state.masteryMap.get(r.skillId);
    const taux = m && m.attempts ? ` (${m.correct} réussies sur ${m.attempts})` : '';
    if (r.reason === 'remediation') {
        return `C'est ce qui te manque pour la suite : on repart de la base${taux}.`;
    }
    if (r.reason === 'revision') {
        return m && m.mastery >= 0.7
            ? `Tu sais faire, mais tu ne l'as pas revue depuis un moment${taux}.`
            : `Elle résiste encore un peu${taux}.`;
    }
    return 'Tu ne l\'as pas encore travaillée : c\'est le moment.';
}

// --- Compétences ------------------------------------------------------------

function renderSkills() {
    const container = document.getElementById('skill-stats-container');
    if (!container) return;

    const weak = getWeakSkills(5);
    const strong = getStrongSkills(4);
    const due = getDueSkills(4).filter(d => !weak.some(w => w.skillId === d.skillId));

    if (!weak.length && !strong.length && !due.length) {
        const seen = computeSkillStats().length;
        container.innerHTML = `<div class="empty-state-msg">${seen
            ? 'Encore quelques questions et tes points forts apparaîtront ici : une notion n\'est évaluée qu\'à partir de 5 réponses récentes.'
            : 'Joue à quelques exercices pour voir apparaître tes points forts et tes points à travailler.'}</div>`;
        return;
    }

    container.innerHTML =
        group('À TRAVAILLER', weak, true) +
        group('À REVOIR BIENTÔT', due, true) +
        group('POINTS FORTS', strong, false);

    container.querySelectorAll('[data-revise]').forEach(btn => {
        btn.onclick = () => startSkillSession(btn.dataset.revise);
    });
}

function group(title, skills, actionable) {
    if (!skills.length) return '';
    return `<div class="skill-group-title">${title}</div>` + skills.map(s => skillRow(s, actionable)).join('');
}

function skillRow(skill, actionable) {
    const pct = Math.round(skill.mastery * 100);
    const def = getSkill(skill.skillId);
    const lesson = def && def.lesson ? `<div class="skill-lesson">${leconHtml(def)}</div>` : '';
    return `
    <div class="skill-row">
        <div class="skill-main">
            <div class="skill-head">
                <span class="skill-name">${escapeHtml(skill.label || skillLabel(skill.skillId))}</span>
                <span class="skill-level" style="color:${skill.level.color}">${skill.level.label}</span>
            </div>
            <div class="skill-sub">${skill.correct}/${skill.attempts} bonnes réponses • maîtrise ${pct} %</div>
            <div class="skill-bar"><div style="width:${pct}%; background:${skill.level.color}"></div></div>
            ${actionable ? lesson : ''}
        </div>
        ${actionable ? `<button class="btn-toggle btn-toggle--sm" data-revise="${skill.skillId}">Réviser</button>` : ''}
    </div>`;
}

// --- Carnet d'erreurs -------------------------------------------------------

/**
 * Une erreur vient-elle d'un jeu d'arcade ?
 *
 * La question n'est pas cosmétique : une partie d'« Escadrille des Tables »
 * produit trente fautes en deux minutes. Les ENREGISTRER est juste — c'est ce
 * qui alimente le modèle de maîtrise et le plan de révision, et les tables
 * ratées en jeu sont exactement celles qu'il faut retravailler. Les AFFICHER
 * une par une noierait les erreurs d'exercice, qui sont, elles, réfléchies.
 * On les garde donc, repliées derrière un compteur.
 */
function estDunJeu(err) {
    const exo = err.exoId ? getExerciseById(err.exoId) : null;
    return !!(exo && isGame(exo));
}

function renderErrors() {
    const container = document.getElementById('error-log-container');
    const btnStart = document.getElementById('btn-start-revision');
    if (!container) return;

    // Les jeux de PURE LOGIQUE n'entrent pas au carnet : une grille de sudoku
    // ne se révise pas, et leurs entrées noyaient les erreurs de calcul, qui
    // sont les seules qu'on puisse retravailler.
    const toutes = state.errorHistory.filter(e => estRevisable(e.exoId));
    if (!toutes.length) {
        container.innerHTML = `<div class="empty-state-msg">Bravo ! Aucune erreur en attente de révision.</div>`;
        if (btnStart) btnStart.style.display = 'none';
        return;
    }

    const avecJeux = document.getElementById('profile-show-games');
    const montrerJeux = avecJeux ? avecJeux.checked : false;
    const desJeux = toutes.filter(estDunJeu);
    const errors = montrerJeux ? toutes : toutes.filter(e => !estDunJeu(e));

    // ON COMPTE DES QUESTIONS, PAS DES LIGNES DE JOURNAL : « Réviser mes 26
    // erreurs » pour deux calculs ratés seize fois chacun n'annonce pas ce qui
    // va se passer (voir core/carnet.js).
    const open = questionsOuvertes(errors);
    if (btnStart) {
        btnStart.style.display = open.length ? 'inline-flex' : 'none';
        btnStart.textContent = `Réviser mes ${open.length} erreur${open.length > 1 ? 's' : ''}`;
    }

    const grouped = document.getElementById('profile-group-exo');
    const byExercise = grouped ? grouped.checked : true;

    // Là aussi on compte des questions distinctes : une partie d'arcade rate
    // vingt fois la même table.
    const nbJeux = fusionnerDoublons(desJeux).length;
    const noteJeux = (!montrerJeux && nbJeux)
        ? `<div class="error-note-jeux">🎮 ${nbJeux} erreur${nbJeux > 1 ? 's' : ''}
             venant des jeux ${nbJeux > 1 ? 'sont mises' : 'est mise'} de côté :
             elles comptent pour tes révisions, mais elles encombreraient ce carnet.
             Coche « Inclure les jeux » pour les voir.</div>`
        : '';

    if (!errors.length) {
        container.innerHTML = noteJeux
            + `<div class="empty-state-msg">Aucune erreur d'exercice en attente. Beau travail !</div>`;
        return;
    }

    container.innerHTML = noteJeux + (byExercise ? groupedHtml(errors) : flatHtml(errors));

    container.querySelectorAll('[data-remove]').forEach(btn => {
        btn.onclick = () => state.removeError(btn.dataset.remove);
    });

    // RÉVISER UN EXERCICE, ET LUI SEUL. On rejoue une graine par question — pas
    // seize fois le même calcul — et une réussite solde toute la famille de
    // clés qui portait cette question (voir core/carnet.js).
    const parTitre = new Map(grouperParExercice(errors).map(g => [g.titre, g]));
    container.querySelectorAll('[data-reviser]').forEach(btn => {
        btn.onclick = () => {
            const g = parTitre.get(btn.dataset.reviser);
            if (!g || !g.familles.length) return;
            startErrorReview(g.familles.length, {
                familles: g.familles, nom: `Réviser : ${g.titre}`
            });
        };
    });
}

/**
 * LE CADRE D'UN EXERCICE DEVIENT UNE UNITÉ DE TRAVAIL.
 *
 * Rémy : « comme tu les encadres, tu pourrais mettre un bouton Réviser ce
 * chapitre […] et si l'élève a bon, cela enlève les erreurs. » Le cadre
 * existait déjà mais ne servait qu'à décorer : il gagne son compte et son
 * bouton, et il disparaît quand il n'y a plus rien dedans.
 *
 * LES QUESTIONS DÉJÀ CORRIGÉES SE REPLIENT. Les garder dépliées après une
 * révision réussie, c'est laisser à l'écran exactement ce qu'on vient de
 * réparer. Elles restent consultables — on est fier de les relire — mais sur
 * une ligne.
 */
function groupedHtml(errors) {
    return grouperParExercice(errors).map(g => {
        const n = g.ouvertes.length;
        const reviser = n
            ? `<button type="button" class="btn-toggle btn-toggle--sm error-group-go"
                    data-reviser="${escapeHtml(g.titre)}">Réviser</button>`
            : '';
        const compte = n
            ? `<span>${n} à revoir</span>`
            : `<span class="error-group-clean">tout est corrigé</span>`;
        const corrigees = g.corrigees.length
            ? `<details class="error-group-done">
                   <summary>✓ ${g.corrigees.length} question${g.corrigees.length > 1 ? 's' : ''} corrigée${g.corrigees.length > 1 ? 's' : ''}</summary>
                   <div class="error-group-body">${g.corrigees.map(errorCard).join('')}</div>
               </details>`
            : '';
        return `<div class="error-group-card">
            <div class="error-group-head">
                <h4 class="error-group-title">${escapeHtml(g.titre)} ${compte}</h4>
                ${reviser}
            </div>
            <div class="error-group-body">${g.ouvertes.map(errorCard).join('')}</div>
            ${corrigees}
        </div>`;
    }).join('');
}

function flatHtml(errors) {
    return fusionnerDoublons(errors).map(err => `
        <div class="error-flat-card ${err.corrected ? 'corrected' : ''}">
            <div class="error-flat-title">${escapeHtml(err.exoTitle || '')} ${err.corrected ? correctedBadge() : ''}</div>
            ${errorBody(err)}
        </div>`).join('');
}

function errorCard(err) {
    return `<div class="error-item-card ${err.corrected ? 'corrected' : ''}">
        <div class="error-item-body">${errorBody(err)} ${err.corrected ? correctedBadge() : ''}</div>
        ${err.corrected ? deleteBtn(err) : ''}
    </div>`;
}

/**
 * LA FIGURE DE LA QUESTION, REMISE SOUS LES YEUX.
 *
 * « Comment note-t-on cette figure ? — ta réponse : [AB), attendu : [BA] », et
 * pas de figure : la carte désignait un dessin absent, donc elle ne se relisait
 * pas. Le journal ne garde pas d'images — un carnet de deux cents erreurs
 * pèserait des mégaoctets de SVG recopiés — mais il garde la GRAINE, et une
 * graine suffit à refabriquer la question à l'identique.
 *
 * Le dessin n'est montré que si l'énoncé refait est bien celui qu'on avait
 * enregistré : voir core/visuelQuestion.js.
 */
function figureDeLErreur(err) {
    const v = visuelDe(err.questionData || {}, err.exoId);
    return v ? `<div class="error-figure">${v.html}</div>` : '';
}

function errorBody(err) {
    const q = err.questionData || {};
    const repeat = err.count > 1 ? ` <span class="error-repeat">×${err.count}</span>` : '';
    // Le diagnostic (quel raisonnement a produit cette réponse) est la partie
    // utile : c'est lui qui distingue une correction d'une simple sanction.
    const why = q.misconception
        ? `<div class="error-why">${escapeHtml(q.misconception)}</div>`
        : (q.customMessage ? `<div class="error-why">${escapeHtml(q.customMessage)}</div>` : '');
    const skill = err.skillId ? `<div class="error-skill">${escapeHtml(skillLabel(err.skillId))}</div>` : '';

    // LA CORRECTION DESSINÉE, quand le générateur sait la dessiner.
    //
    // RÉMY, capture du carnet d'un élève de 4e : « c'est pas clair pour les
    // transformations, il faut montrer la figure de base et la solutions. […]
    // Il faut que tant que faire se peut que ce soit visuel. »
    //
    // Elle REMPLACE la figure de l'énoncé — c'est la même, avec la réponse
    // dessus — et elle rend aussi les deux réponses en français, ce qui répare
    // les erreurs enregistrées AVANT que l'activité ne les écrive lisibles.
    // Voir `corrigeDe` dans core/visuelQuestion.js.
    const corrige = corrigeDe(q, err.exoId);
    // ET LES ERREURS RANGÉES AVANT QUE LES RÉPONSES NE S'ÉCRIVENT LISIBLES :
    // « faux1 », « ok », « 8.01 » se relisent ici. Voir `lectureDuCarnet`.
    const relu = corrige ? null : lectureDuCarnet(q, err.exoId);
    const donne = (corrige && corrige.given) || (relu && relu.given) || q.input;
    const attendu = (corrige && corrige.expected) || (relu && relu.expected) || q.expected;
    const dessin = corrige
        ? `<div class="error-figure error-figure--corrige">${corrige.html}
             <p class="error-legende">
               <span class="error-legende-juste">vert</span> : la bonne réponse ·
               <span class="error-legende-faux">rouge</span> : la tienne</p>
           </div>`
        : figureDeLErreur(err);

    // LES DEUX RÉPONSES EN TOUTES LETTRES NE S'ÉCRIVENT QUE S'IL N'Y A PAS DE
    // DESSIN.
    //
    // RÉMY, 4 novembre, devant la carte d'une translation : « Colorie l'image
    // de la figure bleue par la translation que montre la flèche rouge. — ta
    // réponse : (6 ; 2), (6 ; 3), (7 ; 3), (6 ; 4), (7 ; 4), attendu :
    // (6 ; 3), (6 ; 4), (7 ; 4), (6 ; 5), (7 ; 5). Aucun intérêt, le dessin
    // suffit ».
    //
    // C'est pire qu'inutile : pour comparer deux listes de cinq couples,
    // l'élève doit les reporter à la main sur le quadrillage — refaire
    // l'exercice pour lire sa correction —, pendant que le dessin juste en
    // dessous les lui montre en vert et en rouge, avec sa légende.
    //
    // ET CE N'EST PAS « DÈS QU'IL Y A UN DESSIN », C'EST « DÈS QUE LA RÉPONSE
    // EST UNE LISTE DE CASES ». MESURÉ (`tools/carteDuCarnet.mjs`) : supprimée
    // dès qu'un dessin existe, la ligne disparaissait aussi du pavage — où la
    // réponse est « l'axe d₁ (x = 9) », un NOM qu'on relit en classe et que la
    // figure ne prononce pas. Une liste de cinq couples ne se relit pas ; un
    // nom, si.
    const listeDeCases = (t) =>
        (String(t == null ? '' : t).match(/\(\s*\d+\s*;\s*\d+\s*\)/g) || []).length >= 2;
    // EN COLONNES, comme partout où un texte se montre : « Écris 57/10 avec
    // une virgule » s'écrivait à plat dans le carnet (balayage, ligne A2).
    // `afficherEnColonnes` échappe tout le reste.
    const enMots = (corrige && listeDeCases(attendu)) ? '' : ` — ta réponse :
            <b class="error-given">${afficherEnColonnes(donne)}</b>, attendu :
            <b class="error-expected">${afficherEnColonnes(attendu)}</b>`;

    return `
        <div class="error-item-detail">
            <b>${afficherEnColonnes(q.questionText || '')}</b>${repeat}${enMots}
        </div>
        ${dessin}${why}${skill}`;
}

function correctedBadge() {
    return `<span class="error-badge-corrected">Corrigé</span>`;
}

function deleteBtn(err) {
    return `<button class="btn-icon btn-icon--danger" data-remove="${escapeHtml(err.id)}" title="Retirer du carnet" aria-label="Retirer du carnet">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
        </svg></button>`;
}

// --- Badges -----------------------------------------------------------------

/**
 * Les médailles par FAMILLE plutôt qu'en vrac.
 *
 * Une grille de quarante vignettes dont trente-cinq sont cadenassées ne dit
 * rien : on ne sait ni ce qui est proche, ni ce qui est hors de portée. Rangées
 * par famille, avec les quatre paliers alignés et une barre qui montre où l'on
 * en est du palier suivant, elles redeviennent des objectifs.
 */
function renderBadges() {
    const container = document.getElementById('profile-badges-container');
    if (!container) return;
    const acquis = state.badges;

    const uniques = Object.values(badgesCatalog).filter(b => !b.famille);
    const familles = progressionFamilles();
    const lignes = familles.map(f => {
        const paliers = f.paliers.map(p => {
            const def = badgesCatalog[p.id];
            return `<div class="medal-chip ${p.acquis ? `medal-chip--${p.medal}` : 'medal-chip--off'}"
                         title="${escapeHtml(def.title)} — ${escapeHtml(def.description)}">
                        <span class="medal-chip-icon">${p.acquis ? def.icon : '🔒'}</span>
                        <span class="medal-chip-seuil">${seuilCourt(f.cle, p.seuil)}</span>
                    </div>`;
        }).join('');
        const reste = f.suivant
            ? `${seuilCourt(f.cle, f.valeur)} / ${seuilCourt(f.cle, f.suivant)}`
            : 'Tous les paliers !';
        return `
        <button type="button" class="medal-family" data-famille="${f.cle}"
                aria-label="Détail de la médaille ${escapeHtml(f.titre)}">
            <div class="medal-family-head">
                <span class="medal-family-icon">${f.icone}</span>
                <span class="medal-family-title">${escapeHtml(f.titre)}</span>
                <span class="medal-family-count">${reste}</span>
            </div>
            <div class="medal-row">${paliers}</div>
            <div class="medal-bar"><div style="width:${Math.round(f.part * 100)}%"></div></div>
        </button>`;
    }).join('');

    container.innerHTML = `
        <div class="badges-grid">${uniques.map(b => {
        const on = !!acquis[b.id];
        return `<div class="badge-card ${on ? 'badge-card--on' : ''}" title="${escapeHtml(b.description)}">
                <div class="badge-icon">${b.icon}</div>
                <div class="badge-title">${escapeHtml(b.title)}</div>
                ${on ? '' : '<div class="badge-lock" aria-label="Verrouillé">🔒</div>'}
            </div>`;
    }).join('')}</div>
        <div class="medal-families">${lignes}</div>`;

    container.querySelectorAll('[data-famille]').forEach(b => {
        b.onclick = () => detailMedaille(familles.find(f => f.cle === b.dataset.famille));
    });
}

/**
 * Le détail d'une médaille : où j'en suis, et de QUOI on parle.
 *
 * Une vignette cadenassée ne dit ni ce qu'elle récompense, ni combien il en
 * manque — au mieux une infobulle, invisible au doigt. Le détail répond aux
 * deux questions d'un coup : la mesure en toutes lettres, la valeur actuelle,
 * les quatre paliers avec leur seuil, et ce qui reste à faire pour le suivant.
 */
function detailMedaille(f) {
    if (!f) return;
    const acquis = state.badges;
    const rangs = { bronze: 'Bronze', argent: 'Argent', or: 'Or', platine: 'Platine' };
    const lignes = f.paliers.map(p => {
        const def = badgesCatalog[p.id];
        const date = acquis[p.id] ? new Date(acquis[p.id]).toLocaleDateString('fr-FR') : null;
        return `<div class="md-palier ${p.acquis ? `md-palier--${p.medal}` : 'md-palier--off'}">
            <span class="md-palier-icone">${p.acquis ? def.icon : '🔒'}</span>
            <span class="md-palier-nom">${rangs[p.medal]}</span>
            <span class="md-palier-seuil">${escapeHtml(def.description)}</span>
            <span class="md-palier-etat">${p.acquis ? (date ? `obtenue le ${date}` : 'obtenue') : 'à venir'}</span>
        </div>`;
    }).join('');

    const manque = f.suivant ? Math.max(0, f.suivant - f.valeur) : 0;
    const reste = f.suivant
        ? `Encore <b>${seuilCourt(f.cle, manque)}</b> pour le palier suivant.`
        : 'Les quatre paliers sont décrochés. Bravo !';

    showModal('', `
        <div class="md-detail">
            <div class="md-tete">
                <span class="md-tete-icone">${f.icone}</span>
                <div>
                    <h3 class="md-tete-titre">${escapeHtml(f.titre)}</h3>
                    <p class="md-tete-mesure">${escapeHtml(MESURES[f.cle] || '')}</p>
                </div>
            </div>
            <div class="md-compteur">
                <span class="md-compteur-valeur">${seuilCourt(f.cle, f.valeur)}</span>
                <span class="md-compteur-sur">${f.suivant ? `/ ${seuilCourt(f.cle, f.suivant)}` : ''}</span>
            </div>
            <div class="medal-bar"><div style="width:${Math.round(f.part * 100)}%"></div></div>
            <p class="md-reste">${reste}</p>
            <div class="md-paliers">${lignes}</div>
        </div>`, { width: '460px' });
}

/** Ce que chaque famille MESURE, dit en une phrase d'élève. */
const MESURES = {
    score: 'Le total des points gagnés depuis le début, tous exercices confondus.',
    maitre: 'Le nombre de notions que tu maîtrises au niveau Expert.',
    juste: 'Le nombre de questions que tu as réussies.',
    revanche: 'Le nombre d’erreurs de ton carnet que tu as fini par corriger.',
    assidu: 'Le temps total passé sur les exercices.',
    fidele: 'Le nombre de jours différents où tu as travaillé.',
    serie: 'Ta plus longue suite de bonnes réponses d’affilée.',
    eclair: 'Le nombre de réponses justes données en moins de trois secondes.',
    curieux: 'Le nombre d’exercices différents que tu as essayés.'
};

/** Un seuil lisible d'un coup d'œil : les secondes deviennent des heures. */
function seuilCourt(famille, n) {
    if (famille === 'assidu') {
        if (n < 3600) return `${Math.round(n / 60)} min`;
        return `${Math.round(n / 360) / 10} h`.replace('.', ',');
    }
    return n >= 1000 ? `${Math.round(n / 100) / 10} k`.replace('.', ',') : String(n);
}

// --- Profils sur un même poste ---------------------------------------------
// Indispensable en salle de classe : sans cela, tous les élèves d'un poste
// partagent un seul historique, ce qui rend les statistiques inexploitables.

function initProfileSwitcher() {
    const btn = document.getElementById('btn-add-profile');
    if (btn) {
        btn.onclick = async () => {
            const name = await demander('Prénom de l\'élève', {
                max: 40, bouton: 'Créer le profil',
                placeholder: 'Léa'
            });
            if (!name) return;
            const p = await createProfile(name.trim());
            await state.switchProfile(p.id);
            location.reload();
        };
    }
}

function renderProfiles() {
    const container = document.getElementById('profile-switcher');
    if (!container) return;

    const profiles = listProfiles();
    const activeId = getActiveProfileId();

    container.innerHTML = '';
    profiles.forEach(p => {
        const chip = document.createElement('div');
        chip.className = 'profile-chip' + (p.id === activeId ? ' profile-chip--active' : '');

        const name = document.createElement('span');
        name.className = 'profile-chip-name';
        name.textContent = p.name;
        name.contentEditable = p.id === activeId ? 'true' : 'false';
        name.onblur = () => renameProfile(p.id, name.textContent.trim() || 'Élève');
        name.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); name.blur(); } };

        chip.appendChild(name);

        if (p.id !== activeId) {
            chip.onclick = async () => { await state.switchProfile(p.id); location.reload(); };
            chip.title = `Basculer sur ${p.name}`;
        } else if (profiles.length > 1) {
            const del = document.createElement('button');
            del.className = 'profile-chip-del';
            del.textContent = '✕';
            del.title = 'Supprimer ce profil';
            del.onclick = (e) => {
                e.stopPropagation();
                showConfirm(`Supprimer le profil « ${p.name} » et toutes ses données ?`, async () => {
                    await deleteProfile(p.id);
                    location.reload();
                }, { bouton: `Supprimer « ${p.name} »` });
            };
            chip.appendChild(del);
        }
        container.appendChild(chip);
    });
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
