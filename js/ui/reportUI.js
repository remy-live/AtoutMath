// Bilan de fin de parcours.
//
// Volontairement organisé dans l'ordre où l'information est utile :
//   1. la note (si le parcours est noté) ou le taux de réussite,
//   2. le bilan par compétence — ce qui est acquis, ce qui ne l'est pas,
//   3. les questions ratées avec leur diagnostic, et de quoi les rejouer.
//
// L'ancien écran de fin affichait « Erreurs totales : 3 ». Ce n'est pas une
// information exploitable, ni pour l'élève ni pour le professeur.

import { appreciation, ceQuiVaEtCeQuiReste } from '../core/grading.js';
import { estRattache } from '../core/portail.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import { nombreLisible } from '../core/reponseLisible.js';
import { porteHtml as porteDuBac } from './bacASable.js';
// AU CHARGEMENT POUR SAVOIR S'IL FAUT LE BOUTON, À LA DEMANDE POUR PARTIR.
// Le libellé porte le NOMBRE d'exercices proposés : il faut donc le savoir au
// moment de peindre, sans quoi le bouton apparaîtrait une image plus tard au
// milieu d'une rangée d'actions — et un bouton qui pousse « Terminer » de côté
// se clique par erreur.
// `amelioration.js` ne connaît que le catalogue : il est léger et il répond
// tout de suite, ce qu'il faut pour peindre un libellé. `remediation.js`, lui,
// monte un meneur — il attend le clic.
import {
    ilYAQuoiAmeliorer, feuillePourSAmeliorer, competencesATravailler, competencesSues, exerciceVu
} from '../core/amelioration.js';

/**
 * @param {string} [opts.enTete] une phrase posée AU-DESSUS du bilan, quand il
 *   ne vient pas d'une fin normale. Sans elle, l'élève interrompu par la
 *   sonnerie lit « 3 questions, 2 réussies » et croit avoir tout raté.
 */
export function showRunReport(bilan, { onClose, enTete = '' } = {}) {
    document.getElementById('run-report-modal')?.remove();

    const modal = document.createElement('div');
    modal.id = 'run-report-modal';
    modal.className = 'modal-overlay';
    // LA PORTE DU BAC À SABLE, ICI ET PAS AILLEURS.
    //
    // Rémy : « un élève qui a fini peut avoir une zone bac à sable avec des
    // jeux ». C'est le seul écran où l'élève se trouve au moment exact où la
    // question se pose — il vient de finir, il lève la tête, il reste huit
    // minutes. Une porte rangée dans un menu ne serait jamais trouvée.
    //
    // Elle s'affiche même FERMÉE quand il n'a pas fini (« encore deux étapes,
    // et le bac à sable s'ouvre ») : c'est la phrase qui donne envie de finir.
    // Fermée par le professeur, en revanche, elle disparaît complètement —
    // annoncer ce qu'on ne donnera pas est une promesse en l'air.
    let porte = '';
    try { porte = porteDuBac(); } catch (e) { /* jamais au détriment du bilan */ }

    modal.innerHTML = `<div class="glass-panel modal-panel-md report-panel">${
        enTete ? `<p class="report-entete">${escapeHtml(enTete)}</p>` : ''}${reportHtml(bilan, { enCours: !!enTete })}
        ${porte ? `<div class="report-bac">${porte}</div>` : ''}
        <div class="modal-actions-center report-actions">
            ${boutonAmeliorer(bilan)}
            ${boutonFeuille(bilan)}
            ${boutonResultat(bilan)}
            <button id="btn-report-close" class="btn-toggle glass-btn primary active report-close-btn">Terminer</button>
        </div>
    </div>`;
    document.body.appendChild(modal);
    modal.style.display = 'flex';

    // ON REMONTE LE PANNEAU EN HAUT, EXPRÈS.
    //
    // MESURÉ sur téléphone court — 360 × 640, 360 × 740, 414 × 640, dans les
    // deux thèmes, six configurations sur six : le panneau s'ouvrait à son
    // `scrollTop` MAXIMUM. L'élève qui finit sa séance atterrissait sur le BAS
    // de son bilan : le trophée, « Sans faute ! », « 2 sur 2, tout juste du
    // premier coup » et la note étaient au-dessus, et il fallait remonter pour
    // les voir. Sur un écran de 360 × 640, 314 px plus haut.
    //
    // La cause la plus probable est l'ancrage de défilement du navigateur, qui
    // suit un contenu inséré pendant que le panneau grandit. On ne cherche pas
    // à le déjouer : on dit simplement où l'on veut être, ce qui est vrai quel
    // que soit le navigateur. Deux fois, parce qu'une ligne peut encore
    // s'insérer dans la même image (la porte du bac, les tuiles de bilan).
    const panneau = modal.querySelector('.report-panel') || modal.firstElementChild;
    if (panneau) {
        // TROIS FOIS, PARCE QUE DEUX NE SUFFISAIENT PAS. Remesuré à 360 × 640
        // après une première tentative : `scrollTop` revenait à 286 sur 286 de
        // réserve. Le panneau grandit encore après sa pose — la porte du bac,
        // les tuiles de bilan, les barres de maîtrise —, et le navigateur suit.
        // `overflow-anchor: none` (voir `.report-panel` dans css/modules.css)
        // lui retire cette initiative ; ces trois remises-ci rattrapent ce qui
        // arriverait quand même.
        const enHaut = () => { panneau.scrollTop = 0; };
        enHaut();
        requestAnimationFrame(enHaut);
        setTimeout(enHaut, 150);
    }

    document.getElementById('btn-report-close').onclick = () => {
        modal.remove();
        if (onClose) onClose();
    };

    const ouvre = modal.querySelector('[data-ouvrir-bac]');
    if (ouvre) {
        ouvre.onclick = (e) => {
            // ON FERME LE BILAN AVANT D'OUVRIR LE BAC. Deux fenêtres l'une sur
            // l'autre, et l'élève qui ferme la première se retrouve devant la
            // seconde sans comprendre d'où elle vient.
            e.stopPropagation();
            modal.remove();
            if (onClose) onClose();
            import('./bacASable.js').then(m => m.ouvrirLeBac());
        };
    }

    brancherAmeliorer(modal, bilan, onClose);
    brancherLaFeuille(modal, bilan);
    const resultat = modal.querySelector('[data-mon-resultat]');
    if (resultat) resultat.onclick = async (e) => {
        e.stopPropagation();
        (await import('./monResultat.js')).ouvrirMonResultat(bilan);
    };
    poserLesCours(modal, bilan);
    return modal;
}

/**
 * « MA FEUILLE — À IMPRIMER » — remarque 253.
 *
 * RÉMY : « Est-ce qu'à la fin d'un parcours dont on donne le code, et même si
 * du coup rien n'est enregistré, l'élève peut quand même avoir un bilan, ses
 * points forts, faibles et même un poly pour travailler, ou à nouveau des
 * exercices pour qu'il puisse s'améliorer ? »
 *
 * LE BILAN ET LES EXERCICES EXISTAIENT, LA FEUILLE NON : les feuilles de
 * reprise ne se fabriquaient que chez le professeur, donc jamais pour un élève
 * venu par un code, que personne ne suit. Elle se fait ICI, sur l'appareil,
 * depuis le bilan qu'il a sous les yeux : sans compte, sans serveur, sans
 * réseau.
 */
function boutonFeuille(bilan) {
    let fiche = null;
    try { fiche = feuillePourSAmeliorer(bilan); } catch (e) { fiche = null; }
    if (!fiche) return '';
    return `<button type="button" class="btn-toggle glass-btn active report-ameliorer-btn"
        data-feuille title="Un PDF à imprimer : la règle à retenir, des questions
sur ce que tu as raté, et le corrigé sur une page à part"
        >Ma feuille <span class="report-ameliorer-quoi">à imprimer</span></button>`;
}

/**
 * « MON RÉSULTAT » — remarque 254. Rémy : « Oui 1 et 2 », dont : « à la fin,
 * l'élève tape son prénom et un QR code s'affiche. Tu le scannes ».
 *
 * POUR L'ÉLÈVE SANS COMPTE SEULEMENT : le professeur voit déjà tout des autres.
 */
function boutonResultat(bilan) {
    if (!bilan.totalQuestions || estRattache()) return '';
    return `<button type="button" class="btn-toggle glass-btn active report-ameliorer-btn"
        data-mon-resultat title="Un QR code à montrer à ton professeur"
        >Mon résultat <span class="report-ameliorer-quoi">pour mon prof</span></button>`;
}

function brancherLaFeuille(root, bilan) {
    const btn = root.querySelector('[data-feuille]');
    if (!btn) return;
    btn.onclick = async (e) => {
        e.stopPropagation();
        // LE BILAN RESTE OUVERT : la feuille se télécharge, et l'élève peut
        // encore cliquer « M'améliorer ».
        btn.disabled = true;
        const [{ telechargerLesReprises }, { showToast }] = await Promise.all([
            import('./fichesDeReprise.js'), import('./modal.js')
        ]).catch(() => [{}, {}]);
        try {
            const r = await telechargerLesReprises([feuillePourSAmeliorer(bilan)],
                { fichier: 'ma-feuille-pour-m-ameliorer' });
            if (!r.feuilles) throw new Error('feuille vide');
            showToast('Ta feuille est prête : elle est dans tes téléchargements.', 'success');
        } catch (err) {
            console.error('[ma feuille]', err);
            const { showAlert } = await import('./modal.js');
            showAlert('La feuille n’a pas pu se faire. Réessaie dans un instant.');
        }
        btn.disabled = false;
    };
}

/**
 * « LE COURS » EN FACE DE CE QUI EST À TRAVAILLER, quand la notion a son
 * diaporama. Il vient APRÈS le bilan, à la demande : les dessins des notions
 * pèsent, et le bilan n'a pas à les attendre.
 */
async function poserLesCours(root, bilan) {
    const places = [...root.querySelectorAll('[data-cours]')];
    if (!places.length) return;
    try {
        const { diaporamaPour } = await import('../core/diaporama.js');
        for (const p of places) {
            const d = diaporamaPour(exerciceVu(bilan, p.dataset.cours));
            if (!d) continue;
            p.hidden = false;
            p.onclick = async (e) => {
                e.stopPropagation();
                (await import('./diaporamaUI.js')).ouvrirDiaporama(d);
            };
        }
    } catch (e) { /* le bilan se passe du cours */ }
}

/**
 * LE BOUTON « M'AMÉLIORER », SUR LE BILAN DE FIN DE SÉANCE.
 *
 * RÉMY : « à la fin d'un parcours, lors du bilan envoyé à l'élève, il faut
 * qu'il ait sur son écran un bouton M'améliorer où tu crées un parcours de
 * révision, est ce clair ? »
 *
 * IL EXISTAIT DÉJÀ UN BOUTON, ET IL NE RÉPONDAIT PAS. « Rejouer ces questions »
 * vivait au BAS de la liste « À retravailler » — donc après huit encadrés
 * rouges, donc sous la ligne de flottaison sur un téléphone — et seulement
 * quand il restait des questions DÉFINITIVEMENT ratées. Un élève qui avait tout
 * rattrapé au second essai en sortant avec une compétence à 60 % n'avait aucun
 * bouton du tout. Celui-ci se range avec « Terminer », là où l'élève regarde
 * quand il a fini, et il dit ce qu'il va faire.
 *
 * IL SE TAIT QUAND IL N'Y A RIEN À AMÉLIORER — voir `ilYAQuoiAmeliorer`. Sous un
 * bilan parfait, « M'améliorer » ne dit pas « bravo », il dit « ce n'était pas
 * encore assez ».
 *
 * LE COMPTE EST DANS LE LIBELLÉ, et c'est la moitié de ce qu'on gagne à mettre
 * un bouton ici : « M'améliorer — 3 exercices » se décide en une seconde, là où
 * un bouton muet demande à être cliqué pour savoir ce qu'il fait.
 */
function boutonAmeliorer(bilan) {
    let combien = 0;
    // JAMAIS AU DÉTRIMENT DU BILAN. Le bilan est ce que l'élève a gagné ; une
    // erreur en calculant une PROPOSITION ne doit pas l'effacer.
    try { combien = ilYAQuoiAmeliorer(bilan); } catch (e) { combien = 0; }
    if (!combien) return '';
    const quoi = `${combien} exercice${combien > 1 ? 's' : ''}`;
    return `<button type="button" class="btn-toggle glass-btn active report-ameliorer-btn"
        data-ameliorer title="Un parcours de révision fait pour toi : les questions
que tu as manquées, puis ce qui n'est pas encore acquis"
        >M’améliorer <span class="report-ameliorer-quoi">${quoi}</span></button>`;
}

/**
 * LE CLIC : on ferme le bilan, et l'on ouvre le parcours de révision.
 *
 * ON FERME D'ABORD, ET L'ON APPELLE `onClose` : sans lui, le meneur de la
 * séance qui vient de finir reste monté derrière — c'est `exit()` qu'il
 * attend —, et le parcours de révision s'ouvrirait par-dessus un écran de jeu
 * qui n'a pas été démonté. Même famille de piège que la porte du bac à sable
 * juste au-dessus.
 */
function brancherAmeliorer(root, bilan, onClose) {
    const btn = root.querySelector('[data-ameliorer]');
    if (!btn) return;
    btn.onclick = async (e) => {
        e.stopPropagation();
        root.remove();
        if (onClose) onClose();
        try {
            const { startAmelioration } = await import('../core/remediation.js');
            await startAmelioration(bilan);
        } catch (err) {
            const { showAlert } = await import('./modal.js');
            showAlert('Le parcours de révision n’a pas pu s’ouvrir. Réessaie dans un instant.');
        }
    };
}

/** Rendu réutilisable (fin de parcours, profil élève, tableau de bord prof). */
/**
 * CE QUI A ÉTÉ BIEN, ET CE QUI RESTE — en nommant les notions.
 *
 * RÉMY : « est ce que dans le bilan pour l'élève à la fin de l'épreuve, tu
 * pourrais en une phrase lui dire ce qui a été bien et ce qui doit être
 * retravaillé ».
 *
 * ELLE SE POSE SOUS L'APPRÉCIATION, ET NON À SA PLACE : les deux ne disent pas
 * la même chose. « Objectif atteint » donne le NIVEAU, « Les priorités : c'est
 * acquis » donne l'ADRESSE. L'élève a besoin des deux, et la seconde est celle
 * qu'il peut emporter.
 *
 * ELLE DISPARAÎT QUAND ELLE N'A RIEN DE NET À DIRE — voir
 * `ceQuiVaEtCeQuiReste` : ni réussite franche, ni trou franc, pas de phrase.
 * Un paragraphe vide laisserait un blanc de deux lignes sous la note.
 */
function nomsDesNotions(bilan) {
    const phrase = ceQuiVaEtCeQuiReste(bilan);
    return phrase ? `<p class="report-notions">${escapeHtml(phrase)}</p>` : '';
}

export function reportHtml(bilan, { compact = false, enCours = false } = {}) {
    // LE POURCENTAGE SE RETROUVE À PARTIR DES TUILES QU'IL SURMONTE. C'était
    // une moyenne des étapes que l'écran ne disait nulle part : « 65 % » au-
    // dessus de « 16 questions · 14 réussies · 11 du 1er coup », ce qu'aucun
    // élève ni aucun parent ne pouvait recalculer (balayage de décembre,
    // ligne B5). Une seule définition partout, celle du professeur : la
    // réussite du premier coup (ligne B4 ; Rémy : « ok »).
    const pct = bilan.totalQuestions ? Math.round(100 * bilan.premierEssai / bilan.totalQuestions) : 0;

    // LA NOTE EXISTE, MAIS L'ÉLÈVE NE LA VOIT PAS FORCÉMENT. Rémy voulait
    // pouvoir noter sans montrer : le devoir se rend en classe, la note se dit
    // de vive voix, et l'écran n'annonce rien. On montre alors le taux de
    // réussite, qui reste une information honnête et non un verdict chiffré.
    const noteBlock = (bilan.note !== null && !bilan.noteCachee)
        ? `<div class="report-note">
               <div class="report-note-value">${formatNote(bilan.note)}<span class="report-note-scale">/${bilan.sur}</span></div>
               <div class="report-note-label">${labelForRule(bilan.regle)}</div>
           </div>`
        : `<div class="report-note report-note--nograde">
               <div class="report-note-value">${pct}<span class="report-note-scale">%</span></div>
               <div class="report-note-label">${bilan.noteCachee
                   ? 'du premier coup — la note est enregistrée pour ton professeur'
                   : 'du premier coup'}</div>
           </div>`;

    const stats = `
        <div class="report-stats">
            ${statTile('Questions', bilan.totalQuestions)}
            ${statTile('Réussies', bilan.totalReussies)}
            ${statTile('Du 1<sup>er</sup> coup', bilan.premierEssai)}
            ${statTile('Temps', formatDuration(bilan.tempsTotal))}
        </div>`;

    const calcul = (bilan.calcul && (bilan.afficherCalcul || compact === 'teacher'))
        ? calculHtml(bilan.calcul) : '';

    // EN DEUX PAQUETS, ET NON EN UNE LISTE — remarque 253. Rémy : « ses points
    // forts, faibles ». Les barres étaient les mêmes, mais c'était à l'élève
    // d'y lire ce qu'il sait et ce qu'il lui reste. Le partage est celui des
    // deux boutons du bas (core/amelioration.js) : « À travailler » liste
    // exactement ce qu'ils font travailler.
    const ligneDe = (c, cours) => {
        const p = Math.round(c.taux * 100);
        return `<li class="report-skill">
                    <div class="report-skill-head">
                        <span class="report-skill-label">${escapeHtml(c.label)}</span>
                        <span class="report-skill-level" style="color:${c.niveau.color}">${c.niveau.label}</span>
                    </div>
                    <div class="report-skill-bar"><div style="width:${p}%; background:${c.niveau.color}"></div></div>
                    <div class="report-skill-sub">${duPremierCoup(c)}${cours
        ? `<button type="button" class="report-cours-btn" data-cours="${escapeHtml(c.skillId)}" hidden>Voir le cours</button>` : ''}</div>
                </li>`;
    };
    const paquet = (titre, liste, cours) => (liste.length ? `
        <h4 class="report-section-title">${titre}</h4>
        <ul class="report-skill-list">${liste.map(c => ligneDe(c, cours)).join('')}</ul>` : '');
    const competences = paquet('À travailler', competencesATravailler(bilan), true)
        + paquet('Tes points forts', competencesSues(bilan), false);

    const rates = bilan.aRetravailler.filter(q => !q.resolue);
    const retravailler = (!compact && rates.length) ? `
        <h4 class="report-section-title">Les questions à revoir</h4>
        <ul class="report-miss-list">
            ${rates.slice(0, 8).map(q => `
                <li class="report-miss">
                    <div class="report-miss-q">${afficherEnColonnes(q.questionText)}</div>
                    <div class="report-miss-a">Ta réponse : <b>${afficherEnColonnes(nombreLisible(q.donne))}</b> — attendu : <b>${afficherEnColonnes(nombreLisible(q.attendu))}</b></div>
                    ${q.diagnostic ? `<div class="report-miss-why">${escapeHtml(q.diagnostic)}</div>` : ''}
                </li>`).join('')}
        </ul>` : '';
    // LE BOUTON QUI ÉTAIT ICI EST MONTÉ DANS LA RANGÉE D'ACTIONS, sous le nom
    // que Rémy lui a donné — voir `boutonAmeliorer`. Il était au BAS de cette
    // liste, donc après huit encadrés rouges, donc sous la ligne de flottaison
    // d'un téléphone ; et il ne paraissait que s'il restait des questions
    // DÉFINITIVEMENT ratées, ce qui laissait sans rien l'élève qui avait tout
    // rattrapé au second essai en sortant avec une compétence à 60 %.

    return `
        <h2 class="report-title">${titreDuBilan(bilan, enCours)}</h2>
        ${bilan.pathName ? `<p class="report-subtitle">${escapeHtml(bilan.pathName)}</p>` : ''}
        ${noteBlock}
        <p class="report-appreciation">${appreciation(bilan)}</p>
        ${nomsDesNotions(bilan)}
        ${calcul}
        ${stats}
        ${competences}
        ${retravailler}`;
}

/**
 * Détail du calcul de la note. Replié par défaut : disponible pour qui veut
 * comprendre, sans transformer le bilan en feuille de calcul.
 */
function calculHtml(c) {
    const penalites = c.penalites
        ? `<li>Chaque essai supplémentaire retire ${nb(c.penalites.retry ?? 0)} point,
             chaque indice ${nb(c.penalites.hint ?? 0)} point.</li>`
        : '';

    const tableau = c.pluriEtapes ? `
        <table class="calcul-table">
            <thead><tr><th>Activité</th><th>Points</th><th>sur</th><th>Poids</th><th>Compte pour</th></tr></thead>
            <tbody>
                ${c.lignes.map(l => `<tr>
                    <td>${escapeHtml(l.titre)}</td>
                    <td>${nb(l.credit)}</td>
                    <td>${l.questions}</td>
                    <td>×${l.poids}</td>
                    <td>${nb(l.contribution)}</td>
                </tr>`).join('')}
            </tbody>
            <tfoot><tr><td colspan="3">Total</td><td>${c.totalPoids}</td><td>${nb(c.sommeContributions)}</td></tr></tfoot>
        </table>` : `
        <p class="calcul-simple">
            ${c.lignes[0] ? `${nb(c.lignes[0].credit)} point${c.lignes[0].credit > 1 ? 's' : ''} obtenu${c.lignes[0].credit > 1 ? 's' : ''}
            sur ${c.lignes[0].questions} question${c.lignes[0].questions > 1 ? 's' : ''}.` : ''}
        </p>`;

    // Les formules sont recomposées ici à partir des nombres du bilan, pour
    // les écrire avec la virgule décimale française.
    const etape1 = c.pluriEtapes
        ? `${nb(c.sommeContributions)} ÷ ${c.totalPoids} = ${nb(c.ratioPondere)} &nbsp;(soit ${c.pourcentage} %)`
        : `${nb(c.ratioPondere)} de réussite&nbsp;(soit ${c.pourcentage} %)`;

    return `
    <details class="calcul-box">
        <summary class="calcul-summary">Comment cette note est calculée</summary>
        <div class="calcul-body">
            <ul class="calcul-regles">
                <li>${escapeHtml(c.regleLabel).replace(/(\d+[.,]\d+)/g, m => nb(parseFloat(m.replace(',', '.'))))}</li>
                ${penalites}
                ${c.pluriEtapes ? '<li>Chaque activité compte selon son poids dans le barème.</li>' : ''}
            </ul>
            ${tableau}
            <div class="calcul-formule">
                <div class="calcul-etape">${etape1}</div>
                <div class="calcul-etape">${nb(c.ratioPondere)} × ${c.sur} = ${nb(c.ratioPondere * c.sur)}</div>
                <div class="calcul-etape calcul-etape--final">
                    arrondi au ${c.arrondi === 0.5 ? 'demi-point' : `pas de ${nb(c.arrondi)}`} → ${nb(c.note)} / ${c.sur}
                </div>
            </div>
        </div>
    </details>`;
}

/** Nombre à la française : virgule décimale, pas de zéro inutile. */
function nb(value) {
    const n = Math.round(Number(value) * 100) / 100;
    return String(n).replace('.', ',');
}

// Relancer directement les questions ratées : la correction ne sert que si on
// la remet en pratique. Les graines sont conservées, donc ce sont exactement
// les mêmes questions.
function statTile(label, value) {
    return `<div class="report-stat"><div class="report-stat-value">${value}</div><div class="report-stat-label">${label}</div></div>`;
}

/** « Parcours terminé » sous « ton parcours n'est pas fini » se contredisait. */
function titreDuBilan(bilan, enCours) {
    if (bilan.mode === 'evaluation') return 'Évaluation terminée';
    return enCours ? 'Ton bilan' : 'Parcours terminé';
}

/**
 * CE QUI EST ÉCRIT SOUS LA BARRE EST CE QUE LA BARRE MONTRE.
 *
 * MESURÉ : une barre à 40 %, « En cours d'acquisition », et dessous « 5/5
 * questions » — toutes finies justes, mais trois au second essai. La barre
 * compte le premier coup ; la ligne le dit donc aussi, et garde l'autre compte
 * quand il apprend quelque chose.
 */
function duPremierCoup(c) {
    const s = c.questions > 1 ? 's' : '';
    const premier = Math.round(Number(c.premierEssai ?? c.credit) || 0);
    const reprises = c.reussies - premier;
    return `${premier} sur ${c.questions} question${s} du premier coup`
        + (reprises > 0 ? `, ${reprises} après une erreur` : '');
}

function labelForRule(rule) {
    if (rule === 'ratio') return 'questions résolues';
    if (rule === 'ponderee') return 'avec pénalités essais / aides';
    return 'réussite du premier coup';
}

function formatNote(n) {
    return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
}

export function formatDuration(seconds) {
    if (!seconds) return '0s';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor(seconds / 60) % 60, s = seconds % 60;
    // Au-delà de l'heure, « 135 min 43 » ne se lit plus : personne ne compte
    // en minutes une séance qui dure deux heures.
    if (h > 0) return `${h} h ${m.toString().padStart(2, '0')}`;
    return m > 0 ? `${m} min ${s.toString().padStart(2, '0')}` : `${s}s`;
}

function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
