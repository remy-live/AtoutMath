// LE MUR DE LA CLASSE, PROJETÉ — le défi coopératif qu'on voit au tableau.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer, ou penser encore à un autres système. » Puis, aux idées
// proposées : « ok pour 1,2,3,4,5 ». Ceci est la 5.
//
// CHAQUE POINT DE LA CLASSE POSE UNE BRIQUE. Le mur à construire est dessiné
// en creux — l'objectif, ou à défaut le record de la classe — et il se remplit
// sous les yeux de tous. Le plan est décidé dans `core/murDuDefi.js` ; ce
// fichier ne fait que le dessiner et le tenir à jour.
//
// ── CE QUE CET ÉCRAN NE DEMANDE PAS ───────────────────────────────────────
//
// RIEN AUX ARDOISES. Rémy, le même jour : « Les jeux vifs dépendent trop du
// serveur et ca ne fonctionne pas ». Le mur ne crée donc aucune requête chez
// les élèves : chacun envoie son score par le battement qui passait déjà,
// toutes les dix secondes, et SEUL CE POSTE-CI — celui du professeur — relit
// le total, toutes les deux secondes et demie. Trente ardoises décalées, cela
// fait un total qui bouge à peu près toutes les secondes : le mur monte par
// petites touches sans que personne n'ait rien demandé de plus.
//
// ET SI LE SERVEUR HOQUETTE, le mur attend. Il garde ce qu'il a, le dit en une
// ligne, et le temps continue de tomber : il est compté ici, sur l'heure du
// serveur reçue à la dernière lecture.
//
// ── AUCUN PRÉNOM ──────────────────────────────────────────────────────────
//
// Le serveur n'en envoie pas (`murDuDefi`) : ce qui est projeté est lu par
// trente élèves. Le classement nominatif reste sur l'écran du professeur.

import { auServeur } from '../core/espaceProf.js';
import { arbreHtml } from './arbreDuelUI.js';
import { getExerciseById } from '../data/catalog.js';
import {
    briquesDuMur, ecrireLeTemps, phaseDuMur, phraseDuMur, planDuMur
} from '../core/murDuDefi.js';

/** Le pas de lecture du total. Voir l'en-tête : un seul poste lit, et pas à la seconde. */
export const PAS_DU_MUR_MS = 2500;
/** En combien de temps une volée de briques neuves finit de se poser. */
const VOLEE_MS = 1400;

let ouvert = null;

const echapper = (t) => String(t === undefined || t === null ? '' : t)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Ouvre le mur. Un seul à la fois : le rouvrir referme le premier.
 *
 * @param {string} classId
 * @param {{lancer?: Function}} [o]  `lancer` presse le vrai bouton « Lancer » du
 *        professeur : le mur recouvre sa console, il faut pouvoir partir d'ici.
 * @returns {{ fermer: Function }}
 */
export function ouvrirLeMurDuDefi(classId, o = {}) {
    if (ouvert) ouvert.fermer();

    const voile = document.createElement('div');
    voile.className = 'mdd-voile';
    voile.id = 'mdd-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Le mur de la classe');
    voile.innerHTML = `
        <div class="mdd-tete">
            <h2 class="mdd-titre">🧱 Le mur de la classe <span data-mdd-exo></span></h2>
            <button type="button" class="mdd-lancer" data-mdd-lancer hidden>▶ Lancer le défi</button>
            <button type="button" class="mdd-fermer" data-mdd-fermer
                    aria-label="Fermer le mur de la classe" title="Fermer (Échap)">✕</button>
        </div>
        <div class="mdd-chiffres">
            <div class="mdd-total"><b data-mdd-total>0</b><span data-mdd-cible></span>
                <small>points</small></div>
            <div class="mdd-temps" data-mdd-temps><b>…</b><small>on cherche le défi</small></div>
        </div>
        <div class="mdd-mur" data-mdd-mur aria-hidden="true"></div>
        <div class="mdd-arbre" data-mdd-arbre hidden></div>
        <p class="mdd-phrase" data-mdd-phrase role="status"></p>
        <p class="mdd-legende" data-mdd-legende></p>`;
    document.body.appendChild(voile);

    const q = (crochet) => voile.querySelector(`[data-mdd-${crochet}]`);
    let vivant = true;
    let enVol = false;
    /** La dernière lecture, et l'écart entre l'horloge du serveur et celle d'ici. */
    let dernier = null;
    let ecart = 0;
    let muet = false;
    /** La forme du mur déjà dessinée : on ne le rebâtit que si elle change. */
    let forme = '';
    let poseesVues = 0;

    const ici = () => Date.now() / 1000 + ecart;

    /**
     * LE MUR, RANGÉE DU HAUT D'ABORD À L'ÉCRAN — le plan, lui, compte du bas.
     *
     * ON NE REBÂTIT PAS À CHAQUE LECTURE : réécrire deux cent quarante briques
     * toutes les deux secondes relancerait leur animation en boucle, et le mur
     * entier clignoterait. On bâtit quand la FORME change (le nombre de
     * rangées, la valeur d'une brique, la cible), et le reste du temps on ne
     * touche qu'aux briques qui changent d'état.
     */
    const dessinerLeMur = (plan) => {
        const mur = q('mur');
        const rangs = briquesDuMur(plan);
        const cle = `${plan.rangs}|${plan.parRang}|${plan.parBrique}|${plan.aPoser}`;
        if (cle !== forme) {
            forme = cle;
            poseesVues = plan.posees;
            mur.style.setProperty('--mdd-rangs', String(plan.rangs));
            mur.style.setProperty('--mdd-par-rang', String(plan.parRang));
            mur.innerHTML = rangs.slice().reverse().map((rang, k) => {
                const r = plan.rangs - 1 - k;
                return `<div class="mdd-rang${r % 2 ? ' mdd-rang--decale' : ''}">${rang.map((etat, c) =>
                    `<i class="mdd-brique${etat ? ` mdd-brique--${etat}` : ''}" data-i="${r * plan.parRang + c}"></i>`
                ).join('')}</div>`;
            }).join('');
            return;
        }
        // LES BRIQUES NEUVES SE POSENT L'UNE APRÈS L'AUTRE, étalées sur une
        // seconde et demie : douze points arrivés d'un coup au battement
        // d'une ardoise se lisent comme douze briques, pas comme un saut.
        const neuves = Math.max(0, plan.posees - poseesVues);
        const pas = neuves > 1 ? Math.min(90, VOLEE_MS / neuves) : 0;
        rangs.forEach((rang, r) => rang.forEach((etat, c) => {
            const i = r * plan.parRang + c;
            const b = mur.querySelector(`[data-i="${i}"]`);
            if (!b) return;
            const voulu = `mdd-brique${etat ? ` mdd-brique--${etat}` : ''}`;
            if (b.className.replace(' mdd-brique--neuve', '') === voulu) return;
            const neuve = (etat === 'posee' || etat === 'bonus') && i >= poseesVues;
            b.className = voulu + (neuve ? ' mdd-brique--neuve' : '');
            b.style.animationDelay = neuve ? `${Math.round((i - poseesVues) * pas)}ms` : '';
        }));
        poseesVues = plan.posees;
    };

    /** Le temps et le bouton « Lancer » : repeints quatre fois par seconde, sans le serveur. */
    const peindreLeTemps = () => {
        if (!vivant) return;
        const defi = dernier && dernier.defi;
        const p = phaseDuMur(defi, ici());
        const temps = q('temps');
        // ENTRE DEUX TOURS D'UN TOURNOI, CE N'EST PAS « FINI » : chaque tour est
        // un défi qui se termine, et le mur disait « le défi est terminé » en
        // proposant « Relancer un défi » — qui aurait écrasé le tournoi. Vu sur
        // la photo de la sonde de l'arbre, entre le tour 1 et le tour 2.
        const entreDeuxTours = !!(defi && defi.duel && p.phase === 'fini'
            && !(dernier && dernier.arbre && dernier.arbre.fini) && !(dernier && dernier.duelFini));
        const html = entreDeuxTours ? '<b>…</b><small>le tour suivant arrive</small>' : {
            attente: '<b>—</b><small>pas de défi en cours</small>',
            annonce: `<b>${p.reste}</b><small>départ</small>`,
            jeu: `<b>${ecrireLeTemps(p.reste)}</b><small>${p.manches > 1 ? `manche ${p.manche}/${p.manches}` : 'secondes'}</small>`,
            pause: `<b>${p.reste}</b><small>pause — manche ${p.manche + 1} ensuite</small>`,
            fini: '<b>Fini</b><small>le défi est terminé</small>'
        }[p.phase];
        if (temps.dataset.vu !== html) { temps.innerHTML = html; temps.dataset.vu = html; }
        temps.classList.toggle('mdd-temps--presse', p.phase === 'jeu' && p.reste <= 10);
        // « LANCER » NE PARAÎT QUE QUAND IL N'Y A RIEN À INTERROMPRE : pendant
        // un défi, ce bouton en lancerait un autre par-dessus.
        const lancer = q('lancer');
        lancer.hidden = entreDeuxTours
            || !(typeof o.lancer === 'function' && (p.phase === 'attente' || p.phase === 'fini'));
        lancer.textContent = p.phase === 'fini' ? '▶ Relancer un défi' : '▶ Lancer le défi';
        if (voile.dataset.phase !== p.phase) { voile.dataset.phase = p.phase; if (dernier) dessiner(dernier); }
    };

    const dessiner = (m) => {
        const defi = m.defi;
        const exo = defi ? getExerciseById(defi.exo) : null;
        q('exo').textContent = defi ? `— ${exo ? exo.title : defi.exo}` : '';
        const phase = phaseDuMur(defi, ici()).phase;
        // UN TOURNOI DE DUELS NE SE COMPTE PAS EN MUR : ses points ne sont pas
        // ceux de la classe (Rémy le veut « un moment de jeu à part »), et un
        // mur qui monterait pendant un duel ferait croire le contraire.
        // EN ARBRE, LE MUR LAISSE SA PLACE À L'ARBRE : c'est lui que la classe
        // regarde, et il ne porte aucun prénom. Rebâti seulement s'il change.
        const arbre = q('arbre');
        const enArbre = !!(defi && defi.duel && m.arbre);
        arbre.hidden = !enArbre;
        q('mur').hidden = enArbre;
        if (enArbre) {
            const cle = JSON.stringify(m.arbre);
            if (arbre.dataset.vu !== cle) { arbre.dataset.vu = cle; arbre.innerHTML = arbreHtml(m.arbre); }
            q('total').textContent = '—';
            q('cible').textContent = '';
            q('phrase').textContent = 'Tournoi de duels en arbre : à chaque tour, chaque branche se partage '
                + 'en deux, et tout le monde joue.';
            q('legende').textContent = '★ = une victoire. Chacun voit son chemin sur sa tablette.';
            return;
        }
        if (defi && defi.duel) {
            q('total').textContent = '—';
            q('cible').textContent = '';
            dessinerLeMur(planDuMur({}));
            q('phrase').textContent = 'Un tournoi de duels est en cours : le mur compte les défis de toute la classe.';
            q('legende').textContent = '';
            return;
        }
        const plan = planDuMur(defi ? m : {});
        q('total').textContent = String(defi ? Math.max(0, Math.round(Number(m.total) || 0)) : 0);
        q('cible').textContent = plan.cible ? ` / ${plan.cible}` : '';
        voile.classList.toggle('mdd-voile--atteint', !!defi && plan.atteint);
        dessinerLeMur(plan);
        q('phrase').textContent = defi
            ? phraseDuMur(m, plan, phase)
            : 'Lancez un défi : chaque point de la classe posera une brique.';
        // LA LÉGENDE DIT CE QUE VAUT UNE BRIQUE — sans elle on ne peut pas
        // compter le mur —, combien jouent, et ce que la classe a fait
        // ensemble d'autre : les deux équipes, les médailles COMPTÉES.
        const bouts = [];
        if (defi) {
            bouts.push(`1 brique = ${plan.parBrique} point${plan.parBrique > 1 ? 's' : ''}`);
            if (plan.nature === 'record') bouts.push(`le mur à remplir est le record de la classe (${plan.cible})`);
            else if (plan.nature === 'objectif' && m.record) bouts.push(`record de la classe : ${m.record}`);
            const n = Math.max(0, Math.round(Number(m.participants) || 0));
            bouts.push(`${n} élève${n > 1 ? 's' : ''} ${n > 1 ? 'jouent' : 'joue'}`);
            if (Array.isArray(m.equipes)) {
                const noms = m.noms || ['Les Bleus', 'Les Orange'];
                bouts.push(`${noms[0]} ${m.equipes[0] || 0} — ${noms[1]} ${m.equipes[1] || 0}`);
            }
            if (m.medailles) bouts.push(`🥇 ${m.medailles.or || 0} · 🥈 ${m.medailles.argent || 0} · 🥉 ${m.medailles.bronze || 0}`);
        }
        q('legende').innerHTML = bouts.map(echapper).join(' <span class="mdd-point">·</span> ')
            + (muet ? ' <span class="mdd-muet">— le serveur ne répond pas, on réessaie</span>' : '');
    };

    const lire = async () => {
        if (!vivant || enVol) return;
        enVol = true;
        try {
            const r = await auServeur('/teacher/class', { classId, action: 'mur' });
            if (!vivant) return;
            if (!r || r.erreur || !r.maintenant) {
                // ON GARDE LE MUR QU'ON A : un total qui retombe à zéro parce
                // qu'une lecture a échoué ferait croire à la classe qu'elle a
                // tout perdu. On le dit en bout de légende, et l'on réessaie.
                muet = true;
                if (dernier) dessiner(dernier);
                else q('phrase').textContent = 'Le serveur ne répond pas — on réessaie.';
                return;
            }
            muet = false;
            ecart = Number(r.maintenant) - Date.now() / 1000;
            dernier = r;
            dessiner(r);
            peindreLeTemps();
        } finally { enVol = false; }
    };

    const surTouche = (e) => { if (e.key === 'Escape') { e.preventDefault(); fermer(); } };
    const lecture = setInterval(lire, PAS_DU_MUR_MS);
    const horloge = setInterval(peindreLeTemps, 250);
    function fermer() {
        if (!vivant) return;
        vivant = false;
        clearInterval(lecture);
        clearInterval(horloge);
        document.removeEventListener('keydown', surTouche);
        voile.remove();
        if (ouvert && ouvert.fermer === fermer) ouvert = null;
    }
    document.addEventListener('keydown', surTouche);
    q('fermer').addEventListener('click', fermer);
    q('lancer').addEventListener('click', async () => {
        q('lancer').hidden = true;
        try { await o.lancer(); } catch (e) { /* le bouton du professeur dit lui-même ce qui a manqué */ }
        // ON RELIT TOUT DE SUITE, puis une seconde après : le serveur vient
        // d'écrire le défi, et attendre le prochain pas laisserait deux
        // secondes et demie d'un mur qui dit encore « pas de défi ».
        lire();
        setTimeout(lire, 900);
    });
    try { q('fermer').focus(); } catch (e) { /* pas de focus possible, tant pis */ }
    lire();

    ouvert = { fermer };
    return ouvert;
}
