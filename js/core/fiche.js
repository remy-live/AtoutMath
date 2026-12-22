// LA MISE EN PAGE D'UNE FICHE DE QUESTIONS — sans DOM, sans PDF.
//
// Un exercice de l'application se joue en tapant une réponse ; sur papier, il
// devient une liste numérotée avec une ligne de pointillés. Ce module calcule
// OÙ va chaque question sur la feuille : découpage des lignes trop longues,
// remplissage des colonnes, passage à la page suivante.
//
// Il est séparé de l'affichage pour une raison précise : l'aperçu à l'écran et
// le PDF téléchargé doivent tomber au même endroit, au millimètre. En laissant
// chacun calculer ses propres retours à la ligne, on obtient deux mises en page
// voisines mais différentes — et c'est toujours l'imprimé, celui qu'on ne
// revoit pas avant de l'avoir distribué, qui déborde. Ici, le découpage est
// fait UNE fois ; l'aperçu et le PDF reçoivent les mêmes lignes déjà coupées.
//
// La largeur du texte est mesurée par une fonction fournie de l'extérieur
// (canvas côté navigateur, table fixe dans les tests) : c'est la seule chose
// que ce module ne sait pas faire seul.

/** Millimètres. A4 portrait : une fiche de questions se lit en hauteur. */
export const A4 = { w: 210, h: 297, marge: 14, enteteH: 21, piedH: 8 };

/**
 * A4 PAYSAGE. Ce n'est pas un caprice de présentation : quarante calculs
 * courts en quatre colonnes tiennent sur une page couchée là où il en faut
 * deux debout, et une rangée de quatre mathdokus n'existe qu'en paysage. Les
 * marges y sont un peu plus serrées — une feuille couchée a plus de largeur à
 * offrir qu'à gâcher.
 */
export const A4_PAYSAGE = { w: 297, h: 210, marge: 12, enteteH: 19, piedH: 7 };

/** La géométrie de page demandée. Tout le reste s'en déduit. */
export function pageDe(orientation) {
    return { ...(orientation === 'paysage' ? A4_PAYSAGE : A4) };
}

/**
 * L'énoncé tel qu'il s'imprime, et le TROU où l'on écrit.
 *
 * À l'écran, « 7 + 2 = ? » désigne la case à remplir. Sur le papier, le point
 * d'interrogation ne désigne plus rien : la place à remplir, ce sont les
 * pointillés ou le champ juste derrière. « 7 + 2 = » se termine sur le signe
 * égal, comme dans tous les cahiers.
 *
 * Mais un « ? » n'est pas toujours en bout de ligne. « 82 041 = 80 000 + ? +
 * 40 + 1 » a son trou AU MILIEU : c'est là qu'on écrit, et une ligne de
 * pointillés au bout de la question ne veut alors plus rien dire. On remplace
 * donc ces marques — « ? », « … », « ... » — par une VRAIE place, large de la
 * réponse attendue. La mise en page la retrouve ensuite (c'est le seul endroit
 * où l'on trouve trois espaces d'affilée) pour y poser le trait à remplir et,
 * si le professeur le demande, le champ du PDF.
 *
 * Le « ? » final d'une vraie question — « Combien de billes reste-t-il ? » —
 * n'est évidemment pas un trou : on n'y touche pas.
 */
export const TROU_MIN = 3;

export function texteImprime(texte, reponse, largeurTrou = 0) {
    // Le « ? » qui suit un « = » EN FIN D'ÉNONCÉ disparaît : la place à
    // remplir, ce sont les pointillés juste après. Mais « 82 041 = ? + 40 »
    // n'est pas de ceux-là — son « ? » est un trou au milieu, et l'effacer
    // laissait un « = + 40 » qui ne veut rien dire. D'où l'ancrage en fin.
    let t = String(texte ?? '').replace(/([=\u2248])\s*\?\s*$/, '$1');
    // Assez large pour la réponse, et jamais moins que la marque remplacée.
    // Trois caractères de plus que la réponse attendue : un élève de sixième
    // n'écrit pas au millimètre, et un « 7 000 » posé dans la largeur exacte
    // de « 7 000 » déborde sur le signe d'après.
    // SAUF QUAND L'EXERCICE DIT LA LARGEUR (`meta.trouPapier`) : une question
    // à DEUX trous n'a qu'une réponse pour les deux, et la réponse entière —
    // « 1,34 × 10² × 10⁵ = 1,34 × 10⁷ » — faisait deux trous de trente
    // caractères là où l'on n'écrit que « 1,34 ». Regardé sur la fiche.
    const large = largeurTrou > 0 ? Math.max(TROU_MIN + 2, Math.round(largeurTrou))
        : Math.max(TROU_MIN + 2, String(reponse ?? '').length + 3);
    // LE TROU NE TOUCHE PAS LES SIGNES QUI L'ENTOURENT.
    //
    // « 8 + ? = 10 » devenait « 8 +.........= 10 » : la mise en page prend
    // toute suite de trois espaces pour un trou, y compris les espaces de
    // ponctuation qui bordent le « ? ». Les pointillés partaient donc du « + »
    // et venaient buter contre le « = ». On borde le trou d'espaces INSÉCABLES,
    // que le repérage ne ramasse pas : « 8 + ......... = 10 ».
    const trou = `\u00A0${' '.repeat(large)}\u00A0`;
    // Un trou peut aussi FINIR l'énoncé — « 7 677 = 7 000 + 600 + 70 + ? ».
    // Ce qui distingue ce « ? » de celui d'une vraie question, c'est ce qui le
    // précède : un opérateur, jamais un mot.
    //
    // ET IL DOIT SURVIVRE AU ROGNAGE. Le nettoyage de fin de ligne, juste
    // dessous, emportait le trou qu'on venait de poser : « 5 053 = 5 000 + 50
    // + ? » ressortait « 5 053 = 5 000 + 50 + », sans nulle part où écrire, et
    // le corrigé y accolait « = 3 » derrière un signe plus orphelin.
    let trouFinal = false;
    t = t.replace(/([+\-\u2212\u00D7\u00F7*/])(\s*)\?\s*$/, (m, op) => {
        trouFinal = true;
        return op + trou;
    });
    // UN POINT D'INTERROGATION DE PHRASE N'EST PAS UN TROU.
    //
    // « Quelle est sa vitesse moyenne ? Réponds en km/h. » sortait « … vitesse
    // moyenne ......... Réponds en km/h. » : la question avait disparu, et l'élève
    // lisait un blanc au milieu d'une phrase. Ce qui fait d'un « ? » un trou,
    // c'est son VOISINAGE — un opérateur ou un signe d'égalité à côté, comme
    // dans « 8 + ? = 10 » —, jamais un mot. Les points de suspension et les
    // suites de points, eux, ne servent qu'à cela : ils restent des trous.
    //
    // UNE SUITE DE POINTS EST UN SEUL TROU, PAS UN PAR POINT.
    //
    // RÉMY, capture de la fiche à l'appui : « tu vois que la présentation à
    // l'impression est curieuse ». Elle l'était : « 22 ……… 22 » sortait avec
    // TROIS petites lignes pointillées au lieu d'une, parce que le motif
    // remplaçait chaque « … » séparément et que la mise en page dessine un
    // trou par suite d'espaces. L'élève lit alors trois choses à écrire là où
    // on en demande une. Quatre générateurs écrivaient leurs trous ainsi
    // (durées, conversions, notation, valeur absolue) : c'est le motif qu'il
    // fallait corriger, pas les quatre.
    //
    // ET UN TROU PEUT FINIR L'ÉNONCÉ.
    //
    // « Encadre à l'unité : … < 8,8 < … » laissait le DERNIER « … » tel quel,
    // imprimé en toutes lettres : le motif exigeait quelque chose derrière
    // (« (?=\s*\S) »), et il n'y a rien derrière une fin de ligne. On voyait
    // donc, sur la feuille, deux lignes à remplir puis trois points de
    // suspension. Mêmes victimes : « Note la figure ci-dessus : …… »,
    // « 7/10 = … ». Le drapeau `trouFinal` existe justement pour que le
    // rognage de fin de ligne ne reprenne pas ce qu'on vient de poser.
    // LA FIN D'ABORD, ET L'ORDRE EST TOUTE LA CORRECTION.
    //
    // Écrites dans l'autre sens, les deux règles se marchaient dessus : sur
    // « … < 8,8 < ……… », le « + » gourmand prenait les trois points finaux,
    // la vue avant « (?=\s*\S) » échouait en fin de ligne, le moteur revenait
    // d'un cran et acceptait « …… » SUIVI d'un « … » — qui compte comme un
    // caractère non blanc. La règle du milieu posait donc un trou, et celle
    // de la fin en posait un SECOND juste derrière. Mesuré dans l'aperçu :
    // trois pointillés sur une ligne qui en demande deux.
    //
    // En traitant la fin d'abord, il ne reste plus de points à la fin quand
    // la règle du milieu passe, et elle ne peut plus rien couper en deux.
    t = t.replace(/(?:\u2026|\.{2,})+\s*$/, () => { trouFinal = true; return trou; });
    t = t.replace(/(?:\u2026|\.{2,})+(?=\s*\S)/g, trou);
    t = t.replace(/\?(?=\s*\S)/g, (m, i) => {
        const avant = t.slice(0, i).replace(/[\s\u00A0]+$/, '').slice(-1);
        const apres = t.slice(i + 1).replace(/^[\s\u00A0]+/, '').slice(0, 1);
        const signe = /[=+\-\u2212\u00D7\u00F7*/\u2248<>]/;
        return (signe.test(avant) || signe.test(apres)) ? trou : '?';
    });
    return trouFinal ? t : t.replace(/[\s\u00A0]+$/, '');
}

/**
 * CE QUI S'ÉCRIT EN COLONNE — le motif, écrit une seule fois.
 *
 * Rémy, sur l'égalité à compléter : « après le = tu écris …/9, mais pas en
 * colonne : il faut l'écrire en colonne ».
 *
 * Le motif ne connaissait que « chiffre / chiffre ». Or dans un exercice à
 * TROU, un des deux étages est justement absent : « ?/9 » n'a pas de chiffre
 * au numérateur, donc rien ne se déclenchait, et la fraction s'imprimait en
 * ligne — dans le seul exercice où elle DOIT être en colonne, puisqu'on
 * demande à l'élève d'écrire l'étage manquant.
 *
 * Un étage est donc soit un nombre, soit un trou : « ? », « … », ou « ... ».
 *
 * ET AUSSI UN TROU DÉJÀ PERCÉ. Rémy, sur la même fiche : « la fraction avec
 * les pointillés n'est pas en colonne. » `texteImprime` passe AVANT la mise en
 * page et remplace le « ? » par une largeur d'espaces bordée d'insécables — si
 * bien que l'étage n'était plus ni un chiffre ni un « ? », et que la seule
 * fraction qui DOIT s'écrire en colonne, celle où l'élève écrit, redescendait
 * en ligne. On reconnaît donc aussi cette forme-là, qui ne peut appartenir
 * qu'à un trou : les insécables la bordent exprès.
 */
const TROU_PERCE = '\\u00A0 {3,}\\u00A0';
// ET DEUX FORMES QUE L'ÉCRAN SAVAIT DÉJÀ, ET LE PAPIER NON (vu le 15 décembre,
// sur les premières feuilles des « trous du collège ») :
//   · UN NOMBRE PAR TRANCHES : « 1/10 000 » s'imprimait « 1 sur 10 », puis
//     « 000 » à côté — une échelle fausse de mille fois, la faute que l'écran
//     avait payée le 30 novembre (`BAS` dans core/maths/fractionColonne.js) ;
//   · UN RELATIF ENTRE PARENTHÈSES : « (−50)/(−5) » restait à plat. L'étage
//     s'imprime SANS ses parenthèses, comme au tableau (`morceauxLigne`).
const TRANCHES = '\\d{1,3}(?:[ \\u00A0\\u202F]\\d{3})+(?!\\d)';
// ET TOUT GROUPE ENTRE PARENTHÈSES, comme à l'écran (`GROUPE` dans
// core/maths/fractionColonne.js) : « (3x + 3)/(2x − 12) = 0 », l'équation
// quotient nul de Seconde, restait à plat sur la feuille.
const RELATIF = '\\([^()/]{1,40}\\)';
const ETAGE = `(?:${TRANCHES}|\\d+|${RELATIF}|\\?|\\u2026|\\.\\.\\.|${TROU_PERCE})`;
/** Cet étage-là est-il le trou où l'élève écrit ? */
export const etageEstUnTrou = (t) => /^(?:\?|\u2026|\.\.\.|\u00A0 {3,}\u00A0)$/.test(String(t ?? ''));
export const RE_FRACTION = () => new RegExp(`(${ETAGE})\\s*\\/\\s*(${ETAGE})`, 'g');

/**
 * MESURER UNE FRACTION TELLE QU'ELLE S'IMPRIME.
 *
 * « 5/11 » écrit en colonne n'occupe que la largeur de « 11 » : le trait, le
 * numérateur et le dénominateur se superposent. Mesurer la chaîne telle quelle
 * la croyait deux fois trop large — et l'énoncé passait à la ligne pour rien,
 * la seconde fraction venant se poser sous la première.
 */
export function mesureurFractions(mesurer) {
    return (texte, taille) => mesurer(
        String(texte).replace(RE_FRACTION(),
            (m, a, b) => ' ' + (a.length >= b.length ? a : b) + ' '),
        taille);
}

/**
 * CE TEXTE-CI porte-t-il vraiment une fraction ?
 *
 * Le générateur déclare `fractions: true` dès qu'il PEUT en produire — et les
 * problèmes en produisent une fois sur dix. La fiche prenait la déclaration
 * pour argent comptant et réservait à CHAQUE question la hauteur d'une fraction
 * empilée : dix-neuf énoncés sur vingt descendaient d'un demi-interligne sous
 * leur numéro, pour une fraction qui n'y était pas. C'est le décalage que Rémy
 * a vu sur la feuille de problèmes.
 */
/**
 * LE PAS ENTRE DEUX LIGNES D'UNE MÊME CELLULE.
 *
 * Une fraction en colonne occupe presque deux lignes : numérateur, trait,
 * dénominateur. Tant qu'un énoncé tenait sur UNE ligne, cela se réglait en
 * descendant la cellule entière (`supp`). Depuis que les problèmes de
 * fractions passent leur question à la ligne (Rémy : « Écris la question à la
 * ligne »), il y a DEUX lignes — et le dénominateur de la première venait se
 * poser sur le texte de la seconde.
 *
 * Le pas vaut donc une ligne et demie quand la cellule porte des fractions.
 * Les trois lecteurs de `lignes` — la mise en page, l'aperçu et le PDF —
 * passent par ici : c'est la seule façon qu'ils ne divergent pas.
 */
export const pasDeLigne = (o, fractions) => o.interligne * (fractions ? 1.85 : 1);

/**
 * L'ENCRE D'UNE FRACTION EN COLONNE, en corps (`o.taille`), de part et d'autre
 * de la ligne d'écriture — qui est son trait.
 *
 * Le numérateur est écrit 0,28 corps au-dessus du trait et une capitale monte
 * de 0,72 corps : un corps en tout. Le dénominateur est écrit 0,98 corps sous
 * le trait, et le pointillé d'un étage vide 0,06 plus bas. Ce sont les chiffres
 * de `dessinerLigne` (ui/ficheRendu.js) ; la mise en page s'en sert pour poser
 * la fraction au milieu de sa place.
 */
export const ENCRE_FRACTION = { dessus: 1, dessous: 1.04 };

/**
 * LES RÉPONSES D'UN QCM, RANGÉES EN LIGNES.
 *
 * Une réponse, c'est une case à cocher, un blanc, son texte, puis un écart
 * avant la suivante. On remplit la ligne tant que ça tient dans `largeur`, et
 * l'on passe à la suivante sinon. Une réponse plus large que la case à elle
 * seule reste entière sur sa ligne : on ne coupe pas « 3/4 » ni « un losange »
 * en deux.
 *
 * LES CHIFFRES SONT CEUX DU PDF (`pdfItems`) : un carré de 0,82 corps, 1,4 mm
 * avant le texte, 4 mm entre deux réponses, le texte à 0,883 corps.
 *
 * @returns {Array<Array<{texte:string, x:number}>>} `x` en mm depuis le début
 *          de l'énoncé
 */
export const CORPS_DES_CHOIX = 0.883;
export const CASE_DES_CHOIX = { cote: 0.82, blanc: 1.4, ecart: 4 };
export function rangerLesChoix(choix, largeur, mesurerTexte, taille) {
    const lignes = [[]];
    let x = 0;
    for (const c of choix) {
        const w = CASE_DES_CHOIX.cote * taille + CASE_DES_CHOIX.blanc + mesurerTexte(c);
        let ligne = lignes[lignes.length - 1];
        if (ligne.length && x + w > largeur) { ligne = []; lignes.push(ligne); x = 0; }
        ligne.push({ texte: String(c), x });
        x += w + CASE_DES_CHOIX.ecart;
    }
    return lignes;
}

/** La hauteur occupée par les lignes d'une cellule, pas compris. */
export const hauteurDesLignes = (o, combien, fractions) =>
    Math.max(0, combien - 1) * pasDeLigne(o, fractions) + o.interligne;

export function porteUneFraction(...textes) {
    return textes.some(t => RE_FRACTION().test(String(t ?? '')));
}

/**
 * OÙ TOMBE CHAQUE LIGNE D'UNE CONSIGNE, et la hauteur que le tout occupe.
 *
 * RÉMY : « je ne veux que des fractions en colonnes ». Les consignes des
 * exercices n'en portent pas ; la règle « À retenir » et le rappel « La fois
 * d'avant » de la feuille de reprise, si — et ils les imprimaient à plat, vu sur
 * la feuille de « Multiplier des Fractions ». `enColonnes` le demande : une
 * ligne qui porte une fraction prend alors la place de ses deux étages.
 *
 * Sans lui, `ys` est absent et la consigne s'écrit comme avant.
 */
export function placerConsigne(lignes, taille, enColonnes) {
    const pas = taille * 1.45;
    if (!enColonnes) return { h: lignes.length * pas };
    let y = 0;
    const ys = lignes.map((l) => {
        const etages = porteUneFraction(l);
        if (etages) y += taille * 0.35;
        const ici = y;
        y += pas + (etages ? taille * 0.6 : 0);
        return ici;
    });
    return { ys, h: y };
}

/** L'emplacement du trou dans une ligne déjà composée, ou null. */
export function trouDe(ligne) {
    const m = / {3,}/.exec(ligne || '');
    return m ? { debut: m.index, fin: m.index + m[0].length } : null;
}

/**
 * TOUS LES TROUS D'UNE LIGNE, ET NON LE PREMIER.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, sur la fiche « Plus Petit, Plus Grand… ou Égal » : « Mets juste plutôt
 * le signe inégalité à compléter sur les exercices à imprimers ».
 *
 * MESURÉ SUR LA FEUILLE, une fois le signe mis : « Encadre à l'unité :
 * ……… < 26,6 < ……… » sortait avec UN SEUL pointillé, à gauche. Le second
 * blanc était bien là — on pouvait écrire dessus —, mais sans trait : sur une
 * feuille où toutes les autres places en ont un, une place sans trait se lit
 * comme une place qui n'existe pas, et l'élève laisse la borne haute vide.
 *
 * LA CAUSE N'ÉTAIT PAS DANS LE GÉNÉRATEUR, qui écrivait bien ses deux trous.
 * `trouDe` n'en rendait qu'un, et la mise en page ne savait poser qu'une
 * réponse par question. Un encadrement EST une question à deux réponses ; il
 * n'y en avait pas d'autre dans le catalogue, et c'est pour cela que la
 * limite a tenu si longtemps sans se voir.
 */
export function trousDe(ligne) {
    return [...String(ligne ?? '').matchAll(/ {3,}/g)]
        .map(m => ({ debut: m.index, fin: m.index + m[0].length }));
}

/**
 * CE TROU-LÀ EST-IL DÉJÀ DESSINÉ PAR UNE FRACTION ?
 *
 * RÉMY, sur « L'Égalité à Compléter » : la réponse est le terme manquant DANS
 * la fraction, et un pointillé s'ajoutait à droite — « un second endroit pour
 * la même réponse ».
 *
 * MESURÉ SUR LE PDF, et le défaut n'est pas celui qu'on croyait : le trou EST
 * bien repéré, et la place à écrire EST bien posée « dans le texte ». Mais son
 * abscisse se calcule en mesurant `ligne.slice(0, trou.debut)` — un bout de
 * chaîne coupé AU MILIEU de la fraction, alors que la ligne, elle, s'imprime
 * en COLONNE. La mesure ne correspond donc à rien de ce qui est dessiné, et le
 * trait atterrissait après l'expression entière.
 *
 * Or cette place existe déjà : `dessinerLigne` pose des pointillés sur l'étage
 * vide de la fraction (voir `etageEstUnTrou`). Il n'y a rien à ajouter — il
 * faut s'abstenir. On reconnaît donc le cas, et l'on ne pose aucune ligne de
 * réponse : ni dans le texte, ni au bout.
 */
export function trouDessineParUneFraction(ligne, trou) {
    if (!trou) return false;
    for (const m of String(ligne ?? '').matchAll(RE_FRACTION())) {
        if (trou.debut >= m.index && trou.fin <= m.index + m[0].length) return true;
    }
    return false;
}

/**
 * UN TABLEAU DESSINÉ SOUS L'ÉNONCÉ — et il fallait Rémy pour s'en apercevoir.
 *
 * « Le pdf pour les fonctions n'est pas terrible. Tableau non dessiné. »
 *
 * Un tableau de valeurs s'écrivait « x : −2 | 2 | 3 | 4 » puis « f(x) : … » à
 * la ligne suivante, en texte suivi. Sur l'écran, le générateur pose un vrai
 * `<table>` ; sur le papier, la feuille ne savait dessiner que du texte et des
 * pointillés, alors on lui donnait des barres verticales en espérant que l'œil
 * ferait les colonnes. Il ne les fait pas : la fiche coupe les lignes où elle
 * peut, les deux rangées ne s'alignent plus, et ce qu'on demande d'apprendre —
 * UNE COLONNE, UN COUPLE (x ; f(x)) — n'est plus lisible du tout.
 *
 * Un tableau est donc devenu un objet de la mise en page, au même titre qu'une
 * ligne de texte ou qu'une grille : le générateur le déclare dans
 * `prompt.tableau`, la composition lui réserve sa hauteur, et l'aperçu comme le
 * PDF le TRACENT. La forme est volontairement la plus simple qui tienne :
 *
 *     { lignes: [ ['x', '−2', '2', '3'], ['f(x)', '', '', ''] ] }
 *
 * — une matrice de textes, première colonne en tête de rangée, CASE VIDE = case
 * à remplir. Rien d'autre à savoir pour s'en servir ailleurs : un tableau de
 * conversion, un tableau de proportionnalité, un relevé de mesures.
 *
 * LES COLONNES SONT ÉGALES SAUF LA PREMIÈRE. La colonne d'en-tête porte un mot
 * (« f(x) ») et se mesure ; les autres portent un nombre ou rien, et une case
 * vide ne se mesure pas — sa largeur, c'est la place qu'il faut pour ÉCRIRE
 * dedans. Des colonnes inégales feraient d'ailleurs croire à l'élève que la
 * case la plus large attend le plus grand nombre.
 *
 * @param {{lignes: string[][]}} t
 * @param {number} dispo   - la largeur disponible, en mm
 * @param {Object} o       - les options de composition
 * @param {Function} mes   - le mesureur de texte
 */
export function mesurerTableau(t, dispo, o, mes) {
    const lignes = (t && t.lignes) || [];
    const nl = lignes.length;
    const nc = Math.max(1, ...lignes.map(l => l.length));
    const pad = 2.4;
    const hLigne = Math.max(o.interligne * 1.35, o.taille * 2.2);
    const largeurDe = (c) => {
        let w = 0;
        for (const l of lignes) w = Math.max(w, mes(String(l[c] ?? ''), o.taille));
        return w + 2 * pad;
    };
    const tete = largeurDe(0);
    // La plus large des colonnes de données commande TOUTES les colonnes de
    // données : c'est ce qui fait un tableau, et non une suite de cases.
    let corps = o.caseTableauMin;
    for (let c = 1; c < nc; c++) corps = Math.max(corps, largeurDe(c));
    const nat = tete + corps * (nc - 1);
    // Trop large pour la colonne où il tombe : on resserre les cases de données
    // — jamais l'en-tête, dont le texte deviendrait illisible — et l'on garde la
    // trace (`serre`) pour que la composition préfère, si elle le peut, poser
    // l'exercice sur moins de colonnes.
    const k = nat > dispo && nc > 1 ? Math.max(0, (dispo - tete) / (corps * (nc - 1))) : 1;
    const larg = [tete, ...Array(nc - 1).fill(corps * k)];
    return {
        lignes, larg, hLigne, nat, serre: k < 1,
        w: larg.reduce((a, b) => a + b, 0),
        h: nl * hLigne,
        // Une case vide est une case où l'élève écrit : c'est elle qui rend les
        // pointillés du dessous inutiles, et c'est elle qui devient un champ
        // dans un PDF remplissable.
        aRemplir: lignes.some(l => l.some(c => String(c ?? '') === ''))
    };
}

/**
 * LE SCHÉMA DES BONDS, MESURÉ POUR LA FEUILLE.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, en choisissant le dessin de l'écran : « tu me fera aussi une version
 * imprimé pour les schémas ».
 *
 * CE N'EST PAS UNE IMAGE QU'ON COLLE. L'aperçu et le PDF ne partagent aucune
 * ligne de code de dessin — l'un pose des `<div>`, l'autre appelle jsPDF — et
 * c'est ici, UNE FOIS, qu'on décide où tombe chaque trait. Les deux traceurs
 * ne font ensuite que recopier ces nombres. Tout ce qu'on calculerait chez eux
 * finirait par diverger, et l'élève verrait à l'écran une feuille qui n'est
 * pas celle qu'on lui imprime.
 *
 * TOUT EST EN MILLIMÈTRES, comme le reste de la composition, et l'origine est
 * le coin haut-gauche du schéma : le traceur y ajoute le coin où il le pose.
 *
 * CE QU'ON NE MET PAS : la ligne « en tout ». Sur l'écran elle reçoit la
 * réponse ; sur le papier, la réponse a déjà sa place — les pointillés qui
 * suivent le « = » de l'énoncé. Deux endroits pour la même réponse, c'est la
 * faute que `sansPointilles` existe pour empêcher ailleurs. Le schéma est le
 * BROUILLON ; il ne remplace pas la ligne de réponse, et ne la supprime pas.
 *
 * @param {{arrets:string[]}} b  les arrêts, déjà écrits (« 1 h 45 », « 2 h »)
 * @param {number} dispo  la largeur de la colonne, en mm
 */
export function mesurerBonds(b, dispo, o, mes) {
    const arrets = ((b && b.arrets) || []).map(t => String(t));
    if (arrets.length < 2) return null;
    // PLUS ÉTROIT QUE LA COLONNE, ET BORNÉ. Au-delà de 76 mm les arcs
    // s'aplatissent et le dessin cesse de dire « on saute » ; en dessous de la
    // place qu'il faut aux étiquettes, deux heures voisines se touchent.
    const w = Math.min(dispo, 76);
    // LA MARGE DE CHAQUE CÔTÉ EST LA DEMI-ÉTIQUETTE : c'est elle qui empêche
    // « 2 h 45 » de dépasser du schéma, aux deux bouts.
    //
    // LE PLAFOND NE MORD PAS, ET C'EST VÉRIFIÉ, pas supposé. J'ai cru voir un
    // défaut ici — en trois colonnes la place tombe à 56 mm, et `w / (2 × 3)`
    // ramène la marge à 9,3 mm — et j'ai remis l'ancienne formule avant
    // d'écrire la nouvelle (`tools/epreuveTombe.mjs`). L'épreuve est restée
    // VERTE : la plus longue étiquette de cet exercice, « 3 h 45 », demande
    // 5 mm de demi-largeur, très loin des 9,3. Le défaut n'existait pas, et la
    // correction aurait changé un dessin juste. On n'y touche que le jour où
    // une étiquette passera les 17 mm.
    const demi = Math.min(
        Math.max(...arrets.map(t => mes(t, o.taille))) / 2 + 0.6,
        w / (2 * arrets.length));
    const pas = (w - 2 * demi) / (arrets.length - 1);
    const xs = arrets.map((_, i) => demi + i * pas);
    const hArc = Math.max(5.5, o.taille * 1.7);
    const yGain = o.taille;                   // la ligne de base du « + …… »
    const yLigne = yGain + 1.4 + hArc;        // l'axe du temps
    const yEtiq = yLigne + 1.6 + o.taille;    // la ligne de base des arrêts
    const R = 0.85;                           // le rayon d'un arrêt
    // LE « + » ET SON TROU SONT UN SEUL GROUPE. Mesuré sur la feuille agrandie
    // quatre fois : avec la largeur de « + » SUIVI D'UNE ESPACE, le trou partait
    // un millimètre et demi plus loin et l'on voyait un plus d'un côté, un trait
    // de l'autre. On mesure donc le signe seul et l'on ajoute l'air qu'on veut.
    const wPlus = mes('+', o.taille) + 0.7;
    const arcs = [];
    const gains = [];
    for (let i = 0; i < arrets.length - 1; i++) {
        const x1 = xs[i] + R + 0.9;
        // LA POINTE S'ARRÊTE AVANT L'ARRÊT, et c'est la remarque de Rémy sur
        // l'écran, reportée ici avant qu'elle ne se repose : « l'extrémité de
        // la pointe de la flèche arrive sur le cercle ». Deux millimètres
        // d'air, mesurés sur la feuille imprimée.
        const x2 = xs[i + 1] - R - 1.8;
        const y0 = yLigne - 0.6;
        // LE SOMMET D'UNE QUADRATIQUE EST À (y₀ + 2·y_c + y₁) / 4 : on part du
        // sommet VOULU et l'on en déduit le point de contrôle, au lieu de
        // régler ce dernier à l'œil jusqu'à ce que ça tombe juste.
        const yc = 2 * (yLigne - hArc) - y0;
        const cx = (x1 + x2) / 2;
        // LA TANGENTE À L'ARRIVÉE, pour orienter la pointe : pour une
        // quadratique, elle va du point de contrôle vers le point final.
        const dx = x2 - cx, dy = y0 - yc;
        const n = Math.hypot(dx, dy) || 1;
        const ux = dx / n, uy = dy / n;
        const L = 1.7, D = 0.62;   // la pointe : longueur et demi-largeur
        arcs.push({
            x1, y1: y0, cx, cy: yc, x2, y2: y0,
            pointe: [
                [x2, y0],
                [x2 - L * ux - D * uy, y0 - L * uy + D * ux],
                [x2 - L * ux + D * uy, y0 - L * uy - D * ux]
            ]
        });
        const milieu = (xs[i] + xs[i + 1]) / 2;
        // LE TROU À REMPLIR FAIT LA MOITIÉ DU BOND, borné : sur un bond étroit
        // il déborderait sur le voisin, sur un bond large il offrirait trois
        // centimètres pour écrire « 15 min ».
        // LE TROU À REMPLIR : de quoi écrire « 10 min » à la main, soit un peu
        // plus d'un centimètre au corps de la feuille. Mesuré sur l'image : à
        // treize millimètres, « 1 h 25 » touchait les deux bouts.
        const wTrou = Math.max(9, Math.min(pas * 0.55, 15));
        gains.push({ x: milieu - (wPlus + wTrou) / 2, y: yGain, wPlus, wTrou });
    }
    return {
        arrets, xs, w, R, demi, yGain, yLigne, yEtiq, arcs, gains,
        h: yEtiq + 1.4,
        // CHAQUE BOND EST UNE CASE À REMPLIR : dans un PDF remplissable, elles
        // deviennent des champs, comme les cases vides d'un tableau.
        aRemplir: true
    };
}


/**
 * UN SCHÉMA DE FIGURE, MIS À L'ÉCHELLE DE SA COLONNE.
 *
 * RÉMY, 17 novembre : « et il faut la fiche pdf », puis « avec des shémas
 * évidemment ». Le plan arrive de `core/planPapier.js` dans ses propres
 * unités ; c'est ici qu'il devient des millimètres, UNE FOIS, et les deux
 * traceurs ne font ensuite que recopier ces nombres — la règle de
 * `mesurerBonds`, et pour la même raison.
 *
 * ── DEUX PASSES, ET LA SECONDE EST CELLE QUI COMPTE ───────────────────────
 *
 * On ne peut pas mettre un dessin coté à l'échelle en une fois : la place que
 * prend « h = 12 cm » ne dépend PAS de l'échelle du dessin — le texte est
 * toujours à `o.taille`. Un cadre calculé avant la mise à l'échelle est donc
 * faux dès que les étiquettes dépassent, c'est-à-dire sur les petites figures,
 * c'est-à-dire exactement là où le débord se voit.
 *
 * On met donc les TRAITS à l'échelle d'abord, puis on mesure le cadre avec les
 * largeurs RÉELLES du texte, et l'on resserre si ça dépasse.
 *
 * @param {Object} plan    - traits, caches, droits, textes (voir planPapier.js)
 * @param {number} dispo   - la largeur disponible, en mm
 * @param {Object} o       - les options de composition
 * @param {Function} mes   - le mesureur de texte
 */
export function mesurerFigure(plan, dispo, o, mes) {
    if (!plan || !plan.traits) return null;
    const lignes = [...(plan.traits || []), ...(plan.caches || [])];
    if (!lignes.length) return null;
    // LE PLAFOND DE HAUTEUR EST CE QUI EMPÊCHE UNE FIGURE DE MANGER LA PAGE.
    // Huit questions à dessin par feuille, c'est quatre centimètres chacune au
    // plus — en dessous, les cotes se touchent ; au-dessus, on imprime trois
    // questions par page et le contrôle tient sur quatre feuilles.
    //
    // ── ET UNE FIGURE A LE DROIT DE DIRE QU'ELLE A BESOIN DE PLUS ────────
    //
    // VU SUR LA FEUILLE des diagrammes : à 34 mm de haut, un diagramme en
    // bâtons sort large de cinquante-quatre millimètres, et les noms des
    // colonnes se touchent — « 2 livres3 livres », « TennisDanse ». La cause
    // n'est pas le plafond, qui est juste pour un triangle coté : c'est qu'un
    // triangle porte trois nombres et qu'un diagramme porte sept graduations
    // ET cinq étiquettes sous l'axe. Le dessin rapetisse, le texte non.
    //
    // C'EST DONC LE PLAN QUI LE DIT, et non un réglage de fiche : lui seul
    // sait combien de texte il porte. `planBatons` demande 46 mm, et les
    // étiquettes y tiennent — mesuré sur la feuille, à cinq colonnes. À 54 elles
    // tenaient aussi, mais il ne passait plus que DEUX questions par page ;
    // à 46, il en passe trois et l'on ne perd rien.
    const hMax = Math.max(18, Math.min(plan.hauteurMax || o.figureMax || 34, dispo * 0.8));
    const brut = cadreTraits(lignes, plan.droits || []);
    const texteH = o.taille;

    /** Le cadre vrai, textes compris, pour une échelle donnée. */
    const cadreA = (k) => {
        let x0 = brut.x0 * k, x1 = brut.x1 * k, y0 = brut.y0 * k, y1 = brut.y1 * k;
        for (const t of plan.textes || []) {
            const w = mes(t.t, texteH);
            // L'ÉCART EST EN HAUTEURS DE TEXTE, et il s'ajoute APRÈS l'échelle
            // — voir `texte` dans `planPapier.js` : un écart mis à l'échelle
            // avec le dessin disparaît sur les figures hautes, et l'étiquette
            // vient se poser SUR le trait qu'elle cote.
            const x = t.x * k + (t.dx || 0) * texteH;
            const y = t.y * k + (t.dy || 0) * texteH;
            const g = t.ancre === 'fin' ? x - w : (t.ancre === 'debut' ? x : x - w / 2);
            x0 = Math.min(x0, g); x1 = Math.max(x1, g + w);
            y0 = Math.min(y0, y - texteH * 0.85);
            y1 = Math.max(y1, y + texteH * 0.25);
        }
        // LES COTES COMPTENT AUSSI : décalées en millimètres hors de la figure,
        // elles dépassent le cadre des traits — et une flèche coupée au bord
        // de la case est pire que pas de flèche.
        for (const c of plan.cotes || []) {
            for (const [px, py] of [c.a, c.b]) {
                const x = px * k + c.n[0] * c.e * texteH, y = py * k + c.n[1] * c.e * texteH;
                x0 = Math.min(x0, x - 0.8); x1 = Math.max(x1, x + 0.8);
                y0 = Math.min(y0, y - 0.8); y1 = Math.max(y1, y + 0.8);
            }
        }
        return { x0, y0, w: Math.max(x1 - x0, 0.1), h: Math.max(y1 - y0, 0.1) };
    };

    let k = Math.min(dispo / Math.max(brut.x1 - brut.x0, 1),
        hMax / Math.max(brut.y1 - brut.y0, 1));
    // DEUX RESSERRAGES SUFFISENT, et le second ne sert presque jamais : chacun
    // rend le cadre exact pour l'échelle qu'il vient de poser. On borne pour ne
    // pas tourner sur une figure dont les étiquettes font toute la largeur.
    for (let passe = 0; passe < 2; passe++) {
        const c = cadreA(k);
        const trop = Math.max(c.w / dispo, c.h / hMax);
        if (trop <= 1.001) break;
        k /= trop;
    }
    const c = cadreA(k);
    const X = (x) => x * k - c.x0;
    const Y = (y) => y * k - c.y0;
    const mettre = (ls) => ls.map(l => l.map(([x, y]) => [X(x), Y(y)]));
    return {
        w: c.w, h: c.h, taille: texteH,
        traits: mettre(plan.traits || []),
        caches: mettre(plan.caches || []),
        // L'ANGLE DROIT GARDE SA TAILLE EN MILLIMÈTRES, et ne suit pas
        // l'échelle du dessin : c'est un SIGNE, pas une longueur. Mis à
        // l'échelle, il devient un timbre-poste sur une petite figure et une
        // deuxième figure sur une grande.
        droits: (plan.droits || []).map(d => {
            const c2 = Math.max(1.6, Math.min(o.taille * 0.62, 2.6));
            return { x: X(d.x), y: Y(d.y), dx: d.dx, dy: d.dy, c: c2 };
        }),
        cotes: (plan.cotes || []).map(c => coteMm(c, X, Y, texteH)),
        textes: (plan.textes || []).map(t => ({
            x: X(t.x) + (t.dx || 0) * texteH,
            y: Y(t.y) + (t.dy || 0) * texteH,
            t: t.t, ancre: t.ancre
        }))
    };
}

/**
 * UNE COTE DU PLAN, EN MILLIMÈTRES : son trait, ses pointes, ses rappels.
 *
 * TOUT EST DÉCIDÉ ICI, comme le reste du schéma, et les deux traceurs ne font
 * que recopier — l'aperçu et le PDF ne peuvent donc pas diverger.
 *
 * LES POINTES GARDENT LEUR TAILLE EN MILLIMÈTRES, comme l'angle droit : c'est
 * un signe. 1,6 mm de long sur 1,1 de large, la flèche d'un manuel ; plus
 * courte, elle se lit comme un point à l'impression.
 */
function coteMm(c, X, Y, T) {
    const dx = c.n[0] * c.e * T, dy = c.n[1] * c.e * T;
    const a0 = [X(c.a[0]), Y(c.a[1])], b0 = [X(c.b[0]), Y(c.b[1])];
    const a = [a0[0] + dx, a0[1] + dy], b = [b0[0] + dx, b0[1] + dy];
    const lg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / lg, uy = (b[1] - a[1]) / lg;
    const L = Math.min(1.6, lg * 0.3), l = L * 0.35;
    // La pointe au bout `p`, tournée vers le dehors (s = +1 : vers a).
    const pointe = (p, s) => {
        const bx = p[0] + s * ux * L, by = p[1] + s * uy * L;
        return [p, [bx - uy * l, by + ux * l], [bx + uy * l, by - ux * l]];
    };
    const pointes = c.fleches === 'fin' ? [pointe(b, -1)] : [pointe(a, 1), pointe(b, -1)];
    // LE RAPPEL PART À 0,6 MM DU SOMMET ET DÉPASSE LA COTE DE 1 MM : c'est
    // ainsi qu'on le trace à la main, et il ne se confond pas avec une arête.
    const rappels = [];
    if (c.rappel && c.e > 0) {
        const nl = Math.hypot(dx, dy) || 1, vx = dx / nl, vy = dy / nl;
        for (const [o, q] of [[a0, a], [b0, b]]) {
            rappels.push([[o[0] + vx * 0.6, o[1] + vy * 0.6], [q[0] + vx * 1, q[1] + vy * 1]]);
        }
    }
    return { a, b, pointes, rappels };
}

/** Le cadre des seuls traits — la première passe de `mesurerFigure`. */
function cadreTraits(lignes, droits) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const l of lignes) {
        for (const [x, y] of l) {
            if (x < x0) x0 = x; if (x > x1) x1 = x;
            if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
    }
    for (const d of droits) {
        if (d.x < x0) x0 = d.x; if (d.x > x1) x1 = d.x;
        if (d.y < y0) y0 = d.y; if (d.y > y1) y1 = d.y;
    }
    return { x0, y0, x1, y1 };
}

export const DEFAUTS = {
    colonnes: 2,
    taille: 3.9,        // hauteur des capitales, en mm (≈ 11 pt)
    interligne: 5.0,
    entreQuestions: 4.2,
    ligneReponse: 7.0,  // place laissée sous une question pour écrire
    numeroL: 7.5,       // gouttière du numéro « 12. »
    gouttiere: 8        // entre deux colonnes
};

/**
 * LA PONCTUATION HAUTE NE PART PAS SEULE À LA LIGNE.
 *
 * Rémy : « pour le Prio-Bot Express, le point d'interrogation va à la ligne
 * car ça se joue à peu de choses ». C'est la règle française, et c'est aussi
 * ce qui la répare : devant ? ! ; : % et », l'espace est INSÉCABLE. Une espace
 * ordinaire autorise la coupure, et une question qui tient à deux millimètres
 * près finit avec son point d'interrogation tout seul sur la ligne suivante.
 *
 * UNE SEULE espace est recollée, et seulement après un caractère visible : les
 * blancs longs de la fiche sont des TROUS à remplir — « 52 085 =    + 2 000 » —
 * et les souder au signe qui suit effacerait la place laissée pour écrire.
 */
export function typographieFr(texte) {
    return String(texte ?? '')
        // Un regard EN ARRIÈRE plutôt qu'une capture : « oui » ; » enchaîne
        // deux ponctuations, et un motif qui consomme le « » » n'a plus de
        // caractère visible à offrir au « ; » qui suit.
        .replace(/(?<=\S) (?=[?!;:%»])/g, '\u00a0')
        .replace(/(?<=«) (?=\S)/g, '\u00a0');
}

/**
 * Coupe un texte en lignes qui tiennent dans `largeur`.
 *
 * Coupure aux espaces ; un mot plus long que la colonne (un grand nombre, une
 * expression sans espace) est coupé au caractère plutôt que de déborder — sur
 * une fiche, un débordement n'est pas rattrapable après impression.
 *
 * C'est LE passage obligé de tout texte de fiche — énoncés, consignes,
 * corrigés, aperçu comme PDF. La typographie française s'y applique donc une
 * fois pour toutes, avant de décider où couper : la réparer plus tard, au
 * moment de dessiner, arriverait après la coupure.
 */
export function couperEnLignes(texte, largeur, taille, mesurer) {
    // Les marques de réponse d'un corrigé (\u0001 … \u0002) ne s'impriment
    // pas : elles ne doivent pas peser dans la largeur non plus, sans quoi une
    // ligne juste à la limite passerait à la ligne pour deux caractères
    // invisibles.
    const mes = (t, taille2) => mesurer(sansMarques(t), taille2);
    const lignes = [];
    for (const paragraphe of typographieFr(texte).split('\n')) {
        // LE TROU EST UN MOT COMME UN AUTRE. Découper sur « un ou plusieurs
        // espaces » écrasait la place laissée pour écrire : « 52 085 =    +
        // 2 000 » redevenait « 52 085 = + 2 000 », un énoncé sans trou et sans
        // le moindre sens. On isole donc les blancs longs avant de découper.
        // On ne coupe QUE sur les espaces ordinaires : l'insécable qui borde un
        // trou fait corps avec le signe qu'il protège, et c'est lui qui garde
        // les pointillés à distance du « + » et du « = ».
        const mots = paragraphe.split(/( {3,})|[ \t\r\n]+/).filter(Boolean);
        if (!mots.length) { lignes.push(''); continue; }
        let courante = '';
        for (let mot of mots) {
            // Un blanc se colle au mot précédent sans espace ajouté : c'est
            // lui, l'espace.
            const blanc = / {3,}/.test(mot);
            const essai = (courante && !blanc) ? `${courante} ${mot}` : courante + mot;
            if (mes(essai, taille) <= largeur) { courante = essai; continue; }
            if (courante) { lignes.push(courante); courante = ''; }
            while (mes(mot, taille) > largeur && mot.length > 1) {
                let n = 1;
                while (n < mot.length && mes(mot.slice(0, n + 1), taille) <= largeur) n++;
                lignes.push(mot.slice(0, n));
                mot = mot.slice(n);
            }
            courante = mot;
        }
        if (courante) lignes.push(courante);
    }
    return lignes;
}

/** Hauteur qu'occupera un bloc, une fois ses lignes connues. */
function hauteurBloc(bloc, o) {
    const corps = bloc.lignes.length * o.interligne;
    // Un INTERTITRE n'a pas de ligne à remplir : il n'occupe que son texte et
    // un peu d'air. Il doit malgré tout occuper sa place — un titre posé « par
    // dessus » la mise en page atterrit sur la première question de sa
    // section, ce qui est exactement ce qui arrive quand on le dessine après
    // coup.
    if (bloc.titre) return corps + o.interligne * 0.5;
    const choix = bloc.choix ? o.interligne : 0;
    return corps + choix + o.ligneReponse;
}

/**
 * UNE COUPURE QUI CASSE UNE EXPRESSION — et pas une phrase qui va à la ligne.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY : « pour diviser par 2 fractions, par défaut mets 2 colonnes pour
 * l'impression ».
 *
 * LE CATALOGUE LE DISAIT DÉJÀ — `colonnesPapier: 2` — et la feuille sortait
 * en UNE colonne. Forcer le réglage à 2, puis à 3, ne changeait rien : mesuré
 * trois fois sur l'aperçu, qui écrit lui-même ce qu'il a posé.
 *
 * D'OÙ ÇA VENAIT : une cellule à fraction ou à trou qui tient sur plusieurs
 * lignes fait retirer une colonne, et la règle a raison quand elle vise ce
 * qu'elle vise — « 5/6 + 2/6 = ..... » coupé après le « + » laisse la seconde
 * fraction sous la première, et l'on ne sait plus ce qu'on compare. Mais elle
 * frappait AUSSI les énoncés rédigés : un seul problème de fin de fiche,
 * « Un ruban de 3/4 m est coupé… », passe à la ligne comme toute phrase, et
 * faisait tomber les vingt questions à une colonne.
 *
 * UNE PHRASE SE COUPE ENTRE DEUX MOTS, ET C'EST SANS DOMMAGE. On regarde donc
 * OÙ tombe la coupure, au lieu de compter les lignes : elle est dangereuse
 * quand la fin d'une ligne ET le début de la suivante sont tous deux
 * mathématiques — un opérateur, un nombre, une fraction, un trou. Entre deux
 * mots, elle ne l'est pas.
 *
 * ET UNE LIGNE NE FINIT PAS SUR UN BLANC À REMPLIR. Deuxième mesure, sur
 * « Heures et Minutes » à trois colonnes : « 119 min = ..... h ..... min »
 * tombait en « 119 min = ..... h ..... » puis « min » toute seule dessous —
 * le blanc des minutes d'un côté, son unité de l'autre. Le trou s'écrit en
 * espaces (voir `texteImprime`), donc il DISPARAÎT au découpage en mots :
 * c'est la ligne BRUTE qu'il faut regarder, et sa fin.
 *
 * @param {string[]} lignes les lignes déjà coupées à la largeur de la cellule
 * @returns {boolean} vrai si une coupure sépare les morceaux d'un calcul
 */
export function coupureCasseUneExpression(lignes) {
    // L'ESPACE INSÉCABLE EST DANS LA CLASSE : « 1 000 » s'écrit avec, et le
    // découpage en mots ne le sépare donc jamais. Un nombre reste un mot.
    const MATH = /^(?:[\d.,\u00A0]+|[^\s]*\/[^\s]*|[=+\-\u2212\u00D7\u00F7:<>\u2264\u2265]|\u2026|\.\.\.|\?)$/;
    for (let i = 0; i + 1 < lignes.length; i++) {
        const brute = String(lignes[i] ?? '');
        if (/[\u00A0 ]{3,}$/.test(brute)) return true;
        const avant = brute.trim().split(/\s+/).pop() || '';
        const apres = String(lignes[i + 1] ?? '').trim().split(/\s+/)[0] || '';
        if (MATH.test(avant) && MATH.test(apres)) return true;
    }
    return false;
}

/**
 * Répartit les questions en pages et en colonnes.
 *
 * @param {Array<{texte:string, choix?:string[]}>} questions
 * @param {Object} opts     - voir DEFAUTS, plus { avecChoix }
 * @param {(texte:string, taille:number)=>number} mesurer - largeur en mm
 * @returns {{pages: Array<{blocs: Array}>, colonneW: number, zone: Object}}
 */
export function composerFiche(questions, opts, mesurer) {
    const o = { ...DEFAUTS, ...(opts || {}) };
    // Jusqu'à SIX colonnes : trois suffisent pour des questions à répondre,
    // mais la feuille de solutions compacte en demande cinq — c'est elle qui
    // doit tenir sur une seule page pendant qu'on corrige.
    const colonnes = Math.max(1, Math.min(6, o.colonnes));
    // La feuille de solutions suit l'orientation de la fiche : on ne corrige
    // pas un contrôle en paysage avec un corrigé en portrait.
    const pg = o.page || pageDe(o.orientation);
    const zone = {
        x: pg.marge,
        y: pg.marge + pg.enteteH,
        w: pg.w - pg.marge * 2,
        h: pg.h - pg.marge * 2 - pg.enteteH - pg.piedH
    };
    const colonneW = (zone.w - o.gouttiere * (colonnes - 1)) / colonnes;
    const texteW = colonneW - o.numeroL;

    // Les blocs, mesurés une fois pour toutes : la répartition en colonnes a
    // besoin de connaître les hauteurs avant de décider où couper.
    const prepares = questions.map((q) => {
        const estTitre = !!q.titre;
        const bloc = {
            titre: estTitre,
            lignes: couperEnLignes(q.texte, texteW, o.taille, mesurer),
            choix: (!estTitre && o.avecChoix && q.choix && q.choix.length) ? q.choix.slice() : null,
            reponse: q.reponse
        };
        bloc.h = hauteurBloc(bloc, o);
        // Un intertitre ne reste jamais seul en bas d'une colonne : on exige
        // la place d'au moins une question derrière lui.
        bloc.besoin = estTitre ? bloc.h + o.interligne * 2 + o.ligneReponse : bloc.h;
        return bloc;
    });

    /**
     * Pose tous les blocs en coupant les colonnes à `limite` de haut.
     * Séparé du reste pour pouvoir être RELANCÉ avec d'autres limites : c'est
     * ainsi qu'on trouve la hauteur qui équilibre les colonnes.
     */
    const poser = (limite) => {
        const pages = [];
        let page = { blocs: [] };
        let col = 0;
        let y = zone.y;
        // La numérotation ignore les intertitres : elle compte les QUESTIONS,
        // et elle est continue d'une section à l'autre — « exercice 2,
        // question 14 » se retrouve d'un coup d'œil quand on corrige.
        let numero = 0;
        for (const modele of prepares) {
            const bloc = { ...modele };
            if (!bloc.titre) numero++;
            bloc.n = numero;
            // Une question ne se coupe jamais entre deux colonnes : on préfère
            // un blanc en bas de colonne à un énoncé dont la fin est ailleurs.
            if (y + bloc.besoin > zone.y + limite && page.blocs.length) {
                col++;
                if (col >= colonnes) { pages.push(page); page = { blocs: [] }; col = 0; }
                y = zone.y;
            }
            bloc.x = zone.x + col * (colonneW + o.gouttiere);
            bloc.y = y;
            bloc.largeur = colonneW;
            bloc.texteX = bloc.x + o.numeroL;
            bloc.texteW = texteW;
            // La ligne de pointillés se pose sous la dernière ligne de l'énoncé.
            bloc.reponseY = bloc.titre ? null : y + bloc.lignes.length * o.interligne
                + (bloc.choix ? o.interligne : 0) + o.ligneReponse * 0.55;
            page.blocs.push(bloc);
            y += bloc.h + o.entreQuestions;
        }
        if (page.blocs.length) pages.push(page);
        return pages;
    };

    // COLONNES ÉQUILIBRÉES. Le remplissage glouton descend une colonne jusqu'en
    // bas avant d'attaquer la suivante : soixante réponses courtes tenaient
    // ainsi sur deux colonnes et laissaient les trois autres vides, avec une
    // feuille aux trois cinquièmes blanche.
    //
    // On cherche donc la PLUS PETITE hauteur de colonne qui ne coûte pas une
    // page de plus, par dichotomie sur la même fonction de pose. Le résultat
    // est exact : les colonnes se remplissent également, et jamais au prix
    // d'une feuille supplémentaire.
    let pages = poser(zone.h);
    if (o.equilibrer && pages.length) {
        const cible = pages.length;
        let bas = 0, haut = zone.h, meilleur = pages;
        for (let i = 0; i < 14; i++) {
            const milieu = (bas + haut) / 2;
            const essai = poser(milieu);
            if (essai.length <= cible) { meilleur = essai; haut = milieu; } else { bas = milieu; }
        }
        pages = meilleur;
    }
    return { pages, colonneW, zone, opts: o, colonnes, page: pg };
}

// --- La fiche en BLOCS D'EXERCICES -------------------------------------------
//
// La mise en page « professionnelle » d'une fiche de mathématiques, celle des
// manuels et des générateurs d'exercices : chaque exercice est un BLOC pleine
// largeur avec son bandeau (« Exercice 1 — Les compléments à 10 »), sa
// consigne, puis ses questions. Pas de colonnes à l'échelle de la page — une
// question de l'exercice 2 ne se retrouve jamais à côté d'une question de
// l'exercice 1.
//
// À l'INTÉRIEUR d'un bloc en revanche, les questions courtes se rangent à
// plusieurs par ligne : vingt « 7 × 8 = … » l'un sous l'autre gaspilleraient
// une page entière. Le nombre de colonnes internes se DÉDUIT de la longueur
// des questions (toutes doivent tenir sur une ligne avec de la place pour
// répondre), il ne se règle pas.

export const DEFAUTS_BLOCS = {
    taille: 3.9,          // corps du texte, en mm
    tailleConsigne: 3.3,
    interligne: 5.2,
    numeroL: 7.5,         // gouttière du « 12. »
    gouttiere: 9,         // entre deux colonnes internes
    // LES POINTILLÉS : DEUX BORNES, ET LA SECONDE MANQUAIT.
    //
    // `repMin` dit à partir de quand on peut écrire la réponse SUR la ligne de
    // l'énoncé plutôt que dessous. Il valait 16 mm : à quatre colonnes sur une
    // A4 portrait, une cellule fait 38 mm, et il n'en restait pas 16 derrière
    // « 10 × 9 = ». Toutes les réponses passaient donc à la ligne du dessous —
    // c'est-à-dire qu'une feuille de calcul mental ne pouvait PAS s'imprimer
    // en quatre colonnes, quoi qu'en demande le professeur. Onze millimètres
    // suffisent pour deux ou trois chiffres écrits à la main.
    //
    // `repMax` est nouveau : les pointillés couraient jusqu'au bord de la
    // cellule. Sur une réponse à deux chiffres, cela fait cinq centimètres de
    // pointillés pour écrire « 42 » — et les colonnes se touchent
    // visuellement, chaque trait venant buter sur la question d'à côté. Rémy :
    // « quatre colonnes avec un peu moins de pointillés », « toujours faire
    // attention que les colonnes ne débordent pas ». On borne, et le blanc
    // gagné sépare les colonnes bien mieux qu'une gouttière.
    repMin: 11,           // longueur minimale de pointillés sur la même ligne
    repMax: 30,           // et la longueur au-delà de laquelle ils ne servent plus
    ligneReponse: 7,      // hauteur d'une réponse écrite SOUS la question
    entreQuestions: 4.4,  // entre deux rangées de questions
    bandeauH: 8,          // le bandeau « Exercice N »
    apresBandeau: 3.4,
    entreExercices: 7,
    grillesParLigne: 'auto', // pour les exercices à grilles ; 'auto' remplit la largeur
    grilleMax: 92,           // côté maximal d'une grille, en mm
    // ENTRE DEUX GRILLES, MOINS D'AIR QU'ENTRE DEUX COLONNES DE TEXTE. Deux
    // colonnes de questions ont besoin d'une gouttière large pour que l'œil ne
    // saute pas de l'une à l'autre en cours de ligne ; deux grilles sont des
    // objets fermés, que leur cadre sépare déjà. Ce qu'on leur retire en marge,
    // elles le prennent en taille — et une grille remplie à la main ne se
    // discute pas : plus grande, elle est plus facile.
    gouttiereGrilles: 5,
    grilleMin: 46,           // en dessous, une grille 9×9 n'est plus remplissable
    celluleMin: 46,          // largeur minimale d'une cellule de question, en mm
    colonnesMax: 6,          // le plafond absolu, toutes orientations confondues
    champs: false,           // champs de formulaire remplissables dans le PDF
    champH: 6,               // hauteur d'un champ de saisie, en mm
    // UN TABLEAU DESSINÉ SOUS L'ÉNONCÉ — l'air qu'on lui laisse au-dessus et
    // au-dessous, et la place qu'on laisse dans une case pour écrire à la main.
    avantTableau: 1.8,
    apresTableau: 2.2,
    caseTableauMin: 15,      // largeur minimale d'une case à remplir, en mm
    // LA NUMÉROTATION. « continue » suit la feuille du début à la fin
    // (« question 27 » se trouve sans compter les exercices) ; « exercice »
    // repart à 1 à chaque exercice, ce qui est la convention des manuels et
    // des contrôles — « exercice 3, question 2 » y est plus court à dire.
    numerotation: 'continue',
    // ── LES QUESTIONS EN TABLEAU ───────────────────────────────────────────
    //
    // RÉMY : « pour les calculs sur les impressions, n'hésite à proposer une
    // option tableau où c'est présenté sous forme de tableau (dans les options
    // d'impression) avec alternances des couleurs ou non. »
    //
    // CE N'EST PAS UNE AUTRE MISE EN PAGE, c'est un TRAIT AUTOUR DE CE QUI EST
    // DÉJÀ POSÉ. Les questions se rangent déjà en rangées et en colonnes — le
    // tableau existait, il n'était simplement pas dessiné. En faire une
    // composition à part aurait donné deux mises en page à garder d'accord,
    // c'est-à-dire une qui finit par mentir sur l'autre.
    //
    // POURQUOI ÇA CHANGE QUELQUE CHOSE POUR UN ÉLÈVE : sur une feuille de
    // calcul mental à quatre colonnes, rien ne dit où finit une question et où
    // commence la suivante — l'œil saute d'une colonne à l'autre en cours de
    // ligne, et l'élève répond au mauvais numéro. Le filet ferme chaque case.
    tableau: false,
    // L'ALTERNANCE, séparément : « avec alternances des couleurs ou non ». Une
    // rangée sur deux teintée, pour suivre une ligne de l'œil sans règle. Elle
    // suit le mode d'impression — en noir et blanc elle devient un gris très
    // pâle, qui ne mange pas l'encre et se lit encore.
    zebre: false,
    // L'air entre le filet et le texte. Il sert aussi d'écart entre deux
    // cases : les cadres se touchent alors EXACTEMENT, et la feuille porte une
    // vraie grille au lieu de cases qui flottent.
    padTableau: 1.7,
    // ── DE QUOI A L'AIR LE FILET ───────────────────────────────────────────
    //
    // RÉMY, carnet du 24 octobre : « il faudrait pouvoir choisir de manière
    // globale pour les exercices à tableau la présentation en tableau
    // (bordure, épaisseur, couleur bordure, couleur alternance/ bords
    // extérieurs ou non). on peut faire un réglage globale et affiner selon
    // l'exercice »
    //
    // Les cinq étaient écrits en dur, chacun à DEUX endroits — un dans
    // l'aperçu HTML, un dans le PDF — et les deux pouvaient diverger sans
    // que rien ne le dise. Ils vivent maintenant ici, et les deux rendus les
    // lisent dans la cellule.
    traitTableau: 0.2,            // épaisseur du filet, en mm
    couleurTableau: 'gris',       // une clé de TEINTES_TABLEAU
    couleurBandeTableau: 'gris',  // l'alternance, idem
    // LE CADRE AUTOUR DE TOUT. Sans lui, il ne reste que les traits qui
    // SÉPARENT — la présentation des manuels, plus légère à la photocopie.
    bordsExterieurs: true
};

/**
 * LES COULEURS DU TABLEAU, une famille par entrée.
 *
 * DEUX USAGES POUR UNE SEULE TABLE : `filet` est la couleur du trait, `bande`
 * celle d'une rangée teintée. Elles vont ensemble parce qu'un filet bleu sur
 * une bande verte ne se voit nulle part dans un manuel ; mais on peut les
 * choisir séparément, et Rémy les a demandées séparément.
 *
 * LES DEUX PREMIÈRES VALEURS SONT CELLES D'AVANT, au chiffre près : une
 * feuille déjà réglée doit sortir identique après ce changement.
 *
 * CES COULEURS PASSENT PAR LE MODE D'IMPRESSION. `teindreDoc` intercepte
 * `setDrawColor` et `setFillColor` dans le PDF, et un filtre CSS fait le même
 * calcul dans l'aperçu : en gris ou en noir et blanc, un filet vert devient
 * le gris de même luminance. On ne prévoit donc rien ici pour cela.
 */
export const TEINTES_TABLEAU = {
    gris: { nom: 'Gris', filet: [203, 210, 220], bande: [240, 244, 250] },
    ardoise: { nom: 'Ardoise', filet: [100, 116, 139], bande: [226, 232, 240] },
    bleu: { nom: 'Bleu', filet: [96, 165, 250], bande: [224, 239, 254] },
    vert: { nom: 'Vert', filet: [52, 180, 120], bande: [223, 247, 234] },
    violet: { nom: 'Violet', filet: [167, 139, 250], bande: [238, 233, 254] },
    orange: { nom: 'Orange', filet: [249, 146, 60], bande: [255, 238, 215] }
};

/**
 * LES ÉPAISSEURS OFFERTES, en millimètres, et le mot qui les dit.
 *
 * ON NE DONNE PAS UN CHAMP LIBRE : au-dessus d'un millimètre le filet mange
 * la case, au-dessous d'un dixième l'imprimante ne le sort plus. Quatre
 * crans suffisent, et chacun se voit.
 */
export const EPAISSEURS_TABLEAU = [
    { valeur: 0.1, nom: 'Fin' },
    { valeur: 0.2, nom: 'Normal' },
    { valeur: 0.4, nom: 'Épais' },
    { valeur: 0.7, nom: 'Très épais' }
];

/**
 * LE STYLE DU FILET POUR UN EXERCICE — le réglage de la feuille, affiné.
 *
 * RÉMY : « on peut faire un réglage globale et affiner selon l'exercice ». La
 * feuille porte les valeurs, un exercice en reprend celles qui lui manquent :
 * `exo.presentation` ne dit que ce qui change, comme partout ailleurs dans ce
 * logiciel (voir `reglagesQuiChangent`).
 *
 * CE QUI RESTE À LA FEUILLE SEULE : être en tableau ou en liste décide des
 * GOUTTIÈRES, et les gouttières décident de la largeur des cellules, donc de
 * la mise en page entière. Un exercice peut donc enlever son filet ou le
 * changer ; il ne resserre pas la page pour les autres.
 *
 * Rend `null` quand il ne faut rien tracer : les appelants testent `cadre`.
 */
/**
 * UNE COULEUR LIBRE, ÉCRITE `#a1b2c3`, RENDUE EN TROIS NOMBRES.
 *
 * RÉMY : « la possibilité de choisir dans une palette (un select color) ». Le
 * sélecteur du navigateur ne rend que cette écriture-là ; jsPDF ne connaît que
 * les triplets. La traduction tient ici, à côté des teintes nommées, pour que
 * les deux sortes de couleur entrent dans le même tuyau — sans quoi la moitié
 * du dessin saurait lire l'une et pas l'autre.
 */
const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
export function teinteLibre(valeur) {
    const m = HEX.exec(String(valeur || ''));
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}

export function styleTableau(o, exo) {
    const r = (exo && exo.presentation) || {};
    if (r.filet === false || (r.filet === undefined && !o.tableau)) return null;
    const famille = (nom) => TEINTES_TABLEAU[nom] || TEINTES_TABLEAU.gris;
    // UNE COULEUR LIBRE S'EMPLOIE TELLE QUELLE, pour le filet comme pour la
    // bande. On ne l'éclaircit pas d'office : le professeur voit la pastille
    // qu'il a choisie, et une couleur qui sort plus pâle que celle qu'on a
    // désignée est un réglage auquel on ne fait plus confiance.
    const couleurDe = (valeur, defaut, role) =>
        teinteLibre(valeur) || teinteLibre(defaut) || famille(valeur || defaut)[role];
    const trait = Number(r.trait !== undefined ? r.trait : o.traitTableau);
    return {
        zebre: r.zebre !== undefined ? !!r.zebre : !!o.zebre,
        // BORNÉE, parce que la valeur peut venir d'un fichier de parcours
        // relu : un trait de douze millimètres effacerait la feuille.
        trait: Math.max(0.05, Math.min(1.5, Number.isFinite(trait) ? trait : 0.2)),
        bords: (r.bords !== undefined ? r.bords : o.bordsExterieurs) !== false,
        filet: couleurDe(r.couleur, o.couleurTableau, 'filet'),
        fond: couleurDe(r.couleurBande, o.couleurBandeTableau, 'bande')
    };
}

/**
 * Compose une fiche en blocs d'exercices.
 *
 * @param {Array<{titre:string, consigne?:string, points?:number,
 *                questions:Array<{texte:string, choix?:string[], reponse?:*}>}>} exos
 * @param {Object} opts - DEFAUTS_BLOCS, plus { interrogation, avecChoix }
 * @param {(texte:string, taille:number)=>number} mesurer
 * @returns {{pages: Array<{items: Array}>, zone: Object, opts: Object, nbQuestions: number}}
 *
 * Chaque item d'une page est positionné en mm et typé :
 *   { type:'exo', n, titre, points, x, y, w, h, suite }
 *   { type:'consigne', lignes, x, y, w }
 *   { type:'q', n, lignes, x, y, texteX, texteW, choix, choixY, rep:{x,y,w}|null,
 *     tableau:{lignes, larg, hLigne, x, y, w, h}|null }
 */
export function composerBlocs(exos, opts, mesurer) {
    const o = { ...DEFAUTS_BLOCS, ...(opts || {}) };
    // LES CASES D'UN TABLEAU SE TOUCHENT. Une gouttière de 9 mm entre deux
    // colonnes et 4,4 mm entre deux rangées donneraient des cases séparées par
    // du blanc — un damier, pas un tableau, et le filet n'y servirait plus à
    // rien puisque c'est le blanc qui dirait déjà la séparation. On ramène
    // donc les deux écarts à DEUX FOIS la marge intérieure : chaque cadre
    // déborde de `padTableau` de son côté, et les bords se superposent au
    // millimètre près.
    if (o.tableau) {
        o.gouttiere = o.padTableau * 2;
        o.entreQuestions = o.padTableau * 2;
    }
    const page0 = o.page || pageDe(o.orientation);
    // LA PREMIÈRE PAGE PEUT AVOIR UN EN-TÊTE PLUS HAUT QUE LES SUIVANTES.
    //
    // Le cartouche « Note / Commentaire » d'une interrogation ne s'imprime
    // qu'une fois, sur la première page : lui réserver ses quinze millimètres
    // sur les quatre pages du contrôle, c'est jeter une bande blanche en haut
    // de chacune — soit, sur une feuille en trois colonnes, cinq questions
    // perdues pour un cadre qui n'est pas là.
    //
    // Le BAS, lui, ne bouge pas : il ne dépend pas de la hauteur de l'en-tête.
    // L'EN-TÊTE DE LA PREMIÈRE PAGE PEUT MAINTENANT ÊTRE PLUS PETIT QUE LA
    // NORME. `Math.max` en faisait un plancher : une feuille sans titre gardait
    // ses vingt et un millimètres de bande, et « supprimer le titre » ne
    // rendait aucune place. On respecte donc la valeur donnée quand elle l'est
    // — c'est l'appelant qui sait ce que son en-tête contient — et l'on ne
    // retombe sur la norme qu'à défaut.
    const enteteH1 = o.enteteH1 != null ? Math.max(0, o.enteteH1) : page0.enteteH;
    const zone = {
        x: page0.marge,
        y: page0.marge + enteteH1,
        w: page0.w - page0.marge * 2,
        h: page0.h - page0.marge * 2 - enteteH1 - page0.piedH
    };
    const basPage = page0.h - page0.marge - page0.piedH;
    // COMBIEN DE COLONNES AU MAXIMUM ? Cela dépend de la largeur réelle du
    // papier, pas d'un chiffre écrit une fois pour toutes : une page couchée
    // en tient davantage. On compte en largeur minimale de cellule — au-dessous
    // de `celluleMin`, un « 137 − 48 = » et ses pointillés ne rentrent plus.
    // En interrogation on ÉCRIT sur la feuille : les cellules sont plus larges
    // et il y en a donc moins.
    const largeurCell = o.interrogation ? o.celluleMin * 1.6 : o.celluleMin;
    const maxCols = Math.max(1, Math.min(o.colonnesMax, Math.floor(zone.w / largeurCell)));
    const ligneRep = o.interrogation ? Math.max(o.ligneReponse, 12) : o.ligneReponse;

    const pages = [];
    let page = { items: [] };
    /** Le haut utile de la page en cours : plus bas sur la première si elle
     *  porte le cartouche, au ras de l'en-tête ordinaire sur les suivantes. */
    const haut = () => page0.marge + (pages.length === 0 ? enteteH1 : page0.enteteH);
    let y = haut();
    // DEUX COMPTEURS, ET C'EST NÉCESSAIRE.
    //
    // `numero` est ce qui s'IMPRIME : il repart à 1 à chaque exercice quand on
    // le demande, et il saute les exercices qu'on a choisi de ne pas numéroter.
    // `total`, lui, ne s'arrête jamais : il compte le travail réel, sert de
    // retour à l'appelant, et surtout nomme les champs du PDF remplissable —
    // deux champs de même nom dans un PDF n'en font qu'un, et l'élève verrait
    // sa réponse se recopier toute seule d'une question à l'autre.
    let numero = 0;
    let total = 0;
    // Ce que « auto » a finalement décidé, exercice par exercice : l'interface
    // le rend au professeur, pour qu'il sache de quoi il part avant de forcer.
    const colonnesParExo = [];
    // OÙ CHAQUE EXERCICE A COMMENCÉ À NUMÉROTER — et pourquoi on le rapporte.
    //
    // Rémy, corrigé en main : « je pense qu'il y a un bug […] j'ai l'impression
    // d'un problème d'ordre ». Sur sa feuille, l'exercice d'appariement prenait
    // les numéros 1 et 2, et les questions écrites commençaient à 3. Le corrigé,
    // lui, ne reçoit QUE les exercices qui ont des questions écrites — un
    // appariement se corrige sur son propre dessin — et repartait donc à 1.
    // « 1. 8 + 2 = 10 » ne renvoyait à rien : la feuille n'a pas de question 1
    // dans cet exercice.
    //
    // ON NE RECALCULE PAS LA RÈGLE AILLEURS, ON RAPPORTE CE QU'ON A FAIT. Deux
    // compteurs pour la même numérotation finiraient par compter différemment —
    // c'est exactement ce qui vient d'arriver.
    const departsParExo = [];

    // On ne pousse JAMAIS une page vide : une feuille blanche au milieu d'un
    // PDF ressemble à une erreur d'impression, et le professeur la photocopie
    // trente fois avant de s'en apercevoir.
    const nouvellePage = () => {
        if (page.items.length) pages.push(page);
        page = { items: [] };
        y = haut();
    };

    exos.forEach((exo, iExo) => {
        const questions = exo.questions || [];
        const grilles = exo.grilles || [];
        if (!questions.length && !grilles.length) return;
        // Numéroter ou non, exercice par exercice. Six grilles de sudoku n'ont
        // que faire d'être appelées « 7. » à « 12. » : ce qu'on écrit dessus
        // n'est pas une réponse à une question, c'est la grille elle-même.
        // UNE CARTE À DÉCOUPER NE PORTE PAS DE NUMÉRO. Sur une planche collée,
        // le « 3. » tombe sur la bordure de la carte suivante, et il n'a rien à
        // y faire : ce qu'on découpe, on le mélange.
        const numerote = exo.numeroter !== false && !exo.blocsColles;
        // LE FILET DE CET EXERCICE-LÀ : celui de la feuille, affiné par
        // `exo.presentation`. Voir `styleTableau`.
        const styleT = styleTableau(o, exo);
        // LE TABLEAU TIENT DANS LA LARGEUR DU BANDEAU. Rémy, devant sa fiche de
        // parcours : « surtout ca déborde ». Chaque cadre déborde de
        // `padTableau` autour de sa case — c'est ce qui fait que deux voisines
        // partagent leur trait —, donc la première et la dernière colonne
        // sortaient de la zone de ce même `padTableau`. MESURÉ dans l'aperçu,
        // trois exercices en tableau : 5,7 px de trop à gauche et autant à
        // droite du bandeau « Exercice 1 », soit 1,7 mm de chaque côté.
        //
        // On rentre donc les CASES d'un `padTableau` de chaque côté ; leur
        // cadre retombe alors exactement sur les bords de la zone. La consigne
        // et le bandeau, eux, ne bougent pas.
        const retraitT = styleT ? o.padTableau : 0;
        const zoneX = zone.x + retraitT;
        const zoneW = zone.w - retraitT * 2;
        // Le premier numéro que CET exercice va poser sur la feuille. En
        // numérotation par exercice, on repart à 1 : c'est dit juste après.
        //
        // UN EXERCICE QUI SAIT SA PLACE SUR LA FEUILLE la garde : c'est le
        // corrigé des blocs (la rédaction de Pythagore, le sudoku rempli), qui
        // ne reçoit qu'une partie des exercices et repartait à « Exercice 1 »,
        // questions 1 à 6, sous une feuille qui disait Exercice 2, questions
        // 11 à 16 (balayage de décembre, ligne D2). `rang` est le numéro de
        // l'exercice, `depart` le premier numéro de question que la feuille lui
        // a donné — rapportés par la mise en page de la feuille elle-même.
        if (numerote && exo.depart > 0 && o.numerotation !== 'exercice') numero = exo.depart - 1;
        departsParExo[iExo] = numerote
            ? (o.numerotation === 'exercice' ? 1 : numero + 1) : null;
        // LA GOUTTIÈRE DU NUMÉRO SUIT LA LARGEUR DE LA CELLULE. Sept
        // millimètres et demi devant « 12. » sont justes dans une colonne
        // large ; dans une cellule de vingt-deux millimètres — six colonnes de
        // comparaisons — c'est le tiers de la place, pris à l'énoncé.
        // Elle ne descend jamais sous la largeur du plus grand numéro de
        // l'exercice, plus une espace : « 240.3,9 » collés, c'est illisible, et
        // c'est ce qui arrive quand la gouttière est calculée sans regarder ce
        // qu'on va y écrire.
        const dernierNum = numero + (questions.length || grilles.length);
        const largeurNum = mesurer(`${dernierNum}.`, o.taille) + 1.6;
        const gouttiere = (cellW) => numerote
            ? Math.max(largeurNum, Math.min(o.numeroL, cellW * 0.2))
            : 0;
        let gouttiereNum = numerote ? o.numeroL : 0;
        if (o.numerotation === 'exercice') numero = 0;

        // --- UN EXERCICE EN GRILLES (sudoku, binairo, garam, mathdoku) ------
        //
        // Ces exercices n'ont pas de « questions » : ils ont des grilles, qui
        // occupent un carré et qu'on remplit dessus. Ils étaient jusqu'ici
        // renvoyés à « écran seulement », ce qui est faux — ce sont justement
        // ceux qu'on fait le plus volontiers sur papier : on y rature, on note
        // ses candidats, on gomme.
        //
        // Elles se rangent en rangées, la taille du carré déduite du nombre
        // par ligne. On ne les coupe jamais : une grille à cheval sur deux
        // pages est une grille perdue.
        if (grilles.length) {
            // COMBIEN DE GRILLES PAR LIGNE. Le professeur le choisit exercice
            // par exercice — quatre mathdokus 4×4 sur une ligne en paysage,
            // deux sudokus 9×9 en portrait, ce ne sont pas les mêmes feuilles.
            // « auto » remplit la largeur sans descendre sous `grilleMin`, en
            // dessous de quoi les cases deviennent trop petites pour écrire.
            const voulu = exo.grillesParLigne ?? o.grillesParLigne;
            // BLOCS COLLÉS : ni gouttière entre deux blocs, ni blanc entre deux
            // rangées. Une planche de cartes à découper se traverse d'un seul
            // coup de massicot ; le moindre écart oblige à viser au milieu du
            // blanc, deux fois par carte. Le rendu le déclare (`blocsColles`).
            const colles = !!exo.blocsColles;
            const gap = colles ? 0 : (o.gouttiereGrilles ?? o.gouttiere);
            const entreRangees = colles ? 0 : o.entreQuestions;
            const tiendraient = Math.max(1, Math.floor((zone.w + gap) / (o.grilleMin + gap)));
            const parLigne = Math.max(1, Math.min(
                grilles.length,
                Number.isFinite(Number(voulu)) && Number(voulu) > 0 ? Number(voulu) : tiendraient
            ));
            // UN BLOC PEUT DEMANDER PLUS QUE LE PLAFOND COMMUN. Une grille de
            // sudoku n'a pas besoin de plus de neuf centimètres — au-delà, on
            // écrit gros pour rien. Un logigramme, lui, pose ses indices À CÔTÉ
            // de sa grille : il lui faut la largeur de la feuille, sinon la
            // moitié droite reste blanche et le texte se serre pour rien.
            const cote = Math.min(
                (zone.w - gap * (parLigne - 1)) / parLigne,
                Number(exo.grilleMax) > 0 ? Number(exo.grilleMax) : (o.grilleMax || 78)
            );
            // TOUS LES BLOCS NE SONT PAS CARRÉS. Une grille l'est ; une figure
            // suivie de trois lignes à rédiger est large et basse. Le bloc
            // déclare sa proportion, et la hauteur s'en déduit.
            const ratio = Number(exo.grilleRatio) > 0 ? Number(exo.grilleRatio) : 1;
            colonnesParExo.push(parLigne);
            const consigneLignes = exo.consigne
                ? couperEnLignes(exo.consigne, zone.w - 2, o.tailleConsigne, mesurer)
                : [];
            const placeConsigne = placerConsigne(consigneLignes, o.tailleConsigne, exo.consigneEnColonnes);
            const enteteH = o.bandeauH + placeConsigne.h + o.apresBandeau;
            // UN BLOC « PLEIN » PREND CE QUI RESTE, ET CELA NE SE DÉDUIT PAS
            // D'UNE PROPORTION.
            //
            // Rémy, sur les grenouilles, le parking et la Tour de Hanoï : « tu
            // n'as pas profité de l'espace ». Ces rendus demandent la page
            // entière — on y découpe des pièces, elles doivent être à la taille
            // de la main. Le dire par un rapport hauteur/largeur ne marche pas :
            // le rapport de la PAGE ne tient pas compte du bandeau ni de la
            // consigne, si bien que le bloc dépassait de trois centimètres,
            // provoquait un saut de page à chaque fois, et l'on obtenait dix
            // pages vides pour quatre jeux.
            //
            // La seule hauteur juste est celle qu'on MESURE : le bas de la page
            // moins le haut du bloc. Elle se calcule ici, après le bandeau,
            // parce que c'est ici — et seulement ici — qu'on la connaît.
            //
            // L'ÉCART ENTRE RANGÉES SE RETRANCHE AUSSI. La boucle des rangées
            // teste `y + hauteurBloc2 + entreRangees > basPage` : sans lui, un
            // bloc qui remplit exactement la page déclenche un saut, la page
            // suivante recommence, et l'on tourne en rond — dix pages vides
            // pour quatre jeux, exactement ce qu'on a mesuré.
            //
            // ET ELLE SE RECALCULE APRÈS LE SAUT DE PAGE. `haut()` ne rend pas
            // la même valeur sur la première page que sur les suivantes — la
            // première porte le cartouche « Nom / Date », les autres le
            // bandeau courant. Un bloc plein mesuré AVANT le saut se retrouvait
            // donc trop haut d'un bandeau une fois posé sur la page suivante :
            // le test de rangée le repoussait encore, et l'on obtenait un
            // bandeau seul sur une page, puis le bloc en « (suite) » sur la
            // suivante. C'est exactement ce que faisait le corrigé des
            // grenouilles, coincé derrière celui de la Tour de Hanoï.
            const hauteurPleine = () => Math.max(60, basPage - haut() - enteteH - entreRangees);
            // UN BLOC PEUT AVOIR UN PLANCHER, et la proportion ne le dit pas.
            // Neuf lignes à écrire à la main ne se serrent pas : sous un
            // certain nombre de millimètres, le rendu déborde sur la rangée
            // suivante au lieu de rétrécir. Voir `hauteurMin` sur le rendu de
            // la rédaction de Thalès.
            let hauteurBloc2 = exo.grillePleine ? hauteurPleine()
                : Math.max(cote * ratio, Number(exo.grilleHauteurMin) || 0);
            if (iExo > 0 && page.items.length && y > haut()) y += o.entreExercices - o.entreQuestions;
            if (page.items.length && y + enteteH + hauteurBloc2 > basPage) nouvellePage();
            if (exo.grillePleine) hauteurBloc2 = hauteurPleine();

            page.items.push({
                // L'IDENTIFIANT SUIT LE BANDEAU. L'aperçu accroche dessus un
                // engrenage qui ouvre les réglages de CET exercice : sans lui,
                // il faudrait deviner de quel exercice vient un bandeau.
                type: 'exo', n: exo.rang || iExo + 1, suite: false, id: exo.id ?? null,
                titre: exo.titre, points: exo.points ?? null,
                x: zone.x, y, w: zone.w, h: o.bandeauH
            });
            y += o.bandeauH;
            if (consigneLignes.length) {
                // L'IDENTIFIANT SUIT LA CONSIGNE : c'est lui qui permet à
                // l'aperçu de la rendre modifiable d'un clic, comme le titre
                // et les questions.
                page.items.push({ type: 'consigne', id: exo.id ?? null, lignes: consigneLignes, ys: placeConsigne.ys, x: zone.x, y, w: zone.w - 2 });
                y += placeConsigne.h;
            }
            y += o.apresBandeau;

            const tousLesBlocs = grilles.map(g => g.item);
            for (let debut = 0; debut < grilles.length; debut += parLigne) {
                const rangee = grilles.slice(debut, debut + parLigne);
                if (y + hauteurBloc2 + entreRangees > basPage) {
                    nouvellePage();
                    page.items.push({
                        type: 'exo', n: exo.rang || iExo + 1, suite: true, id: exo.id ?? null,
                        titre: exo.titre, points: null,
                        x: zone.x, y, w: zone.w, h: o.bandeauH
                    });
                    y += o.bandeauH + o.apresBandeau;
                }
                // La rangée est CENTRÉE : plafonnées à `grilleMax`, deux
                // grilles sur une page couchée laissaient tout le vide à
                // droite, comme si la mise en page s'était arrêtée en chemin.
                const largeurRangee = rangee.length * cote + gap * (rangee.length - 1);
                const x0 = zone.x + (zone.w - largeurRangee) / 2;
                rangee.forEach((g, i) => {
                    total++;
                    if (numerote) numero++;
                    const gx = x0 + i * (cote + gap);
                    page.items.push({
                        type: 'grille', n: numerote ? numero : null, cle: g.cle, item: g.item,
                        // L'IDENTITÉ SUIT LA GRILLE, comme elle suit déjà le
                        // bandeau, la consigne et les questions. Sans elle,
                        // l'aperçu ne pouvait pas dire QUELLE grille on vient
                        // de cliquer — d'où Rémy : « on ne peut pas changer les
                        // calculs du 33 ». Le rang est celui du tirage, pas
                        // celui de la page : c'est lui qui indexe les retouches.
                        exoId: exo.id ?? null, iQ: debut + i,
                        // TOUS LES BLOCS DE L'EXERCICE, ATTACHÉS À CHACUN.
                        //
                        // Plusieurs rendus se règlent sur l'ENSEMBLE de la
                        // feuille et non sur le bloc qu'ils dessinent : les
                        // hiéroglyphes pour que le même bâton fasse la même
                        // taille partout, les disques et les rectangles pour
                        // que la plus grande figure donne l'échelle des
                        // autres. La fiche d'un exercice seul leur passait la
                        // liste ; celle d'un parcours ne la passait pas, et
                        // chaque bloc se calculait tout seul — d'où des signes
                        // deux fois plus petits d'une case à l'autre et des
                        // lignes de réponse à des hauteurs différentes.
                        // Rémy : « pourquoi ce décalage ? »
                        tous: tousLesBlocs,
                        x: gx, y, taille: cote,
                        // La boîte complète, pour les treillis larges (Garam)
                        // et les blocs qui ne sont pas carrés du tout.
                        boite: { x: gx, y, w: cote, h: hauteurBloc2 }
                    });
                });
                y += hauteurBloc2 + entreRangees;
            }
            // Le blanc qui suit une planche collée n'appartient plus à la
            // planche : c'est la mise en page générale qui l'ajoute.
            if (colles) y += o.entreQuestions;
            return;
        }

        // COMBIEN DE COLONNES INTERNES ?
        //
        // Le professeur tranche, exercice par exercice : vingt calculs en
        // quatre colonnes, six problèmes rédigés sur une seule. C'est la
        // décision de mise en page la plus fréquente, et l'automatisme ne
        // pouvait pas la deviner — il ne connaît ni le niveau de la classe ni
        // la place qu'un élève met à poser une opération.
        //
        // « auto » garde l'ancien comportement : le plus de colonnes possible,
        // à condition que CHAQUE question tienne sur une ligne de sa cellule
        // avec au moins `repMin` de pointillés derrière.
        const voulues = Number(exo.colonnes);
        const auto = !(Number.isFinite(voulues) && voulues > 0);
        let cols = 1;
        if (!auto) {
            cols = Math.max(1, Math.min(o.colonnesMax, Math.round(voulues)));
        } else {
            for (let c = maxCols; c >= 2; c--) {
                if (questions.length < c) continue;
                const cellW = (zoneW - o.gouttiere * (c - 1)) / c;
                const texteW = cellW - gouttiere(cellW) - o.repMin - 2;
                // Un générateur peut PROPOSER des choix sans que la fiche les
                // imprime : seuls les choix réellement imprimés comptent ici.
                if (questions.every(q => (!o.avecChoix || !q.choix)
                    && (q.fractions ? mesureurFractions(mesurer) : mesurer)(q.texte, o.taille) <= texteW)) { cols = c; break; }
            }
        }
        // UNE FRACTION NE SE COUPE PAS EN DEUX LIGNES. Un énoncé de texte qui
        // passe à la ligne reste lisible ; une comparaison de fractions, non :
        // la seconde fraction vient se poser sous la première, et l'on ne sait
        // plus ce qu'on compare. Quand la colonne demandée est trop étroite
        // pour les tenir, on en retire une — le réglage du professeur est un
        // souhait, pas un ordre de rendre la feuille illisible.
        // ET UN ÉNONCÉ À TROU NON PLUS. « 660 +  …  = 1 000 » coupé en deux
        // laisse le trou sur la première ligne et le « = 1 000 » sur la
        // seconde : l'élève écrit dans un blanc dont il ne voit plus la
        // consigne. Un texte ordinaire, lui, passe à la ligne sans dommage —
        // c'est pour cela qu'on ne regarde que les cellules à fraction ou à
        // trou.
        //
        // ET LES RÉPONSES SE RANGENT TOUTES AU MÊME ENDROIT. Sur une fiche
        // d'additions de fractions, « 5/6 + 2/6 = » laissait la place d'écrire
        // derrière, « 9/12 + 4/12 = » non : une question sur deux voyait sa
        // réponse basculer sous l'énoncé, et la feuille prenait l'air d'un
        // brouillon. Une colonne de moins remet tout le monde sur la ligne ;
        // c'est plus lisible ET plus dense que de doubler la hauteur de chaque
        // question. On ne le tente que sur un exercice homogène — vingt calculs
        // du même moule — car dans des problèmes rédigés, longs et courts
        // mélangés, la réponse sous l'énoncé est de toute façon la règle.
        let cellW, texteW, cellules;
        for (;;) {
            cellW = (zoneW - o.gouttiere * (cols - 1)) / cols;
            gouttiereNum = gouttiere(cellW);
            texteW = cellW - gouttiereNum;
            cellules = mesurerCellules();
            if (cols <= 1) break;
            // ET LA COUPURE DOIT CASSER QUELQUE CHOSE. « Plusieurs lignes »
            // n'est pas « illisible » : un problème rédigé passe à la ligne
            // entre deux mots. Voir `coupureCasseUneExpression` — mesuré sur
            // « Diviser par une Fraction », dont les huit derniers énoncés
            // sont des problèmes rédigés de quatre-vingt-dix caractères.
            //
            // ET ELLE S'APPLIQUE AUSSI QUAND LE PROFESSEUR A NOMMÉ SON
            // CHIFFRE — j'ai essayé le contraire, et la feuille l'a démenti.
            // « Diviser par une Fraction » demande deux colonnes et sortait en
            // une : rendre le réglage impératif lui a bien donné ses deux
            // colonnes, et trois questions sur seize y sont devenues
            // illisibles — « 2/5 ÷ 5/9 = …/… × » puis, seule au bord droit,
            // une barre de fraction sans numérateur. Photographié. Le remède
            // était dans l'énoncé, pas dans la règle : voir
            // `divisionFractions.js`, où la multiplication passe maintenant à
            // la ligne EXPRÈS.
            //
            // ET UN TROU NE SE NÉGOCIE PAS. Une épreuve déjà écrite l'a dit
            // avant moi : « Six cent soixante + ? = mille cinquante-deux »
            // sur quatre colonnes doit en perdre, quel que soit l'endroit de
            // la coupure — dans un énoncé à compléter, la ligne ENTIÈRE est
            // l'exercice. Le raffinement ne vaut donc que pour les cellules à
            // fraction sans trou : ce sont elles, les problèmes rédigés.
            if (cellules.some(c => c.coupee && (c.trou || (c.fractions && c.casse)))) {
                cols--; continue;
            }
            // UN TABLEAU RESSERRÉ EST UN TABLEAU OÙ L'ON N'ÉCRIT PLUS. Ses cases
            // se rétrécissent pour tenir dans la colonne ; en dessous d'un
            // centimètre et demi, l'élève n'a plus la place d'y poser un nombre
            // à deux chiffres. Une colonne de moins lui rend cette place.
            if (cellules.some(c => c.tableau && c.tableau.serre)) { cols--; continue; }
            // ET CELLE-CI VAUT POUR TOUT LE MONDE, RÉGLAGE COMPRIS.
            //
            // Je l'avais réservée au mode automatique : le professeur ayant
            // nommé son nombre de colonnes, il me semblait avoir tranché
            // lui-même la question — réponses sur la ligne à trois colonnes,
            // ou réponses sous l'énoncé à quatre. Rémy a vu la feuille et
            // tranché dans l'autre sens : « mets les pointillés après le = et
            // pas à la ligne », deux fois le même jour, sur deux fiches. La
            // réponse AU BOUT DE LA LIGNE passe donc avant le nombre de
            // colonnes ; celui-ci cède d'une unité, et il n'en faut qu'une.
            if (cols > 2 && exerciceHomogene(cellules) && !reponsesRegulieres(cellules)) { cols--; continue; }
            break;
        }
        // Faute de mieux, on aligne par le bas : toutes les réponses dessous.
        if (exerciceHomogene(cellules) && !reponsesRegulieres(cellules)) {
            for (const c of cellules) if (c.memeLigne) { c.memeLigne = false; c.h += c.hRep || ligneRep; }
        }
        colonnesParExo.push(cols);

        // Les cellules, pré-mesurées : la pagination a besoin des hauteurs
        // avant de poser quoi que ce soit.
        function mesurerCellules() { return questions.map((q, iQ) => {
            const mes = q.fractions ? mesureurFractions(mesurer) : mesurer;
            const brut = texteImprime(q.texte, q.reponse, q.trou);
            const lignes = couperEnLignes(brut, texteW, o.taille, mes);
            // UN RETOUR À LA LIGNE VOULU N'EST PAS UNE COUPURE.
            //
            // Plus bas, une cellule à trou ou à fraction qui tient sur
            // plusieurs lignes fait retirer une colonne : un « 660 + … =
            // 1 000 » coupé en deux laisse le trou d'un côté et sa suite de
            // l'autre. La règle disait « plusieurs lignes » ; elle voulait
            // dire « coupée ». La différence n'existait pas tant qu'un énoncé
            // s'écrivait d'un trait — elle est apparue avec ceux qui vont à la
            // ligne EXPRÈS : « Soit f(x) = 3x + 8. », puis « Complète : », puis
            // la phrase à trous. Trois lignes voulues, comptées comme trois
            // lignes subies : les fonctions ne sortaient plus JAMAIS qu'en une
            // colonne, quel que soit le réglage, et vingt questions occupaient
            // trois pages.
            const lignesVoulues = brut.split('\n').length;
            const choix = (o.avecChoix && q.choix && q.choix.length) ? q.choix.slice() : null;
            // LES RÉPONSES PROPOSÉES SE RANGENT DANS LA LARGEUR DE LA CASE.
            //
            // Rémy : « quand tu mets proposer les réponses (donc un qcm),
            // parfois, les réponses se chevauchent (du coup mettre sur deux
            // ligne) ». Elles étaient écrites d'un trait, à la suite, sans
            // regarder où la case finissait : sur trois ou quatre colonnes,
            // la quatrième réponse passait sur l'énoncé de la question
            // voisine. Voir `rangerLesChoix` : autant de lignes qu'il en faut,
            // et la hauteur de la cellule les compte.
            const choixLignes = choix
                ? rangerLesChoix(choix, texteW, (t) => mes(String(t), o.taille * CORPS_DES_CHOIX), o.taille)
                : null;
            const hChoix = choixLignes ? choixLignes.length * o.interligne : 0;
            // LE TROU DANS L'ÉNONCÉ. « 82 041 = 80 000 +      + 40 + 1 » porte
            // déjà la place où l'on écrit : lui ajouter des pointillés au bout
            // ferait deux endroits pour une seule réponse.
            // ET IL PEUT Y EN AVOIR PLUSIEURS : un encadrement en demande
            // DEUX, une de chaque côté du nombre. Voir `trousDe`.
            let trou = null, trouDessine = false;
            const trous = [];
            for (let i = 0; i < lignes.length && !trouDessine; i++) {
                for (const t of trousDe(lignes[i])) {
                    // Un trou au milieu d'une FRACTION porte déjà sa place : la
                    // fraction la dessine à son étage. Voir
                    // `trouDessineParUneFraction`.
                    if (trouDessineParUneFraction(lignes[i], t)) { trouDessine = true; break; }
                    trous.push({ ...t, ligne: i });
                }
            }
            if (trouDessine) trous.length = 0;
            // `trou` RESTE LE PREMIER, et tout ce qui le lisait continue de
            // marcher : la hauteur de la cellule, la règle « la réponse va
            // dans l'énoncé », le corrigé qui pose la bonne réponse dans le
            // trou. Les suivants ne servent qu'au tracé.
            if (trous.length) trou = trous[0];
            // La réponse va SUR la ligne de l'énoncé quand il reste assez de
            // pointillés ; sinon dessous, en pleine largeur de cellule.
            //
            // UNE INTERROGATION SUIT LA MÊME RÈGLE QUE LE RESTE.
            //
            // Elle renvoyait TOUTES les réponses à la ligne du dessous, même
            // « quatre cent cinquante-neuf = » dont la réponse tient en trois
            // chiffres : une demi-page de blanc, et deux fois moins de
            // questions par feuille. L'idée était de laisser de la place pour
            // écrire — mais la place, ce sont les pointillés qui vont JUSQU'AU
            // BOUT DE LA COLONNE, et ils y vont déjà. Quand l'énoncé ne laisse
            // pas de quoi écrire, la réponse passe dessous : c'est la même
            // règle, et elle suffit.
            // LE TABLEAU DE L'ÉNONCÉ, s'il y en a un : il se dessine sous le
            // texte, et c'est LUI qu'on remplit — la réponse ne va donc ni au
            // bout de la ligne ni sur des pointillés en dessous.
            const tableau = q.tableau ? mesurerTableau(q.tableau, texteW, o, mes) : null;
            // LE SCHÉMA DES BONDS, s'il y en a un. Il se mesure comme le
            // tableau et se pose comme lui ; mais lui NE PREND PAS la place de
            // la réponse — voir `mesurerBonds`.
            const bonds = q.bonds ? mesurerBonds(q.bonds, texteW, o, mes) : null;
            // LE SCHÉMA DE LA FIGURE, s'il y en a un. Il se pose comme les
            // bonds, et comme eux il NE PREND PAS la place de la réponse : un
            // dessin coté est l'ÉNONCÉ, pas le brouillon. Rémy : « avec des
            // shémas évidemment ».
            const figure = q.figure ? mesurerFigure(q.figure, texteW, o, mes) : null;
            // LA PLACE DEMANDÉE L'EMPORTE SUR LA PLACE DISPONIBLE.
            //
            // Rémy, sur la fiche des grandeurs composées : « pourquoi tu mets
            // qqs pointillés pour la première question ? il faut au moins une
            // ligne de pointillés en plus. »
            //
            // Ce qui se passait : quand l'énoncé tient sur UNE ligne et qu'il
            // reste 11 mm derrière, la réponse se met au bout de cette ligne —
            // une trentaine de millimètres de pointillés, et rien dessous. La
            // règle est bonne pour un calcul mental (« 7 × 8 = ..... »), elle
            // est fausse dès que le professeur a demandé de la place pour
            // RÉDIGER : sur la même feuille, une question courte recevait un
            // bout de ligne et la suivante, plus longue, deux lignes pleines.
            // La place à écrire dépendait de la longueur de la QUESTION, ce qui
            // n'a aucun sens — elle dépend de ce qu'on attend de la RÉPONSE.
            //
            // Dès que `lignesReponse` est demandé, on descend donc toujours
            // sous l'énoncé. Sans réglage, rien ne change.
            // ── LA PLACE PEUT ÊTRE DEMANDÉE PAR LA QUESTION ELLE-MÊME ────────
            //
            // RÉMY, carnet du 24 octobre, sur la réciproque de Pythagore :
            // « Quand tu demandes quel est le côté le plus long, une seule
            // ligne suffit pour répondre. Quand on demande si le triangle
            // est rectangle (et qu'il faut calculer), tu peux laisser un peu
            // plus de ligne (6 de pointillé) ».
            //
            // `lignesReponse` est un réglage de FEUILLE : il donne la même
            // place à toutes les questions. Or le même exercice mêle une
            // question à un mot et un raisonnement en trois temps — leur
            // donner la même place, c'est gâcher une demi-page sur l'une ou
            // étrangler l'autre. La question sait, elle, ce qu'elle attend :
            // elle le déclare (`meta.lignesPapier`), et ce qu'elle déclare
            // passe devant le réglage de la feuille.
            const nRepQ = Math.max(0, Math.round(Number(q.lignes) || 0));
            const nRep = nRepQ || Math.max(0, Math.round(Number(o.lignesReponse) || 0));
            const placeDemandee = nRep > 0;
            // UNE LIGNE D'ÉCRITURE VAUT SEPT MILLIMÈTRES — le même chiffre
            // que le menu de la feuille (`7 * o.lignesReponse`), pour que six
            // lignes demandées ici et six lignes demandées là-bas donnent la
            // même hauteur.
            const hRep = nRepQ ? Math.max(o.ligneReponse, 7 * nRepQ) : ligneRep;
            // LA PLACE QU'IL FAUT DÉPEND DE CE QU'ON ÉCRIT DEDANS.
            //
            // `repMin` vaut onze millimètres — de quoi poser deux ou trois
            // chiffres à la main. C'est la bonne mesure pour « 137 » et une de
            // trop pour « 32 » : sur une fiche à quatre colonnes, huit
            // millimètres restaient derrière le « = » et toutes les réponses
            // passaient à la ligne du dessous. Rémy, sur deux fiches le même
            // jour : « mets les pointillés après le = et pas à la ligne »,
            // « mets les pointillés après le = ».
            //
            // On mesure donc la réponse ATTENDUE, comme le fait déjà le trou
            // d'un énoncé (voir `texteImprime`), et l'on ne demande jamais PLUS
            // que `repMin` : la borne ne peut que descendre, et seulement pour
            // les réponses courtes.
            // ET LE PLANCHER EST CELUI DE LA MAIN, PAS CELUI DU TEXTE.
            //
            // Rémy, sur le PDF : « Réponds en h. ‥‥ » — six millimètres de
            // pointillés collés au bord de la page, sur lesquels on n'écrit
            // rien. Le plancher valait six : c'est la largeur de la réponse la
            // plus courte qu'on puisse MESURER, mais ce n'est pas la réponse
            // qu'il faut loger, c'est l'écriture d'un élève.
            //
            // HUIT, ET PAS DAVANTAGE. C'est le chiffre que le test des
            // pointillés nomme déjà — « une cellule qui laisse huit millimètres
            // derrière le "=" peut porter la réponse courte » —, et il vient
            // d'une règle de Rémy qu'on ne casse pas : « mets les pointillés
            // après le = et pas à la ligne ». Monter plus haut renverrait sous
            // l'énoncé des réponses qu'il veut au bout de la ligne. Ce qui ne
            // tient pas dans huit descend, et y trouve toute la largeur.
            const besoinRep = Math.min(o.repMin,
                Math.max(8, mes(String(q.reponse ?? ''), o.taille) + 3));
            const memeLigne = !placeDemandee && !trou && !trouDessine && !choix && !tableau
                && !bonds && !figure && lignes.length === 1
                && cellW - gouttiereNum - mes(lignes[0], o.taille) - 2 >= besoinRep;
            // LES FRACTIONS S'ÉCRIVENT EN COLONNE, comme au tableau : le
            // numérateur au-dessus du trait, le dénominateur dessous. Il leur
            // faut donc plus d'une ligne de hauteur, et le texte descend
            // d'autant pour que le numérateur ne monte pas dans la question du
            // dessus.
            const supp = q.fractions ? o.interligne * 0.85 : 0;
            // ET LA FRACTION SE POSE AU MILIEU DE LA PLACE QU'ON LUI A FAITE.
            //
            // Rémy, sur le polycopié en tableau : « pour les fractions pour le
            // poly, ce n'est carrément pas centré verticalement ». MESURÉ sur
            // le PDF : la place réservée va de 0 à 9,62 mm (`supp` + une
            // ligne), et l'encre de la fraction allait de 4,42 à 12,38 —
            // 4,4 mm de blanc au-dessus du numérateur, et le dénominateur
            // 2,8 mm SOUS la place, barré par le trait de la rangée.
            //
            // `supp` descendait le texte d'autant « pour que le numérateur ne
            // monte pas dans la question du dessus » : c'était juste du temps
            // où la fraction était centrée sur la hauteur des caractères.
            // Depuis que SON TRAIT EST LA LIGNE D'ÉCRITURE, elle descend d'un
            // corps sous cette ligne, et le décalage est devenu de trop.
            //
            // L'encre d'une fraction court d'un corps au-dessus de la ligne
            // d'écriture à 1,04 corps dessous (`ENCRE_FRACTION`, ce que trace
            // `dessinerLigne`). On la centre dans `supp + interligne` : la
            // HAUTEUR de la cellule ne change pas — donc ni les pages, ni le
            // nombre de questions par feuille —, seul le texte remonte.
            // Tout ce qui vient SOUS les lignes (réponse, choix, tableau)
            // garde sa place : voir `sousLesLignes`.
            const dy = q.fractions
                ? Math.max(0, (supp + o.interligne
                    - (ENCRE_FRACTION.dessus + ENCRE_FRACTION.dessous) * o.taille) / 2)
                : 0;
            // « Des lignes en pointillé qui ne servent à rien », disait Rémy du
            // tableau des fonctions : sous un tableau qu'on remplit, elles ne
            // sont pas seulement inutiles, elles proposent un second endroit
            // pour la même réponse.
            // ET UN QCM NON PLUS : LA RÉPONSE EST LA CASE QU'ON COCHE. Rémy : « tu
            // laisses les pointillés qui servaient auparavant à écrire la
            // réponse mais du coup, là ce n'est plus utile ». (On les gardait
            // exprès — « sur du papier, on écrit encore à la main à côté des
            // cases » — : deux endroits pour une réponse, et sept millimètres
            // de plus à chaque question.) Ils ne restent que si le professeur
            // a DEMANDÉ des lignes sur la FEUILLE (`o.lignesReponse`) : c'est
            // alors de la place pour chercher, pas pour répondre. Les lignes
            // qu'un exercice déclare pour lui-même (`q.lignes` — « écris ton
            // calcul, puis la réponse ») cèdent : elles disaient où RÉPONDRE,
            // et l'on répond maintenant en cochant.
            const lignesDeLaFeuille = Math.round(Number(o.lignesReponse) || 0) > 0;
            const sansPointilles = trou || trouDessine || memeLigne || (tableau && tableau.aRemplir)
                || (!!choix && !lignesDeLaFeuille);
            // LES MÊMES MARGES QUE LE TABLEAU, et pas deux réglages de plus :
            // un dessin posé sous un énoncé a le même besoin d'air qu'un
            // tableau posé sous un énoncé, et deux boutons pour une seule
            // question se répondent un jour l'un à l'autre.
            const hBonds = bonds ? o.avantTableau + bonds.h + o.apresTableau : 0;
            const hFigure = figure ? o.avantTableau + figure.h + o.apresTableau : 0;
            // LA HAUTEUR DU TABLEAU, DITE UNE FOIS : elle entre dans la hauteur
            // de la cellule ET dans l'endroit où commencent les pointillés —
            // voir `rep`, plus bas, qui l'avait oubliée.
            const hTableau = tableau ? o.avantTableau + tableau.h + o.apresTableau : 0;
            const h = supp + hauteurDesLignes(o, lignes.length, !!q.fractions)
                + hChoix
                + hTableau
                + hBonds + hFigure
                + (sansPointilles ? 0 : hRep);
            // `iQ` : le rang de la question DANS SON EXERCICE. C'est la seule
            // chose qui permette, depuis l'aperçu, de désigner celle qu'on
            // veut retirer ou retirer au sort — le numéro imprimé, lui, court
            // sur toute la feuille et saute les exercices non numérotés.
            return { lignes, coupee: lignes.length > lignesVoulues,
                casse: coupureCasseUneExpression(lignes),
                choix, choixLignes, hChoix, memeLigne, trou, trous, trouDessine, tableau, hTableau, bonds, hBonds,
                figure, hFigure, sansPointilles, h,
                // CE QUE LA QUESTION A DEMANDÉ voyage avec sa cellule : le
                // traceur, plus bas, n'a plus accès à `q`.
                nRep, hRep,
                dy, sousLesLignes: supp + hauteurDesLignes(o, lignes.length, !!q.fractions),
                mes, iQ, fractions: !!q.fractions };
        }); }

        /** Vingt questions du même moule : une ligne, pas de trou, pas de QCM. */
        function exerciceHomogene(cells) {
            return cells.length > 1
                && cells.every(c => !c.trou && !c.choix && !c.tableau && !c.bonds && !c.figure
                    && c.lignes.length === 1);
        }
        /** Les réponses sont-elles toutes au même endroit ? */
        function reponsesRegulieres(cells) {
            return cells.every(c => c.memeLigne) || cells.every(c => !c.memeLigne);
        }

        const consigneLignes = exo.consigne
            ? couperEnLignes(exo.consigne, zone.w - 2, o.tailleConsigne, mesurer)
            : [];
        const placeConsigne = placerConsigne(consigneLignes, o.tailleConsigne, exo.consigneEnColonnes);
        const enteteH = o.bandeauH + placeConsigne.h + o.apresBandeau;

        // L'exercice commence-t-il sur cette page ? Il faut le bandeau, la
        // consigne et au moins la première rangée — un bandeau seul en bas de
        // page est exactement ce qui fait « amateur ».
        const premiereRangeeH = Math.max(...cellules.slice(0, cols).map(c => c.h));
        if (iExo > 0 && page.items.length && y > haut()) y += o.entreExercices - o.entreQuestions;
        if (page.items.length && y + enteteH + premiereRangeeH > basPage) nouvellePage();

        // UN EXERCICE D'UN SEUL TENANT, si le professeur le demande.
        //
        // Par défaut la feuille coupe où elle peut et pose un bandeau
        // « (suite) » en haut de la page suivante : c'est ce qui remplit le
        // papier, et une photocopie coûte. Mais un exercice de rédaction coupé
        // en deux se corrige mal, et l'on veut parfois qu'il commence en haut
        // d'une page quitte à laisser du blanc.
        //
        // On ne le fait QUE si le bloc tient sur une page vide : autrement il
        // faudrait le repousser indéfiniment, et la feuille n'aurait jamais de
        // fin.
        if (exo.insecable && page.items.length) {
            let hBloc = enteteH;
            for (let d = 0; d < cellules.length; d += cols) {
                hBloc += Math.max(...cellules.slice(d, d + cols).map(c => c.h)) + o.entreQuestions;
            }
            if (y + hBloc > basPage && hBloc <= basPage - haut()) nouvellePage();
        }

        const poserBandeau = (suite) => {
            page.items.push({
                type: 'exo', n: exo.rang || iExo + 1, suite, id: exo.id ?? null,
                titre: exo.titre, points: exo.points ?? null,
                x: zone.x, y, w: zone.w, h: o.bandeauH
            });
            y += o.bandeauH;
            if (!suite && consigneLignes.length) {
                // L'IDENTIFIANT SUIT LA CONSIGNE : c'est lui qui permet à
                // l'aperçu de la rendre modifiable d'un clic, comme le titre
                // et les questions.
                page.items.push({ type: 'consigne', id: exo.id ?? null, lignes: consigneLignes, ys: placeConsigne.ys, x: zone.x, y, w: zone.w - 2 });
                y += placeConsigne.h;
            }
            y += o.apresBandeau;
        };
        poserBandeau(false);

        // Les rangées, de gauche à droite puis de haut en bas : l'ordre de
        // lecture naturel, et la numérotation le suit.
        for (let debut = 0; debut < cellules.length; debut += cols) {
            const rangee = cellules.slice(debut, debut + cols);
            const rangeeH = Math.max(...rangee.map(c => c.h));

            // PAS DE VEUVE : UNE PAGE ENTIÈRE POUR UNE SEULE QUESTION.
            //
            // Mesuré en composant 287 pages — toutes les tailles d'exercice de
            // 1 à 60 questions, en portrait, en paysage et en interrogation :
            // trois fois, la DERNIÈRE rangée d'un exercice tombait seule sur
            // une page neuve, sous un bandeau « (suite) ». Une feuille de
            // photocopie pour une question, et le professeur qui la distribue
            // le voit tout de suite.
            //
            // La règle typographique est vieille comme l'imprimerie : on ne
            // laisse pas une ligne seule de l'autre côté du pli. Quand il ne
            // reste que DEUX rangées et qu'elles ne tiennent pas ensemble ici,
            // on les emmène toutes les deux sur la page suivante plutôt que
            // d'en abandonner une.
            //
            // ON NE LE FAIT QUE SI LES DEUX TIENNENT SUR UNE PAGE VIDE :
            // autrement on les repousserait indéfiniment, et la feuille
            // n'aurait pas de fin. Et le coût est assumé : un blanc en bas de
            // la page précédente, contre une page entière gaspillée.
            const restantes = Math.ceil((cellules.length - debut) / cols);
            let veuve = false;
            if (restantes === 2) {
                const derniere = cellules.slice(debut + cols);
                const derniereH = Math.max(...derniere.map(c => c.h));
                const ensemble = rangeeH + o.entreQuestions + derniereH;
                veuve = (y + rangeeH <= basPage)          // celle-ci passerait…
                    && (y + ensemble > basPage)           // …mais pas l'autre
                    && (haut() + ensemble <= basPage);    // et les deux tiennent ailleurs
            }

            if (y + rangeeH > basPage || veuve) {
                nouvellePage();
                poserBandeau(true);
            }
            // LE CADRE D'UNE CASE DE CETTE RANGÉE, dit une fois pour les cases
            // pleines ET pour les vides qui finissent la rangée (plus bas). Il
            // déborde de `padTableau` de chaque côté : deux cases voisines
            // partagent alors exactement leur trait.
            //
            // `bande` COMPTE LES RANGÉES, PAS LES QUESTIONS. Alterner par
            // question teindrait une case sur deux en damier sur une feuille à
            // trois colonnes — on ne suivrait plus une ligne, qui est
            // précisément ce que l'alternance sert à faire.
            const xDeLaCase = (iCell) => zoneX + iCell * (cellW + o.gouttiere);
            const cadreDeLaCase = (iCell) => (styleT ? {
                x: xDeLaCase(iCell) - o.padTableau, y: y - o.padTableau,
                w: cellW + o.padTableau * 2, h: rangeeH + o.padTableau * 2,
                bande: styleT.zebre ? Math.floor(debut / cols) % 2 : 0,
                // CE QU'IL FAUT POUR LE TRACER, et les deux rendus n'ont plus
                // rien à savoir : l'épaisseur en mm, les deux couleurs en RVB.
                trait: styleT.trait, filet: styleT.filet, fond: styleT.fond,
                // QUELS CÔTÉS TRACER — `null` veut dire les quatre.
                //
                // « bords extérieurs ou non » : sans eux, il ne reste que les
                // traits qui SÉPARENT deux cases. Un côté est extérieur quand
                // il n'a pas de voisin — première rangée en haut, dernière en
                // bas, première colonne à gauche, dernière à droite. La
                // dernière colonne est celle du TABLEAU (`cols`), plus celle
                // de la rangée : une rangée incomplète est finie par des cases
                // vides, qui sont des voisines comme les autres.
                //
                // ET UNE PAGE QUI SE COUPE OUVRE LE TABLEAU EN BAS. C'est ce
                // qu'on veut : le tableau n'a pas de cadre, donc il n'en a pas
                // davantage au bord d'une page.
                cotes: styleT.bords ? null : {
                    h: debut > 0, b: debut + cols < cellules.length,
                    g: iCell > 0, d: iCell < cols - 1
                }
            } : null);
            rangee.forEach((cell, iCell) => {
                total++;
                if (numerote) numero++;
                const x = xDeLaCase(iCell);
                const texteX = x + gouttiereNum;
                let rep = null, repsSup = [];
                if (cell.tableau && cell.tableau.aRemplir) {
                    // Rien : le tableau est la place pour répondre.
                } else if (cell.trouDessine) {
                    // Rien non plus : la FRACTION porte sa propre place, à
                    // l'étage vide. Rémy : « la réponse est le terme manquant
                    // dans la fraction ».
                } else if (cell.trou) {
                    // On écrit DANS l'énoncé, à l'endroit du trou : le trait à
                    // remplir se pose sous ce blanc, et le champ du PDF dessus.
                    const place = (t) => {
                        const ligne = cell.lignes[t.ligne];
                        return {
                            x: texteX + cell.mes(ligne.slice(0, t.debut), o.taille),
                            // `pasDeLigne`, ET NON `o.interligne` : dans une
                            // cellule à fractions les lignes sont à 1,85
                            // interligne l'une de l'autre. VU sur la feuille
                            // « Histoires de Fractions » : le pointillé d'un
                            // trou de la SECONDE ligne flottait 4,4 mm
                            // au-dessus d'elle, entre le « = » et la parenthèse.
                            y: y + cell.dy + o.taille + t.ligne * pasDeLigne(o, cell.fractions) + 0.9,
                            w: cell.mes(ligne.slice(t.debut, t.fin), o.taille),
                            dansLeTexte: true
                        };
                    };
                    rep = place(cell.trou);
                    // LES AUTRES TROUS DE LA MÊME QUESTION — un encadrement en
                    // a deux. Ils ne portent pas de champ de formulaire pour
                    // l'instant : voir `pdfItems`, qui les dessine.
                    repsSup = (cell.trous || []).slice(1).map(place);
                } else if (cell.choix && cell.sansPointilles) {
                    // Rien : sur un QCM, on répond en cochant. Voir
                    // `sansPointilles` dans `mesurerCellules`.
                } else if (cell.memeLigne) {
                    // Les pointillés continuent la ligne d'écriture : même
                    // hauteur que la ligne de base du texte.
                    const finTexte = texteX + cell.mes(cell.lignes[0], o.taille) + 2;
                    rep = {
                        x: finTexte, y: y + cell.dy + o.taille,
                        w: Math.min(x + cellW - finTexte, o.repMax)
                    };
                } else {
                    // PLUSIEURS LIGNES POUR RÉDIGER, pas une seule au milieu du
                    // blanc. Rémy, sur les vitesses : « place pour les calculs et
                    // la réponse ». On demandait trois lignes et l'on obtenait
                    // trois lignes de VIDE avec un unique trait au fond : on écrit
                    // sur des lignes, on n'écrit pas dans une marge.
                    const nRep = Math.max(1, cell.nRep || 1);
                    const pas = (cell.hRep || ligneRep) / nRep;
                    rep = {
                        x: texteX,
                        // `hBonds` ET `hFigure` SONT DANS CE CALCUL, sans quoi
                        // les pointillés de la réponse se posent EN PLEIN
                        // MILIEU du schéma : la hauteur était comptée dans la
                        // cellule, mais pas dans l'endroit où la réponse
                        // commence.
                        //
                        // LE MÊME DÉFAUT DEUX FOIS, À LA MÊME LIGNE : il avait
                        // été payé pour les bonds, et le schéma de figure l'a
                        // refait le jour où on l'a ajouté. VU SUR LA FEUILLE
                        // IMPRIMÉE : le trait de réponse traversait les huit
                        // rectangles de la page. Tout canal de dessin qu'on
                        // ajoutera ensuite devra s'écrire ICI aussi.
                        //
                        // ET UNE TROISIÈME FOIS, LE 2 DÉCEMBRE : LE TABLEAU.
                        // Jusque-là un tableau avait toujours une case à
                        // remplir, donc pas de pointillés. « Lire un Tableau »
                        // en pose un PLEIN — on y lit, on répond dessous — et,
                        // VU SUR LA FEUILLE, le trait de réponse traversait la
                        // rangée des x. Sa hauteur était comptée dans la
                        // cellule (`h`), pas ici.
                        y: y + cell.sousLesLignes
                            + (cell.hChoix || 0)
                            + (cell.hBonds || 0) + (cell.hFigure || 0) + (cell.hTableau || 0) + pas * 0.72,
                        w: texteW, lignes: nRep, pas
                    };
                }
                // LA BOÎTE DE SAISIE, pour la fiche remplissable. Les
                // pointillés ne sont qu'un trait de base ; un champ de
                // formulaire, lui, a une hauteur. On la pose À CHEVAL sur ce
                // trait — c'est là que l'élève écrirait à la main, donc c'est
                // là que le curseur doit clignoter.
                if (rep) {
                    rep.h = Math.min(o.champH, ligneRep || o.champH);
                    rep.champY = rep.y - rep.h * 0.78;
                    rep.nom = `q${total}`;
                }
                repsSup.forEach((r, i) => {
                    r.h = Math.min(o.champH, ligneRep || o.champH);
                    r.champY = r.y - r.h * 0.78;
                    r.nom = `q${total}b${i + 1}`;
                });
                // LE TABLEAU, POSÉ. Sa géométrie est mesurée plus haut ; il ne
                // lui manquait que le coin où le tracer, et ce coin dépend de la
                // hauteur du texte qui le précède.
                const tableau = cell.tableau ? {
                    ...cell.tableau,
                    x: texteX,
                    y: y + cell.sousLesLignes
                        + (cell.hChoix || 0) + o.avantTableau
                } : null;
                // LE SCHÉMA, POSÉ. Même coin que le tableau — ils ne cohabitent
                // pas sur une même question, et le jour où ça arriverait, c'est
                // ici qu'on les empilerait.
                const bonds = cell.bonds ? {
                    ...cell.bonds,
                    x: texteX,
                    y: y + cell.sousLesLignes
                        + (cell.hChoix || 0) + o.avantTableau
                } : null;
                // LE SCHÉMA DE LA FIGURE, POSÉ. Sous le texte comme les
                // bonds, et APRÈS eux si jamais les deux se croisaient.
                const figure = cell.figure ? {
                    ...cell.figure,
                    x: texteX,
                    y: y + cell.sousLesLignes
                        + (cell.hChoix || 0) + cell.hBonds + o.avantTableau
                } : null;
                page.items.push({
                    type: 'q', n: numerote ? numero : null,
                    tableau, bonds, figure,
                    // LE CADRE DE LA CASE, quand la fiche est en tableau.
                    cadre: cadreDeLaCase(iCell),
                    // D'où vient cette question : de quel exercice, à quel rang.
                    exoId: exo.id ?? null, iQ: cell.iQ,
                    lignes: cell.lignes, x, y, dy: cell.dy, texteX, texteW,
                    fractions: cell.fractions,
                    choix: cell.choix,
                    // OÙ CHAQUE RÉPONSE S'ÉCRIT : une liste par ligne, et pour
                    // chacune son décalage depuis `texteX`. Les deux rendus
                    // n'ont plus à décider où passer à la ligne — c'est
                    // précisément ce qu'ils faisaient chacun à sa façon.
                    choixLignes: cell.choixLignes,
                    choixY: cell.choix
                        ? y + cell.sousLesLignes
                        : null,
                    rep,
                    // VIDE LE PLUS SOUVENT : une question n'a qu'une réponse.
                    // On ne pose le tableau que quand il porte quelque chose,
                    // pour que les items restent lisibles au débogage.
                    ...(repsSup.length ? { repsSup } : {})
                });
            });
            // UN TABLEAU A DES LIGNES ENTIÈRES. Rémy : « Dans les présentations
            // en tableau, tu dessine des rectangles et non des lignes ». Six
            // questions sur quatre colonnes donnaient une rangée de quatre
            // cases puis une de DEUX : la feuille montrait un escalier de
            // boîtes, pas un tableau. MESURÉ sur sa fiche de parcours, trois
            // exercices de six questions : des rangées de « 4 2 4 2 4 2 »
            // cases.
            //
            // On finit donc la dernière rangée avec des cases VIDES, jusqu'au
            // bord droit. Elles ne portent ni numéro, ni énoncé, ni réponse —
            // seulement leur cadre —, et les deux rendus les tracent comme les
            // autres. `nbQuestions` ne les compte pas : ce ne sont pas des
            // questions.
            if (styleT) {
                for (let iCell = rangee.length; iCell < cols; iCell++) {
                    page.items.push({ type: 'case', exoId: exo.id ?? null, cadre: cadreDeLaCase(iCell) });
                }
            }
            y += rangeeH + o.entreQuestions;
        }
    });

    if (page.items.length) pages.push(page);
    return { pages, zone, opts: o, nbQuestions: total, page: page0,
        colonnes: colonnesParExo, departs: departsParExo };
}

/**
 * LA FEUILLE DE SOLUTIONS, en trois modes — parce qu'on ne s'en sert pas de la
 * même façon selon le moment.
 *
 *   COMPACT   « 1. 56  2. 42  3. 7 » — cinq colonnes, rien d'autre que les
 *             réponses. C'est la feuille qu'on tient d'une main en corrigeant
 *             trente copies : on cherche un numéro et on lit un nombre. Y
 *             ajouter l'énoncé ferait tourner la page, donc perdre le fil.
 *   NORMAL    « 1. 7 × 8 = 56 ». L'énoncé rappelé sert quand on corrige
 *             plusieurs jours après, ou quand une copie répond à côté et qu'on
 *             veut vérifier de quelle question il s'agissait.
 *   DÉTAILLÉ  l'énoncé, la réponse et l'EXPLICATION du générateur. C'est la
 *             feuille qu'on distribue après le contrôle, ou qu'on projette
 *             pour la correction collective.
 *
 * Les trois lisent les mêmes questions : c'est le texte de chaque ligne et le
 * nombre de colonnes qui changent, pas les données.
 */
// ULTRA : la réponse NUE, tassée, avec le barème quand c'est une interrogation.
//
// Rémy : « Pourquoi pour les réponses, tu passes une ligne entre chaque
// questions ? On pourrait faire un mode ultra compact où on a la réponse et si
// interrogation le nombre de points (d'une autre couleur). En tant que prof ça
// m'aide à corriger. »
//
// Le blanc qu'il voyait n'était pas un interligne : c'était l'ÉQUILIBRAGE. Le
// compact étale ses lignes pour occuper toute la page — ce qui est bien quand
// on projette le corrigé, et exactement ce qu'il ne faut pas quand on corrige
// une pile de copies, une règle sous la ligne. L'ultra ne s'étale pas : il tasse
// en haut, six colonnes, et l'on lit trente réponses d'un seul regard.
export const MODES_SOLUTION = ['ultra', 'compact', 'normal', 'detaille'];

/**
 * LE BARÈME D'UNE INTERROGATION, réparti tout seul sur la note.
 *
 * Un contrôle « sur 20 » dont les exercices totalisent 38 points n'est pas une
 * proposition à discuter, c'est une faute d'inattention que le professeur
 * devra rattraper à la main. On répartit donc au prorata du travail demandé —
 * le nombre de questions — puis on distribue les points restants aux exercices
 * dont la part a été le plus rabotée par l'arrondi. La somme vaut exactement
 * la note, sauf s'il y a plus d'exercices que de points : on laisse alors un
 * point à chacun, et c'est à l'appelant de le signaler.
 *
 * @param {Object} quantites - nombre de questions par identifiant d'exercice
 * @param {number} noteSur   - le total visé
 * @returns {Object} les points par identifiant
 */
export function repartirBareme(quantites, noteSur) {
    const points = {};
    const actifs = Object.keys(quantites).filter(id => quantites[id] > 0);
    Object.keys(quantites).forEach(id => { points[id] = 0; });
    if (!actifs.length) return points;

    // UN POINT PAR QUESTION. C'EST TOUT.
    //
    // Rémy : « si c'est un mode interro, par défaut c'est le nombre de points =
    // le nombre de questions ; c'est le prof qui corrige au besoin pour chaque
    // exercice. »
    //
    // ON RÉPARTISSAIT UNE NOTE SUR VINGT au prorata des questions, avec
    // arrondis et rattrapage des restes. Le calcul était juste et le résultat
    // inutilisable : douze questions d'un côté, trois de l'autre, cela donnait
    // « 16 points » et « 4 points » — des nombres que le professeur ne peut ni
    // prévoir ni expliquer à sa classe, et qu'il devait de toute façon
    // reprendre à la main. Pire, il n'y avait AUCUN moyen de savoir combien
    // valait une question : le même exercice ne pesait pas pareil selon ce
    // qu'il y avait à côté.
    //
    // Un point par question, c'est le barème que tout le monde connaît, celui
    // qu'on peut annoncer avant l'interrogation et vérifier après. Le total
    // devient le nombre de questions — et si le professeur veut une note sur
    // vingt, il corrige les cases qu'il veut : ce sont les siennes.
    actifs.forEach(id => { points[id] = Math.max(1, Math.round(quantites[id])); });
    return points;
}

export function composerSolutions(questions, opts, mesurer) {
    const mode = MODES_SOLUTION.includes(opts && opts.mode) ? opts.mode : 'compact';
    const colonnes = { ultra: 6, compact: 5, normal: 3, detaille: 1 }[mode];
    const o = {
        ...DEFAUTS, ...(opts || {}),
        // SIX COLONNES AU PLAFOND, PAS CINQ. L'ultra en demande six : des
        // réponses nues — « 289 », « 0,89 » — n'ont pas besoin de plus, et le
        // plafond à cinq écrasait silencieusement son réglage par défaut.
        colonnes: Math.max(1, Math.min(6, (opts && opts.colonnesSolutions) || colonnes))
    };

    /**
     * L'explication ne fait-elle que redire l'énoncé complété ?
     *
     * On compare ce qui compte — les chiffres, les signes et les lettres —
     * en ignorant les espaces, la ponctuation finale et la casse : « 7 × 8 =
     * 56. » et « 7 × 8 = » + « 56 » sont alors le même texte, et l'on n'écrit
     * pas deux fois la même ligne.
     */
    const noyau = (t) => String(t ?? '').toLowerCase()
        // Les blancs, la ponctuation de fin, les marques de réponse et le
        // « ? » de l'énoncé d'écran : rien de tout cela ne change ce qui est
        // DIT, et tout cela suffisait à faire croire deux textes différents.
        .replace(/[\u0001-\u0006]/g, '')
        .replace(/[\s\u00A0\u202F.?…]/g, '');
    // On compare l'explication à LA LIGNE DÉJÀ COMPOSÉE — énoncé + réponse en
    // place —, pas au texte brut : c'est elle qui sera imprimée juste au-dessus.
    const redit = (expl, pose) => noyau(expl) === noyau(pose);

    // La ligne d'une réponse. La FLÈCHE a disparu : elle n'existe pas dans les
    // polices d'un PDF, et « 7 × 8 = 56 » est de toute façon ce qu'on écrit au
    // tableau en corrigeant.
    const ligneDe = (q, n, points = 0) => {
        const rep = q.reponse ?? '';
        const tete = n == null ? '' : `${n}. `;      // un exercice non numéroté n'invente pas de numéro
        if (mode === 'ultra') {
            // Le barème SUIT la réponse et porte sa propre marque : c'est la
            // seule chose de la ligne qui ne soit pas la réponse, et on doit la
            // distinguer d'un coup d'œil sans la confondre avec elle.
            return `${tete}${DEBUT_REP}${rep}${FIN_REP}${BAREME(points)}`;
        }
        if (mode === 'compact') return `${tete}${DEBUT_REP}${rep}${FIN_REP}`;
        // La réponse va DANS le trou de l'énoncé quand il y en a un : la
        // recopier au bout donnait « 92 202 =    + 2 000 + 200 + 2 = 90 000 »,
        // une égalité fausse avec le trou toujours vide.
        const pose = reponseEnPlace(nettoyer(q.texte), rep);
        if (mode === 'normal') return `${tete}${pose}`;
        // UNE EXPLICATION QUI REDIT L'ÉNONCÉ N'EXPLIQUE RIEN.
        //
        // « 7 × 8 = » suivi de « 7 × 8 = 56. » écrit deux fois le même calcul,
        // et la seconde ligne n'apprend rien de plus que la première complétée.
        // Rémy : « tu marques deux fois le calcul = la solution, ça n'a pas
        // d'intérêt ». On la retire quand elle ne fait que reprendre l'énoncé
        // et sa réponse ; on la garde dès qu'elle dit AUTRE CHOSE — « car
        // 4 × 9 = 36 », la cascade d'une priorité, le chemin d'un problème.
        const expl = (q.explication || '').trim();
        return `${tete}${pose}${expl && !redit(expl, pose) ? '\n' + expl : ''}`;
    };

    // LES SECTIONS. Une feuille de solutions qui aligne « 1. 2  2. 9  3. 4 »
    // sur soixante numéros ne dit plus à quel exercice on en est : le
    // professeur compte les lignes pour retrouver où commence l'exercice 3.
    // Un intertitre par exercice — avec son barème quand c'est une
    // interrogation — le lui dit d'un coup d'œil.
    const sections = (opts && opts.sections) || null;
    const items = [];
    if (sections && sections.length) {
        // LE CORRIGÉ COMPTE COMME LA FEUILLE. Si les questions repartent à 1 à
        // chaque exercice, le corrigé aussi — sinon le professeur corrige la
        // question 14 d'une feuille qui n'en a que huit par exercice. Et un
        // exercice non numéroté sur la feuille ne l'est pas davantage ici : on
        // lit alors les réponses dans l'ordre, ce qui est exactement ce qu'on
        // fait devant six grilles de sudoku.
        let n = 0;
        sections.forEach((sec, i) => {
            const qs = sec.questions || [];
            if (!qs.length) return;
            const bareme = sec.points ? ` — ${sec.points} pt${sec.points > 1 ? 's' : ''}` : '';
            // LE NUMÉRO D'EXERCICE EST CELUI DE LA FEUILLE, pas celui d'ici.
            //
            // Rémy : « j'ai l'impression d'un problème d'ordre ». Le corrigé ne
            // reçoit que les exercices qui ont des questions écrites — un
            // appariement se corrige sur son propre dessin — et il comptait
            // 1, 2, 3 sur CETTE liste-là. Son « Exercice 1 » était donc
            // l'exercice 2 de la feuille, et le professeur cherchait sur la
            // mauvaise moitié de la page.
            const rang = Number(sec.rang) || (i + 1);
            items.push({ titre: true, texte: `Exercice ${rang} — ${sec.titre}${bareme}` });
            // ET LES NUMÉROS DE QUESTION REPRENNENT LÀ OÙ LA FEUILLE LES A LAISSÉS.
            // `depart` vient de `composerBlocs`, qui les a posés : on rapporte
            // ce qui a été fait, on ne le recalcule pas — deux compteurs pour
            // la même numérotation finissent par compter différemment.
            if (Number(sec.depart) > 0) n = Number(sec.depart) - 1;
            if (o.numerotation === 'exercice') n = 0;
            const numerote = sec.numeroter !== false;
            // CE QUE VAUT UNE QUESTION. L'intertitre porte le total de
            // l'exercice ; en corrigeant, ce qu'on additionne, c'est la ligne.
            // Les points d'un exercice se partagent également entre ses
            // questions — c'est ce que fait tout le monde —, arrondis au
            // demi-point, la plus petite unité qu'on écrive vraiment sur une
            // copie.
            const parQuestion = sec.points
                ? Math.round((sec.points / qs.length) * 2) / 2
                : 0;
            qs.forEach(q => items.push({
                texte: numerote ? ligneDe(q, ++n, parQuestion) : ligneDe(q, null, parQuestion)
            }));
        });
    } else {
        questions.forEach((q, i) => items.push({ texte: ligneDe(q, i + 1) }));
    }

    // En détaillé les entrées respirent : deux explications collées l'une à
    // l'autre se lisent comme un seul paragraphe.
    // L'ULTRA NE RESPIRE PAS, C'EST TOUT SON PROPOS. 0,4 mm au lieu de 1,4 :
    // les réponses se touchent presque, et la page en tient trois fois plus.
    const entre = mode === 'detaille' ? 2.6 : (mode === 'ultra' ? 0.4 : 1.4);
    // LES FRACTIONS S'EMPILENT SUR LE CORRIGÉ AUSSI. La feuille de questions
    // les écrit numérateur sur dénominateur ; le corrigé les écrivait « 5/7 »,
    // à la barre oblique. Deux écritures de la même fraction dans le même
    // document, et celle du corrigé n'est pas celle qu'on demande à l'élève.
    // Il faut aussi les MESURER comme telles, sans quoi la ligne passe à la
    // ligne pour une largeur qu'elle n'occupe pas.
    const avecFractions = (sections && sections.length
        ? sections.flatMap(sec => sec.questions || [])
        : questions).some(q => q && q.fractions);
    // UNE FRACTION EMPILÉE EST HAUTE COMME DEUX LIGNES. L'interligne du
    // corrigé est calculé pour du texte : les fractions du numéro 6 venaient
    // s'écrire par-dessus celles du numéro 7. La feuille de questions le sait
    // déjà — elle ajoute sa marge —, le corrigé l'ignorait.
    // CE QUI FAISAIT LE BLANC, C'EST L'INTERLIGNE. Cinq millimètres pour du
    // texte de 3,9 — l'aération d'un corrigé qu'on projette. Rémy le corrige à
    // la main, une règle sous la ligne : « on pourrait faire un mode ultra
    // compact […] en tant que prof ça m'aide à corriger. » L'ultra descend à
    // 3,6 — les réponses se suivent sans se toucher, et la page en tient le
    // double.
    const serrage = mode === 'ultra' ? 0.72 : 1;
    return composerFiche(items, {
        ...o, ligneReponse: 0, numeroL: 0,
        interligne: o.interligne * serrage * (avecFractions ? 1.5 : 1),
        entreQuestions: entre + (avecFractions ? o.interligne * 0.9 : 0),
        fractions: avecFractions,
        // Le compact et l'ultra n'ont de sens que remplis : c'est la feuille
        // d'UNE page. (`equilibrer` RACCOURCIT les colonnes pour qu'elles se
        // remplissent également — le couper ferait descendre la première
        // jusqu'en bas et laisserait les autres vides.)
        equilibrer: mode !== 'detaille'
    }, avecFractions ? mesureurFractions(mesurer) : mesurer);
}

/**
 * Un énoncé sur une feuille de solutions tient sur une ligne : pas de retours.
 *
 * Le signe égal final tombe avec le point d'interrogation : c'est la FLÈCHE
 * qui mène à la réponse sur cette feuille-là. « 7 × 8 → 56 » se lit d'un trait,
 * « 7 × 8 = → 56 » fait buter l'œil sur deux signes qui disent la même chose.
 */
function nettoyer(texte) {
    const t = texteImprime(String(texte ?? '').replace(/\s*\n\s*/g, ' '));
    const trou = trouDe(t);
    if (!trou) return t.replace(/\s*=\s*$/, '').trim();
    // UN ÉNONCÉ À TROU GARDE SON TROU, OÙ QU'IL SOIT — en tête (« ? × 2 = 10 »),
    // au milieu (« 92 202 = ? + 2 000 »), ou en queue (« 5 053 = 5 000 + 50 +
    // ? »). Le rognage l'emportait aux deux bouts, et le corrigé écrivait
    // « × 2 = 10 = 5 » ou « 5 000 + 50 + = 3 » : l'énoncé amputé de sa
    // question, et la réponse posée derrière un second signe égal.
    //
    // On rogne donc CHAQUE CÔTÉ du trou séparément, jamais le trou lui-même.
    return t.slice(0, trou.debut).replace(/^[\s\u00A0]+/, '')
        + t.slice(trou.debut, trou.fin)
        + t.slice(trou.fin).replace(/[\s\u00A0]+$/, '');
}

/**
 * LA RÉPONSE SE MET LÀ OÙ ELLE MANQUE — pas au bout de la ligne.
 *
 * Le corrigé écrivait la réponse en queue d'énoncé, quel que soit l'endroit du
 * trou. Sur un complément à dix, cela passait encore ; sur une décomposition,
 * cela donnait ceci :
 *
 *     92 202 =        + 2 000 + 200 + 2 = 90 000
 *
 * — une égalité fausse, avec le trou toujours béant et la réponse posée
 * derrière un second signe égal. Le professeur qui corrige lit une ligne qui
 * ne veut rien dire, et l'élève à qui on distribue le corrigé encore moins.
 *
 * La réponse va donc DANS le trou quand il y en a un, et seulement au bout
 * quand l'énoncé n'en a pas. Elle est encadrée de deux marques invisibles —
 * on ne les mesure pas et on ne les imprime pas — qui disent aux deux rendus
 * quelle partie de la ligne est la réponse : c'est elle qu'on souligne, pour
 * qu'on la trouve sans relire.
 */
export const DEBUT_REP = '\u0001';
export const FIN_REP = '\u0002';

export function reponseEnPlace(texte, reponse) {
    const rep = String(reponse ?? '');
    const t = String(texte ?? '');
    const marquee = DEBUT_REP + rep + FIN_REP;
    const trou = trouDe(t);
    if (trou) {
        // Le trou est DÉJÀ bordé des insécables que `texteImprime` a posées
        // pour l'écarter du « + » et du « = » : en rajouter doublait l'écart,
        // et la réponse flottait au milieu d'un blanc.
        return t.slice(0, trou.debut) + marquee + t.slice(trou.fin);
    }
    // UN SIGNE « = » APRÈS UN POINT D'INTERROGATION N'EST PAS DU FRANÇAIS.
    // « Combien Inès a-t-elle de bonbons en tout ? = 67 bonbons » : le « = »
    // convient à un calcul, pas à une question posée en toutes lettres. Les
    // problèmes sont le seul exercice où l'énoncé est une phrase, et c'est
    // aussi le seul où l'on écrit une phrase de réponse.
    const propre = nettoyer(t);
    if (/[?!.:]$/.test(propre.trim())) return `${propre} Réponse : ${marquee}`;
    // UN ÉNONCÉ QUI EST DÉJÀ UNE ÉGALITÉ N'EN PREND PAS UNE SECONDE.
    //
    // Le polycopié d'équations pose « x + 6 = 11 » et attend 5 : la règle
    // ordinaire écrivait « x + 6 = 11 = 5 », une chaîne d'égalités fausse, sur
    // la feuille même où l'on apprend qu'une égalité se conserve. Le corrigé ne
    // peut pas donner cet exemple-là. On l'annonce donc comme on annonce la
    // réponse d'un problème — l'énoncé, puis ce qu'on répond.
    if (propre.includes('=')) return `${propre}   Réponse : ${marquee}`;
    return `${propre} = ${marquee}`;
}

/**
 * Les morceaux d'une ligne de corrigé : { texte, reponse? }.
 *
 * UNE MARQUE ORPHELINE NE S'IMPRIME PAS. Une réponse très longue peut être
 * coupée en deux lignes par la mise en page : l'ouvrante reste sur la
 * première, la fermante part sur la seconde, et la paire ne se retrouve
 * plus. Sans ce nettoyage, le caractère de contrôle sortait tel quel — un
 * petit rectangle noir au milieu du corrigé. On souligne alors depuis la
 * marque jusqu'au bout de la ligne, ce qui est exactement ce qu'on veut voir
 * d'une réponse à cheval.
 */
export function morceauxReponse(ligne) {
    const out = [];
    const t = String(ligne ?? '');
    // UNE FERMANTE ORPHELINE : tout ce qui la précède l'était. Une réponse
    // longue peut être coupée entre deux lignes — l'ouvrante reste d'un côté,
    // la fermante part de l'autre —, et la moitié coupée doit garder son
    // emphase plutôt que d'imprimer un rectangle noir.
    const avantSeule = (ouvre, ferme) => {
        const a = t.indexOf(ouvre), b = t.indexOf(ferme);
        return b >= 0 && (a < 0 || b < a);
    };
    let courant = '';
    let rep = avantSeule(DEBUT_REP, FIN_REP);
    let soul = avantSeule(DEBUT_SOUL, FIN_SOUL);
    let pts = avantSeule(DEBUT_PTS, FIN_PTS);
    const poser = () => {
        if (!courant) return;
        const m = { texte: courant };
        if (rep) m.reponse = true;
        if (soul) m.souligne = true;
        if (pts) m.bareme = true;
        out.push(m);
        courant = '';
    };
    for (const ch of t) {
        if (ch === DEBUT_REP || ch === FIN_REP || ch === DEBUT_SOUL || ch === FIN_SOUL
            || ch === DEBUT_PTS || ch === FIN_PTS) {
            poser();
            if (ch === DEBUT_REP) rep = true;
            else if (ch === FIN_REP) rep = false;
            else if (ch === DEBUT_SOUL) soul = true;
            else if (ch === FIN_SOUL) soul = false;
            else if (ch === DEBUT_PTS) pts = true;
            else pts = false;
            continue;
        }
        courant += ch;
    }
    poser();
    return out.length ? out : [{ texte: sansMarques(ligne) }];
}

/**
 * SOULIGNER UN MORCEAU DE LIGNE. Une deuxième paire de marques, distincte de
 * celle de la réponse : le corrigé des priorités doit montrer QUELLE opération
 * est prioritaire, et la réponse, elle, se met en gras depuis que Rémy a fait
 * retirer son trait. Deux emphases, deux marques.
 */
export const DEBUT_SOUL = '\u0003';
export const FIN_SOUL = '\u0004';
export const souligner = (t) => DEBUT_SOUL + t + FIN_SOUL;

/**
 * LE BARÈME D'UNE QUESTION, dans une troisième couleur.
 *
 * Rémy : « si interrogation le nombre de points (d'une autre couleur) ».
 * Troisième paire de marques, parce qu'il y a maintenant trois choses à
 * distinguer sur une même ligne de corrigé : la RÉPONSE (en gras), le calcul
 * PRIORITAIRE (souligné), et le BARÈME (en couleur). Les confondre reviendrait
 * à mettre « 2 pts » en gras au bout d'une réponse — et à corriger « 2 » comme
 * si c'était elle.
 */
export const DEBUT_PTS = '\u0005';
export const FIN_PTS = '\u0006';
export const BAREME = (points) => {
    const n = Number(points);
    if (!Number.isFinite(n) || n <= 0) return '';
    // Le nombre est collé à sa réponse par une espace insécable : « 56 2 pts »
    // coupé en fin de colonne laisserait « 2 pts » orphelin en tête de la
    // suivante, et l'on corrigerait la question d'à côté.
    const texte = `${String(n).replace('.', ',')} pt${n > 1 ? 's' : ''}`;
    return `\u00a0${DEBUT_PTS}${texte}${FIN_PTS}`;
};

/** La ligne débarrassée de ses marques : pour mesurer, et pour les tests. */
export const sansMarques = (t) => String(t ?? '').replace(/[\u0001-\u0006]/g, '');

/**
 * L'ÉNONCÉ QUI SE RÉPÈTE DEVANT CHAQUE QUESTION S'EN VA EN TÊTE.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, sur `cf-ensemble` : « laisse de la place et ne remets pas l'énoncé à
 * chaque question sur la version imprimé ».
 *
 * Une feuille de dix questions écrivait dix fois « Simplifier : », « Calculer :
 * », « Dans chaque cas, … ». Sur un cahier d'écolier cela ne se fait pas : la
 * consigne est donnée UNE fois, en tête, et les questions ne portent que ce qui
 * les distingue. La place gagnée est celle où l'élève écrit.
 *
 * ── CE QU'ON DÉGAGE, ET CE QU'ON NE DÉGAGE PAS ─────────────────────────────
 *
 * On ne coupe qu'au bout d'un VRAI séparateur — « : », « — », « ? » — et
 * seulement si toutes les questions le partagent. Couper au mot près donnerait
 * « Simplifier : √64 » et « Simplifier : √(9 + 16) » réduits à « √64 » et
 * « (9 + 16) » le jour où deux questions commenceraient par « Simplifier : √ ».
 *
 * ET IL DOIT RESTER QUELQUE CHOSE. Deux questions identiques au séparateur près
 * se retrouveraient vides, numérotées devant une ligne blanche — ce qui est
 * exactement le défaut qu'on répare, à l'envers.
 *
 * ON NE TOUCHE PAS À UNE QUESTION SEULE : un préfixe ne se « répète » pas à un
 * exemplaire, et le dégager laisserait une question sans énoncé.
 *
 * @param {string[]} textes   les questions, telles qu'elles seraient écrites
 * @returns {{prefixe: string, textes: string[]}}
 */
export function degagerLePrefixe(textes) {
    const liste = (textes || []).map(t => String(t ?? ''));
    const rien = { prefixe: '', suffixe: '', textes: liste };
    if (liste.length < 2) return rien;
    // DES QUESTIONS TOUTES IDENTIQUES N'ONT RIEN À DÉGAGER. « Écris l'abscisse
    // de chaque point. », six fois, sous six axes différents : tout est commun,
    // et comme « il doit rester quelque chose », on coupait n'importe où — il
    // restait « Écris » sous chaque numéro. C'est le dessin qui change ici, pas
    // la phrase ; on la laisse entière.
    if (liste.every(t => t === liste[0])) return rien;

    // ── LE DÉBUT COMMUN ────────────────────────────────────────────────────
    let n = 0;
    const court = Math.min(...liste.map(t => t.length));
    while (n < court && liste.every(t => t[n] === liste[0][n])) n++;

    let prefixe = '';
    if (n) {
        // ON RECULE JUSQU'AU DERNIER SÉPARATEUR. C'est lui qui fait d'un début
        // commun un ÉNONCÉ ; sans lui on couperait au milieu d'un mot ou d'un
        // nombre.
        const m = liste[0].slice(0, n).match(/^(.*[:?\u2014\u00bb.][\s\u00a0]+)/);
        // UN SÉPARATEUR N'EST PAS UN ÉNONCÉ. « : » tout seul, « Soit : »,
        // « Et : » ne valent pas d'être hissés — et les retirer priverait la
        // question du peu qu'elle disait. La plus courte consigne utile du
        // catalogue est « Calcule : », qui fait neuf signes.
        if (m && m[1].trim().length >= 8) prefixe = m[1];
    }

    // ── LA FIN COMMUNE ─────────────────────────────────────────────────────
    //
    // RÉMY, sur `cf-ensemble` : « ne remets pas l'énoncé à chaque question ».
    // Son énoncé ne se répétait pas DEVANT mais DERRIÈRE — « …, puis préciser
    // le plus petit ensemble auquel le résultat appartient. », dix fois, pour
    // une consigne qui le disait déjà en tête. Une queue qui se répète est
    // exactement aussi encombrante qu'une tête, et deux fois plus longue ici.
    const reste0 = liste.map(t => t.slice(prefixe.length));
    let k = 0;
    const court2 = Math.min(...reste0.map(t => t.length));
    while (k < court2 && reste0.every(t => t[t.length - 1 - k] === reste0[0][reste0[0].length - 1 - k])) k++;

    let suffixe = '';
    if (k) {
        const queue = reste0[0].slice(reste0[0].length - k);
        // OÙ COMMENCE LA FIN COMMUNE ? Rarement sur une limite propre :
        // « …ppartient. » est commun à toutes sans être une phrase. On avance
        // donc jusqu'au premier SÉPARATEUR — « , » « ; » « : » « . » « — » —,
        // comme la tête recule jusqu'au sien.
        //
        // ── LE POLY DE RÉMY, 1er DÉCEMBRE ──────────────────────────────────
        //
        // « Pour le poly tu mets cela mais la question n'est pas finie. » On
        // avançait jusqu'au premier DÉBUT DE MOT, sans exiger de séparateur.
        // Trois problèmes finissaient par « Combien de trousses au maximum ? »,
        // « …de sachets au maximum ? », « …de bouquets au maximum ? » : la queue
        // commune était « s au maximum ? », et « au maximum ? » — douze signes,
        // juste le plancher — montait derrière la consigne. Chaque question
        // s'arrêtait à « Combien de trousses ».
        //
        // MESURÉ SUR LE CATALOGUE (135 exercices à fiche écrite, 40 tirages de
        // six questions) : dix-neuf exercices pouvaient perdre ainsi un bout
        // de leur question — « 29 dizaines | de mille = ? », « Combien | de
        // cubes en tout ? », « Écris | l'abscisse de chaque point. ».
        // (Un saut de ligne en est un aussi : sous un programme Python, « Que
        // va afficher ce programme ? » est bien une phrase à part.)
        const avecSep = queue.match(/(?:[,;:.\u2014][\s\u00a0]+|\n\s*)([^\s\u00a0].*)$/s);
        const auMot = queue.match(/[\s\u00a0]([^\s\u00a0].*)$/s);
        // SANS SÉPARATEUR, ON NE COUPE QUE DERRIÈRE UN NOMBRE. « 24 | est-il
        // pair ou impair ? » se dégage très bien : ce qui reste est l'objet de
        // la question, entier. « 29 dizaines | de mille = ? » non : ce qui
        // reste est un bout de groupe nominal.
        const sansLettres = (c) => reste0.every(t => !/\p{L}/u.test(t.slice(0, t.length - c.length)));
        let candidat = avecSep ? avecSep[1].trim() : '';
        if (!candidat && auMot && sansLettres(auMot[1])) candidat = auMot[1].trim();
        // UNE CONSIGNE TIENT EN UNE PHRASE. Six fois le même libraire, aux
        // nombres près : la fin commune est alors « Il fait des trousses
        // TOUTES IDENTIQUES, sans rien laisser. Combien de trousses au
        // maximum ? » — la moitié de l'histoire, qu'on ne hisse pas.
        const PHRASE_DEDANS = /[.!?][\s\u00a0]+\S/;
        if (PHRASE_DEDANS.test(candidat)) candidat = '';
        // ET LA QUESTION D'UNE HISTOIRE RESTE AVEC L'HISTOIRE. « 2/3 et 5/9 —
        // OUI ou NON ? » peut perdre sa question, qui est la même pour tous et
        // ne dit rien de plus en tête. Un problème de deux phrases, non : sous
        // son numéro il ne demanderait plus rien.
        const histoire = candidat && /\?[\s\u00a0\u00bb"]*$/.test(candidat)
            && reste0.some(t => PHRASE_DEDANS.test(t.slice(0, t.length - candidat.length)));
        // ET UNE CONSIGNE EST FAITE DE MOTS. « = ………… × 10⸱ », commun à toutes
        // les lignes d'un exercice à trous, n'en est pas une : la hisser
        // retirait à chaque ligne son dernier trou.
        const desMots = /\p{L}{2,}/u.test(candidat);
        // Assez long pour valoir la peine, et il doit rester la question.
        if (candidat.length >= 12 && desMots && !histoire) suffixe = candidat;
    }

    const restes = reste0.map(t => (suffixe ? t.slice(0, t.length - suffixe.length) : t)
        .replace(/[\s\u00a0,;]+$/, '').trim());
    // ET IL DOIT RESTER QUELQUE CHOSE. Deux questions identiques au séparateur
    // près se retrouveraient vides, numérotées devant une ligne blanche — le
    // défaut qu'on répare, à l'envers.
    if (!prefixe && !suffixe) return rien;
    if (restes.some(r => !r)) return rien;
    return { prefixe: prefixe.trim(), suffixe, textes: restes };
}

export function consigneAvecPrefixe(consigne, ...bouts) {
    const net = (t) => String(t).toLowerCase().replace(/[^a-zà-ÿ]+/g, '');
    let c = String(consigne || '').trim();
    for (const bout of bouts) {
        const b = String(bout || '').trim();
        if (!b) continue;
        // LE BÉGAIEMENT EST LE SEUL RISQUE. La consigne de `cf-ensemble` dit
        // déjà « puis préciser le plus petit ensemble auquel appartient le
        // résultat » — l'y remettre une seconde fois ne gagnerait rien et se
        // lirait comme une erreur. On compare sur les LETTRES SEULES :
        // « appartient le résultat » et « le résultat appartient » ne sont pas
        // le même ordre, mais c'est la même phrase, et c'est ce qui compte.
        const lettres = net(b).replace(/^(.{12,}?)$/, '$1');
        if (c && (net(c).includes(lettres) || lettres.length > 20
            && net(c).includes(lettres.slice(0, 20)))) continue;
        c = c ? `${c} ${b}` : b;
    }
    return c;
}
