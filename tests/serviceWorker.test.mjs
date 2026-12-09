// LE SERVICE WORKER NE PARLE QUE DE NOS FICHIERS.
//
// RÉMY, console à l'appui, des dizaines de lignes rouges :
//
//   sw.js:131 Uncaught (in promise) TypeError: Failed to execute 'put' on
//   'Cache': Request scheme 'chrome-extension' is unsupported
//   sw.js:125 Fetch API cannot load https://fonts.gstatic.com/… Refused to
//   connect because it violates the document's Content Security Policy
//   sw.js:136 Uncaught (in promise) Error: hors ligne
//
// AUCUNE DE CES REQUÊTES N'EST LA NÔTRE. L'application ne charge rien d'une
// autre origine — `default-src 'self'` le lui interdit, et la police comme les
// bibliothèques sont servies depuis ./vendor. Ce sont les requêtes d'une
// EXTENSION du navigateur, dans l'onglet ; le worker les interceptait, les
// redemandait, et fabriquait ainsi la violation qu'il signalait : le navigateur
// aurait classé la police en `font-src`, un `fetch()` depuis le worker en fait
// un `connect-src`.
//
// ON EXÉCUTE DONC LE VRAI `sw.js`, pas une relecture de son texte. Un test qui
// cherche « url.origin !== » dans le source ne dirait rien de ce que le worker
// FAIT, et c'est ce qu'on a promis de corriger. On lui fabrique un monde — un
// `self`, un `caches`, un `fetch` — et on le regarde répondre.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = fs.readFileSync(path.join(RACINE, 'sw.js'), 'utf8');

const ORIGINE = 'https://atoutmath.example';

/** Une requête, réduite à ce que le worker lui demande. */
class Req {
    constructor(url, init = {}) {
        this.url = String(url);
        this.method = init.method || 'GET';
        this.mode = init.mode || 'cors';
        this.headers = init.headers || {};
        this.cache = init.cache;
        this.credentials = init.credentials;
    }
}
class Rep {
    constructor(corps, init = {}) {
        this.ok = init.status === undefined ? true : init.status >= 200 && init.status < 300;
        this.status = init.status === undefined ? 200 : init.status;
        this.statusText = init.statusText || '';
        this.corps = corps;
        this.type = init.type || 'basic';
        this.headers = entetes(init.headers || {});
        this.redirected = !!init.redirected;
        // `illisible` : une réponse du cache dont la lecture casse en route.
        this.illisible = !!init.illisible;
        this.lectures = 0;
    }
    clone() { return new Rep(this.corps, { status: this.status, type: this.type }); }
    async arrayBuffer() {
        this.lectures++;
        if (this.illisible) throw new TypeError('lecture coupée');
        return this.corps;
    }
    async text() { return String(await this.arrayBuffer()); }
}

/**
 * DES EN-TÊTES QUI RÉPONDENT À `get`, comme les vrais. Le worker lit le type
 * de la page (`headers.get('content-type')`) ; un objet nu levait une
 * exception que le `catch` rattrapait en servant… la vieille page du cache.
 * L'épreuve tombait pour une raison qui n'existe pas dans un navigateur — la
 * sonde, elle, passait. On garde l'accès direct (`headers['content-type']`)
 * dont les épreuves d'à côté se servent.
 */
function entetes(h) {
    if (typeof h.get === 'function') return h;
    const copie = { ...h };
    Object.defineProperty(copie, 'get', {
        value: (k) => copie[String(k).toLowerCase()] ?? null, enumerable: false
    });
    return copie;
}

/**
 * MONTER LE WORKER dans un monde de poche. `reseau` dit ce que répond le
 * réseau ; `bac` est le contenu du cache ; `putRate` fait échouer l'écriture,
 * pour vérifier qu'un cache qui refuse ne casse pas la réponse.
 */
function monter({ reseau = () => new Rep('ok'), bac = new Map(), putRate = false } = {}) {
    const journal = { puts: [], fetches: [], rejets: [] };
    const self = {
        location: { origin: ORIGINE },
        listeners: {},
        addEventListener(nom, fn) { (self.listeners[nom] ||= []).push(fn); },
        skipWaiting() {}, clients: { claim() {} }
    };
    // LE CACHE RÉSOUT LES ADRESSES RELATIVES, comme le vrai : le worker demande
    // `caches.match('./index.html')`, et c'est bien la page de notre origine
    // qu'il doit trouver. Un bac qui comparerait les chaînes telles quelles
    // aurait déclaré le repli hors ligne cassé alors qu'il marche.
    const clef = (req) => new URL(String(req.url || req), `${ORIGINE}/`).href;
    const caches = {
        open: async () => ({
            put: async (req, rep) => {
                if (putRate) throw new TypeError('put refusé');
                journal.puts.push(clef(req));
                bac.set(clef(req), rep);
            },
            // `match` SUR LE CACHE OUVERT, et pas seulement sur `caches` : le
            // worker puise maintenant dans le cache de SA version, nommément.
            //
            // IL MANQUAIT, ET C'EST UNE LEÇON. Sans lui, l'appel levait une
            // exception que le worker rattrape en repartant au réseau : les
            // épreuves restaient VERTES en mesurant exactement le comportement
            // qu'on venait de remplacer. Une épreuve qui se trompe de monde ne
            // dit rien de celui où vivent les élèves.
            match: async (req) => bac.get(clef(req)) || undefined,
            addAll: async () => {}, keys: async () => []
        }),
        match: async (req) => bac.get(clef(req)) || undefined,
        keys: async () => [], delete: async () => true
    };
    const fetch = async (req) => {
        journal.fetches.push(req);
        const r = reseau(req);
        if (r instanceof Error) throw r;
        return r;
    };
    // eslint-disable-next-line no-new-func
    new Function('self', 'caches', 'fetch', 'Request', 'Response', 'URL', SOURCE)(
        self, caches, fetch, Req, Rep, URL);
    const surFetch = (self.listeners.fetch || [])[0];
    assert.ok(surFetch, 'sw.js n\'écoute plus l\'événement fetch');

    /** Rend `null` si le worker a laissé passer, sinon la promesse rendue. */
    const demander = (url, init) => {
        let rendue = null;
        const ev = { request: new Req(url, init), respondWith: (p) => { rendue = p; } };
        surFetch(ev);
        return rendue;
    };
    return { demander, journal, bac };
}

test('LE WORKER LAISSE PASSER CE QUI N\'EST PAS À NOUS', async () => {
    const { demander, journal } = monter();
    // Les trois cas exacts du journal de Rémy.
    assert.equal(demander('chrome-extension://abcdefg/injecte.js'), null,
        'une requête d\'extension est interceptée : c\'est le « scheme '
        + 'chrome-extension is unsupported » du cache');
    assert.equal(demander('https://fonts.gstatic.com/s/inter/v19/police.woff2'), null,
        'une police d\'une autre origine est redemandée par le worker : c\'est '
        + 'elle qui devient un connect-src et se fait refuser');
    assert.equal(demander('moz-extension://xyz/style.css'), null);
    assert.equal(demander('data:text/plain,bonjour'), null);
    // Et rien de tout cela n'a touché ni au réseau ni au cache.
    assert.deepEqual(journal.fetches, [], 'le worker a redemandé une requête étrangère');
    assert.deepEqual(journal.puts, [], 'le worker a tenté de mettre en cache une requête étrangère');
});

test('LE WORKER S\'OCCUPE BIEN DE NOS FICHIERS, ET PAS DE L\'API', async () => {
    const { demander, journal } = monter();
    // L'API porte des données de classe : périmées, elles sont pires qu'absentes.
    assert.equal(demander(`${ORIGINE}/api/sync.php?classe=3A`), null,
        'l\'API est servie depuis le cache');
    // Un module de l'application, lui, passe par le worker.
    const rendue = demander(`${ORIGINE}/js/core/activities/litteralSaisie.js?v=803`);
    assert.ok(rendue, 'le worker ne répond plus pour nos propres fichiers');
    const rep = await rendue;
    assert.equal(rep.ok, true);
    assert.equal(journal.fetches.length, 1);
    // REVALIDÉ, TOUJOURS : c'est ce qui garantit qu'un poste connecté a le code
    // du jour (voir le commentaire de sw.js).
    assert.equal(journal.fetches[0].cache, 'no-cache');
    assert.equal(journal.puts.length, 1, 'la copie en cache ne se fait plus');
});

test('CE QUI EST DÉJÀ EN CACHE NE REPART PAS AU RÉSEAU', async () => {
    // RÉMY : « pour le site atout-math.fr où je dépose l'archive ça ne recharge
    // pas à chaque fois si ? ». Mesuré dans le journal du serveur d'essai :
    // avant cette correction, rouvrir l'application coûtait 382 requêtes, à
    // CHAQUE ouverture. Après : deux.
    //
    // C'est la raison d'être du cache nommé par version — voir sw.js. Ici on
    // garde la moitié qu'une sonde ne peut pas tenir à chaque commit : qu'un
    // fichier déjà rangé ne redemande RIEN.
    const url = `${ORIGINE}/js/core/state.js`;
    const bac = new Map([[url, new Rep('du code déjà rangé')]]);
    const { demander, journal } = monter({ bac });

    const rep = await demander(url);
    assert.equal(rep.corps, 'du code déjà rangé', 'le cache de la version n\'a pas servi');
    assert.deepEqual(journal.fetches, [],
        'le fichier était en cache et le worker est quand même allé au réseau');
});

// UNE RÉPONSE DU CACHE EST LUE EN ENTIER AVANT D'ÊTRE RENDUE.
//
// MESURÉ le 30 novembre au navigateur (tools/sondeRechargements.mjs) : rendue
// telle quelle, 6 à 9 rechargements sur 40 finissaient sur « L'application n'a
// pas démarré » — la lecture, faite après coup par le navigateur, était coupée
// et plus personne ne pouvait se rabattre sur le réseau. Lue ici, la casse
// devient un rejet que le worker rattrape. Une sonde de deux minutes ne passe
// pas à chaque commit ; ces deux épreuves gardent le geste qui a réparé.
test('UN FICHIER DU CACHE EST LU EN ENTIER AVANT D\'ÊTRE RENDU', async () => {
    const url = `${ORIGINE}/js/core/state.js`;
    const rangee = new Rep('du code déjà rangé', { headers: { 'content-type': 'application/javascript' } });
    const { demander, journal } = monter({ bac: new Map([[url, rangee]]) });

    const rep = await demander(url);
    assert.equal(rangee.lectures, 1, 'la réponse du cache est rendue sans avoir été lue');
    assert.equal(rep.corps, 'du code déjà rangé');
    assert.notEqual(rep, rangee, 'c\'est la promesse de contenu qui est rendue, pas le contenu');
    assert.equal(rep.headers['content-type'], 'application/javascript', 'le type du fichier s\'est perdu');
    assert.deepEqual(journal.fetches, []);
});

test('ET S\'IL NE SE LIT PLUS, ON VA LE CHERCHER AU RÉSEAU', async () => {
    const url = `${ORIGINE}/js/core/state.js`;
    const cassee = new Rep('du code déjà rangé', { illisible: true });
    const { demander, journal } = monter({
        bac: new Map([[url, cassee]]), reseau: () => new Rep('le même, du réseau')
    });

    const rep = await demander(url);
    assert.equal(rep.corps, 'le même, du réseau', 'une lecture coupée a laissé la page sans son fichier');
    assert.equal(journal.fetches.length, 1);
});

test('MAIS LA PAGE, ELLE, VA TOUJOURS AU RÉSEAU', async () => {
    // C'est elle qui tient la mise à jour : en la demandant, le navigateur
    // relit `sw.js` et découvre qu'une version est arrivée. Servie depuis le
    // cache, on obtiendrait un logiciel qui ne se met plus jamais à jour —
    // et aucune requête n'échouerait pour le dire.
    const page = `${ORIGINE}/index.html`;
    const bac = new Map([[page, new Rep('une vieille page')]]);
    const { demander, journal } = monter({ bac, reseau: () => new Rep('la page du jour') });

    const rep = await demander(page, { mode: 'navigate' });
    assert.equal(rep.corps, 'la page du jour', 'la page a été servie depuis le cache');
    assert.equal(journal.fetches.length, 1, 'la page n\'est plus demandée au réseau');
    // ET LA DEMANDE RESTE REVALIDÉE : c'est ce qui empêchait, en 2024, de
    // recevoir une page neuve avec d'anciens modules.
    assert.equal(journal.fetches[0].cache, 'no-cache');
});

test('HORS LIGNE : LE CACHE D\'ABORD, PUIS UNE RÉPONSE — JAMAIS UN REJET', async () => {
    const coupure = () => new Error('réseau coupé');
    // 1. Ce qui est en cache est resservi.
    const bac = new Map([[`${ORIGINE}/css/base.css?v=803`, new Rep('des styles')]]);
    const a = monter({ reseau: coupure, bac });
    assert.equal((await a.demander(`${ORIGINE}/css/base.css?v=803`)).corps, 'des styles');

    // 2. Une navigation retombe sur la page d'accueil mise en cache.
    const bac2 = new Map([[`${ORIGINE}/index.html`, new Rep('la page')]]);
    const b = monter({ reseau: coupure, bac: bac2 });
    const page = await b.demander(`${ORIGINE}/eleve`, { mode: 'navigate' });
    assert.equal(page.corps, 'la page');

    // 3. RIEN NULLE PART : une réponse 504, pas une promesse rejetée. C'est la
    //    ligne « Uncaught (in promise) Error: hors ligne », douze fois dans le
    //    journal de Rémy. Le navigateur signalait déjà l'erreur réseau côté
    //    page ; le rejet n'ajoutait que du rouge.
    const c = monter({ reseau: coupure });
    const vide = await c.demander(`${ORIGINE}/js/introuvable.js`);
    assert.equal(vide.status, 504);
    assert.equal(vide.statusText, 'hors ligne');
});

test('UN CACHE QUI REFUSE D\'ÉCRIRE NE CASSE PAS LA RÉPONSE', async () => {
    // « Cache.put() encountered a network error », vu lui aussi. Rater la
    // COPIE n'est pas rater la réponse : elle est déjà rendue.
    const rejets = [];
    const surRejet = (e) => rejets.push(e);
    process.on('unhandledRejection', surRejet);
    const { demander } = monter({ putRate: true });
    const rep = await demander(`${ORIGINE}/js/app.js?v=803`);
    assert.equal(rep.ok, true, 'la réponse se perd quand le cache refuse');
    await new Promise(r => setTimeout(r, 30));
    process.off('unhandledRejection', surRejet);
    assert.deepEqual(rejets, [], 'une écriture de cache ratée remonte en promesse non traitée');
});

// ── UN WORKER PÉRIMÉ NE SERT PLUS SON CACHE À UNE PAGE NEUVE ─────────────────
//
// RÉMY, le 9 décembre, au téléphone : badge « v1380 », et les réglages de
// Pythagore montraient encore le menu « Niveau » que la v1376 avait remplacé
// par des cases. La page venait du réseau (neuve, donc le badge aussi), les
// modules du cache de l'ANCIEN worker. Mesuré au navigateur, avec un vrai
// dépôt par le rituel (tools/sondeVersionMelee.mjs) :
//     avant : 1re ouverture après le dépôt → catalogue D'AVANT
//     après : 1re ouverture après le dépôt → catalogue neuf
// La sonde prend vingt secondes et touche aux fichiers du dépôt ; ces épreuves
// gardent le geste à chaque commit.

/** Le numéro de ce `sw.js`, lu où le rituel l'écrit. */
const VERSION_DU_WORKER = /\?v=(\d+)/.exec(SOURCE)[1];
const pageDeVersion = (v) => new Rep(
    `<!doctype html><link rel="stylesheet" href="css/base.css?v=${v}"><p>la page</p>`,
    { headers: { 'content-type': 'text/html; charset=UTF-8' } });
const MODULE = `${ORIGINE}/js/data/geometrie.js`;

test('UNE PAGE D\'UNE AUTRE VERSION : LES MODULES VIENNENT DU RÉSEAU', async () => {
    const autre = String(Number(VERSION_DU_WORKER) + 1);
    const bac = new Map([[MODULE, new Rep('le catalogue d\'avant')]]);
    const { demander, journal } = monter({
        bac,
        reseau: (req) => (/index\.html/.test(req.url) ? pageDeVersion(autre) : new Rep('le catalogue neuf'))
    });

    const page = await demander(`${ORIGINE}/index.html`, { mode: 'navigate' });
    assert.match(await page.text(), /la page/, 'la page lue pour son numéro n\'arrive plus entière');
    assert.equal(page.headers.get('content-type'), 'text/html; charset=UTF-8',
        'la page refaite a perdu son type : le navigateur l\'afficherait en texte');

    const mod = await demander(MODULE);
    assert.equal(mod.corps, 'le catalogue neuf',
        'page v' + autre + ', worker v' + VERSION_DU_WORKER + ' : le module d\'avant est servi '
        + 'depuis le cache — c\'est le menu « Niveau » sous un badge neuf');
    assert.equal(journal.fetches.at(-1).cache, 'no-cache', 'le module neuf n\'est pas revalidé');

    // RIEN DE NEUF RANGÉ SOUS L'ANCIEN NOM : ni la page, ni le module.
    assert.deepEqual(journal.puts, [],
        'le worker périmé range des fichiers neufs dans le cache de l\'ancienne version');
    assert.equal(bac.get(MODULE).corps, 'le catalogue d\'avant');
});

test('UNE PAGE DE LA MÊME VERSION : LE CACHE SERT, COMME AVANT', async () => {
    const bac = new Map([[MODULE, new Rep('le catalogue rangé')]]);
    const { demander, journal } = monter({
        bac,
        reseau: (req) => (/index\.html/.test(req.url) ? pageDeVersion(VERSION_DU_WORKER) : new Rep('du réseau'))
    });
    await demander(`${ORIGINE}/index.html`, { mode: 'navigate' });
    const mod = await demander(MODULE);
    assert.equal(mod.corps, 'le catalogue rangé',
        'le worker se croit périmé devant une page de SA version : 382 requêtes à chaque ouverture');
    assert.equal(journal.fetches.length, 1, 'seule la page devait aller au réseau');
});

test('PÉRIMÉ ET HORS LIGNE : LE WORKER REPREND SON CACHE', async () => {
    const autre = String(Number(VERSION_DU_WORKER) + 1);
    let coupe = false;
    const bac = new Map([[MODULE, new Rep('le catalogue d\'avant')]]);
    const { demander } = monter({
        bac,
        reseau: (req) => (coupe ? new Error('réseau coupé')
            : /index\.html/.test(req.url) ? pageDeVersion(autre) : new Rep('neuf'))
    });
    await demander(`${ORIGINE}/index.html`, { mode: 'navigate' });
    coupe = true;
    const mod = await demander(MODULE);
    assert.equal(mod.corps, 'le catalogue d\'avant',
        'périmé et sans réseau, le worker ne rend plus rien de ce qu\'il a');
});
