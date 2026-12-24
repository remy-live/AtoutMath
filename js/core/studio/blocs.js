// LE STUDIO SCRATCH — la liste des blocs, et rien d'autre.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 24 décembre : « J'aimerais que tu vérifies le studio scratch que tu
// ajoutes les fonctions qui n'y sont pas variables comprise pour que l'on ait
// presque comme le scratch d'origine et surtout qu'il n'y ait aucun bug et que
// l'on puisse bien serrer les blocs, il faut que ça ressemble très fort sans
// utiliser évidemment de bibliothèque externe. »
//
// L'atelier d'avant avait neuf blocs sur cent trente-deux. Chacun est ici UNE
// LIGNE : sa famille, sa forme, son texte, ses cases. L'écran en tire le dessin,
// la palette, les menus ; la machine (machine.js) en porte l'exécution sous le
// même nom, et une épreuve vérifie qu'il n'en manque aucun des deux côtés.
//
// LES TEXTES SONT CEUX DE SCRATCH EN FRANÇAIS, à la lettre : un élève qui passe
// d'ici à Scratch, ou au sujet du brevet, doit reconnaître ses blocs.
//
// UNE CASE s'écrit %NOM dans le texte, et se décrit dans `args` :
//   n  un nombre (ovale blanc)        s  un texte (ovale blanc)
//   b  une condition (hexagone vide)  k  une couleur
//   m  un menu où l'on peut aussi poser un bloc rond
//   f  un menu fermé, où l'on ne pose rien

/** Les familles, dans l'ordre de Scratch : [clé, nom, couleur, case, bord]. */
export const FAMILLES = [
    ['mouvement', 'Mouvement', '#4C97FF', '#4280D7', '#3373CC'],
    ['apparence', 'Apparence', '#9966FF', '#855CD6', '#774DCB'],
    ['son', 'Son', '#CF63CF', '#C94FC9', '#BD42BD'],
    ['evenements', 'Événements', '#FFBF00', '#E6AC00', '#CC9900'],
    ['controle', 'Contrôle', '#FFAB19', '#EC9C13', '#CF8B17'],
    ['capteurs', 'Capteurs', '#5CB1D6', '#47A8D1', '#2E8EB8'],
    ['operateurs', 'Opérateurs', '#59C059', '#46B946', '#389438'],
    ['variables', 'Variables', '#FF8C1A', '#FF8000', '#DB6E00'],
    ['listes', 'Listes', '#FF661A', '#FF5500', '#E64D00'],
    ['mesblocs', 'Mes blocs', '#FF6680', '#FF4D6A', '#FF3355'],
    ['stylo', 'Stylo', '#0FBD8C', '#0DA57A', '#0B8E69']
];
export const COULEUR = Object.fromEntries(FAMILLES.map(([k, , a, b, c]) => [k, { fond: a, case: b, bord: c }]));

// ── LES MENUS ────────────────────────────────────────────────────────────────
//
// Un menu est une liste de [valeur, texte], ou un nom de menu VIVANT que l'écran
// remplit avec le projet : les lutins, les costumes, les variables…
export const EFFETS = [['couleur', 'couleur'], ['luminosite', 'luminosité'], ['fantome', 'fantôme'], ['oeil', 'œil de poisson'], ['tourbillon', 'tourbillon'], ['pixel', 'pixelisation']];
export const TOUCHES = [['espace', 'espace'], ['haut', 'flèche haut'], ['bas', 'flèche bas'], ['droite', 'flèche droite'], ['gauche', 'flèche gauche'], ['toutes', 'n\'importe laquelle'],
    ...'abcdefghijklmnopqrstuvwxyz0123456789'.split('').map(c => [c, c])];
export const SONS = [['miaou', 'miaou'], ['pop', 'pop'], ['bip', 'bip'], ['cloche', 'cloche'], ['tambour', 'tambour'], ['gagne', 'gagné'], ['perdu', 'perdu']];
const PLAN = [['avant', 'avant'], ['arriere', 'arrière']], NUM_NOM = [['numero', 'numéro'], ['nom', 'nom']];
export const FONCTIONS = [['abs', 'valeur absolue'], ['plancher', 'plancher'], ['plafond', 'plafond'], ['racine', 'racine'], ['sin', 'sin'], ['cos', 'cos'], ['tan', 'tan'],
    ['asin', 'asin'], ['acos', 'acos'], ['atan', 'atan'], ['ln', 'ln'], ['log', 'log'], ['exp', 'e ^'], ['dix', '10 ^']];
const STYLO = [['couleur', 'couleur'], ['saturation', 'saturation'], ['luminosite', 'luminosité'], ['transparence', 'transparence']];
const DATES = [['annee', 'année'], ['mois', 'mois'], ['jour', 'jour'], ['semaine', 'jour de la semaine'], ['heure', 'heure'], ['minute', 'minute'], ['seconde', 'seconde']];
export const PROPRIETES = [['x', 'abscisse x'], ['y', 'ordonnée y'], ['dir', 'direction'], ['costume', 'costume n°'], ['nom', 'nom du costume'], ['taille', 'taille'], ['volume', 'volume'], ['fond', 'arrière-plan n°']];

// ── LES BLOCS ────────────────────────────────────────────────────────────────

/** op → { op, cat, forme, texte, args }. Formes : pile, chapeau, fin, c, cfin, e, rond, hexa. */
export const BLOCS = {};
/** Ce que montre la palette, famille par famille ; '-' sépare. */
export const PALETTE = {};
let famille = '';
const pour = (f) => { famille = f; PALETTE[f] = []; };
const b = (op, forme, texte, args = {}, plus = {}) => { BLOCS[op] = { op, cat: famille, forme, texte, args, ...plus }; if (!plus.cache) PALETTE[famille].push(op); };
const trait = () => PALETTE[famille].push('-');

pour('mouvement');
b('avancer', 'pile', 'avancer de %N pas', { N: ['n', 10] });
b('droite', 'pile', 'tourner ↻ de %N degrés', { N: ['n', 15] });
b('gauche', 'pile', 'tourner ↺ de %N degrés', { N: ['n', 15] });
trait();
b('allerA', 'pile', 'aller à %OU', { OU: ['m', '_hasard', 'lieux'] });
b('allerXY', 'pile', 'aller à x: %X y: %Y', { X: ['n', 0], Y: ['n', 0] });
b('glisserA', 'pile', 'glisser en %S secondes à %OU', { S: ['n', 1], OU: ['m', '_hasard', 'lieux'] });
b('glisserXY', 'pile', 'glisser en %S secondes à x: %X y: %Y', { S: ['n', 1], X: ['n', 0], Y: ['n', 0] });
trait();
b('orienter', 'pile', 's\'orienter à %N', { N: ['n', 90, 'cadran'] });
b('orienterVers', 'pile', 's\'orienter vers %QUI', { QUI: ['m', '_souris', 'cibles'] });
trait();
b('ajX', 'pile', 'ajouter %N à x', { N: ['n', 10] });
b('metX', 'pile', 'mettre x à %N', { N: ['n', 0] });
b('ajY', 'pile', 'ajouter %N à y', { N: ['n', 10] });
b('metY', 'pile', 'mettre y à %N', { N: ['n', 0] });
trait();
b('rebondir', 'pile', 'rebondir si le bord est atteint');
b('sensRotation', 'pile', 'fixer le sens de rotation %S', { S: ['f', 'gd', [['gd', 'gauche-droite'], ['non', 'ne pas tourner'], ['tour', 'complètement']]] });
trait();
b('x', 'rond', 'abscisse x', {}, { temoin: 1 });
b('y', 'rond', 'ordonnée y', {}, { temoin: 1 });
b('direction', 'rond', 'direction', {}, { temoin: 1 });

pour('apparence');
b('direSec', 'pile', 'dire %T pendant %S secondes', { T: ['s', 'Bonjour !'], S: ['n', 2] });
b('dire', 'pile', 'dire %T', { T: ['s', 'Bonjour !'] });
b('penserSec', 'pile', 'penser à %T pendant %S secondes', { T: ['s', 'Hmm…'], S: ['n', 2] });
b('penser', 'pile', 'penser à %T', { T: ['s', 'Hmm…'] });
trait();
b('costume', 'pile', 'basculer sur le costume %C', { C: ['m', '', 'costumes'] });
b('costumeSuivant', 'pile', 'costume suivant');
b('fond', 'pile', 'basculer sur l\'arrière-plan %F', { F: ['m', '', 'fonds'] });
b('fondSuivant', 'pile', 'arrière-plan suivant');
trait();
b('ajTaille', 'pile', 'ajouter %N à la taille', { N: ['n', 10] });
b('metTaille', 'pile', 'mettre la taille à %N % de la taille initiale', { N: ['n', 100] });
trait();
b('ajEffet', 'pile', 'ajouter %N à l\'effet %E', { N: ['n', 25], E: ['f', 'couleur', EFFETS] });
b('metEffet', 'pile', 'mettre l\'effet %E à %N', { E: ['f', 'couleur', EFFETS], N: ['n', 0] });
b('sansEffets', 'pile', 'annuler les effets graphiques');
trait();
b('montrer', 'pile', 'montrer');
b('cacher', 'pile', 'cacher');
trait();
b('plan', 'pile', 'aller à l\'%P plan', { P: ['f', 'avant', PLAN] });
b('couches', 'pile', 'déplacer de %N plans vers l\'%P', { N: ['n', 1], P: ['f', 'avant', PLAN] });
trait();
b('costumeNo', 'rond', '%Q du costume', { Q: ['f', 'numero', NUM_NOM] }, { temoin: 1 });
b('fondNo', 'rond', '%Q de l\'arrière-plan', { Q: ['f', 'numero', NUM_NOM] }, { temoin: 1 });
b('taille', 'rond', 'taille', {}, { temoin: 1 });

pour('son');
b('jouerJusque', 'pile', 'jouer le son %S jusqu\'au bout', { S: ['m', 'miaou', SONS] });
b('jouer', 'pile', 'jouer le son %S', { S: ['m', 'miaou', SONS] });
b('arreterSons', 'pile', 'arrêter tous les sons');
trait();
b('ajSon', 'pile', 'ajouter %N à l\'effet %E', { N: ['n', 10], E: ['f', 'hauteur', [['hauteur', 'hauteur'], ['balance', 'balance gauche/droite']]] });
b('metSon', 'pile', 'mettre l\'effet %E à %N', { E: ['f', 'hauteur', [['hauteur', 'hauteur'], ['balance', 'balance gauche/droite']]], N: ['n', 100] });
b('sansSon', 'pile', 'annuler tous les effets sonores');
trait();
b('ajVolume', 'pile', 'ajouter %N au volume', { N: ['n', -10] });
b('metVolume', 'pile', 'mettre le volume à %N %', { N: ['n', 100] });
b('volume', 'rond', 'volume', {}, { temoin: 1 });

pour('evenements');
b('drapeau', 'chapeau', 'quand ⚑ est cliqué');
b('quandTouche', 'chapeau', 'quand la touche %T est pressée', { T: ['f', 'espace', TOUCHES] });
b('quandClic', 'chapeau', 'quand ce sprite est cliqué');
b('quandFond', 'chapeau', 'quand l\'arrière-plan bascule sur %F', { F: ['f', '', 'fonds'] });
trait();
b('quandPlus', 'chapeau', 'quand le %Q > %N', { Q: ['f', 'chrono', [['chrono', 'chronomètre']]], N: ['n', 10] });
trait();
b('recevoir', 'chapeau', 'quand je reçois %M', { M: ['f', '', 'messages'] });
b('envoyer', 'pile', 'envoyer à tous %M', { M: ['m', '', 'messages'] });
b('envoyerAttendre', 'pile', 'envoyer à tous %M et attendre', { M: ['m', '', 'messages'] });

pour('controle');
b('attendre', 'pile', 'attendre %S secondes', { S: ['n', 1] });
trait();
b('repeter', 'c', 'répéter %N fois', { N: ['n', 10] }, { boucle: 1 });
b('indefiniment', 'cfin', 'répéter indéfiniment', {}, { boucle: 1 });
trait();
b('si', 'c', 'si %C alors', { C: ['b'] });
b('sinon', 'e', 'si %C alors', { C: ['b'] }, { texte2: 'sinon' });
b('attendreQue', 'pile', 'attendre jusqu\'à ce que %C', { C: ['b'] });
b('jusqua', 'c', 'répéter jusqu\'à ce que %C', { C: ['b'] }, { boucle: 1 });
trait();
b('stop', 'fin', 'stop %Q', { Q: ['f', 'tout', [['tout', 'tout'], ['script', 'ce script'], ['autres', 'autres scripts dans sprite']]] });
trait();
b('quandClone', 'chapeau', 'quand je commence comme un clone');
b('cloner', 'pile', 'créer un clone de %QUI', { QUI: ['m', '_moi', 'clonables'] });
b('supprimerClone', 'fin', 'supprimer ce clone');

pour('capteurs');
b('toucheObjet', 'hexa', 'touche le %QUI ?', { QUI: ['m', '_souris', 'touchables'] });
b('toucheCouleur', 'hexa', 'couleur %C touchée ?', { C: ['k', '#e4483a'] });
b('couleurSurCouleur', 'hexa', 'couleur %C touche %D ?', { C: ['k', '#2f9e5b'], D: ['k', '#e4483a'] });
b('distance', 'rond', 'distance de %QUI', { QUI: ['m', '_souris', 'cibles'] });
trait();
b('demander', 'pile', 'demander %T et attendre', { T: ['s', 'Quel est ton nom ?'] });
b('reponse', 'rond', 'réponse', {}, { temoin: 1 });
trait();
b('touchePressee', 'hexa', 'touche %T pressée ?', { T: ['m', 'espace', TOUCHES] });
b('sourisPressee', 'hexa', 'souris pressée ?');
b('sourisX', 'rond', 'souris x');
b('sourisY', 'rond', 'souris y');
trait();
b('glissable', 'pile', 'mettre mode de glissement à %S', { S: ['f', 'oui', [['oui', 'glissable'], ['non', 'non glissable']]] });
trait();
b('chrono', 'rond', 'chronomètre', {}, { temoin: 1 });
b('razChrono', 'pile', 'réinitialiser le chronomètre');
trait();
b('proprieteDe', 'rond', '%P de %QUI', { P: ['f', 'x', 'proprietes'], QUI: ['m', '', 'objets'] });
trait();
b('date', 'rond', '%Q actuelle', { Q: ['f', 'annee', DATES] }, { temoin: 1 });
b('jours2000', 'rond', 'jours depuis 2000');
b('utilisateur', 'rond', 'nom d\'utilisateur', {}, { temoin: 1 });

pour('operateurs');
b('plus', 'rond', '%A + %B', { A: ['n', ''], B: ['n', ''] });
b('moins', 'rond', '%A - %B', { A: ['n', ''], B: ['n', ''] });
b('fois', 'rond', '%A * %B', { A: ['n', ''], B: ['n', ''] });
b('divise', 'rond', '%A / %B', { A: ['n', ''], B: ['n', ''] });
trait();
b('hasard', 'rond', 'nombre aléatoire entre %A et %B', { A: ['n', 1], B: ['n', 10] });
trait();
b('superieur', 'hexa', '%A > %B', { A: ['s', ''], B: ['s', 50] });
b('inferieur', 'hexa', '%A < %B', { A: ['s', ''], B: ['s', 50] });
b('egal', 'hexa', '%A = %B', { A: ['s', ''], B: ['s', 50] });
trait();
b('et', 'hexa', '%A et %B', { A: ['b'], B: ['b'] });
b('ou', 'hexa', '%A ou %B', { A: ['b'], B: ['b'] });
b('non', 'hexa', 'non %A', { A: ['b'] });
trait();
b('regrouper', 'rond', 'regrouper %A et %B', { A: ['s', 'pomme '], B: ['s', 'banane'] });
b('lettre', 'rond', 'lettre %N de %T', { N: ['n', 1], T: ['s', 'pomme'] });
b('longueur', 'rond', 'longueur de %T', { T: ['s', 'pomme'] });
b('contient', 'hexa', '%A contient %B ?', { A: ['s', 'pomme'], B: ['s', 'p'] });
trait();
b('modulo', 'rond', '%A modulo %B', { A: ['n', ''], B: ['n', ''] });
b('arrondi', 'rond', 'arrondi de %N', { N: ['n', ''] });
b('fonction', 'rond', '%F de %N', { F: ['f', 'racine', FONCTIONS], N: ['n', ''] });

pour('variables');
b('variable', 'rond', '%V', { V: ['v', ''] }, { cache: 1, temoin: 1 });
b('metVar', 'pile', 'mettre %V à %N', { V: ['f', '', 'variables'], N: ['s', 0] });
b('ajVar', 'pile', 'ajouter %N à %V', { N: ['n', 1], V: ['f', '', 'variables'] });
b('montreVar', 'pile', 'montrer la variable %V', { V: ['f', '', 'variables'] });
b('cacheVar', 'pile', 'cacher la variable %V', { V: ['f', '', 'variables'] });

pour('listes');
b('liste', 'rond', '%L', { L: ['v', ''] }, { cache: 1, temoin: 1 });
b('ajListe', 'pile', 'ajouter %T à %L', { T: ['s', 'chose'], L: ['f', '', 'listes'] });
trait();
b('supListe', 'pile', 'supprimer l\'élément %N de %L', { N: ['n', 1], L: ['f', '', 'listes'] });
b('videListe', 'pile', 'supprimer tous les éléments de la liste %L', { L: ['f', '', 'listes'] });
b('insListe', 'pile', 'insérer %T en position %N de %L', { T: ['s', 'chose'], N: ['n', 1], L: ['f', '', 'listes'] });
b('remListe', 'pile', 'remplacer l\'élément %N de la liste %L par %T', { N: ['n', 1], L: ['f', '', 'listes'], T: ['s', 'chose'] });
trait();
b('element', 'rond', 'élément %N de %L', { N: ['n', 1], L: ['f', '', 'listes'] });
b('position', 'rond', 'position de %T dans %L', { T: ['s', 'chose'], L: ['f', '', 'listes'] });
b('longListe', 'rond', 'longueur de %L', { L: ['f', '', 'listes'] });
b('contListe', 'hexa', '%L contient %T ?', { L: ['f', '', 'listes'], T: ['s', 'chose'] });
trait();
b('montreListe', 'pile', 'montrer la liste %L', { L: ['f', '', 'listes'] });
b('cacheListe', 'pile', 'cacher la liste %L', { L: ['f', '', 'listes'] });

// « MES BLOCS » N'A PAS DE TEXTE À LUI : c'est l'élève qui l'écrit. `definition`
// et `appel` portent leur signature (voir projet.js) ; `param` et `paramB` sont
// les ronds et les hexagones qu'on tire de la définition.
pour('mesblocs');
b('definition', 'definir', 'définir', {}, { cache: 1 });
b('appel', 'pile', '', {}, { cache: 1 });
b('param', 'rond', '%V', { V: ['v', ''] }, { cache: 1 });
b('paramB', 'hexa', '%V', { V: ['v', ''] }, { cache: 1 });

pour('stylo');
b('effacerTout', 'pile', 'effacer tout');
b('estampiller', 'pile', 'estampiller');
b('styloBas', 'pile', 'stylo en position d\'écriture');
b('styloHaut', 'pile', 'relever le stylo');
b('styloCouleur', 'pile', 'mettre la couleur du stylo à %C', { C: ['k', '#2f6fd0'] });
b('ajStylo', 'pile', 'ajouter %N à la %Q du stylo', { N: ['n', 10], Q: ['f', 'couleur', STYLO] });
b('metStylo', 'pile', 'mettre la %Q du stylo à %N', { Q: ['f', 'couleur', STYLO], N: ['n', 50] });
b('ajTailleStylo', 'pile', 'ajouter %N à la taille du stylo', { N: ['n', 1] });
b('metTailleStylo', 'pile', 'mettre la taille du stylo à %N', { N: ['n', 1] });

/** Les morceaux d'un texte : des mots et des cases, dans l'ordre. */
export const morceaux = (texte) => texte.split(/(%[A-Z]+)(?=\s|$|[^A-Za-z])/).filter(x => x !== '').map(x => (/^%[A-Z]+$/.test(x) ? { case: x.slice(1) } : { mot: x.trim() })).filter(x => x.case || x.mot);

export const estReponse = (op) => ['rond', 'hexa'].includes(BLOCS[op].forme);
export const estChapeau = (op) => ['chapeau', 'definir'].includes(BLOCS[op].forme);
export const estFin = (op) => ['fin', 'cfin'].includes(BLOCS[op].forme);
export const aUneBouche = (op) => ['c', 'cfin', 'e'].includes(BLOCS[op].forme);
