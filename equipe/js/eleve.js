// L'ÉLÈVE EN CLASSE : un code, un prénom, puis son équipe.
//
// SA PLACE EST GARDÉE DANS L'ONGLET (`sessionStorage`), pas dans la tablette :
// une tablette de classe change de mains à chaque heure, et l'élève suivant ne
// doit pas hériter de la place du précédent. S'il ferme l'onglet, il retape son
// prénom et retrouve ses cartes (voir `entrer` dans serveur.php).

import { appeler, boucle } from './reseau.js?e=1';
import { nouvellePartie, appliquer } from './partie.js?e=1';
import { monterLeJeu, forme, nomEquipe, laCorrection, ech } from './jeu.js?e=1';

const CLE = 'equipe-place';
const lire = () => { try { return JSON.parse(sessionStorage.getItem(CLE)); } catch { return null; } };
const garder = (v) => { try { if (v) sessionStorage.setItem(CLE, JSON.stringify(v)); else sessionStorage.removeItem(CLE); } catch { /* navigation privée */ } };

export function monterEleve(racine, { code, prenom = '', entete, retour }) {
    let place = lire();
    if (place && place.code !== code) place = null;
    let tours = null;
    let jeu = null;
    let S = null;
    let nb = 0;                 // gestes déjà rejoués
    let manche = -1;
    let decalage = 0;
    let vus = -1;               // la manche dont on a lu « Ton équipe »
    let derniere = '';

    const poser = (html) => { if (html !== derniere) { derniere = html; racine.innerHTML = html; } };
    const quitterLeJeu = () => { if (jeu) { jeu.detruire(); jeu = null; } };
    const maintenant = () => Math.round(Date.now() / 1000 - decalage);

    function formulaire(message = '') {
        quitterLeJeu();
        poser(`${entete('Problèmes en équipe', '')}<main class="cote"><form class="entree" data-entrer>
            <label>Le code de la partie<input id="f-code" class="lettres" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${ech(code)}" required></label>
            <label>Ton prénom<input id="f-prenom" name="prenom" maxlength="16" autocomplete="off" value="${ech(prenom)}" required></label>
            <p class="erreur" role="alert">${ech(message)}</p>
            <button class="b p g2">Entrer</button><button type="button" class="b" data-retour>Retour</button></form></main>`);
        const vide = racine.querySelector(code ? '#f-prenom' : '#f-code');
        if (vide) vide.focus();
    }

    function recevoir(v) {
        decalage = Date.now() / 1000 - v.t;
        if (v.phase === 'salon' || !v.equipe) {
            quitterLeJeu();
            S = null; nb = 0; manche = v.manche;
            const tard = v.phase === 'jeu';
            poser(`${entete(`Bonjour ${v.moi.p}`, '')}<main class="cote"><div class="pan"><h2>${tard ? 'La partie a commencé sans toi' : 'Tu es dans la partie'}</h2>
                <p>${tard ? 'Tu entreras dans une équipe à la prochaine partie. Garde cette page ouverte.' : 'Ton professeur prépare les équipes. Garde cette page ouverte.'}</p>
                <p class="mut">${v.nb} élève${v.nb > 1 ? 's' : ''} dans la partie ${ech(code)}</p></div></main>`);
            return;
        }
        const e = v.equipe;
        if (v.manche !== manche || !S) {
            quitterLeJeu();
            manche = v.manche; nb = 0;
            S = nouvellePartie({ pb: e.pb, graine: e.graine, membres: e.membres });
        }
        // Deux réponses peuvent se croiser : on ne rejoue un geste qu'à SA place.
        e.gestes.forEach((g, j) => { if (e.depuis + j === nb) { appliquer(S, g); nb++; } });
        if (v.phase === 'fini' && !S.finie) {
            quitterLeJeu();
            poser(`${entete('C\'est fini', '')}<main class="cote"><div class="pan"><h2>Ce qu'il fallait faire</h2>${laCorrection(S)}</div></main>`);
            return;
        }
        if (vus !== manche && nb === 0 || vus !== manche && !jeu && !S.geste[v.moi.id]) {
            const autres = e.membres.filter((m) => m.id !== v.moi.id).map((m) => m.p);
            poser(`${entete(`Équipe ${nomEquipe(e.i)}`, '')}<main class="cote"><div class="pan"><h2 style="display:flex;gap:12px;align-items:center">${forme(e.i, 44)} ${autres.length ? `Avec toi : ${ech(autres.join(', '))}` : 'Tu joues seul'}</h2>
                <p><b>${v.mode === 'voix' ? 'À voix basse : rapprochez-vous et chuchotez.' : 'En silence : tout passe par l\'écran, chacun reste à sa place.'}</b></p>
                <p>Chacun a des cartes que les autres ne voient pas. Certaines ne servent à rien.</p>
                <p>Posez celles qui servent. À chaque question, un seul calcule ; la réponse part quand toute l'équipe est d'accord.</p>
                <button type="button" class="b p g2" data-vu>C'est parti</button></div></main>`);
            return;
        }
        if (!jeu) {
            derniere = '';
            racine.innerHTML = '<main class="cote"><div id="ecran"></div></main>';
            jeu = monterLeJeu(racine.querySelector('#ecran'), { moi: v.moi.id, equipe: e.i, agir, maintenant });
            jeu.pause = null;
        }
        const signature = `${nb}|${v.pause}`;
        if (jeu.vu !== signature) { jeu.vu = signature; jeu.afficher(S, { pause: v.pause }); }
    }

    const demande = (ordre, plus = {}) => appeler(ordre, { code, jeton: place.jeton, manche, depuis: nb, ...plus });
    async function tour() {
        try { recevoir(await demande('etat')); } catch (err) {
            if (['jeton', 'inconnue', 'cle'].includes(err.code)) {
                arreter(); place = null; garder(null);
                formulaire(err.code === 'inconnue' ? 'Cette partie est terminée.' : err.message);
                return;
            }
            throw err;
        }
    }
    async function agir(quoi, avec) {
        for (let essai = 0; essai < 3; essai++) {
            try { recevoir(await demande('agir', { quoi, avec })); return; } catch (err) {
                if (err.code !== 'reseau' && err.code !== 'occupe') return;
                await new Promise((ok) => { setTimeout(ok, 700); });
            }
        }
    }
    const arreter = () => { if (tours) { tours.arreter(); tours = null; } };
    const commencer = () => { arreter(); tours = boucle(tour); };

    async function entrer(form) {
        code = form.code.value.trim().toUpperCase();
        prenom = form.prenom.value.trim();
        try {
            const r = await appeler('entrer', { code, prenom });
            place = { code, ...r };
            garder(place);
            history.replaceState(null, '', `#${code}`);
            commencer();
        } catch (err) { derniere = ''; formulaire(err.message); }
    }
    const soumis = (ev) => { const f = ev.target.closest('[data-entrer]'); if (f) { ev.preventDefault(); entrer(f); } };
    const clic = (ev) => {
        if (ev.target.closest('[data-vu]')) { vus = manche; derniere = ''; if (tours) tours.vite(); }
        else if (ev.target.closest('[data-retour]')) retour();
    };
    racine.addEventListener('submit', soumis);
    racine.addEventListener('click', clic);
    if (place) commencer();
    else if (code && prenom) entrer({ code: { value: code }, prenom: { value: prenom } });
    else formulaire();

    return {
        detruire() {
            arreter(); quitterLeJeu();
            racine.removeEventListener('submit', soumis);
            racine.removeEventListener('click', clic);
        }
    };
}
