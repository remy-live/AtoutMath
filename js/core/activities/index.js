// Déclaration de toutes les briques : générateurs et activités.
//
// C'est le seul endroit où l'on énumère ce qui existe. Ajouter une notion =
// écrire un générateur et l'inscrire ici ; ajouter un jeu = écrire un
// `mount()` et l'inscrire ici. La compatibilité entre les deux se déduit des
// manifestes, elle ne se code pas.

import { PARAMS_AIDE } from '../aide.js';
import { registerGenerator, registerActivity, declarerSansNote } from '../registry.js';
import { REGLAGE_SAISIE } from '../../ui/champsGrille.js';
import { PARAM_ALLURE } from '../allure.js';

import {
    additionGenerator, soustractionGenerator, multFactGenerator,
    multMissingGenerator, divisionGenerator, prioriteGenerator, mixteGenerator
} from '../generators/calcul.js';
import { fracCompareGenerator, fracAddGenerator, fracProduitGenerator, fracProduitPoseGenerator, decCompareGenerator } from '../generators/fractions.js';
import {
    fracEgaliteGenerator, fracFacteurGenerator, fracEgalesGenerator,
    fracSommeProgressiveGenerator,
    fracProblemeGenerator
} from '../generators/fractionsEquivalentes.js';
import { repereGenerator, perimetreGenerator, aireGenerator } from '../generators/geometrie.js';
import { notationsGenerator } from '../generators/notations.js';
import {
    chiffreRangGenerator, partiesGenerator, zerosGenerator, conversionGenerator,
    decompositionGenerator, lettresGenerator, ordreGrandeurGenerator,
    egypteGenerator, complementGenerator, pariteGenerator
} from '../generators/numeration.js';
import { kenkenGenerator } from '../generators/kenken.js';
import { shikakuGenerator } from '../generators/shikaku.js';
// LES SIX JEUX DE LA NUIT DU 26 OCTOBRE. Rémy : « tout est une excellente
// idée, tu me les fais tous ». Cinq posent la même question — écris un nombre
// dans chaque case — et partagent donc UNE activité ; le sixième est une
// partie contre la machine et a la sienne.
import { kakuroGenerator } from '../generators/kakuro.js';
import { yohakuGenerator } from '../generators/yohaku.js';
import { suguruGenerator } from '../generators/suguru.js';
import { gratteCielGenerator } from '../generators/gratteCiel.js';
import { cheminNombresGenerator } from '../generators/cheminNombres.js';
import { allumettesGenerator } from '../generators/allumettes.js';
import { allumettesEgaliteGenerator } from '../generators/allumettesEgalite.js';
import { traverseeGenerator } from '../generators/traversee.js';
import { pontLampeGenerator } from '../generators/pontLampe.js';
import { penduGenerator } from '../generators/pendu.js';
import { dessinGradueGenerator } from '../generators/dessinGradue.js';
import { rangerLeMotGenerator } from '../generators/rangerLeMot.js';
import { lireAuCentiemeGenerator } from '../generators/lireAuCentieme.js';
import { poserLaLoupeGenerator } from '../generators/poserLaLoupe.js';
import { arbreCalculGenerator } from '../generators/arbreCalcul.js';
import { pentaminosGenerator } from '../generators/pentaminos.js';
import { transvasementsGenerator } from '../generators/transvasements.js';
import { cavaliersGenerator } from '../generators/cavaliers.js';
import { strimkoGenerator } from '../generators/strimko.js';
import { approxdokuGenerator } from '../generators/approxdoku.js';
import { jardinGenerator } from '../generators/jardin.js';
import { dingbatGenerator } from '../generators/dingbat.js';
import { binairoGenerator } from '../generators/binairo.js';
import { colorierNombresGenerator } from '../generators/colorierNombres.js';
import { garamGenerator } from '../generators/garam.js';
import { sudokuGenerator } from '../generators/sudoku.js';
import { anglesGenerator } from '../generators/angles.js';
import { estimerAngleGenerator } from '../generators/estimerAngle.js';
import { scratchGenerator } from '../generators/scratch.js';
import { horlogeGenerator } from '../generators/horloge.js';
import { relatifsGenerator } from '../generators/relatifs.js';
import { relatifsAdditionGenerator } from '../generators/relatifsAddition.js';
import { relatifsProduitGenerator } from '../generators/relatifsProduit.js';
import { relatifsMelangeGenerator } from '../generators/relatifsMelange.js';
import { detourRondGenerator } from '../generators/detourRond.js';
import { argentGenerator } from '../generators/argent.js';
import { lireUneFractionGenerator } from '../generators/lireUneFraction.js';
import { argentProblemesGenerator } from '../generators/argentProblemes.js';
import { problemesEnchainesGenerator, problemesEnchainesFicheGenerator } from '../generators/problemesEnchaines.js';
import { pgcdPpcmGenerator } from '../generators/pgcdPpcm.js';
import { statistiquesGenerator } from '../generators/statistiques.js';
import { divisionFractionsGenerator } from '../generators/divisionFractions.js';
import { pythagoreReciproqueGenerator } from '../generators/pythagoreReciproque.js';
import { equationsGenerator } from '../generators/equations.js';
import { probabilitesGenerator } from '../generators/probabilites.js';
import { fonctionRepereGenerator } from '../generators/fonctionRepere.js';
import { fonctionFicheGenerator } from '../generators/fonctionFiche.js';
import { litteralReduireGenerator } from '../generators/litteral.js';
import { litteralPuissancesGenerator } from '../generators/litteralPuissances.js';
import { balanceFicheGenerator } from '../generators/balanceFiche.js';
import { serpentsFicheGenerator } from '../generators/serpentsFiche.js';
import { enqueteFicheGenerator } from '../generators/enqueteFiche.js';
import { treflesFicheGenerator } from '../generators/treflesFiche.js';
import { mosaiqueFicheGenerator } from '../generators/mosaiqueFiche.js';
import { arrondiGenerator } from '../generators/arrondi.js';
import { arrondiDroiteGenerator } from '../generators/arrondiDroite.js';
import { fractionDecimaleGenerator } from '../generators/fractionDecimale.js';
import { redactionGenerator } from '../generators/redaction.js';
import { CONSIGNES } from '../geoConstruction.js';
import { logigrammeGenerator } from '../generators/logigramme.js';
import { dominosGenerator } from '../generators/dominos.js';
import { pythagoreGenerator } from '../generators/pythagore.js';
import { vitesseGenerator } from '../generators/vitesse.js';
import { vocabulaireGenerator } from '../generators/vocabulaire.js';
import { notationGenerator } from '../generators/notation.js';
import { elementsGeometrieGenerator } from '../generators/elementsGeometrie.js';
import { anglesManquantsGenerator } from '../generators/anglesManquants.js';
import { anglesNommerGenerator } from '../generators/anglesNommer.js';
import { nomDesSolidesGenerator } from '../generators/nomDesSolides.js';
import { droitesGenerator, droiteRougeGenerator } from '../generators/droites.js';
import { automatismesGenerator } from '../automatismes.js';
import { qcmGenerator } from '../qcm.js';
import { graduationsGenerator } from '../generators/graduations.js';
import { graduerAxeGenerator } from '../generators/graduerAxe.js';
import { graduationFractionGenerator } from '../generators/graduationFraction.js';
import { encadrementGenerator } from '../generators/encadrement.js';
import { euclidienneGenerator } from '../generators/euclidienne.js';
import { dureesGenerator } from '../generators/durees.js';
import { transfoQuadrillageGenerator } from '../generators/transfoQuadrillage.js';
import { pavageGenerator } from '../generators/pavage.js';
import { generator as pavageImageGenerator } from '../generators/pavageImage.js';
import { carreMagiqueGenerator } from '../generators/carreMagique.js';
import { futoshikiGenerator } from '../generators/futoshiki.js';
import { relierGenerator } from '../generators/relier.js';
import { codageGenerator } from '../generators/codage.js';
import { codageTriangleGenerator, natureTriangleGenerator } from '../generators/codageTriangle.js';
import { cheminNumeroteGenerator } from '../generators/cheminNumerote.js';
import { labyNombresGenerator } from '../generators/labyrintheNombres.js';
import { bonsCheminsFicheGenerator } from '../generators/bonsCheminsFiche.js';
import { tableauCroiseFicheGenerator } from '../generators/tableauCroiseFiche.js';
import { sansCroiserFicheGenerator } from '../generators/sansCroiserFiche.js';
import { organigrammeQuadriGenerator } from '../generators/organigrammeQuadri.js';
import { trigoCotesGenerator } from '../generators/trigoCotes.js';
import { programmeConstructionFicheGenerator } from '../generators/programmeConstructionFiche.js';
import { thalesRedactionFicheGenerator } from '../generators/thalesRedactionFiche.js';
import { cercleVocabulaireGenerator } from '../generators/cercleVocabulaire.js';
import { grandeursComposeesGenerator } from '../generators/grandeursComposees.js';
import { fonctionsGenerator } from '../generators/fonctions.js';
import { solidesGenerator } from '../generators/solides.js';
import { cubesGenerator } from '../generators/cubes.js';
import { repereFicheGenerator } from '../generators/repereFiche.js';
import { slitherlinkGenerator } from '../generators/slitherlink.js';
import { virguleFicheGenerator } from '../generators/virguleFiche.js';
import { problemesFicheGenerator } from '../generators/problemesFiche.js';
import { pizzaFicheGenerator } from '../generators/pizzaFiche.js';
import { proportionFicheGenerator } from '../generators/proportionFiche.js';
import { pairesFicheGenerator } from '../generators/pairesFiche.js';
import { rectangleFicheGenerator } from '../generators/rectangleFiche.js';
import { motsCachesFicheGenerator } from '../generators/motsCachesFiche.js';
import { plateauxPapierGenerator } from '../generators/plateauxFiche.js';
import { anagrammesFicheGenerator } from '../generators/anagrammesFiche.js';
import { motsCroisesFicheGenerator } from '../generators/motsCroisesFiche.js';
import { motCodeFicheGenerator } from '../generators/motCodeFiche.js';
import { pyramideFicheGenerator } from '../generators/pyramideFiche.js';
import { mastermindFicheGenerator } from '../generators/mastermindFiche.js';
import { pyramideNombresFicheGenerator } from '../generators/pyramideNombresFiche.js';
import { tasukoFicheGenerator } from '../generators/tasukoFiche.js';
import { tourBrahmaFicheGenerator } from '../generators/tourBrahmaFiche.js';
import { grenouillesFicheGenerator } from '../generators/grenouillesFiche.js';
import { parkingFicheGenerator } from '../generators/parkingFiche.js';
import {
    puissancesReconnaitreGenerator, puissancesTransformerGenerator, puissancesGenerator
} from '../generators/puissances.js';
import { prefixesGenerator } from '../generators/prefixes.js';
// MULTIPLIER PAR UNE PUISSANCE DE 10. Rémy, en préparant son chapitre : « je
// ne crois pas qu'il y ait des calculs du genre 5 × 10² ou 6 × 10⁻⁵ etc. »
// Il avait raison : `puissances.js` change des ÉCRITURES et
// `puissancesCalcul.js` manipule des puissances SEULES. Le produit d'un
// nombre par une puissance n'était nulle part.
import { puissancesProduitGenerator } from '../generators/puissancesProduit.js';
// L'ÉCRITURE SCIENTIFIQUE EN DEUX TEMPS. Rémy : « on a 134 × 10⁵, on met
// d'abord 134 sous forme scientifique en laissant le 10⁵, puis après on
// applique la règle des puissances ».
import { puissancesDeuxTempsGenerator } from '../generators/puissancesDeuxTemps.js';
import { puissancesCalculGenerator } from '../generators/puissancesCalcul.js';
import { thalesGenerator } from '../generators/thales.js';
import { hashiFicheGenerator } from '../generators/hashiFiche.js';
import { tableurFicheGenerator } from '../generators/tableurFiche.js';
import { chatFicheGenerator } from '../generators/chatFiche.js';
import { motSecretFicheGenerator } from '../generators/motSecretFiche.js';
import { enigmeFeuilleFicheGenerator } from '../generators/enigmeFeuilleFiche.js';
import { echecsFicheGenerator } from '../generators/echecsFiche.js';
import { matFicheGenerator } from '../generators/matFiche.js';
import { prioritesFicheGenerator } from '../generators/prioritesFiche.js';
import { prioritesRelatifsGenerator } from '../generators/prioritesRelatifs.js';
import { poserFicheGenerator } from '../generators/poserFiche.js';
import { conversionFicheGenerator } from '../generators/conversionFiche.js';
import { echelleFicheGenerator } from '../generators/echelleFiche.js';
import { tangramFicheGenerator } from '../generators/tangramFiche.js';
import { memoryFicheGenerator } from '../generators/memoryFiche.js';
import { hexagrilleFicheGenerator } from '../generators/hexagrilleFiche.js';
import { tuyauxGenerator } from '../generators/tuyaux.js';
import { lasersGenerator } from '../generators/lasers.js';
import { intervallesGenerator, ensemblesGenerator, ensemblistesGenerator } from '../generators/intervalles.js';
import { valeurAbsolueGenerator } from '../generators/valeurAbsolue.js';
import { fonctionsAffinesGenerator } from '../generators/fonctionsAffines.js';
import { vecteursPavageGenerator } from '../generators/vecteursPavage.js';
import { vecteursCalculGenerator } from '../generators/vecteursCalcul.js';
import { factorisationGenerator, carreRemarquableGenerator } from '../generators/factorisation.js';
import { calculFractionsGenerator } from '../generators/calculFractions.js';
import { racinesGenerator } from '../generators/racines.js';
import { developpementGenerator, identitesGenerator } from '../generators/developpement.js';
import { opposeRegleGenerator, opposeEnleverGenerator } from '../generators/oppose.js';
import { pourcentagesGenerator } from '../generators/pourcentages.js';
import { perimetreTriangleGenerator } from '../generators/perimetreTriangle.js';
import { disqueGenerator } from '../generators/disque.js';
import { volumesGenerator } from '../generators/volumes.js';
import { agrandissementGenerator } from '../generators/agrandissement.js';
// LES TROUS DU COLLÈGE, 15 décembre : « commence par les trous du collège ».
import { inegaliteTriangulaireGenerator } from '../generators/inegaliteTriangulaire.js';
import { echellesPlansGenerator } from '../generators/echellesPlans.js';
import { relatifsQuotientGenerator } from '../generators/relatifsQuotient.js';
import { homothetieGenerator } from '../generators/homothetie.js';
import { sectionsSolidesGenerator } from '../generators/sectionsSolides.js';
import { reperageSphereGenerator } from '../generators/reperageSphere.js';
// LES TROUS DU LYCÉE, 15 décembre : quatre chapitres de Seconde.
import { equationsSecondeGenerator } from '../generators/equationsSeconde.js';
import { fonctionsReferenceGenerator } from '../generators/fonctionsReference.js';
import { repereSecondeGenerator, droitesSecondeGenerator } from '../generators/repereSeconde.js';
import { evolutionsGenerator, statistiquesSecondeGenerator, probasSecondeGenerator } from '../generators/donneesSeconde.js';
import { volumeContenanceGenerator } from '../generators/volumeContenance.js';
import { airesGenerator } from '../generators/aires.js';
import { lireUnDiagrammeGenerator } from '../generators/lireUnDiagramme.js';
import { trigoCalculGenerator } from '../generators/trigoCalcul.js';
import { pythonPasAPasGenerator, pythonEcrireGenerator } from '../generators/pythonPasAPas.js';
import {
    compteFicheGenerator, pointAPointFicheGenerator, dedaleFicheGenerator,
    egypteFicheGenerator
} from '../generators/jeuxFiche.js';

// --- Générateurs ------------------------------------------------------------

[
    additionGenerator, soustractionGenerator, multFactGenerator,
    multMissingGenerator, divisionGenerator, prioriteGenerator, mixteGenerator,
    fracCompareGenerator, fracAddGenerator, fracProduitGenerator, fracProduitPoseGenerator, decCompareGenerator,
    fracEgaliteGenerator, fracFacteurGenerator, fracEgalesGenerator,
    fracSommeProgressiveGenerator, fracProblemeGenerator,
    repereGenerator, perimetreGenerator, aireGenerator, notationsGenerator,
    // Chapitre « Nombres entiers et décimaux » (6ᵉ)
    chiffreRangGenerator, partiesGenerator, zerosGenerator, conversionGenerator,
    decompositionGenerator, lettresGenerator, ordreGrandeurGenerator,
    egypteGenerator, complementGenerator, pariteGenerator,
    kenkenGenerator, shikakuGenerator, strimkoGenerator, approxdokuGenerator, jardinGenerator,
    kakuroGenerator, yohakuGenerator, suguruGenerator, gratteCielGenerator,
    cheminNombresGenerator, allumettesGenerator,
    allumettesEgaliteGenerator, traverseeGenerator, pontLampeGenerator, penduGenerator,
    dessinGradueGenerator, rangerLeMotGenerator, lireAuCentiemeGenerator,
    poserLaLoupeGenerator,
    arbreCalculGenerator, pentaminosGenerator,
    transvasementsGenerator, cavaliersGenerator,
    dingbatGenerator,
    binairoGenerator, colorierNombresGenerator,
    garamGenerator, sudokuGenerator,
    anglesGenerator, estimerAngleGenerator, scratchGenerator, horlogeGenerator, relatifsGenerator,
    relatifsAdditionGenerator, relatifsProduitGenerator, relatifsMelangeGenerator,
    detourRondGenerator, argentGenerator, lireUneFractionGenerator,
    argentProblemesGenerator, litteralReduireGenerator,
    problemesEnchainesGenerator, problemesEnchainesFicheGenerator,
    pgcdPpcmGenerator,
    statistiquesGenerator,
    divisionFractionsGenerator,
    pythagoreReciproqueGenerator,
    equationsGenerator,
    probabilitesGenerator,
    // DEUX GÉNÉRATEURS POUR UN SEUL CHAPITRE, et c'est la réponse de Rémy :
    // « les deux ». L'écran fait CALCULER puis CLIQUER un point ; la feuille
    // fait COMPLÉTER un tableau, placer des croix et TRACER à la règle. Un
    // seul générateur aurait dû rendre les deux à la fois, et l'un des deux
    // aurait été une réduction de l'autre.
    fonctionRepereGenerator,
    fonctionFicheGenerator,
    // LINÉAIRE, AFFINE, LECTURES, INTERSECTION — Rémy, 2 décembre. Un seul
    // générateur à dix-huit marches, quatre exercices au catalogue.
    fonctionsAffinesGenerator,
    // LA RELATION DE CHASLES, SUR LE PAVAGE DU MANUEL DE RÉMY — 6 décembre.
    vecteursPavageGenerator,
    // ET LES EXERCICES CLASSIQUES — « Oui mais fais aussi des exercices classiques ».
    vecteursCalculGenerator,
    litteralPuissancesGenerator,
    // La balance n'a pas de générateur — elle a une activité. Sa fiche en a un.
    // Les Serpents sont dans le même cas, et pour la même raison : le jeu se
    // joue en coloriant, la fiche se fait au crayon.
    balanceFicheGenerator, serpentsFicheGenerator, enqueteFicheGenerator,
    treflesFicheGenerator, mosaiqueFicheGenerator,
    arrondiGenerator, arrondiDroiteGenerator, fractionDecimaleGenerator,
    redactionGenerator, logigrammeGenerator, dominosGenerator,
    pythagoreGenerator, vitesseGenerator, vocabulaireGenerator, notationGenerator,
    elementsGeometrieGenerator,
    anglesManquantsGenerator, anglesNommerGenerator, nomDesSolidesGenerator,
    droitesGenerator, droiteRougeGenerator, automatismesGenerator, qcmGenerator,
    graduationsGenerator, graduerAxeGenerator,
    graduationFractionGenerator, encadrementGenerator,
    euclidienneGenerator, dureesGenerator,
    transfoQuadrillageGenerator, pavageGenerator, pavageImageGenerator,
    carreMagiqueGenerator, futoshikiGenerator,
    slitherlinkGenerator, relierGenerator, solidesGenerator, cubesGenerator,
    repereFicheGenerator,
    codageGenerator, codageTriangleGenerator, natureTriangleGenerator,
    cheminNumeroteGenerator, labyNombresGenerator,
    bonsCheminsFicheGenerator, tableauCroiseFicheGenerator, sansCroiserFicheGenerator,
    organigrammeQuadriGenerator,
    trigoCotesGenerator,
    programmeConstructionFicheGenerator,
    thalesRedactionFicheGenerator,
    cercleVocabulaireGenerator, grandeursComposeesGenerator, fonctionsGenerator,
    virguleFicheGenerator, problemesFicheGenerator, pizzaFicheGenerator,
    proportionFicheGenerator, pairesFicheGenerator, rectangleFicheGenerator,
    motsCachesFicheGenerator, plateauxPapierGenerator, anagrammesFicheGenerator,
    motsCroisesFicheGenerator, motCodeFicheGenerator, pyramideFicheGenerator,
    mastermindFicheGenerator, pyramideNombresFicheGenerator, tasukoFicheGenerator,
    tourBrahmaFicheGenerator, grenouillesFicheGenerator, parkingFicheGenerator,
    puissancesReconnaitreGenerator, puissancesTransformerGenerator, puissancesGenerator,
    prefixesGenerator, puissancesCalculGenerator, puissancesProduitGenerator,
    puissancesDeuxTempsGenerator,
    thalesGenerator,
    hashiFicheGenerator,
    tableurFicheGenerator, chatFicheGenerator, motSecretFicheGenerator, enigmeFeuilleFicheGenerator,
    echecsFicheGenerator, matFicheGenerator, prioritesFicheGenerator,
    prioritesRelatifsGenerator,
    poserFicheGenerator, conversionFicheGenerator, echelleFicheGenerator,
    tangramFicheGenerator, memoryFicheGenerator,
    compteFicheGenerator, pointAPointFicheGenerator, dedaleFicheGenerator,
    egypteFicheGenerator, hexagrilleFicheGenerator,
    tuyauxGenerator, pourcentagesGenerator,
    perimetreTriangleGenerator, disqueGenerator, lasersGenerator,
    volumesGenerator, agrandissementGenerator, volumeContenanceGenerator, airesGenerator, lireUnDiagrammeGenerator, trigoCalculGenerator,
    inegaliteTriangulaireGenerator, echellesPlansGenerator, relatifsQuotientGenerator,
    homothetieGenerator, sectionsSolidesGenerator, reperageSphereGenerator,
    equationsSecondeGenerator, fonctionsReferenceGenerator, repereSecondeGenerator, droitesSecondeGenerator,
    evolutionsGenerator, statistiquesSecondeGenerator, probasSecondeGenerator,
    pythonPasAPasGenerator, pythonEcrireGenerator,
    intervallesGenerator,
    valeurAbsolueGenerator,
    ensemblesGenerator,
    ensemblistesGenerator,
    factorisationGenerator,
    // LA SÉQUENCE LABOMEP DE RÉMY, 6 décembre : le carré à reconnaître et le
    // bilan des identités, chacun son exercice.
    carreRemarquableGenerator, identitesGenerator,
    calculFractionsGenerator,
    racinesGenerator,
    developpementGenerator,
    // LE MOINS DEVANT LA PARENTHÈSE — deux générateurs pour deux activités qui
    // existaient déjà : le QCM et la saisie ligne à ligne. Voir l'en-tête de
    // `generators/oppose.js` : la première version les avait refaits à la main.
    opposeRegleGenerator, opposeEnleverGenerator
].forEach(registerGenerator);

// --- Activités pilotées par un générateur -----------------------------------

const choiceModule = () => import('./choice.js');

// L'AIDE À LA RÉPONSE : un réglage devant, deux vis derrière.
//
// Réglage d'ACTIVITÉ, pas de générateur : il ne dit rien du CONTENU des
// questions, seulement de la façon d'y répondre. Rémy : « à la fin de
// l'exercice, demander la réponse », et « on pourrait proposer à l'élève de
// donner sa proposition au bout de la moitié ». Reconnaître 42 parmi trois
// nombres n'est pas produire 42 — on peut éliminer, deviner, revenir. Mais
// commencer au clavier ferme la porte à qui hésite.
//
// C'est la progressivité qui ne dépend d'aucune notion — combien de
// propositions, et quand on passe au clavier — donc elle vit sur l'ACTIVITÉ et
// profite d'un coup à tous les exercices à propositions, au lieu d'être
// réécrite dans chacun des soixante-six générateurs.
//
// Le professeur pressé n'a qu'une ligne à lire, et son défaut est déjà le bon.
// Celui qui sait où il va ouvre « Affiner… » et pose lui-même les deux valeurs
// que le préréglage posait pour lui. Voir `core/aide.js` pour les règles.
// LES TROIS SONT DES ÉCHELLES, et se règlent donc à la glissière (voir
// `core/echelle.js`). C'est ici que le changement se voit le plus — Rémy :
// « 3 slides (si 3 modes) un pour 2 propositions, un pour 4, puis libre (si
// le jeu le permet) ». L'ORDRE DES OPTIONS EST DONC L'ÉCHELLE ELLE-MÊME :
// on ne le range plus par popularité (le recommandé en tête) mais par exigence
// croissante, du plus porté au plus nu. Le défaut ne bouge pas pour autant :
// c'est une valeur, pas une place.
//
// LES TROIS PORTENT LA MARQUE `groupe: 'aide'`, ET C'EST ELLE QUI SAUVE LE
// PANNEAU. Rémy, devant les propriétés d'une étape : « on ne comprend rien ».
// Il avait raison, et pour une raison précise : les trois réglages étaient
// empilés à plat, au même rang que « Dimension maximale » et « Unité », si bien
// qu'on lisait « Progressive : 2, puis 4, puis le clavier », puis, juste
// dessous et sans lien apparent, « Passage au clavier : après le premier
// tiers ». Deux réponses à la même question, données côte à côte : on ne sait
// plus laquelle gouverne. La marque les rassemble sous un seul titre, met les
// deux vis derrière « Affiner… » et place l'aperçu au milieu — il montre ce que
// les trois font ENSEMBLE, ce qu'aucune des trois phrases ne pouvait dire.
// La définition est dans `core/aide.js` (`PARAMS_AIDE`) : le catalogue la
// reprend pour les exercices qui ne passent pas par ces activités (Pythagore).
const PARAM_AIDE = PARAMS_AIDE;

registerActivity({
    id: 'bubbles',
    label: 'Bulles',
    accepts: ['choice', 'numeric'],
    supports: { timed: true, autonomous: false, demo: true },
    params: PARAM_AIDE,
    load: choiceModule,
    mountOptions: { variant: 'bubbles' }
});

registerActivity({
    id: 'digicode',
    label: 'Digicode',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: PARAM_AIDE,
    load: choiceModule,
    mountOptions: { variant: 'digicode' }
});

registerActivity({
    id: 'buttons',
    label: 'Boutons',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: PARAM_AIDE,
    load: choiceModule,
    mountOptions: { variant: 'buttons' }
});

registerActivity({
    id: 'signs',
    label: 'Comparaison (< = >)',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: PARAM_AIDE,
    load: choiceModule,
    // Le signe se glisse dans l'emplacement vide de l'inégalité ; le clic
    // reste possible pour qui préfère (et pour le clavier).
    mountOptions: { variant: 'signs', dragToSlot: true }
});

// Table de Pythagore INVERSÉE : le résultat est donné, la table est vide,
// l'élève clique une case dont ligne × colonne fait ce résultat — toutes les
// décompositions valides sont acceptées.
registerActivity({
    id: 'pythagore',
    label: 'Table de Pythagore',
    accepts: ['choice'],
    requiresMeta: ['t', 'm'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./pythagore.js')
});

// ÉCRIRE UNE EXPRESSION RÉDUITE, avec les touches x, x² et x³.
//
// Rémy : « mets des boutons carrés voire cube ». Sur une tablette, ces deux
// caractères n'existent pas au clavier ; sur un ordinateur, ils demandent une
// combinaison que personne ne connaît. Un exercice sur les puissances où l'on
// ne peut pas TAPER une puissance n'en est pas un.
registerActivity({
    id: 'litteral-saisie',
    label: 'Écrire l\'expression réduite',
    accepts: ['text'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./litteralSaisie.js')
});

registerActivity({
    id: 'numpad',
    label: 'Pavé numérique',
    accepts: ['numeric', 'choice'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./numeric.js')
});

// Placer un point : le repère est rendu en SVG et chaque nœud est cliquable.
registerActivity({
    id: 'repere',
    label: 'Repère du plan',
    accepts: ['point'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./repere.js')
});

// Lire des coordonnées : même compétence, question inverse. Le repère devient
// un support visuel affiché au-dessus des propositions, comme la table de
// Pythagore — d'où la réutilisation de l'activité de choix.
registerActivity({
    id: 'repere-lecture',
    label: 'Lecture de coordonnées',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: PARAM_AIDE,
    load: choiceModule,
    mountOptions: { variant: 'coords' }
});

// Contre-la-montre : le temps accordé se resserre à chaque bonne réponse.
// Activité générique — elle ne connaît aucune notion, donc elle sert aussi bien
// les notations de géométrie que les tables ou les fractions.
// LES DEUX JEUX CHRONOMÉTRÉS PRENNENT L'ALLURE DU NINJA — Rémy : « pour
// détour express, c'est sympa mais comment régler la durée sur chaque
// question ? (est-ce le cas pour d'autres exercices) ».
//
// LA RÉPONSE ÉTAIT NON, ET POUR LES DEUX. Neuf secondes et un plancher à 2,6
// d'un côté, 2 600 ms de sortie et 850 de cadence de l'autre — tout écrit en
// dur. Le Ninja, lui, avait son réglage depuis août ; la table est maintenant
// dans `js/core/allure.js` et les trois la lisent.
registerActivity({
    id: 'sprint',
    label: 'Contre-la-montre',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [PARAM_ALLURE],
    load: () => import('./sprint.js')
});

registerActivity({
    id: 'moles',
    label: 'Attraper le bon nombre',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [PARAM_ALLURE],
    load: () => import('./moles.js')
});

// Grilles logiques : genre de réponse 'grid' — l'élève construit un état
// complet, validé d'un bloc, au lieu de répondre coup par coup.
// LE SHIKAKU — on ne remplit pas des cases, on les DÉCOUPE.
//
// RÉMY, capture d'écran à l'appui : « Tu pourrais me créer ce jeu là ». Même
// genre de réponse que le Mathdoku (`grid`) : l'élève construit un état
// complet — le découpage — qu'on valide d'un bloc. Mais aucune saisie de
// chiffre, donc pas de réglage de clavier : le geste est le glisser.
// UNE SEULE ACTIVITÉ POUR CINQ JEUX. Le Kakuro, le Yohaku, le Suguru, les
// Gratte-ciel et le Chemin des Nombres ne diffèrent que par ce qu'on dessine
// AUTOUR des cases : des murs et des sommes en diagonale, des totaux en marge,
// des zones aux bords épais, des indices hors de la grille. Cinq copies d'une
// même activité, ce serait cinq endroits où corriger le jour où la saisie au
// doigt changera.
registerActivity({
    id: 'grilleNombres',
    unite: 'grille',
    parDefaut: 3,
    label: 'Grille de nombres',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [REGLAGE_SAISIE],
    load: () => import('./grilleNombres.js')
});

// LES ALLUMETTES N'ONT PAS DE GRILLE : c'est une PARTIE, et le seul jeu du
// lot où l'on joue contre quelqu'un. Pas de saisie au clavier non plus —
// trois boutons suffisent, et ils tiennent sur un téléphone.
registerActivity({
    id: 'allumettes',
    unite: 'partie',
    parDefaut: 3,
    label: 'Les Allumettes',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./allumettes.js')
});

// LES ALLUMETTES À DÉPLACER — ni grille ni partie : une égalité fausse, et un
// seul bâton à bouger. Deux touchers suffisent, donc pas de réglage de saisie.
registerActivity({
    id: 'allumettesEgalite',
    unite: 'égalité',
    parDefaut: 4,
    label: 'Les Allumettes à Déplacer',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./allumettesEgalite.js')
});

// LA TRAVERSÉE — deux rives et une barque. On embarque, on traverse, et
// quand ça tourne mal on recommence sans que cela compte comme une erreur :
// ce jeu se cherche par essais, et compter faux le premier essai
// découragerait exactement l'élève qu'on veut voir essayer.
registerActivity({
    id: 'traversee',
    unite: 'énigme',
    parDefaut: 2,
    label: 'La Traversée',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./traversee.js')
});

// LE PONT ET LA LAMPE — la même famille que La Traversée, une marche plus
// haut : celle-là demande qu'un chemin existe, celui-ci demande le chemin le
// moins CHER. On ne grise jamais « Traverser » : un coup cher n'est pas un coup
// interdit, et griser donnerait la solution par élimination.
registerActivity({
    id: 'pontLampe',
    unite: 'énigme',
    parDefaut: 2,
    label: 'Le Pont et la lampe',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./pontLampe.js')
});

// LE PENDU — vingt-six touches et un dessin. Pas de réglage de saisie : il
// n'y a qu'un geste, toucher une lettre, et le clavier physique est branché en
// plus pour ceux qui sont sur ordinateur.
registerActivity({
    id: 'pendu',
    unite: 'mot',
    parDefaut: 4,
    label: 'Le Pendu Mathématique',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./pendu.js')
});

// LE DESSIN GRADUÉ — l'unité est le DESSIN, et un seul suffit par défaut :
// placer douze points sur six échelles différentes prend déjà plusieurs
// minutes, là où une grille de Shikaku se remplit en une. Pas de réglage de
// saisie non plus : on touche la droite, il n'y a rien à taper.
registerActivity({
    id: 'dessinGradue',
    unite: 'dessin',
    parDefaut: 2,
    label: 'Le Dessin Gradué',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./dessinGradue.js')
});

// RANGER, ET LE MOT APPARAÎT — l'unité est le MOT, et quatre par défaut : ranger
// cinq abscisses prises sur trois échelles différentes demande cinq lectures de
// graduation, pas une. Rémy avait demandé « Toucher les points dans l'ordre »
// parmi trois gestes possibles ; il n'y a donc rien à taper, et aucun réglage de
// saisie à offrir.
//
// `accepts: ['text']` ET NON `['choice']` : l'activité envoie les lettres dans
// l'ordre où on les a touchées, c'est-à-dire une chaîne. Un QCM existe quand
// même, mais pour les DÉFIS seuls, où l'on ne peut pas toucher l'énoncé.
// POSE LA LOUPE — l'unité est la QUESTION, et six par défaut : un glissé se
// fait en un geste, et l'exercice tient sa valeur de la RÉPÉTITION — c'est en
// promenant la loupe dix fois qu'on cesse de se demander où la poser.
//
// Rémy : « je préfèrerai que l'élève puisse avoir une loupe ». Il n'y a donc
// rien à régler du côté de la saisie : on fait glisser le verre, et l'on écrit
// un nombre au pavé que l'activité porte elle-même.
registerActivity({
    id: 'poserLaLoupe',
    label: 'Pose la Loupe',
    accepts: ['text'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./poserLaLoupe.js')
});

// LA MÉDIANE AU DOIGT. Rémy, 17 novembre : « pour la médiane, on peut ranger
// dans l'ordre croissant par drag drop », puis « et on peut sélectionner ou
// barrer des valeurs qui s'affichent ».
//
// `accepts: ['numeric']` — la réponse reste un NOMBRE, la médiane ; c'est le
// chemin pour y arriver qui change, et c'est tout l'intérêt. Le générateur des
// statistiques n'a donc rien eu à apprendre.
//
// `parDefaut: 5` — une série se range et se barre en une quinzaine d'appuis,
// soit nettement plus qu'une question au pavé. Dix d'affilée déborderaient de
// l'heure ; cinq suffisent pour que le geste devienne une habitude.
registerActivity({
    id: 'medianeAuDoigt',
    unite: 'série',
    parDefaut: 5,
    label: 'La Médiane au Doigt',
    accepts: ['numeric'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./medianeAuDoigt.js')
});

// L'ÉDITEUR PYTHON. Rémy, 18 novembre : « et APRÈS que l'élève tape, l'aider
// sur l'indentation » ; puis le 19 : « il faudrait que l'élève puisse faire
// des petits programmes ».
//
// L'UNITÉ EST LE PROGRAMME, et quatre par séance est un maximum : écrire cinq
// lignes de Python et les faire tourner prend plusieurs minutes, là où un QCM
// en prend dix secondes. Un réglage à huit donnerait une séance qui déborde de
// l'heure sans que personne ne l'ait voulu.
//
// PAS DE RÉGLAGE DE SAISIE : le clavier fait partie de l'exercice, avec ses
// deux boutons de décalage — il n'y a pas de touche de tabulation sur une
// tablette, et c'est tout le sujet.
registerActivity({
    id: 'pythonEditeur',
    unite: 'programme',
    parDefaut: 4,
    label: 'L’éditeur Python',
    accepts: ['text'],
    supports: { timed: false, autonomous: false, demo: false },
    load: () => import('./pythonEditeur.js')
});

registerActivity({
    id: 'rangerLeMot',
    unite: 'mot',
    parDefaut: 4,
    label: 'Ranger, et le mot apparaît',
    accepts: ['text'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./rangerLeMot.js')
});

// L'ARBRE DE CALCULS — l'unité est l'ARBRE. Pas de réglage de saisie : le
// pavé fait partie de l'exercice et porte des signes que le clavier du
// système n'a pas (× et ÷), donc il n'y a rien à choisir.
// LES TRANSVASEMENTS. Rémy, 29 octobre : « j'aime bien les transvasements […]
// il faudra faire du drag drop plutôt ».
//
// `parDefaut: 3` — une énigme se résout en quatre à dix gestes, mais la
// RÉFLEXION tient tout le temps : trois d'affilée suffisent, et la quatrième
// se jouerait à la main sans penser.
registerActivity({
    id: 'transvasements',
    unite: 'énigme',
    parDefaut: 3,
    label: 'Les Transvasements',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./transvasements.js')
});

// LES PENTAMINOS. Rémy, 29 octobre : « les penamios, ca me va ».
//
// `parDefaut: 3` — trois rectangles d'affilée, et c'est mesuré à la durée :
// un 4 × 5 se pose en deux minutes, un 5 × 6 en cinq. Quatre grilles
// déborderaient de l'heure de cours sur le niveau le plus long.
registerActivity({
    id: 'pentaminos',
    unite: 'rectangle',
    parDefaut: 3,
    label: 'Les Pentaminos',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./pentaminos.js')
});

// L'ÉNIGME DES CAVALIERS. Rémy, 31 octobre, avec la photo d'un livre :
// « j'aimeri bien aussi cette enigme ». C'est le problème de Guarini, 1512.
//
// `parDefaut: 2` — et c'est mesuré à la durée : l'énigme de seize coups se
// cherche dix minutes la première fois, et se rejoue en une une fois qu'on a
// vu l'anneau. Deux d'affilée tiennent dans une heure ; trois voudraient dire
// que la deuxième n'a rien appris.
registerActivity({
    id: 'cavaliers',
    unite: 'énigme',
    parDefaut: 2,
    label: 'L\'énigme des cavaliers',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./cavaliers.js')
});

registerActivity({
    id: 'arbreCalcul',
    unite: 'arbre',
    parDefaut: 4,
    label: 'L\'Arbre de Calculs',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./arbreCalcul.js')
});

registerActivity({
    id: 'shikaku',
    unite: 'grille',
    parDefaut: 3,
    label: 'Shikaku',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./shikaku.js')
});

registerActivity({
    id: 'kenken',
    unite: 'grille',
    parDefaut: 3,
    label: 'Mathdoku',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    // LA SAISIE AU CLAVIER SE DÉCLARE SUR L'ACTIVITÉ, pas sur chaque
    // exercice : elle vaut pour tous ceux qui tournent sur cette grille,
    // aujourd'hui comme demain, et le réglage n'est écrit qu'une fois.
    params: [REGLAGE_SAISIE],
    load: () => import('./kenken.js')
});

// LE STRIMKO — la même famille, et pourtant un autre exercice.
//
// RÉMY : « tu me fais le jeu strimko ».
//
// Même genre de réponse que le Mathdoku (`grid`), même saisie, même palette.
// Ce qui change est ce qu'on demande à l'élève : le Mathdoku fait CALCULER
// avant de déduire — une cage « 12× » occupe la tête pendant qu'on cherche où
// la poser —, le Strimko ne demande aucun calcul. Il ne reste que la
// déduction, toute nue. C'est l'exercice de raisonnement le plus dépouillé
// qu'on puisse poser, et c'est pour cela qu'il marche avec ceux que le calcul
// encombre.
//
// UNE GRILLE EST UN TRAVAIL FINI : `parDefaut: 3`, comme le Mathdoku. On ne
// découpe pas « un demi-Strimko ».
registerActivity({
    id: 'strimko',
    unite: 'grille',
    parDefaut: 3,
    label: 'Strimko',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [REGLAGE_SAISIE],
    load: () => import('./strimko.js')
});

// L'APPROXDOKU — le troisième de la famille, et celui qui fait CALCULER.
//
// RÉMY : « et un approxdoku », avec la page d'Erich Friedman en capture.
//
// Les trois se ressemblent de loin — un carré latin, une grille, une palette —
// et ne demandent pas du tout la même chose :
//
//   · le MATHDOKU fait calculer une cage, puis chercher où la poser ;
//   · le STRIMKO ne fait rien calculer du tout, c'est de la déduction nue ;
//   · l'APPROXDOKU fait calculer les DEUX CÔTÉS d'une chaîne et comparer — et
//     il refuse l'égalité parfaite, ce qui oblige à calculer juste pour rater
//     de un. C'est le seul des trois où les PRIORITÉS OPÉRATOIRES servent.
//
// UNE GRILLE EST UN TRAVAIL FINI : `parDefaut: 3`, comme ses deux voisins.
registerActivity({
    id: 'approxdoku',
    unite: 'grille',
    parDefaut: 3,
    label: 'Approxdoku',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [REGLAGE_SAISIE],
    load: () => import('./approxdoku.js')
});

// LE JARDIN — un Rows Garden en français, et le seul jeu du catalogue dont les
// grilles sont COMPOSÉES D'AVANCE.
//
// RÉMY : « j'adore le jeu rows garden qui était souvent sur world of puzzles,
// on pourrait le faire en français avec des mots de math ».
//
// PAS DE `REGLAGE_SAISIE` ICI, et c'est voulu : le réglage offre de remplir une
// case en la touchant plutôt qu'en tapant, ce qui vaut pour quatre ou cinq
// chiffres et ne vaut rien pour vingt-six lettres — il faudrait dix-sept appuis
// pour un Q. Une case du jardin est toujours un champ.
//
// `parDefaut: 1` : un jardin est long. Trois d'affilée, c'est une heure.
registerActivity({
    id: 'jardin',
    unite: 'grille',
    parDefaut: 1,
    label: 'Le Jardin',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [],
    load: () => import('./jardin.js')
});

// LES DINGBATS — une expression cachée dans la FAÇON dont les mots sont posés.
//
// Rémy : « j'aimerais bien un jeu de dingbats, idéalement dans le thème
// mathématique mais dans les réglages on peut avoir le choix ».
//
// `accepts: ['text']` ET RIEN D'AUTRE : un QCM tuerait le jeu — on reconnaîtrait
// la bonne proposition sans avoir lu la disposition. On écrit ce qu'on lit.
//
// `parDefaut: 8` : une énigme se résout ou ne se résout pas, et il n'y a pas de
// calcul derrière. Huit tiennent dans un quart d'heure, ce qui est la place
// qu'un jeu de vocabulaire prend dans une heure.
registerActivity({
    id: 'dingbat',
    unite: 'énigme',
    parDefaut: 8,
    label: 'Dingbats',
    accepts: ['text'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [],
    load: () => import('./dingbat.js')
});

// LE CIRCUIT D'EAU — un jeu qui ne demande rien à valider.
//
// Pas de `REGLAGE_SAISIE` : il n'y a rien à saisir. Et pas de propositions non
// plus — la réponse est un ÉTAT du circuit, qu'on obtient en tournant des
// pièces. Le genre 'grid' est celui des grilles qu'on remplit soi-même ; c'est
// exactement le cas, à ceci près qu'on y pose des orientations et non des
// chiffres.
registerActivity({
    id: 'tuyaux',
    unite: 'circuit',
    parDefaut: 4,
    label: 'Le circuit d’eau',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./tuyaux.js')
});

// LE RAYON ET LES MIROIRS — l'autre jeu qui ne demande rien à valider.
//
// Même famille que le circuit d'eau, et pour les mêmes raisons : la réponse est
// un ÉTAT de la grille, obtenu en posant des miroirs, et elle se déclare seule
// quand le rayon touche la cible. Le genre 'grid' est celui des grilles qu'on
// remplit soi-même — ici on y pose des miroirs plutôt que des chiffres.
registerActivity({
    id: 'lasers',
    unite: 'grille',
    parDefaut: 5,
    label: 'Le rayon et les miroirs',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./lasers.js')
});

registerActivity({
    id: 'binairo',
    unite: 'grille',
    parDefaut: 3,
    label: 'Binairo',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    // LA SAISIE AU CLAVIER SE DÉCLARE SUR L'ACTIVITÉ, pas sur chaque
    // exercice : elle vaut pour tous ceux qui tournent sur cette grille,
    // aujourd'hui comme demain, et le réglage n'est écrit qu'une fois.
    params: [REGLAGE_SAISIE],
    load: () => import('./binairo.js')
});

registerActivity({
    id: 'garam',
    unite: 'grille',
    parDefaut: 3,
    label: 'Garam',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./garam.js')
});

registerActivity({
    id: 'sudoku',
    unite: 'grille',
    parDefaut: 3,
    label: 'Sudoku',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    // LA SAISIE AU CLAVIER SE DÉCLARE SUR L'ACTIVITÉ, pas sur chaque
    // exercice : elle vaut pour tous ceux qui tournent sur cette grille,
    // aujourd'hui comme demain, et le réglage n'est écrit qu'une fois.
    params: [REGLAGE_SAISIE],
    load: () => import('./sudoku.js')
});

// LE VOCABULAIRE DU CERCLE — deux façons de répondre, et ce ne sont pas deux
// habillages. Rémy : « on peut aussi envisager de cliquer sur le bon élément et
// aussi de taper la réponse ». Choisir « un rayon » dans une liste n'est ni le
// produire, ni le trouver sur la figure.
registerActivity({
    id: 'cercle-element',
    label: 'Le vocabulaire du cercle',
    accepts: ['choice'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [{
        id: 'reponse', type: 'select', label: 'Comment on répond', default: 'progressive',
        papier: false, echelle: true,
        aide: 'Choisir suffit à installer les mots. Répondre seul demande de les produire : '
            + 'écrire le mot, ou cliquer le tracé. La progression fait les deux, dans cet '
            + 'ordre.',
        options: [
            { value: 'choisir', label: 'Choisir parmi les propositions' },
            { value: 'seul', label: 'Répondre seul : écrire le mot ou cliquer la figure' },
            { value: 'progressive', label: 'Progressive : on choisit, puis on répond seul' }
        ]
    }],
    load: () => import('./cercleElement.js')
});

// « Par rapport à quoi ? » : genre de réponse 'element' — la réponse est une
// DROITE ou un POINT du quadrillage, et l'élève le désigne de trois façons de
// plus en plus exigeantes : en le choisissant, en le cliquant, en l'écrivant.
registerActivity({
    id: 'symetrie-element',
    label: 'Par rapport à quoi ?',
    accepts: ['element'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [{
        id: 'reponse', type: 'select', label: 'Comment on répond', default: 'progressive',
        papier: false, echelle: true,
        options: [
            { value: 'choisir', label: 'Choisir parmi les noms tracés' },
            { value: 'cliquer', label: 'Cliquer l\'élément sur le dessin' },
            { value: 'progressive', label: 'Progressif : choisir, puis cliquer, puis écrire' },
            { value: 'ecrire', label: 'Écrire son équation ou ses coordonnées' }
        ],
        aide: 'Choisir, c\'est reconnaître parmi quatre ; cliquer, c\'est désigner sans nom ; '
            + 'écrire, c\'est en plus savoir le lire dans le repère. En progressif, '
            + 'l\'exercice monte tout seul : un tiers de chaque.'
    }],
    load: () => import('./symetrieElement.js')
});

// Colorier l'image d'une figure sur un quadrillage : genre de réponse 'grid'
// aussi — l'élève pose sa figure entière, puis la soumet, comme il rendrait
// une feuille. Corriger au fil des clics en ferait un jeu de chaud-froid.
registerActivity({
    id: 'quadrillage',
    unite: 'figure',
    parDefaut: 6,
    label: 'Tracer sur le quadrillage',
    accepts: ['grid'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./quadrillage.js')
});

// Coder une figure : réponse 'grid' elle aussi — l'élève pose toutes ses
// marques, puis valide. On ne corrige pas marque par marque : un codage est un
// tout, et deux marques justes posées pour une mauvaise raison ne font pas une
// figure codée.
registerActivity({
    id: 'codage',
    unite: 'figure',
    parDefaut: 6,
    label: 'Coder la figure',
    accepts: ['grid'],
    requiresMeta: ['type', 'segments'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./codage.js')
});

// Rapporteur interactif : genre de réponse 'angle' — l'élève mesure ou
// construit un angle en manœuvrant l'outil, puis valide en degrés.
registerActivity({
    id: 'angles',
    label: 'Rapporteur (Angle Master)',
    accepts: ['angle'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./angles.js')
});

// « À vue d'œil » : le MÊME genre de réponse que le rapporteur — un nombre de
// degrés —, mais sans rapporteur, sans graduation et sans quadrillage. On
// parie, puis on voit son écart. Rémy, 5 novembre : « deviner la mesure d'un
// angle et plus il est proche, plus il a de points ».
registerActivity({
    id: 'estimer-angle',
    label: 'À vue d\'œil (estimer un angle)',
    accepts: ['angle'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./estimerAngle.js')
});

// Blocs façon Scratch : genre de réponse 'scratch' — l'élève écrit un
// programme et c'est le TRACÉ obtenu qui est jugé, pas la forme du code.
registerActivity({
    id: 'scratch',
    label: 'Le Chat Géomètre (blocs)',
    accepts: ['scratch'],
    supports: { timed: false, autonomous: false, demo: true },
    load: () => import('./scratchBlocs.js')
});

// Pendule à aiguilles : genre de réponse 'heure' — l'élève lit l'heure
// affichée, ou place les aiguilles sur une heure donnée.
registerActivity({
    id: 'horloge',
    label: 'Pendule (lire l\'heure)',
    accepts: ['heure'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./horloge.js')
});

// Nombres relatifs : ascenseur, thermomètre, pastilles, droite graduée. Le
// genre de réponse est 'numeric' (ou 'choice' au choix du professeur) — mais
// c'est le DÉPLACEMENT animé qui porte l'apprentissage, pas la saisie.
registerActivity({
    id: 'relatifs',
    label: 'Nombres relatifs (droite graduée)',
    accepts: ['numeric', 'choice'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./relatifs.js')
});

// Additionner des relatifs : le tableau de pastilles à deux colonnes et
// l'écriture qui se simplifie. Là où l'activité précédente montre ce QU'EST un
// nombre négatif, celle-ci montre comment on l'ÉCRIT et pourquoi une
// soustraction apparaît.
registerActivity({
    id: 'add-relatifs',
    label: 'Additionner des relatifs (pastilles)',
    accepts: ['numeric', 'choice'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./addRelatifs.js')
});

// LES BANDES DE FRACTIONS. Rémy, à propos de l'addition progressive :
// « comment rendre cela visuel ? » — par deux bandes de même longueur qu'on
// recoupe. Le dénominateur commun tapé par l'élève recoupe les bandes sous ses
// yeux : les traits tombent juste, ou ils tombent en rouge à côté.
//
// Deux exercices, un seul écran : compléter une égalité, et additionner par
// marches. La règle est la même — multiplier haut et bas par le même nombre —,
// donc le dessin aussi.
registerActivity({
    id: 'fraction-egalite',
    label: 'Compléter une égalité (bandes)',
    accepts: ['numeric'],
    requiresMeta: ['egalite'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./fractionsBandes.js'),
    mountOptions: { variante: 'egalite' }
});

// LE CALCUL POSÉ, sans support visuel : « je ne suis pas convaincu par les
// bandes pour les fractions, on va proposer l'addition de fraction sans
// support visuel, car on peut tomber sur des choses incohérentes ». Quatre
// lignes qui s'écrivent dans l'ordre, exactement comme au cahier, et la table
// de Pythagore en aide pour le dénominateur commun.
// L'ATELIER DU PRODUIT : décomposer, barrer, calculer. Rémy : « il faut pouvoir
// décomposer les nombres, mais un QCM ce n'est pas terrible ». Le QCM demandait
// le RÉSULTAT, qu'on pouvait trouver en multipliant tout puis en simplifiant à
// la fin — par la méthode même qu'on voulait faire abandonner. Ici les deux
// seuls gestes sont ceux du cours.
registerActivity({
    id: 'produit-pose',
    unite: 'calcul',
    label: 'Poser un produit de fractions',
    accepts: ['text'],
    requiresMeta: ['produit'],
    supports: { timed: true, autonomous: false, demo: false },
    load: () => import('./produitPose.js')
});

// ÉCRIRE LE FACTEUR SUR LES FLÈCHES. Rémy : « on laisse les flèches, l'élève
// doit taper dans les cases des flèches par quoi il doit diviser ou multiplier
// et après on met la réponse ». La figure devient la copie : le nombre s'écrit
// là où il s'écrit au cahier, sur l'arc, et non dans un écran à côté.
registerActivity({
    id: 'egalite-fleches',
    unite: 'égalité',
    label: 'Écrire le facteur sur les flèches',
    accepts: ['numeric', 'text'],
    requiresMeta: ['facteur'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./egaliteFleches.js')
});

// L'ÉCRITURE SCIENTIFIQUE EN DEUX TEMPS, ÉCRITE COMME AU CAHIER : la ligne du
// milieu — « 1,34 × 10² × 10⁵ » — est celle que Rémy veut voir, et un QCM
// ne la ferait jamais écrire.
registerActivity({
    id: 'scientifique-deux-temps',
    unite: 'calcul',
    label: 'Écrire en deux temps',
    accepts: ['text'],
    requiresMeta: ['deuxTemps'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./scientifiqueDeuxTemps.js')
});

// L'ÉPREUVE D'AUTOMATISMES : dix questions sur UNE copie, comme au brevet —
// on répond dans l'ordre qu'on veut, on rend, et la correction arrive d'un
// coup. Aucune question ne se corrige en cours de route.
registerActivity({
    id: 'epreuve-automatismes',
    unite: 'question',
    label: 'Copie d\'automatismes',
    accepts: ['text', 'numeric'],
    requiresMeta: ['automatisme'],
    supports: { timed: false, autonomous: false, demo: false },
    load: () => import('./epreuveAutomatismes.js')
});

// LE QCM DU PROFESSEUR : la sœur de la copie d'automatismes, sans la clé —
// le sujet vient du serveur, la copie y repart, et c'est lui qui corrige
// (docs/qcm.md). Rémy : « On reste connecté pas de hors ligne ».
registerActivity({
    id: 'qcm-copie',
    unite: 'question',
    label: 'Copie de QCM',
    accepts: ['qcm'],
    requiresMeta: ['qcm'],
    supports: { timed: false, autonomous: false, demo: false },
    load: () => import('./qcmCopie.js')
});

// L'ARRONDI SUR LA DROITE : la valeur arrondie se TOUCHE sur une droite
// graduée, après avoir encadré le nombre entre deux traits. Rien ne se tape.
registerActivity({
    id: 'arrondi-droite',
    unite: 'figure',
    label: 'Arrondir sur la droite',
    accepts: ['numeric'],
    requiresMeta: ['arrondiDroite'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./arrondiDroite.js')
});

// LA DROITE ROUGE : la phrase « la perpendiculaire à (d) passant par A » se
// COMPOSE en trois morceaux, et la correction désigne le morceau faux. Rien ne
// se trace — la figure est donnée, on la dit.
registerActivity({
    id: 'droite-rouge',
    unite: 'figure',
    label: 'Dire la droite rouge',
    accepts: ['text'],
    requiresMeta: ['phraseRouge'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./droiteRouge.js')
});

registerActivity({
    id: 'fraction-somme',
    unite: 'calcul',
    label: 'Poser une addition de fractions',
    accepts: ['text'],
    requiresMeta: ['calcul'],
    supports: { timed: true, autonomous: false, demo: true },
    load: () => import('./fractionsPose.js')
});

// L'ATELIER DE GÉOMÉTRIE : règle, équerre, compas et rapporteur, empruntés au
// projet GéoMaster et montés dans un cadre. Activité autonome — elle porte sa
// propre consigne et son propre jugement — mais déclarée à part des jeux
// historiques parce qu'elle a des réglages : le professeur choisit ce qu'il a
// enseigné.
registerActivity({
    id: 'geometrie',
    label: 'Atelier de géométrie (instruments)',
    accepts: [],
    supports: { timed: false, autonomous: true, demo: true },
    params: [
        {
            id: 'consigne', label: 'Construction demandée', type: 'select',
            default: 'aleatoire',
            options: [
                { value: 'aleatoire', label: 'Au hasard parmi toutes' },
                ...CONSIGNES.map(c => ({ value: c.id, label: c.titre }))
            ]
        }
    ],
    legacyModule: '../../games/geometrie.js',
    legacyExport: 'engineGeometrie',
    load: () => import('../../games/geometrie.js')
});

// --- Activités autonomes ----------------------------------------------------
// Ces jeux portent leur propre logique de contenu (plateau, physique,
// progression interne). Ils ne se combinent pas avec un générateur, mais
// remontent leurs tentatives via le même `state.recordAttempt`, donc ils
// alimentent identiquement statistiques, carnet d'erreurs et notes.

const legacy = [
    ['shooter', 'Météorites', 'arcade_shooter', 'engineArcadeShooter'],
    ['memory', 'Memory', 'math_memory', 'engineMathMemory', 'paire', 12],
    ['labyrinthe', 'Labyrinthe', 'labyrinthe', 'engineLabyrinthe'],
    ['course', 'Course', 'course', 'engineCourse'],
    // MULTIKART SE COMPTE EN PORTIQUES. Chaque portique est une question,
    // tranchée au passage — on ne repasse pas dessous —, et la course en a
    // exactement autant que l'étape en annonce : « 10 portiques » en haut de
    // l'écran, dix portiques sur la piste, une note sur dix. Compter « une
    // partie » aurait rendu 20 à qui finit la course en se trompant partout.
    ['multikart', 'MultiKart', 'multiKart', 'engineMultiKart', 'portique', 10],
    // STAR MULTI 3D SE COMPTE EN CALCULS : chaque vaisseau abattu, chaque
    // porte franchie, chaque vaisseau égal laissé passer est une réponse au
    // carnet. Vingt, c'est une mission de douze vagues bien menée — deux
    // vaisseaux égaux par escadron, une porte toutes les quatre vagues.
    ['star-multi', 'Star Multi 3D', 'starMulti', 'engineStarMulti', 'calcul', 20],
    // PRISMA 6ÈME SE COMPTE EN PORTAILS. Un niveau demande trois à six
    // calculs, et c'est le portail franchi qui est le travail fini : les
    // calculs vont au carnet comme les chiffres d'une opération posée, sans
    // faire avancer le compte (voir « rapporter » dans games/prisma.js). Trois
    // portails, c'est un chapitre entamé en une dizaine de minutes.
    ['prisma', 'PRISMA 6ème', 'prisma', 'enginePrisma', 'portail', 3],
    // LA TRAVERSÉE PIÉGÉE SE COMPTE EN PALIERS. Une berge atteinte, c'est une
    // rivière entière traversée sur la bonne règle ; trois paliers, c'est
    // trois règles différentes travaillées, en cinq minutes environ. Rien au
    // carnet — Rémy, remarque 115 : « Pas de carnet » (voir
    // games/traverseePiegee.js).
    ['traversee-piegee', 'La Traversée Piégée', 'traverseePiegee', 'engineTraverseePiegee', 'palier', 3],
    // MICRO-DÉFIS SE COMPTE EN MANCHES GAGNÉES. Une manche, c'est une épreuve
    // de cinq secondes réussie ; cinq, c'est une partie entamée, et le temps
    // de deux montées de tempo. Rien au carnet (remarque 115), et seules les
    // réussites remontent (voir games/microDefis.js).
    ['micro-defis', 'Micro-Défis', 'microDefis', 'engineMicroDefis', 'manche', 5],
    // BOMBER-MATH SE COMPTE EN STAGES. Un stage, c'est une arène entière
    // triée sur la bonne règle, portail franchi ; trois, c'est trois règles
    // travaillées et le premier boss, en cinq à huit minutes. Rien au carnet
    // (remarque 115), et seuls les stages réussis remontent (voir
    // games/bomberMath.js).
    ['bomber-math', 'Bomber-Math', 'bomberMath', 'engineBomberMath', 'stage', 3],
    // DIVI-BULLES SE COMPTE EN VAGUES. Une vague nettoyée, c'est chaque bulle
    // décomposée jusqu'à 1 (ou simplifiée jusqu'à l'irréductible) : une
    // dizaine de divisions justes. Trois, en quatre à six minutes. Rien au
    // carnet (remarque 115).
    ['divi-bulles', 'Divi-Bulles', 'diviBulles', 'engineDiviBulles', 'vague', 3],
    // BUBBLE MATH SE COMPTE EN ASSOCIATIONS. Chacune est une réponse juste
    // (7×8 et 56) ; douze, c'est une grille entamée en quatre minutes
    // environ. Rien au carnet, et seules les justes remontent.
    ['bubble-math', 'Bubble Math', 'bubbleMath', 'engineBubbleMath', 'association', 12],
    // ORBE-CANON SE COMPTE EN ÉCLATS. Un éclat, c'est trois billes ou plus
    // rapprochées parce qu'elles valent la même chose (en mode calcul) ;
    // douze, c'est un monde bien entamé, en trois minutes environ. Rien au
    // carnet (remarque 115), et seuls les éclats remontent.
    ['orbe-canon', 'Orbe-Canon', 'orbeCanon', 'engineOrbeCanon', 'éclat', 12],
    // SPRINT NUMÉRIQUE SE COMPTE EN COURSES. Une course, c'est un chrono de
    // 60 s, dix épreuves ou une distance courue jusqu'à la ligne : un travail
    // fini, jugé sur la justesse de ses calculs. Ses calculs vont au carnet
    // comme ceux de PRISMA, sans faire avancer le compte (voir
    // games/sprintNumerique.js).
    ['sprint-numerique', 'Sprint numérique', 'sprintNumerique', 'engineSprintNumerique', 'course', 1],
    // MICRO MATH SE COMPTE EN COURSES, comme le Sprint numérique : trois
    // tours, douze portiques, un verdict sur la justesse. Ses portiques vont
    // au carnet un par un, sans faire avancer le compte (voir
    // games/microMath.js).
    ['micro-math', 'Micro Math', 'microMath', 'engineMicroMath', 'course', 1],
    // LE LABYRINTHE DES CLÉS RUNIQUES SE COMPTE EN PORTES. Une porte, c'est
    // une clé calculée (ou forgée au chaudron) qui vaut son nombre ; six,
    // c'est l'initiation entière, en dix minutes environ. Rien au carnet.
    ['labyrinthe-runique', 'Le Labyrinthe des Clés Runiques', 'labyrintheRunique', 'engineLabyrintheRunique', 'porte', 6],
    // L'ALCHIMISTE DES FRACTIONS SE COMPTE EN POTIONS. Une potion, c'est un
    // trait doré atteint exactement, en deux ou trois versements additionnés
    // au dénominateur commun ; six, c'est un quart d'heure environ. Une
    // potion qui déborde se reprend (annuler, vider) : elle ne remonte qu'une
    // fois, réussie, et rien ne va au carnet.
    ['alchimiste-fractions', 'L\'Alchimiste des fractions', 'alchimisteFractions', 'engineAlchimisteFractions', 'potion', 6],
    // L'ASCENSEUR DES RELATIFS SE COMPTE EN CLÉS. Une clé, c'est un trajet
    // choisi (ou une arrivée prévue) qui tombe juste ; huit, c'est une dizaine
    // de minutes avec les trajets ratés qu'on recommence.
    ['ascenseur-relatifs', 'L\'Ascenseur des relatifs', 'ascenseurRelatifs', 'engineAscenseurRelatifs', 'clé', 8],
    // LA FORGE DES PROPORTIONS SE COMPTE EN COMMANDES. Une commande, c'est
    // un tableau entier — quatre à six cases, et la colonne de la commande
    // juste ; cinq, c'est un quart d'heure de proportionnalité. Ses cases
    // fausses vont au carnet, marquées partielles (voir games/forgeProportions.js).
    ['forge-proportions', 'La Forge des proportions', 'forgeProportions', 'engineForgeProportions', 'commande', 5],
    // LE MOT SECRET SE COMPTE EN CADENAS, trois par page : les dessins, les
    // calculs, le mot. Une page demande un quart d'heure ; comptée d'un bloc, le
    // direct aurait dit « 0 sur 1 » pendant tout ce temps (voir games/motSecret.js).
    ['mot-secret', 'Le mot secret', 'motSecret', 'engineMotSecret', 'cadenas', 3],
    // LES ÉNIGMES SUR FEUILLE SE COMPTENT EN ÉNIGMES : une feuille, un cadenas, une réponse. Ce qui s'écrit avant
    // est au crayon, et le logiciel ne prétend pas le juger (voir games/enigmeFeuille.js).
    ['enigme-feuille', 'Énigmes sur feuille', 'enigmeFeuille', 'engineEnigmeFeuille', 'énigme', 1],
    // LE STUDIO SCRATCH NE COMPTE QU'UN PROGRAMME : « J'ai fini » le rend. Rien à
    // corriger, rien à rater — l'élève programme ce qu'il veut (voir
    // games/studioScratch.js).
    ['studio-scratch', 'Le studio Scratch', 'studioScratch', 'engineStudioScratch', 'programme', 1],
    ['tetris', 'La Chute des Nombres', 'tetris', 'engineTetris'],
    ['crush', 'Math Crush', 'math_crush', 'engineMathCrush'],
    ['vault', 'Le Coffre-Fort', 'vault', 'engineVault'],
    ['galactic', 'Galactic : Tir aux Angles', 'galactic', 'engineGalactic'],
    ['samurai', 'Le Samouraï des Fractions', 'fractions_samurai', 'engineFracSamurai'],
    // ASTRO-SIMPLIF SE COMPTE EN FRACTIONS. Chaque astéroïde est une
    // question — simplifiée ou laissée passer, elle ne revient pas —, et la
    // mission en a exactement autant que l'étape en annonce, comme MultiKart.
    ['astro-simplif', 'Astro-Simplif', 'astroSimplif', 'engineAstroSimplif', 'fraction', 10],
    // NEUF LEÇONS DE TROIS RÉUSSITES : L'ÉCOLE ENTIÈRE. Rémy : « pour le
    // tableur il faut faire le parcours en entier ». L'étape s'arrêtait au
    // bout de huit réussites, c'est-à-dire au milieu de la troisième leçon sur
    // neuf : l'élève n'atteignait jamais les formules, qui sont pourtant le
    // sujet. Vingt-sept, c'est exactement ce que la neuvième leçon demande.
    ['tableur', 'L\'École du Tableur', 'spreadsheet', 'engineTableur', 'réussite', 27],
    ['ninja', 'Ninja des Nombres', 'ninja', 'engineNinja'],
    ['escadrille', 'Escadrille des Tables', 'escadrille', 'engineEscadrille'],
    ['nova', 'Nova', 'nova', 'engineNova'],
    ['demineur', 'Le Démineur', 'demineur', 'engineDemineur', 'grille', 3],
    ['colorier-nombres', 'Colorier par les nombres', 'colorierNombres',
        'engineColorierNombres', 'grille', 3],
    ['chantier', 'Le Chantier des Blocs', 'chantier', 'engineChantier', 'chantier', 4],
    ['motscaches', 'Mots Cachés Mathématiques', 'motsCaches', 'engineMotsCaches', 'mot', 12],
    ['anagrammes', 'Anagrammes du vocabulaire', 'anagrammes', 'engineAnagrammes', 'mot'],
    ['mots-croises', 'Mots croisés du vocabulaire', 'motsCroises', 'engineMotsCroises', 'mot', 12],
    // Le mot codé se compte en GRILLES : une partie, c'est un alphabet entier
    // retrouvé, et rien ne se valide avant.
    ['mot-code', 'Mot codé du vocabulaire', 'motCode', 'engineMotCode', 'grille', 3],
    // La pyramide se compte en PYRAMIDES : une partie, c'est un escalier
    // entier retrouvé, et rien ne se valide avant la dernière marche.
    ['pyramide', 'La Pyramide des mots', 'pyramide', 'enginePyramide', 'pyramide', 3],
    // Le mastermind se compte en CODES : une partie, c'est un code trouvé, et
    // rien ne se valide avant.
    ['mastermind', 'Mastermind', 'mastermind', 'engineMastermind', 'code', 3],
    ['pyramide-nombres', 'La Pyramide des nombres', 'pyramideNombres',
        'enginePyramideNombres', 'pyramide', 4],
    // Le tasuko se compte en GRILLES : une partie, c'est un découpage entier,
    // et rien ne se valide avant la dernière somme.
    ['tasuko', 'Tasuko — les sommes cachées', 'tasuko', 'engineTasuko', 'grille', 3],
    // Les serpents se comptent aussi en GRILLES : une partie, c'est une grille
    // entièrement remplie.
    ['serpents', 'Les Serpents (longueurs imposées)', 'serpents', 'engineSerpents', 'grille', 3],
    // Les croisés se comptent en CROIX : une partie, c'est une croix dont les
    // deux calculs tombent juste.
    ['croises', 'Les Croisés du Calcul', 'croises', 'engineCroises', 'croix', 4],
    // LES DÉFIS SE COMPTENT EN PARTIES GAGNÉES, pas en questions : une tour de
    // Brahma se finit ou ne se finit pas, et c'est le nombre de COUPS qui dit
    // la qualité — pas le nombre d'essais.
    //
    // UNE SEULE, ET C'EST DÉJÀ BEAUCOUP. Rémy : « par défaut, la tour de Hanoï,
    // grenouilles, parking sont en UNE seule fois dans le poly. » Chacun de ces
    // trois défis prend une PAGE ENTIÈRE sur la feuille (`proportions: 'plein'`
    // dans ui/printSheet.js) : en demander deux, c'était imprimer deux pages
    // pour une activité qui occupe déjà une fin d'heure. Et à l'écran, c'est le
    // même raisonnement — une tour de Hanoï résolue est un travail fini, pas la
    // moitié d'un exercice.
    ['tour-brahma', 'La Tour de Hanoï', 'tourBrahma', 'engineTourBrahma', 'tour', 1],
    ['grenouilles', 'Les Grenouilles', 'grenouilles', 'engineGrenouilles', 'échange', 1],
    ['parking', 'Le Parking', 'parking', 'engineParking', 'échange', 1],
    // UN CHAMP, UNE PARTIE. Chercher trois trèfles dans deux cents est un
    // travail fini : on ne découpe pas « un demi-champ ». C'est le même
    // raisonnement que la tour de Hanoï juste au-dessus.
    ['trefles', 'Le Trèfle à Quatre Feuilles', 'trefles', 'engineTrefles', 'champ', 1],
    // L'embouteillage se compte en PARKINGS : une partie, c'est une voiture
    // rouge sortie. Trois suffisent — le niveau monte tout seul entre chaque,
    // donc trois parties, ce sont déjà trois marches.
    ['embouteillage', 'L\'Embouteillage', 'embouteillage', 'engineEmbouteillage', 'parking', 3],
    // Le pousseur se compte en ENTREPÔTS rangés, et le niveau monte entre chaque.
    ['pousseur', 'Le Pousseur', 'pousseur', 'enginePousseur', 'entrepôt', 3],
    // LES PETITES AILES SE COMPTENT EN PARTIES, et plus en mondes.
    //
    // RÉMY : « pas besoin de 5/6 obligatoire c'est un jeu ».
    //
    // Six mondes comme unité, c'était six mondes À FRANCHIR — et le seuil de
    // réussite (70 %) en exigeait CINQ. On demandait donc de traverser presque
    // tout le jeu pour qu'une récréation compte comme faite. C'est un devoir
    // déguisé en jeu, et c'est l'inverse de ce qu'il a demandé le jour où les
    // nombres sont partis : « n'en fais pas un jeu mathématiques ».
    //
    // UNE PARTIE, comme la Tour de Hanoï, le Parking et la Pipopipette. Le
    // compteur des mondes ne disparaît pas pour autant : il est DANS le jeu,
    // sur son bandeau, où il est un but qu'on se donne et non une consigne
    // qu'on subit.
    ['petites-ailes', 'Les Petites Ailes', 'petitesAiles', 'enginePetitesAiles', 'partie', 1],
    // BUMPY SE COMPTE EN PARTIES, comme Les Petites Ailes et pour la même
    // raison : c'est une récréation. Rémy, sur l'autre : « pas besoin de 5/6
    // obligatoire c'est un jeu ». Exiger trois tableaux ferait d'une
    // récompense un devoir déguisé.
    ['bumpy', 'Mathy', 'bumpy', 'engineBumpy', 'partie', 1],
    // BOULDER DASH AUSSI, et pour la même raison. Rémy, 5 novembre : « et
    // j'adorai aussi boulder dash », puis « B — la partie ». Une partie, c'est
    // les trois tableaux ou les trois vies ; compter en tableaux ferait sortir
    // l'élève au premier, puisqu'un tableau se finit en une minute.
    ['boulder-dash', 'Boulder Math', 'boulderDash', 'engineBoulderDash', 'partie', 1],
    // Le hashi se compte en GRILLES : une partie, c'est une carte entière
    // reliée, et rien ne se valide avant.
    ['hashi', 'Hashi — les ponts', 'hashi', 'engineHashi', 'grille', 3],
    ['pipopipette', 'La Pipopipette (à deux)', 'jeuxDeux', 'enginePipopipette', 'partie', 1],
    ['puissance4', 'Puissance 4 (à deux)', 'jeuxDeux', 'enginePuissance4', 'partie', 1],
    ['sim', 'Le Sim (à deux)', 'jeuxDeux', 'engineSim', 'partie', 1],
    ['diviseurs', 'Le Chasseur de Diviseurs', 'diviseurs', 'engineDiviseurs'],
    ['arpenteurs', 'Les Arpenteurs (à deux)', 'arpenteurs', 'engineArpenteurs', 'parcelle', 12],
    ['ninja', 'Trancher et tirer', 'ninja', 'engineNinja'],
    ['dictee', 'Dictée de nombres', 'dictee', 'engineDictee'],
    ['redaction', 'Rédiger un raisonnement', 'redaction', 'engineRedaction', 'rédaction', 4],
    ['logigramme', 'Logigramme', 'logigramme', 'engineLogigramme', 'grille', 3],
    ['dominos', 'Dominos mathématiques', 'dominos', 'engineDominos', 'domino'],
    ['dix', 'Les Amis de Dix (paires)', 'dix', 'engineDix', 'paire', 24],
    ['pythagore-theoreme', 'Le Théorème de Pythagore', 'pythagore_theoreme', 'enginePythagoreTheoreme'],
    ['deuxmille', '2048 (doublements)', 'deuxmille', 'engineDeuxMille'],
    ['carre-magique', 'Le Carré Magique', 'carreMagique', 'engineCarreMagique', 'grille', 4],
    ['futoshiki', 'Futoshiki', 'futoshiki', 'engineFutoshiki', 'grille', 3],
    // L'enquête se compte en ENQUÊTES : une partie, c'est un plan entièrement
    // reconstitué PUIS le coupable nommé ; rien ne se valide avant.
    ['enquete', 'L\'Enquête', 'enquete', 'engineEnquete', 'enquête', 3],
    // La chute se compte en BRIQUES posées : une brique, une question.
    ['chute-decimaux', 'La Chute des Décimaux', 'chuteDecimaux', 'engineChuteDecimaux', 'brique', 10],
    ['hexagrille', 'L\'Hexagrille (1 à 9, sommes fléchées)', 'hexagrille', 'engineHexagrille', 'grille', 3],
    ['jezzball', 'JezzBall (conquête d\'aire)', 'jezzball', 'engineJezzBall'],
    ['canon', 'Le Canon des Compléments', 'canon', 'engineCanon'],
    ['skweek', 'Le Peintre (repeindre le sol)', 'skweek', 'engineSkweek'],
    ['priorites', 'Priorités : la réécriture', 'priorites', 'enginePriorites'],
    ['compte-est-bon', 'Le Compte est Bon', 'compteEstBon', 'engineCompteEstBon', 'tirage', 5],
    ['conversion', 'Le tableau de conversion', 'conversion', 'engineConversion'],
    ['poser-operation', 'Poser une opération', 'poserOperation', 'enginePoserOperation', 'opération', 6],
    ['slitherlink', 'Slitherlink (la boucle unique)', 'slitherlink', 'engineSlitherlink', 'grille', 3],
    ['tangram', 'Le Tangram (aires et pièces)', 'tangram', 'engineTangram', 'figure', 3],
    ['solides', 'Compter sur un solide', 'solides', 'engineSolides'],
    ['relier', 'Relier les points', 'relier', 'engineRelier', 'figure', 3],
    ['chemin-numerote', 'Le Chemin Numéroté', 'chemin', 'engineChemin', 'grille', 4],
    ['laby-nombres', 'Le Labyrinthe des Nombres', 'labyNombres', 'engineLabyNombres', 'grille', 4],
    ['bons-chemins', 'Les Bons Chemins (produits)', 'bonsChemins', 'engineBonsChemins', 'grille', 6],
    ['tableau-croise', 'Tableau à double entrée', 'tableauCroise', 'engineTableauCroise', 'tableau', 4],
    ['sans-croiser', 'Relier sans croiser', 'sansCroiser', 'engineSansCroiser', 'figure', 5],
    // UN SEUL ORGANIGRAMME, ET C'EST TOUT. Rémy : « ne fais qu'un seul
    // organigramme au complet. » Le compte naturel en donnait trois — et trois
    // fois LA MÊME carte : c'est une hiérarchie, elle ne se tire pas au sort.
    // La construire une fois demande onze étapes, dont quatre codages ; la
    // refaire à l'identique deux fois de plus n'apprend rien et fait passer
    // pour une punition ce qui est une leçon.
    ['quadrilateres', 'L\'organigramme des quadrilatères', 'quadrilateres', 'engineQuadrilateres', 'organigramme', 1],
    // TROIS CÔTÉS PAR TRIANGLE, ET DONC UNE « QUESTION » PAR TRIANGLE. Repérer
    // l'hypoténuse seule n'apprend rien : c'est l'enchaînement des trois — le
    // repère fixe, puis les deux qui dépendent de l'angle — qui fait la leçon.
    ['trigo-cotes', 'Trigonométrie : repérer les côtés', 'trigonometrie', 'engineTrigonometrie', 'triangle', 6],
    // UNE « QUESTION » EST UN NIVEAU ENTIER, c'est-à-dire une figure construite
    // du premier bloc au dernier. Trois par séance : écrire un programme de
    // construction et le débugger prend le temps qu'il prend, et découper en
    // « questions » plus petites ferait perdre ce qui s'apprend — l'ordre des
    // objets les uns par rapport aux autres.
    ['programme-construction', 'Le programme de construction', 'programmeConstruction', 'engineProgrammeConstruction', 'figure', 3],
    // UNE « QUESTION » EST UNE ÉQUATION RÉSOLUE, du premier geste au dernier.
    // Quatre par séance : chacune demande trois à cinq gestes réfléchis, et
    // découper en morceaux plus petits ferait perdre ce qui s'apprend — l'ORDRE
    // des gestes, qui est toute la difficulté du chapitre.
    ['balance', 'La Balance des équations', 'balance', 'engineBalance', 'équation', 4],
    // UNE « QUESTION » EST UNE FIGURE JUGÉE, et il en faut plusieurs : la
    // difficulté ne tient pas à une figure mais à la VARIÉTÉ des formes qu'on
    // apprend à refuser. Huit par séance — c'est le temps d'en voir passer des
    // deux familles sans que la série devienne une litanie.
    ['patrons', 'Le patron du cube', 'patrons', 'enginePatrons', 'figure', 8],
    // UNE « QUESTION » EST UN TERRAIN NETTOYÉ. Découper plus fin n'aurait aucun
    // sens : ce qui s'apprend est l'ORDRE de ramassage sur un terrain entier,
    // et un terrain à moitié fait ne dit rien de cet ordre. Trois par séance.
    ['serpent', 'Le Serpent Littéral', 'serpent', 'engineSerpent', 'terrain', 3],
    ['quadri-morph', 'Le quadrilatère qui se transforme', 'quadriMorph', 'engineQuadriMorph', 'propriété', 6],
    // LA RÉDACTION SE COMPTE EN DÉMONSTRATIONS. Une « question » y est la copie
    // entière — hypothèses, théorème, calcul — et rien ne se valide avant la
    // dernière ligne. Trois par séance : c'est long, et c'est le but.
    ['thales-redaction', 'Thalès : la rédaction', 'thalesRedaction', 'engineThalesRedaction', 'rédaction', 3],
    ['duel', 'Duel des Tables (à deux)', 'duel', 'engineDuel', 'échange', 40],
    ['ville', 'Le Plan de Ville', 'ville', 'engineVille', 'trajet', 6],
    ['course-vecteurs', 'Course de Vecteurs', 'courseVecteurs', 'engineCourseVecteurs', 'course', 3],
    ['pizza', 'La Pizzeria des Fractions', 'pizza', 'enginePizza', 'commande', 6],
    ['othello', 'Othello', 'plateau', 'engineOthello', 'partie', 1],
    ['dames', 'Jeu de Dames', 'plateau', 'engineDames', 'partie', 1],
    ['echecs', 'Échecs', 'plateau', 'engineEchecs', 'partie', 1],
    ['automate', 'L\'Automate (exécuter un programme)', 'automate', 'engineAutomate', 'programme', 6],
    ['problemes', 'Histoires en Pagaille', 'problemes', 'engineProblemes', 'problème', 6],
    ['proportion', 'Tableau de Proportionnalité', 'proportion', 'engineProportion', 'tableau', 6],
    ['virgule', 'La Virgule qui ne bouge pas', 'virgule', 'engineVirgule'],
    ['dedale', 'Les Dédales', 'dedale', 'engineDedale', 'dédale', 5],
    ['point-a-point', 'Le Point à Point', 'pointAPoint', 'enginePointAPoint', 'dessin', 3],
    ['poser-multiplication', 'Poser une multiplication', 'poserLongue', 'enginePoserMultiplication', 'opération', 5],
    ['poser-division', 'Poser une division', 'poserLongue', 'enginePoserDivision', 'opération', 5],
    // ── LES QUATRE JEUX DE CLASSE, DEPUIS LE CATALOGUE ────────────────────
    //
    // RÉMY : « j'aimerai bien avoir les jeux plateaux dispo/demo dans les
    // derniers jeux ». Ils ne vivaient que dans sa barre de pilotage — il
    // fallait ouvrir une classe, aller au direct, trouver l'onglet. Les voici
    // dans le catalogue, donc dans « Les derniers exercices », dans la
    // recherche, et posables dans un parcours ou dans le bac à sable.
    //
    // UNE PARTIE COMME UNITÉ, et non une question : on n'y répond pas à une
    // série, on y joue trois minutes. C'est la même décision que pour Bumpy et
    // Boulder Dash — « pas besoin de 5/6 obligatoire c'est un jeu ».
    // ── RELIER DEUX COLONNES ──────────────────────────────────────────────
    //
    // RÉMY : « J'aimerai bien un jeu où on relie 10² à 100, 10⁻³ à 0,001,
    // etc ». C'est l'exercice du cahier, et le dépôt n'avait rien pour : le
    // Memory cache ses cartes, et « Relier les points » est un point à point.
    //
    // UN TABLEAU ENTIER COMME UNITÉ, et non une paire : six paires reliées
    // font UNE question. Sinon un exercice de huit questions serait fini en
    // un tableau et demi, et l'élève n'aurait rien relu.
    ['apparier', 'Relier deux colonnes', 'apparier', 'engineApparier', 'tableau', 4],
    // ── RANGER SUR L'ÉCHELLE DES TAILLES ──────────────────────────────
    //
    // RÉMY : « j'aime le fait de ranger sur une échelle de taille. On donne
    // l'objet (en svg) sa valeur sous la forme de 10^... et on range. »
    //
    // LA VALEUR EST DONNÉE, et c'est le mot qui décide de tout : on ne
    // demande pas de deviner la taille d'un virus — ce serait de la culture
    // générale —, mais de LIRE un exposant et de le placer.
    //
    // UNE FRISE ENTIÈRE COMME UNITÉ, comme au reliage : cinq objets rangés
    // font UNE question, sinon l'exercice serait fini en une frise et demie.
    ['frise-puissances', 'Ranger sur l\u2019échelle des tailles', 'frisePuissances',
     'engineFrisePuissances', 'frise', 5],
    ['plateau-nombres', 'Le Plateau des Nombres (à plusieurs)', 'jeuxDeClasse',
     'engineLePlateauDesNombres', 'partie', 1],
    ['chat-perche', 'Le Chat Perché (consignes)', 'jeuxDeClasse',
     'engineLeChatPerche', 'partie', 1],
    ['la-ruee', 'La Ruée (ramasser les bons)', 'jeuxDeClasse',
     'engineLaRuee', 'partie', 1],
    ['pluie-nombres', 'La Pluie de Nombres (attraper les bons)', 'jeuxDeClasse',
     'engineLaPluieDesNombres', 'partie', 1]
];

legacy.forEach(([id, label, file, fn, unite, parDefaut]) => {
    registerActivity({
        id, label,
        // L'UNITÉ DE TRAVAIL, quand ce n'est pas « une question ». Voir
        // `unite` dans le registre : c'est la réponse à « est-ce qu'on a
        // répondu à une question quand on a relié deux cartes ? ».
        ...(unite ? { unite } : {}),
        ...(parDefaut ? { parDefaut } : {}),
        accepts: [],
        supports: { timed: true, autonomous: true, demo: true },
        legacyModule: `../../games/${file}.js`,
        legacyExport: fn,
        load: () => import(`../../games/${file}.js`)
    });
});

// --- CE QUI NE SE NOTE PAS --------------------------------------------------
//
// RÉMY : « comment juges-tu un exercice comme l'organigramme des quadrilatères
// en mode évaluation ? Ma question générale est : est-ce que tous les exercices
// sont vraiment évaluables ? »
//
// NON, ET C'EST MESURABLE. Une note compte des questions ratées ; une activité
// qui ne peut RIEN rater rend 20 à qui la traverse. MESURÉ en cherchant, dans
// chaque module, une tentative fausse qui ne soit pas marquée `partiel`
// (`tools/tmp/notable3.mjs`) : 28 exercices sur 172, que voici.
//
// CE N'EST PAS UN DÉFAUT DE CES ACTIVITÉS. Ce sont des CONSTRUCTIONS et des
// RÉFLEXIONS : l'organigramme se bâtit jusqu'à ce qu'il tienne, le pousseur se
// recommence, les mots croisés se remplissent. « Raté » n'y veut rien dire, et
// leur arracher une note donnerait précisément le 20 de participation qu'on
// cherche à éviter. Elles gardent tout leur sens en entraînement, et elles
// alimentent le bilan par compétence comme les autres.
//
// LA LISTE EST ICI, ET NULLE PART AILLEURS. Portée par chaque déclaration, elle
// serait illisible ; `tests/exercicesNotables.test.mjs` la redérive du code à
// chaque exécution, donc elle ne peut pas dériver en silence.
const SANS_NOTE = [
    'arpenteurs', 'balance', 'colorier-nombres', 'dedale', 'deuxmille', 'duel',
    'embouteillage', 'grenouilles', 'mot-code', 'mots-croises', 'motscaches',
    'boulder-dash', 'bumpy',
    'parking', 'petites-ailes', 'pipopipette', 'pousseur', 'programme-construction',
    'puissance4', 'pyramide', 'pyramide-nombres', 'quadrilateres', 'sans-croiser',
    'serpent', 'sim', 'tableau-croise', 'tasuko', 'tetris', 'tour-brahma',
    // LE CHAMP DE TRÈFLES EST UNE PAUSE : il n'y a rien à y rater. Cliquer
    // à côté ne compte pas une faute — c'est l'œil qui passe, pas une erreur
    // de mathématiques —, et le carnet d'erreurs n'en entend donc jamais
    // parler. Un exercice qui ne peut RIEN rater rendrait 20 à qui le
    // traverse : il se déclare ici au lieu de fausser une moyenne.
    'trefles',
    'trigo-cotes',
    // PRISMA 6ÈME NE SE NOTE PAS NON PLUS : un portail ne se rate pas. Chaque
    // fausse proposition est retirée, et l'on finit toujours par passer — en
    // « ratio », tout élève qui traverse aurait 20. Ses calculs, eux, sont
    // jugés un par un : ils vont au carnet et au bilan par compétence, avec la
    // réponse donnée, et un portail franchi après une faute n'est pas compté
    // « du premier coup ». C'est un casse-tête, comme le Pousseur.
    'prisma',
    // LA TRAVERSÉE PIÉGÉE NON PLUS : un palier ne se rate pas, il s'atteint ou
    // pas encore. Une chute fait rejouer, elle n'est pas une faute — et Rémy
    // ne veut rien au carnet. En « ratio », tout élève qui joue aurait 20.
    'traversee-piegee',
    // MICRO-DÉFIS NON PLUS, ET POUR LA MÊME RAISON : seules les manches
    // GAGNÉES remontent (rien au carnet, remarque 115), donc en « ratio »
    // tout élève qui joue aurait 20.
    'micro-defis',
    // BOMBER-MATH NON PLUS : un stage ne se rate pas, il se réussit ou pas
    // encore — une partie perdue fait rejouer une arène neuve. Rien au carnet
    // (remarque 115) ; en « ratio », tout élève qui joue aurait 20.
    'bomber-math',
    // DIVI-BULLES ET BUBBLE MATH NON PLUS : seules les vagues nettoyées et
    // les associations justes remontent (rien au carnet, remarque 115) ; en
    // « ratio », tout élève qui joue aurait 20.
    'divi-bulles', 'bubble-math',
    // ORBE-CANON NON PLUS : seuls les éclats remontent, rien au carnet ; en
    // « ratio », tout élève qui joue aurait 20.
    'orbe-canon',
    // SPRINT NUMÉRIQUE NON PLUS : une étape est UNE course, réussie ou à
    // rejouer ; noter 20 ou 0 n'en dirait pas plus que le verdict. Ses
    // calculs, eux, vont au carnet un par un.
    'sprint-numerique',
    // MICRO MATH NON PLUS, pour la même raison : une course réussie ou à
    // rejouer ; ses portiques vont au carnet un par un.
    'micro-math',
    // LE LABYRINTHE DES CLÉS RUNIQUES NON PLUS : une mauvaise clé est
    // refusée par la porte, on en essaie une autre ; seules les portes
    // ouvertes remontent.
    'labyrinthe-runique',
    // L'ALCHIMISTE DES FRACTIONS NON PLUS : une potion qui déborde se
    // reprend jusqu'au trait ; seules les potions réussies remontent, donc en
    // « ratio » tout élève qui joue aurait 20.
    'alchimiste-fractions',
    // L'ASCENSEUR DES RELATIFS NON PLUS : un trajet raté se recommence
    // jusqu'à la clé. Il va au carnet comme un PAS de la question (`partiel`),
    // et chaque question finit réussie — en « ratio », tout élève aurait 20.
    'ascenseur-relatifs',
    // LA FORGE DES PROPORTIONS NON PLUS : une case fausse s'explique et se
    // reprend, la commande finit toujours forgée ; seules les commandes
    // forgées font avancer l'étape. En « ratio », tout élève aurait 20.
    'forge-proportions',
    // LE STUDIO SCRATCH NON PLUS : on y crée, il n'y a pas de bonne réponse.
    'studio-scratch',
    // ── LES QUATRE JEUX DE CLASSE NE SE NOTENT PAS ────────────────────────
    //
    // Une partie n'est pas une série de questions. On y marque des points en
    // RENCONTRANT quelqu'un sur un nombre : le score dépend d'autant de ses
    // coéquipiers que de soi, et le compter comme une réussite personnelle
    // dans le bilan d'un élève serait faux.
    //
    // RÉMY A DÉJÀ TRANCHÉ LA MÊME QUESTION pour le défi de la classe, et la
    // notice le dit mot pour mot : « Pas de note. C'est un jeu de classe, et
    // il doit le rester. » Ils alimentent le bilan par compétence comme les
    // autres ; c'est la MOYENNE qu'ils ne faussent pas.
    'plateau-nombres', 'chat-perche', 'la-ruee', 'pluie-nombres'
];
SANS_NOTE.forEach(id => declarerSansNote(id));

// ET TROIS QUI DÉPENDENT DE LEUR RÉGLAGE. Les échecs, les dames et l'othello
// notent en « mat en un, mat en deux » : un coup faux est un coup faux, et le
// module le remonte comme tel. En « partie contre l'ordinateur » ou « à deux »,
// il n'y a pas de bonne réponse — il y a un vainqueur. C'est le même exercice,
// et il est notable ou non selon ce que le professeur a coché.
['othello', 'dames', 'echecs'].forEach(id =>
    declarerSansNote(id, (p) => p.mode === 'exercice'));


// LA MOSAÏQUE DES TRANSFORMATIONS — « quelle est l'image de la pièce 5 ? »
//
// RÉMY, photo de sa fiche à l'appui : « je sais que l'on a déjà un exercice sur
// les transformations mais tu pourrais refaire ce pavage et poser différentes
// questions et si l'élève se trompe, lui compter faux mais aussi montrer la
// transformation ».
//
// CE N'EST PAS LE MÊME EXERCICE QUE « LE PAVAGE » (`symetrie-element`), et il
// le dit lui-même. Là-bas on montre DEUX pièces et l'on demande par rapport à
// quoi elles sont symétriques ; ici on donne UNE pièce et UNE transformation,
// et l'on demande où elle tombe. La première question se résout en comparant
// deux dessins, la seconde oblige à suivre une figure de tête — c'est plus
// difficile, et c'est ce qu'un contrôle demande.
//
// UNE QUESTION EST UNE QUESTION : `unite: 'question'`, et pas une grille
// entière comme un Strimko. L'élève touche une pièce, et c'est fini.
registerActivity({
    id: 'pavage-image',
    unite: 'question',
    parDefaut: 6,
    label: 'La mosaïque des transformations',
    accepts: ['piece'],
    supports: { timed: true, autonomous: false, demo: true },
    params: [],
    load: () => import('./pavageImage.js')
});
