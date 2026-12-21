// MICRO MATH, LA COURSE DE LA CLASSE (lot 5).
//
// Rémy, 21 décembre : « on peut jouer façon jeu de plateau comme le kart ? »,
// puis : chacun SON calcul, les camarades en voitures FANTÔMES qu'on traverse,
// au tableau TOUTE LA PISTE vue d'en haut. Voir js/ui/microDeClasseUI.js,
// js/ui/microProjeteUI.js, et la sonde tools/microEnClasse.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('ce que l\'ardoise envoie tient dans les colonnes du serveur', async () => {
    const { etatPourLeServeur } = await import('../js/ui/microDeClasseUI.js');
    const e = etatPourLeServeur({ x: 4321, y: 1234, portiques: 7, justes: 5 }, 0);
    assert.deepEqual(e, { x: 4.321, y: 1.234, nombre: 7, points: 5, malus: 0, temps: 0 });
    // Bornes : une position absurde ne s'envoie pas.
    assert.equal(etatPourLeServeur({ x: 99999, y: -5 }).x, 30);
    assert.equal(etatPourLeServeur({ x: 99999, y: -5 }).y, 0);
    assert.equal(etatPourLeServeur({}, 41234.6).temps, 41235);
    // Le plus grand circuit (4 800 px) tient au pixel près sous les trente unités.
    const { getTrackData, TRACK_ORDER } = await import('../js/games/microMath/tracks.js');
    for (const id of TRACK_ORDER) assert.ok(getTrackData(id).worldWidth / 1000 < 30, id);
});

test('le classement : les arrivés au temps, puis les autres aux portiques, puis aux bonnes voies', async () => {
    const { classerMicro } = await import('../js/ui/microDeClasseUI.js');
    const c = classerMicro([
        { id: 'a', portiques: 5, justes: 5, temps: 0 },
        { id: 'b', portiques: 12, justes: 3, temps: 52000 },
        { id: 'c', portiques: 12, justes: 9, temps: 41000 },
        { id: 'd', portiques: 5, justes: 2, temps: 0 },
        { id: 'e', portiques: 8, justes: 1, temps: 0 }
    ]);
    assert.deepEqual(c.map((x) => x.id), ['c', 'b', 'e', 'a', 'd']);
});

test('un fantôme se prolonge à sa vitesse, un tiers de seconde au plus', async () => {
    const { prolongerFantome } = await import('../js/ui/microDeClasseUI.js');
    const c = { x: 100, y: 200, vx: 300, vy: -60, t: 1000 };
    assert.deepEqual(prolongerFantome(c, 1100), { x: 130, y: 194 });
    // Une tablette qui ne bat plus ne file pas seule à travers la piste.
    const loin = prolongerFantome(c, 9000);
    assert.ok(Math.abs(loin.x - 205) < 1e-9 && Math.abs(loin.y - 179) < 1e-9, JSON.stringify(loin));
});

test('la course de classe se court sur un circuit, jamais dans la balade', async () => {
    const { CIRCUITS_DE_CLASSE, circuitDeClasse } = await import('../js/ui/microDeClasseUI.js');
    assert.ok(!CIRCUITS_DE_CLASSE.includes('ville'), 'la balade n\'a pas d\'arrivée commune');
    for (const id of ['bureau', 'cour', 'stade', 'salle', 'tableau']) assert.ok(CIRCUITS_DE_CLASSE.includes(id), id);
    assert.equal(circuitDeClasse({ circuit: 'ville' }), 'bureau');
    assert.equal(circuitDeClasse({ circuit: 'stade' }), 'stade');
    // Le panneau du professeur ne propose que ces circuits-là, et des calculs qui existent.
    const prof = lire('js/ui/espaceClasses.js');
    const bloc = prof.slice(prof.indexOf('function outilMicro()'), prof.indexOf('function outilKart()'));
    const circuits = [...bloc.slice(bloc.indexOf('data-micro-circuit'), bloc.indexOf('</select>', bloc.indexOf('data-micro-circuit'))).matchAll(/value="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual([...circuits].sort(), [...CIRCUITS_DE_CLASSE].sort());
    const { ORDRE_FAMILLES_MCM } = await import('../js/games/microMath/questions.js');
    const calculs = [...bloc.slice(bloc.indexOf('data-micro-calculs'), bloc.indexOf('</select>', bloc.indexOf('data-micro-calculs'))).matchAll(/value="([^"]+)"/g)].map((m) => m[1]);
    for (const v of calculs) for (const f of v.split(',')) assert.ok(ORDRE_FAMILLES_MCM.includes(f), `famille inconnue : ${f}`);
});

test('chacun a son calcul : la graine des questions porte l\'identifiant de l\'élève', () => {
    const src = sansCommentaires(lire('js/ui/microDeClasseUI.js'));
    assert.match(src, /graine: `\$\{String\(o\.graine \|\| 'classe'\)\}:\$\{monId\}`/);
});

test('les fantômes : une couleur par camarade, la même d\'une image à l\'autre', async () => {
    const { voituresFantomes } = await import('../js/games/microMath/engine.js');
    const a = voituresFantomes([{ id: 'z', x: 1, y: 2 }, { id: 'b', x: 3, y: 4, prenom: 'Tom' }]);
    const b = voituresFantomes([{ id: 'b', x: 9, y: 9, prenom: 'Tom' }, { id: 'z', x: 8, y: 8 }]);
    assert.equal(a.find((f) => f.id === 'f-b').color, b.find((f) => f.id === 'f-b').color);
    assert.notEqual(a[0].color, a[1].color);
    assert.ok(a.every((f) => f.fantome && !f.isPlayer));
    assert.equal(voituresFantomes([{ id: 'x', x: NaN, y: 1 }]).length, 0, 'une position illisible ne se dessine pas');
});

test('le moteur en classe : pas de rivaux, pas de pause, le temps de l\'horloge murale', () => {
    const SRC = sansCommentaires(lire('js/games/microMath/engine.js'));
    assert.match(SRC, /if \(this\.classe\)\s+this\.cars = this\.cars\.slice\(0, 1\);/, 'des rivaux dans une course de classe');
    assert.match(SRC, /\(code === 'Escape' \|\| code === 'KeyP'\) && !this\.classe/, 'une pause en classe');
    assert.match(SRC, /this\.classe && this\.departClasse \? Math\.max\(1, Date\.now\(\) - this\.departClasse\)/,
        'un onglet en arrière-plan gagnerait des secondes');
    assert.match(SRC, /this\.classe && this\.phase === 'title' && this\.departClasse && Date\.now\(\) >= this\.departClasse - 3000/,
        'le feu vert doit venir du serveur');
});

test('le serveur range Micro Math comme une course, rattrapée, sur le relais', () => {
    const jeu = sansCommentaires(lire('api/lib/jeu.php'));
    const relais = sansCommentaires(lire('api/lib/relais.php'));
    assert.match(jeu, /JEUX_DE_CLASSE = \[[^\]]*'micro'/);
    assert.match(jeu, /JEUX_DE_COURSE = \[[^\]]*'micro'/);
    assert.match(jeu, /JEUX_A_RATTRAPAGE = \[[^\]]*'micro'/);
    assert.match(relais, /JEUX_PAR_LE_RELAIS = \[[^\]]*'micro'/);
    // Le plancher du temps d'arrivée : deux secondes par portique, douze portiques.
    assert.match(lire('js/ui/espaceClasses.js'), /portiques: 12,/);
});

test('l\'ardoise sait le jouer, le professeur le trouve, et le direct le suit', async () => {
    const ardoise = sansCommentaires(lire('js/ui/jeuDeClasseUI.js'));
    assert.match(ardoise, /const EN_RESEAU = \[[^\]]*'micro'/);
    assert.match(ardoise, /if \(j\.type === 'micro'\) return lancerLeSprint\(j, 'micro'\);/);
    assert.match(ardoise, /micro: 'Ton calcul est écrit en haut — chacun a le sien\./);
    const prof = lire('js/ui/espaceClasses.js');
    assert.match(prof, /outil: 'micro', nom: 'Micro Math'/);
    assert.match(prof, /\+ '\[data-micro-go\], \[data-micro-stop\], \[data-micro-projeter\],'/, 'un bouton que personne n\'écoute');
    assert.ok(readFileSync(new URL('../img/jeux/calc-micro-math.jpg', import.meta.url)).length > 10000, 'la carte a sa photo');
    const { suiviDuJeu } = await import('../js/core/suiviDuJeu.js');
    const s = suiviDuJeu({ type: 'micro', liste: [
        { id: '1', prenom: 'Zoé', nombre: 6, temps: 0, age: 1 },
        { id: '2', prenom: 'Tom', nombre: 12, temps: 41000, age: 1 }
    ] });
    assert.deepEqual(s.coureurs.map((c) => [c.prenom, c.mesure]), [['Tom', '41,0 s'], ['Zoé', '6 / 12 portiques']]);
    assert.equal(s.coureurs[1].part, 0.5);
});

test('le tableau : la durée laissée suit le circuit, et une voiture qui ne bat plus s\'arrête', async () => {
    const { dureeDeMicro, prolongerKart } = await import('../js/ui/microProjeteUI.js');
    assert.ok(dureeDeMicro('stade') > dureeDeMicro('bureau'));
    const c = { x: 1000, y: 500, vx: 400, vy: 0, lu: 0, temps: 0 };
    assert.equal(prolongerKart(c, 500).x, 1200);
    assert.equal(prolongerKart(c, 60000).x, 1600, 'prolongée une seconde et demie au plus');
    assert.equal(prolongerKart({ ...c, temps: 30000 }, 500).x, 1000, 'une voiture arrivée ne bouge plus');
});
