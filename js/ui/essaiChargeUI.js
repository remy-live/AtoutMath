// L'ESSAI DE CHARGE — ce que l'hébergement tient vraiment, mesuré depuis le poste
// du professeur.
//
// RÉMY : « il n'y a pas moyen d'avoir un serveur hyper réactif qui permettrait
// un vrai jeu en réseau », puis « je peux l'essayer ce matin, mais ovh ne va pas
// me bloquer si il y a trop de requête », et « j'ai pas envie de payer sans
// tester ».
//
// ON SIMULE VINGT-CINQ TABLETTES qui battent ensemble, comme une salle
// informatique pendant un jeu vif, et l'on monte PAR PALIERS : 1, puis 2, puis
// 4, puis 6 battements par seconde et par tablette. Aujourd'hui les jeux battent
// à 1 ; la question est de savoir si l'hébergement suit plus vite.
//
// ET L'ON S'ARRÊTE DE SOI-MÊME au premier signe de gêne — plus de 2 % de
// réponses en erreur, ou des réponses qui traînent au-delà d'une seconde.
// L'hébergeur ne voit donc jamais qu'une classe qui joue deux minutes, jamais
// un martèlement. Le total, palier le plus haut compris, reste de l'ordre de
// quelques milliers de petites requêtes.
//
// UN SEUL NAVIGATEUR NE FAIT PAS VINGT-CINQ TABLETTES, et le relevé le dit :
// sans HTTP/2, un navigateur n'ouvre que six connexions vers un même site, et
// les autres requêtes ATTENDENT chez lui — le temps mesuré grossit alors sans
// que le serveur y soit pour rien. On lit le protocole employé et on l'écrit.

import { showModal, showToast } from './modal.js';
import { jetonProf } from '../core/verrouProf.js';
import { adresseApiDeduite } from '../core/portail.js';

const TABLETTES = 25;
const PALIERS = [1, 2, 4, 6];
const DUREE_PALIER_MS = 15000;
const ERREURS_MAX = 0.02;
const LENT_MS = 1000;

/** La médiane et le 95ᵉ centile d'une liste de durées, en millièmes. */
export function resumeDesDurees(durees) {
    const t = [...durees].sort((a, b) => a - b);
    if (!t.length) return { mediane: 0, p95: 0 };
    const rang = (q) => t[Math.min(t.length - 1, Math.floor(q * (t.length - 1) + 0.5))];
    return { mediane: Math.round(rang(0.5)), p95: Math.round(rang(0.95)) };
}

/**
 * LE RYTHME VRAIMENT TENU PAR CHAQUE TABLETTE, en échanges par seconde.
 *
 * RÉMY A LU « Votre hébergement tient 6 échanges par seconde » le 16 décembre,
 * alors que ses 25 tablettes n'en avaient envoyé que 1 161 en quinze secondes
 * au palier 6 : à peine plus de 3 chacune. Elles attendaient la réponse d'OVH
 * avant de renvoyer, et l'essai ne disait que « aucune erreur ». Une mesure
 * qui ne compare pas ce qu'elle a obtenu à ce qu'elle a demandé dit oui à
 * tout.
 */
export function rythmeTenu(envoyees, tablettes, dureeMs) {
    if (!tablettes || !dureeMs) return 0;
    return Math.round((envoyees / tablettes / (dureeMs / 1000)) * 10) / 10;
}

/** Le verdict du serveur, en une phrase : ce qu'il a tenu SANS ERREUR, et à quel rythme. */
export function verdictDuServeur(tenu, meilleurRythme, tablettes = TABLETTES) {
    if (!tenu) return `Il peine dès 1 échange par seconde avec ${tablettes} tablettes.`;
    if (meilleurRythme < 0.8 * tenu) {
        return `Aucune erreur jusqu'à ${tenu} échanges demandés par seconde, mais chaque tablette `
            + `n'a pu en faire que ${String(meilleurRythme).replace('.', ',')} : les réponses ne revenaient pas assez vite.`;
    }
    return `Votre hébergement tient ${tenu} échange${tenu > 1 ? 's' : ''} par seconde avec ${tablettes} tablettes.`;
}

/** Faut-il s'arrêter après ce palier ? Et pourquoi, en mots. */
export function faut_il_sarreter(p) {
    if (p.envoyees === 0) return 'aucune requête n\'est partie';
    if (p.erreurs / p.envoyees > ERREURS_MAX) {
        return `${p.erreurs} réponses en erreur sur ${p.envoyees}${p.codes ? ` (${p.codes})` : ''}`;
    }
    if (p.p95 > LENT_MS) return `une réponse sur vingt met plus de ${Math.round(p.p95 / 100) / 10} s`;
    return '';
}

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * L'ADRESSE DU RELAIS DÉPOSÉ PAR GITHUB LE 16 DÉCEMBRE. Le champ s'en remplit
 * tout seul : Rémy n'a plus à la recopier. La même que `RELAIS_PAR_DEFAUT`
 * côté serveur (`api/lib/relais.php`), qui la donne aux tablettes.
 */
export const RELAIS_PAR_DEFAUT = 'https://atoutmath-relais.devoddere-remy.workers.dev';

/**
 * LE RELAIS RÉPOND-IL DEPUIS CE POSTE ? Une ligne, cinq messages, le temps
 * d'un aller-retour. C'est la question à poser AVANT un cours : le réseau d'un
 * collège peut bloquer les lignes qui restent ouvertes (WebSocket), et le jeu
 * retombe alors sur OVH — il marche, mais sans la fluidité.
 */
export function relaisRepondIl(adresse, delaiMs = 6000) {
    return new Promise((fin) => {
        let ws;
        const salle = 'essai-' + Math.random().toString(36).slice(2, 12);
        try { ws = new WebSocket(`${adresse}/?salle=${salle}`); } catch (e) { fin({ ok: false }); return; }
        const durees = [];
        let parti = 0;
        const garde = setTimeout(() => { try { ws.close(); } catch (e) { /* */ } fin({ ok: false }); }, delaiMs);
        const envoyer = () => { parti = performance.now(); ws.send(JSON.stringify({ essai: durees.length })); };
        ws.onopen = envoyer;
        ws.onmessage = () => {
            durees.push(performance.now() - parti);
            if (durees.length < 5) { envoyer(); return; }
            clearTimeout(garde);
            ws.close();
            fin({ ok: true, mediane: resumeDesDurees(durees).mediane });
        };
        ws.onerror = () => { clearTimeout(garde); fin({ ok: false }); };
    });
}

/**
 * L'ESPACE D'ESSAIS — un seul endroit pour tout ce qu'on mesure.
 *
 * RÉMY, 16 décembre : « tu devrais me faire un espace pour faire des tests
 * quand tu as besoin de qqch plutôt que des boutons disséminés partout ». Le
 * bouton « 📶 » vivait sur la carte du chat perché, où personne ne le
 * cherchait — Rémy ne l'a pas trouvé. Il s'ouvre maintenant depuis
 * l'engrenage (Préparer → Réglages), et le prochain essai dont j'aurai besoin
 * viendra s'ajouter ICI, avec sa phrase qui dit à quoi il sert.
 */
export function ouvrirLEspaceDEssais() { return ouvrirLEssaiDeCharge(); }

/** Ouvre la fenêtre de l'essai. Rien ne part avant le clic sur « Lancer ». */
export function ouvrirLEssaiDeCharge() {
    const f = showModal('🧪 Espace d\'essais', `
        <p class="ech-dit">Ces essais ne touchent à rien d'élève. Faites-les hors cours,
        depuis un poste branché comme ceux de la salle.</p>
        <!-- RÉMY, 24 décembre : « mets-le dans une zone de debug pour que je
             puisse tester ». -->
        <h4 class="ech-titre">Le mot secret : essayer les 50 pages</h4>
        <p class="ech-dit">Toutes les pages, sans créer de parcours : changer les nombres, y
        cacher votre mot, voir le corrigé. Rien n'est enregistré.</p>
        <div class="ech-boutons">
            <button type="button" class="ech-btn" data-ech-mot-secret>Ouvrir les pages</button>
        </div>
        <h4 class="ech-titre">Le relais répond-il depuis ce poste ?</h4>
        <p class="ech-dit">Cinq secondes. À faire avant un jeu de classe : si le réseau du
        collège bloque le relais, le jeu marche quand même, mais par OVH, moins fluide.</p>
        <p class="ech-verdict" data-ech-verdict-ping></p>
        <div class="ech-boutons">
            <button type="button" class="ech-btn" data-ech-ping>Vérifier le relais</button>
        </div>
        <h4 class="ech-titre">La réactivité du serveur OVH</h4>
        <p class="ech-dit">On simule <b>${TABLETTES} tablettes</b> qui jouent ensemble, et l'on
        monte par paliers : 1, 2, 4 puis 6 échanges par seconde et par tablette (les
        jeux de classe en font 1 par OVH). Environ une minute.</p>
        <p class="ech-dit">L'essai <b>s'arrête de lui-même</b> au premier signe de gêne : il ne
        ressemble jamais qu'à une classe qui joue.</p>
        <div class="ech-tableau" data-ech-tableau></div>
        <p class="ech-verdict" data-ech-verdict></p>
        <div class="ech-boutons">
            <button type="button" class="ech-btn" data-ech-lancer>Lancer l'essai</button>
        </div>
        <!-- LE MÊME ESSAI VERS LE RELAIS CLOUDFLARE. Rémy : « il faudrait que je
             puisse tester les deux, serveur et cloudflare ». Les mêmes 25
             tablettes, mais par une ligne qui reste ouverte, et des paliers
             plus hauts : c'est là tout l'intérêt d'un relais. -->
        <h4 class="ech-titre">Le relais Cloudflare</h4>
        <p class="ech-dit">Les mêmes 25 tablettes, par le relais. Paliers : 5, 10 puis
        20 échanges par seconde. L'adresse est déjà remplie.</p>
        <input type="url" class="ech-champ" id="ech-relais" placeholder="https://atoutmath-relais.….workers.dev"
               autocomplete="off" spellcheck="false">
        <div class="ech-tableau" data-ech-tableau-relais></div>
        <p class="ech-verdict" data-ech-verdict-relais></p>
        <div class="ech-boutons">
            <button type="button" class="ech-btn" data-ech-relais>Mesurer le relais</button>
        </div>`, { width: '560px' });
    const racine = f.element;
    racine.querySelector('[data-ech-mot-secret]').onclick = () => import('./motSecretEssais.js')
        .then(m => m.ouvrirLesPagesDuMotSecret()).catch(() => showToast('Les pages n\'ont pas pu s\'ouvrir : vérifiez la connexion.', 'error'));
    const tableau = racine.querySelector('[data-ech-tableau]');
    const verdict = racine.querySelector('[data-ech-verdict]');
    const bouton = racine.querySelector('[data-ech-lancer]');
    let enCours = false;
    let arrete = false;
    const fermeture = racine.closest('.modal-overlay');
    // FERMER LA FENÊTRE ARRÊTE L'ESSAI : on ne laisse pas des tablettes
    // simulées battre derrière le dos du professeur.
    if (fermeture) new MutationObserver(() => { if (!fermeture.isConnected) arrete = true; })
        .observe(document.body, { childList: true });

    const lignes = [];
    const peindre = () => {
        tableau.innerHTML = `<table><thead><tr><th>Demandés / s</th><th>Tenus / s</th><th>Envoyées</th>
            <th>Erreurs</th><th>Médiane</th><th>1 sur 20 au-delà de</th></tr></thead><tbody>${
            lignes.map(l => `<tr class="${l.arret ? 'ech-ko' : 'ech-ok'}"><td>${l.hz}</td><td>${l.rythme}</td><td>${l.envoyees}</td>
                <td>${l.erreurs}</td><td>${l.mediane} ms</td><td>${l.p95} ms</td></tr>`).join('')
        }</tbody></table>`;
    };

    bouton.onclick = async () => {
        const j = jetonProf();
        if (!j || !j.token) { showToast('Identifiez-vous d\'abord comme professeur.', 'error'); return; }
        if (enCours) { arrete = true; bouton.textContent = 'Arrêt…'; return; }
        enCours = true;
        bouton.textContent = 'Arrêter';
        const adresse = adresseApiDeduite() + '/teacher/essai-charge';
        const nom = Math.random().toString(36).slice(2, 10);
        const envoyer = (corps) => fetch(adresse, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + j.token },
            body: JSON.stringify({ essai: nom, ...corps }),
            signal: AbortSignal.timeout(8000)
        });
        try { await envoyer({ tablette: 0, debut: true }); } catch (e) { /* le premier palier le dira */ }
        let tenu = 0;
        let meilleurRythme = 0;
        let raison = '';
        for (const hz of PALIERS) {
            if (arrete) break;
            verdict.textContent = `Palier ${hz} échange${hz > 1 ? 's' : ''} par seconde…`;
            const durees = [];
            const codes = new Map();
            let envoyees = 0;
            let erreurs = 0;
            const fin = performance.now() + DUREE_PALIER_MS;
            await Promise.all(Array.from({ length: TABLETTES }, async (_, t) => {
                // LES TABLETTES NE BATTENT PAS TOUTES À LA MÊME MILLISECONDE : on
                // les décale, comme trente élèves qui ne se sont pas connectés
                // ensemble.
                await new Promise(r => setTimeout(r, Math.random() * (1000 / hz)));
                while (!arrete && performance.now() < fin) {
                    const depart = performance.now();
                    envoyees++;
                    try {
                        const r = await envoyer({ tablette: t });
                        if (!r.ok) { erreurs++; codes.set(r.status, (codes.get(r.status) || 0) + 1); }
                        else durees.push(performance.now() - depart);
                    } catch (e) {
                        erreurs++;
                        codes.set('réseau', (codes.get('réseau') || 0) + 1);
                    }
                    const reste = (1000 / hz) - (performance.now() - depart);
                    if (reste > 0) await new Promise(r => setTimeout(r, reste));
                }
            }));
            const { mediane, p95 } = resumeDesDurees(durees);
            const ligne = { hz, envoyees, erreurs, mediane, p95,
                rythme: rythmeTenu(envoyees, TABLETTES, DUREE_PALIER_MS),
                codes: [...codes].map(([c, n]) => `${n} × ${c}`).join(', ') };
            raison = faut_il_sarreter(ligne);
            ligne.arret = !!raison;
            lignes.push(ligne);
            peindre();
            if (raison) break;
            tenu = hz;
            meilleurRythme = Math.max(meilleurRythme, ligne.rythme);
        }
        try { await envoyer({ fin: true }); } catch (e) { /* une ligne oubliée est balayée au prochain essai */ }
        const protocole = (performance.getEntriesByType('resource')
            .filter(r => r.name.includes('/teacher/essai-charge')).pop() || {}).nextHopProtocol || '?';
        const h2 = /^h[23]/.test(protocole);
        verdict.innerHTML = (arrete && !lignes.length ? 'Essai arrêté.'
            : `<b>${esc(verdictDuServeur(tenu, meilleurRythme))}</b>`)
            + (raison ? ` Arrêt au palier suivant : ${esc(raison)}.` : '')
            // LE PROTOCOLE N'EST PAS TOUJOURS DIT : certains navigateurs le taisent
            // pour un autre site. On ne suppose alors rien — mesuré sur le site
            // d'essai, le relevé disait « ? » et accusait HTTP/1 à tort.
            + `<br><small>${protocole === '?' || !protocole ? 'Protocole non communiqué par le navigateur.'
                : `Protocole : ${esc(protocole)}${h2 ? '' : ' — sans HTTP/2, ce navigateur fait attendre ses propres requêtes : le vrai résultat est probablement meilleur.'}`}</small>`;
        bouton.textContent = 'Relancer';
        enCours = false;
        arrete = false;
    };

    // ── LE RELAIS ────────────────────────────────────────────────────────
    const champ = racine.querySelector('#ech-relais');
    champ.value = RELAIS_PAR_DEFAUT;
    try { champ.value = localStorage.getItem('atoutmath.relais') || RELAIS_PAR_DEFAUT; } catch (e) { /* navigation privée */ }

    // ── LE RELAIS RÉPOND-IL ? ────────────────────────────────────────────
    const boutonP = racine.querySelector('[data-ech-ping]');
    const verdictP = racine.querySelector('[data-ech-verdict-ping]');
    boutonP.onclick = async () => {
        const adresse = adresseDuRelais(champ.value) || adresseDuRelais(RELAIS_PAR_DEFAUT);
        boutonP.disabled = true;
        verdictP.textContent = 'Vérification…';
        const r = await relaisRepondIl(adresse);
        verdictP.innerHTML = r.ok
            ? `<b>Oui : le relais répond en ${r.mediane} ms.</b> Les jeux de classe passeront par lui.`
            : '<b>Non : pas de réponse depuis ce poste.</b> Le réseau bloque peut-être les WebSockets ; '
              + 'les jeux de classe marcheront quand même, par OVH, moins fluides.';
        boutonP.disabled = false;
    };
    const boutonR = racine.querySelector('[data-ech-relais]');
    const tableauR = racine.querySelector('[data-ech-tableau-relais]');
    const verdictR = racine.querySelector('[data-ech-verdict-relais]');
    let relaisEnCours = false;
    boutonR.onclick = async () => {
        if (relaisEnCours) { arrete = true; return; }
        const adresse = adresseDuRelais(champ.value);
        if (!adresse) {
            showToast('Collez l\'adresse du relais : https://….workers.dev', 'error');
            return;
        }
        try { localStorage.setItem('atoutmath.relais', champ.value.trim()); } catch (e) { /* tant pis */ }
        relaisEnCours = true;
        boutonR.textContent = 'Arrêter';
        const lignesR = [];
        const { tenu, raison, coupe } = await mesurerLeRelais(adresse, {
            arreter: () => arrete,
            palier: (hz) => { verdictR.textContent = `Palier ${hz} échanges par seconde…`; },
            ligne: (l) => {
                lignesR.push(l);
                tableauR.innerHTML = `<table><thead><tr><th>Demandés / s</th><th>Tenus / s</th><th>Envoyées</th>
                    <th>Perdues</th><th>Médiane</th><th>1 sur 20 au-delà de</th></tr></thead><tbody>${
                    lignesR.map(x => `<tr class="${x.arret ? 'ech-ko' : 'ech-ok'}"><td>${x.hz}</td><td>${x.rythme}</td><td>${x.envoyees}</td>
                        <td>${x.erreurs}</td><td>${x.mediane} ms</td><td>${x.p95} ms</td></tr>`).join('')
                }</tbody></table>`;
            }
        });
        verdictR.innerHTML = coupe
            ? `<b>Le relais ne répond pas.</b> ${esc(coupe)}`
            : (tenu ? `<b>Le relais tient ${tenu} échanges par seconde avec ${TABLETTES} tablettes.</b>`
                : '<b>Le relais peine dès le premier palier.</b>')
              + (raison ? ` Arrêt : ${esc(raison)}.` : '');
        boutonR.textContent = 'Relancer';
        relaisEnCours = false;
        arrete = false;
    };
}

/** « https://x.workers.dev » → « wss://x.workers.dev » ; rien d'autre n'est accepté. */
export function adresseDuRelais(saisie) {
    const t = String(saisie || '').trim().replace(/\/+$/, '');
    const m = /^(?:https|wss):\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*\.workers\.dev)$/i.exec(t);
    return m ? `wss://${m[1].toLowerCase()}` : '';
}

const PALIERS_RELAIS = [5, 10, 20];
const DUREE_RELAIS_MS = 10000;

/**
 * VINGT-CINQ LIGNES OUVERTES VERS UNE MÊME SALLE, et l'on chronomètre le
 * retour de son propre message : c'est le délai qu'un élève verrait entre son
 * geste et l'écran des autres, à un battement près.
 */
export async function mesurerLeRelais(adresse, o) {
    const salle = 'essai-' + Math.random().toString(36).slice(2, 12);
    const lignes = [];
    // OUVRIR LES 25 LIGNES — un relais qui n'en accepte aucune le dit tout de suite.
    const prises = await Promise.all(Array.from({ length: TABLETTES }, (_, t) => new Promise((ok) => {
        let ws;
        try { ws = new WebSocket(`${adresse}/?salle=${salle}`); } catch (e) { ok(null); return; }
        const garde = setTimeout(() => ok(null), 8000);
        ws.onopen = () => { clearTimeout(garde); ok({ ws, t, attente: new Map(), durees: [] }); };
        ws.onerror = () => { clearTimeout(garde); ok(null); };
    })));
    const ouvertes = prises.filter(Boolean);
    if (ouvertes.length < TABLETTES) {
        ouvertes.forEach(p => p.ws.close());
        return { tenu: 0, raison: '', coupe: `${ouvertes.length} ligne(s) ouverte(s) sur ${TABLETTES} — adresse, ou réseau qui bloque les WebSockets.` };
    }
    for (const p of ouvertes) {
        p.ws.onmessage = (ev) => {
            let m = null;
            try { m = JSON.parse(ev.data); } catch (e) { return; }
            if (!m || m.t !== p.t) return;
            const parti = p.attente.get(m.n);
            if (parti === undefined) return;
            p.attente.delete(m.n);
            p.durees.push(performance.now() - parti);
        };
    }
    let tenu = 0;
    let raison = '';
    for (const hz of PALIERS_RELAIS) {
        if (o.arreter()) break;
        o.palier(hz);
        let envoyees = 0;
        for (const p of ouvertes) { p.durees = []; p.attente.clear(); }
        const fin = performance.now() + DUREE_RELAIS_MS;
        await Promise.all(ouvertes.map(async (p) => {
            await new Promise(r => setTimeout(r, Math.random() * (1000 / hz)));
            let n = 0;
            while (!o.arreter() && performance.now() < fin) {
                const depart = performance.now();
                // UNE POSITION, comme celle qu'enverrait un jeu : quelques dizaines d'octets.
                p.attente.set(n, depart);
                try { p.ws.send(JSON.stringify({ t: p.t, n, x: Math.random() * 18, y: Math.random() * 8 })); } catch (e) { /* comptée perdue */ }
                envoyees++;
                n++;
                const reste = (1000 / hz) - (performance.now() - depart);
                if (reste > 0) await new Promise(r => setTimeout(r, reste));
            }
        }));
        // LES DERNIERS ÉCHOS ONT UNE SECONDE POUR REVENIR.
        await new Promise(r => setTimeout(r, 1000));
        const durees = ouvertes.flatMap(p => p.durees);
        const perdues = ouvertes.reduce((s, p) => s + p.attente.size, 0);
        const { mediane, p95 } = resumeDesDurees(durees);
        const ligne = { hz, envoyees, erreurs: perdues, mediane, p95,
            rythme: rythmeTenu(envoyees, TABLETTES, DUREE_RELAIS_MS) };
        raison = faut_il_sarreter(ligne);
        ligne.arret = !!raison;
        lignes.push(ligne);
        o.ligne(ligne);
        if (raison) break;
        tenu = hz;
    }
    ouvertes.forEach(p => { try { p.ws.close(1000, 'fin'); } catch (e) { /* déjà fermée */ } });
    return { tenu, raison, coupe: '' };
}
