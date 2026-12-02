// MULTIKART — LA COURSE DE LA CLASSE, À L'ÉCRAN PROJETÉ.
//
// RÉMY, 1er décembre. Je lui demandais : « un classement en direct sur votre
// écran suffit-il, ou voulez-vous aussi y voir la course ? » Sa réponse : « pour
// le 3 l'écran projeté ». On y voit donc LA COURSE.
//
// ── CE QU'ON DESSINE, ET POURQUOI PAS LA PISTE DES TABLETTES ───────────────
//
// Sur une tablette, la course est vue de derrière SON kart : c'est ce qu'il
// faut pour conduire, et cela ne montre personne d'autre que ses voisins. Au
// mur, il faut l'inverse — toute la classe d'un coup d'œil, lisible du fond de
// la salle. C'est une course vue DE CÔTÉ : une ligne par élève, le départ à
// gauche, le damier à droite, et chaque kart avance sur sa ligne. Les portiques
// sont des traits verticaux : on voit qui vient d'en passer un.
//
// LES LIGNES NE CHANGENT PAS DE PLACE. Elles sont rangées par prénom, une fois
// pour toutes. Un classement qui se réordonne chaque seconde ferait sauter
// trente lignes sous les yeux : on ne suivrait plus aucun kart. Ici c'est la
// POSITION qui dit l'ordre, comme sur un champ de courses.
//
// ── « PODIUM + TA PLACE À TOI » ────────────────────────────────────────────
//
// C'est la règle que Rémy a posée pour le défi : écrire trente prénoms classés
// au mur, c'est désigner le dernier. À l'arrivée, ce tableau nomme donc les
// TROIS premiers et leur temps ; les autres ont un drapeau, sans rang. Chacun
// lit SA place sur SA tablette.
//
// Et les prénoms sur les lignes sont un RÉGLAGE du professeur (« sans les
// prénoms » : le peloton est anonyme, seuls les trois premiers sont nommés).
//
// ── D'OÙ VIENNENT LES KARTS ────────────────────────────────────────────────
//
// D'une lecture toutes les deux secondes (`/teacher/class`, action « course »)
// — la table que les tablettes écrivent, sans rien y écrire.
//
// LES TABLETTES NE BATTENT PLUS QU'UNE FOIS TOUTES LES QUATRE SECONDES pendant
// la course (Rémy, 2 décembre : « ok pour 2 » ; voir `PAS_EN_COURSE_MS`). Chaque
// kart reçoit donc une position neuve toutes les quatre secondes, et c'est le
// navigateur qui le fait glisser jusqu'à elle en quatre secondes, sans à-coup :
// il ne s'arrête jamais et ne saute jamais. LE MUR MONTRE DONC LA COURSE AVEC
// QUATRE SECONDES DE RETARD — sauf les arrivées : le temps part de la tablette
// à l'instant où la ligne est franchie, et la médaille s'écrit à la lecture
// suivante.

import { auServeur } from '../core/espaceProf.js';
import { classerLesKarts, habitDeClasse, reperesDeLaPiste } from '../core/multiKart.js';

export const PAS_DU_MUR_DES_KARTS_MS = 2000;
const PAS_MS = PAS_DU_MUR_DES_KARTS_MS;
let ouverte = null;

const echapper = (t) => String(t === undefined || t === null ? '' : t)
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** « 17,6 s » — un temps d'arrivée, en millièmes de seconde. */
export const tempsDArrivee = (ms) => `${(Math.round(ms / 100) / 10).toFixed(1).replace('.', ',')} s`;

/** Un kart vu de côté, à la couleur de son pilote. */
function dessinDuKart(habit) {
    return `<svg viewBox="0 0 64 34" aria-hidden="true" focusable="false">
        <path d="M6 22 L14 12 L40 12 L52 18 L60 20 L60 25 L6 25 Z" fill="${habit.coque}" stroke="#0b1220" stroke-width="1.5"/>
        <path d="M16 15 L38 15" stroke="${habit.lisere}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="30" cy="9" r="7" fill="${habit.casque}" stroke="#0b1220" stroke-width="1.5"/>
        <path d="M30 9 L37 9" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/>
        <circle cx="16" cy="26" r="6.5" fill="#1e293b" stroke="#0b1220" stroke-width="1.5"/>
        <circle cx="48" cy="26" r="6.5" fill="#1e293b" stroke="#0b1220" stroke-width="1.5"/>
        <circle cx="16" cy="26" r="2.4" fill="#cbd5e1"/><circle cx="48" cy="26" r="2.4" fill="#cbd5e1"/>
    </svg>`;
}

/**
 * Ouvre la course au mur. Une seule à la fois : la rouvrir referme la première.
 *
 * @param {string} classId
 * @returns {{ fermer: Function }}
 */
export function ouvrirLaCourseProjetee(classId) {
    if (ouverte) ouverte.fermer();

    const voile = document.createElement('div');
    voile.className = 'kpj-voile';
    voile.id = 'kpj-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'MultiKart, la course de la classe');
    voile.innerHTML = `
        <div class="kpj-tete">
            <h2 class="kpj-titre">MultiKart — la course de la classe</h2>
            <p class="kpj-etat" data-kpj-etat role="status">On cherche la course…</p>
            <button type="button" class="kpj-fermer" data-kpj-fermer
                    aria-label="Fermer la course projetée" title="Fermer (Échap)">✕</button>
        </div>
        <div class="kpj-piste" data-kpj-piste></div>
        <div class="kpj-compte" data-kpj-compte hidden></div>
        <div class="kpj-podium" data-kpj-podium hidden></div>`;
    document.body.appendChild(voile);

    const q = (crochet) => voile.querySelector(`[data-kpj-${crochet}]`);
    const piste = q('piste');
    const lignes = new Map();
    let portiquesPoses = 0;
    let vivant = true;
    let enVol = false;

    /** Les traits des portiques, posés une fois par ligne et par réglage. */
    const reperes = (portiques) => {
        const r = reperesDeLaPiste(portiques);
        return `<i class="kpj-depart" style="left:${(r.depart * 100).toFixed(2)}%"></i>`
            + r.portiques.map((p) => `<i class="kpj-portique" style="left:${(p * 100).toFixed(2)}%"></i>`).join('')
            + '<i class="kpj-damier"></i>';
    };

    const dessiner = (r) => {
        const jeu = r.jeu;
        const avecNoms = !r.reglages || r.reglages.noms !== false;
        const portiques = Math.max(1, Math.round(Number(r.reglages && r.reglages.portiques) || 10));
        const ordre = classerLesKarts(r.karts || []);
        const arrives = ordre.filter((k) => k.arrive);
        const aucune = !jeu && !r.finie;

        // ── L'ÉTAT, EN UNE PHRASE ───────────────────────────────────────────
        const n = ordre.length;
        const dit = aucune ? 'Pas de course en ce moment : elle se lance depuis « Le direct », outil MultiKart.'
            : (r.finie ? `Course terminée — ${arrives.length} arrivé${arrives.length > 1 ? 's' : ''} sur ${n}`
                : (jeu.avant > 0 ? 'Les tablettes s\'ouvrent toutes seules au départ'
                    : `En course — ${arrives.length} arrivé${arrives.length > 1 ? 's' : ''} sur ${n} kart${n > 1 ? 's' : ''}`));
        const etat = q('etat');
        if (etat.textContent !== dit) etat.textContent = dit;

        // ── LE COMPTE À REBOURS, lisible du fond de la salle ────────────────
        const compte = q('compte');
        const avant = jeu && jeu.avant > 0 ? jeu.avant : 0;
        compte.hidden = !avant;
        if (avant) compte.innerHTML = `<b>${avant}</b><span>Ton calcul est en haut — chacun a le sien.</span>`;

        // ── LES LIGNES : une par kart, rangées par prénom, et qui y restent ─
        if (aucune) { piste.innerHTML = ''; lignes.clear(); }
        const parPrenom = [...ordre].sort((a, b) =>
            String(a.prenom).localeCompare(String(b.prenom), 'fr') || String(a.id).localeCompare(String(b.id)));
        let neuves = false;
        for (const k of parPrenom) {
            if (lignes.has(k.id) && portiquesPoses === portiques) continue;
            if (lignes.has(k.id)) lignes.get(k.id).remove();
            const ligne = document.createElement('div');
            ligne.className = 'kpj-ligne';
            ligne.dataset.kpjKart = k.id;
            ligne.innerHTML = `
                <span class="kpj-nom" data-nom></span>
                <div class="kpj-voie">${reperes(portiques)}
                    <span class="kpj-kart" data-kart>${dessinDuKart(habitDeClasse(k.id))}</span>
                </div>
                <span class="kpj-rang" data-rang></span>`;
            lignes.set(k.id, ligne);
            neuves = true;
        }
        portiquesPoses = portiques;
        // Un kart parti (l'élève a été retiré de la classe) emporte sa ligne.
        for (const [id, ligne] of [...lignes]) {
            if (!ordre.some((k) => k.id === id)) { ligne.remove(); lignes.delete(id); }
        }
        if (neuves) for (const k of parPrenom) piste.appendChild(lignes.get(k.id));
        piste.style.setProperty('--kpj-lignes', String(Math.max(1, lignes.size)));
        piste.classList.toggle('kpj-piste--vide', !lignes.size);

        for (const k of ordre) {
            const ligne = lignes.get(k.id);
            const surLePodium = k.arrive && k.rang <= 3;
            const nom = (avecNoms || surLePodium) ? String(k.prenom || '') : '';
            const elNom = ligne.querySelector('[data-nom]');
            if (elNom.textContent !== nom) elNom.textContent = nom;
            ligne.querySelector('[data-kart]').style.left = `${(k.part * 100).toFixed(2)}%`;
            ligne.classList.toggle('kpj-ligne--arrivee', k.arrive);
            const rang = surLePodium ? `${['🥇', '🥈', '🥉'][k.rang - 1]} ${tempsDArrivee(k.temps)}` : (k.arrive ? '🏁' : '');
            const elRang = ligne.querySelector('[data-rang]');
            if (elRang.textContent !== rang) elRang.textContent = rang;
        }

        // ── LE PODIUM, quand tout le monde est arrivé ou que l'heure a sonné ─
        const podium = q('podium');
        const fini = !aucune && n > 0 && (r.finie || arrives.length === n);
        podium.hidden = !fini;
        if (fini) {
            const html = arrives.length
                ? `<h3>Le podium</h3><ol>${arrives.slice(0, 3).map((k, i) => `<li class="kpj-marche kpj-marche--${i + 1}">
                        <span class="kpj-medaille">${['🥇', '🥈', '🥉'][i]}</span>
                        <b>${echapper(k.prenom)}</b><i>${tempsDArrivee(k.temps)}</i></li>`).join('')}</ol>
                   <p>Chacun lit sa place sur sa tablette.</p>`
                : '<h3>Personne n\'a franchi la ligne</h3><p>La course est finie ; on peut la relancer avec moins de portiques.</p>';
            if (podium.dataset.vu !== html) { podium.innerHTML = html; podium.dataset.vu = html; }
        }
    };

    const lire = async () => {
        if (!vivant || enVol) return;
        enVol = true;
        try {
            const r = await auServeur('/teacher/class', { classId, action: 'course' });
            if (!vivant) return;
            if (!r || r.erreur) q('etat').textContent = 'Le serveur ne répond pas — on réessaie.';
            else dessiner(r);
        } finally { enVol = false; }
    };

    const surTouche = (e) => { if (e.key === 'Escape') { e.preventDefault(); fermer(); } };
    const minuteur = setInterval(lire, PAS_MS);
    function fermer() {
        if (!vivant) return;
        vivant = false;
        clearInterval(minuteur);
        document.removeEventListener('keydown', surTouche);
        voile.remove();
        if (ouverte && ouverte.fermer === fermer) ouverte = null;
    }
    document.addEventListener('keydown', surTouche);
    q('fermer').addEventListener('click', fermer);
    try { q('fermer').focus(); } catch (e) { /* pas de focus possible, tant pis */ }
    lire();

    ouverte = { fermer };
    return ouverte;
}
