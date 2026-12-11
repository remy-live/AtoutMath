// LES CARTES DE FIGURES, À L'ÉCRAN DE L'ÉLÈVE — remarque 166.
//
// Rémy : « il faut que ce soit hyper beau et du coup chaque élève a une
// collection. Et on peut donner la carte à un ami de la classe », puis, sur
// les trois maquettes : « holographique ». Et pour les gagner : « Finir une
// séance ».
//
// TROIS ÉCRANS, ceux de la maquette choisie :
//   · « Nouvelle carte ! » — à la fermeture du bilan d'une séance finie ;
//   · l'album, par famille, dans l'onglet « Album » du profil ;
//   · « Donner à un ami » — un doublon, à qui la carte manque.
//
// LE SERVEUR DÉCIDE DE TOUT (api/lib/cartes.php) : quelle carte, si le don est
// permis. L'écran ne fait que montrer, et il dit pourquoi quand le serveur
// refuse.

import { CARTES, carte, album, dessinDe, peutDonner } from '../core/cartesFigures.js';
import { afficherEnColonnes } from '../core/maths/fractionColonne.js';
import { apiEleve, syncNow, isActive } from '../core/sync.js';
import { showModal, showToast, quandLEcranEstLibre } from './modal.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * CE QUE LE SERVEUR A RÉPONDU EN REFUSANT. `api` jette « HTTP 400 {…} » : on
 * en tire la phrase du serveur — « On ne donne qu'un doublon », « Il l'a déjà »
 * — plutôt qu'un « ça n'a pas marché » qui n'apprend rien.
 */
function raison(e, repli) {
    const m = /"message"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(String((e && e.message) || ''));
    if (!m) return repli;
    try { return JSON.parse(`"${m[1]}"`); } catch (x) { return repli; }
}

const NOM_FAMILLE = { triangles: 'Famille des triangles', quadrilateres: 'Famille des quadrilatères', solides: 'Famille des solides' };
const RARETE = { commune: 'Commune', rare: 'Rare', brillante: 'Brillante' };

/**
 * UNE CARTE HOLOGRAPHIQUE — la direction choisie par Rémy.
 *
 * Le reflet irisé suit le doigt ou la souris (`suivreLeReflet`) ; plus la
 * carte est rare, plus il en couvre : un éclat pour une commune, le cadre
 * pour une rare, toute la carte pour une brillante (un doublon).
 */
export function carteHtml(id, { brillante = false, nombre = 1 } = {}) {
    const c = carte(id);
    if (!c) return '';
    const rarete = brillante ? 'brillante' : c.rarete;
    return `<article class="cfig-carte cfig-carte--${esc(c.famille)} cfig-carte--${rarete}" data-cfig-carte="${esc(id)}">
        ${rarete !== 'commune' ? '<span class="cfig-irise" aria-hidden="true"></span>' : ''}
        <div class="cfig-dedans">
            <header class="cfig-tete"><h3>${esc(c.nom)}</h3><span class="cfig-num">${c.numero}</span></header>
            <p class="cfig-famille">${esc(NOM_FAMILLE[c.famille])}</p>
            <div class="cfig-cadre-fig">${dessinDe(id)}</div>
            <dl class="cfig-props">${c.props.map(([k, v]) =>
                `<div><dt>${esc(k)}</dt><dd>${afficherEnColonnes(v)}</dd></div>`).join('')}</dl>
            <footer class="cfig-pied"><span class="cfig-rarete cfig-rarete--${rarete}">${RARETE[rarete]}</span>
                <span>${nombre > 1 ? `×${nombre} · ` : ''}${c.numero} sur ${CARTES.length}</span></footer>
        </div>
        <span class="cfig-eclat" aria-hidden="true"></span>
    </article>`;
}

/** Le reflet suit le doigt — et la carte s'incline, sauf si l'appareil demande moins d'animations. */
export function suivreLeReflet(racine) {
    const calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    racine.querySelectorAll('.cfig-carte').forEach(el => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            el.style.setProperty('--cfig-mx', `${(x * 100).toFixed(1)}%`);
            el.style.setProperty('--cfig-my', `${(y * 100).toFixed(1)}%`);
            if (!calme) {
                el.style.setProperty('--cfig-rx', `${((x - 0.5) * 16).toFixed(2)}deg`);
                el.style.setProperty('--cfig-ry', `${((0.5 - y) * 16).toFixed(2)}deg`);
            }
        });
        el.addEventListener('pointerleave', () => ['--cfig-mx', '--cfig-my', '--cfig-rx', '--cfig-ry'].forEach(p => el.style.removeProperty(p)));
    });
}

// --- La carte d'une séance finie -------------------------------------------

/**
 * DEMANDER LA CARTE DE CE RUN — sans jamais bloquer la fin de séance.
 *
 * LA FIN DE SÉANCE VOYAGE AVEC LA SYNCHRO : on la pousse d'abord. Si le
 * serveur ne l'a pas encore (`pas_fini`), on réessaie deux fois. Hors ligne,
 * ou sans classe, rien : la séance compte quand même, et il n'y a pas de
 * carte à tirer sans serveur — c'est lui qui tire.
 *
 * @returns {Promise<string|null>} l'identifiant de la carte NOUVELLE, ou null
 */
export async function demanderLaCarte(runId) {
    if (!runId || !isActive() || !navigator.onLine) return null;
    try {
        for (let essai = 0; essai < 3; essai++) {
            await syncNow({ silent: true }).catch(() => {});
            const r = await apiEleve('/cartes', { action: 'gagner', runId });
            if (r && r.carte) return r.nouvelle ? r.carte : null;
            await new Promise(res => setTimeout(res, 2500));
        }
    } catch (e) { /* hors ligne : pas de carte cette fois */ }
    return null;
}

// LE NOM SOUS LA CASE, EN COURT. « Triangle » se lit déjà dans le titre de la
// famille ; mais « Pyramide à base carrée » privée de son début devenait
// « carrée », que la photo de l'album a montré seul sous une pyramide.
const nomCourt = (nom) => nom.startsWith('Pyramide') ? 'Pyramide' : nom.replace(/^Triangle /, '');

/** « Nouvelle carte ! » — la carte sort de sa pochette. */
export function montrerLaCarte(id) {
    const c = carte(id);
    if (!c) return Promise.resolve();
    // ELLE ATTEND SON TOUR. La fin d'une séance ouvre déjà le bilan, puis la
    // carte des badges (`finDeSerie`), qui attend que l'écran soit libre. La
    // nôtre s'ouvrait sans attendre : mesuré par la sonde, « 2 récompenses
    // débloquées ! » restait ouverte DESSOUS, et son voile couvrait le profil
    // après « Ranger dans l'album ». Une minute de patience au lieu de dix
    // secondes : un élève peut lire ses badges longtemps, et la carte est à
    // lui de toute façon (elle est dans l'album, au serveur).
    return new Promise((fini) => quandLEcranEstLibre(() => {
        const f = showModal('', `<div class="cfig-nouvelle">
            <p class="cfig-nouvelle-titre">Nouvelle carte !</p>
            <p class="cfig-nouvelle-dit">Tu as fini ta séance : le ${esc(c.nom.toLowerCase())} rejoint ta collection.</p>
            <div class="cfig-scene"><div class="cfig-rayons" aria-hidden="true"></div>${carteHtml(id)}
                <div class="cfig-pochette" aria-hidden="true"><span>Pochette de figures</span></div></div>
            <div class="cfig-boutons">
                <button type="button" class="cfig-btn cfig-btn--plein" data-cfig-ranger>Ranger dans l'album</button>
            </div>
        </div>`, { width: '440px', onClose: () => fini() });
        suivreLeReflet(f.element);
        f.element.querySelector('[data-cfig-ranger]').onclick = () => f.close();
    }, 200));
}

// --- L'album ----------------------------------------------------------------

let dernierAlbum = null;

/** L'album, dans l'onglet du profil. */
export async function ouvrirAlbum(boite) {
    if (!boite) return;
    if (!isActive()) {
        boite.innerHTML = `<p class="cfig-vide">Ton album se remplit quand tu travailles avec ta classe :
            chaque séance finie te donne une carte de figure.</p>`;
        return;
    }
    boite.innerHTML = '<p class="cfig-vide">On ouvre ton album…</p>';
    let r = null;
    try { r = await apiEleve('/cartes', {}); } catch (e) { r = null; }
    if (!r || r.erreur) {
        boite.innerHTML = '<p class="cfig-vide">Ton album n\'a pas pu s\'ouvrir : il faut être connecté. Réessaie dans un moment.</p>';
        return;
    }
    dernierAlbum = r;
    dessinerAlbum(boite, r);
}

function dessinerAlbum(boite, r) {
    const a = album(r.possede || {});
    const cadeaux = (r.cadeaux || []).slice(0, 3);
    boite.innerHTML = `<div class="cfig-album">
        <div class="cfig-album-tete">
            <b>${a.obtenues} sur ${a.total}</b>
            <div class="cfig-jauge"><i style="width:${Math.round(100 * a.obtenues / a.total)}%"></i></div>
            ${r.donnees ? `<span class="cfig-genereux" title="Tu as donné ${r.donnees} carte${r.donnees > 1 ? 's' : ''} à des amis">Généreux ×${r.donnees}</span>` : ''}
        </div>
        ${cadeaux.length ? `<p class="cfig-cadeaux">${cadeaux.map(x => `<span>${esc((carte(x.carte) || {}).nom || '')} — cadeau de ${esc(x.de)}</span>`).join('')}</p>` : ''}
        ${a.familles.map(f => `<section class="cfig-fam cfig-fam--${f.id}">
            <header><b>${esc(f.nom)}</b><span>${f.obtenues} sur ${f.total}${f.doree ? ', complète' : ''}</span></header>
            <ul class="cfig-cases">
                ${f.cartes.map(x => `<li><button type="button" class="cfig-case${x.nombre ? '' : ' cfig-case--vide'}${x.brillante ? ' cfig-case--brille' : ''}"
                    data-cfig-voir="${esc(x.carte.id)}" ${x.nombre ? '' : 'disabled'}
                    aria-label="${esc(x.carte.nom)}${x.nombre ? (x.nombre > 1 ? `, ${x.nombre} exemplaires` : '') : ', à gagner'}">
                    ${dessinDe(x.carte.id)}<b>${esc(nomCourt(x.carte.nom)).replace('Parallélogramme', 'Parallélo&shy;gramme')}</b>
                    ${x.nombre > 1 ? `<span class="cfig-x2">×${x.nombre}</span>` : ''}
                </button></li>`).join('')}
                <li><div class="cfig-case cfig-case--doree${f.doree ? '' : ' cfig-case--fermee'}" aria-label="Carte dorée de la famille">
                    <svg viewBox="0 0 100 100" aria-hidden="true"><path class="cfig-etoile" d="M50 10 l11 24 26 3 -19 18 5 26 -23-13 -23 13 5-26 -19-18 26-3Z"/></svg>
                    <b>${f.doree ? 'Dorée' : `encore ${f.total - f.obtenues}`}</b></div></li>
            </ul>
        </section>`).join('')}
    </div>`;
    boite.querySelectorAll('[data-cfig-voir]').forEach(b => {
        b.onclick = () => voirUneCarte(b.dataset.cfigVoir, boite);
    });
}

/** Une carte en grand ; et, si c'est un doublon, le geste de la donner. */
function voirUneCarte(id, boite) {
    const possede = (dernierAlbum && dernierAlbum.possede) || {};
    const n = Number(possede[id]) || 0;
    const f = showModal('', `<div class="cfig-voir">${carteHtml(id, { brillante: n >= 2, nombre: n })}
        ${peutDonner(possede, id)
            ? '<button type="button" class="cfig-btn cfig-btn--plein" data-cfig-donner>Donner un doublon à un ami</button>'
            : '<p class="cfig-vide">Un doublon se donne à un ami de ta classe à qui il manque.</p>'}</div>`,
        { width: '380px' });
    suivreLeReflet(f.element);
    const b = f.element.querySelector('[data-cfig-donner]');
    if (b) b.onclick = () => { f.close(); donnerAUnAmi(id, boite); };
}

/** « Donner à un ami » : ceux à qui elle manque d'abord, les autres grisés. */
async function donnerAUnAmi(id, boite) {
    const c = carte(id);
    let r = null;
    try { r = await apiEleve('/cartes', { action: 'amis', carteId: id }); } catch (e) { r = null; }
    if (!r || r.erreur || !Array.isArray(r.amis)) { showToast('La liste de ta classe n\'a pas pu s\'ouvrir.', 'error'); return; }
    const f = showModal('Donner à un ami', `<div class="cfig-don">
        <p>Tu gardes ta carte ; ton doublon de <b>${esc(c.nom.toLowerCase())}</b> part chez l'ami que tu choisis.
            Tu reçois le tampon <b>Généreux</b>.</p>
        <ul class="cfig-amis">${r.amis.map(a => `<li><button type="button" class="cfig-ami${a.manque ? '' : ' cfig-ami--deja'}"
            data-cfig-a="${esc(a.id)}" data-prenom="${esc(a.prenom)}" ${a.manque ? '' : 'disabled'}>
            <span class="cfig-ami-initiale" aria-hidden="true">${esc((a.prenom || '?').charAt(0))}</span>
            <span class="cfig-ami-nom">${esc(a.prenom)}</span>
            <span class="cfig-ami-etat">${a.manque ? 'elle lui manque' : 'l\'a déjà'}</span></button></li>`).join('')
            || '<li class="cfig-vide">Personne d\'autre dans ta classe pour l\'instant.</li>'}</ul>
    </div>`, { width: '420px' });
    f.element.querySelectorAll('[data-cfig-a]').forEach(b => {
        b.onclick = async () => {
            b.disabled = true;
            let d = null, pourquoi = '';
            try { d = await apiEleve('/cartes', { action: 'donner', carteId: id, aStudentId: b.dataset.cfigA }); }
            catch (e) { d = null; pourquoi = raison(e, ''); }
            if (!d || d.erreur || !d.ok) {
                showToast(pourquoi || (d && d.erreur) || 'Le don n\'a pas pu partir. Réessaie.', 'error');
                b.disabled = false;
                return;
            }
            f.close();
            showToast(`Ton ${c.nom.toLowerCase()} est parti chez ${d.a || b.dataset.prenom}. Merci, généreux !`, 'success');
            dernierAlbum = d;
            if (boite && boite.isConnected) dessinerAlbum(boite, d);
        };
    });
}
