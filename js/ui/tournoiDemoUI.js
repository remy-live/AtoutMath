// LE TOURNOI DE LA VISITE GUIDÉE — une classe fictive qui joue toute seule.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 12 décembre : « Dans le mode démo on a pas mis les tournois […] c'est
// pour faire visiter AtoutMath », et, entre photos et écrans : « Vrais écrans
// simulés ».
//
// CE QUI EST VRAI ICI : l'arbre est dessiné par `arbreHtml`, le chemin de
// l'élève par `cheminHtml`, la vignette de chaque mode par `explicationDuMode`
// — le même code que dans la classe. CE QUI EST SIMULÉ : les seize élèves et
// leurs scores (`js/core/tournoiDeDemo.js`, la règle du serveur rejouée ici),
// parce qu'un visiteur n'a ni classe, ni élèves, ni serveur.
//
// UN TOUR TOUTES LES QUATRE SECONDES, puis le classement ; « Rejouer » relance.
// Le minuteur s'arrête de lui-même quand la page quitte l'écran : la visite
// passe à l'étape suivante sans prévenir ce module.

import { jouerLeTournoi, arbreAuTour, ardoiseAuTour, placesFinales } from '../core/tournoiDeDemo.js';
import { arbreHtml, cheminHtml } from './arbreDuelUI.js';
import { explicationDuMode } from '../core/modesDuDefi.js';

const PAS_MS = 4000;
const QUI = 'Inès';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Les façons de compter, chacune avec son dessin — sans les trois objectifs chiffrés, qui se ressemblent. */
const MODES = ['', 'progres', 'paliers', 'auto', 'equipes', 'duel', 'arbre'];

function ardoiseHtml(tournoi, joues) {
    const d = ardoiseAuTour(tournoi, joues, QUI);
    if (d.fini) {
        const rang = placesFinales(tournoi).indexOf(QUI) + 1;
        return `<div class="defi-titre">🏆 FIN DU TOURNOI</div>
            ${cheminHtml(d)}
            <div class="defi-moi" data-tdm-rang>Toi : <b>${rang}<sup>${rang === 1 ? 'er' : 'e'}</sup></b> sur ${tournoi.joueurs.length}</div>`;
    }
    const dernier = d.chemin[d.chemin.length - 1];
    const ligne = dernier ? `<div class="defi-regle">Tour ${dernier.tour} : ${dernier.gagne ? '✅ gagné' : 'perdu'} contre <b>${
        esc(dernier.adversaire)}</b> — ${dernier.moi} à ${dernier.lui}</div>` : '';
    return `<div class="defi-titre">🌳 DUEL — TOUR ${d.tour} SUR ${d.tours}</div>
        ${ligne}
        <div class="defi-regle defi-regle--duel">Tu affrontes <b class="defi-adversaire">${esc(d.adversaire)}</b></div>
        <div class="defi-sous">Dans l'arbre, ton adversaire a eu un parcours proche du tien.</div>
        ${cheminHtml(d)}`;
}

/** Ouvrir le tournoi de démonstration dans `page` (la page de la visite). */
export function ouvrirLeTournoiDeDemo(page) {
    const tournoi = jouerLeTournoi();
    page.innerHTML = `<div class="tdm" data-tdm>
        <header class="tdm-tete">
            <h2 class="tdm-titre">Un tournoi de duels, en classe</h2>
            <p class="tdm-dit">Une classe de démonstration joue toute seule : seize élèves, ${tournoi.tours} tours,
               un exercice de calcul. Au tableau, l'arbre — sans aucun prénom. Sur chaque tablette,
               l'adversaire du tour et son propre chemin.</p>
        </header>
        <div class="tdm-scene">
            <section class="tdm-mur" aria-label="Ce que montre le tableau">
                <h3 class="tdm-h3">Au tableau</h3>
                <div class="mdd-arbre tdm-arbre" data-tdm-arbre></div>
                <p class="tdm-phrase" data-tdm-phrase role="status"></p>
            </section>
            <section class="tdm-tablette" aria-label="Ce que voit une élève">
                <h3 class="tdm-h3">Sur la tablette d'${QUI}</h3>
                <div class="defi-carte defi-carte--duel tdm-ardoise" data-tdm-ardoise></div>
                <button type="button" class="vs-btn tdm-rejouer" data-tdm-rejouer>Rejouer le tournoi</button>
            </section>
        </div>
        <h3 class="tdm-h3">Le professeur choisit comment on compte</h3>
        <div class="tdm-modes">${MODES.map(v => {
        const m = explicationDuMode(v);
        return `<figure class="dmode">${m.dessin}<figcaption><b>${esc(m.titre)}</b> ${esc(m.dit)}</figcaption></figure>`;
    }).join('')}</div>
    </div>`;

    const arbre = page.querySelector('[data-tdm-arbre]');
    const ardoise = page.querySelector('[data-tdm-ardoise]');
    const phrase = page.querySelector('[data-tdm-phrase]');
    let joues = 0;
    let minuteur = null;
    const peindre = () => {
        arbre.innerHTML = arbreHtml(arbreAuTour(tournoi, joues));
        ardoise.innerHTML = ardoiseHtml(tournoi, joues);
        phrase.textContent = joues >= tournoi.tours
            ? 'Tournoi fini : chacun a joué ses quatre duels, et chacun a sa place.'
            : `Tour ${joues + 1} : chaque branche se partage en deux, et tout le monde joue.`;
    };
    const avancer = () => {
        if (!document.body.contains(page)) { clearInterval(minuteur); return; }
        if (joues >= tournoi.tours) { clearInterval(minuteur); return; }
        joues++;
        peindre();
    };
    const partir = () => {
        clearInterval(minuteur);
        joues = 0;
        peindre();
        minuteur = setInterval(avancer, PAS_MS);
    };
    page.querySelector('[data-tdm-rejouer]').addEventListener('click', partir);
    partir();
    return { arreter: () => clearInterval(minuteur) };
}
