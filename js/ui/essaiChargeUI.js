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

/** Ouvre la fenêtre de l'essai. Rien ne part avant le clic sur « Lancer ». */
export function ouvrirLEssaiDeCharge() {
    const f = showModal('📶 Mesurer la réactivité du serveur', `
        <p class="ech-dit">On simule <b>${TABLETTES} tablettes</b> qui jouent ensemble, et l'on
        monte par paliers : 1, 2, 4 puis 6 échanges par seconde et par tablette (les
        jeux vifs en font 1 aujourd'hui). Environ une minute.</p>
        <p class="ech-dit">L'essai <b>s'arrête de lui-même</b> au premier signe de gêne : il ne
        ressemble jamais qu'à une classe qui joue. Rien d'élève n'est touché. Faites-le
        hors cours, depuis un poste branché comme ceux de la salle.</p>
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
        <p class="ech-dit">Collez l'adresse du relais que GitHub a déposé (elle finit par
        <code>.workers.dev</code>). Paliers : 5, 10 puis 20 échanges par seconde.</p>
        <input type="url" class="ech-champ" id="ech-relais" placeholder="https://atoutmath-relais.….workers.dev"
               autocomplete="off" spellcheck="false">
        <div class="ech-tableau" data-ech-tableau-relais></div>
        <p class="ech-verdict" data-ech-verdict-relais></p>
        <div class="ech-boutons">
            <button type="button" class="ech-btn" data-ech-relais>Mesurer le relais</button>
        </div>`, { width: '560px' });
    const racine = f.element;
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
        tableau.innerHTML = `<table><thead><tr><th>Échanges / s</th><th>Envoyées</th>
            <th>Erreurs</th><th>Médiane</th><th>1 sur 20 au-delà de</th></tr></thead><tbody>${
            lignes.map(l => `<tr class="${l.arret ? 'ech-ko' : 'ech-ok'}"><td>${l.hz}</td><td>${l.envoyees}</td>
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
                codes: [...codes].map(([c, n]) => `${n} × ${c}`).join(', ') };
            raison = faut_il_sarreter(ligne);
            ligne.arret = !!raison;
            lignes.push(ligne);
            peindre();
            if (raison) break;
            tenu = hz;
        }
        try { await envoyer({ fin: true }); } catch (e) { /* une ligne oubliée est balayée au prochain essai */ }
        const protocole = (performance.getEntriesByType('resource')
            .filter(r => r.name.includes('/teacher/essai-charge')).pop() || {}).nextHopProtocol || '?';
        const h2 = /^h[23]/.test(protocole);
        verdict.innerHTML = (arrete && !lignes.length ? 'Essai arrêté.'
            : tenu
                ? `<b>Votre hébergement tient ${tenu} échange${tenu > 1 ? 's' : ''} par seconde avec ${TABLETTES} tablettes.</b>`
                : '<b>Il peine dès 1 échange par seconde avec 25 tablettes.</b>')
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
    try { champ.value = localStorage.getItem('atoutmath.relais') || ''; } catch (e) { /* navigation privée */ }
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
                tableauR.innerHTML = `<table><thead><tr><th>Échanges / s</th><th>Envoyées</th>
                    <th>Perdues</th><th>Médiane</th><th>1 sur 20 au-delà de</th></tr></thead><tbody>${
                    lignesR.map(x => `<tr class="${x.arret ? 'ech-ko' : 'ech-ok'}"><td>${x.hz}</td><td>${x.envoyees}</td>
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
        const ligne = { hz, envoyees, erreurs: perdues, mediane, p95 };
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
