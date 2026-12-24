// LE SUIVI D'UN JEU DE CLASSE, VU DU PROFESSEUR — la règle, sans écran.
//
// RÉMY, 18 décembre : « dans les jeux de classe, j'aimerais bien voir les
// équipes ou l'arbre d'opposition selon le mode (et on voit leur score) »,
// puis « quand on choisit les jeux de classe, on n'est plus obligé de voir le
// tableau du direct ». Maquette retenue : les deux équipes face à face, leur
// score en grand, qui mène et de combien, et chaque élève avec ses points et
// un signe quand il a décroché.
//
// CE FICHIER NE DESSINE RIEN : il range ce que le serveur rend
// (`resumeDuJeu`, la liste des joueurs) en une forme que l'écran n'a plus
// qu'à écrire. Il s'éprouve sous Node.

/** Les jeux dont le suivi se lit en DEUX ÉQUIPES. */
export const JEUX_EN_EQUIPES = ['plateau', 'star'];

/** Les jeux dont le suivi se lit en COURSE : un classement, chacun sur sa piste. */
export const JEUX_EN_COURSE = ['kart', 'sprint', 'micro', 'mot'];

/** Les portiques d'une course de Micro Math : douze, quel que soit le circuit. */
export const PORTIQUES_MICRO = 12;

/** Les jeux qui ont un suivi : la scène « 🎮 Jeu » du direct s'ouvre pour eux. */
export const JEUX_SUIVIS = [...JEUX_EN_EQUIPES, ...JEUX_EN_COURSE];

/**
 * LA LIGNE D'ARRIVÉE DE MULTIKART SUR LE FIL : 20 (voir `ARRIVEE_SUR_LE_FIL`,
 * core/multiKart.js — l'écran projeté lit la même échelle). Recopiée ici
 * plutôt qu'importée : ce module reste sans dépendance, et l'épreuve vérifie
 * que les deux nombres sont égaux.
 */
export const ARRIVEE_KART = 20;

/** La distance d'un Sprint, en mètres (le réglage du professeur : 100, 200 ou 400). */
export function distanceDuSprint(reglages) {
    const d = Number((reglages || {}).distance);
    return [100, 200, 400].includes(d) ? d : 200;
}

/** « 38,4 s » — un temps d'arrivée, en millièmes. */
export const enSecondes = (ms) => `${(Math.round(Number(ms) / 100) / 10).toFixed(1).replace('.', ',')} s`;

/** « 12 min 05 s » — un temps long, en millièmes : le mot secret se compte en minutes. */
export const enMinutesSecondes = (ms) => { const s = Math.round(Number(ms) / 1000); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };

/**
 * Le suivi d'une COURSE (MultiKart, Sprint) : les arrivés au temps, les
 * autres à la distance — la règle de l'écran projeté (`classerLesKarts`).
 * @returns {null|{forme:'course', coureurs:Array, arrives:number, decroches:Array}}
 */
export function suiviEnCourse(jeu) {
    if (!jeu || !JEUX_EN_COURSE.includes(jeu.type)) return null;
    const sprint = jeu.type === 'sprint';
    const distance = distanceDuSprint(jeu.reglages);
    const coureurs = (Array.isArray(jeu.liste) ? jeu.liste : []).map(j => {
        const temps = Number(j.temps) || 0;
        const metres = (Number(j.x) || 0) * 100;
        // MICRO MATH : l'avancement est le nombre de portiques passés.
        const micro = jeu.type === 'micro';
        // LE MOT SECRET : l'avancement en pour cent, et l'on dit ses cadenas.
        const mot = jeu.type === 'mot', cadenas = Math.min(3, Number(j.points) || 0);
        const part = mot ? (Number(j.nombre) || 0) / 100 : micro ? (Number(j.nombre) || 0) / PORTIQUES_MICRO
            : sprint ? metres / distance : (Number(j.y) || 0) / ARRIVEE_KART;
        const arrive = temps > 0;
        return {
            id: String(j.id), prenom: String(j.prenom || ''),
            arrive, temps,
            part: arrive ? 1 : Math.max(0, Math.min(1, part)),
            mesure: arrive ? (mot ? enMinutesSecondes(temps) : enSecondes(temps))
                : mot ? `${cadenas} cadenas sur 3` : (sprint ? `${Math.round(Math.min(metres, distance))} m`
                : micro ? `${Math.min(PORTIQUES_MICRO, Number(j.nombre) || 0)} / ${PORTIQUES_MICRO} portiques`
                : `${Math.round(Math.max(0, Math.min(1, part)) * 100)} %`),
            // UN ARRIVÉ NE BAT PLUS, ET CE N'EST PAS UN DÉCROCHAGE.
            decroche: !arrive && (Number(j.age) || 0) > DECROCHE_S,
            age: Number(j.age) || 0
        };
    }).sort((a, b) => (a.arrive !== b.arrive) ? (a.arrive ? -1 : 1)
        : (a.arrive ? a.temps - b.temps : b.part - a.part || a.prenom.localeCompare(b.prenom, 'fr')))
        .map((c, i) => ({ ...c, rang: i + 1 }));
    return {
        forme: 'course', mot: jeu.type === 'mot', coureurs,
        arrives: coureurs.filter(c => c.arrive).length,
        decroches: coureurs.filter(c => c.decroche)
    };
}

/** Le suivi du jeu en cours, quelle que soit sa forme. */
export function suiviDuJeu(jeu) {
    return suiviEnEquipes(jeu) || suiviEnCourse(jeu);
}

/** Les noms des deux équipes, les mêmes que sur les tablettes (plateauUI, starMulti). */
export const EQUIPES = ['Les Bleus', 'Les Orange'];

/**
 * AU-DELÀ DE QUINZE SECONDES SANS BATTEMENT, L'ÉLÈVE A DÉCROCHÉ.
 *
 * Une tablette en partie bat à la seconde (le plateau, la mission), au pire
 * toutes les quatre secondes (une course lancée). Quinze secondes de silence,
 * c'est une page fermée, un onglet quitté ou un réseau perdu — ce que le
 * professeur doit voir pour aller voir.
 */
export const DECROCHE_S = 15;

/**
 * Le suivi en deux équipes.
 * @param {object|null} jeu  le résumé du serveur (`vue.direct.jeu`)
 * @returns {null|{forme:'equipes', equipes:Array, devant:number|null, ecart:number, decroches:Array}}
 */
export function suiviEnEquipes(jeu) {
    if (!jeu || !JEUX_EN_EQUIPES.includes(jeu.type)) return null;
    const liste = Array.isArray(jeu.liste) ? jeu.liste : [];
    const scores = Array.isArray(jeu.scores) ? jeu.scores : [0, 0];
    const equipes = [0, 1].map(i => {
        const joueurs = liste.filter(j => Number(j.equipe) === i)
            .map(j => ({
                id: String(j.id),
                prenom: String(j.prenom || ''),
                points: Number(j.points) || 0,
                malus: Number(j.malus) || 0,
                decroche: (Number(j.age) || 0) > DECROCHE_S,
                age: Number(j.age) || 0
            }))
            // LES MEILLEURS EN HAUT, puis l'ordre alphabétique : deux élèves à
            // égalité ne doivent pas échanger leur place à chaque battement.
            .sort((a, b) => b.points - a.points || a.prenom.localeCompare(b.prenom, 'fr'));
        const max = joueurs.reduce((m, j) => Math.max(m, j.points), 0);
        return {
            nom: EQUIPES[i],
            score: Number(scores[i]) || 0,
            joueurs: joueurs.map(j => ({ ...j, part: max ? j.points / max : 0 }))
        };
    });
    const ecart = Math.abs(equipes[0].score - equipes[1].score);
    const devant = ecart === 0 ? null : (equipes[0].score > equipes[1].score ? 0 : 1);
    const decroches = equipes.flatMap(e => e.joueurs.filter(j => j.decroche));
    return { forme: 'equipes', equipes, devant, ecart, decroches };
}

/** « Bleus devant de 21 », « Égalité ». */
export function direQuiMene(suivi) {
    if (!suivi) return '';
    if (suivi.devant === null) return 'Égalité';
    return `${EQUIPES[suivi.devant].replace(/^Les /, '')} devant de ${suivi.ecart}`;
}

/**
 * LE RÉSULTAT D'UNE PARTIE FINIE, en une phrase et ses trois meilleurs.
 * @returns {{titre:string, meilleurs:string}}
 */
export function direLeResultat(suivi) {
    if (!suivi) return { titre: 'Partie terminée', meilleurs: '' };
    if (suivi.forme === 'course') {
        const podium = suivi.coureurs.filter(c => c.arrive).slice(0, 3);
        const dire = suivi.mot ? enMinutesSecondes : enSecondes;
        return {
            titre: podium.length ? `${podium[0].prenom} ${suivi.mot ? 'a trouvé le mot en premier' : 'gagne la course'}, en ${podium[0].temps ? dire(podium[0].temps) : '—'}`
                : suivi.mot ? 'Partie terminée, personne n\'a trouvé le mot' : 'Course terminée, personne à l\'arrivée',
            meilleurs: podium.length ? `Podium : ${podium.map((c, i) => `${['🥇', '🥈', '🥉'][i]} ${c.prenom} (${dire(c.temps)})`).join(', ')}` : ''
        };
    }
    const [a, b] = suivi.equipes;
    const titre = suivi.devant === null
        ? `Égalité, ${a.score} partout`
        : `${suivi.equipes[suivi.devant].nom} gagnent, ${Math.max(a.score, b.score)} à ${Math.min(a.score, b.score)}`;
    const tous = suivi.equipes.flatMap(e => e.joueurs).filter(j => j.points > 0)
        .sort((x, y) => y.points - x.points).slice(0, 3);
    const meilleurs = tous.length ? `Meilleurs : ${tous.map(j => `${j.prenom} (${j.points})`).join(', ')}` : '';
    return { titre, meilleurs };
}
