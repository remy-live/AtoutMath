// LE RELAIS DES JEUX DE CLASSE, SUR CLOUDFLARE.
//
// RÉMY : « il n'y a pas moyen d'avoir un serveur hyper réactif qui permettrait
// un vrai jeu en réseau », puis « il faudrait que je puisse tester les deux,
// serveur et cloudflare ». MESURÉ PAR LUI le 16 décembre, d'un poste du
// collège, 25 tablettes simulées : OVH médiane 46 à 120 ms, une réponse sur
// vingt au-delà de 946 ms ; ce relais médiane 28 ms, 40 ms au pire, à 20
// échanges par seconde, rien de perdu. Il a dit « oui ».
//
// CE QU'IL FAIT, ET RIEN D'AUTRE : chaque partie est une « salle ». Une tablette
// s'y connecte par une ligne qui reste ouverte (WebSocket), et ce qu'elle y
// envoie est aussitôt REDIFFUSÉ aux autres tablettes de la salle. Le PHP
// d'OVH, lui, ne peut que répondre quand on lui demande : c'est toute la
// différence.
//
// IL NE GARDE RIEN ET NE SAIT RIEN. Pas de base, pas de journal. Il ne voit ni
// prénom, ni identifiant, ni note : une salle au nom tiré d'une empreinte, une
// « place » de huit signes qui change à chaque partie, des coordonnées. Qui a
// pris quel nombre, et les scores, restent arbitrés par OVH (api/lib/relais.php).
//
// ── QUI ENTRE ─────────────────────────────────────────────────────────────
//
// UNE SALLE DE PARTIE (`p-…`) EXIGE UNE CLÉ, délivrée par le site à l'élève de
// la classe qui joue. Le relais ne sait pas la vérifier seul — il faudrait
// partager un secret, donc un réglage de plus des deux côtés — : il demande au
// site qui l'a délivrée, une fois par tablette. Et il ne demande qu'aux sites
// de la liste `SITES` (wrangler.toml) : sans elle, n'importe qui monterait son
// propre « vérificateur » qui dirait oui à tout.
//
// LA PLACE EST TAMPONNÉE PAR LE RELAIS, jamais lue dans le message : une
// tablette ne peut pas faire bouger le rond d'une autre.
//
// UNE SALLE D'ESSAI (`essai-…`) n'a pas de clé : c'est l'essai de charge du
// professeur, et rien d'élève n'y passe. Elle renvoie aussi chaque message à
// celui qui l'a envoyé — c'est ce qui mesure l'aller-retour.

/** Au-delà, ce n'est plus une classe. */
const TABLETTES_PAR_SALLE = 45;
/** Une position, c'est une trentaine de signes ; on laisse de la marge, pas plus. */
const TAILLE_MAXI = 512;

// UNE SALLE = UN « DURABLE OBJECT » : un seul exemplaire au monde pour un nom
// donné, donc toutes les tablettes d'une partie parlent au même.
export class Salle {
    constructor(state) {
        this.state = state;
    }

    async fetch(request) {
        if (this.state.getWebSockets().length >= TABLETTES_PAR_SALLE) {
            return new Response('Salle pleine.', { status: 429 });
        }
        const place = request.headers.get('X-Place') || '';
        const paire = new WebSocketPair();
        const [cote_tablette, cote_salle] = Object.values(paire);
        // « HIBERNATION » : la salle peut s'endormir entre deux messages sans
        // couper les lignes, et l'on ne paie que ce qui passe. La place est
        // rangée AVEC la ligne, pour survivre au sommeil.
        this.state.acceptWebSocket(cote_salle);
        cote_salle.serializeAttachment({ place });
        return new Response(null, { status: 101, webSocket: cote_tablette });
    }

    webSocketMessage(ws, message) {
        if (typeof message !== 'string' || message.length > TAILLE_MAXI) return;
        const { place } = ws.deserializeAttachment() || {};
        if (!place) {
            // SALLE D'ESSAI : on renvoie tel quel, à tous, l'envoyeur compris.
            for (const autre of this.state.getWebSockets()) {
                try { autre.send(message); } catch (e) { /* une tablette partie */ }
            }
            return;
        }
        // SALLE DE PARTIE : on n'accepte qu'un objet, et c'est le relais qui
        // dit de qui il vient.
        let corps;
        try { corps = JSON.parse(message); } catch (e) { return; }
        if (!corps || typeof corps !== 'object' || Array.isArray(corps)) return;
        const envoi = JSON.stringify({ de: place, m: corps });
        for (const autre of this.state.getWebSockets()) {
            if (autre === ws) continue;
            try { autre.send(envoi); } catch (e) { /* une tablette partie */ }
        }
    }

    webSocketClose(ws, code) {
        try { ws.close(code, 'fin'); } catch (e) { /* déjà fermée */ }
    }

    webSocketError(ws) {
        try { ws.close(1011, 'erreur'); } catch (e) { /* déjà fermée */ }
    }
}

/**
 * LES CLÉS DÉJÀ VÉRIFIÉES, le temps de cette instance : une tablette qui perd
 * le réseau et revient ne fait pas rappeler le site. Une clé expire avec sa
 * partie ; on ne la garde pas au-delà.
 */
const dejaVues = new Map();

/** Le site qui a délivré la clé est-il dans la liste ? Rend l'adresse de son API, ou ''. */
export function apiAutorisee(api, sites) {
    let u;
    try { u = new URL(api); } catch (e) { return ''; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    const liste = String(sites || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
    if (!liste.includes(u.origin)) return '';
    return u.origin + u.pathname.replace(/\/$/, '');
}

async function verifierLaCle(api, jeton, salle) {
    const deja = dejaVues.get(jeton);
    if (deja && deja.expire * 1000 > Date.now()) return deja.salle === salle ? deja : null;
    let r;
    try {
        const reponse = await fetch(`${api}/relais/verifier?jeton=${encodeURIComponent(jeton)}`, {
            headers: { accept: 'application/json' }
        });
        if (!reponse.ok) return null;
        r = await reponse.json();
    } catch (e) {
        return null;
    }
    if (!r || r.ok !== true || r.salle !== salle || !/^[0-9a-f]{8}$/.test(r.place || '')) return null;
    if (dejaVues.size > 5000) dejaVues.clear();
    dejaVues.set(jeton, r);
    return r;
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        // UNE VISITE ORDINAIRE (navigateur, pas WebSocket) dit simplement que le
        // relais est en service — c'est ce qu'on ouvre pour vérifier le dépôt.
        if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') {
            return new Response('Relais AtoutMath : en service.\n', {
                headers: { 'content-type': 'text/plain; charset=utf-8' }
            });
        }
        const salle = url.searchParams.get('salle') || '';
        const vers = (place) => {
            const h = new Headers(request.headers);
            h.set('X-Place', place);
            return env.SALLES.get(env.SALLES.idFromName(salle)).fetch(new Request(request, { headers: h }));
        };
        if (/^essai-[a-z0-9]{6,34}$/.test(salle)) return vers('');
        if (!/^p-[0-9a-f]{24}$/.test(salle)) {
            return new Response('Nom de salle invalide.', { status: 400 });
        }
        const api = apiAutorisee(url.searchParams.get('api') || '', env.SITES);
        const jeton = url.searchParams.get('jeton') || '';
        if (!api || !jeton || jeton.length > 200) {
            return new Response('Clé de partie absente.', { status: 403 });
        }
        const r = await verifierLaCle(api, jeton, salle);
        if (!r) return new Response('Clé de partie refusée.', { status: 403 });
        return vers(r.place);
    }
};
