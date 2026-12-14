// MULTIKART, LA COURSE DE LA CLASSE — le professeur lance, trois élèves courent.
//
//   node tools/kartDeClasse.mjs
//
// Rémy, 1er décembre : « on pourrait jouer au multi kart à 15 ? », puis « Ou
// bien on mets plusieurs arches (genre 5) et chacun a un calcul qui donne un
// des résultats de l'arche. Comme cela, il ne se se suive pas., Turbo est une
// bonne idée car elles n'engagent pas un autre joueur, pour le 3 l'écran
// projeté ».
//
// QUATRE NAVIGATEURS, le chemin de chacun :
//   · le PROFESSEUR ouvre « Le direct », règle la course et la lance ;
//   · TOM calcule juste et se range tôt ; LÉA calcule juste et se range au
//     dernier moment ; SAM se trompe à chaque portique.
// Chacun touche les panneaux AU DOIGT, là où ils sont dessinés — la porte
// `mesure()` du jeu dit où, et quelle voie est la bonne : une sonde ne sait pas
// calculer, et n'a pas à le faire.
//
// CE QU'ON EXIGE : les trois voient le MÊME portique à cinq arches et pas le
// même calcul ; chacun voit les deux autres karts ; aucun bonus autre que le
// turbo ; à l'arrivée, Tom devant Léa devant Sam SUR LES TROIS TABLETTES ; et
// l'écran projeté du professeur montre la même course.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const PORTIQUES = 8;
/** Le mode « serveur muet » s'arrête après ses propres exigences. */
class Assez extends Error {}
const s = await ouvrirSonde({ largeur: 1400, hauteur: 1000 });
const contextes = [];
let papierVivant = true;
try {
    await s.identifier();
    await dormir(1000);

    // DEUX ÉLÈVES DE PLUS, AU LOGIN CONNU : le site d'essai n'en a qu'un.
    const classe = await s.page.evaluate(async () => {
        const { mesClasses, importerListe } = await import('./js/core/espaceProf.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        await importerListe(c.id, 'Durand Léa;lea.d;7778\nMoreau Sam;sam.m;7779');
        // ET DOUZE « KARTS DE PAPIER », POUR ÊTRE QUINZE — c'est la question de
        // Rémy. Personne ne les conduit : la sonde bat à leur place, une fois
        // par seconde, comme le ferait une tablette.
        await importerListe(c.id, Array.from({ length: 12 }, (_, i) =>
            `Papier P${String(i + 1).padStart(2, '0')};papier.${i + 1};88${String(i + 1).padStart(2, '0')}`).join('\n'));
        const { getSyncConfig } = await import('./js/core/sync.js');
        return { id: c.id, api: (getSyncConfig().apiUrl || '').replace(/\/$/, '') };
    });
    const api = /^https?:/.test(classe.api) ? classe.api : `http://127.0.0.1:${s.port}${classe.api || '/api'}`;
    const versApi = async (chemin, corps, jeton = '') => {
        const r = await fetch(api + chemin, {
            method: 'POST', body: JSON.stringify(corps),
            headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) }
        });
        return r.json().catch(() => ({}));
    };
    const papiers = [];
    for (let i = 1; i <= 12; i++) {
        const r = await versApi('/login', { login: `papier.${i}`, code: `88${String(i).padStart(2, '0')}` });
        if (r && r.token) papiers.push({ jeton: r.token, vitesse: 20 / (50 + i * 0.7), voie: (i % 5) / 4 });
    }
    exiger(papiers.length === 12, 'douze karts de papier ont leur billet', `${papiers.length}`);
    let departDuPapier = 0;
    const battreLePapier = (async () => {
        while (papierVivant) {
            const t = departDuPapier ? (Date.now() - departDuPapier) / 1000 : 0;
            await Promise.all(papiers.map((k) => {
                const y = Math.min(20.6, 0.24 + k.vitesse * t);
                // LE TEMPS EST CELUI DU PASSAGE DE LA LIGNE, pas celui du
                // battement qui l'annonce : une vraie tablette le mesure au
                // centième, et le dit quand elle peut.
                return versApi('/jeu', { x: k.voie, y, nombre: Math.floor(y / 2.5), points: Math.floor(y / 3),
                    ...(y >= 20 ? { temps: Math.round(((20 - 0.24) / k.vitesse) * 1000) } : {}) }, k.jeton).catch(() => null);
            }));
            // COMME UNE TABLETTE : une fois toutes les quatre secondes (voir
            // `PAS_EN_COURSE_MS`). C'était une par seconde.
            await dormir(4000);
        }
    })();

    // ── LES TROIS ÉLÈVES ARRIVENT PAR LA PORTE ───────────────────────────────
    const erreursEleves = [];
    const appelsDuJeu = {};
    // `SERVEUR=tard` : la route du jeu coupée à la demande, pour les trois.
    let coupe = false;
    const arriver = async (login, code) => {
        const ctx = await s.nav.newContext({ viewport: { width: 820, height: 620 }, hasTouch: true });
        contextes.push(ctx);
        // UN SERVEUR QUI RÉPOND MAL, À LA DEMANDE. Rémy, 2 décembre : « Les jeux
        // vifs dépendent trop du serveur et ca ne fonctionne pas ». La sonde ne
        // voit pas son hébergeur ; elle peut en revanche lui ressembler :
        //   SERVEUR=lent  node tools/kartDeClasse.mjs   1,5 s par battement, un sur trois perdu
        //   SERVEUR=muet  node tools/kartDeClasse.mjs   aucun battement ne passe
        //   SERVEUR=tard  node tools/kartDeClasse.mjs   il se tait pendant la course, et revient après les arrivées
        // Seule la route du jeu est touchée : la séance, elle, bat normalement.
        if (process.env.SERVEUR === 'tard') {
            await ctx.route(/\/jeu$/, (route) => (coupe ? route.abort() : route.continue()));
        }
        if (process.env.SERVEUR === 'lent' || process.env.SERVEUR === 'muet') {
            await ctx.route(/\/jeu$/, async (route) => {
                if (process.env.SERVEUR === 'muet' || Math.random() < 0.33) return route.abort();
                await dormir(1500);
                return route.continue();
            });
        }
        const page = await ctx.newPage();
        // CE QUE LA COURSE COÛTE AU SERVEUR : chaque appel de la route du jeu,
        // avec son heure. Rémy, 2 décembre : « Les jeux vifs dépendent trop du
        // serveur et ca ne fonctionne pas » — c'est ce nombre-là qu'on compte.
        appelsDuJeu[login] = [];
        page.on('request', (r) => { if (/\/jeu$/.test(r.url())) appelsDuJeu[login].push(Date.now()); });
        page.on('pageerror', (e) => erreursEleves.push(`${login} : ${String(e).slice(0, 140)}`));
        page.on('dialog', async (d) => { erreursEleves.push(`${login} : FENÊTRE NATIVE`); await d.dismiss(); });
        await page.goto(`http://127.0.0.1:${s.port}/index.html`);
        await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
        await page.fill('#portail-login', login);
        await page.fill('#portail-code-eleve', code);
        await page.click('#portail-connecter');
        return page;
    };
    // ILS N'ARRIVENT PAS AU MÊME INSTANT, et c'est ce qui rend la mesure du
    // départ honnête : trois élèves connectés d'un seul geste battent à
    // l'unisson, apprennent la course au même dixième de seconde, et partent
    // ensemble par accident. Dans une classe, les battements sont décalés.
    const tom = await arriver('tom.b', '7777');
    await dormir(3370);
    const lea = await arriver('lea.d', '7778');
    await dormir(2710);
    const sam = await arriver('sam.m', '7779');
    await dormir(4000);

    // ── LE PROFESSEUR LANCE LA COURSE DEPUIS « LE DIRECT » ──────────────────
    await s.doitExister('#top-btn-classe', 'la porte « Mes classes »');
    await s.page.click('#top-btn-classe');
    await dormir(2500);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')]
            .find((x) => /6e B/.test(x.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1800);
    await s.doitExister('#ec-racine [data-onglet="direct"]', 'l\'onglet « Le direct »');
    await s.page.click('#ec-racine [data-onglet="direct"]');
    await dormir(1800);
    await s.cliquer('[data-outil="jeux"]', 'l\'onglet « Jeux de classe »');
    await s.cliquer('[data-outil="kart"]', 'l\'outil « MultiKart »');
    await dormir(600);
    await s.doitExister('[data-kart-go]', 'le bouton « Lancer la course »');
    await s.page.selectOption('[data-kart-portiques]', '8');
    await s.page.selectOption('[data-kart-allure]', 'normale');
    await s.page.selectOption('[data-kart-tables]', 'dures');
    await s.photo('.ec-pilote', 'tools/tmp/kart-classe-outil.png');
    await s.page.click('[data-kart-go]');
    await dormir(1500);
    const mur = () => s.page.evaluate(() => {
        const v = document.querySelector('#kpj-voile');
        if (!v) return null;
        const lignes = [...v.querySelectorAll('.kpj-ligne')];
        return {
            etat: (v.querySelector('[data-kpj-etat]') || {}).textContent || '',
            // CE QUI SE VOIT, ET NON L'ATTRIBUT : « hidden » ne cache pas un
            // élément à qui le style a donné « display ». La première version
            // lisait `c.hidden`, et disait caché un compte à rebours qui
            // couvrait toute la course.
            compte: (() => { const c = v.querySelector('[data-kpj-compte]'); return c && c.getBoundingClientRect().height > 0 ? c.textContent.replace(/\s+/g, ' ').trim() : ''; })(),
            lignes: lignes.map((l) => ({
                nom: l.querySelector('[data-nom]').textContent, rang: l.querySelector('[data-rang]').textContent,
                part: parseFloat(l.querySelector('[data-kart]').style.left) || 0,
                h: Math.round(l.getBoundingClientRect().height)
            })),
            portiques: lignes[0] ? lignes[0].querySelectorAll('.kpj-portique').length : 0,
            podium: (() => { const p = v.querySelector('[data-kpj-podium]'); return p && p.getBoundingClientRect().height > 0 ? p.textContent.replace(/\s+/g, ' ').trim() : ''; })(),
            defile: v.scrollHeight > v.clientHeight + 2
        };
    });
    let m0 = await mur();
    exiger(!!m0, '« Lancer la course » ouvre la course au mur, sans autre clic');
    exiger(/^\d+\s*Ton calcul est en haut — chacun a le sien/.test((m0 || {}).compte || ''),
        'le compte à rebours y est écrit en grand, avec la règle', (m0 || {}).compte);
    const reglesApres = await s.page.evaluate(() => ['portiques', 'allure', 'tables'].map((c) =>
        (document.querySelector(`[data-kart-${c}]`) || {}).value).join(' '));
    exiger(reglesApres === '8 normale dures', 'les réglages tiennent quand la colonne se redessine', reglesApres);

    // ── L'ANNONCE, PUIS L'ÉCRAN DE COURSE, SUR LES TROIS TABLETTES ──────────
    const mesure = (page) => page.evaluate(() => {
        const w = document.querySelector('.kdc-voile #mk-wrap');
        return w && w.mesure ? w.mesure() : null;
    });
    let annonce = '';
    for (let i = 0; i < 30 && !annonce; i++) {
        await dormir(500);
        annonce = await tom.evaluate(() => ((document.querySelector('.jdc-voile') || {}).textContent || '').replace(/\s+/g, ' ').trim());
    }
    exiger(/chacun a le sien/.test(annonce), 'pendant le compte à rebours, la règle est écrite', annonce.slice(0, 120));
    let ouverts = false;
    for (let i = 0; i < 60 && !ouverts; i++) {
        await dormir(500);
        ouverts = (await Promise.all([tom, lea, sam].map(mesure))).every((m) => !!m);
    }
    exiger(ouverts, 'la course s\'ouvre sur les trois tablettes');
    departDuPapier = Date.now() + 2500;

    // ── CHACUN COURT À SA FAÇON ─────────────────────────────────────────────
    const vus = { tom: [], lea: [], sam: [] };
    const bonusVus = new Set();
    const courir = async (nom, page, quand, juste) => {
        for (let garde = 0; garde < 1500; garde++) {
            const m = await mesure(page);
            if (!m) return;
            if (m.bonus) bonusVus.add(m.bonus);
            if (m.arrive !== null || m.phase === 'bilan') return;
            if (m.phase === 'course' && m.panneaux && m.choix && m.juste !== null) {
                if (!vus[nom][m.portique]) vus[nom][m.portique] = { question: m.question, choix: m.choix.join(' '), karts: m.karts };
                vus[nom][m.portique].karts = Math.max(vus[nom][m.portique].karts, m.karts);
                const vise = juste ? m.juste : (m.juste + 1) % m.choix.length;
                if (m.approche >= quand && m.voie !== vise) {
                    const cadre = await page.evaluate(() => {
                        const r = document.querySelector('.kdc-voile #mk-wrap').getBoundingClientRect();
                        return { x: r.left, y: r.top, h: r.height };
                    });
                    await page.touchscreen.tap(cadre.x + m.panneaux[vise], cadre.y + cadre.h * 0.6);
                }
            }
            await dormir(60);
        }
    };
    const photoEnCourse = (async () => {
        for (let i = 0; i < 200; i++) {
            const m = await mesure(tom);
            if (m && m.phase === 'course' && m.portique >= 1 && m.approche > 0.45 && m.karts === 3) break;
            await dormir(100);
        }
        await tom.screenshot({ path: 'tools/tmp/kart-classe-eleve.png' });
        // Et l'écran de Sam, qui roule derrière : c'est lui qui voit les autres.
        await sam.screenshot({ path: 'tools/tmp/kart-classe-derriere.png' });
    })();
    // Pendant ce temps, le mur : on le photographie au milieu de la course.
    const photoDuMur = (async () => {
        for (let i = 0; i < 300; i++) {
            const m = await mur();
            if (m && m.lignes.length === 15 && Math.max(...m.lignes.map((l) => l.part)) > 45) break;
            await dormir(200);
        }
        await s.page.screenshot({ path: 'tools/tmp/kart-classe-mur.png' });
        return mur();
    })();
    const debutDeLaCourse = Date.now();
    // `SERVEUR=tard` : LE SERVEUR SE TAIT DÈS QUE ÇA ROULE. Les feux sont
    // passés, l'horloge est réglée ; plus rien ne passe jusqu'après les
    // arrivées.
    if (process.env.SERVEUR === 'tard') {
        for (let i = 0; i < 200; i++) {
            if ((await Promise.all([tom, lea, sam].map(mesure))).every((m) => m && m.phase === 'course')) break;
            await dormir(100);
        }
        coupe = true;
    }
    const [, , , , enCourse] = await Promise.all([
        courir('tom', tom, 0.02, true), courir('lea', lea, 0.9, true), courir('sam', sam, 0.3, false),
        photoEnCourse, photoDuMur]);
    const finDeLaCourse = Date.now();
    const cadences = Object.entries(appelsDuJeu).map(([login, quand]) => {
        const n = quand.filter((t) => t >= debutDeLaCourse && t <= finDeLaCourse).length;
        return { login, appels: n, parMinute: Math.round(n / ((finDeLaCourse - debutDeLaCourse) / 60000)) };
    });
    console.log(`  · appels de la route du jeu pendant la course (${((finDeLaCourse - debutDeLaCourse) / 1000).toFixed(0)} s) : `
        + cadences.map((c) => `${c.login} ${c.appels} (${c.parMinute}/min)`).join(', '));
    // ── CE QUE LA COURSE COÛTE AU SERVEUR ───────────────────────────────────
    //
    // RÉMY, 2 décembre : « Les jeux vifs dépendent trop du serveur et ca ne
    // fonctionne pas ». Puis « ok pour 2 ». MESURÉ AVANT : 55 appels par minute
    // et par tablette, un par seconde. Le battement de course est à quatre
    // secondes, plus l'arrivée poussée et les dernières secondes des feux.
    if (!process.env.SERVEUR) {
        exiger(cadences.length === 3 && cadences.every((c) => c.parMinute <= 25 && c.appels >= 4),
            'pendant la course, une tablette appelle le serveur moins de 25 fois par minute (c\'était 55)',
            cadences.map((c) => `${c.parMinute}/min`).join(', '));
    }

    // ── SERVEUR EN RETARD : L'ARRIVÉE EST LIVRÉE APRÈS COUP ─────────────────
    //
    // Les trois ont couru sans le serveur. Tom FERME son bilan pendant que le
    // serveur se tait encore — c'est le cas qui faisait disparaître un élève
    // du podium du défi. Puis le serveur revient.
    if (process.env.SERVEUR === 'tard') {
        await dormir(4500);
        const lireLaCourse = () => s.page.evaluate(async (c) => {
            const { auServeur } = await import('./js/core/espaceProf.js');
            return auServeur('/teacher/class', { classId: c, action: 'course' });
        }, classe.id);
        const arrivesDe = (course) => (course.karts || []).filter((k) => k.temps > 0 && /Tom|Léa|Sam/.test(k.prenom)).length;
        exiger(arrivesDe(await lireLaCourse()) === 0, 'serveur coupé pendant la course : aucune des trois arrivées ne lui est parvenue');
        const ditPendant = await lea.evaluate(() => ((document.querySelector('.kdc-voile #mk-fin-texte') || {}).textContent || '').trim());
        exiger(/^Tu as fini en \d+,\d s\. Le classement de la classe n'est pas arrivé/.test(ditPendant) && !/1er/.test(ditPendant),
            'chacun a quand même fini sa course et lit son temps — SANS place : Léa lisait « 1er sur 15 », Tom était devant', ditPendant);
        await tom.tap('.kdc-voile #mk-suite');
        await dormir(400);
        exiger(await tom.evaluate(() => !document.querySelector('.kdc-voile')), 'Tom ferme son bilan AVANT que le serveur revienne');
        coupe = false;
        let course = null;
        for (let i = 0; i < 24; i++) {
            await dormir(500);
            course = await lireLaCourse();
            if (arrivesDe(course) === 3) break;
        }
        exiger(arrivesDe(course) === 3,
            'le serveur revenu, LES TROIS ARRIVÉES LUI PARVIENNENT — celle de Tom aussi, écran fermé',
            JSON.stringify((course.karts || []).filter((k) => /Tom|Léa|Sam/.test(k.prenom)).map((k) => [k.prenom, k.temps])));
        const temps = (qui) => ((course.karts || []).find((k) => new RegExp(qui).test(k.prenom)) || {}).temps || 0;
        exiger(temps('Tom') > 0 && temps('Tom') < temps('Léa') && temps('Léa') < temps('Sam'),
            'avec leur VRAI temps de course, pas l\'heure à laquelle ils ont pu le dire : Tom, Léa, Sam',
            `${temps('Tom')} · ${temps('Léa')} · ${temps('Sam')} ms`);
        // LÉA A PU LIRE « 1er » UN INSTANT : son arrivée a été rangée avant que
        // celle de Tom ne parvienne au serveur — ils la redisent tous les deux
        // chaque seconde, et le premier servi ne sait rien de l'autre. Son
        // bilan se relit au battement suivant, quatre secondes au plus : on
        // exige qu'il finisse par dire vrai, et l'on dit combien il a mis.
        let ditApres = '';
        const depuis = Date.now();
        for (let i = 0; i < 16 && !/2e sur 15/.test(ditApres); i++) {
            await dormir(500);
            ditApres = await lea.evaluate(() => ((document.querySelector('.kdc-voile #mk-fin-texte') || {}).textContent || '').trim());
        }
        exiger(/2e sur 15/.test(ditApres), 'et le bilan resté ouvert se relit en moins de huit secondes : Léa est deuxième sur quinze',
            `${ditApres} — ${((Date.now() - depuis) / 1000).toFixed(1)} s après le retour des trois arrivées`);
        // UNE FOIS L'ARRIVÉE RANGÉE, LE FIL SANS ÉCRAN SE TAIT.
        const avant = appelsDuJeu['tom.b'].length;
        await dormir(9500);
        exiger(appelsDuJeu['tom.b'].length === avant, 'l\'arrivée rangée, la tablette de Tom n\'appelle plus le serveur',
            `${appelsDuJeu['tom.b'].length - avant} appel(s) en neuf secondes`);
        exiger(!erreursEleves.length, 'erreurs de page chez les élèves : 0', erreursEleves.join(' | '));
        throw new Assez();
    }

    // ── SERVEUR MUET : LA COURSE TIENT, ET LA TABLETTE NE MENT PAS ──────────
    //
    // Aucun battement n'est passé. Chacun a couru seul ; avant la correction,
    // les trois lisaient « Tu es 1er sur 1 ». On s'arrête là : le mur n'a rien
    // reçu, il n'y a rien d'autre à comparer.
    if (process.env.SERVEUR === 'muet') {
        await dormir(4500);
        const dits = await Promise.all([tom, lea, sam].map((page) => page.evaluate(() => ({
            titre: (document.querySelector('.kdc-voile #mk-fin-titre') || {}).textContent || '',
            texte: (document.querySelector('.kdc-voile #mk-fin-texte') || {}).textContent || '',
            pastille: (document.querySelector('.kdc-voile #mk-rang') || {}).textContent || '',
            podium: (() => { const p = document.querySelector('.kdc-voile #mk-podium'); return !!p && p.getBoundingClientRect().height > 0; })()
        }))));
        exiger(dits.every((d) => /^Tu as fini en \d+,\d s\. Le classement de la classe n'est pas arrivé/.test(d.texte)),
            'sans le serveur, chacun finit sa course et lit son temps — sans place inventée', dits.map((d) => d.texte).join(' | '));
        exiger(dits.every((d) => !/1er/.test(d.texte + d.pastille) && !d.podium),
            'ni « 1er sur 1 », ni podium à une marche', dits.map((d) => d.pastille).join(' | '));
        exiger(/8 résultats justes sur 8/.test(dits[0].titre) && /^0 résultat/.test(dits[2].titre),
            'et ses calculs sont comptés', `${dits[0].titre} | ${dits[2].titre}`);
        exiger(!erreursEleves.length, 'erreurs de page chez les élèves : 0', erreursEleves.join(' | '));
        throw new Assez();
    }

    exiger(!!enCourse && enCourse.lignes.length === 15 && enCourse.portiques === 8,
        'au mur : QUINZE lignes, une par kart, et les huit portiques du réglage',
        JSON.stringify(enCourse && { lignes: enCourse.lignes.length, portiques: enCourse.portiques, etat: enCourse.etat }));
    exiger(!!enCourse && enCourse.lignes.map((l) => l.nom).join('|') === [...enCourse.lignes.map((l) => l.nom)].sort((a, b) => a.localeCompare(b, 'fr')).join('|')
        && enCourse.lignes.every((l) => l.nom), 'les lignes sont rangées par prénom, et nommées', enCourse && enCourse.lignes.map((l) => l.nom).join(' | '));
    const tete = enCourse && enCourse.lignes.find((l) => /Tom/.test(l.nom));
    const queue = enCourse && enCourse.lignes.find((l) => /Sam/.test(l.nom));
    exiger(!!tete && !!queue && tete.part > queue.part + 3, 'et la position dit l\'ordre : Tom devant Sam',
        tete && queue ? `Tom ${tete.part.toFixed(0)} %, Sam ${queue.part.toFixed(0)} %` : '');
    exiger(!!enCourse && !enCourse.defile && enCourse.lignes.every((l) => l.h >= 36),
        'à quinze, le tableau tient sans ascenseur et chaque ligne reste lisible',
        enCourse && `${enCourse.lignes[0].h} px par ligne dans 1000 px de haut`);
    exiger(!!enCourse && enCourse.compte === '' && enCourse.podium === '',
        'pendant la course, ni compte à rebours ni podium ne couvrent la piste', enCourse && (enCourse.compte || enCourse.podium));

    // ── LE VERT, AU MÊME INSTANT SUR LES TROIS TABLETTES ────────────────────
    //
    // Les trois pages tournent sur la même machine : leurs `Date.now()` se
    // comparent directement. Un départ décalé d'une seconde se voit au mur —
    // le kart parti plus tôt y roule devant sans être devant au classement.
    const verts = (await Promise.all([tom, lea, sam].map(mesure))).map((m) => (m && m.vertLe) || 0);
    const ecartDesVerts = Math.max(...verts) - Math.min(...verts);
    exiger(verts.every((v) => v > 0) && ecartDesVerts < 350, 'le feu passe au vert au même instant sur les trois tablettes',
        `${ecartDesVerts} ms d'écart`);

    const premiers = [vus.tom[0], vus.lea[0], vus.sam[0]];
    exiger(premiers.every((p) => p && p.choix.split(' ').length === 5),
        'le premier portique a cinq arches', premiers.map((p) => p && p.choix).join(' | '));
    exiger(vus.tom.every((p, i) => p && vus.lea[i] && vus.sam[i] && p.choix === vus.lea[i].choix && p.choix === vus.sam[i].choix),
        'à chaque portique, les trois tablettes montrent les MÊMES arches');
    const differents = vus.tom.filter((p, i) => new Set([p.question, vus.lea[i].question, vus.sam[i].question]).size > 1).length;
    exiger(differents >= 1, 'et les élèves n\'y ont pas le même calcul',
        `${differents} portique(s) sur ${vus.tom.length} — ex. ${vus.tom[0].question} / ${vus.lea[0].question} / ${vus.sam[0].question}`);
    exiger([vus.tom, vus.lea, vus.sam].every((v) => v.some((p) => p.karts === 15)),
        'chacun voit les quatorze autres karts', [vus.tom, vus.lea, vus.sam].map((v) => Math.max(...v.map((p) => p.karts))).join(' '));
    exiger([...bonusVus].every((b) => b === 'turbo'), 'aucun bonus autre que le turbo', [...bonusVus].join(', ') || '(aucun bonus tiré)');

    // ── L'ARRIVÉE : LA MÊME SUR LES TROIS TABLETTES ─────────────────────────
    await dormir(4500);
    const bilan = (page) => page.evaluate(() => ({
        ouvert: !!document.querySelector('.kdc-voile #mk-fin.mk-voile--vu'),
        titre: ((document.querySelector('.kdc-voile #mk-fin-titre') || {}).textContent || '').trim(),
        texte: ((document.querySelector('.kdc-voile #mk-fin-texte') || {}).textContent || '').trim(),
        podium: [...document.querySelectorAll('.kdc-voile #mk-podium .mk-colonne')].map((c) => c.textContent.replace(/\s+/g, ' ').trim()).join(' · '),
        rejouer: (() => { const b = document.querySelector('.kdc-voile #mk-encore'); return !!b && b.getBoundingClientRect().height > 0; })(),
        suite: ((document.querySelector('.kdc-voile #mk-suite') || {}).textContent || '').trim()
    }));
    let [bt, bl, bs] = await Promise.all([tom, lea, sam].map(bilan));
    // EN SERVEUR LENT, LA PLACE ARRIVE APRÈS LE TEMPS : tant que l'arrivée
    // n'est pas rangée, la tablette dit « le classement n'est pas arrivé » —
    // et c'est vrai. On attend donc qu'elle le dise, douze secondes au plus ;
    // sur un serveur qui répond, la première lecture suffit.
    for (let i = 0; i < 24 && ![bt, bl, bs].every((b) => /sur 15/.test(b.texte)); i++) {
        await dormir(500);
        [bt, bl, bs] = await Promise.all([tom, lea, sam].map(bilan));
    }
    exiger(bt.ouvert && bl.ouvert && bs.ouvert, 'le bilan s\'ouvre chez les trois');
    exiger(/1er sur 15/.test(bt.texte), 'Tom, juste et tôt, est premier', bt.texte);
    exiger(/2e sur 15/.test(bl.texte), 'Léa, juste mais tard, est deuxième', bl.texte);
    exiger(/3e sur 15/.test(bs.texte), 'Sam, qui se trompe, est troisième', bs.texte);
    exiger(new RegExp(`${PORTIQUES} résultats justes sur ${PORTIQUES}`).test(bt.titre) && /^0 résultat/.test(bs.titre),
        'le titre dit d\'abord les calculs', `${bt.titre} | ${bs.titre}`);
    exiger(!bt.rejouer && bt.suite === 'Fermer', 'pas de « Rejouer » en classe : un bouton « Fermer »', `${bt.suite}`);
    await sam.screenshot({ path: 'tools/tmp/kart-classe-bilan.png' });

    // ── AU MUR : LE PODIUM, ET PAS UN CLASSEMENT DE TOUTE LA CLASSE ─────────
    let fin = await mur();
    exiger(!!fin && fin.podium === '', 'tant que des karts roulent, le mur ne montre pas de podium');
    for (let i = 0; i < 90 && !(fin && fin.podium); i++) { await dormir(500); fin = await mur(); }
    exiger(!!fin && /Le podium/.test(fin.podium) && /Tom.*Léa.*Sam/.test(fin.podium) && !/Papier/.test(fin.podium),
        'tout le monde arrivé, le mur montre le podium : trois prénoms, pas quinze', fin && fin.podium.slice(0, 140));
    const medailles = fin ? fin.lignes.filter((l) => /^(🥇|🥈|🥉)/.test(l.rang)) : [];
    const drapeaux = fin ? fin.lignes.filter((l) => l.rang === '🏁') : [];
    exiger(medailles.length === 3 && drapeaux.length === 12,
        'trois médailles avec leur temps, douze drapeaux SANS rang', `${medailles.length} médaille(s), ${drapeaux.length} drapeau(x)`);
    await s.page.screenshot({ path: 'tools/tmp/kart-classe-podium.png' });
    await s.page.keyboard.press('Escape');
    await dormir(300);
    exiger(await s.page.evaluate(() => !document.querySelector('#kpj-voile')), 'Échap referme le mur');
    exiger(await s.page.evaluate(() => !!document.querySelector('[data-kart-projeter]')),
        'et « Projeter la course » permet de le rouvrir');

    // ── CE QUE LIT L'ÉCRAN DU PROFESSEUR ─────────────────────────────────────
    const course = await s.page.evaluate(async (classe) => {
        const { auServeur } = await import('./js/core/espaceProf.js');
        return auServeur('/teacher/class', { classId: classe, action: 'course' });
    }, classe.id);
    const rangs = (course.karts || []).filter((k) => k.temps > 0).sort((a, b) => a.temps - b.temps).map((k) => k.prenom);
    // Le site d'essai range « Bernard Tom » dans le prénom : on cherche le mot.
    exiger(rangs.length === 15 && /Tom/.test(rangs[0]) && /Léa/.test(rangs[1]) && /Sam/.test(rangs[2]), 'le serveur a le même ordre d\'arrivée', JSON.stringify((course.karts || []).slice(0, 4).map((k) => [k.prenom, k.temps, k.justes])));

    // ── « FERMER » REND L'ÉCRAN ──────────────────────────────────────────────
    await tom.tap('.kdc-voile #mk-suite');
    await dormir(500);
    exiger(await tom.evaluate(() => !document.querySelector('.kdc-voile')), '« Fermer » range la course');
    await dormir(11000);
    exiger(await tom.evaluate(() => !document.querySelector('.kdc-voile') && !document.querySelector('.jdc-voile')),
        'et elle ne se rouvre pas au battement suivant');

    exiger(!s.erreurs.length && !erreursEleves.length, 'erreurs de page : 0', [...s.erreurs, ...erreursEleves].join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} catch (e) {
    if (!(e instanceof Assez)) throw e;
} finally {
    papierVivant = false;
    for (const c of contextes) await c.close().catch(() => {});
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA CLASSE COURT ENSEMBLE, ET CHACUN A SON CALCUL.');
