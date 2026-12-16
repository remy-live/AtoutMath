// LE RELAIS DES JEUX VIFS, SUR CLOUDFLARE — premier essai.
//
// RÉMY : « il n'y a pas moyen d'avoir un serveur hyper réactif qui permettrait
// un vrai jeu en réseau », puis « il faudrait que je puisse tester les deux,
// serveur et cloudflare », et « j'ai pas envie de payer sans tester ».
//
// CE QU'IL FAIT, ET RIEN D'AUTRE : chaque partie est une « salle ». Une tablette
// s'y connecte par une ligne qui reste ouverte (WebSocket), et tout ce qu'elle
// y envoie est aussitôt REDIFFUSÉ aux autres tablettes de la salle — et à elle-
// même, ce qui permet de mesurer l'aller-retour. Le PHP d'OVH, lui, ne peut que
// répondre quand on lui demande : c'est toute la différence.
//
// IL NE GARDE RIEN. Pas de base, pas de journal : un message traverse la salle
// et disparaît. Les comptes, les séances et les notes restent sur le site.
//
// POUR L'ESSAI, LA SALLE N'EST PAS PROTÉGÉE PAR UN LAISSEZ-PASSER : son nom est
// tiré au hasard par la page qui mesure, et rien d'élève n'y passe. Le jour où
// un vrai jeu l'emploiera, le site délivrera un jeton signé et le relais le
// vérifiera — c'est écrit ici pour que personne ne branche un jeu dessus avant.

// UNE SALLE = UN « DURABLE OBJECT » : un seul exemplaire au monde pour un nom
// donné, donc toutes les tablettes d'une partie parlent au même.
export class Salle {
    constructor(state) {
        this.state = state;
    }

    async fetch(request) {
        const paire = new WebSocketPair();
        const [cote_tablette, cote_salle] = Object.values(paire);
        // « HIBERNATION » : la salle peut s'endormir entre deux messages sans
        // couper les lignes, et l'on ne paie que ce qui passe.
        this.state.acceptWebSocket(cote_salle);
        return new Response(null, { status: 101, webSocket: cote_tablette });
    }

    webSocketMessage(ws, message) {
        // UN MESSAGE DE PLUS DE 2 Ko N'EST PAS UNE POSITION : on l'ignore.
        if (typeof message !== 'string' || message.length > 2048) return;
        for (const autre of this.state.getWebSockets()) {
            try { autre.send(message); } catch (e) { /* une tablette partie */ }
        }
    }

    webSocketClose(ws, code) {
        try { ws.close(code, 'fin'); } catch (e) { /* déjà fermée */ }
    }

    webSocketError(ws) {
        try { ws.close(1011, 'erreur'); } catch (e) { /* déjà fermée */ }
    }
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
        if (!/^[a-z0-9-]{6,40}$/.test(salle)) {
            return new Response('Nom de salle invalide.', { status: 400 });
        }
        return env.SALLES.get(env.SALLES.idFromName(salle)).fetch(request);
    }
};
