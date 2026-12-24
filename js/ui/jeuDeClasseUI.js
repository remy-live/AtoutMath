// QUI REGARDE SI LE PROFESSEUR A LANCÉ UN JEU — et qui ouvre le terrain.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « Fais tout ». Les quatre jeux de classe se jouaient en démonstration,
// dans un seul navigateur. Ce fichier est la moitié manquante côté élève : il
// écoute le battement de séance, et le jour où une partie est annoncée, il la
// montre, l'attend, puis l'ouvre.
//
// ── IL EST ÉCRIT SUR LE MODÈLE DU DÉFI, ET CE N'EST PAS DE LA PARESSE ──────
//
// `ui/defiUI.js` résout EXACTEMENT les mêmes quatre questions, et il les a
// résolues en classe, devant trente élèves :
//
//   1. LE PROFESSEUR NE SE LANCE PAS UN JEU À LUI-MÊME. Son navigateur garde le
//      rattachement d'un essai côté élève, et sans ce garde il verrait le
//      terrain s'ouvrir par-dessus son écran du direct, au pire moment.
//   2. UNE PARTIE NE S'OUVRE QU'UNE FOIS PAR ARDOISE. La classe porte encore
//      `jeu_fin` une minute après la fin ; sans mémoire, l'élève qui recharge
//      sa page rouvrirait la partie finie.
//   3. ON ATTEND LE DÉPART ENSEMBLE. Le serveur annonce la partie douze
//      secondes à l'avance — le temps que les trente ardoises l'apprennent à
//      leur battement de séance, qui passe toutes les dix secondes.
//   4. L'HORLOGE EST CELLE DU SERVEUR. `jeuDeClasse()` corrige déjà l'écart
//      entre les montres, comme `defiEnCours`.
//
// ── CE QU'IL N'OUVRE PAS ENCORE ───────────────────────────────────────────
//
// LES TROIS JEUX VIFS. Leur terrain se remet en place au hasard LOCAL quand on
// ramasse un jeton — trente ardoises tireraient trente terrains différents, et
// un élève courrait vers un nombre que personne d'autre ne voit. Il faut les
// rendre fonction de la graine et de l'horloge avant de les brancher ici, et
// c'est le temps d'après. En attendant, une partie d'un de ces trois jeux
// annoncée par le serveur est IGNORÉE par cet écran : mieux vaut ne rien
// ouvrir qu'ouvrir un jeu qui ne serait pas le même pour tous.

import { jeuDeClasse } from '../core/seanceDistante.js';
import { ouvrirLeLien } from '../core/jeuDistant.js';
import { monIdentifiantEleve } from '../core/sync.js';
import { state } from '../core/state.js';
import { poserLaSortie } from './sortieDuJeu.js';

/** Les jeux que cet écran sait jouer en réseau, aujourd'hui. */
// LE KART EST LE SECOND. Rémy, 1er décembre : « on pourrait jouer au multi kart
// à 15 ? » — voir `lancerLaCourse` plus bas.
// STAR MULTI EST LE TROISIÈME. Rémy, 4 décembre : « intègre moi cela et permet
// le multi joueur, toujours sur du calcul » — voir `lancerLEscadron`.
// LE SPRINT NUMÉRIQUE EST LE QUATRIÈME. Rémy, 16 décembre, de son propre jeu :
// « qu'on puisse courir en groupe et qu'on voie les joueurs » — voir
// `lancerLeSprint`. Le premier jeu né sur le relais Cloudflare.
// MICRO MATH EST LE CINQUIÈME. Rémy, 21 décembre : « on peut jouer façon jeu
// de plateau comme le kart ? » — le fil du Sprint, voir `lancerLeSprint`.
// LE MOT SECRET EST LE SIXIÈME. Rémy, 24 décembre : « tu peux le rajouter aussi
// dans le direct pour que je puisse tester » — voir `lancerLeMotSecret`.
const EN_RESEAU = ['plateau', 'kart', 'star', 'sprint', 'micro', 'lecon', 'mot'];

const NOMS = {
    plateau: 'Le plateau des nombres',
    chat: 'Le chat perché',
    ruee: 'La ruée',
    pluie: 'La pluie de nombres',
    kart: 'MultiKart — la course de la classe',
    star: 'Star Multi — la mission de la classe',
    sprint: 'Sprint numérique — la course de la classe',
    micro: 'Micro Math — la course de la classe',
    lecon: 'Le plateau des nombres — la leçon',
    mot: 'Le mot secret'
};

/**
 * CE QU'ON LIT PENDANT LES DOUZE SECONDES D'ATTENTE.
 *
 * Pour la course, c'est LA RÈGLE, et il n'y a pas d'autre endroit où la dire :
 * seul, le jeu s'ouvre sur un écran de départ qu'on lit à son rythme ; en
 * classe, tout le monde part ensemble et les feux s'allument dès l'ouverture.
 * La phrase qui compte est « chacun a le sien » — sans elle, un élève suit le
 * kart de devant, et c'est précisément ce que les cinq arches empêchent.
 */
const AIDES = {
    // L'ESCADRON EST LA SEULE CHOSE NEUVE À DIRE : la règle du jeu, chacun la
    // lit dans son cockpit (« CIBLE : 56 »), mais rien d'autre n'apprend qu'on
    // joue POUR une équipe.
    star: 'Abats les vaisseaux qui valent le nombre écrit en haut. Chaque calcul juste compte pour ton escadron.',
    kart: 'Ton calcul sera écrit en haut — chacun a le sien. Place ton kart sous l\'arche de son résultat.',
    // LE SPRINT : tout le monde a LES MÊMES calculs, et c'est ce qu'il faut
    // savoir pour comprendre que celui de devant n'a pas eu plus facile.
    lecon: 'Avant la partie, on t\'explique comment jouer. Seul, à ton rythme : fais chaque geste qu\'on te demande.',
    sprint: 'Tout le monde a les mêmes calculs. Une touche de 0 à 9 par calcul : juste, tu accélères ; faux, tu freines. Le premier à l\'arrivée gagne.',
    mot: 'Un mot est caché derrière trois cadenas. Trouve par où commencer, et écris tout ce que tu trouves.',
    // MICRO MATH : comme au kart, « chacun a le sien » est la phrase qui compte.
    micro: 'Ton calcul est écrit en haut — chacun a le sien. Passe dans la voie de son résultat. Les voitures transparentes sont tes camarades.'
};

const CLE_FAITS = 'atoutmath-jeux-joues';

let partie = null;
let attente = null;
let fil = null;

export function initJeuDeClasseUI() {
    document.addEventListener('seance_distante', () => regarder());
    document.addEventListener('role_change', () => regarder());
    regarder();
}

function regarder() {
    if (state.isTeacherMode) {
        return;
    }
    const j = jeuDeClasse();
    // LA LEÇON SE REFERME QUAND LE PROFESSEUR PASSE À AUTRE CHOSE : il
    // l'arrête, ou il lance la vraie partie (un autre départ). Sans cela,
    // `partie` resterait occupée par la leçon et le terrain ne s'ouvrirait
    // jamais sur cette ardoise.
    if (lecon && (!j || j.debut !== lecon.debut)) {
        const l = lecon; lecon = null; l.fermer();
    }
    if (!j) {
        // LE PROFESSEUR A ARRÊTÉ. L'écran se referme de lui-même : c'est ce
        // qu'il attend quand il appuie sur « Arrêter » devant la classe.
        quitterLAttente();
        return;
    }
    if (lecon) return;
    if (partie || attente) return;
    if (!EN_RESEAU.includes(j.type)) return;
    if (dejaJoue(j.debut)) return;
    // LE MOT SECRET SE ROUVRE APRÈS UN RECHARGEMENT : la partie dure un quart
    // d'heure, et ce qui est écrit est gardé. On ne la note jouée que si
    // l'élève la quitte (`lancerLeMotSecret`).
    if (j.type !== 'mot') noter(j.debut);
    if (j.avant > 0) attendreLeDepart(j); else lancer(j);
}

/* ─────────────────── CE QU'ON MONTRE AVANT LE DÉPART ──────────────────── */

/**
 * LE COMPTE À REBOURS DE L'ANNONCE.
 *
 * ON NE L'A PAS MIS POUR FAIRE JOLI. Douze secondes sont le temps qu'il faut
 * aux trente ardoises pour apprendre la partie ; sans écran d'attente, les
 * premières servies ouvriraient un terrain vide et les élèves croiraient que
 * ça ne marche pas. Là, les trente voient le même chiffre descendre.
 */
function attendreLeDepart(j) {
    const voile = document.createElement('div');
    voile.className = 'jdc-voile';
    voile.innerHTML = `
        <div class="jdc-carte">
            <div class="jdc-quoi">${echapper(NOMS[j.type] || 'Un jeu')}</div>
            <div class="jdc-compte" data-compte>${Math.max(1, j.avant)}</div>
            <div class="jdc-aide">${echapper(AIDES[j.type] || 'Tenez votre tablette à deux mains.')}</div>
        </div>`;
    document.body.appendChild(voile);
    const jusqua = Date.now() + j.avant * 1000;
    attente = {
        voile,
        minuteur: setInterval(() => {
            const reste = Math.ceil((jusqua - Date.now()) / 1000);
            const b = voile.querySelector('[data-compte]');
            if (b) b.textContent = String(Math.max(0, reste));
            if (reste > 0) return;
            quitterLAttente();
            // ON RELIT LE JEU AU MOMENT D'OUVRIR, et non celui d'il y a douze
            // secondes : le professeur a pu l'arrêter entre-temps, et ouvrir un
            // terrain qu'il vient de fermer serait le plus déroutant des deux.
            const neuf = jeuDeClasse();
            if (neuf && EN_RESEAU.includes(neuf.type)) lancer(neuf);
        }, 200)
    };
}

function quitterLAttente() {
    if (!attente) return;
    clearInterval(attente.minuteur);
    attente.voile.remove();
    attente = null;
}

/* ────────────────────────── OUVRIR LE TERRAIN ─────────────────────────── */

/**
 * LA LEÇON DU PLATEAU, ENVOYÉE PAR LE PROFESSEUR (remarque 228).
 *
 * C'est l'écran de l'étape « Le Plateau des Nombres » (plateauEntrainement.js),
 * ouvert tel quel : la leçon en sept gestes, puis les huit manches seul. Aucun
 * fil, aucun pion : la leçon ne demande rien au serveur, trente ardoises qui
 * la suivent ne lui coûtent rien de plus que leur battement habituel.
 */
let lecon = null;

async function ouvrirLaLecon(j) {
    const r = j.reglages || {};
    const { ouvrirLEntrainement } = await import('./plateauEntrainement.js');
    // ENTRE-TEMPS, LE PROFESSEUR A PU PASSER À LA PARTIE : on n'ouvre pas une
    // leçon qu'il vient de remplacer.
    const neuf = jeuDeClasse();
    if (!neuf || neuf.debut !== j.debut || lecon) return;
    const ecran = ouvrirLEntrainement({ operation: r.operation === '+' ? '+' : '×', quoi: r.quoi || {}, graine: j.graine });
    lecon = { debut: j.debut, fermer: () => ecran.fermer() };
    // ET L'ÉLÈVE PEUT EN SORTIR, sans question : il n'y a rien à perdre.
    poserLaSortie(ecran.element, () => { const l = lecon; lecon = null; if (l) l.fermer(); },
        { mot: 'Quitter le tutoriel', sansQuestion: true });
}

async function lancer(j) {
    if (j.type === 'lecon') return ouvrirLaLecon(j);
    if (j.type === 'kart') return lancerLaCourse(j);
    if (j.type === 'star') return lancerLEscadron(j);
    if (j.type === 'sprint') return lancerLeSprint(j);
    if (j.type === 'micro') return lancerLeSprint(j, 'micro');
    if (j.type === 'mot') return lancerLeMotSecret(j);
    const r = j.reglages || {};
    // LE MODULE EST CHARGÉ AU MOMENT OÙ IL SERT, et non au démarrage de la
    // page : un élève qui ne joue aucune partie de l'année ne doit pas
    // télécharger le plateau. C'est la règle du dépôt pour tous les jeux.
    const { ouvrirLePlateau, brancherLaSortie } = await import('./plateauUI.js');
    const monId = monIdentifiantEleve();
    let sortiePlateau = null;

    // ── ON OUVRE LE FIL D'ABORD, ET LE TERRAIN À SA PREMIÈRE RÉPONSE ──────
    //
    // POURQUOI PAS L'INVERSE, QUI SERAIT PLUS SIMPLE : parce que MON ÉQUIPE
    // n'est connue que du serveur. C'est lui qui répartit les trente par
    // `equipeDeLEleve`, et une ardoise ne peut pas la deviner — elle ne sait
    // pas qui d'autre est dans la classe. Or l'équipe décide de DEUX choses
    // qu'on ne peut pas corriger après coup sans que ça se voie : le bord d'où
    // je démarre, et l'équipe à qui comptent mes prises. Ouvrir avec « Bleu »
    // par défaut, c'est donner un nombre à la mauvaise équipe pendant la
    // seconde qui suit, devant la classe.
    //
    // CE QUE ÇA COÛTE : mon premier envoi pose un rond en (0, 0) avant que le
    // terrain existe, et les vingt-neuf autres le voient dans le coin. MESURÉ
    // sur cette route : trente millisecondes. On ne le verra pas.
    const ouvrir = (monde) => {
        partie = ouvrirLePlateau({
            graine: j.graine,
            operation: r.operation === '+' ? '+' : '×',
            style: r.style,
            quoi: r.quoi || {},
            noms: !!r.noms,
            penalite: r.penalite,
            // LE TERRAIN EST TAILLÉ POUR LA CLASSE ENTIÈRE, et ce nombre vient
            // du professeur : il doit être le même sur les trente ardoises,
            // donc il ne peut pas se déduire de qui s'est déjà connecté.
            robots: Math.max(1, Math.round(Number(r.joueurs) || 24)),
            secondes: j.reste,
            lien: fil,
            monEquipe: monde.moi ? monde.moi.equipe : 0,
            monId,
            surLaFin: () => { if (fil) fil.fermer(); }
        });
        brancherLaSortie(partie, () => fermer());
        // EN CLASSE, LA CROIX GRISE DU BANDEAU CÈDE LA PLACE À LA SORTIE
        // COMMUNE (sortieDuJeu.js) : visible, et qui demande avant de sortir,
        // puisqu'on ne revient pas dans la partie.
        const croix = partie.element.querySelector('[data-sortir]');
        if (croix) croix.remove();
        sortiePlateau = poserLaSortie(partie.element, () => fermer(), { mot: 'Quitter la partie' });
        // ET ON LUI DONNE TOUT DE SUITE CE MONDE-LÀ : il porte déjà les
        // positions des autres et les nombres déjà pris. Attendre le battement
        // suivant, c'est une seconde de terrain faux.
        partie.recevoirLeMonde(monde);
    };

    fil = ouvrirLeLien({
        monEtat: () => (partie ? partie.monEtat()
            : { x: 0, y: 0, nombre: 0, points: 0, malus: 0 }),
        // LES POSITIONS DU RELAIS CLOUDFLARE, entre deux battements d'OVH.
        surDesPositions: (liste) => { if (partie && partie.recevoirDesPositions) partie.recevoirDesPositions(liste); },
        surLeMonde: (monde) => {
            if (!monde) return;
            // ── LE PROFESSEUR A ARRÊTÉ, OU LE TEMPS EST TOMBÉ ─────────────
            //
            // ON FERME LE FIL, ET ON LAISSE L'ÉCRAN DE FIN. J'avais d'abord
            // écrit `fermer()`, qui enlève le terrain d'un coup : l'élève
            // voyait sa partie DISPARAÎTRE sans savoir qui avait gagné, et le
            // professeur ne pouvait plus rien annoncer. `terminer()` arrête le
            // jeu et affiche le score final ; c'est l'élève qui referme.
            //
            // MESURÉ PAR `tools/plateauEnClasse.mjs` : après l'arrêt, l'écran
            // de fin était sur 0 ardoise sur 3 — le voile entier avait été
            // retiré.
            if (!monde.jeu) {
                if (fil) { fil.fermer(); fil = null; }
                if (partie) partie.terminer();
                if (sortiePlateau) sortiePlateau.finir();
                return;
            }
            if (!partie) ouvrir(monde); else partie.recevoirLeMonde(monde);
        }
    });
}

/**
 * LA COURSE DE KARTS — le même fil que le plateau, un autre écran au bout.
 *
 * ELLE S'OUVRE TOUT DE SUITE, sans attendre le premier monde : le plateau a
 * besoin du serveur pour savoir dans quelle équipe on joue, la course n'a
 * besoin de rien — la graine et l'identifiant suffisent à poser mon premier
 * calcul. Les karts des autres arrivent pendant les feux.
 *
 * QUAND LE SERVEUR DIT « PLUS DE JEU », on ne ferme pas : on montre le bilan,
 * et c'est l'élève qui ferme. Un écran qui disparaît à l'heure dite, au milieu
 * d'un calcul, ne dit ni la place ni ce qu'il fallait revoir.
 */
/**
 * QUATRE SECONDES APRÈS L'HEURE DITE, LE VERT — pour tout le monde.
 *
 * Il faut ce délai : les écrans s'ouvrent à une seconde près, puis il faut un
 * battement pour connaître l'heure du serveur, puis trois feux rouges que
 * chacun doit avoir le temps de voir s'allumer.
 */
const VERT_APRES_MS = 4000;

/**
 * LE RYTHME DE LA COURSE : VITE AUX FEUX, LENTEMENT ENSUITE.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, 2 décembre : « Les jeux vifs dépendent trop du serveur et ca ne
 * fonctionne pas ». Puis, à l'idée de bâtir la course sur le modèle du défi :
 * « ok pour 2 ».
 *
 * MESURÉ AVANT (`tools/kartDeClasse.mjs`) : 55 appels par minute et par
 * tablette — un par seconde, et chacun ÉCRIT en base. À trente, vingt-sept
 * écritures par seconde sur un hébergement mutualisé : c'est le régime où le
 * défi, lui, n'a jamais vécu, puisqu'il bat toutes les dix secondes.
 *
 * LA COURSE N'A PAS BESOIN DE LA SECONDE. Tout ce qui compte se décide sur la
 * tablette : le calcul, la voie, l'élan, le temps d'arrivée au centième. Le
 * serveur ne sert qu'à deux choses — donner l'heure du feu vert, et dire où
 * sont les autres.
 *   · AUX FEUX, une seconde : il faut deux ou trois allers-retours pour régler
 *     l'horloge au vingtième de seconde, et il n'y en a que pour cinq secondes.
 *   · EN COURSE, quatre secondes : les karts des autres sont prolongés à leur
 *     allure entre deux nouvelles (`avancerLesDistants`). Ce sont des fantômes
 *     — on ne se touche pas dans cette course-là, on se voit.
 *   · À L'ARRIVÉE, tout de suite (`pousser`) : c'est le seul instant qui ne
 *     doit pas attendre, parce que c'est lui qui pose le podium au mur.
 */
export const PAS_AUX_FEUX_MS = 1000;
export const PAS_EN_COURSE_MS = 4000;
/** Combien de fois on redit une arrivée restée sans accusé, la course finie. Quarante fois quatre secondes. */
const ESSAIS_APRES_LA_FIN = 40;

/** Le serveur a-t-il rangé MON temps ? Il me le rend alors dans mon propre pion. */
function tempsAcquis(monde, monId) {
    return ((monde && monde.pions) || []).some((p) => String(p.id) === String(monId) && Number(p.temps) > 0);
}

async function lancerLaCourse(j) {
    const { ouvrirLaCourseDeClasse } = await import('./kartDeClasseUI.js');
    const monId = monIdentifiantEleve();
    // CE QUE CETTE TABLETTE DOIT ENCORE AU SERVEUR, gardé hors de l'écran : si
    // l'élève ferme son bilan avant que son arrivée soit rangée, le fil
    // continue seul, sans écran, jusqu'à l'accusé — voir `fermer`.
    const course = { debut: j.debut, monId, dernierEtat: null, acquis: false, finie: false,
        essais: 0, sansEcran: 0 };
    // UNE COURSE NEUVE COUPE LE FIL DE LA PRÉCÉDENTE, s'il traînait encore à
    // livrer une arrivée : le serveur ne la prendrait plus de toute façon
    // (voir la garde `debut` dans `poserMonPion`).
    if (enFond) { enFond.fermer(); enFond = null; }
    let leFil = null;
    const clore = () => {
        if (leFil) leFil.fermer();
        if (fil === leFil) fil = null;
        if (enFond === leFil) enFond = null;
        leFil = null;
    };
    partie = ouvrirLaCourseDeClasse({
        graine: j.graine,
        reglages: j.reglages || {},
        monId,
        surLaFermeture: () => fermer(),
        // L'ARRIVÉE PART TOUT DE SUITE : à quatre secondes par battement, le
        // mur attendrait jusqu'à quatre secondes pour afficher le vainqueur.
        surLArrivee: () => { if (leFil) leFil.pousser(); }
    });
    const maPartie = partie;
    leFil = fil = ouvrirLeLien({
        // UNE ARRIVÉE PAS ENCORE RANGÉE SE REDIT CHAQUE SECONDE : c'est elle
        // qui classe les autres, et la perdre quatre secondes de plus fait
        // lire « 2e » à celui qui est troisième. MESURÉ en serveur lent (un
        // battement sur trois perdu, `SERVEUR=lent node tools/kartDeClasse.mjs`).
        // Dès qu'elle est rangée, on retombe à quatre secondes.
        pasMs: () => (maPartie.auxFeux()
            || (Number((course.dernierEtat || {}).temps) > 0 && !course.acquis)
            ? PAS_AUX_FEUX_MS : PAS_EN_COURSE_MS),
        monEtat: () => {
            // L'ÉCRAN FERMÉ, ON REDIT LE DERNIER ÉTAT CONNU : c'est lui qui
            // porte le temps d'arrivée qu'on doit encore.
            if (partie === maPartie) course.dernierEtat = { ...maPartie.monEtat(), debut: course.debut };
            // SANS ÉCRAN, ON N'INSISTE PAS INDÉFINIMENT : si le serveur ne
            // répond jamais, `surLeMonde` n'est jamais appelé, et c'est ici —
            // à l'envoi — qu'il faut compter. Quarante essais, puis on se tait.
            else if (++course.sansEcran > ESSAIS_APRES_LA_FIN) setTimeout(clore, 0);
            return course.dernierEtat || { x: 0.5, y: 0, nombre: 0, points: 0, malus: 0, debut: course.debut };
        },
        surLeMonde: (monde) => {
            if (!monde) return;
            const ouverte = partie === maPartie;
            if (tempsAcquis(monde, monId)) course.acquis = true;
            if (!monde.jeu) {
                // ── LA COURSE EST FINIE ──────────────────────────────────
                //
                // LE SERVEUR REND ENCORE LE CLASSEMENT pendant cinq minutes
                // (`encore`) : on le lit AVANT d'ouvrir le bilan — la dernière
                // lecture date peut-être de quatre secondes, et les trois
                // derniers arrivés n'y étaient pas.
                if (ouverte && Array.isArray(monde.pions)) maPartie.recevoirLeMonde(monde);
                if (ouverte && !course.finie) maPartie.terminer();
                course.finie = true;
                // ET ON NE LÂCHE LE FIL QUE QUAND IL N'Y A PLUS RIEN À DIRE :
                // pas de temps à livrer, ou le serveur l'a rangé, ou il ne
                // prend plus rien (course arrêtée, cinq minutes passées).
                const aLivrer = Number((course.dernierEtat || {}).temps) > 0 && !course.acquis;
                course.essais++;
                if (!aLivrer || !monde.encore || course.essais > ESSAIS_APRES_LA_FIN) clore();
                return;
            }
            if (!ouverte) {
                // L'ÉCRAN EST FERMÉ ET UN JEU TOURNE ENCORE : on ne reste que
                // pour livrer une arrivée. Dès qu'elle est rangée, on part —
                // et tout de suite si ce jeu n'est plus NOTRE course : le
                // professeur a lancé autre chose, il n'y a plus rien à livrer.
                if (course.acquis || !(Number((course.dernierEtat || {}).temps) > 0)
                    || Number(monde.jeu.debut) !== Number(course.debut)) clore();
                return;
            }
            // LE FEU VERT, À L'HEURE DU SERVEUR. Chaque tablette ouvre son
            // écran à une seconde près ; le vert, lui, est fixé à
            // `debut + VERT_APRES_MS` sur l'horloge du serveur, que chacune
            // traduit dans la sienne. On le redit à chaque battement : la
            // mesure de l'écart s'affine, et la course ignore ce qui arrive
            // après son départ.
            if (typeof monde.ecartMs === 'number' && monde.jeu.debut) {
                maPartie.partirA(monde.jeu.debut * 1000 + VERT_APRES_MS - monde.ecartMs);
            }
            maPartie.recevoirLeMonde(monde);
        }
    });
    aLivrer = () => (Number((course.dernierEtat || {}).temps) > 0 && !course.acquis ? leFil : null);
}

/**
 * LE SPRINT NUMÉRIQUE, COURU PAR TOUTE LA CLASSE.
 *
 * DEUX FILS, ET CHACUN FAIT CE QU'IL FAIT BIEN : les mètres des autres
 * arrivent par le relais Cloudflare dix fois par seconde (`surDesPositions`),
 * et tout le reste par OVH à la seconde — qui court, son prénom, l'heure du
 * départ, les temps d'arrivée. Si le relais ne répond pas, OVH porte aussi les
 * mètres, à la seconde : on voit les autres avancer par bonds, mais on court.
 *
 * L'ARRIVÉE PART TOUT DE SUITE (`pousser`), et l'on continue de la redire
 * après la fin tant que le serveur ne l'a pas écrite — c'est la même marge de
 * cinq minutes que la course de karts (`courseEncoreOuverte`).
 */
async function lancerLeSprint(j, quoi = 'sprint') {
    // LE MÊME FIL POUR MICRO MATH : relais pour les positions, OVH pour le
    // reste, l'arrivée poussée tout de suite et redite après la fin.
    const ouvrirLeSprintDeClasse = quoi === 'micro'
        ? (await import('./microDeClasseUI.js')).ouvrirMicroDeClasse
        : (await import('./sprintDeClasseUI.js')).ouvrirLeSprintDeClasse;
    const monId = monIdentifiantEleve();
    let leFil = null;
    let apresLaFin = 0;
    const clore = () => {
        if (leFil) leFil.fermer();
        if (fil === leFil) fil = null;
        leFil = null;
    };
    partie = ouvrirLeSprintDeClasse({
        graine: j.graine,
        reglages: j.reglages || {},
        monId,
        surLaFermeture: () => { clore(); fermer(); },
        surLArrivee: () => { if (leFil) leFil.pousser(); }
    });
    const maPartie = partie;
    leFil = fil = ouvrirLeLien({
        monEtat: () => ({ ...maPartie.monEtat(), debut: j.debut }),
        surDesPositions: (liste) => maPartie.recevoirDesPositions(liste),
        surLeMonde: (monde) => {
            if (!monde) return;
            if (!monde.jeu) {
                if (Array.isArray(monde.pions)) maPartie.recevoirLeMonde(monde);
                maPartie.terminer();
                // MON TEMPS EST-IL ÉCRIT ? Sinon on le redit, quelques fois.
                const moi = (monde.pions || []).find(p => String(p.id) === String(monId));
                const aDire = maPartie.monEtat().temps > 0 && !(moi && Number(moi.temps) > 0);
                if (!aDire || !monde.encore || ++apresLaFin > 5) clore();
                return;
            }
            // LE DÉPART EST LE MÊME POUR TOUS : l'heure du serveur, ramenée à
            // celle de cette tablette par l'écart mesuré à chaque battement.
            if (typeof monde.ecartMs === 'number' && monde.jeu.debut) {
                maPartie.partirA(monde.jeu.debut * 1000 + VERT_APRES_MS - monde.ecartMs);
            }
            maPartie.recevoirLeMonde(monde);
        }
    });
}

/**
 * STAR MULTI, LA MISSION DE LA CLASSE — le fil de la course, sans arrivée.
 *
 * LE MÊME RYTHME QUE LA COURSE, et pour la même raison : une seconde tant
 * qu'on attend le départ (il faut l'heure du serveur pour décoller ensemble),
 * quatre secondes ensuite. Ce qui voyage est un nombre — mes calculs justes.
 *
 * À LA FIN, DEUX LECTURES DE PLUS : la mienne pousse mes derniers points
 * aussitôt (`surLaFin`), et la suivante, quatre secondes plus tard, ramène
 * ceux des tablettes qui ont battu après moi. Le serveur les prend encore
 * cinq minutes (`courseEncoreOuverte`). Au-delà de deux, on se tait : les
 * scores ne bougeront plus.
 */
async function lancerLEscadron(j) {
    const { ouvrirLEscadronDeClasse } = await import('./escadronDeClasseUI.js');
    if (enFond) { enFond.fermer(); enFond = null; }
    let leFil = null;
    let finie = false;
    let lectures = 0;
    const clore = () => {
        if (leFil) leFil.fermer();
        if (fil === leFil) fil = null;
        leFil = null;
    };
    partie = ouvrirLEscadronDeClasse({
        reglages: j.reglages || {},
        surLaFermeture: () => fermer(),
        surLaFin: () => { if (leFil) leFil.pousser(); }
    });
    const maPartie = partie;
    leFil = fil = ouvrirLeLien({
        pasMs: () => (maPartie.auDepart() ? PAS_AUX_FEUX_MS : PAS_EN_COURSE_MS),
        monEtat: () => ({ ...maPartie.monEtat(), debut: j.debut }),
        surLeMonde: (monde) => {
            if (!monde) return;
            const ouverte = partie === maPartie;
            if (!monde.jeu) {
                if (ouverte) {
                    maPartie.recevoirLeMonde(monde);
                    if (!finie) maPartie.terminer();
                }
                finie = true;
                lectures++;
                if (!monde.encore || lectures >= 2 || !ouverte) clore();
                return;
            }
            if (!ouverte) { clore(); return; }
            if (typeof monde.ecartMs === 'number' && monde.jeu.debut) {
                maPartie.partirA(monde.jeu.debut * 1000 + VERT_APRES_MS - monde.ecartMs);
                if (monde.jeu.fin) maPartie.finirA(monde.jeu.fin * 1000 - monde.ecartMs);
            }
            maPartie.recevoirLeMonde(monde);
        }
    });
}

/**
 * LE MOT SECRET, avec toute la classe.
 *
 * LE SERVEUR N'APPREND QUE L'AVANCEMENT, et sans se presser : une page dure un
 * quart d'heure, trente tablettes qui battraient à la seconde n'apprendraient
 * rien de plus au professeur. Un cadenas qui s'ouvre, lui, part tout de suite.
 */
const PAS_DU_MOT_MS = 7000;

async function lancerLeMotSecret(j) {
    const { ouvrirLeMotSecretDeClasse } = await import('./motSecretDeClasseUI.js');
    if (partie) return;
    if (enFond) { enFond.fermer(); enFond = null; }
    let leFil = null;
    let finie = false;
    const clore = () => {
        if (leFil) leFil.fermer();
        if (fil === leFil) fil = null;
        leFil = null;
    };
    partie = ouvrirLeMotSecretDeClasse({
        graine: j.graine, debut: j.debut, reglages: j.reglages || {}, monId: monIdentifiantEleve(),
        surLaFermeture: () => { noter(j.debut); clore(); fermer(); },
        surUnPas: () => { if (leFil) leFil.pousser(); }
    });
    const maPartie = partie;
    leFil = fil = ouvrirLeLien({
        pasMs: PAS_DU_MOT_MS,
        monEtat: () => ({ ...maPartie.monEtat(), debut: j.debut }),
        surLeMonde: (monde) => {
            if (!monde) return;
            if (partie !== maPartie) { clore(); return; }
            if (!monde.jeu || Number(monde.jeu.debut) !== Number(j.debut)) {
                if (!finie) maPartie.terminer();
                finie = true;
                noter(j.debut);
                // UN DERNIER PASSAGE a rangé l'avancement : le serveur le prend
                // encore cinq minutes (`courseEncoreOuverte`).
                clore();
                return;
            }
            if (typeof monde.ecartMs === 'number') {
                maPartie.partirA(monde.jeu.debut * 1000 - monde.ecartMs);
                maPartie.finirA(monde.jeu.fin * 1000 - monde.ecartMs);
            }
        }
    });
}

/**
 * LE FIL QUI CONTINUE SANS ÉCRAN, le temps de livrer une arrivée.
 *
 * L'élève qui ferme son bilan pendant que le réseau hoquette ne doit pas
 * disparaître du podium : c'est, mot pour mot, ce que Rémy avait vu au défi —
 * « est ce normal que tous les élèves n'aient pas eu le podium ? ». Un seul à
 * la fois : la course suivante le coupe en s'ouvrant.
 */
let enFond = null;
let aLivrer = () => null;

function fermer() {
    // RIEN D'OUVERT, RIEN À FERMER — et ce n'est pas une politesse : fermer
    // l'écran de la course rappelle cette fonction (`surLaFermeture`), et le
    // second passage refermerait le fil qu'on vient de garder en fond.
    if (!fil && !partie) return;
    // UNE ARRIVÉE PAS ENCORE RANGÉE GARDE SON FIL, sans son écran — voir
    // `enFond`. Tout le reste se ferme comme avant.
    const reste = fil && aLivrer() === fil ? fil : null;
    if (enFond && enFond !== reste) { enFond.fermer(); }
    enFond = reste;
    if (fil && fil !== reste) fil.fermer();
    fil = null;
    aLivrer = () => null;
    if (partie) { const p = partie; partie = null; p.fermer(); }
}

/* ──────────────────── CE QUE CETTE ARDOISE A DÉJÀ JOUÉ ────────────────── */

function dejaJoue(debut) {
    try {
        return (sessionStorage.getItem(CLE_FAITS) || '').split(',').includes(String(debut));
    } catch (e) { return false; }
}

function noter(debut) {
    try {
        const vus = (sessionStorage.getItem(CLE_FAITS) || '').split(',').filter(Boolean);
        vus.push(String(debut));
        sessionStorage.setItem(CLE_FAITS, vus.slice(-20).join(','));
    } catch (e) { /* navigation privée : on rejouera, et c'est moins grave */ }
}

const echapper = (s) => String(s === undefined || s === null ? '' : s)
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
