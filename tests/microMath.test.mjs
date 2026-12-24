// MICRO MATH — le jeu de Rémy (21 décembre), ses calculs pris au catalogue.
//
// « J'aimerai que tu intègres ce jeu », « A côté de multi kart », « Je suis ta
// proposition » (les calculs du catalogue), « Appelle le Micro Math ».
// Voir js/games/microMath.js et js/games/microMath/questions.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    FAMILLES_MCM, ORDRE_FAMILLES_MCM, famillesCochees, fournisseurDeQuestions, texteDuChoix,
    expressionDe, corrigeDe, justesseMcm, courseReussieMcm, LONGUEUR_QUESTION_MAX, LONGUEUR_REPONSE_MAX
} from '../js/games/microMath/questions.js';
import { calculExercises as CALCUL } from '../js/data/calcul.js';
import { SKILLS } from '../js/data/skills.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('chaque famille pose des portiques à trois réponses distinctes, la bonne à sa place', () => {
    for (const f of ORDRE_FAMILLES_MCM) {
        for (const graine of ['a', 'b', 'c']) {
            const suivante = fournisseurDeQuestions({ familles: [f], graine });
            for (let k = 0; k < 25; k++) {
                const q = suivante();
                assert.equal(q.famille, f);
                assert.equal(q.choices.length, 3, `${f} : ${q.expression}`);
                assert.equal(new Set(q.choices).size, 3, `${f} : réponses en double ${q.choices}`);
                assert.equal(q.choices[q.correctIndex], q.displayAnswer, `${f} : ${q.expression}`);
                assert.ok(q.concept, `${f} : pas de compétence pour ${q.expression}`);
            }
        }
    }
});

test('ce qui s\'écrit se lit en roulant, et à la française', () => {
    for (const f of ORDRE_FAMILLES_MCM) {
        const suivante = fournisseurDeQuestions({ familles: [f], graine: `lecture-${f}` });
        let tenus = 0;
        for (let k = 0; k < 40; k++) {
            const q = suivante();
            if (q.expression.length <= LONGUEUR_QUESTION_MAX && q.choices.every((c) => c.length <= LONGUEUR_REPONSE_MAX)) tenus++;
            for (const t of [q.expression, q.corrige, ...q.choices]) {
                // LE VRAI SIGNE MOINS, et la virgule décimale.
                assert.ok(!/(^|[\s(=+×÷])-\d/.test(t), `trait d'union pris pour un moins : « ${t} »`);
                assert.ok(!/\d\.\d/.test(t), `point décimal : « ${t} »`);
                assert.ok(!t.includes('<'), `du HTML resté dans « ${t} »`);
            }
        }
        assert.ok(tenus >= 36, `${f} : ${tenus} portiques lisibles sur 40`);
    }
});

test('deux portiques proches ne posent pas le même calcul', () => {
    const suivante = fournisseurDeQuestions({ familles: ['tables'], graine: 'repete' });
    const vus = [];
    for (let k = 0; k < 60; k++) {
        const q = suivante();
        assert.ok(!vus.slice(-6).includes(q.expression), `« ${q.expression} » revient au portique ${k}`);
        vus.push(q.expression);
    }
});

test('les familles tournent : chacune une fois avant de recommencer', () => {
    const familles = ['tables', 'fractions', 'relatifs'];
    const suivante = fournisseurDeQuestions({ familles, graine: 'tour' });
    for (let tour = 0; tour < 5; tour++) {
        const vues = new Set([suivante().famille, suivante().famille, suivante().famille]);
        assert.equal(vues.size, 3, `tour ${tour} : ${[...vues]}`);
    }
    assert.deepEqual(famillesCochees(['inconnue']), ['tables']);
    assert.deepEqual(famillesCochees('fractions'), ['fractions']);
});

test('une fraction arrive en HTML et repart en « a/b », que l\'écran remonte en colonnes', () => {
    const html = '<span class="fraction"><span class="fraction-num">11</span><span class="fraction-den">9</span></span>';
    assert.equal(texteDuChoix({ label: html }), '11/9');
    assert.equal(texteDuChoix({ label: -9.4 }), '−9,4');
    assert.equal(expressionDe('Combien vaut 3⁴ ?'), '3⁴ = ?');
    assert.equal(corrigeDe('9 + ? = 10', '1'), '9 + 1 = 10');
    assert.equal(corrigeDe('7 × 8 = ?', '56'), '7 × 8 = 56');
    assert.equal(corrigeDe('9 998 ≈ ?', '10 000'), '9 998 ≈ 10 000');
});

test('la course se juge sur la justesse, pas sur la place', () => {
    assert.equal(justesseMcm({ justes: 9, repondues: 12 }), 75);
    assert.ok(courseReussieMcm({ justes: 9, repondues: 12 }, 70));
    assert.ok(!courseReussieMcm({ justes: 8, repondues: 12 }, 70));
    assert.ok(!courseReussieMcm({ justes: 0, repondues: 0 }, 0), 'une course sans réponse ne réussit pas');
});

test('les compétences des familles existent, et l\'exercice est à côté de MultiKart', () => {
    const ids = new Set(Object.keys(SKILLS));
    const exo = CALCUL.find((e) => e.id === 'calc-micro-math');
    assert.ok(exo, 'Micro Math absent du catalogue');
    assert.equal(exo.title, 'Micro Math');
    const i = CALCUL.findIndex((e) => e.id === 'calc-multikart');
    assert.equal(CALCUL[i + 1].id, 'calc-micro-math', 'Micro Math doit suivre MultiKart');
    const options = exo.paramSchema.find((p) => p.id === 'calculs').options.map((o) => o.value);
    assert.deepEqual(options, ORDRE_FAMILLES_MCM, 'le réglage et les familles divergent');
    for (const f of ORDRE_FAMILLES_MCM) {
        const q = fournisseurDeQuestions({ familles: [f], graine: 'c' })();
        assert.ok(ids.has(q.concept), `${f} : compétence ${q.concept} inconnue`);
        assert.ok(FAMILLES_MCM[f].gen.id, f);
    }
});

test('le moteur porté ne garde rien du monde d\'où il vient', () => {
    const SRC = sansCommentaires(lire('js/games/microMath/engine.js'));
    assert.ok(!/mathGen|storage|saveRecords|tryPurchaseVehicle|bankPoints/.test(SRC), 'reste du générateur, de l\'enregistrement ou de l\'achat maison');
    assert.ok(!/document\.body\.dataset/.test(SRC), 'le moteur touche encore à document.body');
    // LE CLAVIER N'AGIT QUE JEU À L'ÉCRAN : un exercice caché garde ses écouteurs.
    const touche = SRC.slice(SRC.indexOf('handleKeyDown = '), SRC.indexOf('handleKeyUp = '));
    assert.ok(/estALEcran\(\)/.test(touche), 'le clavier agit même jeu caché');
    // L'ÉCRAN DE DÉPART EST CELUI DE L'INTERFACE : Entrée ne part plus dessous.
    assert.ok(!/phase === 'title'[^}]*startRace/.test(touche), 'Entrée relance la course sous l\'écran de départ');
    for (const f of ['engine.js', 'renderer.js', 'interface.js']) {
        assert.ok(!/Micro Machines/.test(lire(`js/games/microMath/${f}`)), `${f} cite encore la marque`);
    }
});

test('le calcul et les réponses s\'écrivent en colonnes, sur la page comme sur la piste', () => {
    const IHM = sansCommentaires(lire('js/games/microMath/interface.js'));
    assert.match(IHM, /m\('question'\)\.innerHTML = afficherEnColonnes\(q\.expression\)/);
    assert.match(IHM, /afficherEnColonnes\(ch\)/);
    const R = sansCommentaires(lire('js/games/microMath/renderer.js'));
    assert.ok(!/fillText\(question\.choices/.test(R), 'une réponse de voie écrite à plat');
    assert.match(R, /dessinerTexteMaths\(ctx, question\.choices\[i\]/);
    assert.match(R, /dessinerTexteMaths\(ctx, c\.text/);
    // « hidden » doit gagner contre les règles qui posent display.
    assert.match(lire('js/games/microMath/interface.js'), /\[hidden\] \{ display: none !important; \}/);
});

test('l\'activité est enregistrée, comptée en courses, et sans note', () => {
    const SRC = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(SRC, /\['micro-math', 'Micro Math', 'microMath', 'engineMicroMath', 'course', 1\]/);
    const sansNote = SRC.slice(SRC.indexOf('const SANS_NOTE'), SRC.indexOf('SANS_NOTE.forEach'));
    assert.ok(sansNote.includes("'micro-math'"), 'Micro Math serait noté 20 ou 0');
    assert.match(lire('js/data/codesExercices.js'), /'calc-micro-math':\s+'MX'/);
});

test('une voiture qui roule boucle ses tours : la course peut finir', async () => {
    // LE JEU REÇU NE COMPTAIT AUCUN TOUR (voir physics.js) : on fait rouler
    // le pilote des rivaux une minute, sur chaque circuit, sans navigateur.
    const { getTrackData, TRACK_ORDER } = await import('../js/games/microMath/tracks.js');
    const { createInitialCars, stepCarPhysics, computeAiInput } = await import('../js/games/microMath/physics.js');
    for (const id of TRACK_ORDER) {
        const piste = getTrackData(id);
        if (piste.libre) continue;   // la ville n'a pas de tours
        const voiture = createInitialCars(piste, 3, 'classique')[1];
        // LES GRANDS CIRCUITS font deux fois et demie la longueur des autres, et le
        // pilote change de voie AU HASARD : le premier tour prend de 32 à 64 secondes
        // (mesuré, 150 courses par circuit). À une minute, l'épreuve échouait donc une
        // fois sur trente, sans rien avoir trouvé. On leur en laisse une et demie.
        const long = piste.totalLength > 10000;
        for (let f = 0; f < 60 * (long ? 90 : 60); f++) stepCarPhysics(voiture, computeAiInput(voiture, 0, piste, 1 / 60, false), piste, 1 / 60);
        assert.ok(voiture.lap >= (long ? 2 : 4), `${id} : tour ${voiture.lap}`);
    }
});

test('à la souris, la voiture va vers le pointeur et freine quand il est derrière', async () => {
    const { appuisVersCible, ecranVersMonde, ARRIVEE_CIBLE } = await import('../js/games/microMath/conduite.js');
    const v = { x: 0, y: 0, angle: 0, speed: 200 };
    const devant = appuisVersCible(v, 500, 0);
    assert.ok(devant.up && !devant.left && !devant.right, 'cible droit devant : on accélère tout droit');
    const aDroite = appuisVersCible(v, 300, 300);
    assert.ok(aDroite.right && !aDroite.left, 'cible en bas à droite (y vers le bas) : on tourne à droite');
    const derriere = appuisVersCible(v, -500, 10);
    assert.ok(derriere.down && !derriere.up, 'cible derrière, voiture lancée : on freine');
    const arrive = appuisVersCible(v, ARRIVEE_CIBLE / 2, 0);
    assert.ok(!arrive.up, 'pointeur sur la voiture : on n\'accélère plus');
    assert.deepEqual(ecranVersMonde(200, 100, 400, 200, 1000, 500, 2), { x: 1000, y: 500 });
    assert.deepEqual(ecranVersMonde(400, 200, 400, 200, 1000, 500, 2), { x: 1100, y: 550 });
});

test('à la souris, le volant est proportionnel et l\'on lève le pied dans les virages serrés', async () => {
    // Rémy : « que ca tourne mieux quand ca suit la souris ». Mesuré dans le
    // navigateur (même tirage des portiques, trois balades) : 34 chocs contre
    // les maisons avant, 13 après, pour la même durée.
    const { appuisVersCible, BRAQUAGE_PLEIN } = await import('../js/games/microMath/conduite.js');
    const lance = { x: 0, y: 0, angle: 0, speed: 450 };
    const leger = appuisVersCible(lance, 1000, 100);          // 5,7° à droite
    assert.ok(leger.steer > 0 && leger.steer < 0.5, `volant en tout-ou-rien (${leger.steer})`);
    assert.ok(leger.up, 'tout droit ou presque : on garde le pied au plancher');
    const plein = appuisVersCible(lance, 100, -100);          // 45° à gauche
    assert.equal(plein.steer, -1);
    assert.ok(Math.PI / 4 > BRAQUAGE_PLEIN);
    const serre = appuisVersCible(lance, 0, -400);            // 90°, lancée
    assert.ok(serre.down && !serre.up, 'virage à angle droit à pleine vitesse : on freine');
    assert.ok(!serre.drift, 'la souris ne fait plus déraper toute seule');
    const lent = appuisVersCible({ ...lance, speed: 150 }, 0, -400);
    assert.ok(lent.up, 'déjà lente : elle repart dans le virage');
    // Et la physique prend ce volant-là quand il est donné.
    const PHY = sansCommentaires(lire('js/games/microMath/physics.js'));
    assert.match(PHY, /if \(typeof input\.steer === 'number' && Number\.isFinite\(input\.steer\)\)/);
});

test('la vitesse des voitures se règle, pour toutes les voitures', async () => {
    // Rémy : « il faudrait pouvoir régler la vitesse dans les réglages ».
    const { stepCarPhysics, createInitialCars } = await import('../js/games/microMath/physics.js');
    const { getTrackData } = await import('../js/games/microMath/tracks.js');
    const { VITESSES } = await import('../js/games/microMath/engine.js').catch(() => ({}));
    const base = getTrackData('ville');
    const track = { ...base, worldWidth: 1e6, worldHeight: 1e6, gates: [],
        ville: { quartier: true, presDe: (x, y) => [{ a: { x: x - 1, y }, b: { x: x + 1, y } }], streetMap: { water: [], buildings: [] } } };
    const pointe = (mult) => {
        const c = createInitialCars(track, 1, 'classique')[0];
        Object.assign(c, { x: 5e5, y: 5e5, angle: 0, vx: 0, vy: 0, speed: 0, vitesseMult: mult });
        for (let i = 0; i < 300; i++) stepCarPhysics(c, { up: true }, track, 1 / 60);
        return c.speed;
    };
    const normale = pointe(1), tresLente = pointe(0.55);
    // 0,55 du maximum, et un peu plus en vrai : la vitesse de pointe se tient
    // au-dessus du maximum d'environ accélération ÷ 6 (le frein doux de la
    // physique d'origine). Mesuré : 319 contre 546, soit 0,58.
    const r = tresLente / normale;
    assert.ok(r > 0.5 && r < 0.65, `très lente : ${Math.round(tresLente)} contre ${Math.round(normale)}`);
    // Le réglage du catalogue et le moteur parlent des mêmes vitesses.
    const SRC = lire('js/games/microMath/engine.js');
    const cles = [...SRC.match(/VITESSES = \{([^}]*)\}/)[1].matchAll(/'?([a-z-]+)'?:/g)].map((m) => m[1]);
    const ex = CALCUL.find((e) => e.id === 'calc-micro-math');
    const p = ex.paramSchema.find((q) => q.id === 'vitesse');
    assert.ok(p && p.default === 'normale', 'pas de réglage « Vitesse des voitures »');
    assert.deepEqual(p.options.map((o) => o.value), cles);
    assert.match(SRC, /for \(const c of this\.cars\)\s+c\.vitesseMult = this\.vitesseMult;/, 'les rivaux gardent la vitesse d\'origine');
    assert.match(lire('js/games/microMath.js'), /vitesse: p\.vitesse,/);
    assert.match(lire('js/games/microMath/interface.js'), /vitesse: options\.vitesse,/);
    void VITESSES;
});

test('le tour d\'essai avance d\'UNE étape à la fois, sans revenir en arrière', async () => {
    const { ETAPES_ESSAI, etapeSuivante } = await import('../js/games/microMath/tutoriel.js');
    const s = (o) => ({ countdown: -1, speedKmh: 0, progress: 0, answeredCount: 0, ...o });
    assert.equal(etapeSuivante(0, s({ countdown: 2, speedKmh: 200 })), 0, 'pendant le compte à rebours, rien ne bouge');
    assert.equal(etapeSuivante(0, s({ speedKmh: 80 })), 1);
    // Tout est déjà fait : on n'avance quand même que d'une étape, pour que
    // chaque bulle se lise (mesuré : « Le calcul » était sautée).
    assert.equal(etapeSuivante(1, s({ speedKmh: 80, progress: 0.5, answeredCount: 3 })), 2);
    assert.equal(etapeSuivante(2, s({ speedKmh: 0, progress: 0.5, answeredCount: 3 })), 3, 'on ne revient pas à « Accélère »');
    const derniere = ETAPES_ESSAI.length - 1;
    assert.equal(etapeSuivante(derniere, s({ answeredCount: 9 })), derniere);
    // « Tourne » se valide AVANT le premier portique de chaque circuit.
    const { getTrackData, TRACK_ORDER } = await import('../js/games/microMath/tracks.js');
    for (const id of TRACK_ORDER) {
        const t = getTrackData(id);
        if (t.libre) continue;       // en ville, les portiques se posent en roulant
        const premier = Math.min(...t.gates.map((g) => g.sampleIndex)) / t.points.length;
        assert.ok(ETAPES_ESSAI[1].fait(s({ progress: premier - 0.01 })), `${id} : « Tourne » pas encore faite juste avant le premier portique`);
    }
});

test('la cour de récré : grande, sans portions qui se touchent, dessinable sur un iPad', async () => {
    const { getTrackData } = await import('../js/games/microMath/tracks.js');
    const cour = getTrackData('cour');
    const bureau = getTrackData('bureau');
    assert.ok(cour.totalLength > 2 * bureau.totalLength, 'la cour doit être nettement plus grande');
    // Le canevas de la piste entière : sous 16,7 millions de pixels (Safari).
    assert.ok(cour.worldWidth * cour.worldHeight <= 16_777_216);
    assert.equal(cour.gates.length * cour.tours, 12, 'douze portiques par course, comme ailleurs');
    // Deux portions éloignées sur la piste ne doivent pas se toucher : leurs
    // murs (`outerHalfWidth` de chaque côté) resteraient séparés.
    const pts = cour.points;
    const n = pts.length;
    let mini = Infinity;
    for (let i = 0; i < n; i += 2) for (let j = i + 2; j < n; j += 2) {
        const ecart = Math.min(j - i, n - (j - i));
        if (ecart < n * 0.06) continue;
        mini = Math.min(mini, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y));
    }
    assert.ok(mini > 2 * cour.outerHalfWidth, `deux portions à ${Math.round(mini)} px (murs : ${2 * cour.outerHalfWidth})`);
});

test('les trois grands circuits : douze calculs, des portions qui ne se touchent pas, un canevas d\'iPad', async () => {
    // Rémy : « tu peux faire d'autres circuits un peu plus grand ».
    const { getTrackData, TRACK_ORDER } = await import('../js/games/microMath/tracks.js');
    const bureau = getTrackData('bureau');
    const ex = CALCUL.find((e) => e.id === 'calc-micro-math');
    const proposes = ex.paramSchema.find((p) => p.id === 'circuit').options.map((o) => o.value);
    for (const id of ['stade', 'salle', 'tableau']) {
        assert.ok(TRACK_ORDER.includes(id), `${id} absent de l'écran de départ`);
        assert.ok(proposes.includes(id), `${id} absent des réglages`);
        const t = getTrackData(id);
        assert.equal(t.theme.id, id, `${id} dessiné avec le décor d'un autre`);
        assert.ok(t.totalLength > 2.5 * bureau.totalLength, `${id} : ${Math.round(t.totalLength)} px seulement`);
        assert.ok(t.worldWidth * t.worldHeight <= 16_777_216, `${id} : trop grand pour un iPad`);
        assert.equal(t.gates.length * t.tours, 12, `${id} : douze portiques par course`);
        const pts = t.points, n = pts.length;
        let mini = Infinity;
        for (let i = 0; i < n; i += 2) for (let j = i + 2; j < n; j += 2) {
            if (Math.min(j - i, n - (j - i)) < n * 0.06) continue;
            mini = Math.min(mini, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y));
        }
        assert.ok(mini > 2 * t.outerHalfWidth, `${id} : deux portions à ${Math.round(mini)} px`);
        for (const p of pts) assert.ok(p.x > t.outerHalfWidth && p.y > t.outerHalfWidth
            && p.x < t.worldWidth - t.outerHalfWidth && p.y < t.worldHeight - t.outerHalfWidth, `${id} : la piste sort du dessin`);
    }
});

test('le moteur prend les tours du circuit, et un seul au tour d\'essai', () => {
    const SRC = sansCommentaires(lire('js/games/microMath/engine.js'));
    assert.match(SRC, /this\.maxLaps = this\.toursEssai \|\| this\.track\.tours \|\| this\.toursVoulus/);
    const IHM = sansCommentaires(lire('js/games/microMath/interface.js'));
    assert.match(IHM, /surReponse: \(r\) => \{ if \(!essai && options\.surReponse\)/, 'le tour d\'essai irait au carnet');
    assert.match(IHM, /if \(essai\) \{ montrerLaFinDeLEssai\(bilan\); return; \}/, 'le tour d\'essai donnerait un verdict');
});

test('la ville : des portiques sur la chaussée, des maisons hors des rues, un canevas d\'iPad', async () => {
    // Rémy : « Et la possibilité de se balader dans la ville ».
    const { construireVille, surLaRoute, heurterLesMaisons, prochainPortique, DEMI_RUE } = await import('../js/games/microMath/ville.js');
    const v = construireVille();
    assert.ok(v.largeur * v.hauteur <= 16_777_216, 'la ville se dessine en un canevas : moins de 16,7 millions de pixels');
    assert.ok(surLaRoute(v, v.depart.x, v.depart.y), 'le départ est sur une rue');
    for (const p of v.portiques) {
        assert.ok(surLaRoute(v, p.x, p.y), `portique ${p.id} hors de la rue`);
        // Les trois voies tiennent dans la rue : la largeur entière est chaussée.
        assert.ok(surLaRoute(v, p.x + p.nx * (DEMI_RUE - 5), p.y + p.ny * (DEMI_RUE - 5)));
        assert.ok(p.droit, 'en ville, le texte des panneaux reste droit à l\'écran');
    }
    for (const b of v.streetMap.buildings) {
        const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
        assert.ok(!surLaRoute(v, cx, cy), 'une maison posée sur la rue');
    }
    // Une voiture lancée contre une maison en est repoussée, vitesse rendue.
    const b = v.streetMap.buildings[0];
    const voiture = { x: b.x0 + 5, y: (b.y0 + b.y1) / 2, vx: 300, vy: 0, radius: 22 };
    const choc = heurterLesMaisons(v, voiture);
    assert.ok(choc > 0, 'pas de choc');
    assert.ok(voiture.x <= b.x0 - 21, `la voiture reste dans la maison (x = ${voiture.x}, mur à ${b.x0})`);
    assert.ok(voiture.vx <= 0, 'la voiture continue d\'entrer dans la maison');
    // Le prochain portique : ni trop près, ni trop loin, jamais le même.
    let s = 1;
    const hasard = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < 50; k++) {
        const p = prochainPortique(v, v.depart.x, v.depart.y, hasard, 3);
        const d = Math.hypot(p.x - v.depart.x, p.y - v.depart.y);
        assert.ok(d >= 700 && d <= 1700, `portique à ${Math.round(d)}`);
        assert.notEqual(p.id, 3);
    }
});

test('en ville, la voiture roule seule et la balade finit au dernier calcul', () => {
    const SRC = sansCommentaires(lire('js/games/microMath/engine.js'));
    assert.match(SRC, /this\.cars = this\.cars\.slice\(0, 1\)/, 'des rivaux en ville');
    assert.match(SRC, /if \(this\.answeredCount >= this\.calculsBalade\)/, 'la balade ne finit pas');
    assert.match(SRC, /Math\.abs\(along\) <= 40/, 'un portique de ville ne se prend que par un bout');
    const PHY = sansCommentaires(lire('js/games/microMath/physics.js'));
    const libre = PHY.slice(PHY.indexOf('if (track.libre) {'), PHY.indexOf('const closestAfter'));
    assert.match(libre, /heurterLesMaisons/, 'les maisons n\'arrêtent pas la voiture');
    assert.match(libre, /return events;/, 'la ville passerait par les murs du circuit');
});

test('le garage : les étoiles du travail, moins ce qui est dépensé ; la réussite ouvre les voitures', async () => {
    // Rémy : voitures achetées « avec les étoiles de l'élève », et « la
    // possibilité de personnaliser si le travail est bien réussi ».
    const { etatDuGarage, peutAcheter, couleurDe, OFFRE_GARAGE, TYPE_GARAGE } = await import('../js/games/microMath/garage.js');
    const ev = (payload) => ({ type: TYPE_GARAGE, payload });
    let e = etatDuGarage([], 1000);
    assert.equal(e.disponibles, 1000);
    assert.deepEqual([...e.achetees], ['classique']);
    // Riche d'étoiles mais sans course réussie : rien ne s'achète.
    assert.deepEqual(peutAcheter(e, 'coccinelle'), { ok: false, raison: 'courses', manque: 1 });
    assert.equal(couleurDe({ ...e, teinte: 'vert' }), null, 'la peinture demande une course réussie');
    const journal = [ev({ action: 'course', reussi: true }), ev({ action: 'course', reussi: false }), ev({ action: 'achat', vehicule: 'coccinelle', prix: 100 })];
    e = etatDuGarage(journal, 1000);
    assert.equal(e.coursesReussies, 1, 'une course ratée n\'ouvre rien');
    assert.equal(e.disponibles, 900);
    assert.deepEqual(peutAcheter(e, 'coccinelle'), { ok: false, raison: 'deja' });
    assert.equal(peutAcheter(e, 'pickup').raison, 'courses');
    // Pauvre d'étoiles : la raison le dit, avec ce qui manque.
    const pauvre = etatDuGarage([ev({ action: 'course', reussi: true }), ev({ action: 'course', reussi: true })], 150);
    assert.deepEqual(peutAcheter(pauvre, 'pickup'), { ok: false, raison: 'etoiles', manque: OFFRE_GARAGE.pickup.prix - 150 });
    // Un achat compté deux fois (deux appareils) ne se paie qu'une fois.
    const double = etatDuGarage([...journal, ev({ action: 'achat', vehicule: 'coccinelle', prix: 100 })], 1000);
    assert.equal(double.depense, 100);
    // On ne choisit qu'une voiture achetée ; la peinture suit la réussite.
    const choix = etatDuGarage([...journal, ev({ action: 'choix', vehicule: 'formule' }), ev({ action: 'choix', vehicule: 'coccinelle' }), ev({ action: 'peinture', teinte: 'vert' })], 1000);
    assert.equal(choix.choisie, 'coccinelle');
    assert.equal(couleurDe(choix), '#16a34a');
    assert.equal(OFFRE_GARAGE.classique.prix, 0);
});

test('le garage écrit au journal sans points, et les étoiles du haut ne baissent pas', () => {
    const SRC = sansCommentaires(lire('js/games/microMath.js'));
    const emissions = SRC.match(/journal\.emit\(TYPE_GARAGE, \{[^}]*\}/g) || [];
    assert.ok(emissions.length >= 4, 'achat, choix, peinture, course');
    for (const e of emissions) assert.ok(!/points/.test(e), `un événement du garage porte des points : ${e}`);
    assert.match(SRC, /etatDuGarage\(journal\.byType\(TYPE_GARAGE\), state\.score\)/);
    // La balade : le nombre de calculs vient du réglage.
    assert.match(SRC, /calculsBalade: p\.calculsBalade/);
    assert.match(sansCommentaires(lire('js/games/microMath/engine.js')), /this\.calculsBalade = this\.toursEssai \? 3 : this\.calculsVoulus/);
});
