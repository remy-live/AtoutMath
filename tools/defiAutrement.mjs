// LE DÉFI CLASSÉ AUTREMENT — AU PROGRÈS, PUIS AUX PALIERS — joué pour de vrai :
// le professeur lance, deux élèves répondent, et l'on regarde les trois écrans.
//
// ─────────────────────────────────────────────────────────────────────────────
//
//   node tools/defiAutrement.mjs          (≈ 2 minutes : trois défis de suite)
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer, ou penser encore à un autres système. » Puis, aux idées
// proposées : « ok pour 1,2,3,4,5 ». Cette sonde regarde la 1 (la liste
// rangée), la 3 (au progrès) et la 4 (les paliers).
//
// ── CE QUE LES AUTRES HARNAIS NE PEUVENT PAS DIRE ──────────────────────────
//
// `tools/testApi.php` garde le serveur : qui monte sur le podium du progrès,
// et qu'aucun prénom ne part aux paliers. `tests/defiClassement.test.mjs` garde
// les deux écrans dans leur source. AUCUN DES DEUX NE REGARDE :
//
//   · QUE LA BARRE DE L'ÉLÈVE MONTE À LA RÉPONSE, et non au battement — c'est
//     toute la promesse de ces deux modes : ne rien demander au serveur
//     pendant qu'on joue. On le vérifie EN COUPANT `/api/session` à l'élève.
//   · QUE LE SEUIL DE L'OR NE PARAÎT QU'AUX PALIERS, et qu'il survit au
//     redessin de la colonne, toutes les dix secondes.
//   · QUE L'ÉCRAN DE FIN DES PALIERS NE PORTE AUCUN PRÉNOM — lu sur l'écran,
//     pas dans la réponse du serveur.

import { setTimeout as dormir } from 'node:timers/promises';
import { ouvrirSonde } from './sonde.mjs';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${
        d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};
const titre = (t) => { console.log(`\n${t}`); console.log('─'.repeat(64)); };

const s = await ouvrirSonde({ largeur: 1340, hauteur: 1100 });
await s.identifier();
const classeId = s.info.classe;
const URL = `http://127.0.0.1:${s.port}/index.html`;

// ── 1. LE PROFESSEUR, JUSQU'À LA COMMANDE DU DÉFI ──────────────────────────
titre('LA COMMANDE DU PROFESSEUR');
await s.page.evaluate(async () => {
    const m = await import('./js/ui/espaceClasses.js');
    await m.ouvrirEspaceClasses();
});
await dormir(2200);
await s.cliquer(`[data-ouvrir="${classeId}"]`, 'la carte de la classe');
await dormir(2400);
await s.doitExister('[data-onglet="direct"]', 'l\'onglet « Le direct »');
await s.cliquer('[data-onglet="direct"]', 'l\'onglet « Le direct »');
await dormir(2400);
await s.doitExister('.ec-pilote-onglet', 'les onglets des commandes de l\'heure');
await s.page.evaluate(() => {
    const b = [...document.querySelectorAll('.ec-pilote-onglet')]
        .find(x => /Défi/.test(x.textContent || ''));
    if (b) b.click();
});
await dormir(1600);
await s.doitExister('[data-defi-exo]', 'le choix de l\'exercice du défi');
await s.doitExister('[data-defi-niveau]', 'le filtre de niveau');
await s.doitExister('[data-defi-ensemble]', '« comment on compte »');
await s.doitExister('[data-defi-or]', 'le seuil de l\'or');

const liste = () => s.page.evaluate(() => {
    const sel = document.querySelector('[data-defi-exo]');
    return {
        niveau: document.querySelector('[data-defi-niveau]').value,
        groupes: [...sel.querySelectorAll('optgroup')].map(g => g.label),
        horsGroupe: [...sel.children].filter(c => c.tagName === 'OPTION').length,
        total: sel.options.length,
        choisi: sel.value
    };
});
const l6 = await liste();
dire('LA LISTE EST EN GROUPES, et plus un seul déroulant de deux cents lignes',
    l6.groupes.length >= 5 && l6.horsGroupe === 0, `${l6.groupes.length} groupes, ${l6.total} lignes`);
dire('ELLE EST DÉJÀ FILTRÉE SUR LE NIVEAU DE LA CLASSE (6e B → 6ème)',
    l6.niveau === '6ème', `niveau « ${l6.niveau} »`);
dire('LA SÉANCE EN COURS PASSE DEVANT', l6.groupes[0] === 'Dans la séance en cours', `« ${l6.groupes[0]} »`);
await s.page.selectOption('[data-defi-exo]', 'calc-add');
await s.page.selectOption('[data-defi-niveau]', 'tous');
await dormir(300);
const lTous = await liste();
dire('« TOUS LES NIVEAUX » RESTE À UN GESTE, et ne change pas l\'exercice choisi',
    lTous.total > l6.total + 40 && lTous.choisi === 'calc-add', `${l6.total} → ${lTous.total} lignes`);
await s.page.selectOption('[data-defi-niveau]', '6ème');

const orVisible = () => s.page.evaluate(() => {
    const o = document.querySelector('[data-defi-or]');
    const r = o.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
});
dire('LE SEUIL DE L\'OR EST CACHÉ tant qu\'on ne joue pas aux paliers', !(await orVisible()));
await s.page.selectOption('[data-defi-ensemble]', 'paliers');
await dormir(200);
dire('IL PARAÎT QUAND ON CHOISIT « PALIERS »', await orVisible());
await s.page.selectOption('[data-defi-or]', '10');
// LA COLONNE SE REDESSINE TOUTES LES DIX SECONDES : le gabarit dessine ce
// déroulant caché, et sans `reposerLeDefi` il disparaîtrait sous le doigt.
await dormir(12500);
dire('ET IL TIENT AU REDESSIN DE LA COLONNE (douze secondes plus tard), avec son réglage',
    await orVisible() && await s.page.evaluate(() =>
        document.querySelector('[data-defi-or]').value === '10'
        && document.querySelector('[data-defi-ensemble]').value === 'paliers'));
await s.page.selectOption('[data-defi-ensemble]', '');
await dormir(200);
dire('ET SE RECACHE EN REVENANT AU CLASSEMENT', !(await orVisible()));

// ── 2. DEUX ÉLÈVES, SUR DEUX AUTRES POSTES ─────────────────────────────────
titre('DEUX ÉLÈVES ENTRENT');
const billets = await s.page.evaluate(async (cid) => {
    const { listeDeClasse } = await import('./js/core/espaceProf.js');
    const l = await listeDeClasse(cid);
    return (l.eleves || []).map(e => ({ login: e.login, code: e.code, prenom: e.firstName || e.first_name || e.prenom || '' }));
}, classeId);
const tomBillet = billets.find(b => b.login === 'tom.b') || { login: 'tom.b', code: '7777' };
const autreBillet = billets.find(b => b.login !== 'tom.b' && b.code);
const erreursEleves = [];
const entrer = async (billet, qui) => {
    const ctx = await s.nav.newContext({ viewport: { width: 900, height: 900 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => erreursEleves.push(`${qui} : ${String(e).slice(0, 160)}`));
    p.on('dialog', async (d) => { erreursEleves.push(`${qui} : FENÊTRE NATIVE ${d.message()}`); await d.dismiss(); });
    await p.goto(URL);
    await p.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
    await dormir(500);
    await p.fill('#portail-login', billet.login);
    await p.fill('#portail-code-eleve', billet.code);
    await p.click('#portail-connecter');
    await dormir(2800);
    return p;
};
const tom = await entrer(tomBillet, 'Tom');
const autre = autreBillet ? await entrer(autreBillet, 'l\'autre') : null;
dire('les deux élèves sont entrés avec leur billet',
    await tom.evaluate(() => !document.getElementById('portail'))
    && !!autre && await autre.evaluate(() => !document.getElementById('portail')),
    autreBillet ? `tom.b et ${autreBillet.login}` : 'pas de second élève dans la classe d\'essai');

/** Force la relecture de l'état plutôt que d'attendre les dix secondes : c'est la même route. */
const relire = (p) => p.evaluate(async () => {
    const { rafraichirSeance } = await import('./js/core/sync.js');
    await rafraichirSeance();
});
/** Donne `combien` bonnes réponses à des additions, par de vrais clics. */
const jouer = async (p, combien) => {
    let faites = 0;
    for (let i = 0; i < combien; i++) {
        const bonne = await p.evaluate(() => {
            const q = (document.querySelector('[data-question]')?.textContent || '').replace(/\s+/g, '');
            const m = q.match(/(\d+)\+(\d+)/);
            if (!m) return null;
            const somme = String(Number(m[1]) + Number(m[2]));
            const k = [...document.querySelectorAll('.defi-reponses .defi-choix')]
                .findIndex(b => b.textContent.replace(/\s+/g, '') === somme);
            return k < 0 ? null : k;
        });
        if (bonne === null) break;
        await p.locator('.defi-reponses .defi-choix').nth(bonne).click();
        faites++;
        await dormir(480);
    }
    return faites;
};
const perso = (p) => p.evaluate(() => {
    const z = document.querySelector('[data-perso]');
    const j = z && z.querySelector('.defi-jauge--perso');
    const r = z ? z.getBoundingClientRect() : { height: 0 };
    return {
        visible: !!z && r.height > 0,
        texte: z ? z.textContent.replace(/\s+/g, ' ').trim() : '',
        largeur: j ? j.style.width : '',
        classes: z && z.firstElementChild ? z.firstElementChild.className : ''
    };
});
const fin = (p) => p.evaluate(() => {
    const c = document.querySelector('.defi-carte--fin');
    return c ? { texte: c.textContent.replace(/\s+/g, ' ').trim(),
        prenoms: [...c.querySelectorAll('.defi-prenom')].map(x => x.textContent.trim()),
        ecarts: [...c.querySelectorAll('.defi-marche .defi-pts')].map(x => x.textContent.trim()) } : null;
});
const lancer = (opts, secondes = 10) => s.page.evaluate(async ([cid, o, sec]) => {
    const { lancerLeDefi } = await import('./js/core/espaceProf.js');
    return lancerLeDefi(cid, 'calc-add', sec, 'qcm', o);
}, [classeId, opts, secondes]);
const attendreLaFin = async (p) => {
    await p.waitForSelector('.defi-carte--fin', { timeout: 60000 });
    await dormir(700);
};
const fermerLeTableau = async (p) => {
    await p.click('.defi-carte--fin [data-fermer]').catch(() => {});
    await dormir(300);
};

// ── 3. PREMIER DÉFI AU PROGRÈS : IL POSE LES RECORDS ───────────────────────
titre('AU PROGRÈS — LE PREMIER DÉFI POSE LES RECORDS');
const r1 = await lancer({ classement: 'progres' });
dire('le serveur annonce un défi « au progrès »', /progrès/.test((r1 && r1.dit) || ''), (r1 && r1.dit) || JSON.stringify(r1));
await Promise.all([relire(tom), relire(autre)]);
await tom.waitForSelector('.defi-voile--annonce', { timeout: 15000 }).catch(() => {});
const annonce1 = await tom.evaluate(() => (document.querySelector('.defi-voile--annonce') || {}).textContent || '');
dire('L\'ANNONCE DIT LA RÈGLE AVANT LE DÉPART : « tu poses ton record »',
    /poses ton record/.test(annonce1), `« ${annonce1.replace(/\s+/g, ' ').trim().slice(0, 110)} »`);
await Promise.all([tom, autre].map(p => p.waitForSelector('.defi-reponses .defi-choix', { timeout: 30000 })));
const p1 = await perso(tom);
dire('PENDANT, SA ZONE DIT « TU POSES TON RECORD » — et aucune barre, faute de bout',
    p1.visible && /POSES TON RECORD/.test(p1.texte) && p1.largeur === '', `« ${p1.texte} »`);
const [fT1, fA1] = await Promise.all([jouer(tom, 2), jouer(autre, 3)]);
await Promise.all([attendreLaFin(tom), attendreLaFin(autre)]);
const f1 = await fin(tom);
dire(`À LA FIN (Tom : ${fT1} bonnes) : « ton record est posé : ${fT1} », et AUCUN podium`,
    !!f1 && new RegExp(`record est posé : ?${fT1}`).test(f1.texte) && f1.prenoms.length === 0
    && /pose le record de chacun/.test(f1.texte), f1 ? `« ${f1.texte.slice(0, 150)} »` : 'pas de tableau');
await tom.screenshot({ path: 'tools/tmp/defi-progres-1.png' }).catch(() => {});
await Promise.all([fermerLeTableau(tom), fermerLeTableau(autre)]);
// LE MÊME EXERCICE, LES MÊMES RÉGLAGES, DOUZE SECONDES PLUS TARD : le défi
// d'avant doit être FINI pour devenir un record (voir `recordsPersonnels`).
await dormir(1500);

// ── 4. SECOND DÉFI AU PROGRÈS : ON CLASSE LES ÉCARTS ───────────────────────
titre('AU PROGRÈS — LE SECOND CLASSE LES ÉCARTS');
await lancer({ classement: 'progres' });
await Promise.all([relire(tom), relire(autre)]);
await tom.waitForSelector('.defi-voile--annonce', { timeout: 15000 }).catch(() => {});
const annonce2 = await tom.evaluate(() => (document.querySelector('.defi-voile--annonce') || {}).textContent || '');
dire(`L'ANNONCE RAPPELLE SON RECORD À LUI : ${fT1}`,
    new RegExp(`record est à ${fT1}\\b`).test(annonce2.replace(/\s+/g, ' ')),
    `« ${annonce2.replace(/\s+/g, ' ').trim().slice(0, 110)} »`);
await Promise.all([tom, autre].map(p => p.waitForSelector('.defi-reponses .defi-choix', { timeout: 30000 })));
const avant = await perso(tom);
dire(`LA BARRE PART DE ZÉRO VERS SON RECORD (0 / ${fT1})`,
    avant.visible && new RegExp(`0 / ${fT1}`).test(avant.texte) && parseFloat(avant.largeur) === 0,
    `« ${avant.texte} », jauge ${avant.largeur}`);
await jouer(tom, 1);
const apres1 = await perso(tom);
dire('ELLE MONTE À LA RÉPONSE — une demi-seconde après le clic, sans attendre le battement',
    parseFloat(apres1.largeur) > 0, `jauge ${avant.largeur} → ${apres1.largeur}`);
const [fT2] = await Promise.all([jouer(tom, 4).then(n => n + 1), jouer(autre, fA1)]);
const battu = await perso(tom);
dire('ET DIT « RECORD BATTU » DÈS QU\'IL L\'EST, avec l\'écart',
    /RECORD BATTU : \+\d/.test(battu.texte) && / defi-perso--battu/.test(battu.classes), `« ${battu.texte} »`);
await tom.screenshot({ path: 'tools/tmp/defi-progres-pendant.png' }).catch(() => {});
await Promise.all([attendreLaFin(tom), attendreLaFin(autre)]);
const f2 = await fin(tom);
const f2a = await fin(autre);
const ecart = fT2 - fT1;
dire(`TOM (${fT1} → ${fT2}) LIT SON ÉCART EN GRAND : +${ecart}`,
    !!f2 && f2.texte.includes(`+${ecart}`) && f2.texte.includes(`Ton record : ${fT1} → aujourd'hui ${fT2}`),
    f2 ? `« ${f2.texte.slice(0, 160)} »` : 'pas de tableau');
dire('LE PODIUM EST CELUI DES PROGRÈS : une seule marche, la sienne, et son écart',
    !!f2 && f2.prenoms.length === 1 && f2.ecarts[0] === `+${ecart}`, f2 ? JSON.stringify([f2.prenoms, f2.ecarts]) : '');
dire(`L'AUTRE, RESTÉ À ${fA1}, LIT « +0 » ET « RECORD ÉGALÉ » — et ne monte pas sur le podium`,
    !!f2a && f2a.texte.includes('+0') && /Record égalé/.test(f2a.texte)
    && f2a.prenoms.length === 1, f2a ? `« ${f2a.texte.slice(0, 150)} »` : 'pas de tableau');
await tom.screenshot({ path: 'tools/tmp/defi-progres-2.png' }).catch(() => {});
// LE PROFESSEUR : sa liste arrive au battement du direct.
await dormir(11000);
const prof2 = await s.page.evaluate(() => ({
    entete: [...document.querySelectorAll('.ec-defi-ens')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
    lignes: [...document.querySelectorAll('.ec-defi-classement li')].map(x => x.textContent.replace(/\s+/g, ' ').trim())
}));
dire('LE PROFESSEUR LIT LA MÊME CHOSE : l\'écart, puis « avant → après »',
    prof2.entete.some(t => /Au progrès/.test(t))
    && (prof2.lignes[0] || '').includes(`+${ecart}`) && (prof2.lignes[0] || '').includes(`${fT1} → ${fT2}`),
    JSON.stringify(prof2.lignes));
await s.photo('.ec-pilote', 'tools/tmp/defi-progres-prof.png').catch(() => {});
await Promise.all([fermerLeTableau(tom), fermerLeTableau(autre)]);

// ── 5. LES PALIERS, LANCÉS PAR LES BOUTONS DU PROFESSEUR ───────────────────
titre('AUX PALIERS — LANCÉ PAR SES BOUTONS, OR À 10');
await s.page.selectOption('[data-defi-exo]', 'calc-add');
await s.page.selectOption('[data-defi-duree]', '30');
await s.page.selectOption('[data-defi-ensemble]', 'paliers');
await dormir(200);
await s.page.selectOption('[data-defi-or]', '10');
await s.cliquer('[data-defi-go]', 'le bouton « Lancer »');
await dormir(1200);
await Promise.all([relire(tom), relire(autre)]);
await tom.waitForSelector('.defi-voile--annonce', { timeout: 15000 }).catch(() => {});
const annonce3 = (await tom.evaluate(() => (document.querySelector('.defi-voile--annonce') || {}).textContent || ''))
    .replace(/\s+/g, ' ');
dire('L\'ANNONCE DIT LES TROIS SEUILS : 4, 7, 10 — et « pas de classement »',
    /Pas de classement/.test(annonce3) && /🥉 4 · 🥈 7 · 🥇 10/.test(annonce3), `« ${annonce3.trim().slice(0, 130)} »`);
await Promise.all([tom, autre].map(p => p.waitForSelector('.defi-reponses .defi-choix', { timeout: 30000 })));
// ON COUPE LE BATTEMENT DE TOM, et l'on regarde si sa barre monte quand même.
// C'est la promesse : pendant qu'on joue, ces deux modes ne demandent rien.
let coupees = 0;
await tom.route('**/api/**', (route) => { coupees++; route.abort(); });
const pal0 = await perso(tom);
await jouer(tom, 4);
// ET L'ON ATTEND QU'UN BATTEMENT TOMBE DANS LE VIDE. La première écriture
// coupait trois secondes : aucun battement n'y passait (il bat toutes les
// dix), la coupure ne coupait rien, et l'exigence passait au vert sur un
// serveur parfaitement joignable.
await dormir(11000);
const pal4 = await perso(tom);
dire('SERVEUR COUPÉ, LA BARRE MONTE QUAND MÊME et prend le bronze à 4',
    pal0.visible && parseFloat(pal4.largeur) > parseFloat(pal0.largeur || '0')
    && / defi-perso--bronze/.test(pal4.classes) && /encore 3 pour 🥈/.test(pal4.texte),
    `jauge ${pal0.largeur} → ${pal4.largeur}, « ${pal4.texte} »`);
await jouer(tom, 3);
const pal7 = await perso(tom);
dire('PUIS L\'ARGENT À 7, et dit ce qui manque pour l\'or',
    / defi-perso--argent/.test(pal7.classes) && /encore 3 pour 🥇/.test(pal7.texte), `« ${pal7.texte} »`);
await tom.screenshot({ path: 'tools/tmp/defi-paliers-pendant.png' }).catch(() => {});
await tom.unroute('**/api/**');
await jouer(autre, 2);
await Promise.all([attendreLaFin(tom), attendreLaFin(autre)]);
const f3 = await fin(tom);
const f3a = await fin(autre);
dire('TOM REÇOIT L\'ARGENT, et lit ce qui manquait pour l\'or',
    !!f3 && /ARGENT/.test(f3.texte) && /manquait 3 points pour l'or/.test(f3.texte),
    f3 ? `« ${f3.texte.slice(0, 150)} »` : 'pas de tableau');
dire('LA CLASSE SE LIT EN MÉDAILLES : 🥇 0 · 🥈 1 · 🥉 0, sur 2 participants',
    !!f3 && /🥇 0\s*🥈 1\s*🥉 0/.test(f3.texte) && /sur 2 participants/.test(f3.texte), f3 ? `« ${f3.texte.slice(-90)} »` : '');
const prenomDeLAutre = (autreBillet && autreBillet.prenom) || '';
dire('AUCUN PRÉNOM À L\'ÉCRAN, aucun podium, aucune place',
    !!f3 && f3.prenoms.length === 0 && !/\bsur \d+ —|n° ?\d/.test(f3.texte)
    && (!prenomDeLAutre || !f3.texte.includes(prenomDeLAutre)),
    prenomDeLAutre ? `« ${prenomDeLAutre} » cherché, absent` : 'prénom de l\'autre inconnu de la sonde');
dire('L\'AUTRE, À 2, N\'A PAS DE MÉDAILLE — et lit qu\'il manquait 2 points pour le bronze',
    !!f3a && /PAS ENCORE DE MÉDAILLE/.test(f3a.texte) && /manquait 2 points pour le bronze/.test(f3a.texte),
    f3a ? `« ${f3a.texte.slice(0, 130)} »` : 'pas de tableau');
await tom.screenshot({ path: 'tools/tmp/defi-paliers-fin.png' }).catch(() => {});
await autre.screenshot({ path: 'tools/tmp/defi-paliers-fin-sans.png' }).catch(() => {});
await dormir(11000);
const prof3 = await s.page.evaluate(() => ({
    entete: [...document.querySelectorAll('.ec-defi-ens')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
    lignes: [...document.querySelectorAll('.ec-defi-classement li')].map(x => x.textContent.replace(/\s+/g, ' ').trim())
}));
dire('LE PROFESSEUR, LUI, GARDE SA LISTE : les seuils, le compte, et la médaille devant le prénom',
    prof3.entete.some(t => /🥉 4 · 🥈 7 · 🥇 10/.test(t) && /1 en argent/.test(t))
    && /^🥈/.test(prof3.lignes[0] || ''), JSON.stringify([prof3.entete, prof3.lignes]));
await s.photo('.ec-pilote', 'tools/tmp/defi-paliers-prof.png').catch(() => {});
dire('la coupure a bien eu lieu (sinon la mesure « serveur coupé » ne mesurait rien)', coupees > 0, `${coupees} requête(s) coupée(s)`);

// ── 6. LE VERDICT ─────────────────────────────────────────────────────────
titre('LE VERDICT');
dire('aucune erreur de page ni fenêtre native, chez le professeur comme chez les élèves',
    s.erreurs.length === 0 && s.fenetresNatives.length === 0 && erreursEleves.length === 0,
    [...s.erreurs, ...s.fenetresNatives, ...erreursEleves].join(' | '));
await s.fermer();
console.log(ratés ? `\n\x1b[31m${ratés} exigence(s) manquée(s).\x1b[0m` : '\n\x1b[32mLE DÉFI SE CLASSE AUTREMENT, ET SANS LE SERVEUR PENDANT QU\'ON JOUE.\x1b[0m');
process.exit(ratés ? 1 : 0);
