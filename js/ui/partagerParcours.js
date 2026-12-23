// PARTAGER UN PARCOURS : le lien, le code, et le QR code.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « Pour le lien, tu proposes le code à taper mais tu pourrais aussi
// proposer un lien (la page actuelle)?code= et un QR code évidemment tu
// verrouilles la sécurité », puis, une fois la chose essayée : « mais je n'ai
// pas trouvé ni le qr code ni le lien quand je clique sur le lien du parcours ».
//
// IL AVAIT RAISON, ET LA RAISON EST SIMPLE : LE LIEN N'ÉTAIT NULLE PART.
// `Shortcodes.shareUrl()` existait et fabriquait bien l'adresse, mais le bouton
// se contentait de l'envoyer au PRESSE-PAPIERS et d'annoncer « Lien copié ». Un
// lien qu'on ne voit pas est un lien qu'on ne peut ni relire, ni vérifier, ni
// dicter, ni envoyer depuis un autre appareil — et si le presse-papiers n'a pas
// marché (c'est fréquent hors HTTPS, et sur certains téléphones), il n'y avait
// tout simplement rien.
//
// TROIS FAÇONS DE DONNER LE MÊME TRAVAIL, parce que la salle n'est pas toujours
// la même :
//   · LE LIEN, pour le cahier de textes, l'ENT, un message aux familles ;
//   · LES LETTRES, pour le tableau et pour la voix ;
//   · LE QR CODE, pour les téléphones — et pour l'affiche qu'on projette au
//     tableau ou qu'on punaise au fond de la salle.
//
// QUATRE LETTRES, ET PLUS JAMAIS MILLE CARACTÈRES. Rémy, 22 décembre : « Le lien
// le plus court sera le mieux. » Le travail est rangé au serveur et le lien n'en
// porte que la clé (core/lienCourt.js) : « atout-math.fr/KXRT ». Le code qui
// porte tout existe encore, replié en bas de la fenêtre : c'est le seul qu'une
// tablette sans internet sache ouvrir.
//
// « TU VERROUILLES LA SÉCURITÉ ». Ni jeton, ni identifiant de classe, rien qui
// appartienne au professeur : celui qui reçoit le lien reçoit le droit de FAIRE
// ce travail, pas celui d'entrer quelque part.

import { showModal, showToast } from './modal.js';
import { Shortcodes } from '../core/shortcodes.js';
import { qrcodeSVG } from '../core/qrcode.js';
import { faireUneBoite } from '../core/boite.js';
import { makePath } from '../core/path.js';
import { adresseCourte, estUnPetitCode, ladresseNueRepond, raccourcir } from '../core/lienCourt.js';
import { condenser } from '../core/codeDense.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * COPIER SANS PRÉSUMER QUE ÇA MARCHE.
 *
 * `navigator.clipboard` n'existe pas hors contexte sécurisé et peut être refusé
 * par l'utilisateur. On le tente, et s'il échoue on SÉLECTIONNE le texte : la
 * personne fait Ctrl+C elle-même, et sur téléphone le menu « Copier » apparaît.
 * Un bouton qui échoue en silence est pire que pas de bouton.
 */
async function copier(texte, champ) {
    try {
        await navigator.clipboard.writeText(texte);
        showToast('Copié.', 'success', 1500);
        return true;
    } catch (e) {
        if (champ && champ.select) {
            champ.focus();
            champ.select();
            showToast('Le navigateur n\'a pas autorisé la copie — le texte est '
                + 'sélectionné, faites Ctrl+C.', 'info', 5000);
        }
        return false;
    }
}

/**
 * L'AFFICHE À IMPRIMER : le QR en grand, le code en dessous, rien d'autre.
 *
 * Dans une page NEUVE, et non avec une feuille de style d'impression posée sur
 * l'application : imprimer depuis l'écran, c'est imprimer ce que le navigateur
 * croit voir — la barre du haut, la fenêtre ouverte, le fond gris. Ici on sait
 * exactement ce qui sortira de l'imprimante de la salle des profs.
 */
function imprimerLAffiche({ nom, code, lien, consigne = '' }) {
    const f = window.open('', '_blank');
    if (!f) {
        showToast("Le navigateur a bloqué la fenêtre d'impression. "
            + 'Autorisez les fenêtres pour ce site, puis réessayez.', 'error', 6000);
        return;
    }
    // Un QR de 8 px par module tient sur une demi-page et se lit à trois mètres.
    const svg = qrcodeSVG(lien, { module: 8, marge: 4, titre: nom || 'Parcours' });
    f.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8">
    <title>${esc(nom || 'Parcours')}</title>
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif;
             margin: 14mm; color: #111; text-align: center; }
      h1 { font-size: 1.4rem; margin: 0 0 4mm; }
      svg { width: 105mm; height: 105mm; }
      .code { font-family: ui-monospace, Menlo, Consolas, monospace;
              font-size: 2rem; letter-spacing: .1em; margin: 4mm 0 2mm; }
      .lien { color: #444; font-size: .82rem; word-break: break-all; margin: 0 auto;
              max-width: 140mm; }
      .mode { color: #555; font-size: .9rem; margin: 3mm 0 0; }
      @media print { .rien { display: none; } }
    </style></head><body>
    <p class="rien"><button id="btn-imprimer" type="button">Imprimer</button></p>
    <h1>${esc(nom || 'Parcours')}</h1>
    ${svg || ''}
    ${consigne ? `<p class="mode">${esc(consigne)}</p>` : ''}
    ${code ? `<p class="mode">ou taper ce code dans « J'ai un code »</p>
              <p class="code">${esc(code)}</p>` : ''}
    <p class="lien">${esc(lien)}</p>
    </body></html>`);
    f.document.close();

    // LE BOUTON SE BRANCHE D'ICI, ET NON PAR UN `onclick=` DANS LE GABARIT.
    //
    // MESURÉ avec la CSP de production (`tools/fenetresFilles.mjs`, témoin sans
    // en-tête à l'appui) : une fenêtre ouverte par `window.open('')` HÉRITE de
    // la CSP de son ouvreur, et notre `script-src` n'a pas 'unsafe-inline' —
    // les empreintes ne couvrent pas les gestionnaires d'attribut. Ce bouton
    // était donc MORT chez Rémy et VIVANT chez nous, puisque le serveur
    // d'essai ne pose pas l'en-tête.
    //
    // La fenêtre est de même origine : son document nous est ouvert, et le code
    // qui pose l'écouteur est le nôtre, déjà autorisé.
    const b = f.document.getElementById('btn-imprimer');
    if (b) b.addEventListener('click', () => f.print());
}

/**
 * LA FENÊTRE DE PARTAGE.
 *
 * @param {Object} path le parcours à partager
 * @param {{nom?: string, boite?: boolean, sansBoite?: boolean, aSavoir?: string}} [options]
 *   `sansBoite` retire la case « En faire une boîte à jeux » : une épreuve
 *   notée dont on ferait une boîte perdrait sa note et son corrigé, c'est-à-dire
 *   tout ce pour quoi on l'envoie. `aSavoir` est une phrase (du TEXTE, échappé
 *   ici) dite en tête de la fenêtre — ce que celui qui reçoit le lien obtiendra.
 *   `sansRaisons` tait, dans « tablettes sans internet », la liste de ce qui
 *   empêche un code à dicter : pour une épreuve, elle dit « un de ses réglages
 *   ne sait pas s'écrire en lettres » à quelqu'un qui n'a réglé aucune étape —
 *   REGARDÉ, c'est du bruit.
 */
export function ouvrirPartage(path, options = {}) {
    // EN FAIRE UNE BOÎTE À JEUX, OU NON : c'est la même liste d'exercices, et
    // deux façons radicalement différentes de la donner.
    //
    // Rémy : « j'aimerai bien faire qqch qui permet en transférant un lien
    // d'avoir une sorte d'appli avec des exercices que j'ai choisi sans
    // forcément avoir un parcours. »
    //
    // LE CHOIX EST ICI, ET PAS DANS LE CONSTRUCTEUR DE SÉANCE, parce que c'est
    // ici qu'on décide COMMENT on donne le travail — à côté du code à dicter,
    // du lien et du QR. Le constructeur, lui, décide de ce qu'il y a dedans, et
    // c'est la même chose dans les deux cas.
    //
    // ON REFABRIQUE LA BOÎTE À PARTIR DES ÉTAPES, au lieu de poser un drapeau
    // sur la séance : une boîte n'a ni seuil, ni note, ni ordre, et
    // `faireUneBoite` est le seul endroit qui sache ce que cela veut dire.
    const enBoite = !!options.boite;
    const aPartager = enBoite ? faireUneBoite({
        nom: path.name || options.nom || 'Mes jeux',
        exercices: (path.steps || []).map(s => ({
            id: s.exerciseId, overrides: s.overrides, nbItems: s.nbItems
        }))
    }) : path;
    const code = Shortcodes.encodePath(aPartager);
    if (!code) {
        showToast('Ce parcours ne peut pas être encodé.', 'error');
        return null;
    }
    const nom = options.nom || path.name || 'Parcours';
    const petit = estUnPetitCode(code);

    // LE CODE QUI PORTE TOUT, et son lien : il n'a besoin de personne. Condensé
    // (core/codeDense.js) : quinze exercices réglés tiennent dans un QR code.
    // Le plus court des deux part — « MHC-MML » n'a rien à gagner à l'être.
    //
    // ET L'ON NE DONNE À TAPER QUE CE QU'UN ÉLÈVE TAPERAIT. Regardé : quinze
    // exercices montraient « LCR-06-00-AAW-MJE-… » sur deux cents signes, sous
    // le titre « les lettres à taper ». Au-delà de trente, c'est le QR code.
    const chaine = code.startsWith('M2-') ? '' : code;
    const autonome = { lien: '', code: chaine.length <= 30 ? chaine : '' };
    const preparerLAutonome = async () => {
        const dense = await condenser(Shortcodes.codeComplet(aPartager));
        autonome.lien = Shortcodes.adresseDuCode(
            chaine && chaine.length <= dense.length ? chaine : dense);
    };

    const contenu = `
        ${options.aSavoir ? `<p id="partage-a-savoir" style="margin:0 0 16px;line-height:1.5">${esc(options.aSavoir)}</p>` : ''}
        <label id="partage-boite-bloc" ${options.sansBoite ? 'hidden' : ''} style="display:${options.sansBoite ? 'none' : 'flex'};gap:10px;align-items:flex-start;
               padding:10px 12px;margin:0 0 16px;border:1px solid var(--border);
               border-radius:10px;cursor:pointer;min-height:44px">
            <input type="checkbox" id="partage-boite" ${enBoite ? 'checked' : ''}
                   style="margin-top:3px;flex:0 0 auto">
            <span>
                <span style="font-weight:700">En faire une boîte à jeux</span>
                <span style="display:block;font-size:.85rem;color:var(--text-muted);
                             line-height:1.45;margin-top:2px">
                    Celui qui ouvre le lien voit un MENU de ces exercices et en choisit
                    un quand il veut : pas d'ordre imposé, pas de note, pas de bilan, et
                    rien qui remonte jusqu'à vous. Les meilleurs scores restent sur son
                    appareil, et il peut l'installer comme une petite application.
                </span>
            </span>
        </label>
        <div id="partage-corps" aria-live="polite" style="min-height:210px"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
            <button id="partage-imprimer" type="button" class="btn-toggle glass-btn" disabled>Imprimer l'affiche</button>
            <button id="partage-fermer" type="button" class="btn-toggle glass-btn primary active">Fermer</button>
        </div>`;

    const fenetre = showModal(
        (enBoite ? `Partager la boîte « ${esc(nom)} »` : `Partager « ${esc(nom)} »`),
        contenu, { width: '640px' });
    const el = fenetre.element;
    const corps = el.querySelector('#partage-corps');
    const imprimer = el.querySelector('#partage-imprimer');

    const montrer = ({ lien, lettres, erreur = '' }) => {
        corps.innerHTML = (erreur ? panneDuLienCourt(erreur) : '')
            + blocDuLien({ nom, lien, lettres })
            // CE QU'IL EN SAURA (remarque 254). Un parcours donné par un lien ne
            // remonte rien : on le dit ici, avec la porte pour y remédier.
            + (enBoite ? '' : `<p class="resq-partage">À la fin, l'élève sans compte peut vous montrer un
                <b>QR code de résultat</b>. <button type="button" class="resq-lien" id="partage-resultats">Voir les
                résultats reçus</button></p>`)
            // UN PETIT CODE PORTE DÉJÀ TOUT : « LCR » s'ouvre sans internet, il
            // n'y a pas de second lien à proposer. Et quand le serveur manque,
            // c'est le lien autonome qui est montré au-dessus.
            + (petit || erreur ? '' : blocSansInternet({ nom, ...autonome,
                raisons: options.sansRaisons ? [] : Shortcodes.raisonsDuCodeLong(aPartager) }));
        // UN CHAMP EN LECTURE SEULE SE SÉLECTIONNE D'UN CLIC. C'est le geste de
        // secours quand la copie est refusée, et celui qu'on fait naturellement.
        corps.querySelectorAll('[data-copier]').forEach(b => {
            const champ = corps.querySelector(b.dataset.copier);
            b.onclick = () => copier(champ.value, champ);
            champ.onclick = () => champ.select();
        });
        const recus = corps.querySelector('#partage-resultats');
        if (recus) recus.onclick = () => import('./resultatsRecus.js').then(m => m.ouvrirLesResultats());
        const affiche = corps.querySelector('#partage-imprimer-complet');
        if (affiche) affiche.onclick = () => imprimerLAffiche({ nom, ...autonome, consigne: SCANNER_ICI });
        const encore = corps.querySelector('#partage-reessayer');
        if (encore) encore.onclick = preparer;
        imprimer.disabled = false;
        imprimer.onclick = () => imprimerLAffiche({ nom, code: lettres, lien, consigne: erreur ? SCANNER_ICI : '' });
    };

    const preparer = async () => {
        imprimer.disabled = true;
        corps.innerHTML = '<p style="color:var(--text-muted);padding:80px 0;text-align:center">'
            + 'Je prépare le lien…</p>';
        const [range, nue] = await Promise.all([
            petit ? { cle: code } : raccourcir(code), ladresseNueRepond(), preparerLAutonome()
        ]);
        if (range.cle) montrer({ lien: adresseCourte(range.cle, nue), lettres: range.cle });
        else montrer({ lien: autonome.lien, lettres: autonome.code, erreur: range.erreur });
    };
    preparer();

    // BASCULER REFAIT LA FENÊTRE. Le lien, les lettres, le QR et l'affiche
    // changent TOUS quand on coche : les rafraîchir un par un serait cinq
    // occasions d'en oublier un, et une fenêtre qui montre le QR de la séance
    // sous le lien de la boîte serait pire que pas de bouton.
    const bascule = el.querySelector('#partage-boite');
    if (bascule) bascule.onchange = () => {
        fenetre.close();
        ouvrirPartage(path, { ...options, boite: bascule.checked });
    };
    el.querySelector('#partage-fermer').onclick = fenetre.close;

    return fenetre;
}

/**
 * PARTAGER UNE SEULE ÉTAPE, AVEC SES RÉGLAGES.
 *
 * C'est la demande de Rémy mot pour mot — « envoyer un lien d'exercice où on a
 * modifié juste qqs paramètres » — et il fallait pour cela fabriquer une séance
 * d'une étape. Le mode de la séance (aides, essais, barème) suit : c'est lui
 * que le professeur a sous les yeux en réglant l'étape.
 *
 * CE QUI NE VEUT RIEN DIRE SEUL RESTE LÀ : une récompense s'ouvre après du
 * travail, une étape verrouillée attend la clé de la séance. Seules, elles
 * seraient des liens qui n'ouvrent rien.
 */
export function partagerUneEtape(step, titre, policy) {
    const seule = { ...step, bonus: false, facultatif: false, verrou: null, ouvertureLe: null };
    return ouvrirPartage(makePath(titre, [seule], policy), { nom: titre });
}

const champ = (id, valeur, mot, style) => `
    <div style="display:flex;gap:8px;align-items:stretch;flex-wrap:wrap">
        <input id="${id}" readonly value="${esc(valeur)}" aria-label="${mot}"
               style="flex:1 1 120px;min-width:0;padding:8px 10px;border:1px solid var(--border);
                      border-radius:8px;background:var(--bg-app);color:var(--text-main);
                      font-family:ui-monospace,Menlo,Consolas,monospace;${style}">
        <button type="button" class="btn-toggle glass-btn" data-copier="#${id}"
                aria-label="Copier : ${mot}" style="white-space:nowrap">Copier</button>
    </div>`;

const bloc = (titre, dedans) => `
    <div style="margin-bottom:18px"><div style="font-size:.82rem;font-weight:700;
         text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);
         margin-bottom:6px">${titre}</div>${dedans}</div>`;

const note = (html) => `<p style="font-size:.85rem;color:var(--text-muted);
    line-height:1.45;margin:6px 0 0">${html}</p>`;

/**
 * LE QR PORTE LE LIEN, PAS LES LETTRES. Un lecteur de QR ouvre ce qu'il trouve :
 * une adresse s'ouvre, un texte nu s'affiche et l'élève doit ensuite le recopier
 * à la main — ce qui annule tout l'intérêt.
 */
function carreDuQr(lien, nom, cote, tropLong = 'Trop long pour tenir dans un QR code : donnez le lien.') {
    const svg = qrcodeSVG(lien, { module: 4, marge: 4, titre: nom });
    if (!svg) {
        return `<p style="color:var(--text-muted);max-width:${cote}px">${tropLong}</p>`;
    }
    return `<div style="background:#fff;padding:8px;border-radius:10px;
                border:1px solid var(--border);line-height:0;width:${cote + 16}px;box-sizing:border-box">
                ${svg.replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')}</div>`;
}

function blocDuLien({ nom, lien, lettres }) {
    return `
        <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start">
            <div style="flex:0 0 auto;margin:0 auto">${carreDuQr(lien, nom, 190)}</div>
            <div style="flex:1 1 260px;min-width:240px">
                ${bloc('Le lien', champ('partage-lien', lien, 'le lien',
        // PAS DE CHASSE FIXE ICI, ET « COPIER » PASSE DESSOUS au téléphone :
        // « https://atout-math.fr/KXRT » y perdait ses dernières lettres —
        // les seules qui comptent (26 px de trop à 390 px).
        'font-family:inherit;font-weight:700;font-size:1rem;flex-basis:240px'))}
                ${lettres ? bloc('Ou les lettres à taper',
        champ('partage-code', lettres, 'les lettres', 'font-size:1.35rem;letter-spacing:.12em')
        + note('Dans « J\'ai un code », sur la page d\'accueil.')) : ''}
            </div>
        </div>
        <p style="font-size:.85rem;color:var(--text-muted);line-height:1.45;margin:14px 0 16px">
            Ce lien ouvre ce travail tel qu'il est maintenant, et rien d'autre : ni votre classe,
            ni votre compte. Si vous changez un réglage, partagez de nouveau : le lien sera
            différent.</p>`;
}

/**
 * L'APPAREIL PHOTO DE LA TABLETTE NE CONVIENT PAS HORS LIGNE : il passe
 * l'adresse à un navigateur qui n'a peut-être rien en réserve, et l'élève voit
 * une page blanche. Le scanner d'AtoutMath, lui, ouvre ce qu'il lit sur place.
 */
const SCANNER_ICI = 'Sans internet : ouvre AtoutMath, puis « Scanner le QR code ».';

/**
 * LES TABLETTES SANS INTERNET ont besoin du lien qui porte tout : le court
 * demande son contenu au serveur la première fois. Replié, parce que c'est le
 * cas d'une classe sur vingt — mais c'est celui de la classe de sa sœur.
 *
 * SON AFFICHE À ELLE : « Imprimer l'affiche », en bas, porte le lien court. Un
 * professeur connecté imprimait donc, pour des tablettes hors ligne, une
 * affiche qu'aucune ne pouvait ouvrir. Et ce QR-ci est dense (69 carreaux pour
 * trois étapes réglées) : à 190 px il ne se lit pas du fond de la salle.
 */
function blocSansInternet({ nom, lien, code, raisons }) {
    const tientEnQr = !!qrcodeSVG(lien, { module: 4, marge: 4, titre: nom });
    // « DONNEZ LE LIEN » NE SERT À RIEN À UNE TABLETTE SANS INTERNET. Il faut
    // une séance énorme pour en arriver là : trente exercices réglés tiennent.
    const qr = carreDuQr(lien, nom, 190, 'Trop long pour un QR code : '
        + 'faites-en deux séances plus courtes.');
    return `
        <details id="partage-sans-internet" style="margin:0 0 16px;border:1px solid var(--border);
                 border-radius:10px;padding:10px 12px">
            <summary style="cursor:pointer;font-weight:700;min-height:24px">Des tablettes sans internet ? ▾</summary>
            ${note('Le lien court demande internet la première fois. Celui-ci '
        + 'porte tout le travail : il s\'ouvre hors ligne sur une tablette préparée, avec le bouton '
        + '« Scanner le QR code » d\'AtoutMath — pas avec l\'appareil photo.')}
            <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start;margin-top:12px">
                <div style="flex:0 0 auto;margin:0 auto">${qr}</div>
                <div style="flex:1 1 260px;min-width:240px">
                    ${tientEnQr ? `<button id="partage-imprimer-complet" type="button" class="btn-toggle glass-btn"
                        style="margin-bottom:18px">Imprimer cette affiche-là</button>` : ''}
                    ${bloc('Le lien complet', champ('partage-lien-complet', lien, 'le lien complet', 'font-size:.85rem'))}
                    ${code ? bloc('Le code à dicter',
        champ('partage-code-complet', code, 'le code à dicter', 'font-size:1rem;letter-spacing:.06em'))
        : (raisons.length ? note('Pas de code à dicter ici :') + `<ul style="margin:4px 0 0 1em;
                        padding:0;font-size:.85rem;color:var(--text-muted)">${raisons
            .map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : '')}
                </div>
            </div>
        </details>`;
}

/**
 * LE SERVEUR N'A PAS RÉPONDU : on le dit, et l'on donne quand même un lien qui
 * marche. Un professeur qui partage la veille au soir ne doit pas rester sans
 * rien parce que l'hébergeur tousse.
 */
function panneDuLienCourt(erreur) {
    const mot = window.__visiteGuidee
        ? 'Pendant la visite, le lien reste long. Avec votre compte, il tient en quatre lettres.'
        : `Pas de lien en quatre lettres pour l'instant. ${erreur} Ce QR code porte tout le travail : `
            + 'une tablette le scanne depuis AtoutMath, même sans internet.';
    return `<div id="partage-panne" role="status" style="display:flex;gap:10px;align-items:center;
                flex-wrap:wrap;padding:10px 12px;margin:0 0 16px;border:1px solid var(--border);
                border-radius:10px;font-size:.9rem;line-height:1.45">
                <span style="flex:1 1 260px">${esc(mot)}</span>
                ${window.__visiteGuidee ? '' : `<button id="partage-reessayer" type="button"
                    class="btn-toggle glass-btn">Réessayer</button>`}</div>`;
}
