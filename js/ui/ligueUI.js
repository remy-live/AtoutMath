// LA LIGUE DE LA CLASSE, À L'ÉCRAN DE L'ÉLÈVE — premier lot.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « je sens que les élèves adorent s'affronter, je pense qu'il faut
// creuser là bas car il y a une vraie motivation à apprendre », « que pourrait
// on mettre en place pour "forcer" à apprendre », « Si un élève se plante, on
// lui explique comment se corriger », « il faut vraiment axer la motivation
// sur l'apprentissage ».
//
// QUATRE ÉCRANS, ceux des maquettes qu'il a validées
// (tools/tmp/ligue/maquettes.html) — l'examen de passage est pour le lot 2 :
//
//   ① MA LIGUE — sa division, sa cote, trois adversaires à sa mesure, ses
//     revanches à mériter, son rappel. Dans l'onglet « ⚔ La Ligue » du profil,
//     qui ne paraît que si le professeur a ouvert la ligue de sa classe ;
//   ② LE DUEL — plein écran comme le défi, cinq questions, ✓ ou ✗ et la bonne
//     réponse, RIEN D'AUTRE : sous chrono, on ne lit pas un paragraphe ;
//   ③ LE RÉSULTAT — chaque question ratée, ce qu'il a répondu, la bonne
//     réponse et L'EXPLICATION DE LA MÉTHODE. C'est là, et pas pendant, qu'on
//     a le temps d'apprendre ;
//   ④ L'ENTRAÎNEMENT — la revanche se mérite : trois bonnes réponses DE SUITE
//     sur la notion de sa première erreur. Une erreur remet à zéro et montre
//     aussitôt l'explication.
//
// ── CHAQUE TABLETTE JOUE SEULE ───────────────────────────────────────────
//
// Décision prise avec Rémy sur la latence : aucune attente réseau entre deux
// questions. La série (cinq « specs ») arrive du serveur, la tablette fabrique
// les questions comme le défi, mesure son temps, et n'envoie qu'à la fin. Le
// direct et le différé sont le même mécanisme : si l'adversaire a déjà joué,
// son FANTÔME court à côté (ses ✓ et ✗, question après question).
//
// LE SERVEUR DÉCIDE DE TOUT LE RESTE (api/lib/ligue.php) : les cotes, le
// vainqueur, le verrou de la revanche, le rappel. L'écran montre, et dit
// pourquoi quand le serveur refuse.
//
// ── LE LOT 2 : LA MANCHE, ET LA DÉMO ─────────────────────────────────────
//
// UNE MANCHE lancée par le professeur arrive par le battement (voir
// ui/ligueMancheUI.js, le bandeau) ; ici, « Ma ligue » la met EN PREMIER, au
// dessus de tout. Contre un FANTÔME, le duel se joue comme un autre : ses ✓ et
// ✗ sont ceux du camarade, et l'écran dit que c'est son fantôme.
//
// LA DÉMO DU PROFESSEUR (ui/ligueDemoUI.js) JOUE SUR CES MÊMES ÉCRANS : les
// trois fonctions publiques acceptent `o.appel`, qui remplace `apiEleve`. La
// démo y branche un faux serveur, et rien ne part au vrai — c'est ce qui
// permet de « réutiliser les écrans du lot 1 plutôt que d'en refaire ».

import { apiEleve, isActive, rafraichirSeance } from '../core/sync.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import { showToast } from './modal.js';
import {
    DIVISIONS, DE_SUITE, BONUS_ENTRAINEMENT, QUESTIONS_PAR_DUEL, PAUSE_LECTURE_MS,
    divisionDe, versLaSuivante, reponseEclair, ecrireCote, ecrireEcart, fantomeDe
} from '../core/ligue.js';
import { questionDeLaLigue, titreDeLaNotion } from './ligueQuestions.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dormir = (ms) => new Promise(r => setTimeout(r, ms));

/** La phrase du serveur quand il refuse (« HTTP 403 {…} »), ou la phrase de repli. */
function raison(e, repli) {
    const m = /"message"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(String((e && e.message) || ''));
    if (!m) return repli;
    try { return JSON.parse(`"${m[1]}"`); } catch (x) { return repli; }
}
const codeHttp = (e) => Number((/HTTP (\d+)/.exec(String((e && e.message) || '')) || [])[1]) || 0;

/** Les deux lettres d'un prénom, pour la pastille. */
const initiales = (p) => esc(String(p || '?').trim().slice(0, 2).toUpperCase());
/** Une couleur stable par camarade : la même pastille d'un écran à l'autre. */
function teinte(id) {
    let h = 0;
    for (const c of String(id || '')) h = (h * 31 + c.charCodeAt(0)) % 4;
    return `ligue-av--${h}`;
}

const ORDINAL = (n) => (n === 1 ? '1ʳᵉ' : `${n}ᵉ`);
const majuscule = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);

/* ─────────────────────────────────────────────────────── ① Ma ligue ─── */

let boiteOuverte = null;
let dernier = null;

/**
 * OUVRE « MA LIGUE » dans la boîte du profil. Se redemande au serveur à
 * chaque ouverture : une cote qui a bougé pendant qu'un camarade jouait ne
 * doit pas attendre un rechargement.
 */
export async function ouvrirMaLigue(boite) {
    if (!boite) return;
    boiteOuverte = boite;
    if (!isActive()) {
        boite.innerHTML = '<p class="ligue-vide">La ligue se joue avec ta classe : il faut être rattaché à elle.</p>';
        return;
    }
    if (!dernier) boite.innerHTML = '<p class="ligue-vide">On ouvre ta ligue…</p>';
    let r = null;
    try { r = await apiEleve('/ligue', { action: 'etat' }); } catch (e) { r = null; }
    if (!r) {
        boite.innerHTML = '<p class="ligue-vide">Ta ligue n\'a pas pu s\'ouvrir : il faut être connecté. Réessaie dans un moment.</p>';
        return;
    }
    dernier = r;
    dessinerMaLigue(boite, r);
}

/**
 * DESSINE « MA LIGUE » à partir d'un état (celui du serveur, ou celui de la
 * démo). `o.surClic` remplace les gestes réels — la démo ne doit rien envoyer.
 */
export function dessinerMaLigue(boite, r, o = {}) {
    if (!r.active) {
        boite.innerHTML = '<p class="ligue-vide">Ton professeur n\'a pas encore ouvert la ligue de ta classe.</p>';
        return;
    }
    const moi = r.moi || {};
    const div = moi.division || divisionDe(moi.cote);
    const suite = versLaSuivante(moi.cote);
    const revanches = r.revanches || [];
    const revDe = new Map(revanches.map(x => [x.adversaire.id, x]));
    // LES ADVERSAIRES, PUIS CEUX CONTRE QUI UNE REVANCHE ATTEND et qui ne sont
    // plus « à sa mesure » : la revanche ne disparaît pas parce que la cote a
    // bougé.
    const lignes = (r.adversaires || []).map(a => ({ ...a, revanche: revDe.get(a.id) || null }));
    revanches.forEach(x => {
        if (!lignes.some(l => l.id === x.adversaire.id)) {
            lignes.push({ id: x.adversaire.id, prenom: x.adversaire.prenom, cote: null, revanche: x });
        }
    });
    // LE DUEL DE MANCHE N'EST PAS RÉPÉTÉ dans « À toi de jouer » : il a sa
    // carte à lui, en tête.
    const m = r.manche || null;
    const aJouer = (r.duels || []).filter(d => !d.moi && !(m && m.duelId === d.id));
    const attente = (r.duels || []).filter(d => d.moi && !d.lui);
    const rap = r.rappels || { attente: 0, echus: 0 };

    boite.innerHTML = `<div class="ligue-ma">
        ${carteDeManche(m)}
        <div class="ligue-carte ligue-div">
            <div class="ligue-div-tete">
                <span class="ligue-blason ligue-blason--${div}" aria-hidden="true">${DIVISIONS[div].blason}</span>
                <div>
                    <b class="ligue-div-nom">Division ${DIVISIONS[div].nom}</b>
                    <div class="ligue-petit">Cote ${ecrireCote(moi.cote)} · ${ORDINAL(moi.rang || 1)} sur ${moi.surCombien || 1} en ${DIVISIONS[div].nom}</div>
                </div>
            </div>
            <div class="ligue-jauge" role="img" aria-label="Vers la division suivante"><i style="width:${Math.round(suite.part * 100)}%"></i></div>
            <div class="ligue-petit">${suite.suivante
                ? `Encore <b>${suite.reste} points</b> avant la division ${DIVISIONS[suite.suivante].nom}`
                : 'Tu es dans la plus haute division : garde ta place !'}</div>
        </div>
        ${aJouer.length ? `<div class="ligue-titre">⚔ À toi de jouer</div>
            ${aJouer.map(d => `<div class="ligue-adv ligue-adv--attend">
                <span class="ligue-av ${teinte(d.adversaire.id)}">${initiales(d.adversaire.prenom)}</span>
                <div class="ligue-adv-qui"><b>${esc(d.adversaire.prenom)}</b>
                    <div class="ligue-petit">${esc(titreDeLaNotion(d.notion))}${d.lui ? ' · a déjà joué' : ''}</div></div>
                <button type="button" class="ligue-btn ligue-btn--prim" data-ligue-jouer="${esc(d.id)}">Jouer</button>
            </div>`).join('')}` : ''}
        <div class="ligue-titre">Adversaires à ta mesure</div>
        ${lignes.length ? lignes.map(a => ligneAdversaire(a)).join('') : '<p class="ligue-petit">Personne d\'autre dans ta classe pour l\'instant.</p>'}
        ${attente.length ? `<p class="ligue-petit ligue-attente">⏳ En attente : ${attente.map(d => esc(d.adversaire.prenom)).join(', ')} n'${attente.length > 1 ? 'ont' : 'a'} pas encore joué.</p>` : ''}
        ${(r.recents || []).length ? `<div class="ligue-titre">Derniers duels</div>
            ${(r.recents || []).map(d => `<button type="button" class="ligue-recent" data-ligue-voir="${esc(d.id)}">
                <span class="ligue-recent-${d.gagne}">${d.gagne === 'moi' ? 'Gagné' : d.gagne === 'lui' ? 'Perdu' : 'Nul'}</span>
                contre ${esc(d.adversaire.prenom)} ${(d.moi || {}).bonnes ?? 0}–${(d.lui || {}).bonnes ?? 0}
                <b>${ecrireEcart(d.delta)}</b></button>`).join('')}` : ''}
        <div class="ligue-carte ligue-rappel">
            <b>📅 Mon rappel</b>
            <div class="ligue-petit">${rap.attente
                ? `${rap.attente} question${rap.attente > 1 ? 's' : ''} ratée${rap.attente > 1 ? 's' : ''} reviendr${rap.attente > 1 ? 'ont' : 'a'} dans tes prochains duels${rap.echus ? ` — dont ${rap.echus} dès le prochain` : ''}.`
                : 'Aucune question ratée en attente : chaque erreur de duel revient deux jours plus tard, pour la réussir.'}</div>
        </div>
    </div>`;
    boite.onclick = o.surClic || ((ev) => surClic(ev, boite));
}

/**
 * LA CARTE DE LA MANCHE, EN TÊTE DE « MA LIGUE » — la même phrase que le
 * bandeau (ui/ligueMancheUI.js), pour qu'il la reconnaisse.
 */
export function carteDeManche(m) {
    if (!m) return '';
    if (m.attente) {
        return `<div class="ligue-carte ligue-manche-carte" data-ligue-manche-carte>
            <b>⚔ Manche ${m.numero}</b>
            <div class="ligue-petit">👻 Ton adversaire sera le fantôme d'un camarade : il arrive dès qu'un duel est fini.</div>
        </div>`;
    }
    if (!m.duelId) return '';
    const qui = esc(m.fantome ? fantomeDe(m.adversaire) : m.adversaire);
    if (m.joue) {
        return `<div class="ligue-carte ligue-manche-carte ligue-manche-carte--joue" data-ligue-manche-carte>
            <b>⚔ Manche ${m.numero} : duel joué contre ${qui}</b>
            <button type="button" class="ligue-btn" data-ligue-voir="${esc(m.duelId)}">Voir</button>
        </div>`;
    }
    return `<div class="ligue-carte ligue-manche-carte" data-ligue-manche-carte>
        <b>⚔ Manche ${m.numero} : ton duel contre ${qui} est prêt</b>
        <button type="button" class="ligue-btn ligue-btn--prim" data-ligue-jouer="${esc(m.duelId)}">Jouer</button>
    </div>`;
}

/**
 * JOUER LE DUEL DE MANCHE, depuis le bandeau — même sans être passé par « Ma
 * ligue » : on lit d'abord son état, qui dit qui il est (le « 🔁 question de
 * ton rappel » en dépend), puis le duel.
 */
export async function jouerLeDuelDeManche(duelId) {
    try {
        if (!dernier) dernier = await apiEleve('/ligue', { action: 'etat' });
        const r = await apiEleve('/ligue', { action: 'duel', duelId });
        await jouerLeDuel(r.duel);
    } catch (e) {
        showToast(raison(e, 'Le serveur n\'a pas répondu. Réessaie dans un moment.'), 'error', 4500);
    }
    if (boiteOuverte && boiteOuverte.isConnected) ouvrirMaLigue(boiteOuverte);
}

function ligneAdversaire(a) {
    const rev = a.revanche;
    let bouton;
    if (rev && rev.ouverte) {
        bouton = `<button type="button" class="ligue-btn ligue-btn--vert" data-ligue-revanche="${esc(rev.id)}">Revanche</button>`;
    } else if (rev) {
        bouton = `<button type="button" class="ligue-btn ligue-btn--gris" data-ligue-entrainer="${esc(rev.id)}"
            title="Réussis ${DE_SUITE} questions de suite pour la débloquer">🔒 Revanche</button>`;
    } else {
        bouton = `<button type="button" class="ligue-btn ligue-btn--prim" data-ligue-defier="${esc(a.id)}">Défier</button>`;
    }
    const dit = rev ? `${a.cote !== null ? `Cote ${ecrireCote(a.cote)} · ` : ''}t'a battu`
        : `Cote ${ecrireCote(a.cote)} · ${DIVISIONS[a.division || divisionDe(a.cote)].nom}`;
    return `<div class="ligue-adv">
        <span class="ligue-av ${teinte(a.id)}">${initiales(a.prenom)}</span>
        <div class="ligue-adv-qui"><b>${esc(a.prenom)}</b><div class="ligue-petit">${dit}</div></div>
        ${bouton}
    </div>`;
}

let occupe = false;
async function surClic(ev, boite) {
    const b = ev.target.closest('[data-ligue-defier], [data-ligue-jouer], [data-ligue-voir], [data-ligue-entrainer], [data-ligue-revanche]');
    if (!b || occupe) return;
    occupe = true;
    try {
        const d = b.dataset;
        if (d.ligueDefier) {
            b.disabled = true;
            const r = await apiEleve('/ligue', { action: 'defier', adversaireId: d.ligueDefier });
            await jouerLeDuel(r.duel);
        } else if (d.ligueJouer) {
            const r = await apiEleve('/ligue', { action: 'duel', duelId: d.ligueJouer });
            await jouerLeDuel(r.duel);
        } else if (d.ligueVoir) {
            const r = await apiEleve('/ligue', { action: 'duel', duelId: d.ligueVoir });
            await montrerLeResultat(r.duel);
        } else if (d.ligueEntrainer) {
            const rev = ((dernier && dernier.revanches) || []).find(x => x.id === d.ligueEntrainer);
            if (rev) await sEntrainer(rev);
        } else if (d.ligueRevanche) {
            const r = await apiEleve('/ligue', { action: 'revanche', revancheId: d.ligueRevanche });
            await jouerLeDuel(r.duel);
        }
    } catch (e) {
        showToast(raison(e, 'Le serveur n\'a pas répondu. Réessaie dans un moment.'), 'error', 4500);
    } finally {
        occupe = false;
        ouvrirMaLigue(boite);
    }
}

/* ─────────────────────────────────────────────────────── Le voile ─── */

function voile(html, classe = '') {
    const v = document.createElement('div');
    v.className = `ligue-voile ${classe}`;
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.innerHTML = `<div class="ligue-ecran">${html}</div>`;
    document.body.appendChild(v);
    return v;
}

/** Les cinq pastilles : ✓ vert, ✗ rouge, vide pour ce qui n'est pas joué. */
function pastilles(reponses, jusqua = QUESTIONS_PAR_DUEL) {
    let h = '';
    for (let i = 0; i < QUESTIONS_PAR_DUEL; i++) {
        const r = i < jusqua ? (reponses || [])[i] : null;
        h += r ? `<span class="ligue-pas ${r.juste ? 'ligue-pas--ok' : 'ligue-pas--ko'}">${r.juste ? '✓' : '✗'}</span>`
            : '<span class="ligue-pas"></span>';
    }
    return h;
}

/** L'énoncé, en HTML : celui du générateur — c'est ce que le défi montre aussi. */
function enonceHtml(item) {
    const p = (item && item.prompt) || {};
    return p.html ? p.html : `<div class="game-question">${afficherEnColonnes(p.text || '')}</div>`;
}

/* ──────────────────────────────────────────────────────── ② Le duel ─── */

/**
 * JOUE UN DUEL, puis montre son résultat. Si l'élève l'a déjà joué, on va
 * droit au résultat : un duel ne se rejoue pas.
 */
export async function jouerLeDuel(duel, o = {}) {
    if (!duel) return;
    if (duel.moi) { await montrerLeResultat(duel, o); return; }
    const appel = o.appel || apiEleve;
    const moiId = o.moiId !== undefined ? o.moiId : (dernier && dernier.moi ? dernier.moi.id : '');
    const serie = duel.serie || [];
    const adv = duel.adversaire || {};
    const fantome = duel.lui || null;
    const notion = titreDeLaNotion(duel.notion);
    // CONTRE UN FANTÔME (duel de manche, nombre impair) : ses ✓ et ✗ sont ceux
    // d'un camarade dans cette manche. On le dit, et seule ta cote bougera.
    const nomAdv = duel.fantome ? `👻 ${esc(adv.prenom)}` : esc(adv.prenom);
    const ligneFantome = duel.fantome && fantome
        ? `👻 Tu joues contre ${esc(fantomeDe(adv.prenom))} : ses réponses de cette manche, <b>${fantome.bonnes} sur ${QUESTIONS_PAR_DUEL}</b>`
        : fantome ? `👻 ${esc(adv.prenom)} a déjà joué : <b>${fantome.bonnes} sur ${QUESTIONS_PAR_DUEL}</b>`
            : o.direct ? `${esc(adv.prenom)} joue en même temps que toi.`
                : `${esc(adv.prenom)} jouera de son côté : le plus de bonnes réponses gagne, puis le plus rapide.`;
    const v = voile(`
        <div class="ligue-barre"><span>Duel · ${esc(notion)}</span><span class="ligue-petit" data-q>Q 1 / ${QUESTIONS_PAR_DUEL}</span></div>
        <div class="ligue-vs">
            <div class="ligue-j"><span class="ligue-av ligue-av--moi">${initiales('Toi')}</span>Toi
                <div class="ligue-pastilles" data-moi>${pastilles([])}</div></div>
            <div class="ligue-vs-mot">VS</div>
            <div class="ligue-j"><span class="ligue-av ${teinte(adv.id)}">${initiales(adv.prenom)}</span>${nomAdv}
                <div class="ligue-pastilles" data-lui>${pastilles([])}</div></div>
        </div>
        <div class="ligue-fantome" data-fantome>${ligneFantome}</div>
        <div class="ligue-temps"><span data-temps>0,0 s</span></div>
        <div class="ligue-tag-place"><span class="ligue-tag" data-rappel hidden>🔁 question de ton rappel</span></div>
        <div class="ligue-question" data-question></div>
        <div class="ligue-retour" data-retour aria-live="polite"></div>
        <div class="ligue-choix" data-choix></div>
        <div class="ligue-pause" data-pause hidden><b>Lis bien la question…</b><span data-pause-compte>3</span></div>`,
    'ligue-voile--duel');
    const el = (s) => v.querySelector(s);
    const reponses = [];
    let ms = 0;
    const debut = performance.now();
    // L'ADVERSAIRE QUI JOUE EN MÊME TEMPS — la démo seule s'en sert : ses ✓ et
    // ✗ tombent à son rythme (`instants`, en ms depuis le départ),
    // indépendamment des réponses du joueur. `o.direct` est l'adversaire, ou
    // une fonction qui le donne pour CE duel (la revanche en a un autre).
    const direct = typeof o.direct === 'function' ? o.direct(duel) : (o.direct || null);
    let vusDirect = -1;
    const montre = setInterval(() => {
        const t = el('[data-temps]');
        const ecoule = performance.now() - debut;
        if (t) t.textContent = `${(ecoule / 1000).toFixed(1).replace('.', ',')} s`;
        if (direct) {
            const k = direct.instants.filter(x => ecoule >= x).length;
            if (k !== vusDirect) {
                vusDirect = k;
                el('[data-lui]').innerHTML = pastilles(direct.reponses, k);
                el('[data-fantome]').textContent = k >= QUESTIONS_PAR_DUEL
                    ? `${adv.prenom} a fini : ${direct.reponses.filter(r => r.juste).length} sur ${QUESTIONS_PAR_DUEL}`
                    : `${adv.prenom} joue en même temps que toi : question ${k + 1} sur ${QUESTIONS_PAR_DUEL}`;
            }
        }
    }, 100);

    for (let i = 0; i < serie.length && i < QUESTIONS_PAR_DUEL; i++) {
        const spec = serie[i];
        const q = questionDeLaLigue(spec);
        el('[data-q]').textContent = `Q ${i + 1} / ${QUESTIONS_PAR_DUEL}`;
        el('[data-rappel]').hidden = !(spec.pour && spec.pour === moiId);
        el('[data-retour]').innerHTML = '';
        if (!q || !q.choix.length) {
            // UNE QUESTION QUI NE SE FABRIQUE PLUS (un exercice retiré du
            // catalogue depuis) compte fausse pour les DEUX : ils ont la même.
            reponses.push({ juste: false, donnee: -1 });
            continue;
        }
        el('[data-question]').innerHTML = enonceHtml(q.item);
        const zone = el('[data-choix]');
        zone.innerHTML = q.choix.map((c, k) => `<button type="button" class="ligue-choix-btn" data-k="${k}">${
            c.label !== undefined ? String(c.label) : esc(c.value)}</button>`).join('');
        // LA PORTE DES SONDES, comme `mesure()` sur le terrain du kart : une
        // sonde ne sait pas calculer et n'a pas à le faire — elle demande où
        // est la bonne réponse pour pouvoir, exprès, se tromper ou non.
        v.mesure = () => ({ phase: 'question', rang: i, bonne: q.choix.findIndex(c => c.correct) });
        const parti = performance.now();
        const k = await new Promise((resolve) => {
            zone.onclick = (e) => {
                const b = e.target.closest('[data-k]');
                if (b) resolve(Number(b.dataset.k));
            };
        });
        zone.onclick = null;
        v.mesure = () => ({ phase: 'retour', rang: i });
        const dt = performance.now() - parti;
        const juste = !!(q.choix[k] && q.choix[k].correct);
        ms += dt;
        reponses.push({ juste, donnee: k });
        zone.querySelectorAll('button').forEach((b, j) => {
            b.disabled = true;
            if (q.choix[j] && q.choix[j].correct) b.classList.add('ligue-choix-btn--bonne');
            else if (j === k) b.classList.add('ligue-choix-btn--mauvaise');
        });
        const bonne = q.choix.find(c => c.correct);
        el('[data-retour]').innerHTML = juste ? '<span class="ligue-ok">✓ Juste</span>'
            : `<span class="ligue-ko">✗</span> La réponse : <b>${bonne ? (bonne.label !== undefined ? String(bonne.label) : esc(bonne.value)) : '?'}</b>`;
        el('[data-moi]').innerHTML = pastilles(reponses);
        if (fantome) el('[data-lui]').innerHTML = pastilles(fantome.reponses, i + 1);
        // L'ANTI-HASARD : une erreur en moins de 1,2 s impose trois secondes de
        // lecture, et elles COMPTENT dans son temps. Voir `reponseEclair`.
        if (reponseEclair(juste, dt)) {
            ms += PAUSE_LECTURE_MS;
            const p = el('[data-pause]');
            p.hidden = false;
            for (let s = PAUSE_LECTURE_MS / 1000; s > 0; s--) {
                el('[data-pause-compte]').textContent = String(s);
                await dormir(1000);
            }
            p.hidden = true;
        } else {
            await dormir(juste ? 700 : 1600);
        }
    }
    clearInterval(montre);
    const bonnes = reponses.filter(r => r.juste).length;
    el('[data-question]').innerHTML = `<div class="ligue-fini">${bonnes} sur ${QUESTIONS_PAR_DUEL}</div>`;
    el('[data-choix]').innerHTML = '';
    el('[data-retour]').textContent = 'On envoie ton duel…';

    // LE RÉSULTAT PART, ET REPART TANT QU'IL N'EST PAS ARRIVÉ — la leçon du
    // défi (`tools/trenteDUnCoup.mjs`) : un score perdu en silence, c'est un
    // élève qui a joué pour rien. Un refus « déjà joué » vaut arrivée.
    let rendu = null;
    for (let essai = 0; essai < 5 && !rendu; essai++) {
        try {
            rendu = (await appel('/ligue', { action: 'resultat', duelId: duel.id, bonnes, ms: Math.round(ms), reponses })).duel;
        } catch (e) {
            const c = codeHttp(e);
            if (c === 409 || c === 410) {
                try { rendu = (await appel('/ligue', { action: 'duel', duelId: duel.id })).duel; } catch (x) { /* on réessaie */ }
                if (c === 410) showToast(raison(e, 'Ce duel a expiré.'), 'error', 4500);
            } else {
                await dormir(1500);
            }
        }
    }
    v.remove();
    if (!o.appel) {
        try { rafraichirSeance(); } catch (e) { /* le battement suivant le dira */ }
    }
    if (!rendu) {
        showToast('Ton duel n\'a pas pu partir : vérifie la connexion, il sera à rejouer.', 'error', 5000);
        return;
    }
    // CE QUE L'ÉLÈVE A FAIT, ICI, gagne sur ce que dit un serveur qui aurait
    // tout perdu : on garde ses réponses pour le récapitulatif.
    if (!rendu.moi) rendu.moi = { bonnes, ms: Math.round(ms), reponses };
    await montrerLeResultat(rendu, o);
}

/* ────────────────────────────────────────────────── ③ Le résultat ─── */

/**
 * LE RÉSULTAT, ET SURTOUT CE QU'IL FAUT EN APPRENDRE.
 *
 * Rémy : « Si un élève se plante, on lui explique comment se corriger ».
 * CHAQUE question ratée, avec l'énoncé, ce qu'il a répondu, la bonne réponse et
 * l'explication de la méthode que le générateur a écrite (`explanation`,
 * présente sur les 139 exercices à propositions du catalogue — mesuré). Quand
 * elle manque, on dit où revoir la notion plutôt que de laisser un vide.
 */
export function montrerLeResultat(duel, o = {}) {
    return new Promise((resolve) => {
        const adv0 = (duel && duel.adversaire) || {};
        // CONTRE UN FANTÔME, on nomme le fantôme, pas le camarade : « Le
        // fantôme d'Inès gagne 5 à 3 ». Inès n'a rien joué de plus.
        const adv = duel.fantome ? { ...adv0, prenom: fantomeDe(adv0.prenom) } : adv0;
        const moi = duel.moi || { bonnes: 0, reponses: [] };
        const lui = duel.lui;
        let titre, sous = '';
        if (!lui) {
            titre = `Tu as fait ${moi.bonnes} sur ${QUESTIONS_PAR_DUEL}`;
            sous = `En attente de ${esc(adv.prenom)}`;
        } else if (duel.gagne === 'moi') {
            // À ÉGALITÉ DE BONNES RÉPONSES, C'EST LE TEMPS QUI A DÉPARTAGÉ, et on
            // le dit : « Tu gagnes 4 à 4 » se lisait comme une erreur (vu sur la
            // démo, où la moitié des duels finissent ainsi).
            titre = `Tu gagnes ${moi.bonnes} à ${lui.bonnes}${moi.bonnes === lui.bonnes ? ', au temps' : ''}`;
        } else if (duel.gagne === 'lui') {
            titre = `${esc(majuscule(adv.prenom))} gagne ${lui.bonnes} à ${moi.bonnes}${moi.bonnes === lui.bonnes ? ', au temps' : ''}`;
        } else {
            titre = `Match nul, ${moi.bonnes} à ${lui.bonnes}`;
        }
        if (duel.fantome && lui) sous = `Contre ${esc(adv.prenom)} : seule ta cote bouge.`;
        if (lui && moi.bonnes === lui.bonnes && duel.gagne !== 'nul') {
            sous = `Départagés au temps : ${(moi.ms / 1000).toFixed(1).replace('.', ',')} s contre ${(lui.ms / 1000).toFixed(1).replace('.', ',')} s`;
        }
        const rates = [];
        (duel.serie || []).forEach((spec, i) => {
            const r = (moi.reponses || [])[i];
            if (!r || r.juste) return;
            rates.push({ spec, r, q: questionDeLaLigue(spec) });
        });
        const carteRatee = ({ spec, r, q }) => {
            if (!q) return '';
            const donne = q.choix[r.donnee];
            const bonne = q.choix.find(c => c.correct);
            const lib = (c) => (c ? (c.label !== undefined ? String(c.label) : esc(c.value)) : '—');
            const expl = explication(q, donne);
            return `<div class="ligue-carte ligue-erreur">
                <div class="ligue-enonce">${afficherEnColonnes((q.item.prompt && (q.item.prompt.text || q.item.prompt.papier)) || '')}</div>
                <div>Tu as répondu <b class="ligue-ko">${lib(donne)}</b> · la réponse est <b class="ligue-ok">${lib(bonne)}</b></div>
                <div class="ligue-expl">${expl}</div>
                ${spec.pour ? '<div class="ligue-petit">🔁 Elle reviendra dans deux jours : tu la retrouveras.</div>' : ''}
            </div>`;
        };
        const rev = duel.revanche;
        const v = voile(`
            <div class="ligue-barre"><span data-ligue-titre>${titre}</span>${duel.delta !== null && duel.delta !== undefined
                ? `<span class="ligue-delta ${duel.delta >= 0 ? 'ligue-ok' : 'ligue-ko'}">${ecrireEcart(duel.delta)} pts</span>` : ''}</div>
            <div class="ligue-corps">
                ${sous ? `<p class="ligue-petit">${sous}</p>` : ''}
                <div class="ligue-vs ligue-vs--petit">
                    <div class="ligue-j">Toi<div class="ligue-pastilles">${pastilles(moi.reponses)}</div></div>
                    <div class="ligue-vs-mot">VS</div>
                    <div class="ligue-j">${esc(adv.prenom)}<div class="ligue-pastilles">${lui ? pastilles(lui.reponses) : pastilles([])}</div></div>
                </div>
                ${rates.length
                    ? `<b class="ligue-titre">${rates.length > 1 ? 'Ce que tu as raté, et comment te corriger' : 'La question à retenir, et comment te corriger'}</b>
                       ${rates.map(carteRatee).join('')}`
                    : '<p class="ligue-bravo">Aucune erreur : cinq sur cinq !</p>'}
                ${rev ? `<div class="ligue-carte">
                        <b>Pour demander ta revanche</b>
                        <div class="ligue-petit">Réussis ${DE_SUITE} questions de suite sur « ${esc(titreDeLaNotion(rev.notion))} »</div>
                        <div class="ligue-etapes">${etapes(rev.serie)}</div>
                    </div>
                    <button type="button" class="ligue-btn ligue-btn--prim ligue-btn--large" data-ligue-entr>S'entraîner (${rev.serie} / ${DE_SUITE})</button>
                    <button type="button" class="ligue-btn ligue-btn--gris ligue-btn--large" disabled>🔒 Revanche contre ${esc(adv.prenom)}</button>
                    <p class="ligue-petit ligue-centre">Réussir l'entraînement te rend aussi <b>${BONUS_ENTRAINEMENT} points</b> de cote.</p>` : ''}
                <button type="button" class="ligue-btn ligue-btn--large" data-ligue-fermer>Retour à ma ligue</button>
            </div>`, 'ligue-voile--resultat');
        const fermer = () => { v.remove(); resolve(); };
        v.querySelector('[data-ligue-fermer]').onclick = fermer;
        const entr = v.querySelector('[data-ligue-entr]');
        if (entr) entr.onclick = async () => { v.remove(); await sEntrainer({ ...rev, adversaire: rev.adversaire || adv }, o); resolve(); };
    });
}

/**
 * L'EXPLICATION D'UNE ERREUR, EN DEUX TEMPS.
 *
 * D'ABORD CE QUI CLOCHE DANS SA RÉPONSE À LUI, quand le générateur l'a écrit :
 * beaucoup de propositions fausses portent un `why` — « Tu as additionné au
 * lieu de multiplier. » C'est la phrase qui dit COMMENT SE CORRIGER, et c'est
 * exactement ce que Rémy demande. ENSUITE LA MÉTHODE, `explanation`. MESURÉ :
 * sur les relatifs, elle se contente souvent de redire le calcul — « (+9) +
 * (−6) = 3. » —, d'où l'importance du premier temps.
 * Tout passe par `afficherEnColonnes` : une fraction ne s'écrit jamais à plat.
 */
function explication(q, donne) {
    const bouts = [];
    if (donne && !donne.correct && donne.why) bouts.push(`💡 ${afficherEnColonnes(String(donne.why))}`);
    if (q.item.explanation) bouts.push(afficherEnColonnes(String(q.item.explanation)));
    if (!bouts.length) bouts.push(`Revois cette notion dans l'exercice « ${esc(q.exo.title)} ».`);
    return bouts.join('<br>');
}

function etapes(serie) {
    let h = '';
    for (let i = 0; i < DE_SUITE; i++) h += `<span class="${i < serie ? 'ligue-etape--faite' : ''}"></span>`;
    return h;
}

/* ──────────────────────────────────────────────── ④ L'entraînement ─── */

/**
 * LA REVANCHE SE MÉRITE. Trois bonnes réponses DE SUITE sur la notion de sa
 * première question ratée ; une erreur remet à zéro et montre AUSSITÔT
 * l'explication — ici, il n'y a pas de chrono, on a le temps de comprendre.
 *
 * CHAQUE RÉPONSE PART AU SERVEUR, qui tient la série : un verrou qui s'efface
 * en rechargeant la page n'en est pas un. Le serveur donne aussi la question
 * suivante (une graine neuve à chaque fois) et refuse deux réponses à moins de
 * 1,2 s l'une de l'autre : on attend donc ce délai avant d'envoyer.
 */
export function sEntrainer(rev, o = {}) {
    const appel = o.appel || apiEleve;
    return new Promise((resolve) => {
        let etat = rev;
        const adv = (rev && rev.adversaire) || {};
        const v = voile(`
            <div class="ligue-barre"><span>Entraînement · ${esc(titreDeLaNotion(rev.notion))}</span>
                <button type="button" class="ligue-fermer" data-ligue-fermer aria-label="Fermer">✕</button></div>
            <div class="ligue-corps">
                <p class="ligue-petit ligue-centre">Réussis <b>${DE_SUITE} questions de suite</b> pour débloquer ta revanche contre ${esc(adv.prenom)}.</p>
                <div class="ligue-etapes ligue-etapes--grand" data-etapes>${etapes(etat.serie)}</div>
                <div class="ligue-question" data-question></div>
                <div class="ligue-choix" data-choix></div>
                <div data-apres></div>
            </div>`, 'ligue-voile--entrainement');
        const el = (s) => v.querySelector(s);
        let fini = false;
        let dernierEnvoi = 0;
        const fermer = () => { fini = true; v.remove(); resolve(); };
        el('[data-ligue-fermer]').onclick = fermer;

        const ouvert = () => {
            el('[data-question]').innerHTML = `<div class="ligue-bravo">🔓 Revanche débloquée !</div>
                <p class="ligue-centre">Tu as réussi ${DE_SUITE} questions de suite : <b>+${BONUS_ENTRAINEMENT} points</b> de cote.</p>`;
            el('[data-choix]').innerHTML = '';
            el('[data-apres]').innerHTML = `<button type="button" class="ligue-btn ligue-btn--vert ligue-btn--large" data-ligue-go>Revanche contre ${esc(adv.prenom)}</button>`;
            el('[data-ligue-go]').onclick = async () => {
                try {
                    const r = await appel('/ligue', { action: 'revanche', revancheId: etat.id });
                    v.remove();
                    await jouerLeDuel(r.duel, o);
                } catch (e) {
                    showToast(raison(e, 'La revanche n\'a pas pu se lancer.'), 'error', 4500);
                    v.remove();
                }
                resolve();
            };
        };

        const poser = () => {
            if (fini) return;
            el('[data-etapes]').innerHTML = etapes(etat.serie);
            if (etat.ouverte) { ouvert(); return; }
            el('[data-apres]').innerHTML = '';
            const spec = etat.question;
            const q = questionDeLaLigue(spec);
            if (!q || !q.choix.length) {
                el('[data-question]').innerHTML = '<p class="ligue-vide">Cette notion ne se fabrique plus : demande à ton professeur.</p>';
                return;
            }
            el('[data-question]').innerHTML = enonceHtml(q.item);
            const zone = el('[data-choix]');
            zone.innerHTML = q.choix.map((c, k) => `<button type="button" class="ligue-choix-btn" data-k="${k}">${
                c.label !== undefined ? String(c.label) : esc(c.value)}</button>`).join('');
            v.mesure = () => ({ phase: 'entrainement', rang: spec.n, serie: etat.serie,
                bonne: q.choix.findIndex(c => c.correct) });
            zone.onclick = async (e) => {
                const b = e.target.closest('[data-k]');
                if (!b) return;
                zone.onclick = null;
                v.mesure = () => ({ phase: 'retour', serie: etat.serie });
                const k = Number(b.dataset.k);
                const juste = !!(q.choix[k] && q.choix[k].correct);
                zone.querySelectorAll('button').forEach((x, j) => {
                    x.disabled = true;
                    if (q.choix[j] && q.choix[j].correct) x.classList.add('ligue-choix-btn--bonne');
                    else if (j === k) x.classList.add('ligue-choix-btn--mauvaise');
                });
                const attendre = 1250 - (Date.now() - dernierEnvoi);
                if (attendre > 0) await dormir(attendre);
                let r = null;
                for (let essai = 0; essai < 3 && !r; essai++) {
                    try {
                        r = await appel('/ligue', { action: 'entrainement', revancheId: etat.id, question: spec.n, juste });
                    } catch (err) {
                        if (codeHttp(err) === 429) await dormir(1300);
                        else if (essai === 2) showToast(raison(err, 'Le serveur n\'a pas répondu.'), 'error', 4000);
                        else await dormir(1000);
                    }
                }
                dernierEnvoi = Date.now();
                if (!r || fini) return;
                etat = { ...etat, ...r.revanche };
                el('[data-etapes]').innerHTML = etapes(etat.serie);
                if (juste) {
                    el('[data-apres]').innerHTML = '<p class="ligue-ok ligue-centre">✓ Juste</p>';
                    await dormir(600);
                    poser();
                    return;
                }
                // L'ERREUR REMET À ZÉRO, ET L'EXPLICATION ARRIVE TOUT DE SUITE :
                // c'est le moment exact où elle sert.
                const bonne = q.choix.find(c => c.correct);
                el('[data-apres]').innerHTML = `<div class="ligue-carte ligue-erreur">
                        <div><span class="ligue-ko">✗ Ce n'est pas ça</span> — la réponse est
                            <b class="ligue-ok">${bonne ? (bonne.label !== undefined ? String(bonne.label) : esc(bonne.value)) : '?'}</b></div>
                        <div class="ligue-expl">${explication(q, q.choix[k])}</div>
                        <div class="ligue-petit">La série repart de zéro.</div>
                    </div>
                    <button type="button" class="ligue-btn ligue-btn--prim ligue-btn--large" data-ligue-suite>J'ai compris, question suivante</button>`;
                el('[data-ligue-suite]').onclick = poser;
            };
        };
        poser();
    });
}
