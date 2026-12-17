// Politique pédagogique d'un parcours.
//
// Une seule mécanique de jeu, trois usages radicalement différents :
//
//   APPRENTISSAGE — pour DÉCOUVRIR une notion : leçon et démonstration du
//                   robot avant de jouer, essais illimités, aides gratuites,
//                   bouton « Montre-moi » qui révèle et explique. Sans enjeu.
//   ENTRAÎNEMENT  — plusieurs essais, aides disponibles, correction immédiate,
//                   tirage adaptatif vers les notions fragiles, pas de note.
//   ÉVALUATION    — un seul essai, pas d'aide, correction différée à la fin,
//                   tirage neutre, note et bilan par compétence.
//
// Faire porter cette différence par des données (et non par du code dupliqué)
// évite d'avoir trois moteurs à maintenir, et rend le choix explicite pour le
// professeur au moment de construire son parcours.

export const MODES = {
    APPRENTISSAGE: 'apprentissage',
    ENTRAINEMENT: 'entrainement',
    EVALUATION: 'evaluation'
};

// --- CE QUE L'INTERROGATION FAIT APRÈS CHAQUE RÉPONSE -------------------------
//
// Rémy : « il faut un mode où l'ordinateur montre la bonne réponse ou bien
// juste passe à la question suivante », et « je pense que si c'est en mode
// interrogation il faut une explication de la part du robot ».
//
// Ce sont trois régimes distincts, et le choix n'est pas cosmétique : il décide
// de ce que l'interrogation MESURE.
//
//   'aucune'  — on enchaîne sans rien dire. C'est le devoir surveillé : l'élève
//               ne peut pas se corriger en cours de route, la note mesure ce
//               qu'il savait en entrant.
//   'reponse' — la bonne réponse s'affiche, sans commentaire. On apprend un peu
//               en composant, et surtout on ne repart pas avec une erreur en
//               tête pendant une heure.
//   'robot'   — la bonne réponse ET l'explication. C'est le devoir formatif :
//               on note, mais on enseigne à chaque question.
export const CORRECTIONS = { AUCUNE: 'aucune', REPONSE: 'reponse', ROBOT: 'robot' };

// --- ET CE QU'ELLE FAIT DE LA NOTE À LA FIN -----------------------------------
//
// Rémy : « à la fin on a une option pour donner la note ou non ».
//
//   'affichee'    — l'élève voit sa note. Le cas ordinaire.
//   'enregistree' — la note est calculée et gardée pour le professeur, mais
//                   l'élève ne la voit pas. Utile quand on veut mesurer sans
//                   décourager, ou rendre les copies en classe d'abord.
//   'aucune'      — on ne note pas du tout : l'interrogation ne sert qu'au
//                   bilan par compétence.
export const NOTES = { AFFICHEE: 'affichee', ENREGISTREE: 'enregistree', AUCUNE: 'aucune' };

export function defaultPolicy() {
    return {
        mode: MODES.ENTRAINEMENT,
        hints: true,
        maxAttemptsPerItem: 2,
        showCorrection: true,   // correction affichée juste après la réponse
        adaptive: true,         // biaise le tirage vers les notions faibles
        shuffleSteps: false,
        // L'ORDRE DES ÉTAPES EST-IL IMPOSÉ ?
        //
        // Rémy, sur l'écran de départ d'un parcours : « on peut appuyer sur le
        // bouton c'est parti ou sur le premier élément, ou sur les éléments
        // disponibles s'il n'y a pas d'obligation d'ordre. »
        //
        // Par défaut on impose l'ordre : le professeur a composé sa séance
        // dans celui où il veut qu'elle se fasse, et c'est aussi lui qui donne
        // leur sens aux jeux de récompense — « quatre exercices PUIS un jeu »
        // n'a plus de règle si l'on peut commencer par la fin. Mais un plan de
        // travail, une séance d'atelier ou une révision libre se choisissent :
        // le réglage existe, il est simplement décoché.
        ordreLibre: false,
        // COMMENT LA SÉANCE SE PRÉSENTE À L'ÉLÈVE.
        //
        // Rémy : « il faudrait pouvoir peut-être choisir la présentation »,
        // puis « par séance, et par défaut celle façon duolingo ».
        //
        // Les trois habillages existaient déjà — carte des mondes, chemin
        // d'étapes, liste classique — mais le choix appartenait au POSTE :
        // rangé dans le navigateur de l'élève, invisible du professeur, et
        // impossible à fixer pour une interrogation. Il vit maintenant dans la
        // séance, à côté de l'ordre des étapes : les deux répondent à la même
        // question, « comment l'élève la traverse ».
        //
        // `libre` rend la main à l'élève — c'est l'ancien comportement, et il
        // reste utile pour un plan de travail qu'on refait toute l'année.
        presentation: 'chemin',  // 'chemin' | 'mondes' | 'damier' | 'ruban' | 'classique' | 'libre'
        // LE DÉCOR, un axe à part de la présentation — voir `DECORS` dans
        // ui/pathView.js. Rémy : « mets aussi des thèmes (Noël, Halloween,
        // Paques, Robot) ».
        //
        // `libre` PAR DÉFAUT, et c'est le contraire de la présentation juste
        // au-dessus. La présentation a un défaut imposé parce que le
        // professeur a composé sa séance dans une forme précise ; le décor,
        // lui, ne change rien à ce qu'on travaille — autant le laisser à
        // l'élève, qui est celui que ça amuse. Le professeur le fixe quand il
        // le veut, « aucun » compris pour une interrogation.
        // `libre`, `aucun`, ou l'identifiant d'un décor. LA LISTE N'EST PAS
        // RECOPIÉE ICI : elle vit dans `DECORS` (ui/pathView.js) et elle a
        // triplé le 13 novembre — un commentaire qui énumère est un commentaire
        // qui ment six mois plus tard, et celui-ci disait encore « noel,
        // halloween, paques, robot » quand il y en avait seize.
        decor: 'libre',
        // LE ROBOT QUI JOUE L'EXERCICE DEVANT L'ÉLÈVE — l'écran de leçon,
        // l'aide « ? » d'un jeu, et « Recommencer avec le robot » en fin
        // d'exercice raté.
        //
        // Rémy, remarque 121 : « permets ou non d'activer le robot. Par défaut
        // (sauf pour le mode apprentissage, il est désactivé) ». En
        // entraînement, le robot fait l'exercice À LA PLACE de l'élève, et
        // celui qui coince le regarde jouer au lieu de chercher. En
        // apprentissage, c'est l'inverse : on découvre, et le voir faire une
        // fois est la leçon.
        //
        // UN DÉFAUT QUI NE BOUGE AUCUNE EMPREINTE : le champ n'existait pas, un
        // parcours enregistré avant lui reçoit donc la valeur de son mode, et
        // `compact` (core/shortcodes.js) n'émet que les écarts au mode.
        robot: false,
        // PRÉVENIR LE PROFESSEUR QUAND L'ÉLÈVE QUITTE LA PAGE (remarque 225).
        //
        // Rémy : « tu le mets en option ». Éteint partout par défaut : en
        // entraînement, relire sa leçon dans un autre onglet n'est pas une
        // faute, et c'est au professeur de dire quand cela compte. Un parcours
        // d'avant ce réglage reçoit `false` et n'émet rien de plus : son
        // empreinte ne bouge pas. Voir core/sortiesDePage.js.
        surveillerOnglet: false,
        allowRetryStep: true,   // réessayer une étape ratée
        pointsPerItem: 10,
        hintPenalty: 0.25,      // part de points perdue par aide utilisée
        // « Montre-moi » disponible aussi en entraînement : il consomme les
        // indices (donc réduit les points), alors qu'en apprentissage il est
        // gratuit. En évaluation, il est coupé ci-dessous.
        showMe: true,
        grading: null           // pas de note en entraînement
    };
}

export function apprentissagePolicy(overrides = {}) {
    return {
        ...defaultPolicy(),
        mode: MODES.APPRENTISSAGE,
        hints: true,
        // « Illimité » en pratique : personne n'épuise 99 essais, et garder un
        // nombre évite de traiter Infinity partout dans les calculs d'essais.
        maxAttemptsPerItem: 99,
        hintPenalty: 0,          // les aides ne coûtent rien : on apprend
        showCorrection: true,
        adaptive: true,
        allowRetryStep: true,
        // Écran d'accueil de chaque étape : leçon + démonstration du robot.
        guided: true,
        // LE ROBOT EST PERMIS EN APPRENTISSAGE, et lui seul l'est par défaut :
        // voir `robot` dans `defaultPolicy`.
        robot: true,
        // Bouton « Montre-moi » dans l'exercice : révèle la réponse et
        // l'explique, puis l'élève fait le geste lui-même.
        showMe: true,
        grading: null,
        ...overrides
    };
}

export function evaluationPolicy(overrides = {}) {
    return {
        ...defaultPolicy(),
        mode: MODES.EVALUATION,
        hints: false,
        showMe: false,
        maxAttemptsPerItem: 1,
        // CE QUI SE PASSE APRÈS CHAQUE RÉPONSE : voir CORRECTIONS ci-dessus.
        // Par défaut on montre la bonne réponse — c'est le régime le plus
        // fréquent en classe, et celui qui laisse le moins d'élèves repartir
        // avec une erreur installée.
        correction: CORRECTIONS.REPONSE,
        // `showCorrection` reste la forme booléenne que lit `itemSession` :
        // elle se déduit du réglage ci-dessus (voir `resolvePolicy`).
        showCorrection: true,
        adaptive: false,
        // L'ORDRE EST LIBRE EN ÉVALUATION, ET C'EST L'INVERSE D'AILLEURS.
        //
        // Rémy : « en évaluation, penses-tu qu'il faille imposer un ordre ou on
        // laisse au choix ? » — puis, la proposition faite : « 1 ordre libre ».
        //
        // Sur une feuille de papier, l'élève bloqué sur l'exercice 2 saute au 4
        // sans même y penser, et personne n'a jamais appelé cela de la triche :
        // c'est la première chose qu'on enseigne avant un brevet. L'ordre
        // imposé, lui, transforme un blocage en zéro sur tout ce qui suit.
        //
        // En entraînement le défaut reste l'ordre imposé : là, l'ordre porte la
        // progression, et « quatre exercices PUIS un jeu » n'a plus de règle si
        // l'on peut commencer par la fin. Une évaluation n'a ni progression ni
        // jeu de récompense — elle n'a que des points à aller chercher.
        ordreLibre: true,
        // ON NE REFAIT PAS UNE INTERROGATION. Rémy : « en mode interrogation,
        // il ne faut pas proposer à la fin de refaire l'exercice ». Une
        // évaluation qu'on recommence jusqu'à ce qu'elle tombe juste ne mesure
        // plus rien — et l'élève qui voit le bouton comprend, à juste titre,
        // que sa note ne comptait pas.
        allowRetryStep: false,
        grading: {
            scale: 20,              // note sur 20 ; null => compétences seules
            rule: 'firstTry',       // 'firstTry' | 'ratio' | 'ponderee'
            penalties: { hint: 0.25, retry: 0.5 },
            arrondi: 0.5,           // arrondi au demi-point
            showCalculation: true,  // montre à l'élève d'où sort sa note
            // À qui la note est-elle montrée : voir NOTES ci-dessus.
            note: NOTES.AFFICHEE
        },
        ...overrides
    };
}

/**
 * LE ROBOT PEUT-IL JOUER L'EXERCICE DEVANT L'ÉLÈVE ?
 *
 * SEULEMENT DANS UNE SÉANCE, la séance décide. Hors séance — l'élève qui
 * explore le catalogue chez lui —, personne n'a réglé « Mode & barème », et
 * le robot reste ce qu'il a toujours été : une aide qu'on va chercher.
 *
 * @param {object} policy         la politique de la séance en cours
 * @param {boolean} dansUneSeance le meneur fait-il un parcours de l'élève ?
 */
export function robotPermis(policy, dansUneSeance) {
    if (!dansUneSeance) return true;
    return resolvePolicy(policy).robot !== false;
}

/**
 * LA POLITIQUE D'UNE SÉANCE QU'ON CRÉE MAINTENANT DANS « PRÉPARER ».
 *
 * Rémy, remarque 121 : « Dans mode et barèmes, par défaut, on ne laisse pas
 * choisir le décor ». La séance neuve impose donc LE DÉCOR DU MOMENT — celui
 * qu'il pose pour tout le site, ou la carte nue s'il n'en a pas posé.
 *
 * ICI, ET NON DANS `defaultPolicy`, ET C'EST LE POINT QUI COMPTE. L'empreinte
 * d'un parcours (`compact`, core/shortcodes.js) compare sa politique à celle de
 * son mode. Changer le défaut du mode ferait de tous les `decor: 'libre'` déjà
 * enregistrés un ÉCART : l'empreinte de toutes les séances données
 * changerait, et le travail des élèves ne s'y rattacherait plus — « ça a remis
 * à zéro tous les élèves », la remarque qu'on ne veut plus jamais relire. Les
 * séances déjà faites gardent leur réglage ; les neuves naissent avec celui-ci.
 */
export function politiqueDUneSeanceNeuve() {
    return { ...defaultPolicy(), decor: 'moment' };
}

/** L'interrogation explique-t-elle après chaque réponse ? */
export const corrigeAvecRobot = (policy) =>
    !!policy && policy.correction === CORRECTIONS.ROBOT;

/** La note doit-elle être MONTRÉE à l'élève à la fin ? */
export function noteVisible(policy) {
    const p = resolvePolicy(policy);
    if (!p.grading || !p.grading.scale) return false;
    return (p.grading.note || NOTES.AFFICHEE) === NOTES.AFFICHEE;
}

/** La note doit-elle être CALCULÉE (pour le professeur, même si cachée) ? */
export function noteCalculee(policy) {
    const p = resolvePolicy(policy);
    if (!p.grading || !p.grading.scale) return false;
    return (p.grading.note || NOTES.AFFICHEE) !== NOTES.AUCUNE;
}

/** Complète une politique partielle (stockée dans un parcours) avec les défauts. */
export function resolvePolicy(policy) {
    if (!policy) return defaultPolicy();
    const base = policy.mode === MODES.EVALUATION ? evaluationPolicy()
        : policy.mode === MODES.APPRENTISSAGE ? apprentissagePolicy()
            : defaultPolicy();
    const merged = { ...base, ...policy };
    if (policy.grading) merged.grading = { ...(base.grading || {}), ...policy.grading };
    // `correction` COMMANDE `showCorrection`, et non l'inverse : le réglage
    // qu'on écrit dans un parcours est le mot ('aucune' / 'reponse' / 'robot'),
    // le booléen n'est que la forme qu'attend `itemSession`. Les deux ne
    // peuvent donc pas se contredire — un parcours enregistré avant ce réglage
    // n'a pas de `correction` et garde son booléen tel quel.
    if (merged.correction) {
        merged.showCorrection = merged.correction !== CORRECTIONS.AUCUNE;
    }
    return merged;
}

export function isEvaluation(policy) {
    return !!policy && policy.mode === MODES.EVALUATION;
}

export function isApprentissage(policy) {
    return !!policy && policy.mode === MODES.APPRENTISSAGE;
}

/** Libellé court affiché à l'élève avant de démarrer. */
export function describePolicy(policy) {
    const p = resolvePolicy(policy);
    // LES SORTIES DE PAGE SE DISENT DÈS LE DÉPART (remarque 225) : cette
    // phrase est celle que l'élève lit sur la carte de sa séance, avant de
    // commencer. Impersonnelle comme les autres — le professeur la lit aussi.
    const sorties = p.surveillerOnglet ? ' Quitter la page ou changer d\'onglet est signalé au professeur.' : '';
    return regleDuMode(p) + sorties;
}

function regleDuMode(p) {
    if (isEvaluation(p)) {
        const note = p.grading && p.grading.scale ? ` Noté sur ${p.grading.scale}.` : '';
        // UN DROIT QU'ON N'ANNONCE PAS EST UN DROIT QUE PERSONNE N'EXERCE.
        // L'ordre libre est le défaut des évaluations depuis que Rémy l'a
        // tranché ; l'élève bloqué sur le deuxième exercice ne le devinera pas
        // tout seul, et c'est justement lui que la règle est censée sauver.
        //
        // SANS « TU ». J'avais d'abord écrit « Tu peux traiter les exercices
        // dans l'ordre que tu veux » — et la capture du bandeau du professeur
        // me l'a rendu en pleine figure : cette phrase s'affiche AUSSI chez
        // lui, dans le résumé de la séance qu'il compose, où elle le tutoie.
        // Les trois autres phrases de cette fonction sont impersonnelles
        // depuis toujours, et pour cette raison-là exactement : elle sert deux
        // lecteurs. L'élève comprend « l'ordre est libre » aussi bien.
        const ordre = p.ordreLibre ? ' L\'ordre des exercices est libre.' : '';
        return `Évaluation : une seule réponse par question, sans aide.${note}${ordre}`;
    }
    if (isApprentissage(p)) {
        // LE ROBOT N'EST ANNONCÉ QUE S'IL EST LÀ : le professeur peut le
        // retirer d'un apprentissage (remarque 121), et la phrase le promettrait.
        return `Apprentissage : leçon${p.robot === false ? '' : ' et robot'} pour découvrir, essais illimités, aides gratuites.`;
    }
    const essais = p.maxAttemptsPerItem > 1 ? `${p.maxAttemptsPerItem} essais par question` : 'un essai par question';
    return `Entraînement : ${essais}, aides disponibles, correction immédiate.`;
}
