// L'ESPACE DE L'ÉLÈVE TEST, DANS UN RANGEMENT À PART (remarque 227).
//
// Rémy : « un élève test par classe, la possibilité de voir ce que voit l'élève
// d'une classe […] ça peut s'ouvrir en popup ou en plein écran », puis « une
// sorte d'écran virtuel qui se met au-dessus et qu'on peut redimensionner ».
//
// LE PIÈGE : une fenêtre, un cadre ou un onglet de la MÊME adresse partagent
// tout le rangement du navigateur — `localStorage`, IndexedDB, le canal entre
// onglets. Un élève qui s'y connecterait écrirait par-dessus la session du
// professeur : son jeton, son profil actif, sa configuration. Rechargé, l'onglet
// du professeur se réveillerait élève.
//
// CE MODULE EST CHARGÉ AVANT TOUS LES AUTRES (premier import d'app.js). Quand
// l'adresse porte `?eleveTest=<classe>`, il préfixe tout ce que la page range :
//   · `localStorage` et `sessionStorage` sont remplacés, pour cette page
//     seulement, par des rangements dont chaque clé porte le préfixe ;
//   · `PREFIXE` est lu par `LocalStore` (IndexedDB) et par le canal du journal.
// L'onglet du professeur ne voit donc jamais ces clés, et l'espace de test ne
// voit jamais les siennes — ni son jeton de professeur, qui en ferait un prof.
//
// ET IL ENTRE PAR LA VRAIE PORTE : identifiant et code passent dans l'adresse
// le temps de la première ouverture (`connecterLEleveTest`), puis en sont
// retirés. Le code est refait par le serveur à chaque demande du professeur.

const params = (() => {
    try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); }
})();
const classe = params.get('eleveTest');

/** Le préfixe de tout ce que range l'espace de test ; '' pour la page normale. */
export const PREFIXE = classe ? `eleveTest-${String(classe).replace(/[^\w-]/g, '').slice(0, 64)}:` : '';
export const enEleveTest = () => !!PREFIXE;

/**
 * UN RANGEMENT QUI PRÉFIXE SES CLÉS, avec la forme d'un `Storage`.
 * Pur : il se construit sur n'importe quel `Storage` (et s'éprouve sous Node).
 */
export function rangementPrefixe(base, prefixe) {
    const cles = () => {
        const out = [];
        for (let i = 0; i < base.length; i++) {
            const k = base.key(i);
            if (k && k.startsWith(prefixe)) out.push(k.slice(prefixe.length));
        }
        return out;
    };
    return {
        getItem: (k) => base.getItem(prefixe + k),
        setItem: (k, v) => base.setItem(prefixe + k, String(v)),
        removeItem: (k) => base.removeItem(prefixe + k),
        clear: () => cles().forEach(k => base.removeItem(prefixe + k)),
        key: (i) => cles()[i] ?? null,
        get length() { return cles().length; }
    };
}

if (PREFIXE && typeof window !== 'undefined') {
    for (const nom of ['localStorage', 'sessionStorage']) {
        try {
            const base = window[nom];
            Object.defineProperty(window, nom, {
                configurable: true, enumerable: true,
                value: rangementPrefixe(base, PREFIXE)
            });
        } catch (e) { /* un navigateur qui refuse : la page reste sur le sien */ }
    }
    // `localforage.clear()` VIDERAIT TOUT LE RANGEMENT, celui du professeur
    // compris : trois gestes l'appellent (repartir de zéro, la visite, le poste
    // d'élève). Ici, il ne vide que les clés de l'élève test.
    const lf = window.localforage;
    if (lf && typeof lf.keys === 'function') {
        lf.clear = async () => {
            const cles = await lf.keys();
            await Promise.all(cles.filter(k => k.startsWith(PREFIXE)).map(k => lf.removeItem(k)));
        };
    }
    window.__ATOUTMATH_PREFIXE = PREFIXE;
    if (document.documentElement) document.documentElement.dataset.eleveTest = '1';
}

/**
 * SE CONNECTER COMME L'ÉLÈVE TEST, par `/login`, si l'adresse porte son billet.
 * Rend `true` quand la page s'est rechargée sur la session neuve.
 */
export async function connecterLEleveTest() {
    if (!PREFIXE) return false;
    const login = params.get('login');
    const code = params.get('code');
    if (!login || !code) return false;
    const { loginEleve } = await import('./sync.js');
    const { adresseApiDeduite } = await import('./portail.js');
    await loginEleve({ apiUrl: adresseApiDeduite(''), login, code });
    // LE CODE QUITTE L'ADRESSE : recharger, partager l'écran ou regarder
    // l'historique ne doit plus le montrer.
    const propre = new URL(location.href);
    propre.searchParams.delete('login');
    propre.searchParams.delete('code');
    location.replace(propre.toString());
    return true;
}
