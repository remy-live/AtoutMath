// LE LIEN AVEC LES VINGT-NEUF AUTRES — le battement d'un jeu de classe.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « Fais tout ». Les quatre jeux de classe se jouaient dans un seul
// navigateur, contre des pions de l'ordinateur. Ce fichier est le fil qui les
// relie : il pose où j'en suis, il réclame ce que je prends, et il rend le
// monde des autres.
//
// ── POURQUOI UN BATTEMENT À PART, ET PAS CELUI DE LA SÉANCE ───────────────
//
// Le battement de séance passe toutes les DIX secondes et porte bien d'autres
// choses — les mots du professeur, le verrou, le défi. Un jeu où l'on se voit
// toutes les dix secondes n'est pas un jeu : on jouerait contre des fantômes.
// On ouvre donc un second fil, à la SECONDE, et seulement pendant la partie.
//
// MESURÉ AVANT DE L'ÉCRIRE (`tools/plateauEnTempsReel.mjs`) : trente ardoises
// à une requête par seconde sur cette route, 30 requêtes/s tenues, médiane
// 28 ms, aucun verrou. À quatre par seconde, 120 requêtes/s tiennent aussi.
//
// ── CE QU'IL NE FAIT PAS ──────────────────────────────────────────────────
//
// Il ne connaît aucune règle. Il ne sait pas ce qu'est une prise, ni ce qu'elle
// vaut : il transporte. Les règles vivent dans `core/plateau.js` et
// `core/consignes.js`, qui sont purs ; le serveur, lui, n'arbitre QUE
// l'unicité — qui est arrivé le premier.

import { apiEleve } from './sync.js';

/** Le rythme ordinaire du battement, en millisecondes. */
const PAS_MS = 1000;

/**
 * OUVRE LE FIL D'UNE PARTIE.
 *
 * @param {object} o
 * @param {(monde:object) => void} o.surLeMonde appelé à chaque réponse
 * @param {() => object} o.monEtat rend `{x, y, nombre, points}` — appelé juste
 *   avant chaque envoi, pour que la position partie soit la DERNIÈRE connue et
 *   non celle d'il y a une seconde.
 * @param {number|(() => number)} [o.pasMs] le rythme, ou de quoi le dire à
 *   chaque tour : la course de karts bat vite aux feux (elle règle son horloge
 *   sur celle du serveur) et lentement ensuite — voir `PAS_EN_COURSE_MS`.
 */
/**
 * DE COMBIEN L'HORLOGE DU SERVEUR AVANCE SUR CELLE D'ICI, en millisecondes.
 *
 * La question est partie à `parti`, la réponse est revenue à `revenu`, et le
 * serveur y a écrit son heure quelque part entre les deux : on suppose que
 * c'était AU MILIEU. L'erreur est au plus la moitié de l'aller-retour — une
 * vingtaine de millisecondes sur le réseau d'un collège, contre une seconde
 * entière quand on compare des heures arrondies à la seconde.
 */
export function ecartDHorloge(parti, revenu, msServeur) {
    return { ecart: msServeur - (parti + revenu) / 2, allerRetour: revenu - parti };
}

/**
 * ON GARDE LA MESURE DU PLUS COURT ALLER-RETOUR : c'est la plus sûre, et un
 * battement qui a traîné dans le réseau ne doit pas déplacer l'heure qu'on
 * tenait d'un battement rapide.
 */
export function meilleurEcart(ancien, neuf) {
    return !ancien || neuf.allerRetour < ancien.allerRetour ? neuf : ancien;
}

/** Le rythme des positions par le relais, en millisecondes : dix par seconde. */
const PAS_RELAIS_MS = 100;
/** Au-delà, une position venue du relais est plus vieille que celle d'OVH. */
const RELAIS_FRAIS_MS = 1500;
/** Combien de fois on retente le relais avant de laisser OVH seul. */
const RELAIS_ESSAIS = 3;

/**
 * L'ADRESSE DE LA LIGNE VERS LE RELAIS, à partir de ce qu'OVH a délivré.
 * Rien d'élève n'y figure : la salle et la clé sont des empreintes, et
 * l'adresse de l'API est celle du site (voir `api/lib/relais.php`).
 */
export function adresseDeLaSalle(cle) {
    if (!cle || !/^wss:\/\/[a-z0-9.-]+\.workers\.dev$/.test(String(cle.adresse || ''))) return '';
    return `${cle.adresse}/?salle=${encodeURIComponent(cle.salle || '')}`
        + `&jeton=${encodeURIComponent(cle.jeton || '')}&api=${encodeURIComponent(cle.api || '')}`;
}

/**
 * LES POSITIONS D'OVH, CORRIGÉES PAR CELLES DU RELAIS QUAND ELLES SONT PLUS
 * FRAÎCHES. Sans cela, chaque battement d'OVH ramènerait les ronds une
 * seconde en arrière — ils avanceraient dix fois par seconde par le relais,
 * puis sauteraient en arrière une fois par seconde. C'est le défaut qu'on
 * verrait le premier, et il se verrait sur trente ronds à la fois.
 */
export function corrigerParLeRelais(pions, frais, maintenant = Date.now()) {
    if (!Array.isArray(pions)) return pions;
    return pions.map((p) => {
        const f = p && frais.get(String(p.id));
        if (!f || maintenant - f.t > RELAIS_FRAIS_MS) return p;
        return { ...p, x: f.x, y: f.y, nombre: f.nombre };
    });
}

export function ouvrirLeLien(o) {
    let vivant = true;
    let enVol = false;
    let minuteur = null;
    // LA FILE DES PRISES. On en envoie UNE par requête : le serveur n'en
    // arbitre qu'une à la fois, et c'est très bien — deux prises dans la même
    // seconde, c'est déjà beaucoup pour un élève.
    const aReclamer = [];
    // CE QUI EST FIGÉ PAR LE SERVEUR, à demander au prochain envoi.
    let figePour = 0;
    // L'ÉCART D'HORLOGE AVEC LE SERVEUR, affiné à chaque battement.
    let horloge = null;
    // LA RÉPONSE À LA QUESTION ÉCLAIR DU PROFESSEUR, qui attend son envoi.
    let reponseEclair = null;

    // ── LE RELAIS CLOUDFLARE, QUAND OVH EN DONNE LA CLÉ ───────────────────
    //
    // RÉMY a mesuré les deux le 16 décembre : OVH répond en 46 à 120 ms, avec
    // des pointes à près d'une seconde ; le relais en 28 ms, 40 au pire. Les
    // POSITIONS passent donc par le relais, dix fois par seconde, et TOUT LE
    // RESTE continue de passer par OVH à la seconde : les prises, les scores,
    // le gel, l'heure. Si le relais ne répond pas, on ne perd que la fluidité.
    let relais = null;          // la ligne ouverte, ou null
    let relaisEssais = 0;
    let relaisCle = null;
    const placeVersId = new Map();
    const frais = new Map();    // id → { x, y, nombre, t }
    let aPeindre = new Map();
    let peinture = null;
    let dernierEnvoiRelais = { x: NaN, y: NaN, nombre: NaN, t: 0 };

    const ouvrirLeRelais = () => {
        if (!vivant || relais || !relaisCle || relaisEssais >= RELAIS_ESSAIS) return;
        if (typeof WebSocket !== 'function') return;
        const adresse = adresseDeLaSalle(relaisCle);
        if (!adresse) return;
        relaisEssais++;
        let ws;
        try { ws = new WebSocket(adresse); } catch (e) { return; }
        ws.onopen = () => { relais = ws; relaisEssais = 0; };
        ws.onmessage = (ev) => {
            let r;
            try { r = JSON.parse(ev.data); } catch (e) { return; }
            const id = r && placeVersId.get(String(r.de));
            const m = r && r.m;
            if (!id || !m) return;
            const p = { id, x: Number(m.x) || 0, y: Number(m.y) || 0,
                        nombre: Math.round(Number(m.n) || 0), t: Date.now() };
            frais.set(id, p);
            aPeindre.set(id, p);
            // ON PEINT PAR PAQUETS, vingt fois par seconde au plus : trente
            // tablettes à dix positions par seconde, c'est trois cents
            // messages, et l'écran n'a pas à se redessiner trois cents fois.
            if (!peinture && o.surDesPositions) {
                peinture = setTimeout(() => {
                    peinture = null;
                    const liste = [...aPeindre.values()];
                    aPeindre = new Map();
                    if (vivant && liste.length) o.surDesPositions(liste);
                }, 50);
            }
        };
        ws.onclose = () => {
            if (relais === ws) relais = null;
            // ON RETENTE, MAIS PAS SANS FIN : au troisième échec, OVH reste
            // seul, comme avant, et personne ne s'en aperçoit.
            if (vivant) setTimeout(ouvrirLeRelais, 3000);
        };
        ws.onerror = () => { /* onclose suit, et décide */ };
    };

    const envoyerParLeRelais = () => {
        if (!relais || relais.readyState !== 1 || !o.monEtat) return;
        const e = o.monEtat() || {};
        const x = Math.round((Number(e.x) || 0) * 1000) / 1000;
        const y = Math.round((Number(e.y) || 0) * 1000) / 1000;
        const nombre = Math.round(Number(e.nombre) || 0);
        const d = dernierEnvoiRelais;
        // ON NE RÉPÈTE PAS UNE POSITION QUI N'A PAS CHANGÉ, sauf une fois par
        // seconde : c'est ce qui garde l'offre gratuite de Cloudflare loin de
        // ses limites — un élève qui réfléchit ne bouge pas.
        if (x === d.x && y === d.y && nombre === d.nombre && Date.now() - d.t < 1000) return;
        try { relais.send(JSON.stringify({ x, y, n: nombre })); } catch (err) { return; }
        dernierEnvoiRelais = { x, y, nombre, t: Date.now() };
    };
    const minuteurRelais = setInterval(() => { if (vivant) envoyerParLeRelais(); }, PAS_RELAIS_MS);

    const envoyer = async () => {
        if (!vivant || enVol) return;
        enVol = true;
        try {
            const etat = o.monEtat ? (o.monEtat() || {}) : {};
            const corps = {
                x: Number(etat.x) || 0,
                y: Number(etat.y) || 0,
                nombre: Math.round(Number(etat.nombre) || 0),
                points: Math.max(0, Math.round(Number(etat.points) || 0)),
                // LE MALUS CUMULÉ DEPUIS LE DÉBUT, et non l'erreur du moment :
                // le serveur garde le plus grand des deux, donc un battement
                // perdu dans le réseau n'efface pas la punition. Une pénalité
                // envoyée « en différence » disparaîtrait avec la requête.
                malus: Math.max(0, Math.round(Number(etat.malus) || 0))
            };
            // LE TEMPS D'ARRIVÉE DE LA COURSE DE KARTS, en millièmes de
            // seconde. Il ne part que s'il existe : le plateau n'en a pas, et
            // sa route est appelée chaque seconde par trente ardoises.
            if (Number(etat.temps) > 0) corps.temps = Math.round(Number(etat.temps));
            // DE QUELLE PARTIE ON PARLE. Une arrivée peut repartir après la
            // fin de la course ; si le professeur en a relancé une entre-temps,
            // le serveur doit pouvoir reconnaître que ce temps n'est pas à elle.
            if (Number(etat.debut) > 0) corps.debut = Math.round(Number(etat.debut));
            if (figePour > 0) { corps.figePour = figePour; figePour = 0; }
            // ON SORT LA PRISE DE LA FILE AVANT L'ENVOI, et on la remet en cas
            // de panne réseau : une prise perdue en silence, c'est un élève qui
            // a ramassé un nombre et ne marque rien, sans savoir pourquoi.
            const prise = aReclamer.shift() || null;
            if (prise) corps.prise = prise;
            // ET LA RÉPONSE ÉCLAIR, sortie et remise de la même façon : un
            // élève qui a répondu juste ne doit pas perdre son point dans un
            // battement tombé.
            const eclair = reponseEclair;
            reponseEclair = null;
            if (eclair) corps.eclair = eclair;
            try {
                const parti = Date.now();
                const r = await apiEleve('/jeu', corps);
                // L'ÉCART D'HORLOGE VOYAGE AVEC LE MONDE : qui en a besoin (la
                // course, pour passer au vert avec les autres) le lit là.
                if (r && Number(r.ms) > 0) {
                    horloge = meilleurEcart(horloge, ecartDHorloge(parti, Date.now(), Number(r.ms)));
                    r.ecartMs = horloge.ecart;
                }
                if (r && Array.isArray(r.pions)) {
                    for (const p of r.pions) if (p && p.r) placeVersId.set(String(p.r), String(p.id));
                    if (frais.size) r.pions = corrigerParLeRelais(r.pions, frais);
                }
                if (r && r.relais && !relaisCle) {
                    relaisCle = r.relais;
                    ouvrirLeRelais();
                }
                if (o.surLeMonde) o.surLeMonde(r || {});
            } catch (e) {
                if (prise) aReclamer.unshift(prise);
                if (eclair && !reponseEclair) reponseEclair = eclair;
            }
        } finally {
            enVol = false;
        }
    };

    // UN SEUL MINUTEUR, QUI DÉCIDE À CHAQUE TOUR — et non deux qu'on allume et
    // qu'on éteint : c'est la leçon du battement de séance, où deux minuteurs
    // s'étaient dédoublés au premier aller-retour d'onglet.
    let dernier = 0;
    minuteur = setInterval(() => {
        if (!vivant) return;
        const pas = typeof o.pasMs === 'function' ? o.pasMs() : o.pasMs;
        if (Date.now() - dernier < (Number(pas) > 0 ? Number(pas) : PAS_MS)) return;
        dernier = Date.now();
        envoyer();
    }, 120);
    envoyer();

    return {
        /**
         * RÉCLAME UNE PRISE, ET TOUT DE SUITE.
         *
         * ON NE L'ATTEND PAS LE PROCHAIN BATTEMENT : à trente joueurs, une
         * seconde d'attente, c'est le temps qu'il faut à quelqu'un d'autre pour
         * prendre le même nombre. Le `quoi` doit être le MÊME pour les trente —
         * il se calcule depuis la graine, jamais au hasard.
         */
        reclamer(quoi, equipe, points) {
            if (!vivant) return;
            aReclamer.push({ quoi: String(quoi), equipe, points });
            dernier = Date.now();
            envoyer();
        },
        /**
         * ENVOIE MAINTENANT, sans attendre le prochain tour — pour ce qui ne
         * doit pas traîner : une arrivée. Si un envoi est déjà en vol, celui-ci
         * part au tour suivant du minuteur (cent vingt millièmes), et non au
         * prochain battement.
         */
        pousser() {
            if (!vivant) return;
            dernier = enVol ? 0 : Date.now();
            envoyer();
        },
        /**
         * RÉPOND À LA QUESTION ÉCLAIR DU PROFESSEUR, tout de suite. C'est le
         * serveur qui corrige : la bonne réponse ne descend jamais jusqu'ici
         * avant qu'on ait répondu.
         */
        repondreEclair(id, reponse) {
            if (!vivant) return;
            reponseEclair = { id: String(id), reponse: String(reponse) };
            dernier = enVol ? 0 : Date.now();
            envoyer();
        },
        /** Demande au serveur de me figer — une punition qui survit au rechargement. */
        figer(secondes) {
            figePour = Math.max(figePour, Math.round(secondes) || 0);
        },
        /** Combien de prises attendent encore leur tour. */
        enAttente: () => aReclamer.length,
        /** Les positions passent-elles par le relais en ce moment ? Pour la sonde. */
        parLeRelais: () => !!(relais && relais.readyState === 1),
        fermer() {
            vivant = false;
            if (minuteur) clearInterval(minuteur);
            minuteur = null;
            clearInterval(minuteurRelais);
            if (peinture) clearTimeout(peinture);
            if (relais) { try { relais.close(1000, 'fin'); } catch (e) { /* déjà fermée */ } }
            relais = null;
        }
    };
}
