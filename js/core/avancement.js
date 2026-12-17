// L'AVANCEMENT — où en est un élève dans sa séance, en un coup d'œil.
//
// Rémy : « surtout il faut que la séance soit facilement visible l'avancement,
// et tout et tout », et avant cela : « je ne peux pas avoir un aperçu en temps
// réel de la progression des élèves ».
//
// ─────────────────────────────────────────────────────────────────────────────
//
// IL Y AVAIT DÉJÀ UNE PROGRESSION À L'ÉCRAN, ET ELLE NE RÉPONDAIT PAS.
//
// Le meneur affiche « 7 / 10 » : c'est l'avancement DANS L'EXERCICE EN COURS.
// L'élève qui le lit ne sait pas s'il lui reste une étape ou quatre, et le
// professeur qui voit passer « calc-sub · 2/2 » dans Le direct ne sait pas si
// l'élève a fini sa séance ou s'il en est au premier dixième. Ce sont deux
// questions différentes, et c'est la seconde que Rémy pose.
//
// ON NE CRÉE DONC PAS UN COMPTEUR DE PLUS : ON LIT LE JOURNAL.
//
// Le parcours écrit son PLAN au démarrage (`run_started`), chaque étape écrit
// son résultat en se terminant (`step_completed`), chaque question écrit sa
// tentative (`attempt`). L'avancement est une PROJECTION de ces trois-là — au
// même titre que le score ou la maîtrise, et pour la même raison : un compteur
// qu'on incrémente ne se fusionne pas entre deux appareils, une projection se
// recalcule. L'élève qui commence en classe et reprend chez lui garde son
// avancement sans que personne n'arbitre.
//
// ET LE SERVEUR FAIT LE MÊME CALCUL, avec les mêmes règles (voir le miroir dans
// api/lib/projections.php). Sans quoi l'élève lirait « étape 3 sur 5 » pendant
// que le professeur lirait autre chose sur le même élève à la même seconde —
// et c'est précisément ce genre d'écart qui fait qu'on cesse de croire un
// tableau de bord.

/**
 * COMBIEN DE QUESTIONS ONT ÉTÉ POSÉES, ET NON COMBIEN DE FOIS ON A RÉPONDU.
 *
 * Une même question produit plusieurs tentatives : le deuxième essai après une
 * erreur, et les tentatives `partiel` d'une opération posée — une par chiffre.
 * Les compter toutes ferait un avancement qui dépasse le total, et l'élève le
 * plus en difficulté paraîtrait le plus avancé, ce qui est exactement le
 * contraire de ce qu'on veut montrer.
 *
 * On compte donc les ITEMS distincts. `itemSeed` les identifie ; les jeux
 * autonomes n'en ont pas, et pour eux le premier essai (`attemptIndex` 0) tient
 * lieu de repère.
 */
export function questionsPosees(tentatives) {
    const graines = new Set();
    let sansGraine = 0;
    for (const t of tentatives || []) {
        if (t.partiel) continue;
        if (t.itemSeed) graines.add(String(t.itemSeed));
        else if (!t.attemptIndex) sansGraine++;
    }
    return graines.size + sansGraine;
}

/**
 * LES ÉTAPES PRÉVUES, telles que le parcours les a annoncées au départ.
 *
 * QUAND ON NE LES CONNAÎT PAS, ON NE FAIT PAS SEMBLANT. Le serveur ne lit que
 * les deux cents derniers événements d'un élève : une longue séance arrive
 * amputée de son `run_started`, donc sans plan. On reconstitue alors le peu
 * qu'on sait — le nombre d'étapes closes — ET L'ON EN AJOUTE UNE tant que le
 * parcours n'est pas terminé. Sans cela un élève au milieu de son travail
 * afficherait une barre PLEINE, ce qui est le seul message qu'une barre ne doit
 * jamais donner par erreur.
 */
function planDu(run, closes) {
    const plan = Array.isArray(run.plan) ? run.plan : [];
    if (plan.length) return plan;
    let combien = Number(run.stepCount) || closes || 0;
    if (!run.finishedAt) combien = Math.max(combien, closes + 1);
    return Array.from({ length: combien }, (_, i) => ({
        stepId: null, titre: '', questions: 0, requis: 0, _devine: true, _rang: i
    }));
}

/**
 * LES CLÔTURES, UNE PAR ÉTAPE — et c'est ici que la barre de Rémy se remplissait.
 *
 * RÉMY : « dans l'épreuve multiplier des relatifs pas à pas, quand on a fait
 * 12/24 et bien la barre de progression qui est dans les barres en haut est
 * pleine alors qu'elle devrait être à la moitié ».
 *
 * MESURÉ, `tools/barreDeLEtape.mjs` : le parcours traversé TOUT DROIT donne les
 * deux compteurs d'accord, question par question — c'est pour cela que le
 * défaut a vécu si longtemps. IL SUFFIT DE REFAIRE UNE ÉTAPE pour qu'ils
 * divergent, et « Refaire pour m'améliorer » est proposé à qui a validé sans
 * être parfait, c'est-à-dire à la moitié d'une classe. L'étape écrit alors une
 * SECONDE clôture : `faites` passait à deux pour une seule étape faite, et tout
 * ce qui se repère au COMPTE désignait l'étape d'après. Relevé : l'élève
 * travaille la deuxième étape, le fil éclaire la troisième et compte ses
 * vingt-quatre questions sur les six de celle-là — pleine au quart.
 *
 * ON GARDE LA DERNIÈRE CLÔTURE, pas la meilleure : c'est celle qu'il vient de
 * vivre, et cet écran raconte où il en est. `computeAssignedPath`, lui, garde
 * la MEILLEURE, et c'est juste là-bas : elle décide d'ouvrir un jeu gagné, qui
 * ne se retire pas parce qu'on a retenté.
 *
 * LA POSITION RESTE CELLE DE LA PREMIÈRE CLÔTURE (`Map.set` ne déplace pas une
 * clé existante) : `detailEtapes` se lit dans l'ordre où les étapes se sont
 * fermées, et une étape refaite n'a pas changé de place dans ce récit.
 */
function closesUneFois(finies) {
    const parId = new Map();
    const sansId = [];
    for (const s of finies || []) {
        if (!s) continue;
        if (!s.stepId) { sansId.push(s); continue; }
        parId.set(s.stepId, s);
    }
    return [...parId.values(), ...sansId];
}

/**
 * L'ÉTAPE OÙ L'ÉLÈVE EST VRAIMENT — par son identifiant, et non par un compte.
 *
 * `plan[faites]` suppose que les étapes faites sont les PREMIÈRES du parcours,
 * dans l'ordre. C'est vrai d'une séance traversée tout droit ; c'est faux dès
 * qu'une étape se refait, se rate et se reprend, ou se choisit (ordre libre).
 * LA DERNIÈRE TENTATIVE, ELLE, NOMME L'ÉTAPE : elle porte son `stepId`.
 *
 * DEUX CAS, ET LE SECOND EST CELUI QUI RESTE AU COMPTE :
 *
 *   · la dernière tentative appartient à une étape QUI N'A PAS ÉTÉ REFERMÉE
 *     depuis — c'est celle qu'il a sous les yeux, et on la nomme ;
 *   · elle a été refermée : il vient de finir une étape et n'a pas encore
 *     répondu à la suivante. Le compte répond alors juste, parce qu'une étape
 *     de plus a bien été faite.
 *
 * IL RESTE UN TROU, ET IL FAUT LE DIRE : entre le clic sur « Refaire » et la
 * première réponse du second passage, aucune tentative ne nomme l'étape et le
 * compte désigne encore la suivante. Le journal porte bien un `step_started`
 * qui le dirait, mais ni `computeRuns` ni le miroir PHP ne le collectent, et le
 * serveur ne le relit pas dans ses deux cents derniers événements. Quelques
 * secondes sur un écran de bilan, contre trois fichiers à tenir d'accord : on
 * laisse, et l'on sait pourquoi.
 *
 * @returns {{rang:number, entree:object, depuis:number, nomme:boolean}|null}
 */
function etapeEnTrain(plan, finies, attempts, faites) {
    const liste = attempts || [];
    for (let i = liste.length - 1; i >= 0; i--) {
        const t = liste[i];
        if (!t || !t.stepId) continue;
        const clotures = finies.filter(s => s.stepId === t.stepId);
        const refermee = clotures.some(s => (s.ts || 0) >= (t.ts || 0));
        if (refermee) break;
        const rang = plan.findIndex(e => e && e.stepId === t.stepId);
        if (rang < 0) break;   // un plan devine n'a pas d'identifiants
        // DEPUIS QUAND IL Y TRAVAILLE. Une étape refaite garde ses anciennes
        // tentatives au journal, avec d'autres graines : les compter donnait
        // « 7 / 6 », qui est l'autre moitié du défaut.
        const depuis = clotures.reduce((m, s) => Math.max(m, s.ts || 0), 0);
        return { rang, entree: plan[rang], depuis, nomme: true };
    }
    const e = plan[faites] || null;
    return e ? { rang: faites, entree: e, depuis: 0, nomme: false } : null;
}

/**
 * UNE CASE PAR ÉTAPE DU PLAN — la grille du direct (remarque 162).
 *
 * Rémy : « pour le direct avoir la possibilité d'un tableau où je vois tous les
 * élèves les uns en dessous des autres et leurs progressions d'exercices ».
 *
 * `detailEtapes` ne suffit pas : il se lit dans l'ORDRE DES CLÔTURES, et une
 * colonne de la grille est une étape du PLAN. L'élève qu'on a envoyé à
 * l'étape 4 avant la 3 mettait sa case 4 dans la colonne 3. Chaque case est
 * donc rangée par son identifiant d'étape, et par son rang seulement quand le
 * plan est deviné (il n'a pas d'identifiants).
 *
 * LA MEILLEURE CLÔTURE, PAS LA DERNIÈRE. Rémy, interrogé sur l'étape refaite :
 * « Oui » — on garde son meilleur score. Une étape refaite ne doit jamais
 * faire baisser une case.
 *
 * LA DURÉE EST UNE DURÉE D'HORLOGE : de la première réponse de l'étape (moins
 * le temps passé à la trouver) à sa clôture. C'est ce que voit le professeur
 * — « ça fait trop longtemps qu'il est sur l'exercice » —, et c'est contre
 * elle que se juge l'élève en cours (voir `seuilDeLEtape`). Elle part de la
 * première réponse, et non de la clôture précédente : un élève qu'on envoie à
 * une autre étape n'arrive pas là où la précédente s'est fermée.
 *
 * @returns {Array<{rang, stepId, titre, exerciseId, etat, justes, questions,
 *   secondes, debut}>} `secondes` et `debut` valent `null` quand on ne sait pas.
 */
/** Comparaison terme à terme : réussie d'abord, puis le taux, puis les justes. */
function plusGrand(a, b) {
    for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return a[k] > b[k] ? 1 : -1;
    return 0;
}

function casesDuRun(run, plan, enTrain, enCours, poseesIci, justesIci, maintenantMs) {
    const tentatives = (run.attempts || []).filter(Boolean);
    const clotures = (run.steps || []).filter(Boolean);
    const depart = Number(run.startedAt) || 0;
    // Le début d'une étape : sa première réponse après `apres`, moins le temps
    // mis à la trouver. Jamais avant le début du run.
    const debutApres = (stepId, apres, avant) => {
        const t = tentatives.find(x => x.stepId === stepId
            && (x.ts || 0) > apres && (avant === null || (x.ts || 0) <= avant));
        if (!t) return null;
        const ms = Math.max(0, Number(t.msElapsed) || 0);
        return Math.max(depart, (t.ts || 0) - ms);
    };
    const cases = plan.map((e, i) => ({
        rang: i + 1, stepId: e.stepId || null, titre: e.titre || '',
        exerciseId: e.exerciseId || null, etat: 'a-venir',
        justes: null, questions: null, secondes: null, debut: null
    }));
    const rangDe = (stepId, repli) => {
        if (stepId) {
            const i = plan.findIndex(e => e && e.stepId === stepId);
            if (i >= 0) return i;
        }
        return repli;
    };
    // Ce qui était fait avant ce run : validé, sans score connu.
    for (const id of (run.dejaFaites || [])) {
        const i = rangDe(id, -1);
        if (i >= 0) cases[i].etat = 'reussie';
    }
    // Les clôtures de ce run, la meilleure par étape.
    const valeur = (s) => [s.passed !== false ? 1 : 0,
        (Number(s.questions) || 0) ? (Number(s.solved) || 0) / Number(s.questions) : 0,
        Number(s.solved) || 0];
    const meilleure = new Map();
    let sansId = 0;
    clotures.forEach((s, n) => {
        const i = rangDe(s.stepId, s.stepId ? -1 : sansId++);
        if (i < 0 || i >= cases.length) return;
        const avantMoi = clotures.slice(0, n).filter(x => x.stepId === s.stepId)
            .reduce((m, x) => Math.max(m, x.ts || 0), 0);
        const debut = s.stepId ? debutApres(s.stepId, avantMoi, s.ts || 0) : null;
        const fiche = {
            etat: s.passed !== false ? 'reussie' : 'ratee',
            justes: Number(s.solved) || 0, questions: Number(s.questions) || 0,
            secondes: debut === null ? null : Math.max(0, Math.round(((s.ts || 0) - debut) / 1000)),
            v: valeur(s)
        };
        const deja = meilleure.get(i);
        // À égalité, la plus récente : c'est celle qu'il vient de vivre.
        if (!deja || plusGrand(fiche.v, deja.v) >= 0) meilleure.set(i, fiche);
    });
    meilleure.forEach((f, i) => {
        cases[i].etat = f.etat; cases[i].justes = f.justes;
        cases[i].questions = f.questions; cases[i].secondes = f.secondes;
    });
    // L'étape en cours recouvre tout : c'est là qu'il est.
    //
    // QUAND AUCUNE RÉPONSE NE LA NOMME, c'est la première étape encore à faire,
    // et non `plan[faites]` : envoyé à l'étape 3 avant la 2 et l'ayant finie,
    // le compte désignait la 3 — close — comme « en cours ». Trouvé par
    // tests/grilleDuDirect.test.mjs.
    const rangEnCours = !enTrain ? -1
        : (enTrain.nomme ? enTrain.rang : cases.findIndex(c => c.etat === 'a-venir'));
    if (enCours && rangEnCours >= 0 && cases[rangEnCours]) {
        const c = cases[rangEnCours];
        const premiere = c.stepId ? debutApres(c.stepId, enTrain.depuis || 0, null) : null;
        const derniere = clotures.reduce((m, x) => Math.max(m, x.ts || 0), 0);
        const debut = premiere !== null ? premiere : (Math.max(depart, derniere) || null);
        c.etat = 'en-cours'; c.justes = justesIci; c.questions = poseesIci;
        c.debut = debut;
        c.secondes = debut === null ? null
            : Math.max(0, Math.floor(maintenantMs / 1000) - Math.round(debut / 1000));
    }
    return cases;
}

/**
 * OÙ EN EST CE RUN.
 *
 * @param {object} run  tel que `computeRuns` le rend
 * @returns {{
 *   pathId, pathName, etat, etapes, faites, reussies,
 *   etapeEnCours: {rang, titre, posees, prevues, justes}|null,
 *   questions, prevues, justes, fraction, secondes
 * }}
 */
export function avancementDuRun(run, maintenant = Date.now()) {
    if (!run) return null;
    // LES CLÔTURES D'ABORD, DÉDOUBLONNÉES : le plan deviné se compte dessus.
    const finies = closesUneFois(run.steps);
    const plan = planDu(run, finies.length);

    // CE QUI ÉTAIT DÉJÀ FAIT AVANT CE RUN COMPTE AUSSI.
    //
    // Rémy : « quand je clique sur un élève qui a déjà fait 3 exercices, j'ai
    // Étape 1/12 […] je redémarre au 3 et lui me dit étape 1/12 ».
    //
    // REPRENDRE UNE SÉANCE OUVRE UN RUN NEUF. L'élève reprend bien à la bonne
    // étape — le parcours assigné garde ses étapes validées d'une fois sur
    // l'autre — mais le nouveau run n'avait aucune étape close à son actif, et
    // tout ce qui lit le journal repartait de zéro. Le défaut était dans ce
    // qu'on raconte, pas dans ce qu'on fait.
    //
    // ON N'EN COMPTE PAS UNE DEUX FOIS : une étape reprise et refermée dans ce
    // run-ci apparaît dans les deux listes, et c'est l'identifiant qui tranche.
    const dejaIds = [...new Set((run.dejaFaites || []).filter(Boolean))];
    const closIci = new Set(finies.map(s => s.stepId).filter(Boolean));
    const avant = dejaIds.filter(id => !closIci.has(id));
    const faites = avant.length + finies.length;
    // Une étape retenue dans `completed` est une étape VALIDÉE : elle compte
    // comme réussie, et sa case se remplit.
    const reussies = avant.length + finies.filter(s => s.passed !== false).length;

    // Les questions prévues : la somme du plan. Zéro quand on ne le connaît
    // pas — et l'on dira alors l'avancement en ÉTAPES, pas en questions.
    const prevues = plan.reduce((n, e) => n + (Number(e.questions) || 0), 0);

    // L'ÉTAPE EN COURS SE NOMME, ELLE NE SE COMPTE PAS — voir `etapeEnTrain`.
    const enTrain = etapeEnTrain(plan, finies, run.attempts, faites);
    const enPlan = enTrain ? enTrain.entree : null;
    const idsFinis = new Set(finies.map(s => s.stepId).filter(Boolean));
    // SES TENTATIVES À ELLE, ET DEPUIS SA DERNIÈRE CLÔTURE. Sans l'identifiant,
    // on retombe sur l'ancienne règle — tout ce qui n'appartient à aucune étape
    // close — qui est ce qu'on peut dire d'un plan sans identifiants.
    const idEnCours = enPlan ? enPlan.stepId : null;
    const encore = (run.attempts || []).filter(t => (idEnCours
        ? ((t.stepId === idEnCours || !t.stepId) && (t.ts || 0) >= enTrain.depuis)
        : (!t.stepId || !idsFinis.has(t.stepId))));
    const poseesIci = questionsPosees(encore);
    const justesIci = encore.filter(t => t.correct && !t.partiel && !t.attemptIndex).length;

    const fini = !!run.finishedAt && !run.aborted;
    const abandonne = !!run.finishedAt && !!run.aborted;
    // EN TRAIN DE TRAVAILLER : soit une étape est NOMMÉE par ses tentatives et
    // n'a pas été refermée — il y est, quoi que dise le compte —, soit le compte
    // désigne encore une étape du plan. Sans la première moitié, l'élève qui
    // refait la dernière étape de sa séance n'était plus nulle part : `faites`
    // valait déjà le nombre d'étapes, et le fil se taisait pendant qu'il
    // travaillait.
    const enCoursVraiment = !run.finishedAt
        && !!enTrain && (enTrain.nomme || faites < plan.length);

    const etapeEnCours = enCoursVraiment && enPlan ? {
        rang: enTrain.rang,
        titre: enPlan.titre || '',
        posees: poseesIci,
        prevues: Number(enPlan.questions) || 0,
        justes: justesIci,
        // L'EXERCICE DE L'ÉTAPE OÙ IL EST — et non le dernier répondu. Voir
        // `ficheDeLEleve` : entre deux étapes, « Laisse tomber celui-là »
        // visait l'exercice fini (balayage de décembre, ligne D6).
        exerciseId: enPlan.exerciseId || null
    } : null;

    // LES QUESTIONS FAITES : celles des étapes closes, plus celles de l'étape
    // en cours. On lit le `questions` de `step_completed` — c'est le décompte
    // du meneur lui-même, celui qui a servi à décider si l'étape passait.
    // LES QUESTIONS D'AVANT SE LISENT DANS LE PLAN, pas dans ce run : elles ont
    // été répondues dans le précédent. Sans elles, la barre d'un élève qui a
    // fait trois exercices sur douze repartirait à zéro en reprenant.
    // ON LES CHERCHE PAR LEUR IDENTIFIANT, et par leur rang seulement à défaut :
    // `avant[i]` n'est l'étape de rang `i` que si l'élève a tout fait dans
    // l'ordre, ce que rien ne garantit.
    const questionsAvant = avant.reduce((n, id, i) => {
        const e = plan.find(x => x && x.stepId === id) || plan[i] || {};
        return n + (Number(e.questions) || 0);
    }, 0);
    const questionsCloses = questionsAvant
        + finies.reduce((n, s) => n + (Number(s.questions) || 0), 0);
    const questions = questionsCloses + (etapeEnCours ? poseesIci : 0);
    // On ne sait PAS combien il en avait réussi avant : `completed` ne retient
    // que « validée ». On ne l'invente pas — mieux vaut un compte de justes qui
    // ne concerne que ce run qu'un chiffre fabriqué qui aurait l'air vrai.
    const justesCloses = finies.reduce((n, s) => n + (Number(s.solved) || 0), 0);
    const justes = justesCloses + (etapeEnCours ? justesIci : 0);

    return {
        runId: run.runId || null,
        pathId: run.pathId || null,
        pathName: run.pathName || '',
        etat: fini ? 'fini' : (abandonne ? 'abandonne' : 'en-cours'),
        etapes: plan.length,
        faites, reussies,
        // ÉTAPE PAR ÉTAPE, RÉUSSIE OU NON. Le fil de l'élève en a besoin : une
        // case pleine sur une étape ratée lui ferait croire qu'il peut passer
        // à la suite sans y revenir.
        detailEtapes: [...avant.map(() => true), ...finies.map(s => s.passed !== false)],
        etapeEnCours,
        // LES PAUSES DE LECTURE (remarque 165) : combien, et la dernière.
        pauses: (run.pauses || []).length,
        dernierePause: (run.pauses || []).reduce((m, t) => Math.max(m, t || 0), 0) || null,
        // LES SORTIES DE PAGE (remarque 225) : combien, et combien de secondes.
        sorties: (run.sorties || []).length,
        horsPage: Math.round((run.sorties || []).reduce((s, ms) => s + (Number(ms) || 0), 0) / 1000),
        // UNE CASE PAR ÉTAPE DU PLAN, pour la grille du direct (remarque 162).
        cases: casesDuRun(run, plan, enTrain, enCoursVraiment, poseesIci, justesIci, maintenant),
        questions, prevues, justes,
        fraction: fractionDe({ fini, abandonne, faites, plan, prevues, questions, etapeEnCours }),
        secondes: run.startedAt ? Math.max(0, Math.round((maintenant - run.startedAt) / 1000)) : 0
    };
}

/**
 * LA FRACTION — ce que la barre remplit.
 *
 * ON COMPTE EN QUESTIONS QUAND ON LE PEUT, et en étapes sinon. La différence
 * n'est pas cosmétique : un parcours de deux étapes dont l'une fait vingt
 * questions et l'autre trois avance par à-coups si on le compte en étapes, et
 * l'élève qui a fait dix-neuf des vingt premières se voit à « 0 % ».
 *
 * ET UNE BARRE PLEINE VEUT DIRE FINI, jamais « presque ». Un parcours terminé
 * vaut 1 même s'il a été bouclé en moins de questions que prévu — c'est le cas
 * courant, une étape se valide dès le seuil atteint.
 */
function fractionDe({ fini, abandonne, faites, plan, prevues, questions }) {
    if (fini) return 1;
    if (!plan.length) return 0;
    if (prevues > 0) return Math.min(1, questions / prevues);
    const f = faites / plan.length;
    return abandonne ? f : Math.min(1, f);
}

/**
 * CE QU'ON ÉCRIT À CÔTÉ DE LA BARRE.
 *
 * Une phrase, pas un tableau. Le professeur qui parcourt trente lignes ne lit
 * pas des colonnes : il cherche les trois élèves qui n'avancent pas.
 */
export function enBref(av) {
    if (!av) return 'Pas commencé';
    if (av.etat === 'fini') return `Terminé — ${av.justes} / ${av.questions} justes`;
    if (av.etat === 'abandonne') return `Arrêté à l'étape ${av.faites + 1} sur ${av.etapes}`;
    if (!av.etapes) return `${av.questions} question${av.questions > 1 ? 's' : ''}`;
    const e = av.etapeEnCours;
    const ou = `Étape ${Math.min(av.faites + 1, av.etapes)} sur ${av.etapes}`;
    if (e && e.prevues) return `${ou} — ${e.posees} / ${e.prevues}`;
    return ou;
}

/**
 * LA CLASSE D'UN COUP D'ŒIL.
 *
 * Rémy veut savoir s'il peut passer à la suite. La réponse tient en trois
 * nombres, et le troisième est le seul qui décide : combien n'ont pas commencé.
 *
 * @param {Array<object|null>} avancements un par élève, `null` = pas commencé
 */
export function avancementDeClasse(avancements) {
    const liste = avancements || [];
    let finis = 0, enCours = 0, pasCommence = 0, somme = 0;
    for (const a of liste) {
        if (!a || a.etat === 'pas-commence') { pasCommence++; continue; }
        if (a.etat === 'fini') { finis++; somme += 1; continue; }
        enCours++;
        somme += a.fraction || 0;
    }
    const combien = liste.length;
    return {
        combien, finis, enCours, pasCommence,
        // La moyenne compte les absents pour zéro : c'est l'avancement DE LA
        // CLASSE, et une classe dont la moitié n'a pas commencé n'est pas à
        // mi-parcours parce que l'autre moitié a fini.
        fraction: combien ? somme / combien : 0
    };
}

/** « 4 min », « 1 h 05 » — et jamais « 3847 secondes ». */
export function depuisCombien(secondes) {
    const s = Math.max(0, Math.floor(secondes || 0));
    if (s < 60) return 'à l\'instant';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} min`;
    return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}
