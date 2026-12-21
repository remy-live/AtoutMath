// MICRO MATH — LE TOUR D'ESSAI.
//
// Rémy, 21 décembre : « il faut un tutorial avant de commencer ». Une page
// de règles ne se lit pas quand on a une voiture sous les doigts. Le tutoriel
// est donc UN TOUR DE PISTE, joué pour de vrai, où une bulle dit une chose à
// la fois et ne passe à la suivante que quand l'élève l'a FAITE : accélérer,
// tourner, passer dans une voie, toucher une réponse. Rien de ce tour ne va au
// carnet, et il ne clôt pas l'étape.
//
// Chaque étape se juge sur l'état que le moteur publie (son « instantané ») :
// ce module est PUR, et les épreuves le lisent dans Node.

export const ETAPES_ESSAI = [
    {
        id: 'accelerer',
        titre: 'Accélère',
        texte: 'Appuie sur ↑ (ou Z). À la souris : garde le clic enfoncé devant ta voiture, elle te suit. Au doigt : la pédale rouge ▲.',
        fait: (s) => s.speedKmh >= 60
    },
    {
        id: 'tourner',
        titre: 'Tourne',
        texte: '← et → (ou Q et D) pour tourner, ou promène la souris en gardant le clic. Au doigt : ◀ et ▶. Suis la route !',
        // 3 % du tour : AVANT le premier portique (8 % dans la cour, 16 %
        // ailleurs). À 12 %, mesuré, l'élève passait le portique pendant
        // « Tourne » et ne lisait jamais la bulle du calcul.
        fait: (s) => s.progress >= 0.03
    },
    {
        id: 'voie',
        titre: 'Le calcul',
        texte: 'Regarde en haut : un calcul. Sur la piste, le portique a trois voies, une réponse dans chacune. Passe dans la voie de la BONNE réponse.',
        fait: (s) => s.answeredCount >= 1
    },
    {
        id: 'toucher',
        titre: 'L\'autre façon',
        texte: 'Pas le temps de viser ? Touche la réponse sous le calcul, ou tape 1, 2 ou 3.',
        fait: (s) => s.answeredCount >= 2
    },
    {
        id: 'finir',
        titre: 'Turbo !',
        texte: 'Juste : turbo. Faux : ta voiture ralentit, et la correction s\'écrit au-dessus d\'elle. Finis le tour !',
        fait: () => false
    }
];

/**
 * L'ÉTAPE À MONTRER : la suivante si celle-ci est faite, UNE SEULE À LA
 * FOIS — une étape déjà faite (on a touché une réponse avant qu'on le
 * demande) se montre quand même, le temps d'être lue (`LECTURE_MS`, à la
 * charge de l'interface). On ne revient jamais en arrière : « accélère » ne
 * revient pas parce que la voiture freine dans un virage.
 *
 * @param {number} rang l'étape montrée jusque-là
 * @param {Object} s l'instantané du moteur
 * @returns {number} le rang de l'étape à montrer
 */
export function etapeSuivante(rang, s) {
    if (!s || s.countdown > 0) return rang;
    const r = Math.max(0, rang);
    return r < ETAPES_ESSAI.length - 1 && ETAPES_ESSAI[r].fait(s) ? r + 1 : r;
}

/** Le temps minimal pendant lequel une bulle reste, pour être lue. */
export const LECTURE_MS = 2500;
