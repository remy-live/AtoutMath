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

/** Les jeux qui ont un suivi : la scène « 🎮 Jeu » du direct s'ouvre pour eux. */
export const JEUX_SUIVIS = [...JEUX_EN_EQUIPES];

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
    const [a, b] = suivi.equipes;
    const titre = suivi.devant === null
        ? `Égalité, ${a.score} partout`
        : `${suivi.equipes[suivi.devant].nom} gagnent, ${Math.max(a.score, b.score)} à ${Math.min(a.score, b.score)}`;
    const tous = suivi.equipes.flatMap(e => e.joueurs).filter(j => j.points > 0)
        .sort((x, y) => y.points - x.points).slice(0, 3);
    const meilleurs = tous.length ? `Meilleurs : ${tous.map(j => `${j.prenom} (${j.points})`).join(', ')}` : '';
    return { titre, meilleurs };
}
